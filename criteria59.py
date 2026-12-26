# SPDX-License-Identifier: MPL-2.0
"""Source-bound decision tables. Model identifies constraints; the broker checks the comparisons."""
from decimal import Decimal
import json
import re


def record(**fields):
    return dict(type='object',properties=fields,required=list(fields),additionalProperties=False)


def schema():
    text=dict(type='string',maxLength=85)
    check=record(requirement=text,operator=dict(type='string',enum=['min','max','equal','present']),
                 evidence=text,verdict=dict(type='string',enum=['yes','no','unknown']))
    entry=record(name=dict(type='string',maxLength=40),checks=dict(type='array',items=check,minItems=1,maxItems=5))
    return record(options=dict(type='array',items=entry,minItems=2,maxItems=5))


def require(ok):
    if not ok:
        raise ValueError('decision_table_incomplete')


def plain(value,limit=85):
    require(type(value) is str and 0<len(value)<=limit and value.strip()==value)
    require(not re.search(r'[\\|<>\n\r\[\]\x60*_{}~\x00-\x1f]',value))
    return value


def anchor(source,part):
    return re.search(r'(?<![\d.])'+re.escape(plain(part))+r'(?!\d|[.,]\d)',source)


NUM=re.compile(r'(?<!\d)[-−]?\d+(?:\.\d+)?')
def parse_measure(value):
    require(not re.search(r'\d,\d|[+−-]\s*\d|(?<!\d)\.\s*\d|\.\s+\d|[0-9]\s*[-–]\s*\d',value))
    m=NUM.findall(value)
    require(len(m)==1)
    return Decimal(m[0])


# Keep the literal unit at the numeric boundary. In particular the boundary
# between two word characters in "2mV" is not a regex word boundary.
SIGNS = '₪$€£'
UNIT_TEXT = r'''(?:[%₪$€£]|°[CF]|[^\W\d_]+(?:[״"][^\W\d_]+)?(?:/[^\W\d_]+)?)'''
POSTFIX = re.compile(r'\s*('+UNIT_TEXT+r')')
ALIASES = {p+'s': p for p in ('day','week','month','hour','minute','second','seat','unit')}
ALIASES.update({'ימים':'יום','שבועות':'שבוע','שעות':'שעה','דקות':'דקה',
    'שניות':'שנייה','חודשים':'חודש','קילומטרים':'קילומטר','ק"מ':'ק״מ','מ"מ':'מ״מ','ק"ג':'ק״ג'})

def dimension(value):
    m=NUM.search(value)
    require(m is not None)
    left=value[:m.start()].rstrip()
    suffix=value[m.end():]
    # Reject mixed, ranged, scaled, scientific or trailing-unit fragments.
    require(not re.match(r'^(?:\s*[/^·×]|[eE][+-]?\d)',suffix))
    prefix=left[-1:] if left and left[-1] in SIGNS else ''
    match=POSTFIX.match(suffix)
    name=match[1] if match else ''
    if match:
        rest=suffix[match.end():]
        require(not re.match(r'(?:[\w/^·×]|\s*[/^·×])',rest))
    require(not (prefix and name))
    return prefix or ALIASES.get(name,name)

def number_anchor(source,part):
    """Do not allow both proposals to trim an incompatible unit or sign."""
    for m in re.finditer(r'(?<![\d.])'+re.escape(part)+r'(?!\d|[.,]\d)',source):
        start,end=m.span()
        left,right=source[:start].rstrip(),source[end:]
        if part[0].isdigit() and left and left[-1] in SIGNS+'-−+':continue
        if part[-1].isdigit() and re.match(r'[\w/%₪$€£°]',right):continue
        if part[-1].isdigit() and re.match(r'\s+(?:[%₪$€£°]|(?:[mkMG]?Hz|m?[AVW]|kW|m[sml]|[ckm]?m|[km]?g|[MG]B|[Mm]bps|days?|hours?|USD|EUR|ILS|ק[״"]מ|מ[״"]מ|ק[״"]ג|ימים|שעות)(?!\w))',right):continue
        if part[-1].isalpha() and re.match(r'[\w/^·×]',right):continue
        return True
    return False

def check(rule,op,proof,proposed):
    require(proposed in ('yes','no','unknown') and op in ('min','max','equal','present'))
    if not proof or proposed=='unknown':
        return 'unknown'
    if op=='present':
        require(not NUM.search(rule))
        return proposed
    a,b=parse_measure(rule),parse_measure(proof)
    require(dimension(rule)==dimension(proof))
    return 'yes' if {'min':b>=a,'max':b<=a,'equal':b==a}[op] else 'no'


