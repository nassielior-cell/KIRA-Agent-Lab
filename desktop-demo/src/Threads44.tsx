// SPDX-License-Identifier: MPL-2.0
import {fixtureLabel} from './small'
import {Mark45} from './Brand45'
import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,Clock,Paperclip,Square,RefreshCw,Check,OctagonAlert,Radio} from 'lucide-react'
import {Persona} from './live33'
import {Dots45,Mode45} from './Motion45'
type Event44={job:string,run:string,seq:number,at:string,src:string,dst:string,body:string,kind:string,state:string}
export type Page44={events:Event44[],more:boolean,problem:boolean}
type Member={id:string,name:string,color:string,shape:string,role:string,active:boolean}
type Props={job44?:string,historyJob?:string,en:boolean,profiles:Member[],busy:boolean,act:(op:string,data?:Record<string,unknown>)=>void,edit:(text:string,key:string)=>void,events:Event44[],openable?:string[],problem:boolean,locked:boolean}
const kinds:Record<string,string>={legacy:'רישום קודם',task:'משימה',request:'הקצאה',route:'ניתוב',tool:'כלי',reply:'תשובה',error:'שגיאה',result:'תוצר',resume:'חידוש',note:'הערה',artifact:'תוצר מאומת',file:'קובץ',repair:'תיקון',approval:'החלטה',dependency:'תלות',schedule:'שינוי תזמון'}
const states:Record<string,string>={verified:'אומת',done:'בוצע',returned:'התקבל',running:'ממתין',failed:'נכשל',pending:'בהמתנה',completed:'הושלם',stopped:'נעצר',recorded:'מקומי',partial:'חלקי',error:'שגיאה',blocked:'חסום',interrupted:'הופסק',waiting:'בהמתנה'}
const labels:Record<string,string>={user:'משתמש',router:'נתב',tool:'כלי',thread:'שרשור'}
const scheduleActions:Record<string,[string,string]>={
 pause:['המשימה הושהתה','Task paused'],resume:['התזמון חודש','Schedule resumed'],cancel:['המשימה בוטלה','Task cancelled'],
 transfer:['האחריות הועברה','Reassigned'],edit:['המועד נערך','Time changed'],run:['הוזמנה הפעלה מיידית','Immediate run requested']
}
function eventLabel44(event:Event44,en:boolean,name:(id:string)=>string){
 if(event.kind!=='schedule')return en?event.body:fixtureLabel(event.body)
 const missing=en?'Schedule change · details unavailable':'שינוי תזמון · הפרטים לא זמינים'
 try{
  const change=JSON.parse(event.body)
  const op=change?.operation
  if(typeof op!=='string'||!Object.hasOwn(scheduleActions,op))return missing
  const label=scheduleActions[op][Number(en)]
  const changeText=(first:string,second:string)=>label+(en?' · From '+first+' to '+second:' · מ־'+first+' ל־'+second)
  if(op==='transfer')return typeof change.from==='string'?changeText(name(change.from),name(event.dst)):missing
  if(op==='edit'||op==='run'){
   if(!Number.isSafeInteger(change.before)||!Number.isSafeInteger(change.due))return missing
   const format=new Intl.DateTimeFormat(en?'en-GB':'he-IL',{timeZone:'Asia/Jerusalem',dateStyle:'short',timeStyle:'medium'})
   return changeText(format.format(change.before*1000),format.format(change.due*1000))+' · Asia/Jerusalem'
  }
  return label
 }catch{return missing}
}
export function Threads44({job44,historyJob,openable,en,profiles,busy,act,edit,events,problem,locked}:Props){
 const t=(he:string,english:string)=>en?english:he
 const [focus,select]=useState(''),[who,person]=useState(''),[kind,choose]=useState(''),[q,query]=useState(''),[date,from]=useState(''),[until,to]=useState(''),[live,only]=useState(false)
 const [page,move]=useState(0)
 const current=useRef('')
 const groups=new Map<string,Event44[]>()
 for(const x of events){const a=groups.get(x.job)||[];a.push(x);groups.set(x.job,a)}
 function name(id:string){return profiles.find(a=>a.id===id)?.name||(en?id:labels[id])||id}
 function actor(id:string,wait=false){const p=profiles.find(x=>x.id===id);return <span>{p&&<Persona p={p} size={26} mode={wait?'work':'idle'}/>} <bdi>{name(id)}</bdi></span>}
 function pending(rows:Event44[]){
   const open=new Map<string,Event44>()
   for(const x of rows){
     if(x.kind==='request')open.set(x.run,x)
     if(['reply','error'].includes(x.kind))open.delete(x.run)
     if(x.kind==='result')open.clear()
   }
   return [...open.values()]
 }
 const sorted=[...groups.entries()].sort((a,b)=>b[1].at(-1)!.seq-a[1].at(-1)!.seq)
 const term=q.trim().toLowerCase()
 const start=date?Date.parse(date):-Infinity
 const end=until?Date.parse(until)+60000:Infinity
 const filtered=sorted.filter(([key,rows])=>{
  if(live&&(!busy||key!==job44))return false
  // The original task belongs to the thread. Its author need not be the worker.
  const matchesTask=!term||key.toLowerCase().includes(term)||rows.some(x=>
   (x.kind==='task'||x.kind==='legacy'&&x.src==='user')&&x.body.toLowerCase().includes(term))
  // Participant, event type and time must match one event, not unrelated siblings.
  return rows.some(x=>{
   if((who&&x.src!==who&&x.dst!==who)||(kind&&x.kind!==kind))return false
   if(date||until){
    const at=Date.parse(x.at)
    if(!(at>=start&&at<end))return false
   }
   return matchesTask||[eventLabel44(x,en,name),name(x.src),name(x.dst)].join(' ').toLowerCase().includes(term)
  })
 })
 useEffect(()=>{move(0);select('')},[who,kind,q,date,until])
 // A history link is never the source of live activity. With no active
 // matching event there is no target for a reply, even after a click.
 const target=historyJob||job44
 const initial=target&&filtered.some(([k])=>k===target)&&page===0?target:''
 const key=live?(filtered[0]?.[0]||''):(focus||initial||filtered[page*20]?.[0]||'')
 const rows=groups.get(key)||[]
 current.current=key
 const task=rows.find(x=>x.kind==='task'||x.kind==='legacy'&&x.src==='user')
 const wait=busy&&job44===key?pending(rows):[]
 const title=(x:Event44[])=>x.find(r=>r.kind==='task'||r.kind==='legacy'&&r.src==='user')?.body||(x[0]?eventLabel44(x[0],en,name):'—')
 const whoList=Array.from(new Set(events.flatMap(x=>[x.src,x.dst])))
 return <section className="threads44" dir={en?'ltr':'rtl'}>
 <div className="kline"><Radio size={18}/><h2>{t('תקשורת בין סוכנים','Agent communication')}</h2>
 <button aria-pressed={!live} onClick={()=>only(false)}>{t('היסטוריה','History')} · {groups.size}</button>
 <button aria-pressed={live} onClick={()=>{move(0);only(true)}}>{en?'Live':'פעילות'} {busy?'●':'○'}</button>
 {busy&&<button onClick={()=>act('stop')}><Square size={14}/>{t('עצירת המשימה הפעילה','Stop current task')}</button>}</div>
 {problem&&<strong role="alert">{t('חלק מהאירועים לא נשמרו','Journal incomplete')}</strong>}
 <div className="filters44">
 <input type="search" value={q} onChange={e=>query(e.target.value)} placeholder={t('משימה, תוכן או מזהה','Task, text or ID')}/>
 <select aria-label={t('סוכן','Agent')} value={who} onChange={e=>person(e.target.value)}><option value="">{t('כולם','All participants')}</option>{whoList.map(x=><option value={x} key={x}>{name(x)}</option>)}</select>
 <select aria-label={t('סוג אירוע','Event type')} value={kind} onChange={e=>choose(e.target.value)}><option value="">{t('כל האירועים','All events')}</option>{Object.entries(kinds).map(([k,v])=><option key={k} value={k}>{en?k:v}</option>)}</select>
 <label>{t('מ־','From')} <input type="datetime-local" value={date} onChange={e=>from(e.target.value)}/></label><label>{t('עד','To')} <input type="datetime-local" value={until} onChange={e=>to(e.target.value)}/></label></div>
 <div className="columns44"><section><div className="kline">{filtered.length===1?t('שרשור אחד','1 thread'):filtered.length+' '+t('שרשורים','threads')}<button disabled={!page} onClick={()=>{select('');move(page-1)}}>−</button>{page+1}<button disabled={(page+1)*20>=filtered.length} onClick={()=>{select('');move(page+1)}}>+</button></div>
 {filtered.slice(page*20,page*20+20).map(([k,ev])=>{
 // Notes and links to later work never change the outcome of this job.
 const previous=ev.filter(x=>x.kind==='result'||x.kind==='resume').at(-1)??ev.filter(x=>x.kind!=='note').at(-1)??ev[0],n=pending(ev).length
 const denial=previous.state==='pending'?ev.filter(x=>x.seq>previous.seq&&x.kind==='approval'&&x.src==='user'&&['deny','expired'].includes(x.body)).at(-1):undefined
 const last=denial?{...denial,state:'blocked'}:previous
 return <button className="thread44" key={k} aria-pressed={k===key} onClick={()=>{if(!live)select(k)}}>
 <b dir="auto">{title(ev).slice(0,94)}</b>
 <small>{last.at.slice(0,16).replace('T',' ')} · {busy&&job44===k&&n?n+' ↔':last.kind==='legacy'?t('ארכיון','Archive'):last.state==='running'&&(!busy||job44!==k)?t('אין אישור סיום','Unconfirmed'):en?last.state:states[last.state]||last.state}</small></button>})}
 </section>
 {rows.length?<section className="chain44" key={key}>
 <div className="kline"><bdi>#{key.slice(0,9)}</bdi> · {rows.length} {t('אירועים','events')} <small>{t('רישום ישן עלול להיות חלקי','Older records may be incomplete')}</small></div>
 {wait.length>0&&<div className="kline">{wait.map(x=><strong key={x.seq}><Clock size={14}/> {name(x.src)} {en?'→':'←'} {actor(x.dst,true)}</strong>)}</div>}
 {rows.map(x=><details className="event44" key={x.seq} open={['failed','blocked','error'].includes(x.state)||x.kind==='result'}>
 <summary>{['failed','blocked','error'].includes(x.state)?<OctagonAlert size={15}/>:x.state==='running'?<Clock size={14}/>:<Check size={14}/>}
 <b>{x.kind==='tool'?<Mark45 id={x.body} kind={x.body.startsWith('mcp.')?'MCP':'Tools'} size={16}/>:null} {en?x.kind:kinds[x.kind]||x.kind}</b>{actor(x.src)}<ArrowLeft size={14} style={{transform:en?'rotate(180deg)':''}}/>{actor(x.dst)}<small>{x.at.slice(11,19)} · {x.state==='running'?(x.kind==='request'?(wait.some(w=>w.run===x.run)?t('ממתין','Waiting'):t('נשלח','Sent')):t('התחלה','Started')):en?x.state:states[x.state]||x.state}</small></summary>
 <pre dir="auto">{eventLabel44(x,en,name)}</pre>
 {x.kind==='dependency'&&groups.has(x.body)&&<button onClick={()=>{only(false);select(x.body)}}>{t('מעבר למשימה קשורה','Open related task')}</button>}
 <small dir="ltr">{x.at} · {x.run.slice(0,10)}</small></details>)}
 </section>:<p>{t('אין שרשור מתאים','No matching thread')}</p>}</div></section>
}
export type Pulse54={agent?:string,job?:string,scheduled?:boolean,task?:string,approval?:boolean,stage:string,finished?:boolean,problem?:boolean,events:Event44[]}
