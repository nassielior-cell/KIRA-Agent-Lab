# SPDX-License-Identifier: MPL-2.0
"""Proposed future invariants. Both currently fail."""
import unittest
from demo import source, criteria59, proposal, TASK

class OpenQuestions(unittest.TestCase):
    def test_case_reference(self):
        _,ready,_=source("Plan\nID,After,Task\nA,,Read\nB,a,Check",lambda:False)
        from workplan59 import schedule
        _,_,plan=schedule(["ID","After"],[["A",""],["B","a"]],("ID","After"),[False,False],lambda:False)
        self.assertEqual(list(ready),["A"])
        self.assertEqual(plan["B"]["wave"],2)

    def test_wrong_operator_twice(self):
        wrong=proposal().replace('"min"', '"max"')
        result=criteria59.review(TASK,wrong,wrong,True)
        self.assertTrue(result is None or result["disputed"])

if __name__=="__main__":
    unittest.main()
