# SPDX-License-Identifier: MPL-2.0
import json
import re
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation

KINDS = ('bar', 'line', 'pie', 'combo', 'progress', 'table', 'flow', 'blocks')
PLACE = ('פריט', 'Item')
VALUE = ('ערך', 'Value')
SOURCE = ('נתונים בהודעת המשתמש', 'User input')
MAX_ROWS = 60
MAX_ABS = Decimal(10**15)
KIND_LABEL = {
    'bar': ('השוואה', 'Comparison'), 'line': ('מגמה', 'Trend'),
    'pie': ('התפלגות', 'Distribution'), 'combo': ('השוואת סדרות', 'Series comparison'),
    'progress': ('התקדמות', 'Progress'), 'table': ('השוואה', 'Comparison'),
    'flow': ('תרשים זרימה', 'Flow'), 'blocks': ('תרשים בלוקים', 'Block diagram'),
}
ARROW = re.compile(r'→|←|->|<-|=>|⇒|⟶|⟵')
NONVISUAL = re.compile(
    r'(?:בלי|ללא|אל תציג)\s+(?:גרף|איור|גרפים|תרשים|טבלה|המחשה)|טקסט בלבד|בקצרה בלבד|'
    r'\b(?:no (?:charts?|graphs?|tables?|visuals?)|text only|plain text|brief answer only)\b', re.I)
PRIVATE_OR_ACTION = re.compile(
    r'@|://|(?:\bwww\.|javascript:|data:\s*(?:image|text|application)/|api[_ -]?key|bearer |password|סיסמ|אסימון|קוד אימות|מספר כרטיס)|'
    r'[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]|'
    r'\b(?:gmail|e?mail|inbox|shopify|drive|calendar|github|attachment|api|sql|html|shell|python|powershell|'
    r'pdf|excel|docx?|xlsx|send|publish|delete|upload|download|schedule|transfer|pay|order|code|script|file|'
    r'מייל(?:ים)?|דואר|יומן|הודעות|סיסמה|קובץ|תזמן|תזכיר|שלח|פרסם|העבר|מחק|רכוש|קוד|תזכור|תמיד)\b|'
    r'(?:[0-9][- ]?){12,}', re.I)
DIAGRAM = re.compile(r'\b(?:flow(?:chart)?|diagram|blocks?|pipeline|feedback|dependencies|architecture)\b|תרשים|תהליך|משוב|בלוקים|ארכיטקטור|תלויות|זרימה', re.I)
NUMERIC = re.compile(
    r'\b(?:compar(?:e|ison|ing)|vs|versus|chart|plot|bars?|graph|pie|trend|evolution|table|visuali[sz]e|breakdown|distribution|progress|sales|revenue|performance|budget|target|before|after)\b|'
    r'השוו?[הא]|השווא|גר[ףפ]|תרשים|טבל[הת]|שינוי|מגמ[הת]|מכירות|התפלגות|התקדמות|הכנסות|יעד|ביצועים|לפני ואחרי|לעומת|מול', re.I)
NUMBER = re.compile(r'(?<![\w.#])[-+−]?(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:\.[0-9]+)?(?![0-9]|[.][0-9])')
UNIT = re.compile(
    r'\s*(₪|%|\$|€|£|°C|°F|ש"ח|ש״ח|שח|שקלים|ק״ג|ק"ג|קג|ק״מ|ק"מ|קילומטרים|קילומטר|גרם|מ״מ|מ"מ|ס״מ|ס"מ|אחוזים|יחידות|לקוחות|עסקאות|הזמנות|ימים|שעות|דקות|שניות|'
    r'km/h|m/s|USD|EUR|ILS|GBP|kWh|kW|MW|mW|W|V|mV|mA|A|Ah|mAh|Ω|MHz|Hz|kHz|GHz|dB|kg|g|km|cm|mm|m|'
    r'ms|ns|s|min|minutes?|seconds?|grams?|mph|ft|yd|lbs?|oz|inches|hours?|days?|GB|TB|MB|MB/s|Mbps|Gbps|fps|rpm|units?|orders?|customers?)(?!\w)')
