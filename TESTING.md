# Verification

First complete [setup](DEVELOPMENT.md). These examples run offline after dependencies are installed.

## Passing checks

1. From the repository root run `python -B -m unittest discover -v`. Expect 60 tests and `OK`. Coverage includes planning, permissions, evidence, scheduling, context selection and visual checks on structured data.
2. Run `python -B journey.py`. Check the final verdicts `["fail", "ok"]` and the completed reminder.
3. Compare the saved UI example with the Python calculation from the repository root.

```sh
python -B -c "import json,pathlib,demo; assert demo.trace() == json.loads(pathlib.Path('desktop-demo/src/trace.json').read_text(encoding='utf-8'))"
```

4. In `desktop-demo`, run `npm test`. The offline suite checks stale approval IDs, cancellation and retry, parsing, route selection and the integrity of a completed run when the next request is declined.

## Known failures

Run `python -B probes.py` and `python -B probe_precision.py` separately at the root. They exit with status 1, with two and one failing assertions respectively. [Known issues](KNOWN_ISSUES.md) describes each proposed invariant. Report these separately from baseline regressions.

## Browser checks

Run the [example](desktop-demo/README.md) at narrow and desktop widths in light and dark mode. Switch between English and Hebrew. Confirm the document direction, visible controls, readable comparison and source view. Open the roster, select Reviewer, switch back to Lead and open Hierarchy. Try changing the route to Mock B. Activate Load example with Enter. Approve, stop, restore the draft and retry. Reset and verify that the old draft disappears. Confirm in developer tools that no requests leave the page during the scenario. The Source link opens GitHub only when chosen.
