// SPDX-License-Identifier: MPL-2.0
import {memory as localStorage} from './memory'
// Only label keys. Never pass message bodies, user names, documents or prompts here.
import {useSyncExternalStore} from 'react'
const english:Record<string,string>={
 "בדיקת כמויות": "Quantity review",
 "בקרת איכות": "Quality control",
 "תצוגה": "View",
 "גודל תרשים": "Chart size",
 "מרכוז": "Center",
 "התאמה למסך": "Fit to screen",
 "ללא שיוך ל־Lead ·": "No Lead assigned ·",
 "הצגת התוצאה המלאה": "Show full result",
 "עובד": "Worker",
 "להחלטה": "Needs a decision",
 "אין אישורים פתוחים": "No pending approvals",
 "ניהול ותיאום": "Management & coordination",
 "פרופיל נוסף": "Additional profile",
 "מקומי": "Local",
 "בקשות": "requests",
 "שנ׳": "s",
 "מרכז פעילות": "Activity center",
 "אירועים חסרים · יש לבדוק את החיבור": "Events missing · check connection",
 "עבודה פעילה": "Active work",
 "אין ריצה פעילה": "No active run",
 "פרופילים פעילים": "Active profiles",
 "ממתינים לך": "Waiting for you",
 "בקשות מצטברות": "Requests to date",
 "עכשיו": "Now",
 "במעבדה": "Lab",
 "עדכון אחרון": "Last update",
 "עצירה": "Stop",
 "לפעילות": "Activity",
 "תוצאות": "Results",
 "סדר ביצוע": "Execution order",
 "הוחזרו": "Returned",
 "ניסיון זמני ·": "Temporary trial ·",
 "פרופילים נוספים ·": "Additional profiles ·",
 "כפוף ל־": "Reports to ",
 "לא ידוע": "Unknown",
 "ראש צוות": "Team lead",
 "ללא מנהל משויך": "No manager assigned",
 "סגירה": "Close",
 "שנ׳ ·": "s ·",
 "תוצרים ומבחני קבלה": "Outputs and acceptance tests",
 "לתשומת לב ·": "Attention ·",
 "בהיסטוריה ·": "History ·",
 "מסירת תוצרים": "Handoffs",
 "שעונים ·": "Watches ·",
 "חלק יחסי בבקשות": "Share of requests",
 "חסום": "Blocked",
 "אומת": "Verified",
 "· גרסה": "· Version",
 "שלבים חזרו": "steps returned",
 "· ניסיון": "· Attempt",
 "תחילת מסלול": "Start",
 "טרם התחיל": "Not started",
 "אירועים וראיות": "Events and evidence",
 "ניהול ופרויקטים": "Projects and management",
 "פעילים": "Active",
 "עבר": "Passed",
 "נכשל": "Failed",
 "משימה לצוות": "Team task",
 "טבלת נתונים": "Data table",
 "גבוה ·": "High ·",
 "נמוך ·": "Low ·",
 "עברו על הגרף, לחצו או השתמשו בחצים · לפי סדר המקור": "Hover, click or use arrow keys · source order",
 "גרף": "Chart",
 "טבלה": "Table",
 "מקור": "Source",
 "שורות": "rows",
 "שורות סיכום מוצגות בטבלה בלבד": "Totals appear in the table only",
 "פירוט והסתייגויות": "Details and limitations",
 "מקומי ·": "Local ·",
 "מנהל": "Manager",
 "רמת הרשאה": "Access level",
 "הכלים כפופים לתקרת הרמה ולאישור נפרד. אין גישה חופשית למחשב.": "Access level and individual approvals apply. No unrestricted computer access.",
 "פעיל": "Active",
 "השתקה": "Mute",
 "שמירה": "Save",
 "טוען צוות מקומי…": "Loading local team…",
 "פרופיל חדש": "New profile",
 "חדשות": "new",
 "מודל": "Model",
 "אסימונים": "tokens",
 "פתיחת": "Open",
 "פעולה בתהליך": "In progress",
 "אישור לפעולה אחת": "One-time approval",
 "לאשר פעולה אחת?": "Approve one action?",
 "כן": "Yes",
 "לא": "No",
 "מודלים": "Models",
 "כלים": "Tools",
 "משויך": "Assigned",
 "מותקן": "Installed",
 "לא אומת": "Not verified",
 "חלוקת עבודה": "Delegation",
 "תפעול": "Reviewer",
 "ניתוח ובקרה": "Analysis & QA",
 "בדיקת תוצרים": "Review outputs",
 "מומחה": "Specialist",
 "כלי מקומי": "Local tool",
 "בעבודה": "Working",
 "הושלם": "Completed",
 "הבקשה בוטלה": "Request cancelled",
 "נעצר": "Stopped",
 "נדרשת בדיקה": "Review needed",
 "שגיאה": "Error",
 "החזיר תוצר": "Output returned",
 "מושהה": "Paused",
 "ממתין לבחירה": "Awaiting selection",
 "נקטע": "Interrupted",
 "בוטל": "Cancelled",
 "הוחזר": "Returned",
 "ממתין": "Waiting",
 "בתיקון": "Correcting",
 "בביצוע": "Running",
 "מושבת": "Disabled",
 "לבדיקה": "Needs review",
 "סוכנים": "Agents",
 "יצירת מסמכים": "Create documents",
 "פתיחת Office": "Open Office",
 "האצלה": "Delegate",
 "רשת ציבורית": "Public web",
 "צליל": "Sound",
 "תזכורות": "Reminders",
 "כפיפות": "Reporting lines",
 "Chrome ריק": "Blank Chrome",
 "נשלח": "Submitted",
 "תשובה חלקית": "Partial answer",
 "טקסט": "Text",
 "חלקי": "Partial",
 "פג תוקף": "Expired",
 "בוצע": "Done",
 "התקבל": "Received",
 "בהמתנה": "Waiting",
 "הופסק": "Stopped",
 "משתמש": "User",
 "נתב": "Router",
 "כלי": "Tool",
 "שרשור": "Thread",
 "שם": "Name",
 "תפקיד": "Role",
 "הוראות עבודה": "Instructions",
 "זיכרון מקומי": "Local memory",
 "שיחה וקריאה": "Chat and read",
 "קובצי דוחות ותזכורות": "Report files and reminders",
 "כלים ויישומים באישור": "Tools and apps with approval",
 "מורחב · חסום מעל רמה 3": "Extended · blocked above level 3",
 "סוכן חדש": "New agent",
 "ניסיון": "Trial",
 "דוח": "Report",
 "חיבורים": "Connections",
 "תזמון": "Scheduling",
 "שמירת מראה בלבד": "Save look only",
 "תוצאה": "Result",
 "לא זמין": "Unavailable",
 "משימה פעילה": "Active task",
 "שעונים · מושהה": "Watches · paused",
 "החלטה ממתינה": "Decision pending",
 "הצוות פנוי": "Team available",
 "משימה פרטית": "Private task",
 "שיחה פעילה": "Active chat",
 "עדיין אין משימות": "No tasks yet",
 "ממתין לך בצ׳אט": "Waiting for you in chat",
 "בחירת דגמים בניהול": "Select models in Projects",
 "פעולה דורשת אישור": "Approval required",
 "ממתין לאישור": "Awaiting approval",
 "ממתין ל־": "Waiting for ",
 "בבקרת איכות": "QA review",
 "אין עדכון": "No update",
 "פנוי": "Available",
 "קובץ": "File",
 "שיחה": "Chat",
 "ללא שיוך": "Unassigned",
 "טוקנים": "tokens"
}
function subscribe(sync:()=>void){
 window.addEventListener('kira-language',sync)
 return ()=>window.removeEventListener('kira-language',sync)
}
export function useEnglish46(){
 return useSyncExternalStore(subscribe,()=>localStorage.getItem('k40.lang')==='en',()=>false)
}
export function label46(key:string,en:boolean){
 if(!key)return ''
 if(!en)return key==='המראה נשמר · Look saved'?'המראה נשמר':key
 const id=key.trim()
 return Object.hasOwn(english,id)?key.replace(id,()=>english[id]):key
}
export function useCopy46(){
 const en=useEnglish46()
 return (key:string)=>label46(key,en)
}
export const shapeLabels:Record<string,string>={heart:'לב',star:'כוכב',pebble:'חלוק נחל',foam:'קצף',wave:'גל',seed:'זרע',orbit:'מסלול',mist:'ערפל',circle:'עיגול',squircle:'ריבוע מעוגל',blob:'בועה',cloud:'ענן',pill:'אליפסה',drop:'טיפה',hexagon:'משושה',triangle:'משולש'}
const operations59 = [
 ['בחירת שורה A','Select row A'],['השוואת הצעות','Compare offers'],['אימות התוצאה','Verify result'],
 ['סכימה בקבוצות','Sum by group'],['ספירה בקבוצות','Count by group'],
 ['מיון עולה','Ascending'],['מיון יורד','Descending'],['בחירה לפי משמעות','Select by meaning'],
 ['קיצור רשימה','First rows'],['חילוץ עמודה','Keep column'],['פירוק למילים','Tokenize'],
 ['מעל סף','Above'],['מתחת לסף','Below'],['ייחוד','Unique'],['כפילויות','Duplicates'],
 ['חוסרים','Missing'],['שוויון','Equals'],['מכיל','Contains'],['טקסט','Text'],
 ['יצוא Excel','Export Excel'],['יצוא JSON','Export JSON'],['יצוא טקסט','Export Text'],
 ['QA עצמאי','Independent QA']
] as const
const notes59 = [
 ['בדיקת שורה A','Review row A'],['גל ראשון','First wave'],['בדיקת 6 ו־9','Check 6 and 9'],['בדיקת ההצעה','Review proposal'],['הושלם','completed'],['נעצר','stopped'],
 ['אימות הסמכה','Checking qualification'],['התאמת כלים ובחירת מבחן','Choosing tools and acceptance test'],
 ['אימות מקור ובדיקת הכלי בבידוד','Checking source and testing in isolation'],
 ['תיקון התאמה בין השלבים','Correcting the plan'],['הפעלת כלי מאושר','Using approved tool'],
 ['בדיקה עיוורת של כל שורה','Independent row review'],['כתיבה לתיקיית המשימה','Saving in the task folder'],
 ['בדיקה מול המקור וקריאה חוזרת','Comparing with source and reopening file'],
 ['אומת מול הקלט','Verified against input'],['מסירה נדחתה','Result rejected'],
 ['בחירת תיקון לפי דחיית הבוחן','Selecting a correction after QA rejection'],
 ['בדיקה חוזרת','Rechecking'],['עבר QA','Passed QA'],['עבר QA לאחר תיקון','Passed QA after correction'],
 ['לא הושלם','Incomplete'],['נעצר','Stopped'],['מחלוקת בסיווג · הכרעת Lead','Classification disagreement · Lead review']
] as const
export function flowStep59(value:string,en:boolean){
 for(const pair of operations59){
   const from=pair[en?0:1]
   if(value===from||value.startsWith(from+' '))return pair[en?1:0]+value.slice(from.length)
 }
 return value
}
export function flowNote59(value:string,en:boolean){
 const pair=notes59.find(p=>p[en?0:1]===value)
 if(pair)return pair[en?1:0]
 const rows=/^(\d+) (?:רשומות|rows?)$/.exec(value)
 if(!rows)return value
 return rows[1]+(en?(rows[1]==='1'?' row':' rows'):(rows[1]==='1'?' רשומה':' רשומות'))
}
export function flowTitle59(value:string,en:boolean){
 const short=value.replace(/^(?:הכשרה חופשית|Specialist trial) · /,'')
 const parts=/^(.+) · (\d+ (?:רשומות|rows?))$/.exec(short)
 if(!parts)return short
 const title=parts[1]==='תפקיד חדש'||parts[1]==='New role'?(en?'New role':'תפקיד חדש'):parts[1]
 return title+' · '+flowNote59(parts[2],en)
}
