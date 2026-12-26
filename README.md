# KIRA Agent Lab

How can a team of agents check each other’s work? This lab takes a small part of **KIRA Desktop**, an experimental bilingual extension for [Hermes Agent by Nous Research](https://github.com/NousResearch/hermes-agent), and makes it possible to follow one decision from input to correction.

**[Interactive demo download and film](https://github.com/nassielior-cell/KIRA-Agent-Lab/releases/tag/v1.0.0)** · [Build the Team interface](desktop-demo/README.md) · [Follow the code](ARCHITECTURE.md) · [License and credits](THIRD_PARTY_NOTICES.md)

![KIRA Team activity view showing three synthetic agents and a handoff in progress](media/team.png)

The Python example runs planning and review logic with fixed inputs. The English and Hebrew Team interface replays the same case through a separate, in-memory adapter. No model, desktop service or account is connected. This repository contains selected modules only.

## Try the comparison

From the repository root with CPython 3.13, run `python -B demo.py`. This example uses only the standard library. Inspect `ready` and `review` in the JSON output.

- Rows A and B are ready. The request selects A.
- Alpha offers 6 units and Beta offers 9. One proposal accepts both against a minimum of 8.
- The reviewer corrects Alpha. The expected result is one correction and a recommendation of Beta.

In the [browser demo](https://github.com/nassielior-cell/KIRA-Agent-Lab/releases/tag/v1.0.0), extract the archive and open `index.html`. Choose **Load example → Send → Yes → Live**. Inspect the comparison step, wait about 12 seconds and switch to **Chat** to see the table. **Reset** clears the session. Use synthetic text only.

## Go deeper

Start with [demo.py](demo.py) and [journey.py](journey.py) for the broker path. Read [fixture.ts](desktop-demo/src/fixture.ts) to see exactly what the interface simulates. Run the [development setup](DEVELOPMENT.md) for scheduling and tests. The [test guide](TESTING.md) separates the 60 passing baseline cases from [three reproducible open questions](KNOWN_ISSUES.md).

See the [roadmap](ROADMAP.md), [contribution guide](CONTRIBUTING.md) and [security boundary](SECURITY.md).

Elior Nassi directed this project with substantial AI assistance. Eligible original project code is available under the [Mozilla Public License 2.0](LICENSE). Third-party components keep their licenses. Presentation content, branding and media are outside the MPL grant. See [source and licensing details](THIRD_PARTY_NOTICES.md).
