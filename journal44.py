# SPDX-License-Identifier: MPL-2.0
import json, re

def clean(value):
    if not isinstance(value,str):value=json.dumps(value,ensure_ascii=False,default=str)
    if re.search(r'(?i)bearer\s|client_secret|refresh_token|api[_ -]?key|cookie\b|password|access.token|gh[pousr]_|sk-[a-z0-9]{10}|@[\w.-]+\.[a-z]+|ya29\.|shpat_|-----BEGIN|(?<!\d)(?:\d[ -]?){13,19}(?!\d)',value):return 'פרטים מוגנים · hidden'
    value=re.sub(r'[\u202A-\u202E\u2066-\u2069\x00-\x08]','',value)
    return value if len(value)<=7000 else value[:6940]+' … [תצוגה חלקית · truncated]'
