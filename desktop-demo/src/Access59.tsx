// SPDX-License-Identifier: MPL-2.0
import {useState} from 'react'

type Who={id:string,name:string}
type Mode='once'|'task'|'chat'|'agent'|'team'|'block'|'ask'|'deny'|'missing'|'confirm'|'revoke'
type Rule={scope:string,actor:string,action:string,resource:string[],service:string,account:string,members:string[]}
export type Offer59=Rule&{options:Mode[],clarify?:boolean,state:Mode}
export type Panel59={version:number,rules:(Rule&{id:string,mode:Mode,at:string})[],events:{at:string,scope:string,actor:string,action:string,mode:Mode}[]}
type Props={people:Who[],en:boolean,waiting:boolean,act:(op:string,details:Record<string,unknown>)=>void}
function label(mode:Mode,en:boolean){
 const names:Record<Mode,[string,string]>={
  once:['אפשר פעם אחת','Allow once'],task:['רק למשימה הזו','This task only'],chat:['רק לשיחה הזו','This chat only'],
  agent:['תמיד לסוכן הזה','Always for this agent'],team:['לצוות המורשה','For this team'],block:['חסום תמיד','Always block'],
  ask:['שאל בכל פעם','Ask every time'],deny:['לא הפעם','Not this time'],missing:['ממתין להחלטה','Decision required'],
  confirm:['אישור נדרש','Confirmation required'],revoke:['ביטול הרשאה','Revoke']
 }
 return names[mode]?.[en?1:0]??mode
}
const who=(id:string,people:Who[])=>people.find(p=>p.id===id)?.name||id
function purpose(action:string,en:boolean){
 return action==='registry.self'?(en?'Ask for registered roles':'בקשת תפקידים רשומים'):action
}
function Resource({rule,en,people}:{rule:Rule,en:boolean,people:Who[]}){
 return <div style={{overflowWrap:'anywhere'}}><bdi>{who(rule.actor,people)}</bdi> · {purpose(rule.action,en)}
 <div>{rule.resource.map(id=><bdi key={id} style={{marginInlineEnd:10}}>{who(id,people)}</bdi>)}</div>
 <small>{rule.service==='registry'&&rule.account==='local'?(en?'Local team only · No messages, files or accounts shared':'צוות מקומי בלבד · בלי שיתוף ההודעה, קבצים או חשבונות'):<bdi>{rule.service} · {rule.account}</bdi>}</small>
 </div>
}