def bind(task,raw):
    obj=json.loads(raw)
    require(type(obj) is dict and set(obj)=={'options'} and type(obj['options']) is list and 2<=len(obj['options'])<=5)
    options=obj['options']
    names=[plain(o['name'],40) for o in options]
    require(len(set(names))==len(names))
    starts=[]
    for name in names:
        m=re.search(r'(?<!\w)'+re.escape(name)+r'(?!\w)',task)
        require(m)
        starts.append(m.start())
    require(starts==sorted(set(starts)))
    rows=[];labels=[];fixes=0;ambiguous=[]
    for i,o in enumerate(options):
        scope=task[starts[i]:starts[i+1] if i+1<len(starts) else len(task)]
        require(set(o)=={'name','checks'} and 1<=len(o['checks'])<=5)
        tests=[];cols=[]
        for c in o['checks']:
            require(set(c)=={'requirement','operator','evidence','verdict'})
            rule=plain(c['requirement']);fact=c['evidence'];op=c['operator']
            require(anchor(task,rule) and type(fact) is str and (not fact or anchor(scope,fact)))
            if op!='present':
                require(number_anchor(task,rule) and (not fact or number_anchor(scope,fact)))
            verdict=check(rule,op,fact,c['verdict'])
            if op=='equal' and c['verdict']=='yes' and verdict=='no':
                ambiguous.append([names[i],len(cols),'min' if parse_measure(fact)>parse_measure(rule) else 'max'])
            fixes+=int(verdict!=c['verdict'])
            tests.append([fact,verdict])
            cols.append([rule,op])
        require(len({k for k,_ in cols})==len(cols) and (not labels or cols==labels))
        labels=cols
        rows.append([names[i],tests])
    return dict(columns=labels,rows=rows,corrections=fixes,ambiguous=ambiguous)


def render(view,en):
    valid=[name for name,cells in view['rows'] if all(status=='yes' for fact,status in cells)]
    head=('Meets the identified criteria' if en else 'עומדים בתנאים שזוהו')
    none='No confirmed match' if en else 'אין התאמה מאומתת'
    lines=[head+' · '+(', '.join(valid) if valid else none),'']
    terms={'min':'minimum ','max':'maximum ','equal':'exactly ','present':''} if en else {'min':'לפחות ','max':'עד ','equal':'בדיוק ','present':''}
    def heading(rule,op):
        # Words avoid mirrored inequality glyphs in right-to-left column headers.
        prefix={'min':('at least ','minimum ','לפחות '),'max':('at most ','maximum ','עד '),'equal':('exactly ','בדיוק ')}
        return rule if op=='present' or rule.casefold().startswith(prefix[op]) else terms[op]+rule
    col=['Option' if en else 'חלופה']+[heading(rule,op) for rule,op in view['columns']]
    lines+=['| '+' | '.join(col)+' |','|'+' --- |'*len(col)]
    verdict={'yes':'✓','no':'✗','unknown':'?'}
    unknown='Missing' if en else 'חסר'
    for name,cells in view['rows']:
        lines.append('| '+name+' | '+' | '.join(verdict[v]+' '+(fact or unknown) for fact,v in cells)+' |')
    for i,(rule,op) in enumerate(view['columns']):
        incomplete=[name for name,cells in view['rows'] if cells[i][1]=='unknown']
        if incomplete:lines+=['',', '.join(incomplete)+' · '+('Can you confirm ' if en else 'אפשר לאשר את הדרישה ')+rule+'?']
    for name,index,alternative in view['ambiguous']:
        rule=view['columns'][index][0]
        cells=next(row for key,row in view['rows'] if key==name)
        if all(status=='yes' for i,(_,status) in enumerate(cells) if i!=index):
            text=('If the limit is ' if en else 'אם הדרישה היא ')+terms[alternative]+rule+', '+name+(' qualifies.' if en else ' מתאימה.')
            lines+=['',text]
        lines[0]=('Assuming exact equality · ' if en else 'בהנחת כמות מדויקת · ')+lines[0]
        lines+=['',('Confirm the limit for ' if en else 'האם נדרשת התאמה מדויקת ל־')+rule+'?']
    return '\n'.join(lines)


def review(task,raw,second,en):
    try:
        worker=bind(task,raw)
        checked=bind(task,second)
    except (ValueError,KeyError,AttributeError,TypeError,IndexError):
        return None
    # Only show a combined decision when the two readings agree on criteria, options and evidence.
    if any(worker[key]!=checked[key] for key in ('columns','rows')):
        return None
    for ambiguity in worker['ambiguous']:
        if ambiguity not in checked['ambiguous']:checked['ambiguous'].append(ambiguity)
    # Qualitative claims are reviewable quotations, not independent proof or negation checks.
    contested=bool(checked['ambiguous']) or any(op=='present' for _,op in checked['columns'])
    return dict(text=render(checked,en),disputed=contested,columns=len(checked['columns']),rows=len(checked['rows']),
                corrections=worker['corrections']+checked['corrections'])
