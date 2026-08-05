/**
 * Grade 8 Mathematics — EOG Practice Simulation
 * Google Apps Script Web App: receives a submission and writes one row per student.
 *
 * The row it writes matches, column for column, the CSV the simulation exports and
 * the Data tab of Grade8-EOG-Class-Planning-Workbook.xlsx. Export this sheet to CSV
 * and it pastes straight into the workbook.
 *
 * ─── SETUP ────────────────────────────────────────────────────────────────────
 *  1. Open the Google Sheet that should collect results.
 *  2. Extensions → Apps Script. Delete anything already there and paste this file.
 *  3. If you want to require a shared secret, set SHARED_SECRET below and set the
 *     matching SUBMIT_SECRET in index.html. Leave both empty to accept any post.
 *  4. Deploy → New deployment → type "Web app".
 *       Execute as:        Me
 *       Who has access:    Anyone
 *     "Anyone" is required — students are not signed into your Google Workspace
 *     when they submit.
 *  5. Copy the /exec URL and paste it into SCRIPT_URL in index.html (line ~1986).
 *  6. Visit the /exec URL in a browser. A healthy deployment returns
 *     {"ok":true,"service":"gr8-eog-sim", ...}.
 *
 * ─── REDEPLOYING AFTER AN EDIT ────────────────────────────────────────────────
 *  Apps Script serves the version you deployed, not the code you just saved.
 *  After editing, use Deploy → Manage deployments → edit → Version: New version.
 *  Creating a brand-new deployment instead will hand you a different /exec URL.
 */

/* ══════════════════════════════════════════════════════════════════════════════
   CONFIGURATION
   ══════════════════════════════════════════════════════════════════════════════ */

/** Tab that collects one row per submission. Created automatically. */
var SHEET_NAME = 'Results';

/** Tab that archives the raw JSON of every submission. Set to '' to disable.
 *  Cheap insurance: if a column mapping is ever wrong, the original data is
 *  still here and rows can be rebuilt without re-testing students. */
var RAW_SHEET_NAME = 'Raw submissions';

/** Optional shared secret. Leave '' to accept any submission.
 *  If you set it, set the same string as SUBMIT_SECRET in index.html.
 *  This is a spam guard, not real security — the value ships in the page source
 *  and anyone who views source can read it. It stops casual junk, nothing more. */
var SHARED_SECRET = '';

/* ══════════════════════════════════════════════════════════════════════════════
   COLUMN ORDER

   Pinned deliberately. The payload's `standards` object arrives in ITEM order
   (8.PAR.3 first, because item 1 is a PAR.3 item), but the workbook's columns are
   in STANDARD-DECLARATION order (8.NR.1 first). Deriving the order from the
   payload would silently scramble the eight standard columns and every formula
   in the workbook that reads them.
   ══════════════════════════════════════════════════════════════════════════════ */

var DOMAIN_ORDER   = ['FGR', 'PAR', 'NR', 'GSR'];
var STANDARD_ORDER = ['8.NR.1', '8.NR.2', '8.PAR.3', '8.PAR.4',
                      '8.FGR.5', '8.FGR.6', '8.FGR.7', '8.GSR.8'];
var DOK_ORDER      = [1, 2, 3];


/* ══════════════════════════════════════════════════════════════════════════════
   ENTRY POINTS
   ══════════════════════════════════════════════════════════════════════════════ */

/** Health check. Visit the /exec URL in a browser to confirm the deployment. */
function doGet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  return json({
    ok: true,
    service: 'gr8-eog-sim',
    sheet: SHEET_NAME,
    rowsCollected: sheet ? Math.max(0, sheet.getLastRow() - 1) : 0,
    secretRequired: SHARED_SECRET !== '',
    time: new Date().toISOString()
  });
}

/**
 * Receives a submission.
 *
 * The simulation posts with mode:"no-cors" and Content-Type text/plain, so the
 * browser cannot read this response and the student is never told delivery
 * succeeded. Everything returned here is for your own manual testing.
 */
