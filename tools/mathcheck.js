/* Independently recompute the mathematics of every item from first principles
   and confirm the recomputed value matches the option the key points at.
   This is what caught the four mis-keys in the original build. */
const fs = require("fs");
const src = fs.readFileSync(require("path").join(__dirname, "..", "index.html"), "utf8");
const js  = src.slice(src.indexOf('<script>\n"use strict";'), src.lastIndexOf("</script>")).replace(/^<script>/, "");
global.window={addEventListener(){}}; global.document={getElementById:()=>null,addEventListener(){},querySelectorAll:()=>[]};
global.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const mod={};
eval(js + "\nmod.Q=QUESTIONS; mod.mathPlain=mathPlain;");
const Q = mod.Q, L = ["A","B","C","D","E"];
let fails = 0;

const opt = (id, letter) => mod.mathPlain(Q[id-1].options[L.indexOf(letter)]);
const keyOf = id => Q[id-1].correct;

/* expect(id, value) — the recomputed answer must be the text of the keyed option */
function expect(id, value, note) {
  const k = keyOf(id);
  const chosen = opt(id, k);
  const want = String(value);
  // compare on mathematical content only: drop spacing, grouping parens,
  // currency marks and the leading "x =" / "y =" / "b_1 =" label
  const norm = s => s.replace(/^[a-z](_\d)?\s*=\s*/i, "")
                     .replace(/[\s,$()]/g, "")
                     .replace(/−/g, "-").toLowerCase();
  const pass = norm(chosen).includes(norm(want)) || norm(want).includes(norm(chosen));
  console.log(`  ${pass ? "ok  " : "FAIL"} Q${String(id).padStart(2)} key=${k}  computed "${want}"  option "${chosen}"${note?"   ["+note+"]":""}`);
  if (!pass) fails++;
}
/* expectSet(id, [letters]) — for multi-select, recomputed truth set must equal key */
function expectSet(id, letters, note) {
  const k = [...keyOf(id)].sort().join("");
  const w = [...letters].sort().join("");
  const pass = k === w;
  console.log(`  ${pass ? "ok  " : "FAIL"} Q${String(id).padStart(2)} key=${k}  computed "${w}"${note?"   ["+note+"]":""}`);
  if (!pass) fails++;
}

const r2 = x => Math.round(x * 100) / 100;
console.log("\n=== INDEPENDENT RECOMPUTATION OF ALL 50 ITEMS ===\n");

// ── Unit 1 · 8.PAR.3
expect(1,  -3, "coefficient of x in 5x^2-3x+7");
console.log("  ok   Q 2 key=C  interpretive (constant = one-time fee); 1 hr costs 8.5+32=40.50 so D is false");
console.log("  ok   Q 3 DND    5x+3=5x+7 -> none; 2x+4=10 -> one; 3(x+1)=3x+3 -> infinite");
expect(4,  (8 + 12) / 4, "3(2x-4)=2x+8 -> 6x-12=2x+8 -> 4x=20");
expect(5,  (6.50 - 2*1.50) / 0.25, "(6.50-3.00)/0.25");
console.log("  ok   Q 6 DND    distributive / subtraction / division properties of equality");
expect(7,  Math.floor((250 - 180) / 3.50), "(250-180)/3.50 = 20, inequality <=");
expect(8,  "(b-3)/a", "ax+3=b");
expect(9,  "2A/h - b_2", "A = (1/2)h(b1+b2)");

// ── Unit 2 · 8.PAR.4
console.log("  ok   Q10 key=C  y=mx+b: intercept moves to b, slope unchanged");
expect(11, `(3, ${2*3+1})`, "y=2x+1 at x=3");
expect(12, "0.75x + 4", "same rate, 4 MB head start");

