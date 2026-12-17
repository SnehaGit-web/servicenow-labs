# Runbook: Import servers into the CMDB and check data quality

**Instance:** Personal Developer Instance (Global scope)
**Update set:** Lab06 - CMDB Server Import
**Last updated:** 2026-12-17
**Owner:** Sneha Ann George

## 1. Purpose
Load a CSV of servers into `cmdb_ci_server` using an Import Set and Transform Map. The map validates rows, skips bad ones, and coalesces on serial number so re-running the same file creates no duplicate CIs. Afterwards, check data quality and clean up.

## 2. Prerequisites
- Role: admin
- File: `lab06_cmdb_servers.csv` (40 rows, fake data; names start with `lab-`, serials with `LAB-SN-`)
- Current update set set to `Lab06 - CMDB Server Import` before creating anything
- Scope: Global (`cmdb_ci_server` is a global table)

## 3. Procedure
1. Load Data: create table `Lab06 CMDB Servers` (`u_lab06_cmdb_servers`) from the CSV. Run it **once**.
2. Check the **Column name** list: `u_name`, `u_serial_number`, `u_ip_address`, `u_os`, `u_ram`, `u_cpu_count`.
3. Create the Table Transform Map `Lab06 Servers to cmdb_ci_server`: target `Server [cmdb_ci_server]`. Auto map, confirm 6 field maps, set **Coalesce on `serial_number` only**.
4. Add an `onBefore` script that skips blank serials, rejects invalid IPv4 addresses and cleans the **source** values.
5. Transform the import set.
6. Create the Business Service `Lab Web Service` and 3 relationships (Parent = service, Type `Depends on::Used by`, Child = server).
7. Review the update set, remove unrelated entries, mark Complete and export to XML.

## 4. Verification
| Check | Where | Expected | Actual |
|---|---|---|---|
| First run | Transform History | 40 total, 33 inserts, 3 updates, 2 ignored, 2 skipped, 0 errors | 40 / 33 / 3 / 2 / 2 / 0 |
| Invalid IP warnings | System Logs, search `Lab06` | 2 | 2 (`lab-app-11`, `lab-db-07`) |
| Server count | Servers, serial starts with `LAB-SN-` | 33 | 33 |
| Re-run | Transform History | 0 inserts | 40 / **0** / 6 / 32 / 2 / 0 |
| Count after re-run | Servers | 33 | 33 |
| Dependency map | Lab Web Service, dependency view | 3 servers below the service | Matches |
| Blank IP | Filter IP address is empty | 3 | 3 |
| Blank OS | Filter Operating System is empty | 4 | 4 |
| Duplicates | Group by Name | 2 pairs | `lab-db-02`, `lab-web-03` |
| After cleanup | Status is not Retired | 31 | 31 |
| Blank IP after fix | Filter IP address is empty | 2 | 2 |

## 5. Rollback
- Delete CIs where Serial number starts with `LAB-SN-`.
- Delete the `Lab Web Service` record and its 3 relationships.
- Back out or delete the update set if the map is no longer needed.

## 6. Troubleshooting
| Symptom | Likely cause | Fix |
|---|---|---|
| Rows missing with no warning | Blank serial; coalesce skips blank keys before the script runs | Expected. Skipped is not Ignored |
| Re-run shows many Ignored rows | Coalesce matched and nothing changed | No action |
| Dependency view shows the wrong direction | Parent and Child reversed | Service is Parent, servers are Child, type `Depends on::Used by` |
| Duplicate CIs with the same name | Different serial numbers do not coalesce | Decide which is real (asset record), then set the other to Retired |
| Health dashboard says "KPI has not run" | Scheduled jobs are inactive on a PDI | Run each job with Execute Now. Scores are instance-wide |
| Status / IP columns missing on the server form | Default form is slim | Add columns to the list and edit inline |
| Unrelated entries in the update set | Opening admin pages captured changes while the set was current | Delete those rows from the set before export |

## 7. Test results
| Date | Scenario | Expected | Actual | Pass/Fail |
|---|---|---|---|---|
| 2026-12-17 | First run | 33 inserts, 3 updates, 4 not loaded | 33 / 3 / 2 ignored / 2 skipped | Pass |
| 2026-12-17 | Validation | 2 invalid IP warnings | 2 | Pass |
| 2026-12-17 | Re-run with coalesce | 0 inserts | 0 inserts, 6 updates | Pass |
| 2026-12-17 | Dependency map | 3 servers | 3 | Pass |
| 2026-12-17 | Data-quality filters | 3 blank IP, 4 blank OS, 2 duplicate pairs | 3 / 4 / 2 | Pass |
| 2026-12-17 | Cleanup | 31 active, 2 blank IP | 31 / 2 | Pass |

**Limitation:** a plain transform map cannot detect duplicate servers with different serials. A production CMDB would rely on the Identification and Reconciliation Engine. CMDB Health scores were instance-wide, so list filters were used to verify the lab data.

## 8. Related
- Update set XML: `update-set/Lab06-cmdb-server-import.xml`
- Script: `lab06_transform_onBefore.js`
- Data: `lab06_cmdb_servers.csv`
- Screenshots: `screenshots/`
