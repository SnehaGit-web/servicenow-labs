# Lab 06: CMDB Server Import and Data Quality (ServiceNow PDI)

Import 40 server rows into the CMDB (`cmdb_ci_server`) with an Import Set and Transform Map, prove a re-run creates no duplicate CIs, build a service dependency map, then find and fix data-quality problems the way a CMDB admin would.

**Skills shown:** CMDB CIs and relationships, Import Sets, Transform Maps, coalesce on serial number, onBefore validation, CMDB data-quality checks, update sets, runbook documentation.

## Results

| Run | Total | Inserts | Updates | Ignored | Skipped | Errors |
|---|---|---|---|---|---|---|
| First load | 40 | **33** | 3 | 2 | 2 | 0 |
| Re-run (same file) | 40 | **0** | 6 | 32 | 2 | 0 |

- Server count stayed at **33** after the re-run.
- The 2 Ignored rows had invalid IP addresses (`10.200.300.5`, `10.200.7`) and were logged as warnings. The 2 Skipped rows had a blank serial number, which the coalesce setting skips before the script runs, so they produced no warning.
- **Business Service:** `Lab Web Service` depends on `lab-web-01`, `lab-app-01` and `lab-db-01` (relationship type `Depends on::Used by`).

## Data-quality findings (found with list filters)
| Check | Result |
|---|---|
| CIs with blank IP address | 3, reduced to 2 after one fix |
| CIs with blank operating system | 4 |
| Duplicate CIs (same name and IP, different serial) | 2 pairs: `lab-db-02`, `lab-web-03` |
| Active servers after retiring the 2 duplicates | **31** |

The CMDB Health KPIs were disabled on the PDI, so I ran the jobs manually. The dashboard covers all 2.8K CIs on the instance, mostly demo data, so I did not use its scores as lab results. Data quality was verified with list filters instead.

## What I built
- An import table `Lab06 CMDB Servers` loaded from `lab06_cmdb_servers.csv`.
- A transform map to `Server [cmdb_ci_server]` with 6 field maps and **Coalesce on `serial_number`**.
- An `onBefore` script that skips blank serials, rejects invalid IPv4 addresses and cleans `source` values.
- A Business Service with 3 dependency relationships.
- An update set with 18 entries, exported as XML.

## What went wrong, and what I learned
- **Relationship direction:** the Business Service is the **Parent** and depends on the servers (Child). My first plan had it reversed.
- **Skipped vs Ignored:** blank coalesce keys are skipped by the import engine before any script runs, so they are counted as Skipped with no log warning. Rows my script skips appear as Ignored with a warning.
- **Why duplicates got in:** coalescing on serial number treats two rows with different serials as different servers, even with the same name and IP. A transform map does not detect this. A production CMDB would use the Identification and Reconciliation Engine (IRE) for this. This lab used a plain transform map, so it does not exercise IRE.
- **Health dashboard:** the KPIs had never run and the scheduled jobs are inactive by default. Scores cover the whole instance, so they say little about a 33-row import.
- **Update set hygiene:** the set had picked up 3 unrelated entries (an Operating System choice list, a CMDB Health property and the Server form layout) from other pages I opened. I removed them before exporting.
- **Retire rule:** the CSV does not say which duplicate is real, so I kept the lower serial number and retired the higher one. A real environment would check the asset system.

## Files
- `runbook.md`: procedure, verification, rollback, troubleshooting, test results
- `lab06_cmdb_servers.csv`: fake test data
- `lab06_transform_onBefore.js`: transform script
- `update-set/Lab06-cmdb-server-import.xml`: exported update set
- `screenshots/`: evidence

## Screenshots
| File | Shows |
|---|---|
| `01-transform-map.png` | Map, source/target, field maps with coalesce |
| `02-first-run-history.png` | First run counts |
| `05-dependency-view.png` | Lab Web Service and its 3 servers |
| `06-rerun-history.png` | Re-run with 0 inserts |
| `07-blank-ip.png`, `07b-blank-os.png` | Missing IP and OS filters |
| `08-duplicate-names.png` | Duplicate CIs grouped by name |
| `09-cmdb-health.png`, `09a-health-jobs-inactive.png` | Health dashboard and inactive jobs |
| `09-update-set-contents.png` | Update set contents |
| `10-retired-duplicate.png`, `10b-active-count.png`, `11-ip-fixed.png` | Cleanup |
