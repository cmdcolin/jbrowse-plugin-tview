# jbrowse-plugin-tview

Commands, figures and demos: `docs/development.md`.

## Stack

- **Keep one `@jbrowse/mobx-state-tree` in the tree**
  (`pnpm why @jbrowse/mobx-state-tree` says "Found 1 version"). With two majors,
  model types stop narrowing across the `@jbrowse/core` boundary, far from the
  cause.
- Commit the `minimumReleaseAgeExclude` lines pnpm rewrites in
  `pnpm-workspace.yaml` when you bump the JBrowse beta.
- **Read `adapter` off a session track config directly, and its name through
  `getTrackName`**: v5 gives a frozen plain object, which `readConfObject`
  refuses.
- **Keep react-msaview out of the plugin's entry.** The view's state model is a
  thunk, so import `isTView` from `isTView.ts` and nothing but types from
  `model.ts` outside the panel, and open a view with `session.launchView`:
  `addView` throws until the model has loaded. After touching an import on the
  registration path, check the entry's static imports in `meta.json`.
- `pnpm build` also writes the UMD file, for configs written before the ESM
  build that name it on unpkg. New configs name the ESM one with `esmUrl`.
- Read the load's brackets from `transientHighlights['tview-load']`;
  `highlights` holds only what a reader added.

## Figures

- `.test-jbrowse` has to be a v5 nightly: react-msaview (11 on) imports
  `@jbrowse/core/util/tss-react`, which 4.3.0 does not re-export, and the
  configs name the ESM build, which only v5 loads. `pretest:e2e` creates the
  directory only when it is missing, so check `.test-jbrowse/version.txt`.
- Set `FIGURE_PORT` or `E2E_PORT` when 9000 is taken.

## Repeat measurement

- **Do not read or vendor TRGT's source.** Its license is a PacBio EULA that
  restricts use to PacBio data and forbids reverse engineering; cite the paper
  (doi:10.1038/s41587-023-02057-3). For Straglr and tandem-genotypes (GPL-3),
  LongTR and vamos (GPL-2), read the papers and copy no code. Truvari/adotto,
  cuteSV and otter/TREAT are MIT.
- The constants and figures were measured on PacBio HiFi alone, so treat
  `FLANK_BP` (`alleles.ts`) and the `repeatStats.ts` constants as unmeasured on
  ONT and short reads.