export function AccessPanel59({panel,sessionId,people,act,en,waiting}:{panel?:Panel59,sessionId?:string}&Props){
 const [query,search]=useState('')
 const names=(ids:string[])=>ids.map(id=>who(id,people)).join(' · ')
 const q=query.toLowerCase().trim()
 if(!panel||!sessionId)return <p role="status">{en?'Permissions unavailable':'הרשאות אינן זמינות'}</p>
 const rules=panel.rules.filter(r=>[r.actor,r.account,r.action,r.service,...r.resource,...r.members,names([r.actor,...r.resource,...r.members]),purpose(r.action,en),label(r.mode,en)].join(' ').toLowerCase().includes(q))
 const edit=(ruleId:string,mode:Mode,member?:string)=>act('desk31',{cmd:'policy59',mode,member,sessionId,version:panel.version,ruleId})
 return <section dir={en?'ltr':'rtl'} style={{padding:12,textAlign:'start'}}>
  <h3>{en?'Team permissions':'הרשאות צוות'}</h3>
  <input type="search" value={query} aria-label={en?'Filter permissions':'סינון הרשאות'} onChange={e=>search(e.target.value)}
    placeholder={en?'Agent, service, account, action or resource':'סוכן, שירות, חשבון, פעולה או משאב'}/>
  {!rules.length&&<p>{en?'No matching rules':'אין הרשאות תואמות'}</p>}
  {rules.map(r=><div key={r.id} style={{paddingBlock:10,borderBottom:'1px solid #8885'}}>
   <Resource rule={r} people={people} en={en}/>
   <small>{label(r.mode,en)} · {r.at.slice(0,16).replace('T',' ')}</small>
   {r.mode==='team'&&<details><summary>{names(r.members)}</summary>
    {r.members.map(id=><div key={id}><bdi>{who(id,people)}</bdi>
     <button disabled={waiting} onClick={()=>edit(r.id,'block',id)}>{en?'Exclude':'החרגה'}</button></div>)}</details>}
   <div className="kline">
   {r.mode!=='team'&&r.mode!=='block'&&r.mode!=='ask'&&<button disabled={waiting} onClick={()=>edit(r.id,'ask')}>{label('ask',en)}</button>}
   {r.mode!=='team'&&r.mode!=='block'&&<button disabled={waiting} onClick={()=>edit(r.id,'block')}>{label('block',en)}</button>}
   <button disabled={waiting} onClick={()=>edit(r.id,'revoke')}>{r.mode==='block'||r.mode==='ask'?(en?'Remove exception · team rule may apply':'הסר חריג · ייתכן שכלל צוות יחול'):label('revoke',en)}</button>
   </div>
  </div>)}
  <details><summary>{en?'Recent decisions · up to 40':'החלטות אחרונות · עד 40'}</summary>
   {panel.events.filter(x=>!q||rules.some(r=>r.scope===x.scope)||who(x.actor,people).toLowerCase().includes(q)).map((x,i)=>
    <div key={i}><bdi>{x.at.slice(0,19).replace('T',' ')}</bdi> · <bdi>{who(x.actor,people)}</bdi> · {purpose(x.action,en)} · {label(x.mode,en)}</div>)}
  </details>
 </section>
}

export function AccessCard59({id,offer,actor,panel,sessionId,...props}:Props&{id:string,offer:Offer59,actor:string,panel?:Panel59,sessionId?:string}){
 const {en,waiting,act,people}=props
 const mine=actor===offer.actor
 const modes=offer.clarify?offer.options.filter(x=>x==='once'||x==='block'):offer.options
 const decide=(m:Mode)=>act(m==='deny'||m==='block'?'deny':'approve',{id,scope59:m})
 return <div className="kpermit" id="kira-approval" role="group" tabIndex={-1} dir={en?'ltr':'rtl'}
  aria-label={en?'Permission request':'בקשת הרשאה'} style={{maxHeight:'min(55vh,420px)',overflowY:'auto'}}>
  <div style={{width:'100%',textAlign:'start'}}>
   <b>{offer.clarify?(en?'Confirm these recipients for this request':'אישור הנמענים לבקשה הזו'):(en?'Permission request':'בקשת הרשאה')}</b>
   <Resource rule={offer} en={en} people={people}/>
   <small>{en?'Valid for 2 minutes. Persistent choices apply only to this action and these recipients until revoked.':'בתוקף לשתי דקות. בחירה קבועה תחול רק על הפעולה והנמענים האלה עד לביטול.'}</small>
   {offer.state==='confirm'&&<p>{en?'Confirmation required each time':'נדרש אישור בכל פעם'}</p>}
   {!mine&&<p>{en?'Return to the requesting agent':'חזרו לסוכן המבקש'}</p>}
   <div className="kline" style={{flexWrap:'wrap'}}>
    {modes.filter(m=>m!=='block').map(m=><button key={m} disabled={waiting||!mine} onClick={()=>decide(m)}>{label(m,en)}</button>)}
    <button disabled={waiting} onClick={()=>decide('deny')}>{label('deny',en)}</button>
    {modes.includes('block')&&<button disabled={waiting||!mine} onClick={()=>decide('block')}>{label('block',en)}</button>}
   </div>
   {mine&&<details><summary>{en?'Manage permissions':'ניהול הרשאות מתקדם'}</summary>
    <AccessPanel59 {...props} panel={panel} sessionId={sessionId}/></details>}
  </div>
 </div>
}
