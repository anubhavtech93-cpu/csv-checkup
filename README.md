# CSV Checkup

A private, dependency-free CSV quality audit for students, office administrators, inventory owners, and anyone reviewing data before sharing a report. No backend, no account, and no external requests: your file stays in the browser.

## Run

Download the repository as a ZIP, extract it, and open `index.html` in a current browser. Alternatively, from the project folder run `python -m http.server 8000` and open `http://localhost:8000`.

1. Open a UTF-8 comma-separated CSV or paste its contents. The first record must contain unique, nonblank column names.
2. Select required and numeric fields. Optionally select a unique key (one field or a composite key).
3. Run the checkup. All rows with exceptions are flagged, including every occurrence of a duplicate.
4. Download an exceptions-only CSV with source record numbers, issue descriptions, and original fields. Extra fields in malformed-width records are retained in the export.

Use **Load example** and **Run checkup** for a synthetic inventory sample. Zero is a valid number, not a missing value.

### Rules and limitations

- Supports quoted fields, embedded commas and newlines, escaped double quotes, CRLF/LF/CR and UTF-8 BOM.
- Malformed quotation and empty/duplicate headers stop parsing rather than guessing.
- Required values cannot be blank/whitespace. Numeric columns accept finite signed decimal values, including scientific notation; formatted currency and grouping separators are not automatically interpreted.
- Composite duplicate keys are trimmed and case-sensitive. Incomplete keys are excluded from duplicate comparison (mark those columns required if needed).
- Record numbering counts logical CSV records, including header record 1, not physical file lines.
- Header and cell text are rendered as text, never inserted as HTML. Exported values that might be interpreted as spreadsheet formulas (including minus/plus-prefixed values) are prefixed with an apostrophe; some legitimate numbers may therefore import as text. The source is not edited. Spreadsheet behavior varies; import reports as text when extra assurance is required.
- Browser input limit is 5 MB. Preview shows at most 200 exception records; export includes all. No arbitrary delimiter/dialect guessing or automatic corrections.

### Verify

With Node.js 18 or later:

```sh
node --test test.js
node --check ui.js
```

This project was developed with AI assistance; the parser and validation behaviors are covered by automated tests. The example contains only fictional inventory data.