function doPost(e) {
  // One class submits inside about a minute. Without a lock, concurrent
  // appendRow calls can land on the same row and silently overwrite each other.
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
  } catch (err) {
    return json({ ok: false, error: 'Busy — could not acquire lock' });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return json({ ok: false, error: 'No POST body' });
    }

    var payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (err) {
      return json({ ok: false, error: 'Body was not valid JSON' });
    }

    if (SHARED_SECRET && payload.secret !== SHARED_SECRET) {
      return json({ ok: false, error: 'Rejected' });
    }

    archiveRaw_(e.postData.contents);

    var record = buildRecord_(payload);          // { columnName: value }
    var row    = appendByHeader_(record);

    return json({ ok: true, row: row, student: payload.studentName });

  } catch (err) {
    // Never lose a submission to a bug in the mapping — the raw JSON is already
    // archived above, so a row can be rebuilt by hand.
    logError_(err);
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}


/* ══════════════════════════════════════════════════════════════════════════════
   PAYLOAD → ROW
   ══════════════════════════════════════════════════════════════════════════════ */

/** Percent correct for a {correct,total} rollup, matching the app's pctOf(). */
function pct_(bucket) {
  if (!bucket || !bucket.total) return '';
  return Math.round((bucket.correct / bucket.total) * 100);
}

/** Builds an ordered { columnName: value } map for one submission. */
function buildRecord_(p) {
  var rec = {};
  var answers = p.answers || [];

  rec['Timestamp']        = new Date().toISOString();
  rec['Student']          = p.studentName || '';
  rec['Period']           = p.period || '';
  rec['Mode']             = p.mode || '';
  rec['MinutesUsed']      = num_(p.timeMinutes);
  rec['RawScore']         = num_(p.numCorrect);
  rec['TotalItems']       = num_(p.totalQuestions);
  rec['Percent']          = num_(p.totalScore);
  rec['ProvisionalLevel'] = p.achievementLevel || '';
  rec['Blank']            = (p.unanswered || []).length;

  DOMAIN_ORDER.forEach(function (d) {
    rec[d + '_pct'] = pct_((p.domains || {})[d]);
  });

  STANDARD_ORDER.forEach(function (s) {
    rec[s + '_pct'] = pct_((p.standards || {})[s]);
  });
  STANDARD_ORDER.forEach(function (s) {
    var b = (p.standards || {})[s];
    rec[s + '_raw'] = b ? (b.correct + '/' + b.total) : '';
  });

  DOK_ORDER.forEach(function (k) {
    rec['DOK' + k + '_pct'] = pct_((p.doks || {})[k]);
  });

  rec['VocabFlagCount'] = (p.vocabFlags || []).length;
  rec['VocabTerms']     = Object.keys(p.vocabTerms || {}).join('; ');

  // One column per item, labelled Q<n>_<learning objective>, in item order.
  // Blank (not zero) when the student never answered — a skipped item and a
  // wrong item are different facts, and averaging them together would be wrong.
  answers.forEach(function (a) {
    rec['Q' + a.n + '_' + a.obj] = a.answered ? (a.isCorrect ? 1 : 0) : '';
  });

  return rec;
}

function num_(v) {
  return (v === null || v === undefined || v === '') ? '' : Number(v);
}


/* ══════════════════════════════════════════════════════════════════════════════
   SHEET WRITING

   Values are matched to the header row BY NAME rather than by position. If the
   item bank changes and a new Q column appears, it is appended to the right and
   the header extended; existing rows stay aligned and nothing is overwritten.
   ══════════════════════════════════════════════════════════════════════════════ */

