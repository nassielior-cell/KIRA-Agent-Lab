# SPDX-License-Identifier: MPL-2.0
"""K3. Should equivalent decimal forms require a warning?"""
import unittest
import handoff59


class Precision(unittest.TestCase):
    def test_trailing_zero(self):
        facts = handoff59.trace("Alpha 8 units", "Alpha 8.0 units")
        self.assertEqual(facts["untraced"], [])


if __name__ == "__main__":
    unittest.main()
