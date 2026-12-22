## [4.0.1](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v4.0.0...v4.0.1) (2026-12-22)

### Chores

- React-msaview 13.6.0, whose gap threshold counts only the rows with a sequence and hides a column holding only gaps by default ([8f4c5d6](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/8f4c5d67f08e05035f4571ff4e025aee7ed49745))

### Other Changes

- The column mapping test keeps every column of its fixture, whose last block column is a gap in every row and which the next react-msaview hides by default ([4abe1e7](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/4abe1e75d638288ec23737a12bc6cbfbf9cfb2a7))

## [4.0.0](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v3.7.1...v4.0.0) (2026-12-22)

### Other Changes

- Pnpm lint runs oxlint in place of eslint, keeping the rules the eslint config had that oxlint has ([c43155e](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/c43155eacde6dce17e9f628af9df86696f8baeef))
- A load over another region fits the gap threshold and column width again after a session restore, drops the clicked and hovered columns and the selection of the alignment it replaces, and embeddedMode: false reaches the view ([3935f68](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/3935f6826f6268049158b1aad5d1f46e5d60af69))
- The plugin is an ES module whose entry loads 46 kB, and react-msaview comes in chunks with the first tview, where the one UMD file was 533 kB on every page of a config naming it ([d5bf24f](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/d5bf24fbfe3f231bff512a75aea5dd4e36a5020d))
- The build is the ES module alone: the plugin store serves it to JBrowse 5, the only host this version loads in, and refuses an ESM release that carries a UMD file ([53b9715](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/53b97157c1e418c96fa6468567dfb9b955463706))

## [3.7.1](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v3.7.0...v3.7.1) (2026-12-07)

### Chores

- React-msaview 13.5.0, whose tip labels cut distinctly across the whole set ([f0c8994](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/f0c899497982b2152153d90e9bb7f167ef355eec))

## [3.7.0](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v3.6.0...v3.7.0) (2026-12-07)

### Other Changes

- Point the demo config's dead alignment tracks at live copies ([763383a](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/763383a035cfe33accc61a92034f1164e05da52b))
- Realign a read's clipped or mismatched end to an indel two other reads carry ([185089b](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/185089b8fa50951c2caf39e35e80169d2f4e92cc))
- Rewrite only a read whose alignment stops at the indel, over a bounded stretch, outside reference arrays ([ca0a348](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/ca0a3483958bdacc86c7ef564c318ce7cb68a680))
- Group a read with the indel its clipped end spells, and draw it as its CIGAR aligns it ([a43f312](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/a43f312e465a60190b9cb0d87affa1f6d6fe675e))
- Take rescue candidates from the drawn rows, skip stretches touching an array, and check stops first ([9e9a6c0](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/9e9a6c0855c1ef447a68fa24e2b840696e1f4e9b))

## [3.6.0](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v3.5.0...v3.6.0) (2026-12-07)

### Chores

- React-msaview 13.4.0, for facet labels that run up their bars ([7d099bc](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/7d099bc99f72eef1ca1c2cc97c132c1affd5c1eb))
- Eslint skips .claude, whose agent worktrees broke lint, and so preversion, in the main checkout ([bc54ef1](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/bc54ef1f29a22a989d5e2ba8d71857685ea2c0bc))

### Features

- Sample labels run up their bars, and the reference is named by its allele heading rather than a one-row band ([e615503](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/e615503eb293fce3d252b48ec03c87fd5f4b0cf0))

### Tests

- The e2e suite expects no reference band, the reference leading rows.sort and labels running up; retake the figures with the 1.2em label line ([1d55a0c](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/1d55a0cc487cc6d55dd13cb16a922026e9bd37b3))

## [3.5.0](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v3.4.0...v3.5.0) (2026-12-07)

### Bug Fixes

- Figures are sized by their window and wait for the page to take the size, since setViewport takes the hover away again ([9db6460](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/9db64605076c7362751ef33be34bcf94a866a0ad))

### Chores

- React-msaview 13.3.0, for track labels at the row labels' size, the outlined reference row and the shorter minimap ([0efca55](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/0efca55f9941a5aa62c4f56b7564361cc24afce1))

### Documentation

- Retake the figures with react-msaview 13.3.0 and the purple insertion allele ([91f4b6b](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/91f4b6bab7e54de7af633adde392f08e34360f80))
- The figures take a pointer that hovers ([cbf20f1](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/cbf20f1a4c50a121c0ffbabbdf41ae583a554b1e))

### Features

