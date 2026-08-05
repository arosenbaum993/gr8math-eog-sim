# Verification tools

Re-run these after editing the item bank in `index.html`. They are what caught
the four answer-key errors documented in `../QUALITY-AUDIT.md`.

```bash
node tools/validate.js     # structure, tagging, blueprint, key balance, notation, scoring
node tools/mathcheck.js    # recomputes every item's mathematics and compares to its key
node tools/uitest.js       # full browser run-through (needs: npm install playwright)
node tools/gastest.js      # runs apps-script/Code.gs against a real payload, diffs vs the CSV
python3 tools/build_workbook.py   # rebuilds the class planning workbook (needs: pip install openpyxl)
```

`validate.js`, `mathcheck.js` and `gastest.js` need only Node — no dependencies.
All exit non-zero on failure, so they can be wired into CI.

`gastest.js` stubs the Google services and runs the real `Code.gs` against the
captured payload in `fixtures/`, then compares the row it writes to the CSV the
app exports. If those two ever drift apart, a Sheet export stops pasting into the
planning workbook — this is the check that catches it. Regenerate the fixtures
after changing the item bank or the CSV columns.

If you change the CSV export columns in `index.html`, rebuild the workbook —
`build_workbook.py` defines the Data tab header and every formula reference
against it.
