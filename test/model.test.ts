import { getSnapshot } from '@jbrowse/mobx-state-tree'
import { observable } from 'mobx'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchTviewPlan } from '../src/LaunchTView/fetchTviewPlan'
import { REFERENCE } from '../src/LaunchTView/tview'
import stateModelFactory from '../src/TViewPanel/model'
import { MODIFICATION_MARK } from '../src/TViewPanel/modifications'
import { fakeSession } from './fakeSession'

import type { TviewPlanResult } from '../src/LaunchTView/TviewGetPlanRpc/TviewGetPlan'

const session = vi.hoisted(() => ({ current: {} }))

vi.mock('@jbrowse/core/util', async importOriginal => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getSession: () => session.current,
}))
vi.mock('../src/LaunchTView/fetchTviewPlan', () => ({
  fetchTviewPlan: vi.fn(),
}))

const fetchPlan = vi.mocked(fetchTviewPlan)

/**
 * ctgA:101..110 by hand, 0-based 100..109 = ACGTCAGCAT. Two columns are
 * inserted before 102, and 104..107 (CAGC) is an array block six columns wide
 * in which the reference allele has two gaps. The last block column is a gap in
 * every row, so hiding gappy columns has one to hide.
 */
const REFERENCE_ROW = 'AC--GTCA-GC-AT'
const READ_ROW = 'ACTTGTCAAGC-AT'
const REFERENCE_POS_BY_COLUMN = [
  100, 101, 102, 102, 102, 103, 104, 105, 106, 106, 107, 108, 108, 109,
]

function handBuilt(overrides: Partial<TviewPlanResult> = {}): TviewPlanResult {
  return {
    msa: `>${REFERENCE}\n${REFERENCE_ROW}\n>read\n${READ_ROW}\n`,
    rowData: {
      [REFERENCE]: { alleleHeading: REFERENCE, copies: 4 },
      read: { sample: 'HG002', copies: 5 },
    },
    highlights: [
      { start: 3, end: 4, label: '+2bp after ctgA:102', mark: 'bracket' },
      {
        start: 7,
        end: 12,
        label: '(CAGC)x1 in the reference',
        mark: 'bracket',
      },
    ],
    columnCount: REFERENCE_ROW.length,
    cellCount: 2 * REFERENCE_ROW.length,
    region: { refName: 'ctgA', start: 100, end: 110 },
    hasSubject: true,
    hasClusters: false,
    landmarks: [],
    alleleColors: [],
    samples: ['HG002'],
    ...overrides,
  }
}

const hovered = observable.box<unknown>(undefined)

function view(snapshot: Record<string, unknown> = {}) {
  return stateModelFactory().create({
    type: 'TView',
    id: 'tview1',
    connectedViewId: 'lgv',
    init: { assembly: 'volvox', loc: 'ctgA:101..110', tracks: ['volvox_bam'] },
    ...snapshot,
  })
}

async function loaded(snapshot: Record<string, unknown> = {}) {
  const model = view(snapshot)
  await new Promise(r => setTimeout(r, 0))
  return model
}

function writtenKeys(model: ReturnType<typeof view>, keys: string[]) {
  return Object.keys(getSnapshot(model)).filter(key => keys.includes(key))
}

beforeEach(() => {
  vi.clearAllMocks()
  hovered.set(undefined)
  session.current = {
    ...fakeSession(['volvox_bam']),
    views: [{ id: 'lgv' }],
    get hovered() {
      return hovered.get()
    },
  }
  fetchPlan.mockResolvedValue(handBuilt())
})

