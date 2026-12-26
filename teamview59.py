# SPDX-License-Identifier: MPL-2.0
from types import SimpleNamespace
localpool59 = SimpleNamespace(PINS={'fixture-only'})

def roster(reg,kind,english,reports=None,warnings=None):
    reports=reports or {}
    rows=[];hidden=[]
    for p in reg['agents']:
        row=dict(id=p['id'],name=p['name'])
        if not p['active'] or p['kind']=='test':
            row['state']='disabled' if not p['active'] else 'test'
            hidden.append(row)
            continue
        if kind=='directory':row['state']='registered'
        elif kind=='activity':
            # Registry 'active' means enabled. It is not a live work event.
            row['state']='no_signal'
        elif kind=='interview' and p['id']!='kira-lead':
            if p['id'] in reports:row.update(state='answered',detail=reports[p['id']])
            else:
                row.update(state=(warnings or {}).get(p['id'],'unauthorized'))
                if row['state']=='unavailable' and not p.get('role','').strip():
                    row['detail']='Role missing' if english else 'חסרה הגדרת תפקיד'
        else:row.update(state='registered',detail=p.get('role','')[:450])
        rows.append(row)
    return dict(kind=kind,english=english,rows=rows,hidden=hidden,layout='table' if kind=='directory' else 'list')

STATES={
    'registered':('מרשם','Registry'),'disabled':('מושבת','Disabled'),'test':('ניסוי','Test'),
    'answered':('השיב','Replied'),'unauthorized':('ללא הרשאה לפנייה','Not authorized for contact'),
    'unavailable':('לא התקבלה תשובה','Unavailable'),'no_signal':('אין אירוע עבודה מאומת','No verified work event'),
    'answering':('עונה לשאלה זו','Answering this question'),
    'working':('בביצוע','Working'),'waiting':('ממתין','Waiting')
}

def same_project(left,right):
    return (left.get('projectScope59')==right.get('projectScope59') and
            left.get('projectRevision59')==right.get('projectRevision59'))

def previous(a,t):
    for old in reversed(a.get('history',[])):
        if old is t:continue
        if not same_project(old,t):return None
        if old.get('parent44','')!=t.get('parent44',''):continue
        if old.get('read38') or old.get('schedule52'):continue
        if (old.get('eventOrigin59') in ('reminder','reminder_set') and
            old.get('outcome')=='completed' and old.get('model')=='KIRA'):continue
        if old.get('outcome') in ('completed','partial') and old.get('reply'):return old
        return None

def recent_context(history,current,model):
    # Do not jump across a protected, stopped, incomplete or tool-based turn.
    # Only adjacent plain exchanges for the same model may supply context.
    if not history or history[-1] is not current:return []
    tail=reversed(history)
    next(tail)
    result=[]
    for entry in tail:
        if entry is current or not same_project(entry,current):break
        if not plain_context(entry,model) or entry.get('eventOrigin59'):break
        result.append(entry)
        if len(result)==2:break
    return list(reversed(result))

def plain_context(entry,model):
    """Only conversational local turns, with no tool history or private references."""
    if model not in localpool59.PINS or entry.get('model')!=model or entry.get('outcome')!='completed':return False
    if not entry.get('reply') or not entry.get('prompt'):return False
    if 'route40' in entry and (entry.get('route40') or {}).get('action')!='plain':return False
    if any(not isinstance(event,dict) or event.get('tools') for event in entry.get('events40',[])):return False
    return not any(k in entry for k in (
        'sources','private55','service56','private39','pointer56','scope56','thread44','file','created59',
        'cert35','draft56','read38','job31','usageCloud','methodRevision59','scopeDecision59',
        'sessionStyle59','ruleReview59','fieldAudit59','handoff59','tableCheck59','run_id','confirmed40',
        'teamView59','visual59','opened39','insight59','parent44','snapshot59'))
