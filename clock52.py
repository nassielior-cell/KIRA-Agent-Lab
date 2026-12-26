# SPDX-License-Identifier: MPL-2.0
"""In-memory schedule lab. There is no dispatcher."""
from contextlib import contextmanager
from types import SimpleNamespace
from datetime import datetime
import json, re, sqlite3, uuid
from workplan59 import need
import timing59 as timing

d = SimpleNamespace(LEAD="a"*32)
time = SimpleNamespace(now=1800000000)
time.time = lambda: time.now
memory = sqlite3.connect(":memory:")
memory.row_factory = sqlite3.Row

def reset():
    global memory
    memory.close()
    memory = sqlite3.connect(":memory:")
    memory.row_factory = sqlite3.Row
    time.now = 1800000000

def next_at(expr, after=None):
    need(after is None, "Cron is outside this lab")
    return datetime.fromisoformat(expr).timestamp()

def validate(spec, agents):
    need(set(spec) == {"who","kind","expr","values","worker","repeat","freq","label"}, "fixture fields only")
    need(spec["who"] == d.LEAD and spec["kind"] == "reminder", "no other services")
    need(agents == [{"id": d.LEAD}], "fixture only")
    if spec["repeat"]:
        need(re.fullmatch("every [0-9]+m", spec["expr"]), "fixed intervals only")
        following(spec, time.now, time.now)
    else:
        need(datetime.fromisoformat(spec["expr"]).tzinfo is not None, "offset required")
    return "Lead"

def _flush_changes():
    """Keep outbox rows local to the transaction store."""

GRACE=300
@contextmanager
def tx():
    db = memory
    with db:
        db.execute('CREATE TABLE IF NOT EXISTS plans(id TEXT PRIMARY KEY,spec TEXT,due REAL,state TEXT,changed REAL,started REAL,ended REAL,job TEXT,result TEXT)')
        db.execute('CREATE TABLE IF NOT EXISTS fires(id TEXT,due REAL,state TEXT,started REAL,ended REAL,job TEXT,PRIMARY KEY(id,due))')
        db.execute('BEGIN IMMEDIATE')
        yield db
def _record_change(db,key,operation,before,after,old_due,due,stamp):
    db.execute("""CREATE TABLE IF NOT EXISTS schedule_changes(
        notice TEXT PRIMARY KEY, plan TEXT, op TEXT, previous_worker TEXT,
        worker TEXT, old_due REAL, due REAL, stamp REAL)""")
    db.execute("INSERT INTO schedule_changes VALUES(?,?,?,?,?,?,?,?)",
               (uuid.uuid4().hex,key,operation,before,after,old_due,due,stamp))


def unique(db,spec,exclude=''):
    def identity(value):
        return tuple(value[k] for k in ('kind','who','expr','values'))
    need(not any(identity(json.loads(row[0]))==identity(spec) for row in db.execute(
        "SELECT spec FROM plans WHERE id!=? AND state IN ('ready','running','paused')",(exclude,))),'המשימה כבר קיימת · Already scheduled')

def add(payload,agents):
    now=time.time();spec=payload['spec'];due=payload['due']
    need(due>now,'הזמן חלף לפני האישור')
    validate(spec,agents)
    if spec.get('monitor56'):spec['since56']=int(now)
    val=json.dumps(spec,sort_keys=True)
    id=uuid.uuid4().hex
    with tx() as db:
        if spec['kind']=='reminder':
            lead=next(a for a in agents if a['id']==d.LEAD)
            open_plans=db.execute("SELECT spec FROM plans WHERE state IN ('ready','running','paused')")
            need(len(lead.get('alarms',[]))+sum(json.loads(row[0]).get('kind')=='reminder' for row in open_plans)<20,'מגבלת תזכורות')
        unique(db,spec)
        db.execute("INSERT INTO plans(id,spec,due,state,changed) values(?,?,?,'ready',?)",(id,val,due,now))
    return id

def view_row(db,item):
    spec=json.loads(item['spec'])
    public={k:v for k,v in spec.items() if k in ('label','worker','who','freq','repeat','category','original','origin59','expr')}
    public['service']=spec.get('service',spec['kind'])
    public.setdefault('category','BACKGROUND_MONITOR' if spec.get('monitor56') else 'RECURRING_TASK' if spec['repeat'] else 'ONE_TIME_TASK')
    public['changed']=item['changed']
    public['creator']=d.LEAD
    if spec.get('account'):public['account']='…'+spec['account'][-6:]
    public['history']=[dict(x) for x in db.execute(
        'SELECT due,state,started,ended,job FROM fires WHERE id=? ORDER BY due DESC LIMIT 12',(item['id'],))]
    public['total']=db.execute('SELECT count(*) FROM fires WHERE id=?',(item['id'],)).fetchone()[0]
    return dict(id=item['id'],state=item['state'],due=item['due'],started=item['started'],ended=item['ended'],
                job=item['job'],result=item['result'],**public)

