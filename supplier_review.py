# SPDX-License-Identifier: MPL-2.0
"""Rebuild an offline decision table using only fictional, structured inputs."""
from argparse import ArgumentParser
from pathlib import Path
import json
import sys

import criteria59
from workplan59 import order

TARGET = Path(__file__).parent / 'desktop-demo/src/reviews.json'
OFFERS = [
    # Supplier, units available, price per unit, battery hours, days to delivery.
    ('Luma Bay', 30, 18, 10, 7),
    ('Bright Vale', 24, 20, 9, 5),
    ('Pine Arc', 36, 16, 6, 3),
    ('Opal Run', 24, 17, None, 4),
]
GRAPH = {'inbox': set(), 'quotes': set(), 'review': {'inbox', 'quotes'}, 'lead': {'review'}}
QUANTITY = 24
BATTERY = 8


def evaluate(deadline, delivery):
    if any(type(n) is not int or n not in range(1, 15) for n in (deadline, delivery)):
        raise ValueError('Enter whole days from 1 to 14.')
    limits = [(QUANTITY, 'units', 'min'), (BATTERY, 'hours', 'min'), (deadline, 'days', 'max')]
    source = [f'Minimum {QUANTITY} units, minimum {BATTERY} hours, maximum {deadline} days.']
    proposed, checked = [], []
    for i, (name, available, price, battery, days) in enumerate(OFFERS):
        facts = [available, battery, delivery if i == 0 else days]
        tests = []
        for (bound, unit, op), n in zip(limits, facts):
            valid = n is not None and (n >= bound if op == 'min' else n <= bound)
            tests.append(dict(requirement=f'{bound} {unit}', operator=op,
                              evidence='' if n is None else f'{n} {unit}',
                              verdict='unknown' if n is None else 'yes' if valid else 'no'))
        source.append(f'{name}: ' + ', '.join(t['evidence'] or 'unspecified' for t in tests) + f', ${price} each.')
        checked.append(dict(name=name, checks=tests))
        first = [t.copy() for t in tests]
        # The first reader always marks the first delivery on time.
        if i == 0:
            first[2]['verdict'] = 'yes'
        proposed.append(dict(name=name, checks=first))

    task = '\n'.join(source)
    worker, reviewer = (json.dumps(dict(options=x)) for x in (proposed, checked))
    result = criteria59.review(task, worker, reviewer, True)
    if not result or result['disputed']:
        raise ValueError('Source evidence disagrees.')
    return task, result, criteria59.bind(task, reviewer)['rows']


def build():
    plan = order(GRAPH, set(), lambda: False)
    # Reuse an outcome only when every cell and the correction count agree.
    decisions, cases = [], []
    for deadline in range(1, 15):
        row = []
        for delivery in range(1, 15):
            _, result, rows = evaluate(deadline, delivery)
            decision = dict(corrections=result['corrections'],
                            cells=[[status for _, status in checks] for _, checks in rows])
            if decision not in decisions:
                decisions.append(decision)
            row.append(decisions.index(decision))
        cases.append(row)
    return dict(offers=[dict(name=name, units=n, price=p, hours=h, days=d)
                        for name, n, p, h, d in OFFERS], quantity=QUANTITY, battery=BATTERY,
                waves={key: item['wave'] for key, item in plan.items()}, cases=cases, decisions=decisions)


if __name__ == '__main__':
    if not sys.stdout.isatty() and hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    cli = ArgumentParser(description=__doc__)
    cli.add_argument('--write', action='store_true', help='Regenerate the browser data')
    cli.add_argument('--deadline', type=int, default=5)
    cli.add_argument('--delivery', type=int, default=7)
    args = cli.parse_args()
    task, result, _ = evaluate(args.deadline, args.delivery)
    print(task, result['text'], f"Corrections: {result['corrections']}", sep='\n\n')
    if args.write:
        TARGET.write_text(json.dumps(build(), indent=2) + '\n', encoding='utf8', newline='\n')
