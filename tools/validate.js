/* Independent audit of the assembled item bank. */
const fs = require("fs");
const src = fs.readFileSync(require("path").join(__dirname, "..", "index.html"), "utf8");
const js  = src.slice(src.indexOf('<script>\n"use strict";'), src.lastIndexOf("</script>"))
               .replace(/^<script>/, "");

// stub DOM + figure helpers so the bank evaluates headlessly
global.window = { addEventListener(){} };
global.document = { getElementById:()=>null, addEventListener(){}, querySelectorAll:()=>[] };
global.localStorage = { getItem:()=>null, setItem(){}, removeItem(){} };
global.Desmos = undefined;

const mod = { QUESTIONS:null, STANDARDS:null, OBJECTIVES:null, UNITS:null, ALD:null,
              renderMath:null, mathPlain:null, itemIsCorrect:null, LEVEL_CUTS:null };
eval(js + "\nmod.QUESTIONS=QUESTIONS; mod.STANDARDS=STANDARDS; mod.OBJECTIVES=OBJECTIVES;" +
          "mod.UNITS=UNITS; mod.ALD=ALD; mod.renderMath=renderMath; mod.mathPlain=mathPlain;" +
          "mod.itemIsCorrect=itemIsCorrect; mod.LEVEL_CUTS=LEVEL_CUTS; mod.svgPlane=svgPlane;" +
          "mod.dataTable=dataTable; mod.figure=figure; mod.MATH_SYMBOLS=MATH_SYMBOLS;");

const Q = mod.QUESTIONS;
const problems = [];
const ok = m => console.log("  ok   " + m);
const bad = m => { problems.push(m); console.log("  FAIL " + m); };

console.log("\n=== 1. STRUCTURE ===");
console.log(`  ${Q.length} items`);
if (Q.length !== 50) bad(`expected 50 items, found ${Q.length}`); else ok("50 items");

const ids = Q.map(q => q.id);
if (new Set(ids).size !== ids.length) bad("duplicate item ids"); else ok("ids unique");
if (ids.some((v,i) => v !== i+1)) bad("ids are not 1..50 in order"); else ok("ids sequential 1..50");

console.log("\n=== 2. METADATA INTEGRITY ===");
Q.forEach(q => {
  if (!mod.STANDARDS[q.std])       bad(`Q${q.id}: unknown standard ${q.std}`);
  if (!mod.OBJECTIVES[q.obj])      bad(`Q${q.id}: unknown objective ${q.obj}`);
  if (!q.obj.startsWith(q.std+".")) bad(`Q${q.id}: objective ${q.obj} not under ${q.std}`);
  if (!mod.UNITS[q.unit])          bad(`Q${q.id}: unknown unit ${q.unit}`);
  if (mod.STANDARDS[q.std].unit !== q.unit) bad(`Q${q.id}: unit ${q.unit} != standard's unit ${mod.STANDARDS[q.std].unit}`);
  if (mod.STANDARDS[q.std].domain !== q.domain) bad(`Q${q.id}: domain mismatch`);
  if (![1,2,3].includes(q.dok))    bad(`Q${q.id}: bad dok ${q.dok}`);
  if (!q.why)                      bad(`Q${q.id}: missing distractor analysis`);
  if (!q.vocabTerms || !q.vocabTerms.length) bad(`Q${q.id}: missing vocabTerms`);
});
if (!problems.length) ok("every item tags to a real standard, objective, and unit");
Object.keys(mod.STANDARDS).forEach(s => { if (!mod.ALD[s]) bad(`no ALD entry for ${s}`); });
ok("ALD entries present for all standards");