describe('a view from a bare init', () => {
  it('bands rows by sample under labels running up, the reference first, and orders by copies', async () => {
    const model = await loaded()
    expect(model.facet).toEqual({
      field: 'sample',
      sort: ['', 'HG002'],
      labelDirection: 'up',
    })
    expect(model.rows).toEqual({
      sort: [
        REFERENCE,
        { field: 'copies', order: 'descending' },
        { field: 'cluster' },
      ],
    })
    expect(model.rowPanels.map(p => p.mark)).toEqual(['bar', 'text'])
    expect(model.rowNames).toEqual([REFERENCE, 'read'])
    expect(
      model.resolvedClades.map(({ label, labelDirection }) => ({
        label,
        labelDirection,
      })),
    ).toEqual([{ label: 'HG002', labelDirection: 'up' }])
    expect(JSON.parse(model.data.treeMetadata!)).toEqual(handBuilt().rowData)
  })

  it('keeps file order and draws no copy panel without a subject array', async () => {
    fetchPlan.mockResolvedValue(handBuilt({ hasSubject: false }))
    const model = await loaded()
    expect(model.rows).toEqual({ sort: [REFERENCE, { field: 'cluster' }] })
    expect(model.rowPanels).toHaveLength(0)
  })

  it('draws a strip for the allele groups when the reads split into some', async () => {
    fetchPlan.mockResolvedValue(handBuilt({ hasClusters: true }))
    const model = await loaded()
    expect(model.rowPanels.map(p => p.mark)).toEqual([
      'rect',
      'text',
      'bar',
      'text',
    ])
  })

  it('reads every row against the reference, in DNA colours', async () => {
    const model = await loaded()
    expect(model.relativeTo).toBe(REFERENCE)
    expect(model.resolvedResidues).toMatchObject({
      fill: { field: 'letter', scheme: 'jbrowse_dna' },
      color: undefined,
    })
    expect(model.rowHeight).toBe(14)
    expect(model.labelsAlign).toBe('right')
  })

  it('reads inserted bases against their column and keeps the reference columns', async () => {
    const model = await loaded()
    expect(model.consensusInGaps).toBe(true)
    expect(model.keepReferenceColumns).toBe(true)
    const snapshot = getSnapshot(model)
    expect(snapshot).not.toHaveProperty('consensusInGaps')
    expect(snapshot).not.toHaveProperty('keepReferenceColumns')
  })

  it('hides an inserted column only one of 20 rows has, unless the reader set a threshold', async () => {
    const rows = Array.from({ length: 19 }, (_, i) => `r${i}`)
    const msa = [REFERENCE, ...rows]
      .map(name => `>${name}\n${REFERENCE_ROW}\n`)
      .join('')
    const rowData = Object.fromEntries(
      [REFERENCE, ...rows].map(name => [name, { sample: 'HG002' }]),
    )
    fetchPlan.mockResolvedValue(handBuilt({ msa, rowData }))
    expect((await loaded()).allowedGappyness).toBe(95)
    expect((await loaded({ allowedGappyness: 50 })).allowedGappyness).toBe(50)
  })

  it('writes none of its defaults into the snapshot, and keeps a value the reader set', async () => {
    expect(
      writtenKeys(await loaded(), [
        'rowHeight',
        'labels',
        'residues',
        'tracks',
      ]),
    ).toEqual([])
    const model = await loaded({ rowHeight: 16, labels: { align: 'left' } })
    expect(model.rowHeight).toBe(16)
    expect(model.labelsAlign).toBe('left')
  })

  it('numbers the reference row in the genome’s coordinates', async () => {
    expect((await loaded()).rowCoordinates).toEqual([
      { row: REFERENCE, start: 101, name: 'ctgA' },
    ])
  })

  it('fits the column width to the column count', async () => {
    fetchPlan.mockResolvedValue(handBuilt({ columnCount: 600 }))
    expect((await loaded()).colWidth).toBe(5)
  })

  it('keeps a column width the snapshot sets', async () => {
    fetchPlan.mockResolvedValue(handBuilt({ columnCount: 600 }))
    expect((await loaded({ colWidth: 7 })).colWidth).toBe(7)
  })

  it('keeps neither the alignment nor the row table in its snapshot', async () => {
    const snapshot = getSnapshot(await loaded())
    expect(snapshot.data).toEqual({})
    expect(snapshot.init).toBeDefined()
  })
})

const SAVED_BY_3_1_1 = {
  rowTransform: {
    facet: { field: 'sample', sort: [REFERENCE, 'HG002'] },
    sort: [{ field: 'copies', order: 'descending' }, { field: 'cluster' }],
  },
  rowPanels: [
    {
      kind: 'strip',
      header: 'group',
      width: 8,
      encoding: {
        fill: {
          field: 'cluster',
          scale: { type: 'ordinal', scheme: 'okabeito' },
          legend: { title: 'allele group' },
        },
      },
    },
    {
      kind: 'bar',
      header: 'copies',
      width: 60,
      encoding: { x: { field: 'copies', scale: { domainMin: 0 } } },
    },
  ],
  marks: [
    {
      kind: 'features',
      height: { band: 1 },
      encoding: {
        fill: {
          field: 'probability',
          scale: {
            type: 'linear',
            domainMin: 0,
            domainMax: 100,
            range: ['#0000ff', '#ff0000'],
          },
          legend: { title: 'modification %' },
        },
      },
    },
  ],
}