def control(id,op,agents,request=None):
    need(op in {"pause", "resume", "cancel", "edit"}, "unsupported control")
    allowed={'pause':['ready'],'resume':['paused'],'cancel':['ready','paused'],'run':['ready'],'edit':['paused'],'transfer':['paused']}
    need(op in allowed and re.fullmatch('[0-9a-f]{32}',id),'invalid operation')
    now=time.time()
    with tx() as db:
        row=db.execute('SELECT * FROM plans WHERE id=?',(id,)).fetchone()
        need(row and row['state'] in allowed[op],'המשימה השתנתה')
        spec=json.loads(row['spec']);due=row['due']
        state={'pause':'paused','resume':'ready','cancel':'cancelled'}.get(op,row['state'])
        if op in ('run','edit','transfer'):
            need(request and request.get('changed')==row['changed'] and request.get('confirmed') is True,'אשרו מחדש את הפעולה · Confirm the current version')
            need(due>now or op=='edit','המועד חלף · Time already passed')
        if op=='edit':
            # Only wall time can change here. A different action, frequency or
            # account requires a new chat proposal and its own approval ticket.
            token=request.get('clock','')
            need(type(token)==str and re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',token),'שעה לא תקינה')
            need(not spec['repeat'], 'edit a one-off only')
            if spec['repeat']:
                parts=spec['expr'].split()
                need(len(parts)==5,'תדירות קבועה · Fixed interval')
                expr=' '.join([str(int(token[3:])),str(int(token[:2])),*parts[2:]])
            else:
                date=request.get('date','')
                need(type(date)==str and re.fullmatch(r'20\d\d-\d\d-\d\d',date),'תאריך לא תקין')
                expr=timing.wall(datetime.fromisoformat(date+'T'+token)).isoformat()
            due=next_at(expr)
            need(due>now,'המועד חלף')
            spec['expr']=expr
            spec.pop('resume59',None)
        previous=spec['who']
        if op=='resume' and due<=now:
            need(spec['repeat'],'המועד חלף · בטלו וקבעו מועד חדש')
            due=next_at(spec['expr'],now)
            spec.pop('resume59',None)
        if op not in ('pause','cancel'):
            spec['worker']=validate(spec,agents)
            unique(db,spec,id)
        db.execute('UPDATE plans SET state=?,due=?,changed=?,spec=? WHERE id=?',(state,due,now,json.dumps(spec,sort_keys=True),id))
        _record_change(db,id,op,previous,spec['who'],row['due'],due,now)
    _flush_changes()

def following(spec,due,now):
    # Skip stale intervals in constant time. Anchor to scheduled instants to
    # avoid drifting by the runtime of every successive worker invocation.
    fixed=re.fullmatch(r'every ([0-9]+)m',spec['expr'])
    if fixed:
        step=int(fixed[1])*60
        need(300<=step<=86400,'invalid recurrence')
        return due+(max(0,int((now-due)//step))+1)*step
    return next_at(spec['expr'],max(now,due))

def claim():
    now=time.time()
    with tx() as db:
        row=db.execute("SELECT * FROM plans WHERE state='ready' AND due<=? ORDER BY due LIMIT 1",(now,)).fetchone()
        if not row:return
        spec=json.loads(row['spec']);key=row['id'];due=row['due']
        if now-due>GRACE:
            db.execute("INSERT INTO fires(id,due,state,ended) VALUES(?,?,'missed',?)",(key,due,now))
            if spec['repeat']:
                upcoming=spec.pop('resume59',0)
                if upcoming<=now:upcoming=following(spec,upcoming or due,now)
                need(upcoming>now,'invalid next run')
                db.execute('UPDATE plans SET due=?,spec=?,changed=? WHERE id=?',(upcoming,json.dumps(spec,sort_keys=True),now,key))
            else:
                db.execute("UPDATE plans SET state='missed',changed=? WHERE id=?",(now,key))
            return 'missed'
        db.execute("INSERT INTO fires(id,due,state,started) VALUES(?,?,'running',?)",(key,due,now))
        db.execute("UPDATE plans SET state='running',started=?,ended=NULL,job=NULL,result=NULL,changed=? WHERE id=?",(now,now,key))
        return dict(id=key,due=due,spec=spec,started=now)
def finish(item,outcome,t):
    spec=item['spec'];now=time.time();state=outcome
    due=item['due']
    if state=='completed' and spec['repeat']:
        due=spec.get('resume59',0)
        if due<=now:due=following(spec,due or item['due'],now)
        need(due>now and due>item['due'],'bad interval')
        state='ready'
    with tx() as db:
        key=item['id']
        if 'resume59' in spec:
            spec.pop('resume59')
        cur=db.execute("UPDATE plans SET state=?,due=?,changed=?,ended=?,job=?,result=? WHERE id=? AND state='running' AND due=?",
            (state,due,now,now,t.get('job40'),t['reply'][:200],key,item['due']))
        need(cur.rowcount==1,'already finished')
        db.execute("UPDATE fires SET state=?,ended=?,job=? WHERE id=? AND due=?",(outcome,now,t.get('job40'),key,item['due']))
