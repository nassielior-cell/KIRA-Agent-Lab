# SPDX-License-Identifier: MPL-2.0
import operator
from collections import Counter
from decimal import Decimal
import csv, re
from workplan59 import need

NAME=re.compile(r'[A-Za-zא-ת][a-zA-Zא-ת0-9 _/־-]{0,35}')

DELIMS=(',', '\t',';','|')

def valid_name(s):
    return isinstance(s,str) and s==s.strip() and NAME.fullmatch(s) and not re.search(r'\d{6}',s)

def parse(q):
    """Only labelled, bounded tables pasted as text. No attachment or account fallback."""
    lines=q.strip().splitlines()
    for i,line in enumerate(lines[:4]):
        if i+1==len(lines):break
        for sep in DELIMS:
            if sep not in line or sep not in lines[i+1]:continue
            data=lines[i:]
            if sep=='|':data=[x.strip().strip('|') if x.strip().startswith('|') and x.strip().endswith('|') else x for x in data]
            try:
                grid=[[v.strip() for v in row] for row in csv.reader(data,delimiter=sep,strict=True,skipinitialspace=True)]
            except csv.Error:continue
            head=grid[0]
            if len(head)<2 or not all(valid_name(k) for k in head):continue
            need(len(q)<=2200 and len(head)<=12 and len({x.casefold() for x in head})==len(head),'columns')
            rows=grid[1:]
            if sep=='|' and all(re.fullmatch(':?-{2,}:?',v) for v in rows[0]):rows=rows[1:]
            need(1<=len(rows)<=60 and all(len(row)==len(head) for row in rows),'shape')
            need(all(len(v)<=96 and not re.search(r'[\x00-\x1f\u202a-\u202e\u2066-\u2069]',v) for row in rows for v in row),'cell')
            return '\n'.join(lines[:i]),head,rows
    return None

def empty(value):
    return not value or value.casefold() in {'n/a','na','-','—','null','?','לא ידוע','חסר'}

OPS={'<':operator.lt,'<=':operator.le,'>':operator.gt,'>=':operator.ge,'=':operator.eq,'!=':operator.ne}

SHOWN={'<':'<','<=':'≤','>':'>','>=':'≥','=':'=','!=':'≠','required':'required','unique':'unique'}

HE={'required':'נוכחות','unique':'ייחודי'}

NUMBER=re.compile(r'[+-]?(?:[0-9]{1,9}(?:\.[0-9]{1,8})?|\.[0-9]{1,8})')

def validate(rule):
    need(isinstance(rule,dict) and set(rule)=={'field','op','rhs','kind'},'invalid_method')
    field,op,rhs,kind=(rule[k] for k in ('field','op','rhs','kind'))
    need(valid_name(field) and isinstance(rhs,str) and isinstance(op,str) and op in SHOWN,'invalid_method')
    if op in OPS:
        need(kind=='column' and valid_name(rhs) and field.casefold()!=rhs.casefold() or
             kind=='number' and NUMBER.fullmatch(rhs) and not re.search(r'\d{7}',rhs),'invalid_operand')
    else:need(kind=='none' and not rhs,'invalid_operand')
    return rule

def signature(rule):
    validate(rule)
    if rule['kind']=='column':return ('pair',*sorted((rule['field'].casefold(),rule['rhs'].casefold())))
    family={'<':'max','<=':'max','>':'min','>=':'min'}.get(rule['op'],rule['op'])
    return rule['field'].casefold(),rule['kind'],family

def caption(rule,en=False):
    op=rule['op']
    if not en and op in OPS:
        return {'<':'מתחת לסף','<=':'עד וכולל','>':'מעל הסף','>=':'לפחות','=':'שוויון','!=':'שוני'}[op]+' ('+rule['field']+' '+SHOWN[op]+' '+rule['rhs']+')' if rule['field'].isascii() else 'הערך בשדה '+rule['field']+' '+{'<':'קטן מ־','<=':'קטן או שווה ל־','>':'גדול מ־','>=':'גדול או שווה ל־','=':'שווה ל־','!=':'שונה מ־'}[op]+rule['rhs']
    return ' '.join([rule['field'],SHOWN[op] if en else HE.get(op,SHOWN[op]),rule['rhs']]).strip()

def evaluate(rule,columns,rows):
    validate(rule)
    idx={name.casefold():i for i,name in enumerate(columns)}
    left=idx.get(rule['field'].casefold())
    right=idx.get(rule['rhs'].casefold()) if rule['kind']=='column' else None
    if left is None or (rule['kind']=='column' and right is None):return ['column']*len(rows)
    counts=Counter(row[left] for row in rows)
    res=[]
    for row in rows:
        x=row[left]
        y=row[right] if right is not None else rule['rhs']
        if empty(x) or right is not None and empty(y):verdict='missing'
        elif rule['op']=='unique':verdict='ok' if counts[x]==1 else 'duplicate'
        elif rule['op']=='required':verdict='ok'
        elif not (NUMBER.fullmatch(x) and NUMBER.fullmatch(y)):verdict='unknown'
        else:verdict='ok' if OPS[rule['op']](Decimal(x),Decimal(y)) else 'fail'
        res.append(verdict)
    return res

def self_test(rule):
    """A candidate must pass boundary, omission and counterexamples before review."""
    validate(rule)
    samples={'required':(['k','','0'],['ok','missing','ok']),
             'unique':(['j','z','j',''],['duplicate','ok','duplicate','missing'])}
    op=rule['op']
    if op in samples:
        vals,expected=samples[op]
        got=evaluate(rule,[rule['field']],[[v] for v in vals])
    else:
        # Explicit truth tables are independent of the live operator dispatch.
        truth={'<':'100','<=':'110','>':'001','>=':'011','=':'010','!=':'101'}[op]
        base=Decimal(rule['rhs']) if rule['kind']=='number' else Decimal('42.125')
        expected=['ok' if flag=='1' else 'fail' for flag in truth]+['missing','unknown']
        columns=[rule['field']]+([rule['rhs']] if rule['kind']=='column' else [])
        vals=[format(base+i,'f') for i in [-1,0,1]]+['','4km']
        got=evaluate(rule,columns,[[v]+([str(base)] if len(columns)>1 else []) for v in vals])
    need(got==expected,'method_qa_failed')
    return len(got)
