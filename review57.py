# SPDX-License-Identifier: MPL-2.0
import re
INDEX=re.compile(r'(?<![\w])(?:ו?ה|ב|מה|ל|על ה|לה|בה)?(ראשו[נן]ה?|שני(?:ה|י?ה)?|שלישי[ת]?|רביעי[ת]?|first|second|third|fourth)\b|(?:#|מספר |פריט |item |message |number |מייל |הודעה )(\d{1,2})\b',re.I)
