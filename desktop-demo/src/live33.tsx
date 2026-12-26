// SPDX-License-Identifier: MPL-2.0
import {memory as localStorage} from './memory'
import {flowNote59,flowTitle59,flowStep59,useCopy46,useEnglish46} from './Copy46'
import {useLife45,contours45,waitingOn45,activity45} from './Motion45'
import {Mark45} from './Brand45'
import {useId,useEffect,useState,type ReactNode} from 'react'
import {motion,MotionConfig} from 'motion/react'
import {Activity,ArrowDownLeft,Check,ChevronDown,CircleAlert,Clock3,FileCheck2,FolderOpen,GitBranch,Radio,ShieldCheck,Square,Timer,UserRoundCheck,UsersRound} from 'lucide-react'

type TeamState=import('./fixture').TeamState
type Org={totals:{who:string,n:number,tokens:number}[],watch?:{id:string,state:string,events:{status:string,owner:string,deps:string[],task:string,start:string}[]}}
type Person={texture45?:string,movement45?:string,history?:{outcome?:string,prompt:string,model?:string,events40?:{who:string,id:string,at?:string,state:string,tools:number,model?:string}[]}[],eyes?:string,style44?:string,id:string,name:string,color:string,shape:string,active:boolean,parentId?:string,role:string,route?:{provider?:string,model:string}}
type Connection={quota?:{used_percent:number,reset_at:number},checked:string}
export type Lab={job:string,title:string,kind:string,stage:string,updated:string,archived:boolean,admitted:boolean,error?:string,criterion:string,files:string[],screen?:string,frame?:string,click?:{x:number,y:number},versions:{name:string,rejected:string[]}[]}
type S={pulse54?:import('./Threads44').Pulse54,runs34?:Run34[],profiles:Person[],busy?:string,ticket?:unknown,org32?:Org,team31?:TeamState,lab33?:Lab[],connections?:Connection,live?:string,status?:string}
type Act=(op:string,data?:Record<string,unknown>)=>void
const roles:Record<string,string>={lead:'חלוקת עבודה',ops:'תפעול',mail:'בדיקת דואר',growth:'ניתוח ובקרה',review:'בדיקת תוצרים',candidate:'מומחה',lab:'כלי מקומי'}
const stages:Record<string,string>={running:'בעבודה',completed:'הושלם',stopped:'נעצר',partial:'נדרשת בדיקה',failed:'נכשל',error:'שגיאה',returned:'החזיר תוצר',paused:'מושהה',waiting:'ממתין לבחירה',interrupted:'נקטע',cancelled:'בוטל',watch:'מקומי'}
const L='kira-lead',O='demo-reviewer',G='demo-qa'
const name=(id:string)=>({[L]:'Lead',[O]:'Reviewer',[G]:'Quality'}[id]||'ניסיון')
const fmt=(v:number)=>v.toLocaleString('en-US')
const stamp=(x:string)=>new Date(x).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit',second:'2-digit'})
export function Persona({p,size,mode:hint='idle',stageOnly=false}:{p:Person,size:number,mode?:string,stageOnly?:boolean}){
 const {ref,mode,pose,paused,tap,speed,touch,label}=useLife45(p,size,hint,stageOnly)
 const texture=p.texture45||'satin'
 const speaking=mode==='speak',busy=mode==='work',wait=mode==='wait'||mode==='approval',bad=mode==='error',think=mode==='think'
 const gid='glow'+useId().replace(/[^a-z0-9]/gi,'')
 const eyes=p.eyes||'oval',style=p.style44||'quiet'
 const happy=tap==='smile'||mode==='success'&&!tap
 const closed=(pose.blink&&!paused&&!tap)||tap==='blink'
 const h=closed?.46:tap==='surprise'?6.6:tap==='squint'?1.45:bad?2.4:think?3.9:wait?3.75:eyes==='dots'?3:busy?4.65:5.15
 const rgb=[1,3,5].map(i=>parseInt(p.color.slice(i,i+2),16))
 const ink=rgb[0]*.299+rgb[1]*.587+rgb[2]*.114<105?'#fff':'#1e1729'
 const contours:Record<string,string>={
 ...contours45,
 circle:'M26 3a23 23 0 1 0 .01 0Z',
 squircle:'M26 4C44 3 49 9 48 27S43 49 24 48 3 44 4 24 10 4 26 4Z',
 pill:'M18 9H34A17 17 0 0 1 34 43H18A17 17 0 0 1 18 9Z',
 drop:'M23 4Q26 0 29 4C34 11 45 20 45 31C45 55 7 55 7 31Q7 21 23 4Z',
 cloud:'M14 44C-2 44 -3 22 9 20C7 4 28 -1 34 12C48 8 53 33 46 40Q42 45 31 44Z',
 hexagon:'M17 6Q26 1 35 6L43 11Q49 14 48 25L47 34Q47 39 36 45Q26 51 16 45L9 41Q3 38 4 27L5 18Q6 11 17 6Z',
 triangle:'M16 10Q26 -4 36 10L47 31Q55 48 33 47H15Q-3 47 4 31Z',
 blob:'M6 17C9 4 23 2 31 7C43 3 53 17 47 28C52 42 35 52 24 46C9 53 -3 38 5 28Q2 24 6 17Z'}
 const low=['drop','triangle','foam','mist'].includes(p.shape)
 return <span ref={ref} className={'avatar43 face45 '+mode+(paused?' paused45':'')} title={p.name+' · '+label} data-life={mode} data-motion={p.movement45||'steady'} data-touch={tap} data-idle={paused?'':pose.idle} onPointerDown={touch} onClick={e=>{if(e.detail===0)touch()}} style={{width:size,height:size,'--beat45':speed} as React.CSSProperties}>
 <span className="gesture45"><span className="body45">
 <svg viewBox="0 0 52 52" aria-label={p.name+' · '+label} style={paused?undefined:{transform:'rotate('+(pose.r+(think?-9:wait?6:0))+'deg) scale('+(1+pose.y*.014)+')'}} >
 <defs><radialGradient id={gid} cx=".33" cy=".17" r={texture==='glass'?".68":".88"}>
 <stop stopColor="white" stopOpacity={texture==='glass'?.58:style==='candy'?.38:.17}/><stop offset=".55" stopColor="white" stopOpacity="0"/><stop offset="1" stopColor="#37064d" stopOpacity=".08"/></radialGradient>
 {texture==='grain'&&<pattern id={gid+'grain'} width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".62" fill={ink} opacity=".14"/></pattern>}
 {texture==='silk'&&<linearGradient id={gid+'silk'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity="0"/><stop offset=".42" stopColor="#fff" stopOpacity=".32"/><stop offset=".65" stopColor="#fff" stopOpacity=".02"/><stop offset="1" stopColor="#111" stopOpacity=".16"/></linearGradient>}
 </defs>
 <g opacity={p.active?1:.6}><path d={contours[p.shape]||contours.circle} fill={p.color}/>
 <path d={contours[p.shape]||contours.circle} fill={texture==='matte'?'none':'url(#'+gid+(['grain','silk'].includes(texture)?texture:'')+')'} stroke="#fff" strokeOpacity=".25" strokeWidth=".7"/>
 {style==='soft'&&<path d="M15 12q4-3 9-3" stroke="#fff" strokeWidth="1.65" opacity=".4" strokeLinecap="round" fill="none"/>}
 {style==='candy'&&<ellipse cx="17" cy="15" rx="3.8" ry="1.8" fill="white" opacity=".6" transform="rotate(-34 17 15)"/>}
 <g transform={low?'translate(5 8) scale(.8)':style==='quiet'||style==='soft'?'translate(0 2)':'translate(0 1)'}>
 <g className="gaze45"><g className={'pupils43 '+(speaking?'talk44':'')} style={{transform:'translate('+(paused?0:pose.x)+'px,'+(paused?0:pose.y-(think?3:0))+'px)'}}>

 {[18.5,33.5].map((cx,i)=><g key={cx} transform={'rotate('+(bad?(i?-19:19):0)+' '+cx+' 24)'}>
 {(happy||eyes==='joy'&&mode==='idle'&&!tap)&&!closed?<path d={'M'+(cx-3)+' 25q3-6 6 0'} stroke={ink} fill="none" strokeWidth="2.6" strokeLinecap="round"/>:<>
 <ellipse cx={cx} cy={24} rx={tap==='surprise'?4:eyes==='bright'?3.65:eyes==='dots'?2.95:2.72} ry={h} fill={ink}/>
 {!closed&&eyes==='bright'&&h>3&&<circle cx={cx-.9} cy="22.5" r="1.24" fill={ink==='#fff'?p.color:'white'}/>}</>}</g>)}
 {style==='quiet'||style==='soft'?null:speaking?<ellipse className="voice43" cx="26" cy="32" rx="3" ry="2.3" fill={ink}/>:<path d={bad?'M23 33Q26 29 29 33':wait||think?'M24 32h4':style==='calm'?'M24 31q2 1 4 0':'M22.7 30Q26 34.5 29.3 30'} stroke={ink} strokeWidth="1.7" strokeLinecap="round" fill="none"/>}
 </g></g></g></g>
 {busy&&<circle className="ring43" cx="26" cy="26" r="24" stroke="white" fill="none" strokeDasharray="21 130" strokeWidth="2"/>}
 </svg></span></span></span>
}
export function Results33({text,children}:{text:string,children:ReactNode}){
 const ui46=useCopy46()

 if(text.length<460)return <>{children}</>
 const lines=text.replace(/[*#\x60]/g,'').split('\n').map(t=>t.trim()).filter(Boolean)
 return <details open className="result33"><summary><FileCheck2 size={18}/><span><b>{lines[0]?.slice(0,112)}</b><small>{lines.find(x=>x.includes('מוכנות מלאה'))||ui46("הצגת התוצאה המלאה")}</small></span><ChevronDown size={16}/></summary>{children}</details>
}
// A single temporary worker can own several stages. A receipt without a
// node id can be labelled by stage only when that association is unambiguous.
export function workerStage59(nodes:ReadonlyArray<Pick<Node34,'worker'|'label'|'state'>>,who:string,running:boolean){
 const owned=nodes.filter(x=>x.worker===who)
 const labels=[...new Set(owned.filter(x=>!running||x.state==='running').map(x=>x.label))]
 return running||labels.length===1?labels.join(' + '):''
}
function state(s:S){
 const jobs=s.team31?.jobs??[],current=jobs.find(j=>j.state==='running'),watch=s.org32?.watch
 const active=current?.events.filter(x=>x.state==='running')??[]
 const waiting=s.team31?.approvals.filter(x=>x.state==='pending').length??0
 const pending=waiting+(s.ticket?1:0)+(watch?.state==='waiting'?1:0)
 return {jobs,current,watch,active,pending}
}
export function Pulse33({s,go}:{s:S,go:()=>void}){
 const ui46=useCopy46()

 const en=useEnglish46()
 const {current,watch,active,pending}=state(s)
 const modes=activity45(s)
 const visible=s.profiles.filter(p=>modes[p.id]||active.some(e=>e.profile===p.id))
 const paused=watch?.state==='paused'
 const task=current?.q??ui46(watch?.state==='running'?'קטלוג שעונים':s.busy?'משימה פעילה':paused?'שעונים · מושהה':pending?'החלטה ממתינה':'הצוות פנוי')
 return <button className="pulse33" onClick={go}><Radio size={16}/><b>{en?'Live':'פעילות'}</b>{visible.map(p=><Persona key={p.id} p={p} size={24} mode={modes[p.id]||"work"}/>)}<span dir="auto">{current?flowTitle59(task,en):task}</span>
 {!!active.length&&<b>{ui46(roles[active.at(-1)!.role])||ui46("עובד")}</b>}<small>{pending?pending+ui46(" להחלטה"):ui46("אין אישורים פתוחים")}</small><ArrowDownLeft size={15}/></button>
}
export function Live33({s,act,open,quiet}:{s:S,act:Act,open:()=>void,quiet:boolean}){
 const ui46=useCopy46()

 const en=useEnglish46()
 const {jobs,current,watch,active,pending}=state(s)
 const [selected,select]=useState(''),[now,tick]=useState(Date.now()),[hide,conceal]=useState(()=>localStorage.getItem('k33.hide')==='1')
 const live=!!current||!!s.busy||watch?.state==='running'
 useEffect(()=>{if(!live)return;const h=setInterval(()=>tick(Date.now()),1000);return()=>clearInterval(h)},[live])
 const totals=s.org32?.totals??[],calls=totals.reduce((n,v)=>n+v.n,0)
 const team=[L,O,G].map(id=>s.profiles.find(p=>p.id===id)).filter((p):p is Person=>!!p)
 const labs=s.lab33??[]
 const focus=s.profiles.find(a=>a.id===selected)
 const watchEvents=watch?.events??[]
 const ops=watchEvents.filter(x=>x.status==='running'&&watch?.state==='running')
 const remaining=s.connections?.quota?100-s.connections.quota.used_percent:null
 const block=jobs.find(j=>['partial','interrupted','failed'].includes(j.state))
 const last=jobs[0]
 const modes=activity45(s)
 const approver=s.ticket?s.profiles.find(p=>modes[p.id]==='approval'):undefined
 const recent=s.busy?s.profiles.find(x=>x.id===s.busy)?.history?.at(-1):undefined
 const liveTurn=recent?.outcome==='pending'?recent:undefined
 const receipt=liveTurn?.events40||[]
 const actors=receipt.filter(row=>row.state==='running')
 const target=current??(s.busy||s.ticket?undefined:last)
 const currentLab=labs.find(x=>x.job===target?.id)
 const completed=target?.events.filter(e=>e.profile&&e.state==='returned').length??0
 const others=s.profiles.filter(x=>![L,O,G].includes(x.id))
 const runs=s.runs34??[], flow=runs.find(x=>x.job===target?.id)
 const displayWorker=(key:string,running:boolean)=>workerStage59(flow?.nodes.map(x=>({...x,label:flowStep59(x.label,en)}))??[],key,running)||s.profiles.find(p=>p.id===key&&!team.includes(p))?.name||name(key)
 const currentWorkers=(ids:string[])=>[...new Set(ids.filter(Boolean).map(key=>displayWorker(key,true)))]
 const acting=!flow&&active.find(x=>x.role==='candidate')
 const requester=s.ticket?'ממתין לך בצ׳אט':watch?.state==='waiting'?'בחירת דגמים בניהול':pending?'פעולה דורשת אישור':''
 const title=current?.q??(s.ticket?'החלטה ממתינה':s.busy&&liveTurn?(hide?'משימה פרטית':liveTurn.prompt.slice(0,96)):watch?.state==='running'?'קטלוג שעונים':s.busy?'שיחה פעילה':last?.q||'עדיין אין משימות')
 const [offline,mark]=useState(false)
 useEffect(()=>{mark(false);const h=setTimeout(()=>mark(true),35000);return()=>clearTimeout(h)},[s])
 useEffect(()=>{const h=setInterval(()=>{if(!document.hidden)act('state')},15000);return()=>clearInterval(h)},[act])
 function card(p:Person){
   const ev=active.find(x=>x.profile===p.id)
   const run=ops.find(x=>x.owner===({[L]:'Lead',[O]:'Ops',[G]:'Growth'}[p.id]))
   const assigned=actors.find(x=>x.who===p.id)
   const waitingFor=currentWorkers([...actors.map(x=>x.who),...Object.keys(modes).filter(id=>modes[id]==='work')].filter(id=>id!==p.id))
   const direct=s.busy===p.id
   const dependencies=current&&flow&&!ev&&!assigned&&!run&&!direct?waitingOn45(flow.nodes,p.id):[]
   const wait=dependencies.length>0||p.id===L&&ops.length>0||direct&&modes[p.id]==='wait'
   const working=!!(assigned||ev||run||direct||modes[p.id]==='work')
   // An assigned worker may use a different route from the conversation owner.
   const displayModel=assigned?.model??ev?.model??(direct?liveTurn?.model:undefined)??p.route?.model
   const dependency=dependencies.map(x=>flowStep59(x.label,en)).join(' + ')
   const history=jobs.flatMap(j=>j.events).filter(x=>x.profile===p.id)

   const err=!live&&!s.ticket&&history[0]?.state==='failed'
   const start=assigned?.at??ev?.at??run?.start??(wait?current?.start:undefined)
   const status=offline?'אין עדכון':!p.active?'מושבת':approver===p?'ממתין לאישור':err?'נכשל':wait?ui46('ממתין ל־')+(dependency||waitingFor.join(' + ')||currentWorkers(active.map(x=>x.profile||'')).join(' + ')||ops.map(x=>x.owner).join(' + ')):ev?.role==='review'?'בבקרת איכות':ev?.task.includes('תיקון')?'בתיקון':working?'בעבודה':'פנוי'
   const n=totals.filter(x=>x.who===p.id).reduce((a,b)=>a+b.n,0)
   return <motion.button layout={!quiet&&!matchMedia('(max-width: 880px)').matches} key={p.id} className={'agent33 '+(p.id===L?'boss33':'')} aria-pressed={selected===p.id} onClick={()=>select(selected===p.id?'':p.id)} whileTap={quiet?{}:{scale:.975}}>
   <Persona size={49} p={p} mode={err?'error':wait?'wait':modes[p.id]??(working?'work':'idle')}/>
   <span><strong dir="ltr">{team.includes(p)?name(p.id):p.name}</strong><small>{ev?ui46(roles[ev.role]):run?.task??(p.id===L?ui46("ניהול ותיאום"):p.id===O?ui46("בדיקת כמויות"):p.id===G?ui46("בקרת איכות"):p.role.slice(0,34)||ui46("פרופיל נוסף"))}</small></span>
   <span className="status33">{err?<CircleAlert size={13}/>:start?<Timer size={13}/>:<i/>}{ui46(status)}</span>
   <span className="meta33"><span dir="ltr">{displayModel?.toLowerCase().startsWith('qwen')?<Mark45 id="qwen" kind="Models" size={14}/>:p.route?.provider&&!assigned&&!ev&&!direct&&<Mark45 id={p.route.provider} kind="Models" size={14}/>} {displayModel?.split(':')[0]??ui46("מקומי")}</span><span>{n}{n===1?(en?' request':' בקשה'):ui46(" בקשות")}</span>
   {start&&<span>{stamp(start)} · {Math.max(0,Math.floor((now-Date.parse(start))/1000))}{ui46(" שנ׳")}</span>}</span>
   </motion.button>
 }
 return <MotionConfig reducedMotion={quiet?'always':'user'}><div className="wall33">
 <div className="cap33"><span><Activity size={18}/>{ui46(" מרכז פעילות")}</span><span>{offline?ui46("אירועים חסרים · יש לבדוק את החיבור"):live?ui46("עבודה פעילה"):ui46("אין ריצה פעילה")} <i className={live?'on33':''}/></span></div>
 <div className="metrics33">
 <div><UsersRound size={18}/><b>{s.profiles.filter(p=>p.active).length}</b><small>{ui46("פרופילים פעילים")}</small></div>
 <div><UserRoundCheck size={18}/><b>{pending}</b><small>{ui46("ממתינים לך")}</small></div>
 <div><Activity size={18}/><b>{fmt(calls)}</b><small>{ui46("בקשות מצטברות")}</small></div>
 <div><ShieldCheck size={18}/><b>0</b><small>{en?'External calls':'קריאות חיצוניות'}</small></div>
 </div>
 <div className="now33"><span><b>{current||s.busy||s.ticket?ui46("עכשיו"):watch?.state==='running'?ui46("במעבדה"):ui46("עדכון אחרון")}</b>　<bdi>{flow?flowTitle59(title,en):ui46(title)}</bdi></span>
 {live?<button onClick={()=>act('stop')}><Square size={13}/>{ui46(" עצירה")}</button>:<button onClick={open}>{ui46("לפעילות ")}<ArrowDownLeft size={14}/></button>}</div>
 {requester&&<div className="attention33" role="alert"><CircleAlert size={17}/>{approver&&<bdi>{approver.name} · </bdi>}{ui46(requester)}</div>}
 {target&&!s.busy&&!current&&<div className="rail33"><small>{ui46(stages[target.state]??target.state)}</small><span>{flow?<>{progress59(flow)}/{flow.nodes.length}{ui46(" שלבים חזרו")}</>:<>{completed}{en?(completed===1?" response":" responses"):" תגובות"}</>}</span></div>}
 {current&&<div className="rail33" aria-label={ui46("סדר ביצוע")}>
 {current.events.filter(e=>e.profile).slice(-6).map(e=><span key={e.id} data-run={e.state==='running'}>{e.state==='returned'?<Check size={13}/>:e.state==='running'?<Activity size={13}/>:<CircleAlert size={13}/>}{ui46(roles[e.role]||e.role)}</span>)}
 <small>{flow?<>{progress59(flow)}/{flow.nodes.length}{ui46(" שלבים חזרו")}</>:<>{completed}{ui46(" הוחזרו")}</>}</small></div>}
 {!!receipt.length&&<div className="rail33" aria-live="polite">{receipt.map(e=><span key={e.id} data-run={e.state==='running'}>{e.state==='returned'?<Check size={14}/>:e.state==='running'?<Activity size={14}/>:<CircleAlert size={14}/>}{displayWorker(e.who,e.state==='running')} · {e.tools}</span>)}</div>}
 {flow&&<Flow34 people={s.profiles} run={flow} act={act} locked={!!s.busy||!!s.ticket} hide={hide}/>}
 <div className="graph33">{team.map(card)}<span className="line33" aria-hidden/></div>
  {acting&&<div className="now33"><ShieldCheck size={17}/>{ui46(" ניסיון זמני · ")}{currentLab?.title} · {currentLab?.stage} <small>{stamp(acting.at)} · {acting.model}</small></div>}
 {others.length>0&&<details className="others33"><summary>{ui46("פרופילים נוספים · ")}{others.length}</summary><div>{others.map(card)}</div></details>}
 {focus&&<motion.section className="detail33" initial={{opacity:0,y:6}} animate={{opacity:1,y:0}}><div className="cap33"><b>{focus.name} · {focus.parentId?ui46("כפוף ל־")+(s.profiles.find(x=>x.id===focus.parentId)?.name??ui46("לא ידוע")):focus.id===L?ui46("ראש צוות"):ui46("ללא מנהל משויך")}</b><button onClick={()=>select('')}>{ui46("סגירה")}</button></div>
 <p>{focus.role}</p><small>{focus.route?.model}</small>
 {jobs.filter(j=>j.events.some(x=>x.profile===focus.id)).slice(0,4).map(j=><details key={j.id}><summary>{ui46(stages[j.state]??j.state)} · {j.q}</summary>{j.events.filter(x=>x.profile===focus.id).map(x=><p key={x.id}>{stamp(x.at)} · {ui46(roles[x.role])} · {ui46(stages[x.state])} · {x.seconds}{ui46(" שנ׳ · ")}{x.toolnames.join(' · ')} {x.error}</p>)}</details>)}
 <button onClick={open}>{ui46("תוצרים ומבחני קבלה")}</button></motion.section>}
 {block&&<button className="block33" onClick={open}><CircleAlert size={16}/>{ui46(" לתשומת לב · ")}{ui46(stages[block.state])}{ui46(" בהיסטוריה · ")}{block.q.slice(0,64)}</button>}
 <div className="cols33"><section><h3><GitBranch size={16}/>{ui46(" מסירת תוצרים")}</h3>
 {(current??last)?.events.filter(x=>x.profile).slice(-6).map(ev=><p className="edge33" key={ev.id}><span>{displayWorker(ev.profile||'',ev.state==='running')}</span> <span>{ui46(roles[ev.role]||ev.role)}</span> <span>{ui46(stages[ev.state]||ev.state)}</span></p>)}
 {watch?.id&&<details><summary>{ui46("שעונים · ")}{ui46(stages[watch.state||''])}</summary>{watchEvents.map((e,i)=><p key={i} dir="ltr">{e.deps.join(' + ')} → {e.task} · {e.owner} · {e.status}</p>)}</details>}
 </section><section><h3><Clock3 size={16}/>{ui46(" חלק יחסי בבקשות")}</h3>
 {[L,O,G].map(id=>{const group=totals.filter(x=>id==='lab'?x.who.startsWith('lab-'):x.who===id),n=group.reduce((z,x)=>z+x.n,0)
 return <div key={id} className="bar33"><span>{name(id)}</span><meter min={0} max={calls||1} value={n}/><b>{n}</b><small dir="ltr">{fmt(group.reduce((z,x)=>z+(x.tokens||0),0))} tok</small></div>})}</section></div>
 </div></MotionConfig>
}


type Node34={id:string,label:string,worker:string,state:string,deps:string[],note:string,begin?:string,end?:string,attempt:number,files:string[],error?:string}
export type Run34={permanent?:boolean,job:string,title:string,phase:string,at:string,fail:string,brief:string,version:number,nodes:Node34[],events:{at:string,id:string,note:string}[],pics:{name:string,url:string}[],canOpen:boolean}
const stage34:Record<string,string>={running:'עובד',done:'הוחזר',failed:'נכשל',blocked:'חסום',waiting:'ממתין',stopped:'נעצר',verified:'אומת',repair:'בתיקון'}
function progress59(run:Run34){
 return run.nodes.filter(x=>x.state==='done'||x.state==='verified').length
}
function flowPhase59(run:Run34,en:boolean){
 const node=run.nodes.find(n=>run.phase.startsWith(n.label+' · '))
 if(!node)return flowNote59(run.phase,en)
 const note=run.phase.slice(node.label.length+3)
 return flowStep59(node.label,en)+' · '+flowNote59(note,en)
}
function Flow34({run,act,locked,hide,people}:{people:Person[],run:Run34,act:Act,locked:boolean,hide:boolean}){
 const ui46=useCopy46()

 const en=useEnglish46()
 const [chosen,set]=useState('')
 const get=(key:string)=>run.nodes.find(v=>v.id===key)
 const focused=get(chosen)
 const returned=progress59(run)
 return <section className="flow34">
 <div className="cap33"><span><GitBranch size={16}/>{flowPhase59(run,en)}{ui46(" · גרסה ")}{run.version}</span><span><progress value={returned} max={run.nodes.length||1}/>{returned}/{run.nodes.length}{ui46(" שלבים חזרו")}</span></div>
 {run.fail&&<div role="alert" className="attention33"><CircleAlert size={16}/>{run.fail}</div>}
 <div className="chain34">{run.nodes.map((n,i)=>{
 const identity=n.worker?run.nodes.findIndex(x=>x.worker===n.worker):i
 const deps=n.deps.map(get).filter(v=>v&&v.state!=='done'&&v.state!=='verified').map(v=>flowStep59(v!.label,en))
 const short=n.state==='waiting'&&deps.length?(en?'for ':'ל־')+deps.join(' + '):n.error||flowNote59(n.note,en)
 return <button key={n.id} aria-pressed={chosen===n.id} className={'step34 '+n.state} onClick={()=>set(chosen===n.id?'':n.id)}>
 <Persona stageOnly p={people.find(person=>person.id===n.worker)??{id:n.worker||n.id,name:flowStep59(n.label,en),active:true,color:['#76b4ef','#bca8ed','#76c8ac','#dfa2c2'][identity%4],role:'',shape:identity%2?'pill':'cloud'}} size={30} mode={n.state==='running'?'work':n.state==='failed'?'error':n.state==='waiting'?'wait':'idle'}/>
 <span><strong>{flowStep59(n.label,en)}</strong><small>{ui46(n.state==='running'?'בעבודה':stage34[n.state]||n.state)}{n.state==='waiting'?' ':' · '}{short&&ui46(short)}</small></span>
 </button>})}</div>
 {focused&&<div className="inspect34"><b>{flowStep59(focused.label,en)}{ui46(" · ניסיון ")}{focused.attempt}</b>
 <p dir="auto">{run.brief}</p><p>{focused.deps.map(x=>flowStep59(get(x)?.label||'',en)).join(' + ')||ui46("תחילת מסלול")} ← {flowStep59(focused.label,en)} · {focused.begin?stamp(focused.begin):ui46("טרם התחיל")} {focused.end?'– '+stamp(focused.end):''}</p>
 {focused.files.map(f=><span key={f} dir="ltr"> {f} </span>)}
 <details><summary>{ui46("אירועים וראיות")}</summary>{run.events.filter(x=>x.id===focused.id).map((v,i)=><p key={i}>{stamp(v.at)} · {flowNote59(v.note,en)}</p>)}</details></div>}
 </section>
}
