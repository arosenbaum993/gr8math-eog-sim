# Quality Audit — Grade 8 Mathematics EOG Practice Simulation

Audit of the previous 40-item build against the *Achievement Level Descriptors,
Grade 8 Mathematics* (GaDOE, July 2024) and *Georgia's K-12 Mathematics
Standards Curriculum Map, Grade 8* (GaDOE, April 2022), with the resulting
changes.

---

## 1. Answer-key errors — 4 of 40 items (10%)

| Item | Stem | Was keyed | Correct | Effect |
|---|---|---|---|---|
| Q6 | Line of best fit $y = 7x + 45$, evaluate at $x = 5$ | C ("90") | **B ("80")** | $7(5) + 45 = 80$. Every student who worked it correctly was marked wrong. |
| Q8 | Function A $y = 2x + 5$; Function B through $(0,3)$ and $(4,11)$ | A, B, C, E | **A, C, E** | Function B's slope is $8/4 = 2$, identical to A — option B was false. |
| Q21 | $\$6.50$ total, 2 notebooks at $\$1.50$, pencils at $\$0.25$ | C ("8") | **D ("14")** | $(6.50 - 3.00) \div 0.25 = 14$. |
| Q23 | Correct steps for $-2(x + 5) = 4x - 2$ | A, C | **A, C, D, E** | Option D was a valid step; option E was the actual solution $x = -4/3$. Both were keyed as wrong. |

Because multi-select was scored all-or-nothing, **Q8 and Q23 were structurally
unanswerable** — no response could earn credit on either. Two of forty items had
a ceiling of zero.