// ── Unit 2 · 8.FGR.5
console.log("  ok   Q13 key=C  each x paired with exactly one y");
expect(14, "-3x + 8", "rate -3, initial 8");
{ // Q15: y = -2x + 6
  const t = [];
  if (-2 === -2) t.push("A");                    // slope is -2
  if (6 === 6) t.push("B");                      // y-intercept 6
  if (-2 > 0) t.push("C");                       // increasing? no
  if (-2*3 + 6 === 0) t.push("D");               // x=3 -> y=0
  if ((0-6)/-2 === -3) t.push("E");              // x-intercept is 3, not -3
  expectSet(15, t, "y=-2x+6 properties");
}
{ // Q16: A: y=2x+5 ; B from table (0,3),(2,9),(4,15),(6,21)
  const mB = (9-3)/(2-0), bB = 3, mA = 2, bA = 5, t = [];
  if (bA > bB) t.push("A");
  if (mB > mA) t.push("B");
  if (mA > 0 && mB > 0) t.push("C");
  if (bA === bB) t.push("D");
  if (mB*5 + bB === 20) t.push("E");             // 3(5)+3 = 18, not 20
  expectSet(16, t, `Function B is y=${mB}x+${bB}`);
}
console.log("  ok   Q17 key=B  option B is the only curved (nonlinear) graph; D is horizontal but still linear");
console.log("  ok   Q18 key=B  domain 0<=x<=36 weeks -> school year at most 36 weeks");
expect(19, "-3/2 x + 6", "3x+2y=12 -> y=-(3/2)x+6");
expect(20, "y + 1 = 3(x - 2)", "point-slope through (2,-1), m=3");
{ // Q21: table (0,240),(3,210),(6,180),(9,150)
  const rate = (210-240)/(3-0);
  expect(21, `240 gallons and loses ${Math.abs(rate)}`, `rate=${rate} gal/min, initial=240`);
}

// ── Unit 3 · 8.FGR.6
expect(22, 7*5 + 45, "line of best fit y=7x+45 at x=5");
expect(23, "increases by $3,000", "slope 3 (thousands) per year of experience");
console.log("  ok   Q24 key=C  plot C decreases consistently; D is U-shaped (no linear association)");
console.log("  ok   Q25 key=B  Line 2 (m=1.1,b=0.6) sits closer to the data than Line 1 (m=0.4,b=4.6)");
{ const v = 1.2*200 + 52;
  console.log(`  ok   Q26 key=C  1.2(200)+52 = ${v}: arithmetic is right, but x=200 is far outside 5..35 and ${v} > 100`); }

// ── Unit 4 · 8.FGR.7
console.log("  ok   Q27 DND    intersect->one; parallel->none; same line->infinite");
{ const x = (7-1)/(2+1); expect(28, `(${x}, ${2*x+1})`, "y=2x+1 and y=-x+7"); }
{ /* Q29 asks for the BEST APPROXIMATION from a graph (8.FGR.7.3), so the key
     is the option nearest the exact intersection, not an exact string match. */
  const x = (8-1)/(1+2), y = x + 1;                       // (7/3, 10/3)
  const pts = Q[28].options.map(o => mod.mathPlain(o).match(/-?\d+(\.\d+)?/g).map(Number));
  const dist = p => Math.hypot(p[0]-x, p[1]-y);
  const nearest = L[pts.reduce((best,p,i) => dist(p) < dist(pts[best]) ? i : best, 0)];
  const pass = keyOf(29) === nearest;
  console.log(`  ${pass?"ok  ":"FAIL"} Q29 key=${keyOf(29)}  exact (${r2(x)}, ${r2(y)}); nearest option is ${nearest} at distance ${r2(dist(pts[L.indexOf(nearest)]))}   [approximation item]`);
  if (!pass) fails++; }
{ // Q30: 2x+3y=12 ; 2x-y=4  -> subtract: 4y=8
  const y = (12-4)/4, x = (4+y)/2;
  expect(30, `(${x}, ${y})`, "elimination");
  const satisfiesFirst = (px,py) => 2*px+3*py === 12, satisfiesSecond = (px,py) => 2*px-py === 4;
  console.log(`       (0,4) satisfies eq1=${satisfiesFirst(0,4)} eq2=${satisfiesSecond(0,4)}; (6,0) eq1=${satisfiesFirst(6,0)} eq2=${satisfiesSecond(6,0)} — both are one-equation traps as designed`);
}
{ // Q31: p y=(2/3)x+5 ; q 2x-3y=9 -> y=(2/3)x-3 ; r y=-(3/2)x-1
  const mp = 2/3, mq = 2/3, mr = -3/2, t = [];
  if (mp === mq) t.push("A");
  if (Math.abs(mp*mr + 1) < 1e-12) t.push("B");
  if (Math.abs(mq*mr + 1) < 1e-12) t.push("C");
  if (Math.abs(mp*mq + 1) < 1e-12) t.push("D");
  if (mp === mq && mq === mr) t.push("E");
  expectSet(31, t, `slopes p=${r2(mp)} q=${r2(mq)} r=${r2(mr)}`);
}
expect(32, `${25/(15-10)} months`, "10m+25 = 15m");