function notices(model: ReturnType<typeof view>) {
  return [
    ...model.warnings,
    ...model.rowsWarnings,
    ...model.scaleProblems,
    ...model.markProblems,
  ]
}

const shownTracks = (model: ReturnType<typeof view>) =>
  model.shownTracks.map(t => t.model.id)

describe('a session saved by 3.1.1', () => {
  it('opens in the 12.0 spellings, in DNA colours with labels on the right', async () => {
    const model = view(SAVED_BY_3_1_1)
    expect(model.rows).toEqual({
      sort: [{ field: 'copies', order: 'descending' }, { field: 'cluster' }],
    })
    expect(model.facet).toEqual({
      field: 'sample',
      sort: [REFERENCE, 'HG002'],
    })
    expect(model.rowPanels).toEqual([
      {
        mark: 'rect',
        name: 'group',
        width: 8,
        encoding: {
          color: {
            field: 'cluster',
            scale: { type: 'ordinal', scheme: 'okabeito' },
            legend: { title: 'allele group' },
          },
        },
      },
      {
        mark: 'bar',
        name: 'copies',
        width: 60,
        encoding: { x: { field: 'copies', scale: { domainMin: 0 } } },
      },
    ])
    expect(model.marks).toEqual([MODIFICATION_MARK])
    await new Promise(r => setTimeout(r, 0))
    expect(model.resolvedResidues).toMatchObject({
      fill: { field: 'letter', scheme: 'jbrowse_dna' },
      color: undefined,
    })
    expect(model.labelsAlign).toBe('right')
    expect(shownTracks(model)).toContain('position-ruler')
    expect(shownTracks(model)).not.toContain('conservation')
    expect(notices(model)).toEqual([])
    expect(
      writtenKeys(model, [
        'rowTransform',
        'residueColor',
        'labelsAlignRight',
        'turnedOffTracks',
        'residues',
        'labels',
        'tracks',
      ]),
    ).toEqual([])
  })

  it("keeps the reader's choices", async () => {
    const model = await loaded({
      ...SAVED_BY_3_1_1,
      labelsAlignRight: false,
      residueColor: { field: 'feature' },
      turnedOffTracks: { 'position-ruler': true, conservation: false },
    })
    expect(model.labelsAlign).toBe('left')
    expect(model.resolvedResidues.fill).toMatchObject({
      field: 'feature',
      scheme: 'jbrowse_dna',
    })
    expect(shownTracks(model)).not.toContain('position-ruler')
    expect(shownTracks(model)).toContain('conservation')
    expect(notices(model)).toEqual([])
    expect(getSnapshot(model)).toMatchObject({
      labels: { align: 'left' },
      residues: { encoding: { fill: {} } },
      tracks: {
        'position-ruler': { show: false },
        conservation: { show: true },
      },
    })
  })
})

describe('the bracket highlights', () => {
  const brackets = (model: ReturnType<typeof view>) =>
    model.highlightTrackModels.flatMap(t => t.model.bands?.map(b => b.label))

  it('draws a load’s brackets without keeping them in the snapshot', async () => {
    const own = { start: 1, end: 2, label: 'mine' }
    const model = await loaded({ highlights: [own] })
    expect(model.highlights).toEqual([own])
    expect(brackets(model)).toEqual(handBuilt().highlights.map(h => h.label))

    fetchPlan.mockResolvedValue(
      handBuilt({
        highlights: [{ start: 5, end: 5, label: 'next', mark: 'bracket' }],
      }),
    )
    model.setInit({ ...model.init!, loc: 'ctgA:102..111' })
    await new Promise(r => setTimeout(r, 0))
    expect(model.highlights).toEqual([own])
    expect(brackets(model)).toEqual(['next'])
  })

  it('drops the copies a session saved by 3.0.0 carries', async () => {
    const model = await loaded({ highlights: handBuilt().highlights })
    expect(model.highlights).toEqual([])
    expect(brackets(model)).toEqual(handBuilt().highlights.map(h => h.label))
  })
})

