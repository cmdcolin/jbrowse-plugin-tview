/**
 * A read whose alignment stops at an indel other reads carry, its next bases
 * (soft clip included) spelling that indel's haplotype rather than the
 * reference, is given the indel, so it groups with the reads carrying it.
 */
import { ABSENT, SPANNED_GAP, queryIndexAt } from './readLayout'

import type { ReadLayout, ReadQuery } from './readLayout'

const MIN_EVENT_READS = 2
const MAX_ALT_MISMATCHES = 2
const MAX_ALT_MISMATCH_RATE = 0.1
const MIN_IMPROVEMENT = 2
const MIN_ANCHOR = 5
const END_SLACK_BP = 10
const STRETCH_BP = 30

interface Indel {
  pos: number
  deleted: number
  inserted: string
}

interface Reference {
  seq: string
  start: number
}

interface Interval {
  start: number
  end: number
}

interface Shape {
  read: ReadLayout
  query: ReadQuery
  first: number
  last: number
  deletions: [number, number][]
}

interface Realigned {
  read: ReadLayout
  improvement: number
}

type Lookup = (i: number) => string | undefined

const isBase = (char: string | undefined) =>
  char !== undefined && char !== ABSENT && char !== SPANNED_GAP

const charAt = (read: ReadLayout, pos: number) =>
  read.refChars[pos - read.start]

function refAt(ref: Reference, pos: number) {
  const i = pos - ref.start
  return i >= 0 && i < ref.seq.length ? ref.seq[i] : undefined
}

function deletionRuns(read: ReadLayout) {
  const runs: [number, number][] = []
  let i = 0
  while (i < read.refChars.length) {
    if (read.refChars[i] === SPANNED_GAP) {
      const from = i
      while (read.refChars[i] === SPANNED_GAP) {
        i++
      }
      runs.push([read.start + from, i - from])
    } else {
      i++
    }
  }
  return runs
}

function shapeOf(read: ReadLayout, query: ReadQuery): Shape {
  let first = -1
  let last = -1
  for (let i = 0; i < read.refChars.length; i++) {
    if (isBase(read.refChars[i])) {
      first = first < 0 ? i : first
      last = i
    }
  }
  return {
    read,
    query,
    first: read.start + first,
    last: read.start + last,
    deletions: deletionRuns(read),
  }
}

function candidateIndels(
  reads: ReadLayout[],
  ref: Reference,
  arrays: Interval[],
) {
  const end = ref.start + ref.seq.length
  const inArray = (from: number, to: number) =>
    arrays.some(array => from <= array.end && to >= array.start)
  const counts = new Map<string, { indel: Indel; reads: number }>()
  const count = (key: string, indel: Indel) => {
    const entry = counts.get(key) ?? { indel, reads: 0 }
    entry.reads++
    counts.set(key, entry)
  }
  for (const read of reads) {
    for (const [pos, deleted] of deletionRuns(read)) {
      if (pos >= ref.start && pos + deleted <= end) {
        count(`D${pos}:${deleted}`, { pos, deleted, inserted: '' })
      }
    }
    for (const [pos, inserted] of read.insertions) {
      if (pos > ref.start && pos < end) {
        count(`I${pos}:${inserted}`, { pos, deleted: 0, inserted })
      }
    }
  }
  return [...counts.values()]
    .filter(
      ({ indel, reads }) =>
        reads >= MIN_EVENT_READS &&
        !inArray(indel.pos, indel.pos + indel.deleted),
    )
    .sort((a, b) => b.reads - a.reads)
    .map(entry => entry.indel)
}

function carriesLike({ read, deletions }: Shape, indel: Indel) {
  const near = (pos: number) => Math.abs(pos - indel.pos) <= END_SLACK_BP
  return indel.deleted > 0
    ? deletions.some(([pos, deleted]) => near(pos) && deleted === indel.deleted)
    : read.insertions.has(indel.pos) ||
        [...read.insertions].some(
          ([pos, ins]) => near(pos) && ins.length === indel.inserted.length,
        )
}

function mismatches(length: number, base: Lookup, expected: Lookup) {
  let count = 0
  for (let i = 0; i < length; i++) {
    const b = base(i)
    const e = expected(i)
    if (b !== 'N' && e !== 'N' && b !== e) {
      count++
    }
  }
  return count
}

/**
 * How many fewer mismatches the bases have against the haplotype with the
 * indel than against the reference, or 0 unless that haplotype explains them
 * well and clearly better. A stretch running past the window is not judged.
 */
function judge(length: number, base: Lookup, onRef: Lookup, onAlt: Lookup) {
  const inWindow = Array.from({ length }, (_, i) => i).every(
    i => onRef(i) !== undefined && onAlt(i) !== undefined,
  )
  const alt = mismatches(length, base, onAlt)
  const improvement = mismatches(length, base, onRef) - alt
  return inWindow &&
    alt <=
      Math.min(
        MAX_ALT_MISMATCHES,
        Math.floor(MAX_ALT_MISMATCH_RATE * length),
      ) &&
    improvement >= MIN_IMPROVEMENT
    ? improvement
    : 0
}

