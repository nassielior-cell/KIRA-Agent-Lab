# SPDX-License-Identifier: MPL-2.0
import hashlib, json
import re
import journal44
import mock_routes as routes30

def require(test, message='ההעברה לא אומתה. לא פורסמה תשובת צוות.'):
    if not test:
        raise ValueError(message)

def eligible(person):
    return (person.get('active') is True and person.get('manualApproved') is True
            and person.get('allowChat') is True and not person.get('cert35') and not person.get('docs')
            and type(person.get('level')) is int and person['level']>=3 and 'team' not in person['denied']
            and routes30.public(person)==dict(provider='ollama', model=routes30.LOCAL)
            and re.fullmatch('[a-f0-9]{32}', person['id']) is not None)

def workers(owner, agents):
    if not eligible(owner):
        return []
    return [a for a in agents if a.get('parentId')==owner['id'] and a['id']!=owner['id']
            and owner.get('parentId')!=a['id'] and eligible(a)]

def member(person):
    require(eligible(person),'נדרש סוכן מקומי פעיל עם הרשאת צוות וללא צרופות')
    require(len(person['role'])<=450 and len(person['instructions'])<=1400,'הגדרת התפקיד ארוכה מדי להעברה מלאה')
    return dict(id=person['id'],role=person['role'],instructions=person['instructions'],
                parent=person.get('parentId'),model=routes30.LOCAL,approved=True)

def envelope(owner, child, task, agents):
    require(child in workers(owner, agents),'נדרש עובד ישיר מורשה לצוות מקומי')
    index={p['id']:p for p in agents}
    require(len(index)==len(agents) and index.get(owner['id']) is owner and index.get(child['id']) is child)
    seen={child['id']}
    ancestor=owner
    while ancestor:
        require(ancestor['id'] not in seen,'קשר מעגלי בצוות')
        seen.add(ancestor['id'])
        ancestor=index.get(ancestor.get('parentId'))
    require(type(task) is str and 0<len(task.strip())<=1000 and task==task.strip()
            and journal44.clean(task)==task and not re.search(
                r'@|://|[<>\\]|[a-zA-Z]:/|(?:[0-9][ -]?){9}|סיסמ|token\s*[:=]|[\x00-\x08\x0b-\x1f]',task,re.I),
            'נדרש טקסט מקומי עצמאי בלבד, ללא קישורים, סודות או פרטי זיהוי')
    return dict(manager=member(owner),child=member(child),task=task)

COLUMNS = {'id':'id','מזהה':'id','after':'after','תלות':'after','task':'task','משימה':'task'}

def source(q,stop):
    from method59 import parse,empty
    from workplan59 import schedule
    hint='נדרשת טבלה עם מזהה, תלות ומשימה בלבד · Use ID, After, Task. No assignment made.'
    try:
        parsed=parse(q)
    except ValueError:
        raise ValueError(hint) from None
    require(parsed,hint)
    instruction,columns,rows=parsed
    # Enforce a single physical line per task. CSV otherwise joins quoted
    # continuations, potentially folding another source row into the task.
    tail=q.strip().splitlines()[len(instruction.splitlines())+1:]
    if tail and re.fullmatch(r'[| :\t-]+',tail[0]) and '|' in tail[0]:tail=tail[1:]
    require(len(tail)==len(rows),hint)
    cols={COLUMNS.get(k.casefold()):k for k in columns}
    require(len(columns)==3 and set(cols)=={'id','after','task'} and instruction and len(instruction)<=600,hint)
    tasks=[row[columns.index(cols['task'])] for row in rows]
    schedule_data=schedule(columns,rows,(cols['id'],cols['after']),[empty(x)for x in tasks],stop)
    require(schedule_data,'בדקו מזהים ותלויות · Check IDs and prerequisites.')
    ids,_,plan=schedule_data
    return instruction,{k:task for k,task in zip(ids,tasks) if plan[k]['wave']==1},ids

def review_scope(request):
    raise ValueError("Only criteria rows are available in this lab")

def digest(obj):
    raw=json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(',',':'), allow_nan=False)
    return hashlib.sha256(raw.encode()).hexdigest()

