# Lab 01: Import Set and Transform Map (ServiceNow PDI)

Load a messy 50-row CSV into `sys_user` with an Import Set and Transform Map, skip and log bad rows, and prove that re-running the file creates no duplicates.

**Skills shown:** Import Sets, Transform Maps, coalesce, onBefore scripting, import troubleshooting, update sets, runbook documentation.

## Results

| Run | Total | Inserts | Updates | Ignored | Errors |
|---|---|---|---|---|---|
| First load | 50 | **42** | 3 | 5 | 0 |
| Re-run (coalesce on) | 50 | **0** | 6 | 44 | 0 |
| Re-run (coalesce off) | 50 | 0 | 0 | 5 | **45** |

- The 5 skipped rows are the planted errors: 2 blank last names and 3 emails missing "@". Each was logged with the reason.
- User count stayed at 42 after every run.
- Messy but valid rows (extra spaces, UPPERCASE) were cleaned before loading, e.g. `lab.yito` became **Yuki Ito** with a lowercase email.

## What I built
- An import table `Lab01 Users` loaded from `lab01_users.csv`.
- A transform map to `sys_user` with 6 field maps and **Coalesce on `user_name`**.
- An `onBefore` script that skips invalid rows and normalises values.
- An update set, exported as XML.

## What went wrong, and what I learned
- **Table label:** the target table is labelled `User`, not `Users`, which broke my first search.
- **Column names vs labels:** list headers show labels. The script needs the real `u_` column names.
- **Order of operations:** field maps run after `onBefore` and overwrite anything written to `target`. Cleaning has to be applied to the `source` values.
- **"Ignored" is not a failure:** when coalesce matches a record and nothing changes, the row is counted as Ignored. My predicted counts for the re-run were wrong for this reason.
- **Duplicate keys in the source file:** the last row processed wins, so values for those users flipped on each run.
- **Break-it test:** with coalesce off, all 45 valid rows failed instead of creating duplicates. The log gave only a generic error. A manual test showed a duplicate User ID is rejected while a unique one saves, so the unique User ID is what blocks the insert.
- **Clean update set:** an accidental second import table had been captured. I removed those 10 entries before exporting.

## Files
- `runbook.md`: procedure, verification, rollback, troubleshooting, test results
- `lab01_users.csv`: fake test data
- `lab01_transform_onBefore.js`: transform script
- `update-set/Lab01-user-import-transform-map.xml`: exported update set
- `screenshots/`: evidence

## Screenshots
| File | Shows |
|---|---|
| `01-transform-map.png` | Map, source/target and field maps with coalesce |
| `02-first-run-history.png` | First run counts |
| `02b-cleaned-user.png` | Cleaned user record |
| `02c-validation-log.png` | The 5 skip warnings |
| `03-rerun-history.png` | Re-run with 0 inserts |
| `04-no-coalesce.png` | 45 errors without coalesce |
| `04b-error-rows.png` | Import set row errors |
| `04c-duplicate-user-id.png` | Duplicate User ID rejected |
| `05-update-set-contents.png` | Update set contents |
