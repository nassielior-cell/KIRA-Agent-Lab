// SPDX-License-Identifier: MPL-2.0
import {Fragment,type ReactNode} from 'react'
import {markdown38} from './data38'
import './TeamView59.css'

type Status='no_reply'|'unverified'|'answered'|'unavailable'|'unauthorized'|'registered'|'disabled'|'test'|'no_signal'|'working'|'waiting'|'answering'
type Member={id:string,name:string,state:Status,detail?:string,assigned59?:{key:string,he:string,en:string}[],translation59?:{language:'en'|'he',text:string}}
export type TeamAnswer={observedAt?:string,kind:'directory'|'roles'|'interview'|'activity',layout:'table'|'list',english:boolean,rows:Member[],hidden:Member[],originalOnly59?:number,imageContext?:boolean,reformatted?:boolean}

export function TeamView59({view,avatar}:{view:TeamAnswer,avatar:(id:string,name:string)=>ReactNode}){
 const {english:en,kind,rows,hidden}=view
 const L=(he:string,english:string)=>en?english:he
 const statuses:Record<Status,string>={
  registered:L('מרשם','Registry'),answered:L('השיב','Replied'),unavailable:L('לא זמין','Unavailable'),
  no_reply:L('לא השיב לאחר קריאת התפקיד','No reply after role lookup'),unverified:L('תשובה לא מאומתת','Unverified response'),
  unauthorized:L('ללא הרשאה לפנייה','No permission to contact'),test:L('ניסוי','Test'),disabled:L('מושבת','Disabled'),
  answering:L('עונה לשאלה זו','Answering this question'),
  no_signal:L('אין אירוע עבודה מאומת','No verified work event'),waiting:L('בהמתנה','Waiting'),working:L('בביצוע','Working')
 }
 const title={directory:L('צוות KIRA','KIRA team'),roles:L('תחומי אחריות','Responsibilities'),interview:L('תשובות הצוות','Team replies'),activity:L('פעילות בזמן המענה','Activity at reply')}[kind]
 const n=rows.filter(p=>p.state==='answered').length
 const icon=(p:Member)=>avatar(p.id,p.name)??<span title={L('הדמות אינה זמינה','Avatar unavailable')}>—</span>
 const content=(p:Member)=>{
  const note=p.translation59
  if(!p.detail)return null
  if(!note||note.language!==(en?'en':'he'))return <bdi dir="auto">{p.detail}</bdi>
  return <><bdi dir="auto">{note.text}</bdi>
   <details><summary>{L('תרגום מקומי · הצגת המקור','Local translation · Show original')}</summary>
    <bdi dir="auto">{p.detail}</bdi></details></>
 }
 const tools=(p:Member)=>p.assigned59?.length?<div style={{fontSize:'.9em'}}>
  {p.assigned59.map((item,i)=><Fragment key={item.key}>{i>0?' · ':''}<bdi>{L(item.he,item.en)}</bdi></Fragment>)}
 </div>:null
 const withTools=kind==='interview'&&rows.some(p=>p.assigned59?.length)
 const scope=L('כלים לפי המרשם · בכפוף לאישור','Tools on record · subject to approval')
 const description=(p:Member)=><>{content(p)}{(kind==='interview'||!p.detail)&&<small data-state={p.state}>{p.state==='unavailable'&&p.detail?L('לא זמין','Unavailable'):statuses[p.state]}</small>}</>
 const count=kind==='activity'
  ?view.observedAt?<time dir="ltr" dateTime={view.observedAt} title={view.observedAt}>{view.observedAt.slice(0,19).replace('T',' · ')}</time>
    :L('אין זמן תצפית מאומת','No verified timestamp')
  :kind==='interview'?L(n+' השיבו',n+' replied'):L('לפי המרשם','From registry')
 // Only fold repeated, detail-free absence states. Keep replies and failures in view.
 const collapsible:Status[]=kind==='interview'?['unauthorized']:kind==='activity'?['no_signal']:[]
 const groups=(view.layout==='list'||withTools)?collapsible.map(state=>({
  state,members:rows.filter(p=>!p.detail&&p.state===state)
 })).filter(group=>group.members.length>1):[]
 const primary=groups.length?rows.filter(p=>p.detail||!groups.some(g=>g.state===p.state)):rows
 const list=(members:Member[])=><ul>{members.map(p=><li key={p.id}>{icon(p)}<div><bdi>{p.name}</bdi>
      {kind!=='directory'&&<div>{description(p)}{withTools&&tools(p)}</div>}</div></li>)}</ul>
 return <section className="staff59" dir={en?'ltr':'rtl'} lang={en?'en':'he'} aria-label={title}>
  <div className="staffHead59"><strong>{title}</strong><small>{count}</small></div>
  {view.imageContext&&<small>{L('דמויות מהמרשם · ללא חילוץ מהצילום','Registry avatars · not extracted from the image')}</small>}
  {!!view.originalOnly59&&<small>{L('מוצגים במקור בלבד','Original only')} · {view.originalOnly59}</small>}
  {view.reformatted&&<small>{L('לפי התשובה הקודמת','From the previous reply')}</small>}
  {withTools&&view.layout==='list'&&<small>{scope}</small>}
  {rows.length===0?<div>{L('אין חברי צוות פעילים','No active team members')}</div>:
    view.layout==='table'?<div className="staffScroll59"><table aria-label={title}>
      <thead><tr><th scope="col">{L('דמות','Avatar')}</th><th scope="col">{L('שם','Name')}</th>
        {kind!=='directory'&&<th scope="col">{kind==='activity'?L('מצב','Status'):L('תפקיד ומקור','Role and source')}</th>}{withTools&&<th scope="col">{scope}</th>}</tr></thead>
      <tbody>{primary.map(p=><tr key={p.id}><td>{icon(p)}</td><th scope="row"><bdi>{p.name}</bdi></th>
       {kind!=='directory'&&<td>{description(p)}</td>}{withTools&&<td>{tools(p)??'—'}</td>}</tr>)}</tbody>
    </table></div>:
    primary.length>0&&list(primary)}
  {groups.map(({state,members})=><details key={state}>
        <summary data-state={state}>{statuses[state]} · {members.length}</summary>
        {list(members)}
      </details>)}
  {withTools&&hidden.length>0&&(['disabled','test'] as const).map(state=>{
    const people=hidden.filter(p=>p.state===state)
    return people.length>0&&<details key={state}><summary>{statuses[state]} · {people.length}</summary>{list(people)}</details>
  })}
  {!withTools&&hidden.length>0&&<details><summary>{L('ניסוי ומושבתים','Test and disabled')} · {hidden.length}</summary>
   <ul>{hidden.map(p=><li key={p.id}>{icon(p)}<bdi>{p.name}</bdi><small>{statuses[p.state]}</small></li>)}</ul></details>}
 </section>
}

export function Reflow59({text,render}:{text:string,render?:(row:string)=>ReactNode}){
 const parsed=markdown38(text)
 if(!parsed)return <div className="reflow59">{text.split(/\n+/).filter(Boolean).map((row,i)=><div dir="auto" key={i}>{render?render(row):row}</div>)}</div>
 const {table:[fields,...records],before,after}=parsed
 return <>
  {before&&<div dir="auto">{before}</div>}
  <div className="reflow59" role="list" dir="auto">
   {records.map((record,i)=><div role="listitem" key={i}>
    <dl style={{margin:0,display:'grid',gridTemplateColumns:'fit-content(44%) minmax(0,1fr)',gap:'.18rem .85rem',alignItems:'baseline'}}>
     {fields.map((field,j)=><Fragment key={j}>
      <dt style={{fontWeight:600}}>{field}</dt>
      <dd style={{margin:0}}><bdi>{record[j]}</bdi></dd>
     </Fragment>)}
    </dl>
   </div>)}
  </div>
  {after&&<div dir="auto">{after}</div>}
 </>
}
