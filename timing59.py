# SPDX-License-Identifier: MPL-2.0
"""Interpret supported wall-clock expressions. No execution or account access."""
import re
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

ZONE = 'Asia/Jerusalem'
DAYS = ('sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday')
HE_DAYS = ('ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת')
HOURS = ('חצות', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר', 'אחת עשרה', 'שתים עשרה')
WEEK = r'(?:every (?:'+'|'.join(DAYS)+r')|(?:ב?כל|מדי) (?:יום )?(?:'+'|'.join(HE_DAYS)+r'))'
MONTH = r'(?:ב[-־]?(\d{1,2}) (?:בכל|לכל) חודש|(?:every month|monthly) on (?:the )?(\d{1,2})(?:st|nd|rd|th)?)'
REPEAT = WEEK+'|'+MONTH+r'|(?:ב?כל|מדי) (?:יום|בוקר)|every (?:day|morning)|daily|(?:פעם )?בחודש|monthly|every month'
ALARM = r'^(?:(?:בבקשה|please)\s+)?(?:תזכיר[וי]? לי|הזכר לי|remind me|set a reminder)\b'
EVENT = r'^(?:כש(?:מגיע|מתקבל|נכנס)|בכל פעם ש|when(?:ever)? ).*(?:תודיע|תכין|תתריע|notify|let me know|alert|summari[sz]e)'
CONDITION = r'^(?:אם |if ).*(?:תתריע|תודיע|תעדכן|alert|notify|let me know)'
PATTERNS = (
    ('REMINDER', ALARM),
    ('EVENT_TRIGGER', EVENT),
    ('CONDITIONAL_RULE', CONDITION),
    ('BACKGROUND_MONITOR', r'^(?:תזמן |schedule |ב?כל .*? |every .*? ).*\b(?:מעקב|monitor|ניטור)\b'),
    ('RECURRING_TASK', r'^(?:(?:תזמ(?:ן|ני|נו)|schedule) )?(?:'+REPEAT+r'|(?:כל|every) \d+)\b.*(?:תכין|תבדוק|סכם|דוח|תפעול|qa|operations|check|prepare|team access|units|יחידות|מלאי כלים|הרשאות צוות)'),
    ('ONE_TIME_TASK', r'^(?:תזמ(?:ן|ני|נו)\b|קבע(?:י)? (?:משימה|תמחור|בדיקת)|schedule\b)|^(?:בעוד|in \d+ )(?=.*(?:יחידות|מלאי כלים|הרשאות צוות|units|team access))'),
)


# Time and service anchors determine whether a request may ever enter the
# immediate mail path. They do not grant a tool or authorize a scheduled read.
WEEKDAY=r'(?<!\w)(?:(?:on\s+)?('+'|'.join(DAYS)+r')|(?:ב?יום\s+|ליום\s+)('+'|'.join(HE_DAYS)+r'))(?!\w)'
DAY=r'(?:today|tomorrow|ל?מחר|להיום|היום)'
ISO=r'(?<!\d)20\d{2}-\d{2}-\d{2}(?!\d)'
PERIOD=r'\b(?:ב?כל|every|מדי|in|בעוד)\s+(?:\d+|[א-ת]+|[a-z]+)\s*(?:שניות|דקות|שעות|seconds?|minutes?|hours?)\b'
INBOX=r'(?<!\w)(?:gmail|(?:my )?inbox|e-?mails?|mail|[בהל]?(?:מייל(?:ים)?|דוא[״"]?ל|דואר))(?!\w)'
CALENDAR=r'(?<!\w)(?:calendar|[בהל]?יומן)(?!\w)'
ACTION=r'\b(?:check|read|review|קרא|תקרא|monitor|summari[sz]e|prepare|give|show|send|make|scan|create|סכם|סכמי|בדוק|בדקי|סקור|סרוק|נטר|תבדוק|תבדקי|תכין|תכיני|תסכם|תסכמי|תן|תציג|הכן|הכיני|הצג|תסרוק|תעקוב)\b'
LEAD_IN=r'(?:please|can you|could you|would you|בבקשה|אתה יכול|תוכל|אפשר)(?:\s*,\s*|\s+)'
REQUEST='^(?:'+LEAD_IN+')?'+ACTION
NUMBER_WORDS=dict(zip(HOURS[1:],range(1,13)))
NUMBER_WORDS.update({'שתי':2,'שתים':2,'שניים':2,'שלושה':3,'ארבעה':4,'חמישה':5,'שישה':6,'שבעה':7,'שמונה':8,'תשעה':9,'עשרה':10,
                     'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10,'fifteen':15,'thirty':30})
def normalize(text):
    text=' '.join(text.casefold().split())
    text=re.sub(r'\b(?:בכל|מדי) (?=(?:שעתיים|דקה|שעה|(?:\d+|[א-ת]+) (?:דקות|שעות|שניות))\b)','כל ',text)
    text=re.sub(r'\b(בעוד|כל) (שעתיים|דקה|שעה)\b',lambda m:m[1]+' '+{'שעתיים':'2 שעות','דקה':'1 דקות','שעה':'1 שעות'}[m[2]],text)
    text=re.sub(r'\bבעוד (?:חצי שעה|רבע שעה)\b',lambda m:'בעוד '+('30' if 'חצי' in m[0] else '15')+' דקות',text)
    text=re.sub(r'\bבשעה ('+'|'.join(reversed(HOURS))+r')\b',r'ב\1',text)
    text=re.sub(r'\b(?:at )?(noon|midnight)\b',lambda m:'12:00' if m[1]=='noon' else '00:00',text)
    text=re.sub(r'\bבצהריים\b','12:00',text) if not re.search(r'\d|בשעה |\bב(?:'+'|'.join(HOURS)+r')\b',text) else text
    text=re.sub(r'\bin (?:a|an) (minute|hour)\b',r'in 1 \1',text)
    text=re.sub(r'\bevery (minute|hour)\b',r'every 1 \1',text)
    text=re.sub(r'\b(בעוד|כל|in|every) ('+'|'.join(sorted(NUMBER_WORDS,key=len,reverse=True))
                +r') (שניות|דקות|שעות|seconds?|minutes?|hours?)\b',
                lambda m:f'{m[1]} {NUMBER_WORDS[m[2]]} {m[3]}',text)
    return text

def service_time(q):
    q=normalize(q)
    if not re.search(INBOX+'|'+CALENDAR,q):return ''
    repeated=re.search(r'\b(?:'+REPEAT+r')\b|\b(?:ב?כל|every)\s+\d+\s*(?:minutes?|hours?|דקות|שעות)\b',q)
    if repeated and (re.match(REQUEST,q) or re.match(r'^(?:'+REPEAT+r'|ב?כל \d+|every \d+)\b',q) and re.search(ACTION,q)):
        return 'RECURRING_TASK'
    if re.match(REQUEST,q) and (re.search(PERIOD,q) or re.search(r'\b(?:'+DAY+r')\b|'+ISO+'|'+WEEKDAY,q)
            and re.search(r'\d+:\d\d|\bat \d|\bבשעה |\bב[-־]?\d|\bב(?:'+'|'.join(HOURS)+r')\b',q)):
        return 'ONE_TIME_TASK'
    return ''

def day_guard(text):
    # Only mask an explicit price in the calendar guard. The original
    # number still goes through the pricing worker's strict input parser.
    dates=re.sub(r'\b(?:במחיר|בעלות|מחיר יחידה|price|(?:units?|items?) at)\s*(?:של\s*)?\d{1,5}\.\d{1,2}\b',' ',text)
    reject(re.search(r'\b(?:next (?:week|month|year|day|'+ '|'.join(DAYS)+r')|day after tomorrow|'
                     r'מחרתיים|(?:ב?חודש|ב?שבוע|ב?שנה|ב?יום) הבא|הבא|אתמול|yesterday|last week|tonight|'
                     r'weekdays?|weekends?|except|excluding|other than|מלבד|למעט|חוץ)\b|'
                     r'(?<!\d)\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?(?!\d)',re.sub(ISO,'',dates)),
           'נדרש תאריך מדויק או תדירות נתמכת · Specify an exact date or supported recurrence')
    reject(re.search(r'\b(?:january|february|march|april|may|june|july|august|september|october|november|december|'
                     r'ב?(?:ינואר|פברואר|מרץ|אפריל|מאי|יוני|יולי|אוגוסט|ספטמבר|אוקטובר|נובמבר|דצמבר))\b',
                     re.sub(r'\bmay\b(?!\s+\d)', '',text) if not re.search(r'(?:\d|on|in)\s+may\b',text) else text),
           'ציינו תאריך במבנה YYYY-MM-DD · Use an ISO date')
    zones=re.sub(r'\b(?:israel time|(?:לפי )?שעון ישראל)\b','',text)
    reject(re.search(r'\b(?:utc|gmt|pst|est|cet|cest|pt|et|edt|pdt|bst|cst|cdt|mst|mdt|שעון)\b|'
                     r'[+-]\d\d:\d\d|\b(?:[a-z]+/[a-z_]+|[a-z]+ (?:standard |daylight )?time)\b',zones),
           'מועדים לפי שעון ישראל בלבד · Israel time only')

def classify(q):
    q = q.strip().casefold()
    if re.match(r'^(?:תפסיק לעדכן|stop (?:alerting|notifying)|בטל תזכורת|cancel reminder)\b', q):
        return 'CANCEL'
    if re.match(r'^(?:שמור את ההוראה|keep this instruction|בצע את הפעולה הזאת פעם בחודש)', q):
        return 'STANDING_INSTRUCTION' if 'בחודש' not in q else 'RECURRING_TASK'
    if re.match(r'^(?:שמור את ההעדפה|save this preference)\b', q):
        return 'SAVED_PREFERENCE'
    if re.match(ALARM,q) and re.search(r'\b(?:מה|מי|איפה|למה|מתי|איך|כמה|what|who|where|why|when|how)\b',q):
        # A request to recall a fact or a previous message is not a timer.
        if not re.search(r'\b(?:בעוד|מחר|מדי יום|בכל|כל יום|בשעה|tomorrow|every|in \d+|at \d+)\b|\d{1,2}:\d\d',q):
            return ''
    # Use the same request boundary for explicit schedules and service requests.
    # Only the routing view changes. Validation, display and consent use raw text.
    frame=re.sub('^'+LEAD_IN,'',q,count=1)
    for kind,pattern in PATTERNS:
        if re.search(pattern,q):
            return kind
        if frame!=q and kind in ('BACKGROUND_MONITOR','RECURRING_TASK','ONE_TIME_TASK') and re.search(pattern,frame):
            return kind
    return service_time(q)

def reject(condition, explanation):
    if condition:
        raise ValueError(explanation)

def wall(value):
    """Explicit dates must exist once, including in the two transition hours."""
    zone = ZoneInfo(ZONE)
    local = value.replace(tzinfo=zone,fold=0)
    back = datetime.fromtimestamp(local.timestamp(),zone)
    reject(back.replace(tzinfo=None)!=value.replace(tzinfo=None), 'שעה לא קיימת · DST gap')
    reject(local.utcoffset()!=local.replace(fold=1).utcoffset(), 'שעה כפולה · ambiguous time')
    return local


def single_time(tail):
    # Never silently discard a second clock or part of a relative duration.
    values='|'.join(sorted(set(HOURS)|set(NUMBER_WORDS),key=len,reverse=True))
    reject(re.match(r'(?:[-–/]|(?:or|and|to|until|או|עד|וגם)\s+|ו[-־]?)\s*(?:ב[-־]?|at\s+)?'
                    r'(?:\d|(?:'+values+r')\b)',tail.strip())
           or re.match(r'(?:וחצי|ורבע|פחות|and a half|thirty|ish|בערך)\b|:\d',tail.strip()),
           'ציינו שעה אחת מדויקת · Specify one exact time')

def relative(text, stamp):
    matches=list(re.finditer(r'\b(בעוד|in|כל|every)\s+([0-9]{1,5})\s*(שניות|דקות|שעות|seconds?|minutes?|hours?)\b',text))
    reject(len(matches)!=1, 'ציינו מועד אחד · Specify one time')
    match=matches[0]
    single_time(text[match.end():])
    kind,amount,unit=match.groups()
    seconds=int(amount)*(60 if unit.startswith(('דק','min')) else 3600 if unit.startswith(('שע','hour')) else 1)
    repeat=kind in ('כל','every')
    if repeat:
        reject(not 300<=seconds<=86400 or seconds%60,'המרווח הנתמך הוא 5 עד 1440 דקות · 5–1440 minutes')
        expr=f'every {seconds//60}m'
    else:
        reject(not 5<=seconds<=86400,'מועד לא תקין · 5 seconds to 24 hours')
        expr=datetime.fromtimestamp(stamp+seconds,ZoneInfo(ZONE)).isoformat(timespec='seconds')
    return expr,repeat,expr if repeat else 'once',match

def parse(text,stamp):
    text=normalize(text)
    day_guard(text)
    calendar=list(re.finditer(r'\b(?:'+REPEAT+'|'+DAY+r')\b',text))
    remainder=re.sub(r'\b(?:'+REPEAT+r')\b',' ',text)
    uncovered=re.sub(PERIOD,' ',remainder)
    # In a reminder, "all the messages" can describe the object, not a frequency.
    if re.match(ALARM,text):
        uncovered=re.sub(r'\bכל (?=ה[א-ת]{2,}\b)','',uncovered)
    reject(re.search(r'\b(?:ב?כל|מדי|every|weekly|biweekly|fortnightly)\b',uncovered),
           'נדרשת תדירות נתמכת · Specify a supported recurrence')
    explicit=list(re.finditer(ISO+'|'+WEEKDAY,remainder))
    reject(len(calendar)+len(explicit)>1,'ציינו יום אחד · Specify one day')
    concrete=None
    if explicit:
        name=explicit[0][0]
        if re.fullmatch(ISO,name):
            try:concrete=datetime.fromisoformat(name).date()
            except ValueError:raise ValueError('תאריך לא תקין · Invalid date') from None
        else:
            now=datetime.fromtimestamp(stamp,ZoneInfo(ZONE))
            weekday=(DAYS if name.isascii() else HE_DAYS).index(name.split()[-1])
            concrete=now.date()+timedelta(days=(weekday-now.isoweekday())%7)
        text=re.sub(r'(?:\bon\s+|\b[בל][-־]?)?'+re.escape(name)+r'(?!\w)',' ',text,count=1)
    reject(len(calendar)>1, 'ציינו יום אחד · Specify one day')
    monthly=re.fullmatch(MONTH,calendar[0][0]) if calendar else None
    if monthly:text=text.replace(monthly[0],'',1)
    times=list(re.finditer(r'(?<![0-9])(?:([01]?[0-9]|2[0-3]):([0-5][0-9])(?:\s*(am|pm)\b)?|(?:\bat\s+|\bבשעה\s+|\bב[-־]?)([01]?[0-9]|2[0-3])(?:\s*(am|pm)\b|\b)(?![:.])|\bב('+'|'.join(reversed(HOURS))+r')\b)(?![0-9])',text))
    # English “3 units at 15” quotes a price, not a second wall clock.
    times=[t for t in times if not (t[4] and not t[5] and re.search(r'\b(?:units?|items?)\s*$',text[:t.start()]))]
    if re.search(r'\b(?:בעוד|in|כל|every)\s+[0-9]+\s*(?:שניות|דקות|שעות|seconds?|minutes?|hours?)\b',text):
        reject(calendar or explicit or times, 'ציינו מועד אחד · Specify one time')
        expr,repeat,freq,match=relative(text,stamp)
        return expr,repeat,freq,text[:match.start()]+text[match.end():]
    reject(len(times)!=1, 'ציינו שעה אחת, למשל 09:00 · Specify one time, e.g. 09:00')
    match=times[0]
    single_time(text[match.end():])
    h,m,ap1,h2,ap2,hebrew=match.groups()
    hour=HOURS.index(hebrew) if hebrew else int(h or h2)
    minute=int(m or 0)
    marker=ap1 or ap2
    if re.search('בערב|אחרי הצהריים',text):
        reject(bool(marker), 'שעה כפולה')
        marker='pm'
    if marker:
        reject(not 1<=hour<=12,'שעה לא תקינה · Invalid hour')
        hour=hour%12+(12 if marker=='pm' else 0)
    day=calendar[0][0] if calendar else ''
    prefix=re.sub(r'(?:\bat\s+|\bבשעה\s+|\bב[-־]?)$','',text[:match.start()]) if h else text[:match.start()]
    residue=prefix+' '+text[match.end():]
    if day:residue=residue.replace(day,'',1)
    reject(re.search(r'\b(?:בבוקר|every morning|ב?כל בוקר)\b',text) and hour>=12,'ציינו שעת בוקר · Specify a morning time')
    if day and not re.fullmatch(DAY,day):
        if day in ('פעם בחודש','בחודש','monthly','every month'):
            raise ValueError('נדרש יום בחודש · Specify a day of month')
        if monthly:
            dom=int(monthly[1] or monthly[2])
            reject(not 1<=dom<=28,'בחרו יום בין 1 ל־28 · Choose a date from 1–28')
            return f'{minute} {hour} {dom} * *',True,day,residue
        weekly=re.fullmatch(WEEK,day)
        suffix=str((DAYS if day.isascii() else HE_DAYS).index(day.split()[-1])) if weekly else '*'
        return f'{minute} {hour} * * {suffix}',True,day if weekly else 'daily',residue
    now=datetime.fromtimestamp(stamp,ZoneInfo(ZONE))
    dt=now.replace(hour=hour,minute=minute,second=0,microsecond=0)
    if concrete:
        dt=dt.replace(year=concrete.year,month=concrete.month,day=concrete.day)
        if not re.fullmatch(ISO,name) and dt<=now:dt+=timedelta(days=7)
    elif day in ('tomorrow','מחר','למחר') or not day and dt<=now:
        dt+=timedelta(days=1)
    dt=wall(dt)
    reject(dt.timestamp()<=stamp,'המועד כבר חלף · Time already passed')
    return dt.isoformat(),False,'once',residue
