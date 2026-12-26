# Architecture and core components

## From five messages to a decision

| Start with | What to follow |
| --- | --- |
| [supplier_review.py](supplier_review.py) | Four offers and one brief. The fixture supplies structured fields and two readings. It deliberately accepts Luma Bay’s delivery on the first pass. |
| [workplan59.order](workplan59.py) | Computes independent waves. Inbox and Quotes can start together. Review requires both. Lead drafts after Review. This calculation schedules no real workers. |
| [criteria59.review](criteria59.py) | Checks quoted evidence in the correct supplier’s text, verifies numerical units and direction against the supplied operators, and compares the two readings. An unspecified battery life remains unknown. See [K2](KNOWN_ISSUES.md) for the limit of agreement. |
| [reviews.json](desktop-demo/src/reviews.json) | Saved planner levels, structured offers and deduplicated decision cells for every supported input pair. Regenerate with `python -B supplier_review.py --write`. |
| [review.ts](desktop-demo/src/review.ts) | Looks up the Python check, independently verifies all cells, prices exactly 24 units and ranks confirmed matches by total. A stale or inconsistent row blocks the result. |
| [journal.ts](desktop-demo/src/journal.ts) and [Threads44](desktop-demo/src/Threads44.tsx) | Map the current stage to a fictional event sequence, then filter by role, task or event. Recalculation reconstructs the sequence for the selected inputs. |
| [AccessPanel59](desktop-demo/src/Access59.tsx) | Shows a read-only view of the sample rule. The checkbox belongs to the browser host. It only gates the sample review. |
| [ReviewDesk.tsx](desktop-demo/src/ReviewDesk.tsx) | Drives the timed walkthrough, permission gate, bilingual messages, comparison, draft and local decision. Editing clears the decision. |
| [TeamView59](desktop-demo/src/TeamView59.tsx), [Motion45](desktop-demo/src/Motion45.tsx), [results38](desktop-demo/src/results38.tsx) | Render reply states, infer waiting roles from dependencies and display tables or charts. On small screens the host lays out the same comparison as a list. |

The browser has no Python bridge. It uses precomputed outcomes and JavaScript calculations. The example assumes sufficient stock, a single currency, a fixed order size and no additional charges. It does not interpret arbitrary emails. The status changes illustrate a possible dispatch. The confirmation is local and disappears on reset.

Numbers in module names identify the original KIRA iterations. Keeping them makes the selected code traceable. Use [supplier_review.py](supplier_review.py) and [index.tsx](desktop-demo/src/index.tsx) as entry points.

## Technical lab

Open the [archived team exercise](https://nassielior-cell.github.io/KIRA-Agent-Lab/demo/#lab). This is a separate, smaller example. [demo.py](demo.py) and [journey.py](journey.py) connect the planning, handoff and review paths.

1. The table parser in [method59](method59.py) reads rows A through F. A and B are ready, C waits for both, D lacks a dependency, and E and F form a cycle.
2. The request selects A. [handoff59](handoff59.py) binds the selected content, conversation and participants. Editing a source invalidates its approval. The digest checks consistency only.
3. Mock receipts exercise validation. [criteria59](criteria59.py) corrects a proposal accepting 6 units against a minimum of 8. Beta qualifies at 9. [insight59](insight59.py) and a structured check provide another route through the input.
4. [clock52](clock52.py) advances a reminder through a simulated clock and volatile SQLite store. No task thread starts. [teamview59](teamview59.py) tests contextual boundaries.
5. [team.tsx](desktop-demo/src/team.tsx) displays the selected workspace. [fixture.ts](desktop-demo/src/fixture.ts) replays [trace.json](desktop-demo/src/trace.json) and handles tickets, stop and retry in memory.

See [Python selection notes](ADAPTATIONS.md), [interface selection notes](desktop-demo/EXTRACTION.md) and [test examples](TESTING.md).