describe('a load over another region', () => {
  function rowsOf(count: number, columnCount = REFERENCE_ROW.length) {
    const names = [
      REFERENCE,
      ...Array.from({ length: count - 1 }, (_, i) => `r${i}`),
    ]
    return handBuilt({
      msa: names.map(name => `>${name}\n${REFERENCE_ROW}\n`).join(''),
      rowData: Object.fromEntries(
        names.map(name => [name, { sample: 'HG002' }]),
      ),
      columnCount,
    })
  }

  async function moveTo(
    model: ReturnType<typeof view>,
    plan: TviewPlanResult,
    region = { refName: 'ctgA', start: 500, end: 510 },
  ) {
    fetchPlan.mockResolvedValue({ ...plan, region })
    model.setInit({ ...model.init!, loc: 'ctgA:501..510' })
    await new Promise(r => setTimeout(r, 0))
  }

  it('fits the threshold and column width again after a session restore', async () => {
    fetchPlan.mockResolvedValue(rowsOf(20, 3000))
    const saved = JSON.parse(JSON.stringify(getSnapshot(await loaded())))
    const model = await loaded(saved)
    expect(model.allowedGappyness).toBe(95)
    expect(model.colWidth).toBe(1)

    await moveTo(model, rowsOf(500))
    expect(model.allowedGappyness).toBe(99.8)
    expect(model.colWidth).toBe(10)
  })

  it('keeps a threshold and column width the reader set', async () => {
    fetchPlan.mockResolvedValue(rowsOf(20, 3000))
    const model = await loaded()
    model.setAllowedGappyness(50)
    model.setColWidth(7)
    await moveTo(model, rowsOf(500))
    expect(model.allowedGappyness).toBe(50)
    expect(model.colWidth).toBe(7)
  })

  it('drops the clicked and hovered columns and the selection', async () => {
    const model = await loaded({ connectedViewId: undefined })
    model.setMouseClickPos(5, 0)
    model.setMousePos(3, 0)
    expect(model.connectedHighlights).toHaveLength(2)
    model.setSelection({ start: 2, end: 4 })
    model.setTrimToSelection(true)

    await moveTo(model, handBuilt())
    expect(model.connectedHighlights).toEqual([])
    expect(model.selection).toBeUndefined()
    expect(model.trimToSelection).toBe(false)
  })

  it('keeps a restored selection on its first load', async () => {
    const model = await loaded({ selection: { start: 2, end: 4 } })
    expect(model.selection).toEqual({ start: 2, end: 4 })
  })
})

describe('the toolbar', () => {
  it('is the icon one unless the snapshot says otherwise', async () => {
    const model = await loaded()
    expect(model.embeddedMode).toBe(true)
    expect(getSnapshot(model)).not.toHaveProperty('embeddedMode')
    expect((await loaded({ embeddedMode: false })).embeddedMode).toBe(false)
  })
})

describe('column to reference position', () => {
  it('reads the reference row, an inserted or gapped column taking the next base', async () => {
    // the fixture's last block column is a gap in every row, which hideGaps
    // may hide, and this reads every column of the file
    const model = await loaded({ hideGaps: false })
    expect(model.blanks).toEqual([])
    expect(
      REFERENCE_ROW.split('').map((_, col) => model.colToGenomeRegion(col)),
    ).toEqual(
      REFERENCE_POS_BY_COLUMN.map(start => ({
        refName: 'ctgA',
        start,
        end: start + 1,
      })),
    )
  })

  it('counts past hidden gappy columns', async () => {
    const model = await loaded()
    model.setAllowedGappyness(50)
    expect(model.blanks.length).toBeGreaterThan(0)
    const visible = REFERENCE_ROW.length - model.blanks.length
    for (let col = 0; col < visible; col++) {
      const global = model.visibleColToGlobalCol(col)
      expect(model.colToGenomeRegion(col)?.start).toBe(
        REFERENCE_POS_BY_COLUMN[global],
      )
    }
  })
})

