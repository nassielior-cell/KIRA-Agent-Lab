// SPDX-License-Identifier: MPL-2.0
import {useSyncExternalStore} from 'react'
import type {Agent} from './fixture'
import {Persona} from './live33'

const narrow = () => window.matchMedia('(max-width: 880px)')
function onResize(update:()=>void) {
  const query=narrow()
  query.addEventListener('change',update)
  return ()=>query.removeEventListener('change',update)
}
export function useNarrow(){
  return useSyncExternalStore(onResize,()=>narrow().matches,()=>false)
}

// Translate the fixed simulation only. Preserve typed messages and source evidence.
const he = new Map([
  ['Who can help review an offer?', 'מי יכול לעזור בבדיקת הצעה?'],
  ['Assign ready work and return the result','הקצאת עבודה מוכנה והחזרת התוצאה'],
  ['Compare both quantities to the minimum','השוואת שתי הכמויות לדרישת הסף'],
  ['Review exceptions on request','בדיקת חריגים לפי דרישה'],
  ['In memory only  ·  Mock responses','בזיכרון בלבד · תשובות מדומות'],
  ['1 correction  ·  Synthetic evidence only','תיקון אחד · ראיות מדומות בלבד'],
  ['Row A is ready for comparison.','שורה A מוכנה להשוואה.'],
  ['Sent row A to Reviewer.','שורה A הועברה לסוכן Reviewer.'],
  ['Initial mock proposal · Alpha and Beta both pass.','הצעה מדומה ראשונית · גם Alpha וגם Beta עומדות בדרישה.'],
  ['6 is below 8. Correct Alpha to fail.','6 קטן מ־8. יש לתקן את ההחלטה ולפסול את Alpha.'],
  ['Beta qualifies at 9 units. Alpha falls short by 2.','ההצעה של Beta עומדת בתנאי עם 9 יחידות. להצעת Alpha חסרות שתי יחידות.'],
  ['Mock handoff  ·  Comparing both offers','העברה מדומה · השוואת ההצעות'],
  ['Mock handoff  ·  Checking the proposed verdict','העברה מדומה · בדיקת ההחלטה המוצעת'],
  ['Waiting for approval  ·  Mock handoff','ממתין לאישור · העברה מדומה'],
  ['Stopped. Restore the draft to try again.','הפעולה נעצרה. ניתן לשחזר את הטיוטה ולנסות שוב.'],
  ['Declined. No handoff.','ההעברה נדחתה.'],
  ['Profile saved in memory','הפרופיל נשמר בזיכרון'],
  ['Look saved in memory','המראה נשמר בזיכרון'],
  ['Mock route only  ·  Both labels use the same fixture','בחירה מדומה · שתי התוויות משתמשות באותה דוגמה'],
  ['Use Lead with delegation enabled and an active Reviewer. Try the sample task.','בחרו בסוכן Lead עם האצלה פעילה ובסוכן Reviewer זמין. נסו את המשימה לדוגמה.']
])
export function fixtureLabel(text:string) {
  return he.get(text)??text
}

export function ReportingList({rows,enter,en}:{rows:Agent[],enter:(p:Agent)=>void,en:boolean}){
  return <div className="reporting">
    <h2>{en?'Reporting lines':'היררכיית הסוכנים'}</h2>
    <p>{en?'Select an agent to open their chat.':'בחרו סוכן לפתיחת השיחה.'}</p>
    {rows.map(person=>{
      const manager=rows.find(row=>row.id===person.parentId)
      return <button key={person.id} className={manager?'report':'lead'} onClick={()=>enter(person)}>
        <Persona p={person} size={40}/>
        <span>
          <strong dir="auto">{person.name}</strong>
          <small>{manager?<>{en?'Reports to ':'כפיפות אל '}<bdi>{manager.name}</bdi></>:(en?'Team lead':'ראש הצוות')}</small>
          <span dir="auto">{en?person.role:fixtureLabel(person.role)}</span>
        </span>
      </button>
    })}
  </div>
}