/** the bases of the haplotype carrying the indel, onward from its start */
const altOnward =
  ({ pos, deleted, inserted }: Indel, ref: Reference) =>
  (j: number) =>
    j < inserted.length
      ? inserted[j]
      : refAt(ref, pos + deleted + j - inserted.length)

/** the bases of the haplotype carrying the indel, backward from its end */
const altBackward =
  ({ pos, inserted }: Indel, ref: Reference) =>
  (k: number) =>
    k < inserted.length
      ? inserted[inserted.length - 1 - k]
      : refAt(ref, pos - 1 - (k - inserted.length))

/** the read is anchored before the indel and its alignment stops at it */
const stopsAt = ({ read, first, last }: Shape, { pos, deleted }: Indel) =>
  first <= pos - MIN_ANCHOR &&
  last <= pos + deleted + END_SLACK_BP &&
  isBase(charAt(read, pos - 1))

/** the read is anchored after the indel and its alignment starts at it */
const startsAt = ({ read, first, last }: Shape, { pos, deleted }: Indel) =>
  last >= pos + deleted + MIN_ANCHOR &&
  first >= pos - END_SLACK_BP &&
  isBase(charAt(read, pos + deleted))

function realignTail(
  shape: Shape,
  indel: Indel,
  ref: Reference,
): Realigned | undefined {
  const { read, query } = shape
  const { pos, deleted, inserted } = indel
  const from = stopsAt(shape, indel)
    ? queryIndexAt(read, query, pos)
    : undefined
  const stretch =
    from === undefined
      ? ''
      : query.seq.slice(from, from + inserted.length + STRETCH_BP)
  const improvement =
    stretch.length >= inserted.length + MIN_ANCHOR
      ? judge(
          stretch.length,
          j => stretch[j],
          j => refAt(ref, pos + j),
          altOnward(indel, ref),
        )
      : 0
  const insertions = new Map([...read.insertions].filter(([at]) => at < pos))
  if (inserted) {
    insertions.set(pos, stretch.slice(0, inserted.length))
  }
  return improvement
    ? {
        improvement,
        read: {
          name: read.name,
          sample: read.sample,
          start: read.start,
          refChars:
            read.refChars.slice(0, pos - read.start) +
            SPANNED_GAP.repeat(deleted) +
            stretch.slice(inserted.length),
          insertions,
        },
      }
    : undefined
}

function realignHead(
  shape: Shape,
  indel: Indel,
  ref: Reference,
): Realigned | undefined {
  const { read, query } = shape
  const { pos, deleted, inserted } = indel
  const resume = pos + deleted
  const to = startsAt(shape, indel)
    ? queryIndexAt(read, query, resume)
    : undefined
  const stretch =
    to === undefined
      ? ''
      : query.seq.slice(Math.max(0, to - inserted.length - STRETCH_BP), to)
  const placed = stretch.length - inserted.length
  const improvement =
    placed >= MIN_ANCHOR
      ? judge(
          stretch.length,
          k => stretch[stretch.length - 1 - k],
          k => refAt(ref, resume - 1 - k),
          altBackward(indel, ref),
        )
      : 0
  const insertions = new Map(
    [...read.insertions].filter(([at]) => at >= resume),
  )
  if (inserted) {
    insertions.set(pos, stretch.slice(placed))
  }
  return improvement
    ? {
        improvement,
        read: {
          name: read.name,
          sample: read.sample,
          start: pos - placed,
          refChars:
            stretch.slice(0, placed) +
            SPANNED_GAP.repeat(deleted) +
            read.refChars.slice(resume - read.start),
          insertions,
        },
      }
    : undefined
}

const best = (realignments: (Realigned | undefined)[]) =>
  realignments.reduce<Realigned | undefined>(
    (found, next) =>
      next && (!found || next.improvement > found.improvement) ? next : found,
    undefined,
  )

function realignRead(shape: Shape, indels: Indel[], ref: Reference) {
  return best(
    indels
      .filter(indel => !carriesLike(shape, indel))
      .flatMap(indel => [
        realignTail(shape, indel, ref),
        realignHead(shape, indel, ref),
      ]),
  )?.read
}

/**
 * The reads, each one whose end spells an indel other reads carry given it, and
 * the names of those given one. A read given one keeps no query, since its row
 * no longer spells the read as aligned.
 */
export function realignReadEnds(
  reads: ReadLayout[],
  ref: Reference,
  arrays: Interval[] = [],
) {
  const indels = candidateIndels(reads, ref, arrays)
  const realigned = new Set<string>()
  const ret = reads.map(read => {
    const better =
      indels.length && read.query
        ? realignRead(shapeOf(read, read.query), indels, ref)
        : undefined
    if (better) {
      realigned.add(read.name)
    }
    return better ?? read
  })
  return { reads: ret, realigned }
}
