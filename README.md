# KIRA Agent Lab

I started KIRA to give several AI agents one desktop workspace. I wanted to assign work, limit what each agent could do and review their answers in English or Hebrew. KIRA extends [Hermes Agent by Nous Research](https://github.com/NousResearch/hermes-agent).

**[Try the demo in your browser](https://nassielior-cell.github.io/KIRA-Agent-Lab/demo/)** · [Watch the walkthrough](https://nassielior-cell.github.io/KIRA-Agent-Lab/#watch) · [Project overview](https://nassielior-cell.github.io/KIRA-Agent-Lab/) · [Source release](https://github.com/nassielior-cell/KIRA-Agent-Lab/releases/tag/v1.2.0)

[Engineering archive](https://nassielior-cell.github.io/KIRA-Agent-Lab/archive.html) · Earlier interfaces, component films and research results.

## Start here

An events team needs 24 lights. A cheaper quote looks promising until someone checks the delivery date. Read five fictional messages, choose **Run review** and follow the handoff from Inbox and Quotes to Review. Inspect the comparison, then approve the draft locally or hold it for changes.

Try **Edit inputs**. Change Luma Bay’s delivery time from 7 days to 4 and choose **Recalculate now**. It now meets the deadline and saves $48. Set the deadline to 2 days and the team should recommend waiting.

![Inbox and Quotes work in parallel while Review waits for the deadline and totals](docs/media/kira/team.jpg)

The demo runs selected KIRA Desktop components. Python generated the plan and checked every supported pair of delivery times and deadlines. The browser checks the figures again, ranks eligible offers and assembles the brief. Agent messages and permissions are simulated. No model, email account, order or external service is involved.

The workspace combines selected React components from KIRA Desktop with a browser adapter. Open **Communication** to inspect the simulated handoffs, then return to **Lead chat**. [ReviewDesk](desktop-demo/src/ReviewDesk.tsx) connects the quote check to the UI. [The event adapter](desktop-demo/src/journal.ts) supplies the thread. Run `npm run verify` in `desktop-demo` after installing its dependencies to check the published build.

## Read and run the code

Start with [supplier_review.py](supplier_review.py) and [the component map](ARCHITECTURE.md). From the repository root with CPython 3.13, these examples use the standard library.

```sh
python -B supplier_review.py
python -B supplier_review.py --delivery 4
python -B -m unittest test_suppliers -v
```

The first run corrects a mistaken delivery claim. The second confirms two eligible suppliers. [review.ts](desktop-demo/src/review.ts) chooses the lowest total. For the full setup, see [development](DEVELOPMENT.md), [browser build](desktop-demo/README.md) and [test examples](TESTING.md).

## Evidence and limits

A separate desktop test used Hermes and local Qwen3.5 9B. After one approval, two workers checked their own roles in parallel and returned answers that matched the records. Other profiles were outside the available scope. Both replies survived a restart. An English request to reformat the result then went to the wrong tool and failed the evidence check.

This repository shares selected components and synthetic exercises. The full host, model services, account connectors and private histories remain outside the lab. See [three reproducible issues](KNOWN_ISSUES.md), the [roadmap](ROADMAP.md) and [how to contribute](CONTRIBUTING.md).

I define the use cases and boundaries, test results and decide what needs revision. I use ChatGPT, Codex and other AI tools extensively for implementation, investigation and testing.

Eligible project code is available under [MPL-2.0](LICENSE). Dependencies keep their licenses. See [credits and exclusions](THIRD_PARTY_NOTICES.md) and [security reporting](SECURITY.md).
