import { describe, expect, it } from 'vitest'

import { parseRead } from '../src/LaunchTView/readLayout'
import { realignReadEnds } from '../src/LaunchTView/realignEnds'
import { planTviewMsa } from '../src/LaunchTView/tview'

const REF =
  'ACGTTGCAACGTAGCTTACGGATCCAGTACGGTCAATGCCTAGGATCACTTGAGCCATAGCAGTTCGACGTACCGTAAGTCTGCAATCCGTGACTAGGCTTACG'
const DEL_AT = 20
const DEL_LEN = 8
const ALT = REF.slice(0, DEL_AT) + REF.slice(DEL_AT + DEL_LEN)
const INS = 'TTGACCA'
const INS_ALT = REF.slice(0, DEL_AT) + INS + REF.slice(DEL_AT)
const ref = { seq: REF, start: 0 }

function read(name: string, start: number, CIGAR: string, seq: string) {
  const f = { start, CIGAR, seq }
  return parseRead({ get: key => f[key as keyof typeof f] }, name)
}

const carriers = [
  read('d1', 0, `${DEL_AT}M${DEL_LEN}D20M`, ALT.slice(0, 40)),
  read('d2', 2, `${DEL_AT - 2}M${DEL_LEN}D20M`, ALT.slice(2, 40)),
]