- Figures are the whole app window at 860px wide, with taller rows and tighter base-level windows, so a README column shows them near their own size ([d04e687](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/d04e687370722adb018006091f8d209bfe7808d3))
- The Alu figures take taller rows and the modifications figure a shorter window, so their headings and letters read at page width ([7897d6f](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/7897d6fa2c59541580fa450b150494b2c88dd206))
- The reference row, its band and its allele read 'Reference', and a session that drew relative to the old name draws relative to the new one ([f30cea9](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/f30cea9c9592508be9dff9ff5d3c3ac0ebb97bb4))
- The first non-reference allele is purple, the colour inserted bases are filled with, so its strip, bracket and band read as one with the insertion instead of muddying it ([a3261bf](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/a3261bf206cc2ebdba4a4e53059f0c1219dd8655))
- Rows are 14px by default, so the row and track names draw at 11px, the size of the view's other text ([1b201dd](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/1b201dd0da3b8c407c76a27bf1343408ec8e40ba))
- Figures are taken with a pointer that hovers, so the controls react-msaview shows only on hover are left out of them ([a7a2cb0](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/a7a2cb0d1977acc2214029cc2874c7fa2644aecc))

## [3.4.0](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v3.3.0...v3.4.0) (2026-12-06)

### Chores

- Update dependencies to latest, keeping typescript on 6.x ([fe9d0b6](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/fe9d0b6bb84105bd819a614c7c90f9fb680d024f))
- React-msaview 13.2.0, for its text style and text panels that fit their text ([a0d76a5](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/a0d76a58b92aa256b81658ac32ce1d6e20097891))

### Documentation

- The README leads with three figures of a pileup over a tview of the same reads, two of them at a width where every inserted base is a letter ([199784c](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/199784c0299a630e7f11c2f02f34ceb22e38d1d5))
- The README is three figures with a sentence each, how to launch, and five links; each page carries only the demo urls it links ([f131a51](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/f131a5191dbcde4808572bc6e9fb5c79ad6c305d))
- The Alu's read counts are the reads crossing the insertion point, 45, 55 and 31, not those covering the whole window ([28e0a1d](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/28e0a1d89bc344ef482a51d3af6974dc777d4f45))

### Features

- Reads are named for the allele they have, and an insertion or repeat has one colour on its bracket and over its position in the genome view ([9034602](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/90346023bd23c70f7f507a2758963ead164d98db))
- An insertion or repeat is filled across its columns in the colour of the allele named for it, the colour the genome view marks it in ([61bbedd](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/61bbedd5b55598a028d532fa4036422162e7e47f))
- A repeat some reads expand is marked in the genome view at the points the expansion is aligned at, and filled in the tview across the columns the reference lacks ([ae78bb6](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/ae78bb6f9f0ddbe3fc4dbd3c7ca4fdd34cc8576e))
- A read with no base in a column is drawn with a thin line through its row, the way the pileup draws a deletion, with react-msaview 13.1's gapsAsLines ([b5bdcf3](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/b5bdcf37a12694e4ce761c22ae989ee991ca880f))
- The tview's text takes one family at an 11px base, the allele headings fit their widest heading, and the allele colours are hues no base is drawn in ([ae275eb](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/ae275ebc5876602c3d76603769b48a121a4f6708))
- Figures are taken without the app's controls, at a 13px base and 1200px wide, and leave read names out past 40 reads ([fe083db](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/fe083db483fd4c46167815412159bb7a465d75cd))
- A figure's genome view takes the tview's family and small size, and figures leave out the view frames, scrollbars and resize handles ([114cf20](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/114cf20278d5f8b0eefa10cce0661d1a54be3e93))

### Other Changes

- Update .gitignore ([720cade](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/720cade96fba62e6655b494fdfa9d95167a79b7b))

## [3.3.0](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v3.2.1...v3.3.0) (2026-12-05)

### Bug Fixes

- The track and view menus read the visible region off visibleRegions on a host that renamed visibleWholeBaseRegions to it, and off visibleWholeBaseRegions where the host still has it beside the content blocks, so Open on a nightly host is no longer refused as not in a linear genome view ([a5fc9b1](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/a5fc9b1103336b860a91abc2203a5b57725c4d34))

### Features

- React-msaview 13, the modification mark's height moves into its mark spec ([74923e9](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/74923e9a0cbcecd2537c759af96e2389adfdb0e0))

### Tests