def ticket(owner,child,task,agents,criteria=False):
    request=envelope(owner,child,task,agents)
    labels=[(p['name'], p['level'], sorted(p['denied'])) for p in (owner,child)]
    payload=dict(worker=child['id'],task=task,seal=digest([request,labels]))
    if criteria:
        payload['criteria']=True
        payload['seal']=digest([request,labels,'criteria'])
    detail=(f"{owner['name']} → {child['name']} · שתי הסקות מקומיות, ללא קבצים או חשבונות.\n"
            "הטקסט יישמר בשתי השיחות. לאשר רק טקסט שמותר לשתף.\n"+task)
    if criteria:detail+='\nהשוואת תנאים לפי ציטוטים · Compare quoted requirements'
    return 'team',payload,detail

def citations(task,text):
    # Verify the model's declared quotes against the selected cell only.
    # This checks attribution, not interpretation or exhaustiveness.
    quotes=re.findall('«([^«»\n]+)»',text)
    if text.count('«')!=len(quotes) or text.count('»')!=len(quotes):return False
    # Models sometimes return a plain or double-quoted label instead of
    # guillemets. Only interpret claims with an explicit source separator.
    for key in re.findall(r'(?:^|[.;!?]\s+)([^.;!?\n—]{1,108}?)\s+—\s+',text,re.M):
        key=re.sub(r'^(?:\s*[-*]|\s*\d+[.)])?\s*','',key).strip().strip('*').strip()
        if '«' in key:continue
        if len(key)>1 and (key[0],key[-1]) in [('"','"'),('“','”')]:key=key[1:-1]
        quotes.append(key)
    if not quotes:return None
    return all(value.strip() and re.search(r'(?<!\w)'+re.escape(value)+r'(?!\w)',task) for value in quotes)

def reviewed_row(answer,review,english,task=''):
    # A verdict is not a proof. Never let new prose erase the worker's
    # findings or replace them with unverified assertions from a reviewer.
    if any(citations(task,text) is False for text in (answer,review)):
        return ('Source quote mismatch. Open the approved task before using this draft.' if english else
                'ציטוט אינו תואם למשימה שאושרה. בדקו את מקור השורה לפני השימוש בטיוטה.')+'\n\n'+answer,True
    if review.strip() in ('CONSISTENT','תקין'):
        text='Manager found no discrepancy.' if english else 'המנהל לא זיהה פער.'
        return answer+'\n\n'+text,False
    text='Manager review requires attention' if english else 'בדיקת המנהל דורשת עיון'
    return answer+'\n\n'+text+'\n'+review,True

class SelectionError(ValueError):
    pass

def select(condition,message):
    if not condition:raise SelectionError(message)

def references(instruction,ids):
    return [k for k in ids if re.search(r'(?<![\w-])'+re.escape(k)+r'(?![\w-])',instruction,re.I)]

def row_ticket(owner,child,agents,turn,row,task,criteria):
    require(owner.get('history') and owner['history'][-1] is turn and turn.get('outcome')=='pending'
            and not turn.get('parent44') and not turn.get('private55') and turn.get('at'),
            'השיחה השתנתה · Start again from the original conversation.')
    q=turn['prompt']
    instruction,ready,ids=source(q,lambda:False)
    # Never substitute the unique available task if the requested one is blocked.
    mentioned=references(instruction,ids)
    select(ready.get(row)==task and (mentioned==[row] or not mentioned and len(ready)==1),
            'לא הועבר דבר. בחרו מזהה אחד ללא תלות · Select one ready ID.')
    kind,payload,details=ticket(owner,child,task,agents,criteria)
    if not criteria:review_scope(envelope(owner,child,task,agents))
    payload['row59']=row
    payload['seal']=digest([payload['seal'],owner['id'],turn['at'],q,row])
    label=('Only the task in row '+row+' will be shared. No other rows or follow-on work.'
           if instruction.isascii() else 'תועבר רק המשימה בשורה '+row+'. יתר השורות יישארו אצל המנהל. אין המשך אוטומטי.')
    label+=(' Manager checks this row only.' if instruction.isascii() else ' המנהל יבדוק את השורה הזאת בלבד.')
    return kind,payload,label+'\n'+details

def authorize(owner, child, payload, agents, *, turn=None):
    use_criteria=payload.get('criteria') is True
    if 'row59' in payload or (turn and 'row59' in turn):
        require(turn and turn.get('row59') and payload.get('row59')==turn['row59'])
        expected=row_ticket(owner,child,agents,turn,payload['row59'],payload['task'],use_criteria)
    else:
        expected=ticket(owner,child,payload['task'],agents,use_criteria)
    require(expected[1]==payload,'פרטי ההעברה השתנו. נדרש אישור חדש.')
    req=envelope(owner,child,payload['task'],agents)
    if 'row59' in payload and not use_criteria:review_scope(req)
    if payload.get('criteria'):req['criteria']=True
    return req