describe('realignReadEnds', () => {
  it('lays a clipped tail that spells the deletion past it', () => {
    const clipped = read('c', 0, `${DEL_AT}M10S`, ALT.slice(0, DEL_AT + 10))
    const { reads, realigned } = realignReadEnds([...carriers, clipped], ref)
    expect([...realigned]).toEqual(['c'])
    expect(reads[2]!.refChars).toBe(
      REF.slice(0, DEL_AT) +
        '-'.repeat(DEL_LEN) +
        REF.slice(DEL_AT + DEL_LEN, DEL_AT + DEL_LEN + 10),
    )
  })

  it('moves a read whose end runs on into the deletion as mismatches', () => {
    const run = read('m', 0, `${DEL_AT + 10}M`, ALT.slice(0, DEL_AT + 10))
    const { reads } = realignReadEnds([...carriers, run], ref)
    expect(reads[2]!.refChars.slice(DEL_AT, DEL_AT + DEL_LEN)).toBe(
      '-'.repeat(DEL_LEN),
    )
  })

  it('lays a clipped head that spells the deletion before it', () => {
    const resume = DEL_AT + DEL_LEN
    const clipped = read(
      'h',
      resume,
      '10S15M',
      ALT.slice(DEL_AT - 10, DEL_AT + 15),
    )
    const { reads, realigned } = realignReadEnds([...carriers, clipped], ref)
    expect([...realigned]).toEqual(['h'])
    expect(reads[2]!.start).toBe(DEL_AT - 10)
    expect(reads[2]!.refChars).toBe(
      REF.slice(DEL_AT - 10, DEL_AT) +
        '-'.repeat(DEL_LEN) +
        REF.slice(resume, resume + 15),
    )
  })

  it('gives a clipped tail the insertion other reads carry', () => {
    const insCarriers = ['i1', 'i2'].map(name =>
      read(name, 0, `${DEL_AT}M${INS.length}I20M`, INS_ALT.slice(0, 47)),
    )
    const clipped = read('c', 0, `${DEL_AT}M12S`, INS_ALT.slice(0, DEL_AT + 12))
    const { reads, realigned } = realignReadEnds([...insCarriers, clipped], ref)
    expect([...realigned]).toEqual(['c'])
    expect(reads[2]!.insertions.get(DEL_AT)).toBe(INS)
    expect(reads[2]!.refChars).toBe(REF.slice(0, DEL_AT + 5))
  })

  it('leaves a read matching the reference past the site alone', () => {
    const plain = read('p', 0, '40M', REF.slice(0, 40))
    const { reads, realigned } = realignReadEnds([...carriers, plain], ref)
    expect(realigned.size).toBe(0)
    expect(reads[2]).toBe(plain)
  })

  it('leaves a clipped tail too short to tell the alleles apart', () => {
    const clipped = read('s', 0, `${DEL_AT}M3S`, ALT.slice(0, DEL_AT + 3))
    expect(realignReadEnds([...carriers, clipped], ref).realigned.size).toBe(0)
  })

  it('leaves a clipped tail that spells neither allele', () => {
    const clipped = read(
      'n',
      0,
      `${DEL_AT}M10S`,
      REF.slice(0, DEL_AT) + 'GGGGGGGGGG',
    )
    expect(realignReadEnds([...carriers, clipped], ref).realigned.size).toBe(0)
  })

  it('needs two reads to carry an indel before it is a candidate', () => {
    const clipped = read('c', 0, `${DEL_AT}M10S`, ALT.slice(0, DEL_AT + 10))
    expect(realignReadEnds([carriers[0]!, clipped], ref).realigned.size).toBe(0)
  })

  it('leaves a read whose alignment runs on past the site, its own indel included', () => {
    const homopolymer = REF.slice(0, 40) + 'T'.repeat(12) + REF.slice(40)
    const withT = (at: number, to: number) =>
      homopolymer.slice(0, at) + 'T' + homopolymer.slice(at, to)
    const tCarriers = ['t1', 't2'].map(name =>
      read(name, 0, '40M1I30M', withT(40, 70)),
    )
    const own = read('o', 0, '52M1I30M', withT(52, 82))
    const { reads, realigned } = realignReadEnds([...tCarriers, own], {
      seq: homopolymer,
      start: 0,
    })
    expect(realigned.size).toBe(0)
    expect(reads[2]!.insertions.get(52)).toBe('T')
  })

  it('leaves a read with an insertion of its own where the candidate is', () => {
    const insCarriers = ['i1', 'i2'].map(name =>
      read(name, 0, `${DEL_AT}M${INS.length}I20M`, INS_ALT.slice(0, 47)),
    )
    const own = read(
      'g',
      DEL_AT,
      `${INS.length}S3I20M`,
      INS + 'GGG' + REF.slice(DEL_AT, DEL_AT + 20),
    )
    const { reads, realigned } = realignReadEnds([...insCarriers, own], ref)
    expect(realigned.size).toBe(0)
    expect(reads[2]!.insertions.get(DEL_AT)).toBe('GGG')
  })

  it('leaves a read that starts inside an insertion, which it cannot carry whole', () => {
    const insCarriers = ['i1', 'i2'].map(name =>
      read(name, 0, `${DEL_AT}M${INS.length}I20M`, INS_ALT.slice(0, 47)),
    )
    const inside = read(
      'p',
      DEL_AT,
      '5S25M',
      INS.slice(-5) + REF.slice(DEL_AT, DEL_AT + 25),
    )
    expect(realignReadEnds([...insCarriers, inside], ref).realigned.size).toBe(
      0,
    )
  })

  it('leaves a read whose compared bases run past the window', () => {
    const insCarriers = ['i1', 'i2'].map(name =>
      read(name, 0, `${DEL_AT}M${INS.length}I6M`, INS_ALT.slice(0, 33)),
    )
    const clipped = read('c', 0, `${DEL_AT}M12S`, INS_ALT.slice(0, DEL_AT + 12))
    const window = { seq: REF.slice(0, DEL_AT + 6), start: 0 }
    expect(
      realignReadEnds([...insCarriers, clipped], window).realigned.size,
    ).toBe(0)
  })
})

describe('planTviewMsa with a read that clips a deletion', () => {
  const feature = (name: string, start: number, CIGAR: string, seq: string) => {
    const f = { name, start, CIGAR, seq }
    return { get: (key: string) => f[key as keyof typeof f] }
  }
  const features = [
    ...['d1', 'd2', 'd3', 'd4'].map(name =>
      feature(name, 0, `${DEL_AT}M${DEL_LEN}D40M`, ALT.slice(0, 60)),
    ),
    feature('clipped', 0, `${DEL_AT}M12S`, ALT.slice(0, DEL_AT + 12)),
    ...['r1', 'r2', 'r3', 'r4', 'r5'].map(name =>
      feature(name, 0, '60M', REF.slice(0, 60)),
    ),
  ]
  const plan = planTviewMsa({
    features,
    refName: 'chr1',
    start: 0,
    end: 60,
    sequence: REF.slice(0, 60),
  })

  it('draws the read as its CIGAR aligns it, ending at the clip', () => {
    const row = plan.reads.find(r => r.name === 'clipped')!
    expect(row.refChars).toBe(REF.slice(0, DEL_AT))
  })

  it('groups the read with the reads carrying the deletion', () => {
    expect(plan.alleles.get('clipped')).toBe(plan.alleles.get('d1'))
    expect(plan.alleles.get('d1')).not.toBe(plan.alleles.get('r1'))
    expect(plan.clusters.get('clipped')).toBe(plan.clusters.get('d1'))
  })
})

