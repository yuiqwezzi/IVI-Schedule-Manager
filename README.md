# IVI Schedule Manager

Browser-based DOCX to XLSX converter. The site parses the Word document locally and downloads a workbook for the IVI Smart Campus Android app.

## Workflow

1. Select the source `.docx` file.
2. Review the detected shifts, lesson counts, online counts, groups and parser warnings.
3. Download the `.xlsx` file and import it in the Android admin panel.

The workbook has exactly these columns, in this order:

`date, week, shift, day, pair, time, room, subject, group, online`

`online` is a boolean value. Each lesson is one row with its subject and group together. Empty yellow DOCX cells do not become lesson rows. Teacher records and a separate teacher column are not produced.

No DOCX or XLSX files are uploaded to Firebase or another server by the site.
