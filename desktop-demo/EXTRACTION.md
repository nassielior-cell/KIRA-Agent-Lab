# Team selection notes

The interface comes from the KIRA Team plugin. The upstream Hermes application, native bridge and agent runtime are outside this example.

## Supplier review

The project view combines original Team components with a new scenario host. The late r59 Team renderer distinguishes a reply awaiting verification from an answered one. Its long-reply position helper is retained in the technical lab. The native app remains outside this distribution.

- `ReviewDesk.tsx` reuses Persona, Presence45, Dots45, TeamView59, Display38, the compact viewport hook and KIRA’s existing styles. `desk.css` adapts layout, touch targets and readable status colors. The mobile brief lists the same fields in supplier order.
- `review.ts` uses KIRA’s activity calculation and [stored Python checks](src/reviews.json). JavaScript verifies each comparison, ranks eligible suppliers and calculates totals. The historical desktop test in the engineering archive is separate. It supplies no inputs to the fictional exercise.
- The original technical lab remains at the separate `#lab` route. Its isolated host uses the same language setting, and mounting the other exercise clears the current task.

## December renderer update

The supplier host adapts the r59 Team plugin layout with a selected role, a persistent list of teammates, the conversation, navigation, reply list, event history and local permissions. Its role order stays fixed while work changes so a keyboard or pointer user does not lose a target. The desktop can reorder active roles. The avatar and status engine receives the actual planned dependency levels with simulated progress. The standalone brief and editable inbox belong to the browser example. The full desktop has a composer, project navigation, model selection and connected tools that the example omits.

- [AccessPanel59](src/Access59.tsx) is the original search and rule viewer in a read-only adapter. The separate approval card in that module is outside the supplier path. The sample read checkbox changes eligibility locally.
- [journal.ts](src/journal.ts) creates fictional events for the current inputs and stage. [Threads44](src/Threads44.tsx) renders them with the original filters and updated pending-denial handling. Attachment and note entry stay outside the example.
- The updated long-reply scroll anchor in [tail59.ts](src/tail59.ts) belongs to the archived chat. The main example uses the newer [Team table styles](src/TeamView59.css).
- [sync.mjs](sync.mjs) checks both generated assets, index and notices against the distribution. React source in this directory is the only editing target for the demo.

## Retained behavior

Chart layout in `chart.tsx`, avatar behavior in `Motion45.tsx`, scrolling in `tail59.ts`, usage in `TurnUsage59.tsx`, structured replies in `TeamView59.tsx`, parsing in `data38.ts` and visualization in `Insight59.tsx` retain the original behavior. Retained styles include team, noir33, TeamView59, MessageTools59, results38 and insight59. Some reusable branches are outside the scenario.

## Selections and edits

- `team.tsx` retains the profile editor, status helpers, conversation state and selected JSX from the original Team plugin. It binds directly to the fixture and an in-memory preference map. It omits host routing, shell preferences, persistent draft handling, protected sessions, cloud accounts, media, speech, file access, native actions, scheduling and other unrelated tabs. The compact text composer and Load example action replace the service-aware composer. Navigation is local. The profile palette uses KIRA contours and synthetic role names. Local route labels and send icons replace service logos and host controls.
- `live33.tsx` retains the original activity and flow displays, personas, status logic, counters and stage inspector. Local types replace two missing host imports. The quota tile becomes a fixed external-call count. The three demonstration IDs and role labels replace private identifiers and unrelated roles. Preference reads use the memory map. The lab section, image rendering, file-opening buttons and extra lab usage group are omitted.
- `Threads44.tsx` keeps the event list, filters, thread navigation and event labels. The note editor, attachment handling, opening files and supplementary chat activity panel are omitted.
- `Copy46.ts` keeps display strings used by the selected components, the language hook, shapes and flow labels. It removes connector, project and unrelated dictionaries, uses memory for language and adds two synthetic role translations.
- `results38.tsx` keeps lines 1–107 for table, chart and reply display. `LocalPlan59.tsx` retains the local model picker with a mock route disclosure. `MessageTools59.tsx` keeps the hook and chooser from lines 170–226 with required imports. Other controls are excluded.
- `hub40.css` keeps chart rules 15 and 20. `portal42.css` keeps lines 31–32, 58–63 and 76–90 for the composer, profiles and thread display. `motion45.css` drops two service-specific selectors.
- The new `Brand45.tsx` substitutes generic Lucide icons. `fixture.ts`, `memory.ts`, `index.tsx`, `host.css`, the HTML host, tests and package files are new. `trace.json` is saved synthetic output of the parent lab. The adapter uses the ready row IDs, task and review text from the trace. Its three-step activity display illustrates the example rather than reconstructing a production execution log.

## Responsive changes

`small.tsx` adds a compact reporting view, a viewport hook and translations of fixed scenario messages. The host stylesheet adapts the profile editor, roster, approval controls, navigation and activity cards. Chat shows a role list on narrow screens and a table on desktop. `team.tsx` also places focus on the approval group. The fixture keeps previous completed runs intact when the next request is declined. The tests cover that sequence.
