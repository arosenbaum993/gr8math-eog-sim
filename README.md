# Grade 8 Mathematics — Georgia Milestones EOG Practice Simulation

A single-file, browser-based practice simulation for the Grade 8 Mathematics
End-of-Grade assessment, with a standard-level teacher report and a class
planning workbook for long-range instruction and individual intervention.

**Sources of truth**

- *Achievement Level Descriptors, Grade 8 Mathematics* — GaDOE, July 2024
- *Georgia's K-12 Mathematics Standards Curriculum Map, Grade 8* — GaDOE, April 2022
  (implementation beginning Fall 2023)

Every item is tagged to a learning objective drawn verbatim from the Curriculum
Map, and every intervention recommendation quotes the Achievement Level
Descriptors for the standard in question.

---

## What's in the repository

| File | Purpose |
|---|---|
| `index.html` | The complete simulation — item bank, delivery engine, calculator, scoring, and teacher report. No build step, no dependencies. |
| `Grade8-EOG-Class-Planning-Workbook.xlsx` | Class-level planning workbook. Paste student CSV rows into the Data tab; the heat map, intervention groups, unit planning and item analysis tabs update by formula. |
| `QUALITY-AUDIT.md` | The item and code audit that produced this version, including the four answer-key errors found in the previous build. |

## Running it

Open `index.html` in a browser, or publish the repository with GitHub Pages and
share the URL. There is nothing to install and nothing to compile.

---

## Test blueprint

**50 items · 80 minutes · Selected response, multi-select, drag-and-drop**

### Domain weighting

| Domain | Items | Share | Curriculum Map units |
|---|---:|---:|---|
| Functional & Graphical Reasoning (FGR) | 20 | 40% | 2, 3, 4 |
| Patterning & Algebraic Reasoning (PAR) | 12 | 24% | 1, 2 |
| Numerical Reasoning (NR) | 10 | 20% | 5 |
| Geometric & Spatial Reasoning (GSR) | 8 | 16% | 6 |

Weights are anchored to instructional time in the Curriculum Map. Of roughly 28
instructional weeks across Units 1–6, FGR standards occupy about 45%, PAR about
22%, NR about 20%, and GSR about 12.5%.

GSR is deliberately weighted slightly above its share of instructional time —
see *Reading the subscores* below for why.

### Standard coverage

| Standard | Unit | Items | Focus |
|---|---:|---:|---|
| 8.PAR.3 | 1 | 9 | Expressions; linear equations and inequalities in one variable |
| 8.PAR.4 | 2 | 3 | Proportional vs. non-proportional; graphical models |
| 8.FGR.5 | 2 | 9 | Properties of functions; comparing and modelling |
| 8.FGR.6 | 3 | 5 | Bivariate data and lines of best fit |
| 8.FGR.7 | 4 | 6 | Systems of linear equations |
| 8.NR.1 | 5 | 4 | Irrational numbers and rational approximations |
| 8.NR.2 | 5 | 6 | Radicals, integer exponents, scientific notation |
| 8.GSR.8 | 6 | 8 | Pythagorean Theorem and volume |

**All 36 learning objectives in the Curriculum Map are assessed by at least one
item.**

### Depth of Knowledge

| Level | Demand | Items | Share |
|---|---|---:|---:|
| DOK 1 | Recall and reproduction | 8 | 16% |
| DOK 2 | Skills and concepts | 28 | 56% |
| DOK 3 | Strategic thinking | 14 | 28% |

DOK tags are assigned by the cognitive demand of the task, not by topic. Solving
`ax + 3 = b` for `x` is DOK 3 because it requires reasoning about a letter as a
coefficient; substituting into a given volume formula is DOK 1 even though the
formula looks imposing.

---

## Timing

| Mode | Limit | Use |
|---|---|---|
| Timed | 80 minutes | Benchmark conditions — about 1 minute 36 seconds per item |
| Extended time | 120 minutes | 1.5× accommodation |
| Untimed | none | Practice and small-group intervention; the clock counts up |

The 80-minute default exists so the score reflects mathematics rather than
speed. Speededness depresses performance at the *end* of a form, which here is
disproportionately the Geometric & Spatial items — under a tighter limit a
pacing problem would read as a GSR content weakness.