- The base-modification e2e expects the mark spelled as react-msaview 13 stores it, mark: { type, height } ([78e6ae9](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/78e6ae9707456e756cd47cc1aa9505038c793e4d))

## [3.2.1](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v3.2.0...v3.2.1) (2026-12-03)

### Other Changes

- Build against @jbrowse/* 5.0.0-beta.24, with mobx at its ^7.1.8 ([abea5bb](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/abea5bba75e8c68f315f31cae63d985206c312f1))
- Use react-msaview 12.1.0 ([eb86817](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/eb86817f7d9a62bf65473b710bcc5430f6b694aa))

## [3.2.0](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v3.1.1...v3.2.0) (2026-12-02)

### Other Changes

- Point readers who need repeat genotypes to a dedicated caller ([f3f7252](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/f3f72524d69ccb56e3ec8766e6eedb477dd7cf8e))
- Trim CLAUDE.md to what an agent gets wrong silently ([f8f920a](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/f8f920aa102c7c5288cfbcd9d56621de62c0af8b))
- Use react-msaview 12.0.0 ([d51becd](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/d51becd5d9cb14c2b9c233aa4fa954c7f5fc6f3d))
- Wait for the TView's rowSequences in the e2e suite ([608ca2e](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/608ca2efed9779720cefdaf6bb20fb6819550fd1))

## [3.1.1](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v3.1.0...v3.1.1) (2026-11-25)

### Other Changes

- Split the README into a short front page and five docs ([949f9a4](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/949f9a487a19b82f706f96ad8e3688b0974ee519))
- Word the FMR1 demo blurb as the alleles each male has ([65482f2](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/65482f2d634c1531bf8d4507b1acc3228647f4e9))
- Group each sample's reads by the alleles they share ([0b5f967](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/0b5f967c9c8ec315d38d8245136c1ae4789f26b3))
- Draw shared inserted sequence as one purple band ([8c92344](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/8c923443101ee6b9b66aa4b54dd9ffbfaa084102))
- Use react-msaview 11.2.0 ([7c5aa83](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/7c5aa832fe7386fd8f133e3afc2cc356f29f6683))

## [3.1.0](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v3.0.0...v3.1.0) (2026-11-25)

### Other Changes

- Build on react-msaview 11.1 ([7469c07](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/7469c07c3da4ae5fad8be67d4f5edea57ac0f1ab))
- Number columns in genome coordinates and fill modification calls over base colours ([4644e70](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/4644e704ccc24443d0a33c6d2cb7c1e7825a4490))

## [3.0.0](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v2.2.3...v3.0.0) (2026-11-25)

### Other Changes

- Move to JBrowse v5 and react-msaview 11 ([a465769](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/a465769eac745f2e3e81d80e2c26e2642d2c4513))
- Align insertions in banded time, against the commonest sequence ([cadf589](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/cadf5899cf7574fde41ef4dc47b9d1cc9ba85866))
- Left-normalize insertions no tandem array owns ([f314aee](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/f314aee637455af2f44497e7cf535414ffa8ba28))
- Pad insertion columns as absent where a read does not span them ([8a43e0f](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/8a43e0f84aed012885f3deeaeff3eb8e1f21db15))
- The stack is v5 betas now, and the overrides are gone ([3f6eb85](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/3f6eb8546f640b3b582a1ac9ed02a578c4c7b282))
- Reflow ([913f1a5](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/913f1a53e0ca7b1dabb1a3b53178d0959a9fe249))
- Externalize every v5 re-export as is, and drop the empty configure() ([e8f08a8](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/e8f08a8aa8f5697a263332eae994fab15115e442))
- Key the tview load on its init, and show why a view has no alignment ([a2797c6](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/a2797c691309e3b6df4e14af9fecb4707fa674eb))
- Rows as data: facet, sort, row panels and brackets from react-msaview 11 ([146763a](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/146763a21d078e6b590e85aefc32e574b7fca834))
- Bracket only the hundred insertion sites carrying the most sequence ([b4bb73b](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/b4bb73b11ffcf0bddd85303af59f409d3ed32eb4))
- Let the e2e suite run on a port other than 9000 ([d347df4](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/d347df440eefeef8b56750bafb60cb384f120435))
- Format the e2e port block ([d09a3de](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/d09a3de786254e6af72599ef14a6d58905aa7ceb))
- Launch tview from menus directly, and change it from its own menu ([b91de06](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/b91de0673496f17ce399fcceaef171896d751c49))
- Project base modifications onto the alignment, inserted bases included ([b7b7dd6](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/b7b7dd64c7eb93d29072634cbeeac9fa02b998f7))
- Drop the array report from the RPC result, which only the dialog read ([82d32a7](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/82d32a749928c6fb5f420db829d07a92b3e66b22))
- Describe figures and demos by what the view draws, and take them on any port ([ad34bed](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/ad34bedb9aa1389628d115b88ab443123e22c90f))
- Rows in sample bands, brackets, menus, base modifications ([9d74a12](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/9d74a12cec1f77da89122901e1722a4bb43b198d))
- Band samples in track order, widen the copies column, keep normalized insertions off the window's first slot ([142de09](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/142de0989afb429d37877a54684941412e291da6))
- Retake the tandem-repeat figures with bands in track order ([250c7b3](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/250c7b30146dda57382df40bd80030e2d81ee05c))
- Add a README gallery, led by an Alu insertion in the GIAB trio ([5466a70](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/5466a7000ca764a9979ff68cc4b410e0e45f1be8))
- Label an insertion bracket with the length most reads insert ([915303c](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/915303ccc335536d56c83010a8a7bbf88ee03d89))

## [2.2.3](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v2.2.2...v2.2.3) (2026-09-05)

### Other Changes

- Bump react-msaview to 6.4.2, which owns its renderToStaticMarkup ([a1c9a03](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/a1c9a036f968cfd4e7e693f0a67698d9c0380ab5))

## [2.2.2](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v2.2.1...v2.2.2) (2026-08-26)

### Other Changes

- Run prettier; the tree was three files out of style ([84bac63](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/84bac6382e8c752c14b98acc3a740a93cfbefc94))
- Import the gap vocabulary in alleles.ts rather than redefining it ([03fbbb7](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/03fbbb7968d1b98177fd0a820bac5b5202172805))
- Count a deleted array as nought copies, and stop drawing absence as deletion ([868cc8b](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/868cc8b0ce1c90c42a1c2cefc240dd3b92ec7ad0))
- Fix three e2e assertions left behind by the reference-interval rewrite ([82bbb7c](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/82bbb7c25ac1cca5de5596629583a35c92c8192b))
- Update deps; react-msaview 5.7.1 -> 6.1.1 ([ec0c24d](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/ec0c24dfb2be02fa1f937fb4dbddada2395fc15b))
- Ignore node_modules as a symlink too, not only as a directory ([de57d08](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/de57d08624438f8212a45ada0a63498c45a82589))
- Name the reach of an open merge group instead of re-deriving it ([b2282db](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/b2282dbaba4b8c07a8738e43817bdb119d62591a))
- Match a sample by its Newick-safe name, which is what the rows carry ([18c8ae4](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/18c8ae449cba1f8dec73fa4c19294ac2e39c2a49))
- Fix pnpm figure, stale in the same way the e2e tests were ([4e228ee](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/4e228ee65e0b3bc0a342dcfa355352f9589caa81))
- Put the copy counts back on the figures react-msaview 6 took them off ([98c45bb](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/98c45bbcf15202ee0ffe5a7bbc777faa5e0ee787))
- Add live demos: four repeat loci in the GIAB trio, one click from the README ([2d5bea8](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/2d5bea843765ff254c30cff230023aad104c9fb7))
- Say that JBrowse asks before loading the demo plugin ([106c651](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/106c651fbfdb00ebf0a269dff47adb13f4ef1da6))
- Host the demos on jbrowse.org/demos/tview/ instead of GitHub raw and a CDN ([c1d8fee](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/c1d8fee33e3eeaa67f1f9d94eb4f071bfe79a250))
- React-msaview 6.1.1 -> 6.2.0 ([d00c823](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/d00c8234a11d13a41e991e37cb72c1ac95b94b3e))
- Regenerate the figures on react-msaview 6.2.0 ([444cbca](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/444cbca30aebbd3dafeee526c6d4a18f6b36942e))
- Link the figures to their demos, and make the demo folder a link ([88a652c](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/88a652c4e0a726f8e4b7e9d647a49e0c4de276e1))

## [2.2.1](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v2.2.0...v2.2.1) (2026-08-09)

### Other Changes

- Bumps ([9c880ef](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/9c880efed3d4c812cdfc4270d1d105347d66940b))
- Say which reference name missed, and clear out the loose ends ([5de809d](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/5de809da211eecc3c0c217543fceda8812b5bd02))
- Record the review of 9b9d7ae in the handoff ([a733416](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/a73341677037d59b6a12a32071b2c509fae486eb))
- Re-anchor a read's insertions instead of widening the array for everyone ([2b95ec3](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/2b95ec3988594533266156829a2156a954297d3f))
- Hand off the re-anchoring work, the tutorial blockers and the papers ([1c6c62e](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/1c6c62ed85bee761d4192731f29379237125c011))
- Finish the handoff: fresh figures, one trio definition, a --figure CLI ([88e8bac](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/88e8bac15acd080067fea415caf6aeba74cffd22))
- Add betabuild, so a demo can load tview without an npm release ([c66a8a0](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/c66a8a06f9861c4de70d121a61ab7899c61857c1))
- Drop betabuild; npm is how this ships ([8c48267](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/8c482677fa4da2d3f07ae7b08d839ed413c38a37))

## [2.2.0](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v2.1.0...v2.2.0) (2026-08-09)

### Other Changes

- Absorb repeat alleles the aligner anchored outside the array, and generate the numbers ([9b9d7ae](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/9b9d7ae905f611586434add6259ff4411989a9a3))
- Add a handoff note for the repeat work ([2ae58dd](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/2ae58ddd634262f98bac27f9692b7ffa52a21786))

## [2.1.0](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v2.0.6...v2.1.0) (2026-08-09)

### Other Changes

- Measure a tandem array over a reference interval, and build it in a worker ([199eb80](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/199eb80c6140a9a4d1abef2ae5ee8514df4d5855))
- Add the repeat demo, its figures and the QC harness behind them ([2c17a86](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/2c17a8675f3255c9a1aa93b151255b8e60e686cc))

## [2.0.6](https://github.com/cmdcolin/jbrowse-plugin-tview/compare/v2.0.5...v2.0.6) (2026-08-01)

### Other Changes

- Boot on released JBrowse hosts again ([a9ce961](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/a9ce961d1288ef039928f5ca98c945d9f3ccaedb))

## [2.0.5](https://github.com/cmdcolin/jbrowse-plugin-tview/commits/v2.0.5) (2026-08-01)

### Chores

- Migrate to pnpm and ESLint flat config with import-x ([0c67039](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/0c67039d85a4983a35a34eda39857a7411866e01))
- Update GitHub Actions to use pnpm ([9b3dea4](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/9b3dea491c6a39c95c818abefb78f7dd10bc7a7c))

### Other Changes

- Using TView ([a5fa9b4](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/a5fa9b4c9d6574f346057893aee754a7c9162b6b))
- Use express and proxy to esbuild ([49ccd25](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/49ccd259f033d403c7b0abf20a21c83bbbeb9b46))
- Updates ([3bcc7b4](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/3bcc7b463f202fd5893e27328a247573f532cee6))
- TView ([3c86826](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/3c868261e892d5a7ba468e1e6c6ccaa1d923c81a))
- Wow ([fb99a9b](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/fb99a9bda41c6d2f5ec2134b0be958734303f32e))
- More demo data ([a29aff0](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/a29aff0b69a2bb4816f0d4631d7dbbc4661f09d9))
- Misc ([84fac29](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/84fac2968a78ce79a71714237018d5dbbf4e7d53))
- UpdateS ([12b977a](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/12b977aa886118b3d375273c19dcc2a44c310367))
- Update defaultSession ([981e0a3](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/981e0a34de5d92c3c7bd5212b5bcec6a556f58bb))
- Calculations ([b83f745](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/b83f7454139d95db3ad4d60748286f97ca3cfa4d))
- Bump deps ([091f036](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/091f036b0a0464b252b23fa04afbb85a026a45f4))
- Bump deps ([0416de5](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/0416de549237f569e452334b6179f14875536e54))
- Fix dev server range handling; real BAM path now works end to end ([880567f](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/880567f9aae33c5c6ba43a3dedc873f2b8538b03))
- Fix column mapping, disambiguate gap symbols, align insertions ([60160f9](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/60160f91a6d3e97c1590749fabe0591d16fbf819))
- Cap alignment size by cells, and stop building the MSA to show the dialog ([053fdc0](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/053fdc0286462a964656687450b0eb77179b73a5))
- Fix dead view menu item; rebuild alignments dropped from session snapshots ([ae75fa6](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/ae75fa6ef9f9c64b5d2515e420a50cc839bd4c0e))
- Add trusted publishing ([45cd699](https://github.com/cmdcolin/jbrowse-plugin-tview/commit/45cd69902a8984d8e557b085ac9e3d49d1788199))