describe('planTviewMsa with an insertion two runs of reads place apart', () => {
  let seed = 5
  const random = () =>
    (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff
  const reference = Array.from(
    { length: 200 },
    () => 'ACGT'[Math.floor(random() * 4)],
  ).join('')
  const at = 60
  const inserted = 'TTGACCAGTCAA'
  const hap = reference.slice(0, at) + inserted + reference.slice(at)
  const feature = (name: string, start: number, CIGAR: string, seq: string) => {
    const f = { name, start, CIGAR, seq }
    return { get: (key: string) => f[key as keyof typeof f] }
  }
  const features = [
    ...[0, 1, 2].map(i =>
      feature(
        `l${i}`,
        10 + i,
        `${at - 10 - i}M12I60M`,
        hap.slice(10 + i, at + 72),
      ),
    ),
    ...[0, 1, 2, 3].map(i =>
      feature(
        `r${i}`,
        12 + i,
        `${at - 10 - i}M12I58M`,
        hap.slice(12 + i, at + 72),
      ),
    ),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i =>
      feature(`ref${i}`, 15 + i, '120M', reference.slice(15 + i, 135 + i)),
    ),
    ...[0, 1, 2].map(i =>
      feature(
        `c${i}`,
        20 + i,
        `${at - 20 - i}M30S`,
        hap.slice(20 + i, at + 30),
      ),
    ),
  ]
  const plan = planTviewMsa({
    features,
    refName: 'x',
    start: 0,
    end: 200,
    sequence: reference,
  })

  it('names each allele for an insertion the drawn rows have a column for', () => {
    const drawnSites = [...plan.layout.insWidths]
      .filter(([, width]) => width > 0)
      .map(([pos]) => `insertion:${pos}`)
    const events = [...plan.alleleEvents.values()].filter(event =>
      event.startsWith('insertion:'),
    )
    expect(events.length).toBeGreaterThan(0)
    for (const event of events) {
      expect(drawnSites).toContain(event)
    }
  })
})

describe('realignReadEnds beside a tandem array', () => {
  const pre =
    'GATTCGGTACTTGCAGGCTAATCGGTTACGCATGACTTGAGCTTAGCTGGATACCGTTGAGTCATGCG'
  const gap = 'TGGACTTAGG'
  const array = 'CA'.repeat(8)
  const post = 'CTGATCGTTAGCAGGTCTAAGCTTGCATGGCATTCGATGCAGGTTCAGATCCTGAGTCAAG'
  const at = 60
  const reference = pre.slice(0, at) + 'TT' + gap + array + post
  const expanded = pre.slice(0, at) + gap + 'CA' + array + post
  const arrayStart = at + 2 + gap.length
  const arrays = [{ start: arrayStart, end: arrayStart + array.length - 1 }]
  const deletionCarriers = ['d1', 'd2'].map(name =>
    read(
      name,
      5,
      `${at - 5}M2D${gap.length}M2I${array.length + 20}M`,
      expanded.slice(5, at + gap.length + 2 + array.length + 20),
    ),
  )

  it('leaves a read whose compared bases run into the array', () => {
    const clip = gap.length + array.length + 3
    const clipped = read(
      'c',
      20,
      `${at - 20}M${clip}S`,
      expanded.slice(20, at + clip),
    )
    const { realigned } = realignReadEnds(
      [...deletionCarriers, clipped],
      { seq: reference, start: 0 },
      arrays,
    )
    expect(realigned.size).toBe(0)
  })
})
