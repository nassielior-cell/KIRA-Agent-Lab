# KIRA Desktop | Team interface

[Open the demo](https://nassielior-cell.github.io/KIRA-Agent-Lab/demo/) or build this directory with Node.js 22 and npm 10. The first setup downloads the locked packages.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
```

Open `index.html` next to the generated `dist` directory. No server or internet connection is needed after installation.

Before release, run `npm run verify`. It rebuilds the demo and compares the four files with `../docs/demo/`, including unexpected files. After intentional edits, use `npm run publish-demo` to refresh the local distribution, review the diff and verify it again. This command writes no remote changes. Use the same four files for both public hosts. Review the data with `python -B -m unittest test_suppliers -v` at the repository root.

## Inbox review

1. Read the five fictional messages. Open **Team & access** to inspect each role. Removing read permission blocks the run. The gate is local to this example.
2. Use **Run review**. Follow the parallel work, the late delivery and the correction. **Pause** preserves time remaining in the current stage. **Cancel** keeps the inputs. **Skip to brief** bypasses the animation.
3. Review the recommendation. On desktop, switch among Chart, Table and Source. On phones, open the review trail to revisit the messages. Approve locally or hold the draft.
4. Select **Edit inputs**, change Luma Bay to four days and use **Recalculate now**. Try a two-day deadline next. Switching languages keeps the input. Reset clears the task.

**Communication** opens a filterable sample thread. **Hierarchy** explains who depends on whom. Select any teammate for their part of the conversation. On narrow screens first open **Team**. Return with **Lead chat**. Opening the access dialog pauses active work until you choose Resume. A hidden tab pauses the scenario clock until the tab is visible again. **Offline** explains why this example has no connected model.

The [supplier exercise](../supplier_review.py) generated the decision cells and plan. [review.ts](src/review.ts) verifies the selected cells and ranks the results in the browser. [ReviewDesk.tsx](src/ReviewDesk.tsx) supplies fictional mail, timing, team responses and approval. No runtime, model, mail service or native desktop action is connected.

## Technical lab

Open the [archived team exercise](https://nassielior-cell.github.io/KIRA-Agent-Lab/demo/#lab) to start a separate session. This smaller example preserves the earlier profile, hierarchy, chat and activity views of the KIRA extension for [Hermes Agent by Nous Research](https://github.com/NousResearch/hermes-agent). On narrow screens, use **Team** to open the roster.

1. Select **Hierarchy**, open a profile or drag it on desktop. Return to Lead via the sidebar or the Team button. **Profile & access** previews looks and local permission controls.
2. In **Chat**, keep Lead active with Delegate selected and Reviewer active. Choose **Load example** and **Send**. The approval panel receives a simulated one-time ticket.
3. Choose **Yes**, then **Live**. Select a step to inspect its dependencies. The two six-second timers simulate the comparison and review. Use **Stop** and **Chat → Restore draft** to retry with a fresh ticket.
4. Inspect the reply and repair events in **Threads**. In Chat, switch between Table and Source. Change the UI language with עברית and return with EN. The English evidence remains in its original language.

## What the result proves

Row A asks for at least eight units. Alpha offers six and Beta offers nine. The Python example uses fixed proposals, corrects one erroneous verdict and produces the table in `src/trace.json`. Run `python -B demo.py` from the parent lab and compare the parsed JSON to this file. The UI reuses the saved text. Selecting Mock A or Mock B changes the displayed route only. Other inputs cannot start a general assistant. The comparison stages, timing, profiles, counters, approval request and journal are demonstration data. Quality stays available and receives no work.

The real React components manage the views, active ordering, animation, local editing, language, draft recovery and table parsing. The host provides no native window bridge, real authorization, file processing, persistent store, connected service, model, metering or execution tools. Supply only synthetic input. Legacy labels and disabled routes retained in the selected code do not imply runtime support. Some secondary strings and mock responses stay in English.

## Tests and contribution

`npm test` runs an offline assertion suite for route selection, unsupported input, ticket ownership, rejection, live activity, cancellation, retry, output parsing and disabled delegation. It also checks the 196 supplier outcomes and dependency states. The separate Python issue probes in the parent directory have their own expected outcomes.

To contribute, select a narrow behavior, reproduce it with synthetic inputs, add an assertion to `tests.ts` and check the dark and light layouts on phones and desktops in both languages. Good extensions include mapping additional fixture states, preserving reply language after switches and testing keyboard focus on stop and retry. Do not introduce credentials, real user content or native adapters.

## Attribution and packaging

[Extraction map](EXTRACTION.md) documents the source selection. [Notices](THIRD_PARTY_NOTICES.txt) include upstream and dependency terms. Eligible original code is available under [MPL-2.0](../LICENSE). Elior Nassi directed the work with AI assistance. [Get the matching source](https://github.com/nassielior-cell/KIRA-Agent-Lab/tree/v1.2.0).

| Package | Version | Terms | Role |
| --- | --- | --- | --- |
| react, react-dom | 19.3.0 | MIT | rendering |
| scheduler | 0.28.0 | MIT | rendering support |
| lucide-react | 0.577.0 | ISC and MIT for Feather portions | icons |
| motion, framer-motion, motion-dom | 12.43.0 | MIT | motion |
| motion-utils | 12.39.0 | MIT | motion support |
| tslib | 2.9.1 | 0BSD | installed helper, no modules included in v1.2.0 bundle |
| esbuild, platform binary | 0.25.12 | MIT | build and test only |

The lockfile lists the host-specific optional esbuild packages. Include the local notices with the static build and ensure its Source link points to the matching code. Only `index.html`, `dist/index.js`, `dist/index.css` and `THIRD_PARTY_NOTICES.txt` belong in that build.