---

## Calculator

The **Desmos scientific calculator** is available on every item through the
button in the lower-right corner — the same tool GaDOE provides on the Grade 8
Mathematics EOG.

If a district content filter blocks the Desmos script, the simulation detects
this and swaps in a built-in scientific calculator automatically. No item
becomes unanswerable on a filtered network.

## Mathematical notation

Notation is rendered by a small LaTeX-subset renderer built into the file, so
fractions, radicals, exponents, subscripts and repeating-decimal bars typeset
properly:

$\frac{2A}{h} - b_2$ &nbsp;·&nbsp; $\sqrt[3]{-27}$ &nbsp;·&nbsp; $x^{5} \cdot x^{-3}$ &nbsp;·&nbsp; $0.\overline{45}$ &nbsp;·&nbsp; $2.25 \times 10^{8}$

This is deliberately **not** KaTeX or MathJax. Both require a CDN, and district
content filters routinely block them — which would leave every exponent and
radical on the test unreadable at exactly the wrong moment. The renderer
supports `\frac` `\sqrt` `\sqrt[n]` `\overline` `\text` `^` `_` `\times`
`\cdot` `\div` `\pm` `\le` `\ge` `\ne` `\approx` `\pi` and escaped `\$`.

Figures — scatter plots, coordinate planes, number lines, right triangles,
cylinders, cones, spheres, and a rectangular prism — are generated as inline SVG
from the same file. **14 items carry a figure.** Graph-based standards such as
8.FGR.6.1 ("visually fit a straight line, and informally assess the model fit by
judging the closeness of the data points") cannot be honestly assessed without
one; describing a scatter plot in prose turns a graph-reading task into a
reading-comprehension task.

## Accessibility

- Drag-and-drop items work with the **mouse or the keyboard**. Tab to an item,
  press Enter to pick it up, Tab to a category, press Enter to place it.
- All options are real `<button>` elements with `role` and `aria-checked`, so
  they are reachable and announced by a screen reader.
- Visible focus rings throughout; no information is carried by colour alone.
- The teacher report has a print stylesheet — use **Print / Save PDF** for a
  conference or an MTSS folder.

## Saving and resuming

Progress is written to `localStorage` as the student works. If the tab is closed
or the page is refreshed, the entry screen offers to resume the attempt in
progress. A completed attempt is cleared so a retake starts fresh.

---

## Reading the results

### The achievement level is provisional

Georgia Milestones reports an **equated scale score**. This practice form is not
equated to an operational EOG, so percent correct cannot be converted to an
official achievement level. The level shown is a locally-set working estimate,
labelled as provisional everywhere it appears.

Current cut points, set in `LEVEL_CUTS` near the top of the script block:

```js
const LEVEL_CUTS = { distinguished: 80, proficient: 65, developing: 45 };
```

Adjust these once you have local data relating simulation scores to actual EOG
outcomes. Until then, use the results for **grouping and planning**, not for
placement or prediction.

### Reading the subscores

Two standards are short: **8.PAR.4 (3 items)** and **8.NR.1 (4 items)**. A
3-item subscore carries a margin of error wide enough that 1 of 3 and 3 of 3 are
not reliably different. Both the teacher report and the workbook flag these as
short subscores. Treat them as a screening signal to confirm against classwork,
never as a standalone basis for placing a student in an intervention group.

This is also why GSR carries 8 items rather than the 6 its share of instructional
time would suggest: 8 items is the practical floor for a subscore a teacher can
group students on, and grouping decisions are the whole point of the report.

### Multi-select scoring

Multi-select items are scored **all-or-nothing**, matching Georgia Milestones
convention. The teacher report additionally shows a partial figure for
multi-select items that were marked incorrect, because "2 of 3 correct with
nothing extra selected" is a different instructional situation from "nothing
correct" — and the dichotomous score hides that distinction.

---

## The teacher report

From the results screen, **Teacher Report & Intervention Plan** produces:

1. **Standard-level mastery** — ordered by Curriculum Map unit, so the sequence
   matches the order the content was taught.
2. **Individual intervention plan** — standards below 80%, most urgent first.
   Each block names the learning objectives not yet secure, quotes the
   Achievement Level Descriptor the student is currently demonstrating, quotes
   the **next** band of descriptors as the instructional target, and points to
   the Curriculum Map unit to pull reteach materials from.
3. **Long-range planning by unit** — with a suggested instructional move per
   unit. A Semester 1 unit that is still weak in Semester 2 gets distributed
   spiral review rather than a full reteach block.
4. **Depth of Knowledge profile** — with a written read on whether the gap is
   about knowing or about reasoning, because that changes what you do about it.
5. **Vocabulary barriers** — the actual terms from flagged items, and
   specifically which items were *both* flagged and missed.
6. **Item-by-item detail** — including the misconception each distractor was
   designed to catch.

Every item in the bank carries a `why` field describing what each wrong answer
tells you. A missed item names a misconception, not just a miss.

## The class planning workbook

1. Each student clicks **Download row for class workbook (.csv)** on their
   results screen (or you export from the Google Sheet the simulation posts to).
2. Paste the data rows into the **Data** tab of
   `Grade8-EOG-Class-Planning-Workbook.xlsx`, starting at row 5, one student per
   row. Room for 40 students. Do not reorder the columns.
3. The remaining tabs update by formula:

| Tab | What it answers |
|---|---|
| **Class Heat Map** | Which standards did the class struggle with? Which students struggled broadly? |
| **Intervention Groups** | How many students fall in each support tier per standard — plus a filterable student-by-standard list. This is the grouping sheet. |
| **Unit Planning** | Class mastery by Curriculum Map unit, with a suggested instructional move. The long-range view. |
| **Item Analysis** | Percent of the class correct on each item. An item nearly everyone missed is either a real gap or a flawed item — read the item before planning a reteach around it. |

Support tiers used throughout: **Secure** 80–100% · **Approaching secure**
65–79% · **Targeted support** 40–64% · **Intensive support** 0–39%.

---

## Submitting results

Results POST to a Google Apps Script Web App defined in `SCRIPT_URL`. The
receiving script is `apps-script/Code.gs` — setup instructions are in the header
comment of that file.

The row it writes matches the CSV export column for column, so exporting the
Sheet to CSV pastes straight into the planning workbook's Data tab. It also:

- **takes a script lock**, because a whole class submits inside about a minute
  and concurrent appends otherwise race and overwrite each other;
- **matches values to the header by name**, so if you add items later the new
  columns are appended and earlier rows stay aligned;
- **archives the raw JSON** of every submission on a second tab, so a row can be
  rebuilt by hand if a mapping is ever wrong — without re-testing students;
- **writes unanswered items blank rather than 0**, because a skipped item and a
  wrong item are different facts and averaging them together would be wrong.

Apps Script Web Apps do not return CORS headers, so the request is sent with
`mode: "no-cors"`. The browser cannot see whether the script received it — the
response is opaque and always resolves. The status message therefore says only
that results were *sent*, and points students to the CSV download if their
teacher does not see a score. Set `SCRIPT_URL = ""` to disable submission and
rely on the CSV export alone.

### On the endpoint being public

The URL is visible in this repository, and a Web App deployed as "Anyone" — which
it must be, since students are not signed in — will accept a post from anyone who
has it. Setting `SUBMIT_SECRET` in `index.html` and `SHARED_SECRET` in
`Code.gs` deters casual junk, but it is **not** real security: the value ships in
the page source. Treat submitted results as unverified until you see them in
class.

## Editing the item bank

Items live in the `QUESTIONS` array. Each carries:

```js
{ id, std, obj, unit, domain, dok, type,
  stem, options, correct, why, vocabTerms,
  figure, stemAfter, stemTail, optionFigures }   // optional
```

`std` must exist in `STANDARDS`, `obj` must exist in `OBJECTIVES` and sit under
`std`, and `unit` must match the standard's Curriculum Map unit. Math goes
between `$…$`; a literal dollar sign is written `\$`.

When you change an item, re-run the checks in the audit document — they catch
mis-keys, blueprint drift, response-set bias, and notation that would not render.