SAFE_LABEL = re.compile(r"""[\wא-ת .+()׳״'"/%־–-]{1,64}""")
EDGE_TYPES = {
    'data': ('data','input','output','מידע','נתונים','קלט','פלט'),
    'control': ('control','שליטה','בקרה','פיקוד'),
    'feedback': ('feedback','משוב'),
    'dependency': ('dependency','depends on','תלות','תלויות'),
}
@dataclass(frozen=True)
class Measure:
    start: int
    end: int
    value: Decimal
    unit: str

class Ambiguous(ValueError):
    """The request does not independently establish one literal representation."""

def require(test):
    if not test:
        raise Ambiguous('unverified visual')

def safe(q):
    return (isinstance(q,str) and 4<=len(q)<=1800 and not PRIVATE_OR_ACTION.search(q)
            and not NONVISUAL.search(q) and not re.search(r'[<>\x60{}\\]',ARROW.sub('',q)))

def candidate(q):
    if not safe(q):
        return False
    # The dispatcher can leave a private thread for a literal chart. Never
    # let item references serve as chart data, including mixed references
    # with an actual quantity. Only the existing reader can resolve them.
    if re.search(r'\d',q):
        from review57 import INDEX
        if re.search(r'#\s*\d',q) or any(m[2] for m in INDEX.finditer(q)):
            return False
    if ARROW.search(q) or DIAGRAM.search(q):
        return True
    if not 2<=len(NUMBER.findall(q))<=MAX_ROWS*8:
        return False
    # Also surface structured inline data without a literal request for a chart.
    return bool(NUMERIC.search(q) or re.search(r'\w\s*[:=]\s*[-+0-9].*?[,;\n|]\s*\w.+?[:=]\s*[-+0-9]',q,re.S))

def label(value):
    clean=' '.join(value.split())
    require(SAFE_LABEL.fullmatch(clean) and re.search(r'\w',clean))
    return clean

def literal(value,q):
    clean=label(value)
    require(re.search(r'(?<!\w)(?:[ובהכלמש]{0,2}(?=[א-ת]))?'+re.escape(clean)+r'(?!\w)',q))
    return clean

def number(value):
    require(value.is_finite() and abs(value)<=MAX_ABS)
    out=int(value) if value==value.to_integral_value() else float(value)
    require(Decimal(str(out))==value)
    return out

def measures(text):
    result=[]
    for m in NUMBER.finditer(text):
        start,end=m.span()
        require(not re.match(r'[.,]\d',text[end:]))
        require(not re.search(r'[\d.]\s*[-–]\s*$',text[:start]))
        require(not re.search(r'\w[−-]$',text[:start]))
        prefix=re.search(r'([₪$€£])\s*$',text[:start])
        suffix=UNIT.match(text,end)
        if suffix and suffix[1] in ('A','V','W') and re.match(r'\s*(?:[:=]\s*)?\d',text[suffix.end():]):
            suffix=None
        if prefix and suffix:require(prefix[1]==suffix[1])
        unit=prefix[1] if prefix else suffix[1] if suffix else ''
        if not suffix:
            require(not re.match(r'\w',text[end:]))
            # An unfamiliar measurement suffix must not disappear into the
            # comma before the next record, leaving a spurious unitless axis.
            require(not re.match(r'\s+[A-Za-zא-ת]{1,20}(?:[/־][A-Za-zא-ת]{1,12})?\s*[,;\n|]',text[end:]))
        value=Decimal(m[0].replace(',','').replace('−','-'))
        number(value)
        result.append(Measure(prefix.start() if prefix else start,suffix.end() if suffix else end,value,unit))
    require(not re.search(r'(?<!\w)\.[0-9]|(?<!\w)0[xX][A-Fa-f0-9]+',text))
    return result

def fragments(value):
    return [x.strip() for x in value.split('|') if x.strip()]

def first_record(text, end):
    """Drop a completed chart instruction only before the first value.

    Do this before record splitting. Comparison words can otherwise detach
    half a request and make it appear to be part of the first item name.
    A colon already anchors the following label. Preserve abbreviations and
    dotted names. Numeric values, units and all later labels remain intact.
    """
    prefix=text[:end]
    for cut in re.finditer(r'[.!?。！？]\s+',prefix):
        lead=prefix[:cut.start()]
        if not NUMERIC.search(lead) or ':' in lead:
            continue
        if cut[0].startswith('.') and re.search(r'(?:^|[\s.])(?:[A-Z][a-z]{0,2}|[A-Za-z]|vs)$',lead):
            continue
        if re.search(r'\w',prefix[cut.end():]):
            return text[cut.end():]
    return text

