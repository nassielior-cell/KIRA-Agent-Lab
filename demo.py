# SPDX-License-Identifier: MPL-2.0
"""New offline harness. Only fixed strings take the place of model output."""
import json
import criteria59
from handoff59 import envelope, source
from method59 import parse, empty
from workplan59 import schedule

TASK = "Minimum 8 units. Alpha offers 6 units. Beta offers 9 units."
TABLE = ("Assign one ready row\nID,After,Task\nA,," + TASK +
         "\nB,,Read the drawing\nC,A+B,Compare notes\nD,X,Wait for fixture\nE,F,Review\nF,E,Retest")
def roster():
    common = dict(active=True, manualApproved=True, allowChat=True, level=3,
                  denied=[], provider="ollama", instructions="Compare only supplied evidence")
    lead = dict(common, id="a"*32, role="Lead")
    return [lead, dict(common, id="b"*32, role="Reviewer", parentId=lead["id"])]

def proposal(first="yes", second="yes", unit="units"):
    def option(name, number, answer):
        return dict(name=name, checks=[dict(requirement="8 units", operator="min",
                    evidence=f"{number} {unit}", verdict=answer)])
    return json.dumps(dict(options=[option("Alpha", 6, first), option("Beta", 9, second)]))

def trace():
    stop=lambda: False
    _,cols,rows=parse(TABLE)
    _,_,plan=schedule(cols,rows,("ID","After"),[empty(r[2]) for r in rows],stop)
    _,ready,_=source(TABLE,stop)
    agents=roster()
    # Choosing row A is a fixture, never a live dispatch.
    packet=envelope(*agents,ready["A"],agents)
    checked=criteria59.review(packet["task"],proposal(),proposal("no"),True)
    return dict(plan=plan,ready=list(ready),recipient=packet["child"]["role"],task=packet["task"],review=checked)

if __name__=="__main__":
    print(json.dumps(trace(),indent=2))
