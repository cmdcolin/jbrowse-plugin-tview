/**
 * Reads that carry an indel near one of their ends often do not say so in
 * their CIGAR: the aligner soft-clips the bases past the event, or runs them on
 * against the reference as mismatches, since a gap a few bases from the end
 * costs more than either. Such a read groups with the reference, or with
 * nothing, while its bases spell the other allele.
 *
 * Each indel that at least two reads carry is a candidate. A read without it
 * whose end, soft clip included, matches the haplotype with the indel and
 * clearly not the reference is rewritten to carry it, with its clipped bases
 * aligned.
 */
import { ABSENT, SPANNED_GAP, queryIndexAt } from './readLayout'

import type { ReadLayout, ReadQuery } from './readLayout'

const MIN_EVENT_READS = 2
const MIN_COMPARED = 4
const MAX_ALT_MISMATCH_RATE = 0.1
const MIN_IMPROVEMENT = 2
const MIN_ANCHOR = 5
const NEARBY_BP = 10

interface Indel {
  pos: number
  deleted: number
  inserted: string
}

interface Reference {
  seq: string
  start: number
}

interface Realigned {
  read: ReadLayout
  improvement: number
}

const isBase = (char: string | undefined) =>
  char !== undefined && char !== ABSENT && char !== SPANNED_GAP

function refAt(ref: Reference, pos: number) {
  const i = pos - ref.start
  return i >= 0 && i < ref.seq.length ? ref.seq[i]! : undefined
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

function candidateIndels(reads: ReadLayout[], ref: Reference) {
  const end = ref.start + ref.seq.length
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
    .filter(entry => entry.reads >= MIN_EVENT_READS)
    .sort((a, b) => b.reads - a.reads)
    .map(entry => entry.indel)
}

function carriesLike(read: ReadLayout, indel: Indel) {
  const near = (pos: number) => Math.abs(pos - indel.pos) <= NEARBY_BP
  return indel.deleted > 0
    ? deletionRuns(read).some(
        ([pos, deleted]) => near(pos) && deleted === indel.deleted,
      )
    : [...read.insertions].some(
        ([pos, ins]) => near(pos) && ins.length === indel.inserted.length,
      )
}

type Lookup = (i: number) => string | undefined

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
    alt <= MAX_ALT_MISMATCH_RATE * n &&
    improvement >= MIN_IMPROVEMENT
    ? improvement
    : 0
}

function alignedSpan(read: ReadLayout) {
  let first = -1
  let last = -1
  for (let i = 0; i < read.refChars.length; i++) {
    if (isBase(read.refChars[i])) {
      first = first < 0 ? i : first
      last = i
    }
  }
  return { first: read.start + first, last: read.start + last }
}

/** the read's end past the indel's start, laid on the haplotype carrying it */
function realignTail(
  read: ReadLayout,
  query: ReadQuery,
  indel: Indel,
  ref: Reference,
): Realigned | undefined {
  const { pos, deleted, inserted } = indel
  const span = alignedSpan(read)
  if (span.first > pos - MIN_ANCHOR || !isBase(read.refChars[pos - 1 - read.start])) {
    return undefined
  }
  const tail = query.seq.slice(queryIndexAt(read, query, pos))
  const altAt = (j: number) =>
    j < inserted.length ? inserted[j] : refAt(ref, pos + deleted + j - inserted.length)
  const improvement = judge(
    tail.length,
    j => tail[j],
    j => refAt(ref, pos + j),
    altAt,
  )
  if (!improvement) {
    return undefined
  }
  const kept = pos - read.start
  const insertions = new Map(
    [...read.insertions].filter(([at]) => at < pos),
  )
  const counts = new Map([...query.inserted].filter(([at]) => at < pos))
  const ins = tail.slice(0, inserted.length)
  if (ins) {
    insertions.set(pos, ins)
    counts.set(pos, ins.length)
  }
  return {
    improvement,
    read: {
      ...read,
      refChars:
        read.refChars.slice(0, kept) +
        SPANNED_GAP.repeat(deleted) +
        tail.slice(ins.length),
      insertions,
      query: { ...query, inserted: counts },
    },
  }
}

/** the read's start before the indel's end, laid on the haplotype carrying it */
function realignHead(
  read: ReadLayout,
  query: ReadQuery,
  indel: Indel,
  ref: Reference,
): Realigned | undefined {
  const { pos, deleted, inserted } = indel
  const resume = pos + deleted
  const span = alignedSpan(read)
  if (span.last < resume + MIN_ANCHOR || !isBase(read.refChars[resume - read.start])) {
    return undefined
  }
  const head = query.seq.slice(0, queryIndexAt(read, query, resume))
  const altAt = (k: number) =>
    k < inserted.length
      ? inserted[inserted.length - 1 - k]
      : refAt(ref, pos - 1 - (k - inserted.length))
  const improvement = judge(
    head.length,
    k => head[head.length - 1 - k],
    k => refAt(ref, resume - 1 - k),
    altAt,
  )
  if (!improvement) {
    return undefined
  }
  const ins = head.slice(Math.max(0, head.length - inserted.length))
  const placed = head.length - ins.length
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
        head.slice(0, placed) +
        SPANNED_GAP.repeat(deleted) +
        read.refChars.slice(resume - read.start),
      insertions,
      query: { ...query, offset: 0, inserted: counts },
    },
  }
}

function realignRead(read: ReadLayout, indels: Indel[], ref: Reference) {
  const query = read.query
  return query
    ? indels
        .filter(indel => !carriesLike(read, indel))
        .flatMap(indel => [
          realignTail(read, query, indel, ref),
          realignHead(read, query, indel, ref),
        ])
        .reduce<Realigned | undefined>(
          (best, next) =>
            next && (!best || next.improvement > best.improvement) ? next : best,
          undefined,
        )?.read
    : undefined
}

/**
 * The reads, each one whose end spells an indel other reads carry rewritten to
 * carry it, and the names of those rewritten
 */
export function realignReadEnds(reads: ReadLayout[], ref: Reference) {
  const indels = candidateIndels(reads, ref)
  const realigned = new Set<string>()
  const ret = reads.map(read => {
    const better = realignRead(read, indels, ref)
    if (better) {
      realigned.add(read.name)
    }
    return better ?? read
  })
  return { reads: ret, realigned }
}
