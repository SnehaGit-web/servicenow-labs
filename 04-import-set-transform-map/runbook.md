# Runbook: Load users from CSV with an Import Set and Transform Map

**Instance:** Personal Developer Instance (Global scope)  
**Update set:** Lab01 - User Import Transform Map  
**Last updated:** 2026-12-16  
**Owner:** Sneha Ann George

## 1. Purpose
Load a CSV of users into `sys_user` using an Import Set table and a Transform Map. The map validates and cleans rows, skips invalid ones with a logged reason, and uses coalesce on `user_name` so re-running the same file does not create duplicates.

## 2. Prerequisites
- Role: admin
- File: `lab01_users.csv` (50 rows, fake data, all user IDs start with `lab.`)
- Current update set set to `Lab01 - User Import Transform Map` before creating anything
- Scope: Global (the change targets the global `sys_user` table, so no custom scope was needed)

## 3. Procedure
1. System Import Sets > Load Data. Create table `Lab01 Users` (`u_lab01_users`), source = file, upload the CSV, header row 1.
2. Create the Table Transform Map `Lab01 Users to sys_user`: source `u_lab01_users`, target `User [sys_user]`.
3. Auto Map Matching Fields. Confirm 6 field maps (first_name, last_name, city, email, title, user_name). Set **Coalesce = true** on `u_user_name` > `user_name`.
4. Add a Transform Script, When = `onBefore`, Active, using `lab01_transform_onBefore.js`. It:
   - skips rows with a blank last name
   - skips rows with an invalid email
   - trims and normalises user name, email, first name and title on the **source** values
5. Run the transform from Load Data on the import set.
6. Mark the update set Complete and export to XML.

## 4. Verification
| Check | Where | Expected | Actual |
|---|---|---|---|
| First run | Transform History | 50 total, 42 inserts, 3 updates, 5 ignored, 0 errors | 50 / 42 / 3 / 5 / 0 |
| Skipped rows logged | System Logs, search `Lab01` | 5 warnings | 5 (2 blank last name, 3 invalid email) |
| Cleaning applied | User `lab.yito` | Name "Yuki Ito", email lowercase | Matches |
| User count | sys_user, user_name starts with `lab.` | 42 | 42 |
| Re-run | Transform History | 0 inserts | 50 total, **0 inserts**, 6 updates, 44 ignored, 0 errors |
| Count after re-run | sys_user | 42 | 42 |

Note: on a re-run, matching rows with no changes show as **Ignored**, not Updated.

## 5. Rollback
- Delete `sys_user` records where `user_name` starts with `lab.`.
- Back out or delete the update set if the map is no longer needed.
- Import set rows can be left or deleted; they are staging data only.

## 6. Troubleshooting
| Symptom | Likely cause | Fix |
|---|---|---|
| All rows skipped | Script uses wrong column names (e.g. `u_email`) | Check the **Column name** list on the import table (System Definition > Tables), not the list headers, which show labels |
| Cleaning (trim, lowercase) not applied | Cleaning was written to `target` in onBefore; field maps run afterwards and overwrite it | Clean the `source` values in onBefore instead |
| Re-run shows updates for some users, and final values depend on row order | Duplicate `user_name` rows in the CSV with different values | Remove duplicates from the source, or agree a rule (last row wins) before loading |
| Re-run shows many "Ignored" rows | Expected: coalesce matched and nothing changed | No action |
| Transform Scripts tab empty after pasting script | Form was not submitted | Re-open the New record form, paste, click Submit |
| Target table search returns nothing for "Users" | The `sys_user` label is **User** | Search `User [sys_user]` |
| Update set contains an unused second import table | An accidental extra Load Data created a second table | Delete those entries from the update set (the 10 rows created together), keep the real table |

## 7. Test results
| Date | Scenario | Expected | Actual | Pass/Fail |
|---|---|---|---|---|
| 2026-12-16 | First run | 42 inserts, 3 updates, 5 ignored | 42 / 3 / 5, 0 errors | Pass |
| 2026-12-16 | Validation | 5 skip warnings logged | 5 | Pass |
| 2026-12-16 | Cleaning | `lab.yito` normalised | Yuki Ito, lowercase email | Pass |
| 2026-12-16 | Re-run with coalesce | 0 inserts | 0 inserts, 6 updates, 44 ignored | Pass |
| 2026-12-16 | **No coalesce** | Duplicates or errors | 45 errors, 0 inserts, 5 ignored; `sys_user` count stayed 42 | Behaved as a safety net |

**Cause of the no-coalesce failures:** the import log only said "Error during insert of sys_user (name)" with no reason. A manual test showed the User form rejects an existing User ID (`lab.ashah`) with "Invalid insert", while a unique User ID (`lab.zzcontrol`, then deleted) saved. So the duplicate User ID is what blocks the insert.

**Takeaway:** coalesce is what makes a re-run a clean no-op. Without it, the import fails on every row instead of loading.

## 8. Related
- Update set XML: `update-set/Lab01-user-import-transform-map.xml`
- Script: `lab01_transform_onBefore.js`
- Data: `lab01_users.csv`
- Screenshots: `screenshots/`