console.log("\n=== 3. ANSWER KEYS ===");
const L = ["A","B","C","D","E"];
Q.forEach(q => {
  if (q.type === "sr") {
    if (q.options.length !== 4) bad(`Q${q.id}: SR has ${q.options.length} options (expect 4)`);
    if (!L.slice(0,q.options.length).includes(q.correct)) bad(`Q${q.id}: key ${q.correct} out of range`);
    if (q.optionFigures && q.optionFigures.length !== q.options.length)
      bad(`Q${q.id}: optionFigures length mismatch`);
  } else if (q.type === "ms") {
    if (q.options.length !== 5) bad(`Q${q.id}: MS has ${q.options.length} options (expect 5)`);
    if (!Array.isArray(q.correct) || !q.correct.length) bad(`Q${q.id}: MS key not a non-empty array`);
    q.correct.forEach(c => { if (!L.slice(0,q.options.length).includes(c)) bad(`Q${q.id}: MS key ${c} out of range`); });
    if (q.correct.length === q.options.length) bad(`Q${q.id}: MS key selects every option`);
    if (new Set(q.correct).size !== q.correct.length) bad(`Q${q.id}: duplicate MS key letters`);
  } else if (q.type === "dnd") {
    const keys = Object.keys(q.correct);
    if (keys.length !== q.items.length) bad(`Q${q.id}: DND key covers ${keys.length}/${q.items.length} items`);
    q.items.forEach(it => {
      if (!(it in q.correct)) bad(`Q${q.id}: DND item not in key: ${it}`);
      else if (!q.buckets.includes(q.correct[it])) bad(`Q${q.id}: DND target not a bucket: ${q.correct[it]}`);
    });
  } else bad(`Q${q.id}: unknown type ${q.type}`);
});

console.log("\n=== 4. KEY POSITION BALANCE (response-set bias) ===");
const pos = {A:0,B:0,C:0,D:0};
Q.filter(q => q.type === "sr").forEach(q => pos[q.correct]++);
const srTotal = Q.filter(q => q.type === "sr").length;
console.log(`  ${srTotal} selected-response items — A:${pos.A} B:${pos.B} C:${pos.C} D:${pos.D}`);
const expected = srTotal / 4, spread = Math.max(...Object.values(pos)) - Math.min(...Object.values(pos));
Object.entries(pos).forEach(([k,v]) => { if (v === 0) bad(`no item keys to ${k} — test-wise students can eliminate it`); });
if (spread > Math.max(3, expected*0.45)) bad(`key positions uneven (spread ${spread})`);
else ok(`key positions balanced (spread ${spread}, expected ~${expected.toFixed(1)} each)`);

console.log("\n=== 5. BLUEPRINT ===");
const by = k => Q.reduce((a,q) => (a[q[k]] = (a[q[k]]||0)+1, a), {});
const dom = by("domain"), dok = by("dok"), std = by("std"), unit = by("unit");
console.log("  Domain:", Object.entries(dom).map(([k,v]) => `${k}=${v} (${Math.round(v/Q.length*100)}%)`).join("  "));
console.log("  Standard:", Object.entries(std).sort().map(([k,v]) => `${k}=${v}`).join("  "));
console.log("  DOK:", Object.entries(dok).map(([k,v]) => `${k}=${v} (${Math.round(v/Q.length*100)}%)`).join("  "));
console.log("  Unit:", Object.entries(unit).sort().map(([k,v]) => `U${k}=${v}`).join("  "));
Object.keys(mod.STANDARDS).forEach(s => { if (!std[s]) bad(`standard ${s} has zero items`); });
if (dok[3] < 10) bad(`only ${dok[3]} DOK-3 items — weak ceiling`); else ok(`${dok[3]} DOK-3 items`);
if (dok[1] < 5) bad(`only ${dok[1]} DOK-1 items — weak floor`); else ok(`${dok[1]} DOK-1 items`);

console.log("\n=== 6. OBJECTIVE COVERAGE ===");
const covered = new Set(Q.map(q => q.obj));
const missing = Object.keys(mod.OBJECTIVES).filter(o => !covered.has(o));
console.log(`  ${covered.size} of ${Object.keys(mod.OBJECTIVES).length} learning objectives assessed`);
if (missing.length) console.log("  not assessed on this form: " + missing.join(", "));

