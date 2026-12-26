# SPDX-License-Identifier: MPL-2.0
import unittest
from copy import deepcopy
import journey as j
from journey import relay, team, clock, AGENTS


class Delegation(unittest.TestCase):
    def setUp(self):
        self.people, self.turn, self.ticket = j.prepare()

    def authorize(self):
        return relay.authorize(*self.people, self.ticket, self.people, turn=self.turn)

    def test_source_revised(self):
        self.turn["prompt"] += "\nG,,Check"
        self.assertRaises(ValueError, self.authorize)

    def test_authority_revoked(self):
        self.people[1]["allowChat"] = False
        self.assertRaises(ValueError, self.authorize)

    def test_private_turn(self):
        self.turn["private55"] = True
        self.assertRaises(ValueError, self.authorize)

    def test_wrong_member(self):
        request = self.authorize()
        job, result, ledger, rows = j.mock_provider(request)
        self.assertRaises(ValueError, relay.validate, request, job, result, ledger, rows[::-1])

    def test_bad_receipt(self):
        request = self.authorize()
        for change in [{"pid": 1}, {"timed_out": True}, {"cancelled": True}, {"exit_code": 1}]:
            args = j.mock_provider(request)
            args[1]["reviewer"]["process"].update(change)
            self.assertRaises(ValueError, relay.validate, request, *args)

    def test_usage(self):
        request = self.authorize()
        args = j.mock_provider(request)
        args[2][0]["usage"]["total_tokens"] += 1
        self.assertRaises(ValueError, relay.validate, request, *args)

    def test_review_provenance(self):
        self.assertFalse(relay.reviewed_row("«Beta»", "CONSISTENT", True, j.demo.TASK)[1])
        self.assertTrue(relay.reviewed_row("«Gamma»", "CONSISTENT", True, j.demo.TASK)[1])
        self.assertEqual(relay.trace("8 units", "1. Need 9 units")["untraced"], ["9"])

    def test_activity_is_distinct_from_directory(self):
        reg = dict(agents=self.people)
        self.assertEqual(team.roster(reg, "activity", True)["rows"][0]["state"], "no_signal")
        reg["agents"][1]["active"] = False
        self.assertEqual(team.roster(reg, "directory", False)["hidden"][0]["state"], "disabled")

    def test_do_not_skip_barrier(self):
        entry = dict(prompt="a", reply="b", model=j.LOCAL, outcome="completed")
        for barrier in [dict(projectRevision59=1), dict(private55=True), dict(outcome="partial"),
                        dict(events40=[dict(tools=["fixture"])])]:
            history = [entry, dict(entry, **barrier), self.turn]
            self.assertFalse(team.recent_context(history, self.turn, j.LOCAL))
        self.assertEqual(team.recent_context([entry, self.turn], self.turn, j.LOCAL), [entry])

    def test_rules(self):
        for op in j.rules.OPS:
            for kind, rhs in [("column", "Target"), ("number", "-0.25")]:
                rule = dict(field="Qty", op=op, kind=kind, rhs=rhs)
                self.assertEqual(j.rules.self_test(rule), 5)
        for op in ("unique", "required"):
            self.assertGreater(j.rules.self_test(dict(field="ID", op=op, kind="none", rhs="")), 2)

    def test_whole_path(self):
        trace = j.run()
        self.assertEqual(trace["schedule"], ["ready", "paused", "ready", "running", "completed"])
        self.assertEqual(trace["result"]["review"]["corrections"], 1)
        self.assertEqual(trace["cross_check"]["verdicts"], ["fail", "ok"])


class Schedule(unittest.TestCase):
    def setUp(self):
        clock.reset()
        self.payload = j.reminder()
        self.key = clock.add(self.payload, AGENTS)

    def test_hebrew(self):
        self.assertEqual(j.reminder("תזכיר לי בעוד 10 דקות"), self.payload)

    def test_duplicate(self):
        self.assertRaises(ValueError, clock.add, self.payload, AGENTS)

    def test_edit(self):
        clock.control(self.key, "pause", AGENTS)
        edit = dict(date="2028-01-31", clock="17:09", changed=1, confirmed=True)
        self.assertRaises(ValueError, clock.control, self.key, "edit", AGENTS, edit)
        edit["changed"] = j.read(self.key)["changed"]
        clock.control(self.key, "edit", AGENTS, edit)
        self.assertIn("17:09", j.read(self.key)["expr"])

    def test_cancel(self):
        clock.control(self.key, "cancel", AGENTS)
        self.assertRaises(ValueError, clock.control, self.key, "resume", AGENTS)
        clock.time.now += 600
        self.assertIsNone(clock.claim())

    def test_missed(self):
        clock.time.now += 901
        self.assertEqual(clock.claim(), "missed")
        self.assertEqual(j.read(self.key)["state"], "missed")

    def test_intervals(self):
        clock.control(self.key, "cancel", AGENTS)
        key = clock.add(j.reminder("Remind me every 10 minutes"), AGENTS)
        clock.time.now += 600
        item = clock.claim()
        self.assertIsNone(clock.claim())
        clock.time.now += 1201
        clock.finish(item, "completed", dict(reply="OK"))
        self.assertEqual(j.read(key)["due"], clock.time.now + 599)
        self.assertEqual(j.read(key)["history"][0]["state"], "completed")
        self.assertRaises(ValueError, clock.finish, item, "completed", dict(reply="OK"))

    def test_restricted_controls(self):
        for op in ("run", "transfer", "other"):
            self.assertRaises(ValueError, clock.control, self.key, op, AGENTS)
        invalid = deepcopy(self.payload)
        invalid["spec"]["kind"] = "other"
        self.assertRaises(ValueError, clock.add, invalid, AGENTS)