def designation(p,q):
    # Only live multi-word names. Hebrew articles and attached prepositions are not role synonyms.
    base=p.get('name','').split(' · ')[0].strip().split()
    if not base:return False
    words=[(r'(?:[בלמהשוכ]{0,2})' if len(base)>1 and re.fullmatch('[א-ת]+',part) else '')+re.escape(part) for part in base]
    return bool(re.search(r'(?<!\w)'+r'\s+'.join(words)+r'(?!\w)',q,re.I))

def validate(request,job,result,ledger,rows):
    require(re.fullmatch('handoff-[0-9a-f]{32}',job) and result['status']=='completed'
            and result['binding']==digest([job,request]) and len(ledger)==len(rows)==2
            and digest(result['requests'])==digest(ledger))
    pids=[]
    for i,(key,role) in enumerate((('analyst','child'),('reviewer','manager'))):
        entry=result[key]
        p=entry['process']
        require(entry['completed'] is True and entry['tool_steps']==0 and p['exit_code']==0
                and p['timed_out'] is False and p['cancelled'] is False
                and p['token']['is_appcontainer'] is True and type(p['token']['capability_count']) is int
                and p['token']['capability_count']==0 and type(p['pid']) is int and p['pid']>0)
        pids.append(p['pid'])
        reply=entry['reply']
        require(type(reply) is str and reply.strip(),'התקבלה תשובה ריקה · Empty response.')
        require(len(reply.strip())<=2200,'תשובת הצוות ארוכה מדי. לא פורסמה תשובה חלקית · Team response exceeds the display limit.')
        require(journal44.clean(reply)==reply)
        u=ledger[i]['usage']
        require(ledger[i]['member']==i+1 and all(type(u[k]) is int and u[k]>0 for k in ('input_tokens','output_tokens','total_tokens'))
                and u['total_tokens']==u['input_tokens']+u['output_tokens']
                and rows[i]==(request[role]['id'],'ollama',routes30.LOCAL,u['total_tokens'],'response'))
    require(len(set(pids))==2)
    return dict(job=job,binding=result['binding'],result=digest(result),tokens=sum(row[3] for row in rows),processes=pids)

FIGURE = re.compile(r"(?<!\d)[−-]?\d+(?:[.,]\d+)?")

RATE = re.compile(r"(?i)(?:\bper\s+\w+|\beach\b|\bunit\s+(?:cost|price)\b|ליחיד[הת]|לכל\s+\S+|לפריט|(?:\d\s*[A-Za-zא-ת]{1,10}|(?<![A-Za-zא-ת]))/\s*[A-Za-zא-ת]{1,12})")

def strip_ordinals(answer):
    # Remove list markers and repeated numbered heading prefixes only. Preserve numbers in content.
    text=re.sub(r"(?m)^\s*\d+[.)]\s+","",answer.replace("**",""))
    heading=re.compile(r"(?m)^([A-Za-zא-ת][A-Za-zא-ת ]{0,34}) ([1-9]\d?)\s*:\s*(?=[A-Za-zא-ת])")
    groups={}
    for m in heading.finditer(text):groups.setdefault(m[1],[]).append(int(m[2]))
    valid={k for k,seq in groups.items() if len(seq)>=2 and seq==list(range(1,len(seq)+1))}
    return heading.sub(lambda m:m[1]+": " if m[1] in valid else m[0],text)

def trace(task,answer,verified=()):
    text=strip_ordinals(answer)
    def numbers(string):
        return {x.replace("−","-") for x in FIGURE.findall(string)}
    extra=sorted(numbers(text)-numbers(task)-set(verified))
    rate=bool(RATE.search(text) and not RATE.search(task))
    return dict(untraced=extra,rate_without_source=rate)

def summary(task,answer,product=None):
    facts=trace(task,answer,[product] if product else ())
    warnings=[]
    english=task.isascii()
    if facts['rate_without_source']:
        warnings.append("A rate or unit basis was added. Check the original units." if english
                        else "נוסף בסיס ליחידה שאין לו עיגון ברור במקור. בדקו את היחידות לפני שימוש.")
    if facts['untraced']:
        warnings.append(("Figures requiring verification" if english else "מספרים שדורשים אימות")+
                        " · "+", ".join(facts['untraced'][:10]))
    return facts,"\n".join(warnings)