def labels_from_segments(segments, proposed):
    guessed=fragments(proposed)
    chosen=[]
    for i,gap in enumerate(segments):
        # Keep the complete label when punctuation already delimits a record.
        raw=re.split(r'[,;\n|]',gap)[-1].strip(' \t.:=·–')
        raw=raw.rsplit(':',1)[-1].strip()
        raw=re.sub(r'^(?:and |vs\.? |versus |לעומת |מול )','',raw,flags=re.I)
        if i==0 and len(guessed)==len(segments):
            # A complete copular clause can introduce a series without
            # a colon. Keep every word after the boundary, not just the
            # last token proposed by the planner.
            lead=re.fullmatch(r'(?:\w+\s+){1,5}(?:are|is|הם|הן|הוא|היא)\s+(.+)',raw)
            if lead and lead[1]==guessed[0]:raw=lead[1]
        if i==0 and NUMERIC.search(raw) and len(guessed)==len(segments):
            raw=literal(guessed[i],gap)
        elif not SAFE_LABEL.fullmatch(raw) or len(raw.split())>5:
            require(len(guessed)==len(segments))
            raw=literal(guessed[i],gap)
        if i and len(guessed)==len(segments) and guessed[i] and re.fullmatch(r'(?:ו?ב?|ו)'+re.escape(guessed[i]),raw):
            if raw.startswith(('ו','ב')) and len(guessed[i])>1:
                raw=guessed[i]
        chosen.append(label(raw))
    require(len(set(x.casefold() for x in chosen))==len(chosen))
    return chosen

def common_unit(points,plan,text,*,progress=False):
    # Do not turn "thousands of units" into "units", or let an inferred
    # currency/unit be silently applied to an unqualified series.
    scale=re.compile(r'(?<!\w)(?:ב?(?:אלפי|מיליוני|מיליארדי) [א-ת״"]+|(?:thousand|million|billion)(?:s of)? [A-Za-z]+)(?!\w)',re.I)
    magnitudes=list(scale.finditer(text))
    if magnitudes:
        require(len(magnitudes)==1 and magnitudes[0].end()<=points[0].start and not any(p.unit for p in points))
        unit=magnitudes[0][0]
        return unit[1:] if unit.startswith('ב') else unit
    require(not re.search(r'\b(?:אלף|אלפים|מיליון|מיליארד|thousands?|millions?|billions?)\b',text,re.I))
    supplied=[p.unit for p in points if p.unit]
    if not supplied:
        word=plan.get('unit','').strip()
        if word and word in text and UNIT.fullmatch(word):
            # Only an explicit common header can supply an absent repeated unit.
            header=text[:points[0].start].split(':',1)
            if len(header)>1 and word in header[0] and re.search(r'(?<!\w)'+re.escape(word)+r'(?!\w)',header[0]):
                return word
        return ''
    require(len(set(supplied))==1)
    require(len(supplied)==len(points) or progress and len(supplied)==1 and points[-1].unit)
    return supplied[0]

def metric(plan,text,en):
    word=plan.get('metric','').strip()
    if word and len(word)<=30 and word in text and SAFE_LABEL.fullmatch(word) and not re.search(r'\d',word):
        if re.search(r'(?<!\w)'+re.escape(word)+r'(?!\w)',text):
            return word
    return VALUE[en]

def result(kind,en,cols,rows,unit=''):
    require(kind in KINDS and 1<=len(rows)<=MAX_ROWS and 2<=len(cols)<=9)
    require(all(len(row)==len(cols) for row in rows))
    output=dict(kind=kind,title=KIND_LABEL[kind][en],columns=cols,rows=rows,source=SOURCE[en])
    if unit:output['unit']=unit
    return output