describe('the genome hover', () => {
  const genomeHover = (model: ReturnType<typeof view>) =>
    model.transientHighlights['genome-hover']

  it('highlights the hovered base as a residue of the reference row', async () => {
    const model = await loaded()
    hovered.set({ hoverPosition: { refName: 'ctgA', coord: 103 } })
    expect(genomeHover(model)).toEqual([{ row: REFERENCE, start: 3, end: 3 }])
    expect(JSON.stringify(getSnapshot(model))).not.toContain('genome-hover')
  })

  it('clears outside the window, in another view and when the hover goes', async () => {
    const model = await loaded()
    hovered.set({ hoverPosition: { refName: 'ctgA', coord: 103 } })
    hovered.set({ hoverPosition: { refName: 'ctgA', coord: 111 } })
    expect(genomeHover(model)).toBeUndefined()
    hovered.set({ hoverPosition: { refName: 'ctgB', coord: 103 } })
    expect(genomeHover(model)).toBeUndefined()
    hovered.set({ hoverPosition: { refName: 'ctgA', coord: 101 } })
    expect(genomeHover(model)).toHaveLength(1)
    hovered.set({
      hoverPosition: { refName: 'ctgA', coord: 101 },
      viewId: 'another_lgv',
    })
    expect(genomeHover(model)).toBeUndefined()
    hovered.set({
      hoverPosition: { refName: 'ctgA', coord: 101 },
      viewId: 'lgv',
    })
    expect(genomeHover(model)).toHaveLength(1)
    hovered.set(undefined)
    expect(genomeHover(model)).toBeUndefined()
  })

  it('does not move the alignment’s own hovered column', async () => {
    const model = await loaded()
    hovered.set({ hoverPosition: { refName: 'ctgA', coord: 103 } })
    expect(model.mouseCol).toBeUndefined()
    expect(model.connectedHighlights).toEqual([])
  })
})

describe('the view menu', () => {
  function connect(tracks: string[], start: number, end: number) {
    session.current = {
      ...fakeSession(['volvox_bam', 'volvox_bam_again']),
      views: [
        {
          id: 'lgv',
          tracks: tracks.map(trackId => ({
            configuration: { trackId },
            displays: [{ type: 'LinearAlignmentsDisplay' }],
          })),
          visibleWholeBaseRegions: [
            { assemblyName: 'volvox', refName: 'ctgA', start, end },
          ],
        },
      ],
      hovered: undefined,
    }
  }

  function item(model: ReturnType<typeof view>, label: string) {
    const found = model.menuItems().find(i => 'label' in i && i.label === label)
    return found && 'onClick' in found ? found : undefined
  }

  function subMenu(model: ReturnType<typeof view>, label: string) {
    const found = model.menuItems().find(i => 'label' in i && i.label === label)
    return found && 'subMenu' in found && Array.isArray(found.subMenu)
      ? found.subMenu
      : []
  }

  it('reloads over the connected view’s region', async () => {
    connect(['volvox_bam'], 200, 300)
    const model = await loaded()
    item(model, "Show the connected view's current region")?.onClick()
    await new Promise(r => setTimeout(r, 0))
    expect(model.init?.loc).toBe('ctgA:201..300')
    expect(fetchPlan).toHaveBeenCalledTimes(2)
    expect(fetchPlan.mock.calls[1]![0].region).toEqual({
      assemblyName: 'volvox',
      refName: 'ctgA',
      start: 200,
      end: 300,
    })
  })

  it('reloads with a track ticked in its Tracks submenu', async () => {
    connect(['volvox_bam', 'volvox_bam_again'], 100, 110)
    const model = await loaded()
    const row = subMenu(model, 'Tracks')[1]
    expect(row).toMatchObject({ label: 'volvox_bam_again.bam', checked: false })
    if (row && 'onClick' in row) {
      row.onClick()
    }
    await new Promise(r => setTimeout(r, 0))
    expect(fetchPlan).toHaveBeenCalledTimes(2)
    expect(
      fetchPlan.mock.calls[1]![0].sources.map(source => source.trackId),
    ).toEqual(['volvox_bam', 'volvox_bam_again'])
  })

  it('says there is no region to show without a connected genome view', async () => {
    const model = await loaded()
    expect(
      item(model, "Show the connected view's current region"),
    ).toMatchObject({ disabled: true, subLabel: 'No connected genome view' })
  })
})
