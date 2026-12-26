// SPDX-License-Identifier: MPL-2.0
import type {Page44} from './Threads44'
import type {Report} from './review'

// Scenario clock and fictional messages. This journal never reads desktop history.
export function journal(r:Report, step:number, en:boolean, approval:string|null) {
  const t=(a:string,b:string)=>en?a:b
  const events:Page44['events']=[]
  const add=(at:number,src:string,dst:string,kind:string,state:string,body:string)=>{
    const run=kind==='request'?dst:src
    events.push({job:'lights',run,seq:events.length+1,at:'2026-12-01T13:00:'+String(at).padStart(2,'0'),src,dst,kind,state,body})
  }
  add(0,'user','lead','task','recorded',t('Compare four quotes for 24 lights','השוואת ארבע הצעות עבור 24 מנורות'))
  if(step>=1){
    add(1,'lead','inbox','request','running',t('Check event constraints','בדיקת דרישות האירוע'))
    add(1,'lead','quotes','request','running',t('Calculate totals','חישוב המחירים'))
  }
  if(step>=3){
    add(7,'inbox','lead','reply','returned',t('Due in '+r.deadline+' days. Minimum 8 h.','תוך '+r.deadline+' ימים. לפחות 8 שעות.'))
    add(7,'quotes','lead','reply','returned',r.rows.map(row=>row.name+' · $'+row.total).join('\n'))
    add(8,'lead','review','request','running',t('Verify both findings against the messages','אימות הממצאים מול הודעות המקור'))
  }
  if(step>=4) add(13,'review','lead','reply','verified',r.fixes?
    t('Corrected Luma Bay from on time to late.','תיקון זמן האספקה של Luma Bay לאיחור.'):
    t('Luma Bay meets the deadline.','ההצעה של Luma Bay עומדת במועד.'))
  if(step===6) add(20,'lead','user','result','completed',r.best?r.best.name+' · $'+r.best.total:t('No confirmed match','אין התאמה מאומתת'))
  if(approval) add(21,'user','lead','approval','recorded',approval==='approved'?t('Approved locally','אושר מקומית'):t('Held for changes','ממתין לשינויים'))
  return events
}