def progress(text,plan,points,en):
    require(len(points)==2 and points[1].value>0 and points[0].value>=0)
    gap=text[points[0].end:points[1].start]
    require(re.fullmatch(r'\s*(?:מתוך(?: יעד של)?|/|of|out of|towards? (?:the )?target of)\s*',gap,re.I))
    unit=common_unit(points,plan,text,progress=True)
    desc=metric(plan,text[:points[0].start],en)
    return result('progress',en,[PLACE[en],('בפועל','Actual')[en],('יעד','Target')[en]],
                  [[desc,number(points[0].value),number(points[1].value)]],unit)

def single(text,plan,points,en):
    require(2<=len(points)<=MAX_ROWS)
    unit=common_unit(points,plan,text)
    segments=[text[points[i-1].end if i else 0:p.start] for i,p in enumerate(points)]
    segments[0]=first_record(segments[0],len(segments[0]))
    names=labels_from_segments(segments,plan.get('labels',''))
    require(not any(x.isnumeric() or x in ('and','או','ו','vs','versus') for x in names))
    kind=plan['kind']
    require(kind in ('bar','line','pie','table'))
    if kind=='pie':
        total=sum(p.value for p in points)
        require(total>0 and all(p.value>=0 for p in points) and (unit!='%' or total==100))
    axis=metric(plan,text[:points[0].start],en)
    if axis in names or axis==PLACE[en]:axis=VALUE[en]
    return result(kind,en,[PLACE[en],axis],[[key,number(p.value)] for key,p in zip(names,points)],unit)

def records(text):
    groups=re.split(r'[;\n]|\s+(?:מול|לעומת|versus|vs\.?)\s+|,\s+(?=[\w ־-]{1,28}:\s*[\w]{2,}\s*\d)',text,flags=re.I)
    return [part for part in groups if NUMBER.search(part)]

def matrix(text,plan,points,en):
    """Bind every column independently on each input row and match repeated units."""
    parts=records(first_record(text,points[0].start))
    require(2<=len(parts)<=MAX_ROWS)
    rows=[]
    columns=None
    consumed=0
    proposed=fragments(plan['labels'])
    for i,line in enumerate(parts):
        data=measures(line)
        require(2<=len(data)<=8)
        consumed+=len(data)
        first=line[:data[0].start].strip().rstrip('=').strip()
        if ':' in first and first.rsplit(':',1)[1].strip():
            key,head=first.rsplit(':',1)
            fragment=key.rsplit(':',1)[-1].strip()
            if NUMERIC.search(fragment) and len(proposed)==len(parts):fragment=literal(proposed[i],fragment)
            name=label(fragment)
        else:
            require(len(proposed)==len(parts))
            name=literal(proposed[i],first)
            head=first.rsplit(name,1)[-1].strip()
            require(head)
        heads=labels_from_segments([head]+[line[data[j-1].end:data[j].start] for j in range(1,len(data))],'')
        signatures=[(m,p.unit) for m,p in zip(heads,data)]
        if columns is None:columns=signatures
        require(columns==signatures)
        rows.append([name]+[number(p.value) for p in data])
    require(len({row[0].casefold() for row in rows})==len(rows) and consumed==len(points))
    units={u for _,u in columns}
    kind=plan['kind'] if len(units)==1 and plan['kind'] in ('bar','line','combo') else 'table'
    caption=[key+(' ('+unit+')' if len(units)>1 and unit else '') for key,unit in columns]
    return result(kind,en,[PLACE[en]]+caption,rows,next(iter(units)) if len(units)==1 else '')

RELATION = re.compile(
    r'\s+(?:[שו](?=[א-ת]))?((?:feeds? back (?:in)?to|returns? to|מספק משוב ל|מחזיר משוב ל)|'
    r'(?:controls?|drives?|commands?|מפעיל(?: את)?|מווסת(?: את)?|שולט ב)|'
    r'(?:depends? on|תלוי ב)|'
    r'(?:feeds?|sends? (?:data |a signal )?to|passes? to|connects? to|מזין(?: את)?|'
    r'שולח (?:מידע |נתונים |אות )?ל|(?:מעביר|משדר|מוסר) (?:מידע |נתונים |אות )?ל|מתחבר (?:אל|ל)))'
    r'(?:\s+|[-־]|(?<=[לב])(?=[א-ת]))',re.I)
DENY_RELATION = re.compile(r'\b(?:not|instead|except|if|unless|without|could|would|should|no|לא|בלי|אם|ללא|מלבד)\b',re.I)

