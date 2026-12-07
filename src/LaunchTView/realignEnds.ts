/**
 * Reads that carry an indel near one of their ends often do not say so in
 * their CIGAR: the aligner soft-clips the bases past the event, or runs them on
 * against the reference as mismatches, since a gap a few bases from the end
 * costs more than either. Such a read groups with the reference, or with
 * nothing, while its bases spell the other allele.
 *
 * Each indel that at least two reads carry is a candidate. A read whose
 * alignment stops at a candidate it lacks, and whose next bases, soft clip
 * included, match the haplotype with the indel and clearly not the reference,
 * is rewritten to carry it, those bases aligned past it. Only a short stretch
 * past the event is compared and laid, so a read's own indels further on are
 * never reached. Candidates in a tandem array are left to the array blocks.
 */
import { ABSENT, SPANNED_GAP, queryIndexAt } from './readLayout'

import type { ReadLayout, ReadQuery } from './readLayout'

const MIN_EVENT_READS = 2
const MIN_COMPARED = 4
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
    if (base(i) !== expected(i)) {
      count++
    }
  }
  return count
}

/**
 * How many fewer mismatches the read's bases have against the haplotype with
 * the indel than against the reference, counted where both are known, or 0
 * unless that haplotype explains them well and clearly better
 */
function judge(length: number, base: Lookup, onRef: Lookup, onAlt: Lookup) {
  const compared = Array.from({ length }, (_, i) => i).filter(
    i =>
      base(i) !== 'N' &&
      onRef(i) !== undefined &&
      onAlt(i) !== undefined &&
      onRef(i) !== 'N' &&
      onAlt(i) !== 'N',
  )
  const at = (lookup: Lookup) => (k: number) => lookup(compared[k]!)
  const n = compared.length
  const alt = mismatches(n, at(base), at(onAlt))
  const improvement = mismatches(n, at(base), at(onRef)) - alt
  return n >= MIN_COMPARED &&
    alt <=
      Math.min(MAX_ALT_MISMATCHES, Math.floor(MAX_ALT_MISMATCH_RATE * n)) &&
    improvement >= MIN_IMPROVEMENT
    ? improvement
    : 0
}

/** the read's next bases past the indel's start, laid on the haplotype carrying it */
function realignTail(
  { read, query, first, last }: Shape,
  indel: Indel,
  ref: Reference,
): Realigned | undefined {
  const { pos, deleted, inserted } = indel
  if (
    first > pos - MIN_ANCHOR ||
    last > pos + deleted + END_SLACK_BP ||
    !isBase(charAt(read, pos - 1))
  ) {
    return undefined
  }
  const from = queryIndexAt(read, query, pos)
  const stretch = query.seq.slice(from, from + inserted.length + STRETCH_BP)
  const improvement = judge(
    stretch.length,
    j => stretch[j],
    j => refAt(ref, pos + j),
    j =>
      j < inserted.length
        ? inserted[j]
        : refAt(ref, pos + deleted + j - inserted.length),
  )
  if (!improvement) {
    return undefined
  }
  const ins = stretch.slice(0, inserted.length)
  const insertions = new Map([...read.insertions].filter(([at]) => at < pos))
  const counts = new Map([...query.inserted].filter(([at]) => at < pos))
  if (ins) {
    insertions.set(pos, ins)
    counts.set(pos, ins.length)
  }
  return {
    improvement,
    read: {
      ...read,
      refChars:
        read.refChars.slice(0, pos - read.start) +
        SPANNED_GAP.repeat(deleted) +
        stretch.slice(ins.length),
      insertions,
      query: { ...query, inserted: counts },
    },
  }
}

/** the read's bases before the indel's end, laid on the haplotype carrying it */
function realignHead(
  { read, query, first, last }: Shape,
  indel: Indel,
  ref: Reference,
): Realigned | undefined {
  const { pos, deleted, inserted } = indel
  const resume = pos + deleted
  if (
    last < resume + MIN_ANCHOR ||
    first < pos - END_SLACK_BP ||
    !isBase(charAt(read, resume))
  ) {
    return undefined
  }
  const to = queryIndexAt(read, query, resume)
  const from = Math.max(0, to - inserted.length - STRETCH_BP)
  const stretch = query.seq.slice(from, to)
  const back = (k: number) => stretch[stretch.length - 1 - k]
  const improvement = judge(
    stretch.length,
    back,
    k => refAt(ref, resume - 1 - k),
    k =>
      k < inserted.length
        ? inserted[inserted.length - 1 - k]
        : refAt(ref, pos - 1 - (k - inserted.length)),
  )
  if (!improvement) {
    return undefined
  }
  const ins = stretch.slice(Math.max(0, stretch.length - inserted.length))
  const placed = stretch.length - ins.length
  const insertions = new Map(
    [...read.insertions].filter(([at]) => at >= resume),
  )
  const counts = new Map([...query.inserted].filter(([at]) => at >= resume))
  if (ins) {
    insertions.set(pos, ins)
    counts.set(pos, ins.length)
  }
  return {
    improvement,
    read: {
      ...read,
      start: pos - placed,
      refChars:
        stretch.slice(0, placed) +
        SPANNED_GAP.repeat(deleted) +
        read.refChars.slice(resume - read.start),
      insertions,
      query: { ...query, offset: from, inserted: counts },
    },
  }
}

function realignRead(shape: Shape, indels: Indel[], ref: Reference) {
  return indels
    .filter(indel => !carriesLike(shape, indel))
    .flatMap(indel => [
      realignTail(shape, indel, ref),
      realignHead(shape, indel, ref),
    ])
    .reduce<Realigned | undefined>(
      (best, next) =>
        next && (!best || next.improvement > best.improvement) ? next : best,
      undefined,
    )?.read
}

/**
 * The reads, each one whose end spells an indel other reads carry rewritten to
 * carry it, and the names of those rewritten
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
