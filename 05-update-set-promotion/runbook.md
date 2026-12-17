# Runbook: Build, promote and back out a change with Update Sets

**Instances:** PDI-A (dev) and PDI-B (test), both personal developer instances, Global scope  
**Update sets:** `Lab02 - Request Intake Config` (v1) and `Lab02 - Request Intake Config v2`  
**Last updated:** 2026-12-16  
**Owner:** Sneha Ann George

## 1. Purpose
Build a small intake configuration (a Data Policy and a Record Producer) on a dev instance, promote it to a test instance in an update set, resolve a preview collision, verify the result and back the change out.

## 2. Prerequisites
- Admin on both instances
- A new update set made **current** before building anything
- Scope: Global (Incident and the catalog are global)
- PDI-B awake before importing

## 3. Procedure

### Build on PDI-A
1. Create update set `Lab02 - Request Intake Config` and make it current.
2. **Data Policy** on Incident: condition *Category is Network*, rule *Description = mandatory*, applied to import sets and SOAP, "Use as UI policy on client" unticked.
3. **Record Producer** "Report a Network Issue" on Incident with variables `location` (select box), `issue_details` (multi-line, mandatory) and `urgency` (select box). Each choice needs a **Value**, not only a Text.
4. Producer script (variable names must match exactly):
   - `current.category = 'network'`
   - `current.short_description = 'Network issue: ' + producer.location`
   - `current.description = producer.issue_details`
   - `current.urgency = producer.urgency`
   - `current.caller_id = gs.getUserID()`
5. Test on PDI-A, then mark the update set Complete and export to XML.

### Promote v1 to PDI-B
6. Retrieved Update Sets > Import Update Set from XML > upload v1.
7. Preview Update Set. Close the dialog and reload the record. Check **State = Previewed** and the **Collisions** count and the Preview Problems tab.
8. Commit Update Set, then test.

### Collision (v2)
9. On PDI-A: new update set v2. Change the producer script's short description to `'Network issue reported at: ' + producer.location`. Complete and export.
10. On PDI-B, **after** step 9: make a different edit to the same producer (Short description text).
11. Import v2 and Preview. Resolve the problem with **Accept remote update** (dev is the source of truth), Run Preview Again until 0 remain, then Commit.

### Back out
12. Open the committed v2 update set > Back Out > Proceed. Screenshot the update set **before** proceeding, because the back out also removes the update set record.

## 4. Verification
| Check | Expected | Actual |
|---|---|---|
| v1 customer updates on PDI-A | 12 | 12 (3 variables, 6 choices, 1 producer, 1 Data Policy, 1 rule) |
| v1 preview on PDI-B | 0 problems | Inserted 12, Updated 0, Deleted 0, **Collisions 0** |
| v2 preview on PDI-B | collision on the producer | **Collisions 1**: "Found a local update that is newer than this one" |
| After Accept and commit | producer uses new script, local edit gone | Yes; incident short description "Network issue reported at: Head Office" |
| After back out | producer back to its pre-v2 state | Verified: short description "Network issue: Head Office" |

## 5. Rollback
- Back Out the committed update set on the instance where it was committed.
- Re-import the update set XML to apply it again; the file is kept in `update-set/`.
- Back out cannot itself be undone, and it removes the update set record.

## 6. Troubleshooting
| Symptom | Likely cause | Fix |
|---|---|---|
| Producer's incident short description is "Network issue: " with no location | Select-box choices were saved without a **Value** | Fill in Value for each choice; the script reads the value |
| A row stays in edit mode in a list (green bar, X and disk icons) | Inline edit not saved | Click the save icon on the row |
| Preview dialog says "Succeeded 100%" | It means the preview process finished, not that there are no problems | Reload the record and read State, Collisions and the Preview Problems tab |
| No collision after creating the same-named record by hand on the test instance | A collision needs the **same record** (same sys_id) to be newer locally; a look-alike is a different record | Promote v1 first, then make a local edit to that record after the dev edit |
| Accepting the remote update removed my local edit | Update sets replace the whole record, not individual fields | Compare first; if the local edit matters, skip and merge by hand |
| Data Policy error vs generic "Invalid insert" | Data Policy gives the exact reason, e.g. "mandatory: Description"; a duplicate User ID only gave "Invalid insert" | Test with a control record to confirm the cause |

## 7. Test results
| # | Instance | Scenario | Expected | Actual | Result |
|---|---|---|---|---|---|
| 1 | A | Network incident, blank Description | Rejected | "Data Policy Exception: ... mandatory: Description" | Pass |
| 2 | A | Software incident, blank Description | Saves | Saved | Pass |
| 3 | A | Producer creates incident | Category Network, short description "Network issue: Head Office" | As expected, Urgency 2 | Pass |
| 4 | A | Producer, blank Issue details | Blocked | "Mandatory fields not filled in: Issue details" | Pass |
| 5 | B | v1 preview | 0 problems | 12 inserted, 0 collisions | Pass |
| 6 | B | Data Policy after v1 commit | Rejected | Rejected | Pass |
| 7 | B | Producer after v1 commit | Incident created | Created | Pass |
| 8 | B | v2 collision | At least 1 problem | 1 collision on the Record Producer | Pass |
| 9 | B | After Accept and commit | New short description | "Network issue reported at: Head Office" | Pass |
| 10 | B | Back out v2 | Pre-v2 behaviour | Reverted | Pass |

## 8. Related
- `update-set/Lab02-request-intake-config.xml` and `Lab02-request-intake-config-v2.xml`
- `record_producer_script.js` (v1) and `record_producer_script_v2.js`
- `lab02_test_plan.md`
- `screenshots/`
