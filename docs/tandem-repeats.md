# Tandem repeats

![The ATXN3 CTG repeat in HG004. Above, a JBrowse pileup where half the reads have a purple box labelled 24 to 40 at one of two positions. Below, a tview of the same reads with the repeat laid out a copy per block and a copy count beside each row: 21 in the top rows, whose 13 extra CTG copies are drawn as letters, and 8 in the rest](../img/repeat-atxn3-hg004.png)

The ATXN3 CTG repeat in HG004's PacBio HiFi reads. The pileup above draws each
read's expansion as a box with a length, at whichever of two positions the
aligner anchored it. The tview below finds the repeat in the reference, lays it
out a copy per block, and counts the copies in each row: 21 on one allele and
the reference's 8 on the other. [Open this one live][tview-demo-atxn3-hg004].

## What the layout does

- **Copy k of every row is in the same block**, so one divergent copy shows up
  as a column instead of shifting every later copy.
- **Each row's copy count is drawn beside it**, as a bar in the `copies` panel
  and a number in the `n` panel.
- **Rows sort by copy count, most copies first**, within each sample's band, so
  the alleles form a ladder. Rows with the same count are ordered by
  [allele group](insertions.md#reads-grouped-by-allele), which uses the copy
  count as one of its sites.
- **The bracket above the array names its unit and the reference's count**, such
  as `(CTG)x8 in the reference`.
- **The column width starts at the width that fits the alignment in about
  3,000px**, between 1 and 10px, so most of a long array is on screen.

**Blocks are numbered in array order, which does not imply homology.** Copies
are counted from the left edge of the array, and an array can expand or contract
anywhere inside it, so the 9th copy of one row need not be the 9th copy of
another. Comparing copies along a row is sound; comparing one block across rows
is a hypothesis.

## Copy counts in the GIAB trio

The same code that lays out the view measured the GIAB Ashkenazi trio (PacBio
HiFi, GRCh37) at seven known loci. Every locus with variation to check is
Mendelian:

<!-- repeat-genotypes -->

| locus            | ref | HG003 (father) | HG004 (mother) | HG002 (son) |
| ---------------- | --- | -------------- | -------------- | ----------- |
| HTT (CAG)        | 33  | 31             | 31 / 38        | 31 / 38     |
| ATXN3 (CTG)      | 8   | 15 / 17        | 8 / 21         | 17 / 21     |
| TCF4 CTG18.1     | 38  | 25 / 46        | 28 / 38        | 28 / 46     |
| DMPK (CTG)       | 21  | 12 / 14        | 6 / 12         | 12          |
| FMR1 (CGG), X    | 21  | 30             | 31 / 32        | 32          |
| C9orf72 (GGGGCC) | 4   | 3              | 3              | 3           |
| ABCA7 VNTR       | 19  | 20 / 88        | 21 / 25        | 21          |

<!-- /repeat-genotypes -->

An allele here is a copy count with at least 15% of a sample's spanning reads,
and more than one read. Reads scatter around an allele, so each allele also
takes the reads within a tenth of its size whose count has less than a third of
its support. Both rules are needed: FMR1's mother's two alleles are one copy
apart, and so is the shoulder either side of HTT's single allele, so only
relative support tells the two cases apart.

The table describes the reads and is not a genotype call. It has no notion of
ploidy, so a homozygote and a haploid locus each give one number.

![The FMR1 CGG repeat in the GIAB trio, the pileups of the three samples above and one tview below, with rows in a band per sample and a copy count beside each row. The son's band and the father's each have one run of counts, and the mother's has two](../img/repeat-fmr1-trio.png)

FMR1 is the strongest check. It is on the X, and the layout has no input saying
which chromosome a locus is on, yet each male's band shows one allele and the
mother's shows two, and the son's allele is one of hers. [Open this one
live][tview-demo-fmr1].

A band takes its name from the `sample` given for its track in the view's
`init`, or else from the track.

## A long VNTR

![The ABCA7 VNTR in HG003 at 1px a base, one row per read with its copy count as a bar and a number beside it, from 134 copies down to 20](../img/repeat-abca7-vntr.png)

The ABCA7 VNTR in HG003, a 25bp unit whose long allele runs past 2kb. The rows
sort by copy count, so the two alleles the table above reports for HG003 are the
steps in the ladder, with a few reads between them. Laid out base by base, the
same reads would be 2.2kb of sequence with nothing to line the copies up. [Open
this one live][tview-demo-abca7].

The long alleles are real sequence. Read at base level, the 1,207bp and 764bp
insertions the aligner anchored 19bp outside the array in HG003 are copies of
the VNTR's 25bp unit, entered at offset 6. They are expansions rather than
chimeric joins or mismappings.

## Limitations

- **The array is whatever scans as periodic, which can differ from a curated
  locus definition.** HTT's CAG tract and the CCG tract after it are both period
  3, so they form one array, and its count spans both and will not match a
  published CAG size.
- **Some reads land off the alleles**, from slippage in the read and in the
  aligner. `pnpm report:repeats` prints every copy count with its support, so
  read the distribution instead of one row.
- **Long VNTR alleles are noisy and have few reads.** A row is counted only if
  it spans the array end to end, so an array of a 25bp unit running past 2kb is
  measured on a handful of reads, each of which had to read all of it correctly.
  The last two columns show both effects:

<!-- repeat-spread -->

| locus            | array              | spanning reads | on an allele | off one |
| ---------------- | ------------------ | -------------- | ------------ | ------- |
| HTT (CAG)        | 97bp of 3bp unit   | 176            | 176          | 0       |
| ATXN3 (CTG)      | 24bp of 3bp unit   | 154            | 149          | 5       |
| TCF4 CTG18.1     | 113bp of 3bp unit  | 169            | 141          | 28      |
| DMPK (CTG)       | 62bp of 3bp unit   | 129            | 129          | 0       |
| FMR1 (CGG), X    | 62bp of 3bp unit   | 123            | 122          | 1       |
| C9orf72 (GGGGCC) | 23bp of 6bp unit   | 210            | 210          | 0       |
| ABCA7 VNTR       | 466bp of 25bp unit | 27             | 20           | 7       |

<!-- /repeat-spread -->

At ABCA7 the reads off an allele come from that same handful of reads, so they
show the noise at that locus and do not compare as a proportion with the STRs
above.

For genotypes, run a dedicated tandem repeat caller and load its VCF as a track
in the genome view above the tview, so each call sits over the reads that
support it.

## How an array is measured

The view finds each array in the reference sequence. It scans for periods from 2
to 300bp, and the shortest period that explains a stretch wins. It skips
homopolymers, which are periodic at every lag, so any unit would be an arbitrary
cut through one run.

A row's allele is the sequence the row has between the two ends of that
interval: its matched bases, plus what it inserted inside, minus what it
deleted.

- **The count is the whole allele.** An STR is already in the reference, so a
  read's insertion is only how much more the read has than hg19, and a
  contracted allele inserts nothing.
- **One locus is one array.** An indel inside an array has no unique placement,
  so an aligner anchors different reads at different positions, and a
  measurement over the interval gives the same count wherever it anchored them.
  Anchored on insertions instead, ATXN3 in HG002 came out as four separate
  arrays.
- **Insertions just outside the array are moved into it.** An aligner can anchor
  an expansion at the base before the array starts, where it would belong to no
  allele and its read would be counted as matching the reference. Each read's
  insertions within a flank of 25bp or one copy, whichever is larger, are
  re-filed under the array, where the array's unit explains the inserted
  sequence. At ATXN3 this changes HG004 from 8/8 with three odd reads to 8/21.
- **The interval stays fixed**, because it is a property of the reference, so
  one read's misplaced insertion affects only that read.
- **Every spanning read is counted**, including reads that match the reference
  exactly. Those are usually the most common allele, and a method keyed on
  insertions does not see them.
- **The reference is a row**, laid out and counted like any other allele, and
  the column coordinates are its positions.

## The figures

Every number on this page is written by `pnpm readme:repeats`
([Development](development.md#measuring-repeats)). Each repeat figure hides the
columns only one row has a base in, which are read error; the rows with such a
base keep an insertion marker in its place.

<!-- repeat-figures -->

| figure                                       | rows | columns | columns one row has | hidden |
| -------------------------------------------- | ---- | ------- | ------------------- | ------ |
| [fmr1](../img/repeat-fmr1-trio.png)          | 124  | 218     | 24                  | 11%    |
| [htt](../img/repeat-htt-trio.png)            | 182  | 222     | 25                  | 11%    |
| [atxn3](../img/repeat-atxn3-trio.png)        | 157  | 159     | 18                  | 11%    |
| [atxn3-hg004](../img/repeat-atxn3-hg004.png) | 53   | 109     | 3                   | 3%     |
| [abca7](../img/repeat-abca7-vntr.png)        | 16   | 3630    | 1253                | 35%    |

<!-- /repeat-figures -->

<!-- demo-urls -->

[tview-demo-alu]:
  https://jbrowse.org/code/jb2/main/index.html?config=/demos/tview/config.json&session=spec-%7B%22sessionName%22%3A%22alu%22%2C%22views%22%3A%5B%7B%22id%22%3A%22lgv%22%2C%22type%22%3A%22LinearGenomeView%22%2C%22loc%22%3A%22chr1%3A5%2C934%2C190..5%2C934%2C390%22%2C%22assembly%22%3A%22hg19%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG002%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A160%7D%7D%5D%7D%2C%7B%22id%22%3A%22tview%22%2C%22type%22%3A%22TView%22%2C%22displayName%22%3A%22alu%22%2C%22assembly%22%3A%22hg19%22%2C%22loc%22%3A%22chr1%3A5%2C934%2C190..5%2C934%2C390%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG002%22%2C%22sample%22%3A%22HG002_son%22%7D%5D%2C%22connectedViewId%22%3A%22lgv%22%2C%22height%22%3A900%2C%22colWidth%22%3A3%2C%22rowHeight%22%3A8%2C%22treeAreaWidth%22%3A220%7D%5D%7D
[tview-demo-alu-trio]:
  https://jbrowse.org/code/jb2/main/index.html?config=/demos/tview/config.json&session=spec-%7B%22sessionName%22%3A%22alu-trio%22%2C%22views%22%3A%5B%7B%22id%22%3A%22lgv%22%2C%22type%22%3A%22LinearGenomeView%22%2C%22loc%22%3A%22chr1%3A5%2C934%2C190..5%2C934%2C390%22%2C%22assembly%22%3A%22hg19%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG002%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%2C%7B%22trackId%22%3A%22HG003%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%2C%7B%22trackId%22%3A%22HG004%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%5D%7D%2C%7B%22id%22%3A%22tview%22%2C%22type%22%3A%22TView%22%2C%22displayName%22%3A%22alu-trio%22%2C%22assembly%22%3A%22hg19%22%2C%22loc%22%3A%22chr1%3A5%2C934%2C190..5%2C934%2C390%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG002%22%2C%22sample%22%3A%22HG002_son%22%7D%2C%7B%22trackId%22%3A%22HG003%22%2C%22sample%22%3A%22HG003_father%22%7D%2C%7B%22trackId%22%3A%22HG004%22%2C%22sample%22%3A%22HG004_mother%22%7D%5D%2C%22connectedViewId%22%3A%22lgv%22%2C%22height%22%3A900%2C%22colWidth%22%3A3%2C%22rowHeight%22%3A5%2C%22treeAreaWidth%22%3A220%7D%5D%7D
[tview-demo-ins50]:
  https://jbrowse.org/code/jb2/main/index.html?config=/demos/tview/config.json&session=spec-%7B%22sessionName%22%3A%22ins50%22%2C%22views%22%3A%5B%7B%22id%22%3A%22lgv%22%2C%22type%22%3A%22LinearGenomeView%22%2C%22loc%22%3A%22chr1%3A18%2C094%2C785..18%2C094%2C850%22%2C%22assembly%22%3A%22hg19%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG002%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A260%7D%7D%5D%7D%2C%7B%22id%22%3A%22tview%22%2C%22type%22%3A%22TView%22%2C%22displayName%22%3A%22ins50%22%2C%22assembly%22%3A%22hg19%22%2C%22loc%22%3A%22chr1%3A18%2C094%2C785..18%2C094%2C850%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG002%22%2C%22sample%22%3A%22HG002_son%22%7D%5D%2C%22connectedViewId%22%3A%22lgv%22%2C%22height%22%3A900%2C%22colWidth%22%3A10%2C%22rowHeight%22%3A10%2C%22treeAreaWidth%22%3A120%2C%22consensusInGaps%22%3Afalse%7D%5D%7D
[tview-demo-fmr1]:
  https://jbrowse.org/code/jb2/main/index.html?config=/demos/tview/config.json&session=spec-%7B%22sessionName%22%3A%22fmr1%22%2C%22views%22%3A%5B%7B%22id%22%3A%22lgv%22%2C%22type%22%3A%22LinearGenomeView%22%2C%22loc%22%3A%22chrX%3A146%2C993%2C530..146%2C993%2C670%22%2C%22assembly%22%3A%22hg19%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG002%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%2C%7B%22trackId%22%3A%22HG003%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%2C%7B%22trackId%22%3A%22HG004%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%5D%7D%2C%7B%22id%22%3A%22tview%22%2C%22type%22%3A%22TView%22%2C%22displayName%22%3A%22fmr1%22%2C%22assembly%22%3A%22hg19%22%2C%22loc%22%3A%22chrX%3A146%2C993%2C530..146%2C993%2C670%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG002%22%2C%22sample%22%3A%22HG002_son%22%7D%2C%7B%22trackId%22%3A%22HG003%22%2C%22sample%22%3A%22HG003_father%22%7D%2C%7B%22trackId%22%3A%22HG004%22%2C%22sample%22%3A%22HG004_mother%22%7D%5D%2C%22connectedViewId%22%3A%22lgv%22%2C%22height%22%3A900%2C%22colWidth%22%3A6%2C%22rowHeight%22%3A8%2C%22treeAreaWidth%22%3A220%7D%5D%7D
[tview-demo-htt]:
  https://jbrowse.org/code/jb2/main/index.html?config=/demos/tview/config.json&session=spec-%7B%22sessionName%22%3A%22htt%22%2C%22views%22%3A%5B%7B%22id%22%3A%22lgv%22%2C%22type%22%3A%22LinearGenomeView%22%2C%22loc%22%3A%22chr4%3A3%2C076%2C570..3%2C076%2C730%22%2C%22assembly%22%3A%22hg19%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG002%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%2C%7B%22trackId%22%3A%22HG003%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%2C%7B%22trackId%22%3A%22HG004%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%5D%7D%2C%7B%22id%22%3A%22tview%22%2C%22type%22%3A%22TView%22%2C%22displayName%22%3A%22htt%22%2C%22assembly%22%3A%22hg19%22%2C%22loc%22%3A%22chr4%3A3%2C076%2C570..3%2C076%2C730%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG002%22%2C%22sample%22%3A%22HG002_son%22%7D%2C%7B%22trackId%22%3A%22HG003%22%2C%22sample%22%3A%22HG003_father%22%7D%2C%7B%22trackId%22%3A%22HG004%22%2C%22sample%22%3A%22HG004_mother%22%7D%5D%2C%22connectedViewId%22%3A%22lgv%22%2C%22height%22%3A900%2C%22colWidth%22%3A6%2C%22rowHeight%22%3A8%2C%22treeAreaWidth%22%3A220%7D%5D%7D
[tview-demo-atxn3]:
  https://jbrowse.org/code/jb2/main/index.html?config=/demos/tview/config.json&session=spec-%7B%22sessionName%22%3A%22atxn3%22%2C%22views%22%3A%5B%7B%22id%22%3A%22lgv%22%2C%22type%22%3A%22LinearGenomeView%22%2C%22loc%22%3A%22chr14%3A92%2C537%2C320..92%2C537%2C420%22%2C%22assembly%22%3A%22hg19%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG002%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%2C%7B%22trackId%22%3A%22HG003%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%2C%7B%22trackId%22%3A%22HG004%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%5D%7D%2C%7B%22id%22%3A%22tview%22%2C%22type%22%3A%22TView%22%2C%22displayName%22%3A%22atxn3%22%2C%22assembly%22%3A%22hg19%22%2C%22loc%22%3A%22chr14%3A92%2C537%2C320..92%2C537%2C420%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG002%22%2C%22sample%22%3A%22HG002_son%22%7D%2C%7B%22trackId%22%3A%22HG003%22%2C%22sample%22%3A%22HG003_father%22%7D%2C%7B%22trackId%22%3A%22HG004%22%2C%22sample%22%3A%22HG004_mother%22%7D%5D%2C%22connectedViewId%22%3A%22lgv%22%2C%22height%22%3A900%2C%22colWidth%22%3A7%2C%22rowHeight%22%3A8%2C%22treeAreaWidth%22%3A220%7D%5D%7D
[tview-demo-atxn3-hg004]:
  https://jbrowse.org/code/jb2/main/index.html?config=/demos/tview/config.json&session=spec-%7B%22sessionName%22%3A%22atxn3-hg004%22%2C%22views%22%3A%5B%7B%22id%22%3A%22lgv%22%2C%22type%22%3A%22LinearGenomeView%22%2C%22loc%22%3A%22chr14%3A92%2C537%2C335..92%2C537%2C400%22%2C%22assembly%22%3A%22hg19%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG004%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A260%7D%7D%5D%7D%2C%7B%22id%22%3A%22tview%22%2C%22type%22%3A%22TView%22%2C%22displayName%22%3A%22atxn3-hg004%22%2C%22assembly%22%3A%22hg19%22%2C%22loc%22%3A%22chr14%3A92%2C537%2C335..92%2C537%2C400%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG004%22%2C%22sample%22%3A%22HG004_mother%22%7D%5D%2C%22connectedViewId%22%3A%22lgv%22%2C%22height%22%3A900%2C%22colWidth%22%3A10%2C%22rowHeight%22%3A10%2C%22treeAreaWidth%22%3A120%2C%22consensusInGaps%22%3Afalse%7D%5D%7D
[tview-demo-abca7]:
  https://jbrowse.org/code/jb2/main/index.html?config=/demos/tview/config.json&session=spec-%7B%22sessionName%22%3A%22abca7%22%2C%22views%22%3A%5B%7B%22id%22%3A%22lgv%22%2C%22type%22%3A%22LinearGenomeView%22%2C%22loc%22%3A%22chr19%3A1%2C049%2C460..1%2C050%2C000%22%2C%22assembly%22%3A%22hg19%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG003%22%2C%22displaySnapshot%22%3A%7B%22height%22%3A55%7D%7D%5D%7D%2C%7B%22id%22%3A%22tview%22%2C%22type%22%3A%22TView%22%2C%22displayName%22%3A%22abca7%22%2C%22assembly%22%3A%22hg19%22%2C%22loc%22%3A%22chr19%3A1%2C049%2C460..1%2C050%2C000%22%2C%22tracks%22%3A%5B%7B%22trackId%22%3A%22HG003%22%2C%22sample%22%3A%22HG003_father%22%7D%5D%2C%22connectedViewId%22%3A%22lgv%22%2C%22height%22%3A900%2C%22colWidth%22%3A1%2C%22rowHeight%22%3A16%7D%5D%7D

<!-- /demo-urls -->