console.log("\n=== 7. MATH NOTATION ===");
const texts = [];
Q.forEach(q => {
  texts.push([`Q${q.id} stem`, q.stem]);
  (q.options||[]).forEach((o,i) => texts.push([`Q${q.id} opt ${L[i]}`, o]));
  (q.items||[]).forEach(it => texts.push([`Q${q.id} dnd item`, it]));
  if (q.stemTail) texts.push([`Q${q.id} tail`, q.stemTail]);
  if (q.why) texts.push([`Q${q.id} why`, q.why]);
});
const HANDLED = new Set(["\\frac","\\dfrac","\\tfrac","\\sqrt","\\overline","\\text","\\mathrm","\\left","\\right"]);
const SYMS = new Set(Object.keys(mod.MATH_SYMBOLS));
texts.forEach(([label, t]) => {
  const dollars = (t.replace(/\\\$/g, "").match(/\$/g) || []).length;   // ignore escaped \$
  if (dollars % 2 !== 0) bad(`${label}: unbalanced $ (${dollars})`);
  const braces = (t.match(/\{/g)||[]).length - (t.match(/\}/g)||[]).length;
  if (braces !== 0) bad(`${label}: unbalanced braces`);
  const html = mod.renderMath(t);
  if (/undefined|NaN/.test(html)) bad(`${label}: renders "undefined"/"NaN"`);
  if (/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ₀₁₂₃₄₅₆₇₈₉]/.test(t)) bad(`${label}: raw unicode super/subscript — should be LaTeX`);
  // any LaTeX command the renderer does not know would print as literal text
  (t.match(/\\[a-zA-Z]+|\\[^a-zA-Z]/g) || []).forEach(cmd => {
    if (!HANDLED.has(cmd) && !SYMS.has(cmd)) bad(`${label}: unsupported command "${cmd}" would print literally`);
  });
  // A backslash must never survive to the screen. Braces may — but only the
  // ones written \{ \} on purpose (set notation); any others are parser leakage.
  const stripped = html.replace(/<[^>]+>/g, "");
  if (/\\/.test(stripped)) bad(`${label}: backslash survives into output → "${stripped.slice(0,70)}"`);
  const intentional = (t.match(/\\[{}]/g) || []).length;
  const rendered    = (stripped.match(/[{}]/g) || []).length;
  if (rendered !== intentional)
    bad(`${label}: ${rendered} brace(s) in output, ${intentional} intended → "${stripped.slice(0,70)}"`);
});
ok(`${texts.length} math strings render cleanly (delimiters, braces, known commands)`);

console.log("\n=== 8. FIGURE GENERATION ===");
let figCount = 0;
Q.forEach(q => {
  try {
    if (q.figure)   { const s = q.figure.svg(); if (!/^<svg/.test(s)) bad(`Q${q.id}: figure not svg`); figCount++; }
    if (q.stemAfter){ const s = q.stemAfter(); if (!/^<table/.test(s)) bad(`Q${q.id}: stemAfter not a table`); }
    if (q.optionFigures) q.optionFigures.forEach((f,i) => {
      const s = f(); if (!/^<svg/.test(s)) bad(`Q${q.id}: option figure ${L[i]} not svg`); figCount++;
    });
  } catch (e) { bad(`Q${q.id}: figure threw — ${e.message}`); }
});
ok(`${figCount} SVG figures generate without error`);
const withFig = Q.filter(q => q.figure || q.optionFigures).length;
console.log(`  ${withFig} of ${Q.length} items carry a figure`);

console.log("\n=== 9. SCORING ENGINE ===");
Q.forEach(q => {
  if (!mod.itemIsCorrect(q, q.correct)) bad(`Q${q.id}: correct key does not score as correct`);
  if (mod.itemIsCorrect(q, undefined))  bad(`Q${q.id}: blank scores as correct`);
  if (q.type === "sr") {
    L.slice(0,4).filter(x => x !== q.correct).forEach(x => {
      if (mod.itemIsCorrect(q, x)) bad(`Q${q.id}: distractor ${x} scores as correct`);
    });
  }
  if (q.type === "ms") {
    if (mod.itemIsCorrect(q, [...q.correct, L[4]].filter((v,i,a)=>a.indexOf(v)===i)) && q.correct.length < 5)
      bad(`Q${q.id}: superset scores as correct`);
    if (q.correct.length > 1 && mod.itemIsCorrect(q, q.correct.slice(0,-1)))
      bad(`Q${q.id}: subset scores as correct`);
    if (mod.itemIsCorrect(q, [])) bad(`Q${q.id}: empty array scores as correct`);
  }
  if (q.type === "dnd") {
    const wrong = Object.assign({}, q.correct);
    const k = Object.keys(wrong);
    wrong[k[0]] = q.buckets.find(b => b !== q.correct[k[0]]);
    if (mod.itemIsCorrect(q, wrong)) bad(`Q${q.id}: wrong DND mapping scores as correct`);
  }
});
ok("keys score correct; distractors, blanks, subsets and supersets score incorrect");

console.log("\n=== RESULT ===");
console.log(problems.length ? `  ${problems.length} PROBLEM(S)` : "  All checks passed.");
process.exit(problems.length ? 1 : 0);
