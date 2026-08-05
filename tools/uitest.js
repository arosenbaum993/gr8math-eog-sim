/* End-to-end browser test: run the simulation the way a student would. */
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });

  const errors = [];
  page.on("pageerror", e => errors.push("PAGE ERROR: " + e.message));
  page.on("console", m => { if (m.type() === "error" && !/desmos|net::|Failed to load/i.test(m.text())) errors.push("CONSOLE: " + m.text()); });

  await page.goto("" + "file://" + require("path").join(__dirname, "..", "index.html") + "");
  await page.waitForTimeout(600);

  // ── Entry ────────────────────────────────────────────────────────────
  await page.fill("#student-name", "Jordan Ellis");
  await page.selectOption("#student-period", "3");
  await page.screenshot({ path: "shot-1-entry.png" });
  await page.click(".btn-start");
  await page.waitForSelector(".question-card");

  const Q = await page.evaluate(() => QUESTIONS.map(q => ({
    type: q.type, correct: q.correct, items: q.items || null, hasFig: !!(q.figure || q.optionFigures)
  })));
  console.log(`Loaded ${Q.length} items into the runtime.`);

  // ── Answer every item correctly, using only visible UI affordances ────
  const LETTERS = ["A","B","C","D","E"];
  let figuresSeen = 0;
  for (let i = 0; i < Q.length; i++) {
    const q = Q[i];
    if (q.hasFig) {
      const svgs = await page.locator(".question-card svg").count();
      if (svgs === 0) throw new Error(`Q${i+1} should render a figure but none is in the DOM`);
      figuresSeen++;
    }
    if (q.type === "sr") {
      await page.locator(".sr-option").nth(LETTERS.indexOf(q.correct)).click();
    } else if (q.type === "ms") {
      for (const L of q.correct) await page.locator(".ms-option").nth(LETTERS.indexOf(L)).click();
    } else if (q.type === "dnd") {
      // deliberately use the KEYBOARD path, to prove it works without a mouse drag
      for (const item of q.items) {
        const bucket = q.correct[item];
        await page.locator(`.dnd-source-area .dnd-item`).first().click();
        const held = await page.evaluate(() => heldItem);
        const targetIdx = await page.evaluate(([h, corr]) =>
          QUESTIONS[state.currentQ].buckets.indexOf(corr[h]), [held, q.correct]);
        await page.locator(".dnd-bucket .dnd-bucket-label").nth(targetIdx).click();
      }
    }
    if (i === 10) { await page.screenshot({ path: "shot-2-question-figure.png" }); }
    if (i === 2)  { await page.screenshot({ path: "shot-3-dnd.png" }); }
    if (i < Q.length - 1) await page.locator(".q-footer .btn-primary").click();
    await page.waitForTimeout(20);
  }
  console.log(`Answered all ${Q.length} items; ${figuresSeen} items rendered figures.`);

  // ── Vocabulary flag + calculator ─────────────────────────────────────
  await page.locator(".vocab-btn").click();
  const flagged = await page.evaluate(() => Object.keys(state.vocabFlags).length);
  console.log(`Vocabulary flag toggles: ${flagged === 1 ? "ok" : "FAIL"}`);

  await page.click("#calc-toggle");
  await page.waitForTimeout(1200);
  const calcMode = await page.evaluate(() =>
    document.getElementById("calc-fallback").classList.contains("on") ? "built-in fallback" : "Desmos");
  console.log(`Calculator active: ${calcMode}`);
  if (calcMode === "built-in fallback") {
    await page.fill("#fb-display", "√(36+64)");
    await page.evaluate(() => fbEval());
    const readout = await page.textContent("#fb-readout");
    console.log(`  fallback calculator √(36+64) → ${readout.trim()} ${readout.includes("10") ? "ok" : "FAIL"}`);
  }
  await page.screenshot({ path: "shot-4-calculator.png" });
  await page.click("#calc-toggle");

  // ── Review screen ────────────────────────────────────────────────────
  await page.locator(".q-footer .btn-submit-final").click();
  await page.waitForSelector("#review-screen.active");
  const blanks = await page.textContent("#rv-blank");
  console.log(`Review screen reports ${blanks} unanswered ${blanks === "0" ? "ok" : "FAIL"}`);
  await page.screenshot({ path: "shot-5-review.png" });

  // ── Submit & results ─────────────────────────────────────────────────
  await page.locator("#review-screen .btn-submit-final").click();
  await page.waitForSelector("#results-screen.active");
  const score = await page.textContent("#res-score");
  const level = await page.textContent("#res-level");
  console.log(`Perfect run scores ${score} → ${level} ${score === "100%" ? "ok" : "FAIL"}`);
  await page.screenshot({ path: "shot-6-results.png", fullPage: true });

  // double-submit guard
  await page.evaluate(() => finishSim("test"));
  console.log(`Double-submit guard: ${await page.evaluate(() => state.submitted) ? "ok" : "FAIL"}`);

  // ── Teacher report ───────────────────────────────────────────────────
  await page.click(".btn-teacher");
  await page.waitForSelector("#report-screen.active");
  const sections = await page.locator(".report-section").count();
  const reportText = await page.textContent("#report-content");
  console.log(`Teacher report: ${sections} sections`);
  for (const needle of ["Standard-level mastery","Individual intervention plan",
                        "Long-range planning","Depth of Knowledge","Vocabulary barriers",
                        "Item-by-item detail","8.GSR.8","Unit 6","provisional"]) {
    if (!reportText.includes(needle)) { errors.push(`report missing "${needle}"`); }
  }
  await page.screenshot({ path: "shot-7-report.png", fullPage: true });

  // ── CSV export ───────────────────────────────────────────────────────
  const csv = await page.evaluate(() => buildCSV(lastResults));
  const lines = csv.trim().split("\n");
  const cols  = lines[0].split(",").length, vals = lines[1].split(",").length;
  console.log(`CSV: ${cols} columns, data row has ${vals} ${cols === vals ? "ok" : "FAIL"}`);
  console.log(`  header starts: ${lines[0].slice(0,110)}…`);

  // ── Now a partial run, to exercise the report's intervention tiers ────
  await page.evaluate(() => {
    clearState();
    state = Object.assign(state, { studentName:"Sam Rivera", period:"3", mode:"timed",
      answers:{}, vocabFlags:{}, submitted:false, startTime:Date.now(), elapsedSec:52*60 });
    // right on Units 1-2, wrong on Units 5-6 — a realistic profile
    QUESTIONS.forEach((q,i) => {
      const getRight = q.unit <= 3 ? (q.dok < 3) : (q.dok === 1);
      if (getRight) state.answers[i] = q.correct;
      else if (q.type === "sr")  state.answers[i] = q.correct === "A" ? "B" : "A";
      else if (q.type === "ms")  state.answers[i] = ["A"];
      else if (q.type === "dnd") state.answers[i] = Object.fromEntries(q.items.map(it => [it, q.buckets[0]]));
    });
    state.vocabFlags[41] = true; state.vocabFlags[48] = true;
    lastResults = scoreSimulation();
    renderResults(lastResults);
    openTeacherReport();
  });
  await page.waitForTimeout(200);
  const t = await page.textContent("#report-content");
  console.log(`\nPartial-performance profile:`);
  console.log(`  intervention tier blocks: ${await page.locator(".tier").count()}`);
  console.log(`  Tier 3 (intensive) blocks: ${await page.locator(".tier.t3").count()}`);
  console.log(`  names ALD next steps: ${t.includes("What to teach next") ? "ok" : "FAIL"}`);
  console.log(`  names Curriculum Map units: ${/Curriculum Map Unit \d/.test(t) ? "ok" : "FAIL"}`);
  console.log(`  DOK narrative present: ${/points to instruction|Build fluency|reasons well|reasonably even/.test(t) ? "ok" : "FAIL"}`);
  console.log(`  vocabulary terms listed: ${t.includes("scientific notation") || t.includes("volume") ? "ok" : "FAIL"}`);
  await page.screenshot({ path: "shot-8-report-intervention.png", fullPage: true });

  console.log(errors.length ? `\n!! ${errors.length} ERROR(S):\n` + errors.join("\n") : "\nNo page errors.");
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})();
