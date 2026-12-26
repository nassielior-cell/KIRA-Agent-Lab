# SPDX-License-Identifier: MPL-2.0
import json
import unittest

import supplier_review as review


class SupplierTest(unittest.TestCase):
    def test_saved_tables(self):
        saved = json.loads(review.TARGET.read_text('utf8'))
        self.assertEqual(review.build(), saved)
        self.assertEqual(saved['waves'], dict(inbox=1, quotes=1, review=2, lead=3))
        for limit, row in enumerate(saved['cases'], 1):
            for days, index in enumerate(row, 1):
                data = saved['decisions'][index]
                self.assertEqual(data['corrections'], int(days > limit))
                for i, cells in enumerate(data['cells']):
                    self.assertEqual(cells[0], 'yes')
                    self.assertEqual(cells[1], ['yes', 'yes', 'no', 'unknown'][i])
                    self.assertEqual(cells[2], 'yes' if [days, 5, 3, 4][i] <= limit else 'no')

    def test_outcomes(self):
        for limit, days, names in [(5, 7, 'Bright Vale'), (5, 4, 'Luma Bay, Bright Vale'),
                                   (4, 7, 'No confirmed match'), (1, 1, 'Luma Bay')]:
            self.assertEqual(review.evaluate(limit, days)[1]['text'].splitlines()[0],
                             'Meets the identified criteria · ' + names)

    def test_bad_values(self):
        for n in (0, -1, 15, 2.5, True, '3'):
            with self.assertRaises(ValueError):
                review.evaluate(n, 7)
            with self.assertRaises(ValueError):
                review.evaluate(5, n)
