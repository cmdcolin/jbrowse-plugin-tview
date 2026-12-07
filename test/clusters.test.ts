import { describe, expect, it } from 'vitest'

import { clusterReads } from '../src/LaunchTView/clusters'
import {
  REFERENCE,
  parseRead,
  planHighlights,
  planLandmarks,
  planRowData,
  planTviewMsa,
} from '../src/LaunchTView/tview'

import type { AlignmentFeature } from '../src/LaunchTView/tview'

const REF = 'ACGTTGCAACGTAGCTTACGGATCCAGTAC'

function feature(f: {
  name: string
  start: number
  CIGAR: string
  seq: string
}): AlignmentFeature {
  return { get: (key: string) => f[key as keyof typeof f] }
}

const ALU = 'GGCCGGGCGCGG'

function withInsertion(name: string) {
  return feature({
    name,
    start: 0,
    CIGAR: `15M${ALU.length}I15M`,
    seq: REF.slice(0, 15) + ALU + REF.slice(15),
  })
}

function plain(name: string, seq = REF) {
  return feature({ name, start: 0, CIGAR: `${seq.length}M`, seq })
}

function snv(seq: string, pos: number, base: string) {
  return seq.slice(0, pos) + base + seq.slice(pos + 1)
}

function plan(features: AlignmentFeature[], samples?: string[]) {
  return planTviewMsa({
    features,
    refName: 'chr1',
    start: 0,
    end: REF.length,
    sequence: REF,
    sampleOf: samples ? i => samples[i] : undefined,
  })
}

function groups(clusters: Map<string, string>) {
  const ret: Record<string, string[]> = {}
  for (const [name, group] of clusters) {
    ret[group] = [...(ret[group] ?? []), name].sort()
  }
  return ret
}

describe('clusterAlleles', () => {
  const p = plan([
    withInsertion('ins1'),
    plain('ref1'),
    withInsertion('ins2'),
    plain('ref2'),
    withInsertion('ins3'),
  ])

  it('names each group for what its reads have at the site the groups differ at', () => {
    expect(Object.fromEntries(p.alleles)).toEqual({
      ins1: '+12bp',
      ins2: '+12bp',
      ins3: '+12bp',
      ref1: 'Reference',
      ref2: 'Reference',
    })
  })

  it('heads the first row of each group with its allele and read count', () => {
    const headings = Object.entries(planRowData(p)).flatMap(([name, row]) =>
      'alleleHeading' in row ? [[name, row.alleleHeading]] : [],
    )
    expect(headings).toEqual([
      [REFERENCE, REFERENCE],
      ['ins1', '+12bp, 3 reads'],
      ['ref1', 'Reference, 2 reads'],
    ])
  })

  it('colours the bracket of the insertion, fills its columns and marks it on the reference', () => {
    expect(planHighlights(p)).toEqual([
      {
        start: 16,
        end: 27,
        label: '+12bp after chr1:15',
        mark: 'bracket',
        color: '#9467bd',
      },
      { start: 16, end: 27, mark: 'band', color: '#9467bd33' },
    ])
    expect(planLandmarks(p)).toEqual([
      { refName: 'chr1', start: 15, end: 15, color: '#9467bd' },
    ])
  })

  it('names a sample whose reads agree for what they have where the samples differ', () => {
    const trio = plan(
      [
        withInsertion('son1'),
        plain('son2'),
        withInsertion('son3'),
        plain('son4'),
        plain('mum1'),
        plain('mum2'),
        plain('mum3'),
      ],
      ['son', 'son', 'son', 'son', 'mum', 'mum', 'mum'],
    )
    expect(trio.clusters.has('mum1')).toBe(false)
    expect(planRowData(trio).mum1).toEqual({
      sample: 'mum',
      allele: 'Reference',
      alleleHeading: 'Reference, 3 reads',
    })
  })

  it('lists the reference first in grey, then the other alleles in a colour each', () => {
    expect([...p.alleleColors]).toEqual([
      ['Reference', '#9e9e9e'],
      ['+12bp', '#9467bd'],
    ])
  })

  it('marks an expanded repeat where the reads have the expansion, and fills the columns the reference lacks', () => {
    const flank = 'TTGCAGGATC'
    const sequence = `${flank}${'CAG'.repeat(4)}${flank}`
    const expanded = (name: string) =>
      feature({
        name,
        start: 0,
        CIGAR: '10M9I22M',
        seq: `${flank}${'CAG'.repeat(7)}${flank}`,
      })
    const repeat = planTviewMsa({
      features: [
        expanded('long1'),
        expanded('long2'),
        plain('ref1', sequence),
        plain('ref2', sequence),
      ],
      refName: 'chr1',
      start: 0,
      end: sequence.length,
      sequence,
    })
    expect(planLandmarks(repeat)).toEqual([
      { refName: 'chr1', start: 10, end: 10, color: '#9467bd' },
    ])
    expect(planHighlights(repeat).filter(h => h.mark === 'band')).toEqual([
      { start: 23, end: 31, mark: 'band', color: '#9467bd33' },
    ])
  })

  it('leaves the bracket of an insertion one read has uncoloured', () => {
    const lone = plan([
      withInsertion('ins1'),
      ...Array.from({ length: 9 }, (_, i) => plain(`ref${i}`)),
    ])
    expect(planHighlights(lone).map(h => h.color)).toEqual([undefined])
    expect(planLandmarks(lone)).toEqual([])
  })
})

