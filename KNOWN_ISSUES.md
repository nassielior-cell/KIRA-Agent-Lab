# Three open design questions

## K1 · Reference case differs from ID uniqueness

Run `python -B probes.py OpenQuestions.test_case_reference`. A row named A and a dependency written as a yield a missing link. The parser rejects A and a as duplicate IDs, yet references are matched literally. The proposed expectation is wave 2. Decide whether to normalize references consistently or enforce exact spelling with an explicit diagnostic. Cover mixed case, Hebrew identifiers, unknown IDs, collisions and cyclic graphs. Preserve the original result as a comparison.

## K2 · Two matching readings can share an error

Run `python -B probes.py OpenQuestions.test_wrong_operator_twice`. Two synthetic proposals change a minimum to a maximum. Both use correct quotes and the result is accepted without dispute. The expected behavior is to withhold the conclusion or ask for clarification. A successful change must bind direction to evidence, reject conflicting wording and preserve correct min, max and equal outcomes. Add Hebrew and English examples, missing evidence and qualitative claims.

Use only the supplied synthetic data. Preserve the baseline tests and report both old and new results. These findings concern the extracted functions, not live account behavior.


## K3 · Decimal spelling and review noise

Run `python -B probe_precision.py`. Numeric provenance reports 8.0 as untraced when the input says 8 units. This could add unnecessary review work. Decide whether decimal scale encodes meaningful precision before normalizing. Scope a first change to handoff59.trace and preserve the original text for display. Accept only if 8 versus 8.0 follows the chosen policy, 8 versus 8.1 remains flagged and unit checks stay independent. Add negative, locale and rate cases. Estimated difficulty is intermediate.

## Change boundaries

K1 is an introductory change in the parser and wave planner. A false missing link stalls downstream work. K2 is advanced work in criteria59 and the comparison contract. Agreement on an inverted condition can recommend an ineligible option. Keep ambiguity visible when direction cannot be established. For each run the focused probe, test_flow, test_journey and the full baseline.