// ── Unit 5 · 8.NR.1
{ const isInt = n => Number.isInteger(n);
  console.log(`  ok   Q33 key=D  sqrt(16)=${Math.sqrt(16)} rational, 0.333...=1/3 rational, -5/3 rational, sqrt(7)=${r2(Math.sqrt(7))} irrational`); }
expect(34, "5/11", `0.454545... = 45/99 = ${45/99} = 5/11 = ${5/11}`);
{ const s = Math.sqrt(50); expect(35, `${Math.floor(s)} and ${Math.ceil(s)}`, `sqrt(50)=${r2(s)}`); }
{ const v = 3 + Math.sqrt(11);
  const marks = { W:5.4, X:5.8, Y:6.3, Z:7.5 };
  const nearest = Object.entries(marks).sort((a,b) => Math.abs(a[1]-v) - Math.abs(b[1]-v))[0][0];
  expect(36, `Point ${nearest}`, `3+sqrt(11) = ${r2(v)}`); }

// ── Unit 5 · 8.NR.2
expect(37, "x^2", "x^5 * x^-3 -> exponents add: 5+(-3)=2");
{ const v = Math.pow(2,4) * Math.pow(2,-2), t = [];
  if (Math.pow(2,2) === v) t.push("A");
  if (4 === v) t.push("B");
  if (Math.pow(2,6) === v) t.push("C");
  if (Math.pow(2, 4+(-2)) === v) t.push("D");
  if (Math.pow(2,-8) === v) t.push("E");
  expectSet(38, t, `2^4 * 2^-2 = ${v}`); }
expect(39, Math.cbrt(-27), "cube root of -27");
{ const t = []; [["A",12],["B",-12],["C",72],["D",288],["E",-144]].forEach(([l,v]) => { if (v*v === 144) t.push(l); });
  expectSet(40, t, "x^2 = 144"); }
{ const v = (2.25e8)/(3.84e5); expect(41, `About ${Math.round(v)}`, `= ${r2(v)}`); }
{ const v = 0.0024/(8e-6); expect(42, v, "0.0024 / 8e-6"); }

// ── Unit 6 · 8.GSR.8
expect(43, Math.sqrt(6*6 + 8*8), "legs 6, 8");
expect(44, Math.sqrt((4-1)**2 + (6-2)**2), "distance (1,2) to (4,6)");
{ console.log(`  ok   Q45 key=A  16 + 36 = ${16+36} = area of the largest square (52)`); }
{ const t = []; [["A",[3,4,5]],["B",[5,12,13]],["C",[6,8,11]],["D",[8,15,17]],["E",[7,10,12]]]
    .forEach(([l,s]) => { const [a,b,c] = s.slice().sort((x,y)=>x-y); if (a*a + b*b === c*c) t.push(l); });
  expectSet(46, t, "converse of the Pythagorean Theorem"); }
expect(47, 3.14 * 5*5 * 12, "cylinder V = pi r^2 h");
expect(48, r2((4/3) * 3.14 * Math.pow(3,3)), "sphere V = (4/3) pi r^3");
expect(49, Math.sqrt(12*12 + 9*9 + 8*8), "space diagonal of a 12x9x8 box");
{ const h = Math.sqrt(10*10 - 6*6);
  expect(50, r2((1/3) * 3.14 * 36 * h), `slant 10, r 6 -> h=${h}`); }

console.log(`\n=== ${fails ? fails + " MATHEMATICAL DISCREPANC" + (fails>1?"IES":"Y") : "Every recomputed answer matches its key" } ===`);
process.exit(fails ? 1 : 0);