function appendByHeader_(record) {
  var sheet = getOrCreateSheet_(SHEET_NAME);
  var names = Object.keys(record);

  var lastCol = sheet.getLastColumn();
  var header  = (sheet.getLastRow() === 0 || lastCol === 0)
    ? []
    : sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String);

  if (header.length === 0) {
    header = names.slice();
    sheet.getRange(1, 1, 1, header.length).setValues([header]);
    formatHeader_(sheet, header.length);
  } else {
    // Extend the header with any column this submission has that the sheet lacks.
    var known = {};
    header.forEach(function (h) { known[h] = true; });
    var added = names.filter(function (n) { return !known[n]; });
    if (added.length) {
      sheet.getRange(1, header.length + 1, 1, added.length).setValues([added]);
      header = header.concat(added);
      formatHeader_(sheet, header.length);
    }
  }

  var row = header.map(function (name) {
    return Object.prototype.hasOwnProperty.call(record, name) ? record[name] : '';
  });

  var target = sheet.getLastRow() + 1;
  sheet.getRange(target, 1, 1, row.length).setValues([row]);
  return target;
}

function getOrCreateSheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

function formatHeader_(sheet, width) {
  var range = sheet.getRange(1, 1, 1, width);
  range.setFontWeight('bold')
       .setBackground('#1a3a5c')
       .setFontColor('#ffffff')
       .setVerticalAlignment('middle');
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(2);
}

function archiveRaw_(body) {
  if (!RAW_SHEET_NAME) return;
  try {
    var sheet = getOrCreateSheet_(RAW_SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, 2).setValues([['Received', 'Raw JSON']]);
      formatHeader_(sheet, 2);
      sheet.setColumnWidth(2, 600);
    }
    // A cell holds 50,000 characters; a full payload is well under that, but
    // truncate rather than throw if the bank ever grows a great deal.
    sheet.appendRow([new Date().toISOString(), String(body).substring(0, 49000)]);
  } catch (err) {
    logError_(err);   // archiving must never block the real write
  }
}

function logError_(err) {
  try {
    console.error(err && err.stack ? err.stack : String(err));
  } catch (ignored) { /* console is unavailable in some runtimes */ }
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


/* ══════════════════════════════════════════════════════════════════════════════
   MANUAL TEST

   Run this from the Apps Script editor (select testSubmission, click Run) to
   confirm a row lands correctly before students use the deployment. Delete the
   test row from the Results tab afterwards.
   ══════════════════════════════════════════════════════════════════════════════ */

function testSubmission() {
  var fake = {
    studentName: 'ZZ Test Student',
    period: '1',
    mode: 'timed',
    totalScore: 62,
    numCorrect: 31,
    totalQuestions: 50,
    achievementLevel: 'Developing Learner',
    achievementLevelIsProvisional: true,
    timeMinutes: 58,
    unanswered: [7],
    vocabFlags: [12, 41],
    vocabTerms: { 'scientific notation': 1, 'slant height': 1 },
    domains:   { FGR: { correct: 12, total: 20 }, PAR: { correct: 8, total: 12 },
                 NR:  { correct: 6,  total: 10 }, GSR: { correct: 5, total: 8 } },
    standards: { '8.NR.1': { correct: 2, total: 4 }, '8.NR.2': { correct: 4, total: 6 },
                 '8.PAR.3': { correct: 6, total: 9 }, '8.PAR.4': { correct: 2, total: 3 },
                 '8.FGR.5': { correct: 6, total: 9 }, '8.FGR.6': { correct: 3, total: 5 },
                 '8.FGR.7': { correct: 3, total: 6 }, '8.GSR.8': { correct: 5, total: 8 } },
    doks: { 1: { correct: 7, total: 8 }, 2: { correct: 17, total: 28 }, 3: { correct: 7, total: 14 } },
    answers: [
      { n: 1, obj: '8.PAR.3.1', answered: true,  isCorrect: true  },
      { n: 2, obj: '8.PAR.3.1', answered: true,  isCorrect: false },
      { n: 7, obj: '8.PAR.3.3', answered: false, isCorrect: false }
    ]
  };
  if (SHARED_SECRET) fake.secret = SHARED_SECRET;

  var result = doPost({ postData: { contents: JSON.stringify(fake) } });
  Logger.log(result.getContent());
}
