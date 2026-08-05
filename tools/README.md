# Verification tools

Re-run these after editing the item bank in `index.html`. They are what caught
the four answer-key errors documented in `../QUALITY-AUDIT.md`.

```bash
node tools/validate.js     # structure, tagging, blueprint, key balance, notation, scoring
node tools/mathcheck.js    # recomputes every item's mathematics and compares to its key
node tools/uitest.js       # full browser run-through (needs: npm install playwright)
python3 tools/build_workbook.py   # rebuilds the class planning workbook (needs: pip install openpyxl)
```

`validate.js` and `mathcheck.js` need only Node — no dependencies. Both exit
non-zero on failure, so they can be wired into CI.

If you change the CSV export columns in `index.html`, rebuild the workbook —
`build_workbook.py` defines the Data tab header and every formula reference
against it.
