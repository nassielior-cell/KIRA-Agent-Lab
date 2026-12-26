# SPDX-License-Identifier: MPL-2.0
"""An offline acceptance scenario. All agents, replies and process records are fixtures."""
import json
import demo
import handoff59 as relay
import teamview59 as team
import insight59 as chart
import method59 as rules
import clock52 as clock
import timing59 as times
from mock_routes import LOCAL


def prepare():
    agents = demo.roster()
    for person in agents:
        person.update(name=person["role"], kind="fixture")
    turn = dict(at=1, outcome="pending", row59="A",
                prompt=demo.TABLE.replace("one ready row", "row A"))
    agents[0]["history"] = [turn]
    _, ready, _ = relay.source(turn["prompt"], lambda: False)
    _, ticket, _ = relay.row_ticket(*agents, agents, turn, "A", ready["A"], True)
    return agents, turn, ticket


def mock_provider(request):
    """Produce two fictional process receipts. These fields attest to nothing on this host."""
    job = "handoff-" + "0"*32
    ledger, rows = [], []
    result = dict(binding=relay.digest([job, request]), status="completed", requests=ledger)
    for i, (side, role, reply) in enumerate([
        ("analyst", "child", demo.proposal()),
        ("reviewer", "manager", demo.proposal("no")),
    ], start=1):
        usage = dict(input_tokens=10, output_tokens=5, total_tokens=15)
        ledger.append(dict(member=i, usage=usage))
        rows.append((request[role]["id"], "ollama", LOCAL, 15, "response"))
        fixture = dict(pid=i, exit_code=0, timed_out=False, cancelled=False,
                       token=dict(is_appcontainer=True, capability_count=0))
        result[side] = dict(completed=True, tool_steps=0, process=fixture, reply=reply)
    return job, result, ledger, rows


def review():
    agents, turn, ticket = prepare()
    request = relay.authorize(*agents, ticket, agents, turn=turn)
    job, replies, ledger, rows = mock_provider(request)
    receipt = relay.validate(request, job, replies, ledger, rows)
    checked = demo.criteria59.review(request["task"], replies["analyst"]["reply"],
                                     replies["reviewer"]["reply"], True)
    if not checked or checked["disputed"]:
        raise ValueError("Review required")
    return dict(directory=team.roster(dict(agents=agents), "activity", True)["rows"],
                row=ticket["row59"], synthetic_usage=receipt["tokens"], review=checked)


def compare():
    """Independent structured rendering of the same offer data."""
    text = "Bar chart: Alpha 6, Beta 9"
    plan = dict(kind="bar", labels="Alpha|Beta", metric="", unit="")
    frame = chart.bind(text, plan)
    if not chart.verify(text, plan, frame):
        raise ValueError("Display blocked")
    rule = dict(field="Value", kind="number", op=">=", rhs="8")
    rules.self_test(rule)
    values = [[str(cell) for cell in row] for row in frame["rows"]]
    return dict(frame=frame, rule=rules.caption(rule, True),
                verdicts=rules.evaluate(rule, frame["columns"], values))


AGENTS = [{"id": clock.d.LEAD}]


def reminder(text="Remind me in 10 minutes"):
    expr, repeat, freq, _ = times.parse(text, clock.time.now)
    spec = dict(kind="reminder", who=clock.d.LEAD, worker="Lead", expr=expr,
                freq=freq, repeat=repeat, label="Review row A", values=[])
    due = clock.following(spec, clock.time.now, clock.time.now) if repeat else clock.next_at(expr)
    return dict(spec=spec, due=due)


def read(key):
    with clock.tx() as db:
        row = db.execute("SELECT * FROM plans WHERE id=?", (key,)).fetchone()
        return clock.view_row(db, row)


def run():
    clock.reset()
    payload = reminder()
    key = clock.add(payload, AGENTS)
    states = [read(key)["state"]]
    for op in ("pause", "resume"):
        clock.control(key, op, AGENTS)
        states.append(read(key)["state"])
    clock.time.now = payload["due"]
    item = clock.claim()
    states.append(read(key)["state"])
    # A test harness joins the subsystems. No scheduled worker runs.
    answer = review()
    clock.finish(item, "completed", {"reply": answer["review"]["text"]})
    states.append(read(key)["state"])
    return dict(schedule=states, result=answer, cross_check=compare())


if __name__ == "__main__":
    print(json.dumps(run(), indent=2, ensure_ascii=True))
