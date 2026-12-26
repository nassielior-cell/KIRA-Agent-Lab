# From a task to a verdict

The two programs share a synthetic example through a checked-in JSON file. The interface never calls Python. The agent names and offer quantities are fictional.

```text
Synthetic chat table ── method59 ── workplan59 ── eligible rows A + B
                                                      │
teamview59 ── role / activity                     handoff59
                                                      │ row A only
                                      fixed worker + reviewer receipts
                                                      │
timing59 ── clock52 ── lab driver ── validate ── criteria59 ── result
             SQLite in memory          │
                           separate check of the same input
                            insight59 ── method59.evaluate
```

1. Start at `demo.TABLE`. C needs both A and B. D lacks an input. E and F form a cycle. Change a dependency in your local fixture and compare the waves printed by demo.py.
2. In `journey.prepare`, the fixture explicitly requests A. The ticket binds the request, selected row, conversation and participants. If the source changes, authorization must fail. A digest here checks consistency only. There is no identity service or dispatch.
3. `mock_provider` returns invented usage, process metadata and replies. The validator checks them against the expected ledger. These records cannot demonstrate operating-system isolation. `criteria59` corrects a vote accepting 6 units against a minimum of 8. Beta at 9 meets the threshold. A separate structured check yields `["fail", "ok"]`. Its operator was chosen by the fixture.
4. `journey.run` advances a fake clock and supplies the result to the reminder store. Expect ready → paused → ready → running → completed. Calling claim only changes the database. No task thread exists. A new process resets everything. Try `python -B -m unittest test_journey.Schedule.test_intervals -v` to check drift and a repeated finish.
5. `test_insight59` exercises literal labels, units, directed edges, numeric fidelity and round trips. `test_journey` also tests context barriers, permissions, edited approvals, invalid receipts and cancellation. `test_flow` preserves the earlier regression suite.

## Browser boundary

In [team.tsx](desktop-demo/src/team.tsx), the active profile selects a chat, a reporting view or a timeline. The fixture approves a specific ticket and starts two timers. The first records a mistaken proposal, the second publishes the correction from [trace.json](desktop-demo/src/trace.json). **Stop** cancels the outstanding timer. A fresh ticket is required to retry.

The roster moves into a dialog up to 880 CSS pixels wide. The compact hierarchy lists reporting relationships directly. The desktop view keeps the graph. The language switch changes controls and scenario labels. The evidence table and task retain the original English values.

[Python selection notes](ADAPTATIONS.md) and [interface selection notes](desktop-demo/EXTRACTION.md) describe the parts of KIRA retained here.