def semantic_links(text,proposed):
    """Only literal relations. An unordered list of nouns never establishes edges."""
    require(not DENY_RELATION.search(text))
    pieces=RELATION.split(text)
    require(len(pieces)>=3)
    if DIAGRAM.search(pieces[0]):
        require(proposed)
        pieces[0]=literal(proposed[0],pieces[0])
    names=[label(x.strip()) for x in pieces[::2]]
    edges=[]
    for i,verb in enumerate(pieces[1::2]):
        category='data'
        if re.search(r'feedback|back|return|משוב',verb,re.I):category='feedback'
        elif re.search(r'control|drive|command|מפעיל|מווסת|שולט',verb,re.I):category='control'
        elif re.search(r'depend|תלוי',verb,re.I):category='dependency'
        edges.append([names[i],names[i+1],category])
    return edges

def graph(text,plan,en):
    rows=[]
    for line in re.split(r'[;\n]',text):
        line=line.strip().rstrip('.!?')
        if not line:continue
        prefix,body=line.rsplit(':',1) if ':' in line else ('',line)
        require(not ARROW.search(prefix) and not DENY_RELATION.search(line) and not RELATION.search(prefix))
        if not body.strip():continue
        if not ARROW.search(body):
            rows+=semantic_links(body,fragments(plan.get('labels','')))
            continue
        category='data'
        for key,values in EDGE_TYPES.items():
            if any(prefix.strip().casefold().endswith(phrase) for phrase in values):
                category=key
        names=[x.strip() for x in ARROW.split(body)]
        if not prefix and DIAGRAM.search(names[0]):
            proposed=fragments(plan.get('labels',''))
            require(proposed)
            names[0]=literal(proposed[0],names[0])
        names=[label(x) for x in names]
        for i,arrow in enumerate(ARROW.findall(body)):
            left,right=names[i:i+2]
            if arrow in ('←','<-','⟵'):left,right=right,left
            rows.append([left,right,category])
    require(1<=len(rows)<=20)
    require(all(a!=b for a,b,_ in rows))
    require(len(set(tuple(row) for row in rows))==len(rows))
    return result(plan['kind'],en,[('מקור','From')[en],('יעד','To')[en],('קשר','Link')[en]],rows)

def english(text):
    if re.search(r'\b(?:in english|באנגלית)\b',text,re.I):return True
    if re.search(r'\b(?:in hebrew|בעברית)\b',text,re.I):return False
    return not re.search('[א-ת]',text)

def bind(text,plan,language=None):
    require(safe(text) and type(plan)==dict and set(plan)=={'kind','labels','metric','unit'})
    require(all(type(plan[k])==str and len(plan[k])<=n for k,n in (('kind',10),('labels',600),('metric',36),('unit',18))))
    en=language=="en" if language in ("en","he") else english(text)
    if plan['kind'] in ('flow','blocks'):
        return graph(text,plan,en)
    require(plan['kind'] in KINDS and not ARROW.search(text))
    points=measures(text)
    require(len(points)>=2)
    if plan['kind']=='progress':
        return progress(text,plan,points,en)
    if len([segment for segment in records(text) if len(NUMBER.findall(segment))>=2])>=2:
        return matrix(text,plan,points,en)
    return single(text,plan,points,en)

def verify(text,plan,payload,language=None):
    """Verify a serialized message before exposing it to the renderer."""
    try:
        expected=bind(text,plan,language)
        if json.dumps(expected,ensure_ascii=False,sort_keys=True)!=json.dumps(payload,ensure_ascii=False,sort_keys=True,allow_nan=False):
            return False
        if expected['kind'] in ('flow','blocks'):
            return all(left in text and right in text for left,right,_ in expected['rows'])
        source=[x.value for x in measures(text)]
        shown=[Decimal(str(v)) for row in expected['rows'] for v in row[1:]]
        return shown==source
    except (ValueError,TypeError,InvalidOperation,OverflowError):
        return False

def display(n):
    value=format(Decimal(str(n)),'f')
    return value.rstrip('0').rstrip('.') if '.' in value else value

