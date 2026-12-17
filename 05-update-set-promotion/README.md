# Lab 05: Update Set Promotion (dev to test)

Build a Data Policy and a Record Producer on one ServiceNow instance, promote them to a second instance in an update set, resolve a preview collision, test the result and back the change out.

**Skills shown:** Update Sets (export, import, preview, collision handling, commit, back out), Data Policies, Record Producers, dev-to-test promotion, test planning, runbook documentation.

## What I built
- **Data Policy:** Network incidents need a Description (server-side, applies to import sets and SOAP).
- **Record Producer "Report a Network Issue":** three variables, creates an Incident with category, short description, description, urgency and caller set by script.
- **Update set v1** with 12 records: 3 variables, 6 choices, 1 producer, 1 Data Policy, 1 rule.
- **Update set v2:** a one-line change to the producer's script, used to create a real collision.

## Results

| Step | Result |
|---|---|
| Dev tests (4 cases) | 4 / 4 pass |
| v1 preview on test instance | 12 inserted, 0 collisions |
| v1 tests on test instance | pass |
| v2 preview | **1 collision**: "Found a local update that is newer than this one" |
| Resolution | Accepted the dev version (dev is the source of truth) |
| After commit | New short description appeared: "Network issue reported at: Head Office" |
| Back out of v2 | Producer reverted to its pre-v2 behaviour |

## What went wrong, and what I learned
- **A look-alike record doesn't collide.** My first plan was to create a same-named Data Policy on the test instance. A collision needs the *same record* to be newer locally, so I promoted v1 first, then edited dev, then edited the same record on test.
- **Resolving is per record, not per field.** Accepting the dev version replaced the whole producer, so my local edit to its Short description was lost.
- **Choices need Values.** A select box saved with blank Values produced "Network issue: " with no location.
- **The preview dialog can mislead.** "Succeeded 100%" only means the preview ran. Collisions and problems show on the reloaded record.
- **Back out removes the update set record**, so I captured it before proceeding.
- **Error messages vary.** The Data Policy named the exact mandatory field, while a duplicate User ID in Lab 01 gave only "Invalid insert".

## Files
- `runbook.md`: procedure, verification, rollback, troubleshooting, test results
- `lab02_test_plan.md`: 10 test cases
- `record_producer_script.js`, `record_producer_script_v2.js`
- `update-set/`: both exported update sets
- `screenshots/`: evidence

## Screenshots
| File | Shows |
|---|---|
| `01-data-policy.png` | Data Policy and its rule |
| `02-record-producer.png` | Producer with script and variables |
| `03a-blocked-incident.png` | Data Policy rejecting a blank Description |
| `03b-other-category-saves.png` | Software incident saving normally |
| `03c-producer-incident.png` | Incident created by the producer |
| `03d-mandatory-variable.png` | Mandatory variable blocking submit |
| `04-update-set-contents.png` | The 12 records in v1 |
| `05-preview-v1.png` | v1 previewed with 0 collisions |
| `06-commit-v1.png` | v1 committed |
| `07a-b-blocked.png`, `07b-b-producer-incident.png` | v1 tests on the test instance |
| `08-preview-collision.png` | The collision in the v2 preview |
| `09-compare.png` | Local vs remote comparison |
| `10-resolution.png` | Problem resolved |
| `11-after-v2.png` | Incident showing the v2 short description |
| `12-before-back-out.png`, `12-back-out.png` | The back out |
| `13-after-back-out.png` | Behaviour after back out |
