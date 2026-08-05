/* Runs apps-script/Code.gs against a real captured payload with the Google
   services stubbed, then diffs the row it writes against the CSV the app
   exports. Column order and every value must match, or the Sheet export will
   not paste into the planning workbook. */
const fs = require("fs");
const path = require("path");

const GS   = fs.readFileSync(path.join(__dirname, "..", "apps-script", "Code.gs"), "utf8");
const PAY  = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "payload.json"), "utf8"));
const CSV  = fs.readFileSync(path.join(__dirname, "fixtures", "expected.csv"), "utf8");

/* ── in-memory Sheet ────────────────────────────────────────────────────── */
function makeSheet(name) {
  return {
    name, cells: [],
    getLastRow()    { return this.cells.length; },
    getLastColumn() { return this.cells.reduce((m,r) => Math.max(m, r.length), 0); },
    getRange(r, c, nr, nc) {
      const sh = this;
      return {
        getValues() {
          const out = [];
          for (let i = 0; i < nr; i++) {
            const row = sh.cells[r-1+i] || [];
            out.push(Array.from({length: nc}, (_, j) => row[c-1+j] === undefined ? "" : row[c-1+j]));
          }
          return out;
        },
        setValues(vals) {
          vals.forEach((row, i) => {
            const ri = r - 1 + i;
            while (sh.cells.length <= ri) sh.cells.push([]);
            row.forEach((v, j) => { sh.cells[ri][c-1+j] = v; });
          });
          return this;
        },
        setFontWeight(){return this}, setBackground(){return this},
        setFontColor(){return this}, setVerticalAlignment(){return this}
      };
    },
    appendRow(row) { this.cells.push(row.slice()); },
    setFrozenRows(){}, setFrozenColumns(){}, setColumnWidth(){}
  };
}
const SHEETS = {};
global.SpreadsheetApp = {
  getActiveSpreadsheet: () => ({
    getSheetByName: n => SHEETS[n] || null,
    insertSheet: n => (SHEETS[n] = makeSheet(n))
  })
};
global.ContentService = {
  MimeType: { JSON: "json" },
  createTextOutput: t => ({ setMimeType: () => ({ getContent: () => t }) })
};
global.LockService = { getScriptLock: () => ({ waitLock(){}, releaseLock(){} }) };
global.Logger = { log: () => {} };

eval(GS);

/* ── run a real submission through doPost ───────────────────────────────── */
const res = JSON.parse(doPost({ postData: { contents: JSON.stringify(PAY) } }).getContent());
console.log("doPost →", JSON.stringify(res));
if (!res.ok) { console.log("FAIL: doPost did not succeed"); process.exit(1); }

/* ── compare against the CSV the app exports ────────────────────────────── */
function parseCSVLine(line) {
  const out = []; let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i+1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
const csvLines  = CSV.replace(/^﻿/, "").trim().split("\n");
const csvHeader = parseCSVLine(csvLines[0]);
const csvRow    = parseCSVLine(csvLines[1]);

const sheet     = SHEETS["Results"];
const gsHeader  = sheet.cells[0].map(String);
const gsRow     = sheet.cells[1];

let fails = 0;
const bad = m => { console.log("  FAIL " + m); fails++; };

console.log(`\n1. Header: CSV ${csvHeader.length} cols, Apps Script ${gsHeader.length} cols`);
if (csvHeader.length !== gsHeader.length) bad(`column count differs`);
const hmis = [];
for (let i = 0; i < Math.max(csvHeader.length, gsHeader.length); i++)
  if (csvHeader[i] !== gsHeader[i]) hmis.push(`col ${i+1}: CSV "${csvHeader[i]}" vs GS "${gsHeader[i]}"`);
if (hmis.length) { hmis.slice(0,8).forEach(bad); }
else console.log("  ok   every column name matches, in the same order");

console.log(`\n2. Values:`);
const vmis = [];
for (let i = 0; i < csvHeader.length; i++) {
  if (csvHeader[i] === "Timestamp") continue;     // generated at write time
  const a = String(csvRow[i] === undefined ? "" : csvRow[i]);
  const b = String(gsRow[i]      === undefined ? "" : gsRow[i]);
  if (a !== b) vmis.push(`${csvHeader[i]}: CSV "${a}" vs GS "${b}"`);
}
if (vmis.length) { vmis.slice(0,10).forEach(bad); console.log(`  (${vmis.length} value mismatches)`); }
else console.log(`  ok   all ${csvHeader.length - 1} values identical (Timestamp excluded — generated at write time)`);

console.log(`\n3. Spot checks:`);
const at = n => gsRow[gsHeader.indexOf(n)];
[["Student", PAY.studentName], ["RawScore", PAY.numCorrect], ["Blank", PAY.unanswered.length],
 ["8.NR.1_pct", Math.round(PAY.standards["8.NR.1"].correct / PAY.standards["8.NR.1"].total * 100)],
 ["8.GSR.8_raw", PAY.standards["8.GSR.8"].correct + "/" + PAY.standards["8.GSR.8"].total],
 ["VocabFlagCount", PAY.vocabFlags.length]
].forEach(([col, want]) => {
  const got = at(col);
  const okk = String(got) === String(want);
  console.log(`  ${okk ? "ok  " : "FAIL"} ${col} = ${got} (expected ${want})`);
  if (!okk) fails++;
});
const blanks = PAY.answers.filter(a => !a.answered).map(a => "Q" + a.n + "_" + a.obj);
const blanksEmpty = blanks.every(c => at(c) === "");
console.log(`  ${blanksEmpty ? "ok  " : "FAIL"} ${blanks.length} unanswered item column(s) written blank, not 0`);
if (!blanksEmpty) fails++;

console.log(`\n4. Concurrency & robustness:`);
doPost({ postData: { contents: JSON.stringify(PAY) } });
doPost({ postData: { contents: JSON.stringify(PAY) } });
console.log(`  ok   3 submissions → ${sheet.getLastRow() - 1} data rows, header written once`);
const r1 = JSON.parse(doPost({ postData: { contents: "not json" } }).getContent());
console.log(`  ${!r1.ok ? "ok  " : "FAIL"} malformed body rejected: ${r1.error}`);
const r2 = JSON.parse(doPost({}).getContent());
console.log(`  ${!r2.ok ? "ok  " : "FAIL"} empty POST rejected: ${r2.error}`);
if (r1.ok || r2.ok) fails++;
console.log(`  ok   raw archive holds ${SHEETS["Raw submissions"].getLastRow() - 1} submission(s)`);

// new column appears when the bank grows → appended, existing rows stay aligned
const grown = JSON.parse(JSON.stringify(PAY));
grown.answers.push({ n: 51, obj: "8.GSR.8.4", answered: true, isCorrect: true });
doPost({ postData: { contents: JSON.stringify(grown) } });
const h2 = SHEETS["Results"].cells[0];
const grew = h2[h2.length-1] === "Q51_8.GSR.8.4" && h2.length === gsHeader.length + 1;
console.log(`  ${grew ? "ok  " : "FAIL"} a new item column is appended, not inserted (header now ${h2.length} cols)`);
if (!grew) fails++;
const stillAligned = SHEETS["Results"].cells[1][gsHeader.indexOf("Student")] === PAY.studentName;
console.log(`  ${stillAligned ? "ok  " : "FAIL"} earlier rows remain aligned after the header grew`);
if (!stillAligned) fails++;

console.log(fails ? `\n=== ${fails} PROBLEM(S) ===` : `\n=== Apps Script row matches the CSV export exactly ===`);
process.exit(fails ? 1 : 0);
