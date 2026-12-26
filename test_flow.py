# SPDX-License-Identifier: MPL-2.0
import unittest
from demo import trace, roster, envelope, source, proposal, criteria59, TABLE, TASK

class FlowTests(unittest.TestCase):
    def test_parallel(self):
        self.assertEqual(trace()["ready"],["A","B"])

    def test_barrier(self):
        self.assertEqual(trace()["plan"]["C"]["wave"],2)

    def test_cycle(self):
        p=trace()["plan"]
        self.assertTrue(p["E"]["cycle"] and p["F"]["cycle"])

    def test_missing(self):
        self.assertEqual(trace()["plan"]["D"]["missing"],["X"])

    def test_interruption(self):
        with self.assertRaisesRegex(ValueError,"stopped"):
            source(TABLE,lambda:True)

    def test_hebrew(self):
        _,ready,_=source("הקצה משימה\nמזהה,תלות,משימה\nא,,בדיקה\nב,א,סיכום",lambda:False)
        self.assertEqual(ready,{"א":"בדיקה"})

    def test_conflicting_ids(self):
        with self.assertRaises(ValueError):
            source(TABLE+"\na,,Another",lambda:False)

    def test_denial(self):
        a=roster()
        a[1]["manualApproved"]=False
        with self.assertRaises(ValueError): envelope(*a,TASK,a)

    def test_indirect(self):
        a=roster()
        a[1]["parentId"]="f"*32
        with self.assertRaises(ValueError): envelope(*a,TASK,a)

    def test_correction(self):
        result=trace()["review"]
        self.assertEqual(result["corrections"],1)
        self.assertEqual(result["text"].splitlines()[0],"Meets the identified criteria · Beta")

    def test_wrong_unit(self):
        self.assertIsNone(criteria59.review(TASK,proposal(),proposal(unit="days"),True))

    def test_disagreement(self):
        self.assertIsNone(criteria59.review(TASK,proposal(),proposal("unknown"),True))

    def test_no_model(self):
        self.assertIsNone(criteria59.review(TASK,"{}",proposal(),True))
