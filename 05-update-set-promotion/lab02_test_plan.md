# Lab 02 test plan (revised)

Cases 1 to 4 run on PDI-A (dev). Cases 5 to 10 run on PDI-B (test).
Fill in "Actual" and Pass/Fail yourself.

| # | Instance | Scenario | Steps | Expected | Actual | Pass/Fail |
|---|---|---|---|---|---|---|
| 1 | A | Data Policy blocks blank Description | New incident, Category = Network, Description empty, Submit | Rejected, Description mandatory | Rejected: "Data Policy Exception: ... mandatory: Description" | Pass |
| 2 | A | Other categories unaffected | New incident, Category = Software, no Description | Saves | Saved (INC0010036) | Pass |
| 3 | A | Record Producer creates incident | Submit producer with all fields | Incident: Category Network, short description "Network issue: <location>", description filled | Created INC0010037 as expected, Urgency 2 | Pass |
| 4 | A | Producer requires issue details | Submit producer with Issue details empty | Blocked | "Mandatory fields not filled in: Issue details" | Pass |
| 5 | B | v1 preview | Preview the retrieved v1 update set | 0 problems | 12 inserted, 0 collisions | Pass |
| 6 | B | Data Policy after v1 commit | Repeat case 1 on PDI-B | Rejected | Rejected | Pass |
| 7 | B | Producer after v1 commit | Repeat case 3 on PDI-B | Incident created, short description "Network issue: <location>" | Incident created | Pass |
| 8 | B | Collision found in v2 preview | Make a local edit to the producer on B after editing it on A, then preview v2 | At least 1 problem on the Record Producer | 1 collision on the Record Producer | Pass |
| 9 | B | After resolving and committing v2 | Repeat case 3 | Short description matches the version you chose to keep | "Network issue reported at: Head Office" | Pass |
| 10 | B | Back out v2 | Back Out v2, repeat case 3 | Short description returns to the pre-v2 behaviour | Reverted to pre-v2 behaviour | Pass |

Notes for the runbook:
- Which collision resolution you chose, and why.
- Any case where actual differed from expected, and the cause.
