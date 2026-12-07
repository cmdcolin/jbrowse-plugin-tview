import { describe, expect, it } from 'vitest'

import { parseRead } from '../src/LaunchTView/readLayout'
import { realignReadEnds } from '../src/LaunchTView/realignEnds'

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
    expect(reads[2]!.query?.offset).toBe(0)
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
})