describe('clusterReads', () => {
  it('puts the reads with an insertion in one group and the rest in another', () => {
    const p = plan([
      withInsertion('ins1'),
      plain('ref1'),
      withInsertion('ins2'),
      plain('ref2'),
      withInsertion('ins3'),
      plain('ref3'),
    ])
    expect(groups(p.clusters)).toEqual({
      A: ['ins1', 'ins2', 'ins3'],
      B: ['ref1', 'ref2', 'ref3'],
    })
  })

  it('leaves out a read that does not span the insertion site', () => {
    const p = plan([
      withInsertion('ins1'),
      withInsertion('ins2'),
      plain('ref1'),
      plain('ref2'),
      feature({ name: 'short', start: 0, CIGAR: '10M', seq: REF.slice(0, 10) }),
    ])
    expect(p.clusters.has('short')).toBe(false)
    expect(groups(p.clusters)).toEqual({
      A: ['ins1', 'ins2'],
      B: ['ref1', 'ref2'],
    })
  })

  it('splits on a heterozygous base and ignores one read with an error', () => {
    const alt = snv(REF, 5, 'A')
    const p = plan([
      plain('alt1', alt),
      plain('alt2', alt),
      plain('alt3', snv(alt, 20, 'T')),
      plain('ref1'),
      plain('ref2'),
      plain('ref3'),
    ])
    expect(groups(p.clusters)).toEqual({
      A: ['alt1', 'alt2', 'alt3'],
      B: ['ref1', 'ref2', 'ref3'],
    })
  })

  it('gives no groups where the reads agree', () => {
    const p = plan([
      plain('r1'),
      plain('r2'),
      plain('r3', snv(REF, 8, 'T')),
      plain('r4'),
    ])
    expect(p.clusters.size).toBe(0)
  })

  it('groups each sample on its own, the insertion first in every band', () => {
    const p = plan(
      [
        plain('son_ref1'),
        withInsertion('son_ins1'),
        plain('son_ref2'),
        withInsertion('son_ins2'),
        plain('mother1'),
        plain('mother2'),
        withInsertion('father_ins1'),
        plain('father_ref1'),
        withInsertion('father_ins2'),
        plain('father_ref2'),
      ],
      [
        'son',
        'son',
        'son',
        'son',
        'mother',
        'mother',
        'father',
        'father',
        'father',
        'father',
      ],
    )
    expect(groups(p.clusters)).toEqual({
      A: ['father_ins1', 'father_ins2', 'son_ins1', 'son_ins2'],
      B: ['father_ref1', 'father_ref2', 'son_ref1', 'son_ref2'],
    })
  })

  it('never groups the reference row', () => {
    const reads = [
      withInsertion('a'),
      withInsertion('b'),
      plain('c'),
      plain('d'),
    ]
    const parsed = [
      {
        name: REFERENCE,
        sample: REFERENCE,
        start: 0,
        refChars: REF,
        insertions: new Map<number, string>(),
      },
      ...reads.map(f => parseRead(f, String(f.get('name')))),
    ]
    expect(
      clusterReads(parsed, [], { start: 0, end: REF.length }, REFERENCE).has(
        REFERENCE,
      ),
    ).toBe(false)
  })
})