def summary(payload,en):
    kind=payload['kind']
    rows=payload['rows']
    unit=' '+payload['unit'] if payload.get('unit') else ''
    if kind in ('flow','blocks'):
        nodes=len({v for row in rows for v in row[:2]})
        count=sum(row[2]=='feedback' for row in rows)
        detail=(' · 1 feedback link' if en else ' · קשר משוב אחד') if count==1 else (f' · {count} feedback links' if en else f' · {count} קשרי משוב') if count else ''
        links=('1 link' if en else 'קשר אחד') if len(rows)==1 else (f'{len(rows)} links' if en else f'{len(rows)} קשרים')
        return (f'{nodes} nodes · ' if en else f'{nodes} רכיבים · ')+links+detail
    if kind=='progress':
        actual,goal=rows[0][1:]
        pct=Decimal(str(actual))*100/Decimal(str(goal))
        return f'{display(actual)} / {display(goal)}{unit} · {display(round(pct,2))}%'
    if len(payload['columns'])>2:
        return (f'{len(rows)} rows · {len(rows[0])-1} measures' if en
                else f'{len(rows)} שורות · {len(rows[0])-1} מדדים')
    high=max(rows,key=lambda r:r[1])[1]
    low=min(rows,key=lambda r:r[1])[1]
    if high==low:
        return ('All values match at ' if en else 'כל הערכים זהים · ')+display(high)+unit
    winners=[r[0] for r in rows if r[1]==high]
    gap=Decimal(str(high))-Decimal(str(low))
    difference=(' percentage points' if en else ' נקודות אחוז') if unit==' %' else unit
    bottom=[r[0] for r in rows if r[1]==low]
    minimum=', '.join(bottom) if len(bottom)<=3 else (f'{len(bottom)} items' if en else f'{len(bottom)} פריטים')
    winner=', '.join(winners) if len(winners)<=3 else (f'{len(winners)} items' if en else f'{len(winners)} פריטים')
    return (f'Highest · {winner} ({display(high)}{unit}). Lowest · {minimum} ({display(low)}{unit}). Range · {display(gap)}{difference}.'
            if en else f'הערך הגבוה ביותר · {winner} ({display(high)}{unit}). הערך הנמוך ביותר · {minimum} ({display(low)}{unit}). הפער בין הקצוות הוא {display(gap)}{difference}.')

SERIES_KINDS={'table':'table','combined_chart':'combo','grouped_bar_chart':'bar','line_chart':'line','none':'none'}
def literal_list(text,names,unit):
    '''Render a literal one-measure list from the original cells, never from generated numbers.'''
    if not safe(text) or not isinstance(names,str) or not isinstance(unit,str):return
    try:
        fields=fragments(names)
        pts=measures(text)
        require(2<=len(pts)==len(fields)<=MAX_ROWS)
        require(len({s.casefold() for s in fields})==len(fields))
        # Validate the labels, delimiters, number/unit grammar and scale using the
        # same rules as chart input. Keep source precision for the visible list.
        supplied=common_unit(pts,dict(unit=''),text)
        unit=unit.strip()
        header=text[:pts[0].start]
        units=set(m[1] for m in re.finditer(r'(?<!\w)ב?'+UNIT.pattern,header))
        if supplied:
            require(not units or units=={supplied})
            require(not unit or unit==supplied)
            unit=supplied
        else:
            if unit.startswith('ב') and UNIT.fullmatch(unit[1:]):unit=unit[1:]
            require(unit and units=={unit} and UNIT.fullmatch(unit))
        pairs=[]
        for i,(name,pt) in enumerate(zip(fields,pts)):
            require(name==label(name) and name[0].isalpha() and not re.search(r'[\d/()|:]|\.{2}',name))
            raw=text[pts[i-1].end if i else 0:pt.start]
            lead=re.search(r'(?<!\w)'+re.escape(name)+r'\s*[:=]?\s*$',raw)
            require(lead)
            if i:require(re.fullmatch(r'\s*[,;\n|]\s*(?:and\s+|ו)?',raw[:lead.start()],re.I))
            cell=NUMBER.search(text,pt.start,pt.end)
            require(cell and Decimal(cell[0].replace(',','').replace('−','-'))==pt.value)
            pairs.append('• '+name+': '+cell[0]+' '+unit)
        return '\n'.join(pairs)
    except (Ambiguous,InvalidOperation,OverflowError):
        return