**Resolution.** Q6 and Q21 re-keyed. Q8 rebuilt as item 16, with Function B
presented as a **table** so the item actually assesses 8.FGR.5.4 ("compare two
functions each represented in a different way") rather than comparing two
equations, and with the truth set recomputed. Q23 replaced by item 6, a
drag-and-drop matching each solution step to the property of equality that
justifies it — which is what 8.PAR.3.4 asks for and what the old item was
gesturing at.

## 2. Item-validity defects

**Two defensible answers.** The old Q9 gave a horizontal line and a vertical
line and asked for their relationship. They are perpendicular (keyed) *and* they
intersect at exactly one point, $(2,4)$ (a distractor). Both were true.
Separately, testing perpendicularity through the horizontal/vertical case never
touches the negative-reciprocal reasoning 8.FGR.7.5 requires. Replaced by item
31, which gives three lines — one in standard form — and asks which pairs are
parallel or perpendicular.

**No figures anywhere.** The old build contained zero `<svg>`, `<canvas>` or
`<img>` elements. Five items *described* graphs in prose ("A scatter plot shows…",
"Data points fall from upper-left to lower-right"). That converts graph reading
into reading comprehension — construct-irrelevant variance that penalises exactly
the students the vocabulary-flag feature exists to protect. 8.FGR.6.1 cannot be
assessed without a plot at all. The current build generates **20 SVG figures
across 14 items**.

**Response-set bias.** Correct answers were distributed A: 11, B: 13, C: 8,
**D: 0**. No item keyed to D across 32 selected-response items, so a test-wise
student could eliminate one option on every item at no cost. Now A: 11, B: 10,
C: 10, D: 10 across 41 selected-response items.

## 3. Depth of Knowledge

The old header claimed DOK 1 ≈ 8 / DOK 2 ≈ 24 / DOK 3 ≈ 8. The actual tags were
6 / 27 / 7, and the DOK 3 tags were inflated on inspection: rewriting
$3x + 2y = 12$ in slope-intercept form, solving $ax + 3 = b$, rearranging the
trapezoid formula and dividing in scientific notation are all single-procedure
DOK 2 tasks. Genuine strategic-thinking items numbered **about two**.

Against the Distinguished descriptors — "solve complex or multi-step authentic
problems", "explain real-world phenomena … and relate solutions back to the
contexts" — the form had almost no ceiling and could not separate Proficient
from Distinguished.

The current build carries **14 honestly-tagged DOK 3 items (28%)**, including
evaluating whether a line of best fit supports an extrapolated claim, a two-stage
Pythagorean-then-volume problem, and a three-dimensional diagonal.

## 4. Coverage gaps against the ALDs

Nine required skills were absent. All are now assessed:

| Skill | Requirement | Now |
|---|---|---|
| Convert a repeating decimal to a rational number | 8.NR.1.1; named in the *Developing* ALD | Item 34 |
| $x^2 = p$ has **two** solutions | 8.NR.2.2; named in the *Proficient* ALD | Item 40 |
| Problems mixing scientific **and** decimal notation | 8.NR.2.4; named in the *Distinguished* ALD | Item 42 |
| Volume of a **sphere** | 8.GSR.8.4 (cylinder and cone were tested; sphere was not) | Item 48 |
| Pythagorean Theorem in **three dimensions** | 8.GSR.8.2 ("in two and three dimensions") | Item 49 |
| Proof of the theorem via **visual models** | 8.GSR.8.1 | Item 45 |
| **Point-slope form** | 8.FGR.5.5 (never appeared anywhere) | Item 20 |
| Solving a system by **elimination** | 8.FGR.7.4 | Item 30 |
| Parallel/perpendicular from **equations** | 8.FGR.7.5 | Item 31 |

Coverage went from 27 of 36 learning objectives to **36 of 36**.

## 5. Standard-level tagging

Items were tagged only by domain (`domain: "FGR"`). Searching the old file for
`8.NR|8.PAR|8.FGR|8.GSR` returned zero matches. A teacher cannot plan an
intervention from "FGR 9/16" — they need "8.NR.2.3, 1 of 3."

Every item now carries `std`, `obj` (a Curriculum Map learning objective), `unit`
and `dok`, plus a `why` field describing the misconception each distractor
catches. This is what makes the standard-level report and the intervention plan
possible.

## 6. Psychometric reliability

**Short subscores.** GSR had 5 items and NR had 8. A 5-item subscore has a
standard error wide enough that 2 of 5 and 4 of 5 are not reliably different,
yet the results screen invited grouping decisions from it. GSR is now 8 items
(deliberately above its share of instructional time), NR is 10. The two
remaining short subscores — 8.PAR.4 at 3 items and 8.NR.1 at 4 — are explicitly
flagged as short in both the report and the workbook.

**Asserted cut points.** The 45/65/80 percent-correct cuts have no equating
basis, and the results screen presented the outcome as fact. Georgia Milestones
reports a scale score from an equated operational test. The cuts are retained
for continuity but are now a named constant (`LEVEL_CUTS`), and every display
labels the level *provisional* with an explanation of why.

**Speededness.** 45 minutes for 40 items was about 67 seconds per item, tight
for multi-step items. Speededness depresses performance at the end of a form —
here disproportionately the Geometric & Spatial items, so a pacing problem would
have read as a GSR content weakness. Now 80 minutes for 50 items, with extended
and untimed modes.

## 7. Notation rendering

| Defect | Effect |
|---|---|
| `/y = ([^<]+)/g` wrapped everything after `y = ` to end of line | In the system-of-equations item it swallowed the second equation |
| `√(\d+)` matched digits only | `√7` in options, `√(−27)` and `∛` never styled |
| Only stems were formatted | Options were never processed at all |
| `x−²` in an option | Hyphen plus superscript instead of `x⁻²` — wrong on screen |
| Unicode superscripts throughout | Do not scale, do not reflow, read poorly aloud |

Replaced with a LaTeX-subset renderer built into the file. Deliberately not
KaTeX or MathJax: both need a CDN, and district filters routinely block them,
which would leave every exponent and radical unreadable. Applied to stems,
options, drag-and-drop items and report text alike.

Three renderer bugs were found and fixed during testing: escaped `\$` broke the
`$…$` delimiter split (currency appears throughout these items), bare grouping
braces printed literally, and `\ ` and `\ldots` were unmapped commands that
printed as raw text.

## 8. Code defects

| Defect | Effect | Fix |
|---|---|---|
| `fetch(…, {mode:"no-cors"})` with a `.then` success message | Opaque responses always resolve, so the screen reported "✓ Results submitted successfully" even when nothing arrived | Message now states only that results were *sent*, with the CSV download as a guaranteed path |
| `finishSim()` reachable from both the timer and the button | Two submissions, two gradebook rows | `state.submitted` guard |
| `renderDND` computed placed items from `Object.values` (bucket names) instead of `Object.keys` (items) | Placed items never left the source tray — they appeared twice, and the item could never register as fully answered | Read the keys |
| Drag-and-drop was pointer-only | No keyboard handler, no ARIA, no `tabindex` anywhere in the file. Two items were impossible for a student using a keyboard or screen reader | Full keyboard path: Enter to pick up, Enter to place |
| No state persistence | An accidental refresh lost the entire attempt | `localStorage` autosave with a resume offer |
| No review screen | Students could submit with blanks and never be warned | Review screen with a jump-back list of unanswered items |

---

## Verification

Three checks were run against the assembled file. Re-run them after any edit to
the item bank.

**Structural audit** — 50 items; unique sequential ids; every item resolving to a
real standard, learning objective and Curriculum Map unit with matching domain;
option counts and key letters in range; multi-select keys neither empty nor
selecting every option; drag-and-drop keys covering every item and targeting real
buckets; key-position balance; blueprint counts; objective coverage; 305 math
strings rendering with balanced delimiters, no leaked braces or backslashes, and
no unsupported commands; all 20 SVG figures generating without error; and the
scoring engine accepting each key while rejecting distractors, blanks, subsets
and supersets.

**Independent recomputation** — every item's mathematics recomputed from first
principles and compared against the option its key points at. Multi-select truth
sets are rebuilt from the underlying conditions rather than read from the key.
The approximation item is checked by distance to the exact intersection rather
than by string match. This is the check that catches a mis-key; it is what
identified all four errors above.

**End-to-end browser test** — a full run through all 50 items using only visible
UI affordances, with drag-and-drop driven through the **keyboard** path
specifically. Confirms figures render, the vocabulary flag toggles, the
calculator falls back correctly when Desmos is blocked, the review screen counts
blanks, a perfect run scores 100%, the double-submit guard holds, the teacher
report builds all seven sections, and the CSV header and data row have matching
column counts.

**Workbook verification** — the CSV export header compared cell-by-cell against
the workbook's Data tab header (85 of 85 match), and all 4,012 `Data!` references
across the four formula tabs confirmed to resolve to the intended columns.
