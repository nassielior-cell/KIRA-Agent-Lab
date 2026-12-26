// SPDX-License-Identifier: MPL-2.0
import {useNarrow,ReportingList,fixtureLabel} from './small'
import {memory as localStorage} from './memory'
import {Reply38} from './results38'
import {api,task,type Agent,type Snapshot} from './fixture'
import './portal42.css'
import './hub40.css'
import {Send} from 'lucide-react'
import {usePicker59} from './MessageTools59'
import {LocalPlan59} from './LocalPlan59'
import {CalendarClock,Paperclip} from 'lucide-react'
import {Reflow59,TeamView59,type TeamAnswer} from './TeamView59'
import {flowStep59,shapeLabels,label46,useCopy46} from './Copy46'
import {Threads44,type Page44} from './Threads44'
import {Live33,Persona,Pulse33,Results33,type Lab,type Run34} from './live33'
import {Activity,MessageSquare,SlidersHorizontal,Network,Plug,Users,Shield,Boxes,Plus,ChevronDown} from 'lucide-react'
import {Chart} from './chart'
import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import {Mode45,Presence45,Dots45,activity45,activeFirst45,contours45,textures45,movement45} from './Motion45'
import {Mark45,Model46} from './Brand45'
import './team.css'
import './noir33.css'
import {ConversationUsage59,TurnMeta59, type Usage59} from './TurnUsage59'
import {watchTail59,positionTail59} from './tail59'
const tools:Record<string,string>={files:'יצירת מסמכים',open:'פתיחת Office',team:'האצלה',web:'רשת ציבורית',sound:'צליל',alarm:'תזכורות',org:'כפיפות',chrome:'Chrome ריק'}
// Only the live application status may be translated by its event label.
// Transcript content is localized separately using structured receipts.
function focusProfile59(from:HTMLElement,field:'name'|'state'){
 const target=from.closest('.screen33')?.querySelector<HTMLElement>('.keditor [data-profile-'+field+'59="yes"]')
 if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'center',inline:'nearest'})}
}

export function statusLabel59(value:string,en:boolean){
 const approvals=[
   ['הבקשה בוטלה','Cancelled'],['פג תוקף האישור','Approval expired'],
   ['היישום נסגר לפני האישור','Closed before approval'],
   ['נדרש אישור','Approval required'],['הגדרות החשבון נשמרו','Account settings saved'],
   ['אין התאמה לחשבון מורשה','No matching authorized account']
 ]
 if(en&&value.startsWith('הפרופיל נשמר · ')){
  const message=value.slice('הפרופיל נשמר · '.length)
  return 'Profile saved · '+(message==='לא אומתה הקצאת גישה צוותית'?'Team access not verified':message)
 }
 const pair=approvals.find(labels=>labels.includes(value))
 return pair?pair[en?1:0]:label46(value,en)
}

export function localizedEntry59<T extends {prompt:string,reply:string,promptEn59?:string,noticeEn59?:string}>(x:T,en:boolean):T {
 if(!en||(!x.promptEn59&&!x.noticeEn59))return x
 return {...x,prompt:x.promptEn59??x.prompt,reply:x.noticeEn59??x.reply}
}

export function actionLanguage59(op:string,extra:Record<string,unknown>,en:boolean){
 return op==='open'||op==='send'||op==='speak'||op==='save'||extra.cmd==='acl'||extra.cmd==='library59'||extra.cmd==='method59'||
   op==='attach'||op==='import-pack'||extra.cmd==='part40'||extra.cmd==='result38'
   ?{uiLocale59:en?'en':'he'}:{}
}

export function editorProfile59(level:number,current?:Agent):Agent {
 return current??{id:'',name:'',role:'',instructions:'',memory:'',shape:'cloud',color:'#77d6b1',level,history:[],docs:[],denied:Object.keys(tools),alarms:0,active:false,muted:true}
}
const outcome:Record<string,string>={completed:'הושלם',pending:'נשלח',partial:'תשובה חלקית',stopped:'נעצר',error:'שגיאה',blocked:'חסום'}
const stamp=(t:string)=>new Date(t).toLocaleString(localStorage.getItem('k40.lang')==='en'?'en-GB':'he-IL',{dateStyle:'short',timeStyle:'short'})
function face(p:Agent,size=36,busy=false){return <Persona key={p.id} p={p} size={size} mode={busy?'think':'idle'}/>}
function Editor({initial,save,rows,look,locked,restore,recheck}:{locked:boolean,recheck:(text:string,owner:Agent,version:number)=>void,restore:(revision:number,version:number)=>void,look:(v:Agent)=>void,initial:Agent,save:(p:Agent)=>void,rows:Agent[]}){
 const ui46=useCopy46()

 const [p,set]=useState(initial)
 const [modified,modify]=useState(false)
 const change=(delta:Partial<Agent>)=>{modify(true);set({...p,...delta})}
 const en=localStorage.getItem('k40.lang')==='en'
 const palette=['#90B6AD','#CE9374','#A6A3CC','#C6AD74','#829FBC','#B78491','#97A989','#536481','#466F74','#735769']
 const shapes=[...new Set([...Object.keys(contours45)])]
 const eyes=['oval','dots','bright','joy'],styles=['quiet','soft','calm','candy']
 const random=(a:string[])=>a[Math.floor(Math.random()*a.length)]
 return <div className="keditor" data-editor-dirty={modified}>
 <section className="look44">
 <div className="kline presets44">{[['drop',palette[4],'oval','quiet','צלול','Clear'],['blob',palette[0],'dots','quiet','אורגני','Organic'],['pill',palette[2],'oval','soft','אור','Light'],['squircle',palette[7],'dots','calm','דיו','Ink'],['circle',palette[1],'joy','candy','שובב','Playful']].map(([shape,color,eyes,style44,he,label])=><button key={label} type="button" onClick={()=>change({shape,color,eyes,style44})}>{face({...p,shape,color,eyes,style44,active:true},54)}{en?label:he}</button>)}</div>
 <div className="kline">{face({...p,active:true},84)}<strong>{p.name||(en?'New agent':'סוכן חדש')}</strong>
 <button type="button" onClick={()=>change({color:random(palette),shape:random(shapes),texture45:random(textures45),movement45:random(movement45),eyes:random(eyes),style44:random(styles)})}>{en?'Shuffle look':'מראה אקראי'}</button>
 {p.id&&<button type="button" disabled={locked} onClick={()=>look(p)}>{en?'Save look only':'שמירת מראה בלבד'}</button>}</div>
 <div className="kline">{shapes.map(shape=><button type="button" key={shape} aria-label={en?shape:shapeLabels[shape]||shape} title={en?shape:shapeLabels[shape]||shape} aria-pressed={shape===p.shape} onClick={()=>change({shape})}>{face({...p,shape,active:true},32)}</button>)}</div>
 <div className="kline">{palette.map(color=><button type="button" className="swatch44" key={color} aria-label={color} aria-pressed={p.color===color} onClick={()=>change({color})}><i style={{background:color}}/></button>)}<input type="color" aria-label={en?'Custom color':'צבע'} value={p.color} onChange={e=>change({color:e.target.value})}/></div>
 <div className="kline">{en?'Texture':'מרקם'}{textures45.map((texture45,i)=><button type="button" key={texture45} aria-pressed={(p.texture45||'satin')===texture45} onClick={()=>change({texture45})}>{en?texture45:['סאטן','מט','משי','גרגרי','זכוכית'][i]}</button>)}</div>
 <div className="kline">{en?'Motion':'תנועה'}{movement45.map((movement45,i)=><button type="button" key={movement45} aria-pressed={(p.movement45||'steady')===movement45} onClick={()=>change({movement45})}>{en?movement45:['מאוזנת','עדינה','קפיצית','מרחפת'][i]}</button>)}</div>
 <div className="kline">{en?'Eyes':'עיניים'}{eyes.map((eye,i)=><button type="button" key={eye} aria-pressed={(p.eyes||'oval')===eye} onClick={()=>change({eyes:eye})}>{en?eye:['שקד','נקודות','ניצוץ','חיוך'][i]}</button>)}</div>
 <div className="kline">{en?'Style':'סגנון'}{styles.map((style44,i)=><button type="button" key={style44} aria-pressed={(p.style44||'quiet')===style44} onClick={()=>change({style44})}>{en?style44:['עיניים בלבד','השתקפות','קו עדין','שובב'][i]}</button>)}</div>
 </section>
 {(['name','role','instructions','memory'] as const).map((key,i)=><label key={key}>{ui46(['שם','תפקיד','הוראות עבודה','זיכרון מקומי'][i])}<textarea data-profile-name59={i===0?'yes':undefined} dir="auto" rows={i<2?1:3} maxLength={[90,450,2000,1400][i]} value={p[key]} onChange={e=>change({[key]:e.target.value})}/></label>)}
 <label>{ui46("רמת הרשאה")}<select value={p.level} onChange={e=>change({level:Number(e.target.value)})}>{['שיחה וקריאה','קובצי דוחות ותזכורות','כלים ויישומים באישור','מורחב · חסום מעל רמה 3'].map((s,i)=><option key={s} value={i+1}>{i+1} · {ui46(s)}</option>)}</select></label>
 <p>{ui46("הכלים כפופים לתקרת הרמה ולאישור נפרד. אין גישה חופשית למחשב.")}</p>
 <div className="kline">{Object.entries(tools).map(([k,v])=><label key={k}><input type="checkbox" checked={!p.denied.includes(k)} onChange={e=>change({denied:e.target.checked?p.denied.filter(x=>x!==k):[...p.denied,k]})}/> <Mark45 id={k} kind="Tools" size={15}/> {ui46(v)}</label>)}</div>
 <div className="kline"><label><input type="checkbox" data-profile-state59="yes" checked={p.active} onChange={e=>change({active:e.target.checked})}/>{ui46(" פעיל")}</label>
 <label><input type="checkbox" checked={p.muted} onChange={e=>change({muted:e.target.checked})}/>{ui46(" השתקה")}</label>
 <button className="kprimary" disabled={locked||!p.name.trim()} onClick={()=>save(p)}>{ui46("שמירה")}</button></div>
 </div>
}
function memberRank(id:string){return ({'kira-lead':0,'demo-reviewer':1,'demo-qa':2} as Record<string,number>)[id]??3}
export default function Team(){
 const ui46=useCopy46()
 const [s,update]=useState<Snapshot>({profiles:[]})
 const compact = useNarrow()
 const roster = useRef<HTMLDialogElement>(null)
 const [id,choose]=useState('kira-lead')
 const [quiet,muteMotion]=useState(()=>localStorage.getItem('k33.motion')==='off')
 const [en,lang]=useState(()=>localStorage.getItem('k40.lang')==='en')
 useEffect(()=>{
   const sync=()=>lang(localStorage.getItem('k40.lang')==='en')
   window.addEventListener('kira-language',sync)
   return ()=>window.removeEventListener('kira-language',sync)
 },[])
 const [error40,issue]=useState('')
 const [agendaThread52,go52]=useState('')
 const [tab,view]=useState('שיחה')
 useEffect(()=>{if(tab!=='תקשורת')go52('')},[tab])
 const [feed44,record44]=useState<Page44>({events:[],more:false,problem:false})
 const [draft,setDraft]=useState<Record<string,string>>({})
 const modelPicker=usePicker59([id,tab].join('/'))
 const trail={guarded:(callback:()=>void)=>callback()}
 const level=1
 const [pinned,pin]=useState<string[]>(()=>JSON.parse(localStorage.getItem('kira29.pin')||'[]'))
 const [seen,mark]=useState<Record<string,number>>(()=>JSON.parse(localStorage.getItem('kira29.seen')||'{}'))
 const [q,search]=useState('')
 const [waiting,setWaiting]=useState(false)
 const scroll=useRef<HTMLDivElement>(null)
 const follow=useRef(true)
 const stream59=useRef<HTMLDivElement>(null)
 const p=s.profiles.find(a=>a.id===id)??s.profiles[0]
 const statusAgent=s.statusOwner59?s.profiles.find(a=>a.id===s.statusOwner59):undefined
 const prompt=p?draft[p.id]??'':''
 const history=p?.history??[]
 const visibleHistory = history.map(x=>{
   if(en)return x.teamView59&&compact?{...x,teamView59:{...x.teamView59,layout:'list' as const}}:localizedEntry59(x,true)
   const view=x.teamView59
   return {
     ...x,
     prompt:view?fixtureLabel(x.prompt):x.prompt,
     reply:fixtureLabel(x.reply),
     teamView59:view&&{...view,english:false,layout:compact?'list' as const:view.layout,
       rows:view.rows.map(r=>({...r,detail:r.detail&&fixtureLabel(r.detail)}))}
   }
 })
 useEffect(()=>{
   if(!p||p.id==='kira-lead'||tab!=='שיחה'||!document.hasFocus()||seen[p.id]===history.length)return
   const counts={...seen,[p.id]:history.length}
   localStorage.setItem('kira29.seen',JSON.stringify(counts));mark(counts)
 },[p?.id,history.length,tab])
 const locked=!!(s.busy||s.ticket||waiting)
 useEffect(()=>{
   if(!api)return
   const un=api.listen(next=>{
     if(next.journal44)record44(next.journal44)
     update(next)
     setWaiting(false)
   })
   api.send({op:'state'})
   return un
 },[])
 useLayoutEffect(()=>{
   if(scroll.current && stream59.current)return watchTail59(scroll.current,stream59.current,follow)
 },[p?.id,tab])
 const panelId=history.at(-1)?.panel38?.[0]?.digest
 useLayoutEffect(()=>{
    const el=scroll.current
    if(!el||!follow.current)return
    positionTail59(el,stream59.current)
    // Reflow of the approval bar and the preview can span two frames.
    const frame=requestAnimationFrame(()=>{if(follow.current)positionTail59(el,stream59.current)})
    return ()=>cancelAnimationFrame(frame)
 },[id,tab,history.length,s.live,s.status,panelId,!!s.ticket,locked])
 function act(op:string,extra:Record<string,unknown>={}){
   if(!api)return
   if(op==='send'){follow.current=true;search('')}
   setWaiting(true)
   api.send({op,agent:p?.id,...extra,...actionLanguage59(op,extra,en)})
 }
 function enter(a:Agent){roster.current?.close();localStorage.setItem('kira30.selected',a.id);choose(a.id);view('שיחה');search('');follow.current=true}
 function submit(){
   if(!prompt.trim()||locked||!p.active)return
   act('send',{text:prompt.trim()})
   setDraft({...draft,[p.id]:''});search('')
 }
 useLayoutEffect(()=>{if(s.ticket)document.querySelector<HTMLElement>('#kira-approval')?.focus()},[s.ticket?.id])
 if(!p)return <div dir={en?'ltr':'rtl'} className="keditor">{s.status||ui46("טוען צוות מקומי…")}</div>
 const route=p.route!
 const labels:Record<string,string>={'שיחה':'Chat','תקשורת':'Threads','פעילות צוות':'Activity','יומן משימות':'Task calendar','ניהול ופרויקטים':'Projects','היררכיה':'Hierarchy','הרשאות ופרופיל':'Profile & access','כלים':'Tools','חיבורים':'Connections','עליי':'What KIRA knows about me'}
 const events40=history.filter(x=>x.events40?.length).at(-1)
 const modes54=activity45(s)
 const participants40=events40&&<div className="clip40">{events40.events40?.map(x=>{const a=s.profiles.find(p=>p.id===x.who);return a?<span className="tag40 line40" key={x.id}>{face(a,24,x.state==='running'&&!!s.busy)}{a.name} · {x.state==='returned'?'✓':x.state==='running'&&s.busy?'…':'×'}{x.tools?' · '+x.tools+' ⚙':''}</span>:null})}<small>{events40.tokens??'—'} {en?'tokens':'טוקנים'} · {stamp(events40.at)}</small></div>
 const sidebar=<aside>
 {compact&&<button className="closeRoster" onClick={()=>roster.current?.close()}>{en?'Close team':'סגירת הצוות'} ×</button>}<div className="kline"><strong className="logo33"><Users size={17}/> {en?'Team':'הצוות'}</strong><button disabled={locked} onClick={()=>trail.guarded(()=>{roster.current?.close();view('חדש')})} title={ui46("פרופיל חדש")}><Plus size={15}/>{en?' Agent':' סוכן'}</button></div>
 {activeFirst45(s.profiles,modes54,(a,b)=>memberRank(a.id)-memberRank(b.id)||Number(pinned.includes(b.id))-Number(pinned.includes(a.id))||(b.history.at(-1)?.at??'').localeCompare(a.history.at(-1)?.at??'')).map(a=><button className="krow" data-activity={modes54[a.id]||undefined} key={a.id} aria-pressed={a.id===p.id} onClick={()=>trail.guarded(()=>enter(a))}><span className="presence54"><Persona size={38} p={a}/><Dots45 id={a.id}/></span><span><b>{pinned.includes(a.id)?'◆ ':''}{a.name}</b><small>{a.history.length?stamp(a.history.at(-1)!.at):''} {a.id==='kira-lead'?(' · '+(s.team31?.unread??0)+(en?' unread':' שלא נקראו')):seen[a.id]!=null&&a.history.length>seen[a.id]?' · '+(a.history.length-seen[a.id])+ui46(" חדשות"):''}</small><small><Mode45 id={a.id}>{a.active?s.busy===a.id?(en?'Active':'בפעולה'):a.id==='kira-lead'?(en?'Team lead':'ראש הצוות'):a.id==='demo-reviewer'?(en?'Reviewer':'בדיקת כמויות'):a.id==='demo-qa'?(en?'Quality':'איכות'):(en?'Idle':'פנוי'):(en?'Disabled':'מושבת')}</Mode45></small></span></button>)}
 <button className="motion33" aria-pressed={quiet} onClick={()=>{localStorage.setItem('k33.motion',quiet?'on':'off');muteMotion(!quiet)}}><Activity size={15}/>{quiet?(en?'Enable motion':'הפעלת תנועה'):(en?'Reduce motion':'הפחתת תנועה')}</button></aside>
 return <Presence45 s={s} en={en} quiet={quiet}><section className={"kteam noir33"+(quiet?" quiet33":"")} dir={en?'ltr':'rtl'} lang={en?'en':'he'}>
 {compact?<dialog ref={roster} className="roster" aria-label={en?'Team':'הצוות'}>{sidebar}</dialog>:sidebar}
 <main data-chat59={tab==='שיחה'||undefined}><header><div className="head33">
 {compact&&<button aria-haspopup="dialog" className="openRoster" onClick={()=>roster.current?.showModal()}><Users size={18}/>{en?'Team':'צוות'}</button>}<span className="presence54"><Persona p={p} size={43}/><Dots45 id={p.id}/></span><div><strong>{p.name}</strong><small><Mode45 id={p.id}>{s.busy===p.id?(en?'Active':'בעבודה'):p.active?(en?'Available':'זמין'):(en?'Disabled':'מושבת')}</Mode45> · <ConversationUsage59 en={en} history={history}/></small></div>
 <details key={p.id} ref={modelPicker} className="model33"><summary><Mark45 id="local" size={17}/><span>{route.model}</span><ChevronDown size={14}/></summary><div className="drop33"><div className="kline">
 <b>{en?'Synthetic routes only':'נתיבים מדומים בלבד'}</b>
 {route.provider==='ollama'&&<LocalPlan59 key={p.id} current={route.model} models={s.models59??[]} plan={p.plan59??{}} lead={p.id==='kira-lead'} en={en} locked={locked||!!p.permanent35} certified={!!p.permanent35} send={data=>act('route',data)}/>}
</div>
 </div></details></div>
 <nav className="kline"><button onClick={()=>{localStorage.setItem('k40.lang',en?'he':'en');lang(!en);window.dispatchEvent(new Event('kira-language'))}}>{en?'עברית':'EN'}</button>{['שיחה',...(p.id==='kira-lead'?['Live','תקשורת']:p.permanent35?['Live']:[]),'היררכיה','הרשאות ופרופיל'].map(t=><button aria-pressed={tab===t} key={t} onClick={()=>{if(tab!==t)trail.guarded(()=>{view(t);search('');follow.current=true})}}>{(()=>{const Icon=({'שיחה':MessageSquare,'Live':Activity,'תקשורת':MessageSquare,'פעילות צוות':Users,'יומן משימות':CalendarClock,'ניהול ופרויקטים':SlidersHorizontal,'היררכיה':Network,'הרשאות ופרופיל':Shield,'כלים':Boxes,'חיבורים':Plug,'עליי':Users} as Record<string,typeof Activity>)[t];return Icon?<Icon size={14}/>:null})()}{t==='יומן משימות'?(en?'Reminders & tasks':'תזכורות ומשימות'):t==='עליי'?(en?'About me':'עליי'):(en?labels[t]??t:t==='Live'?'פעילות':t)}</button>)}
 <button onClick={()=>{const next=pinned.includes(p.id)?pinned.filter(x=>x!==p.id):[...pinned,p.id];pin(next);localStorage.setItem('kira29.pin',JSON.stringify(next))}}>{pinned.includes(p.id)?(en?'Unpin':'ביטול הצמדה'):(en?'Pin':'הצמדה')}</button>
 {s.busy&&<button className="stop59" onClick={()=>act('stop')}>{en?"Stop ■":"עצירה ■"}</button>}</nav></header>
 {(p.id==='kira-lead'||p.permanent35)&&tab==='שיחה'&&<Pulse33 s={s} go={()=>view('Live')}/>}
 {tab==='Live'&&participants40}
 {tab==='שיחה'&&!s.pulse54&&events40===history.at(-1)&&participants40}
 {tab==='שיחה'?<>
 <div className="kscroll" ref={scroll}><div ref={stream59} style={{display:"flow-root"}}>
 {visibleHistory.filter(x=>(x.prompt+' '+x.reply).toLowerCase().includes(q.toLowerCase())).map(x=><article key={p.id+":"+x.at} data-message-at={x.at}>
 <div className="kquestion" dir="auto">{x.prompt}</div>
 <div className="kline">{face(p,23)}<b>{p.name}</b><TurnMeta59 en={en} tokens={x.tokens} value={x.usage59}>{stamp(x.at)} · <Model46 name={x.model}/> {ui46(x.model||'')} · {ui46(outcome[x.outcome]??x.outcome)}</TurnMeta59></div>
 <div dir="auto" className="kreply">
 {x.teamView59&&['completed','partial'].includes(x.outcome)?<TeamView59 view={x.teamView59} avatar={(who,name)=>{
   const person=s.profiles.find(member=>member.id===who&&member.name===name)
   return person?<span data-cell59={person.shape+' · '+person.color}>{face(person,32)}</span>:null
 }}/>:<Reply38 en={en} tableLayout text={x.reply} prompt={x.prompt} language="en"><Results33 text={x.reply}>{x.reply}</Results33></Reply38>}
 </div>
 {(!x.item59||x.item59.action==='office')&&['partial','error','stopped'].includes(x.outcome)&&<button disabled={locked||!!prompt} onClick={()=>setDraft({...draft,[p.id]:x.prompt})}>{en?'Restore draft':'שחזור לטיוטה'}</button>}
 </article>)}
 {s.busy===p.id&&s.live&&<div className="kreply" dir="auto">{s.live}</div>}
 </div></div>
 <footer>
 {error40&&<button onClick={()=>issue('')}>{error40} ×</button>}
 <div className="write42"><textarea rows={2} dir="auto" disabled={!p.active||locked} maxLength={2200} aria-label={ui46("משימה לצוות")} placeholder={en?'Message':'כתבו משימה'} value={prompt} onChange={e=>setDraft({...draft,[p.id]:e.target.value})} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();submit()}}}/></div>
 <div className="kline"><button className="kprimary" disabled={locked||!prompt.trim()||!p.active} onClick={submit}><Send size={15}/> {en?"Send":"שליחה"}</button>{p.id==='kira-lead'&&<button disabled={locked||!!prompt} onClick={()=>setDraft({...draft,[p.id]:task})}>{en?'Load example':'טעינת דוגמה'}</button>}<small>{en?'Enter to send · Shift + Enter for a new line':'Enter לשליחה · Shift + Enter לשורה'}</small></div></footer></>:
 <div className="kscroll screen33" key={tab}>{
tab==='תקשורת'&&p.id==='kira-lead'?<Threads44 openable={s.runs34?.filter(x=>x.canOpen).map(x=>x.job)} job44={s.job44} historyJob={agendaThread52} {...{en,locked,act}} busy={!!s.busy} events={feed44.events} problem={feed44.problem} profiles={s.profiles} edit={(text,key)=>{if(prompt){issue(en?'Save or clear the current draft':'יש לשמור או לנקות את הטיוטה הקיימת');return}setDraft({...draft,[p.id]:text});view('שיחה')}}/>:tab==='Live'?<Live33 s={s} act={act} quiet={quiet} open={()=>view('תקשורת')}/>:tab==='היררכיה'?(compact?<ReportingList rows={s.profiles} enter={enter} en={en}/>:<Chart rows={s.profiles} enter={enter}/>):<>
  {tab!=='חדש'&&<><div className="kline">
   <button type="button" onClick={ev=>focusProfile59(ev.currentTarget,'name')}>{en?'Edit profile':'עריכת פרופיל'}</button>
   <button type="button" onClick={ev=>focusProfile59(ev.currentTarget,'state')}>{en?'Tools and activation':'כלים והפעלה'}</button>
  </div></>}
  <Editor locked={locked} restore={()=>{}} recheck={()=>{}} look={({shape,color,eyes,style44,texture45,movement45})=>{if(!locked)act('desk31',{cmd:'look44',shape,color,eyes,style44,texture45,movement45,revision59:p.work59?.revision})}} rows={s.profiles} key={tab+p.id} initial={editorProfile59(level,tab==='חדש'?undefined:p)} save={v=>{if(!locked){const {history:_,...profile}=v;act('save',{profile:{...profile,revision59:v.id===p.id?p.work59?.revision:undefined}});view('שיחה')}}}/></>}</div>}
 <div role="status" className={/שגיאה|חסום|נכשלה|חלקי|נעצר/.test(s.status||"")?"warn33":""}>{s.busy&&<span className="kwait" aria-label={ui46("פעולה בתהליך")}>••• </span>}{statusAgent&&statusAgent.id!==p.id&&<><bdi>{statusAgent.name}</bdi> · </>}{en?statusLabel59(s.status||'',en):fixtureLabel(s.status||'')}</div>
 {s.ticket&&<div key={s.ticket.id} className="kpermit" id="kira-approval" tabIndex={-1} style={{maxHeight:"min(55vh,420px)"}} role="group" aria-label={s.ticket.access53?(en?'Access settings':'הגדרת הרשאות'):ui46("אישור לפעולה אחת")}><b>{s.ticket.method59?(en?'Change this worker’s table checks?':'לעדכן את בדיקות הטבלה לעובד הזה?'):s.ticket.create59?(en?'Save this local worker?':'לשמור את הסוכן המקומי?'):s.ticket.style59?(en?'Save local response preference?':'לשמור את העדפת התשובה?'):s.ticket.access53?(en?'Save this change until revoked?':'לשמור את השינוי עד לביטול?'):ui46("לאשר פעולה אחת?")}</b><p dir="auto" tabIndex={0} style={{whiteSpace:"pre-line",overflowWrap:"anywhere",overflowY:"auto",maxHeight:"clamp(48px,calc(30vh - 119px),220px)",marginBlock:"6px",textAlign:"start",overscrollBehavior:"contain"}}>{en&&s.ticket.detailEn59?s.ticket.detailEn59:s.ticket.detail}</p>{s.ticket.target59&&<details><summary>{en?'File details':'פרטי הקובץ'}</summary><bdi style={{overflowWrap:'anywhere'}}>{s.ticket.target59}</bdi></details>}{s.ticket.owner59&&s.ticket.owner59!==p.id&&<small>{en?'Return to the requesting agent to approve.':'לאישור חזרו לסוכן שביקש.'}</small>}<button className="kprimary" disabled={waiting||!!s.ticket.owner59&&s.ticket.owner59!==p.id} onClick={()=>act('approve',{id:s.ticket?.id})}>{s.ticket.scope59==='project'?(en?'Yes, only for this project':'כן, לפרויקט זה בלבד'):s.ticket.scope59==='temporary'?(en?'Yes, this chat only':'כן, לשיחה זו בלבד'):s.ticket.scope59==='personal'?(en?'Yes, until changed':'כן, עד לשינוי'):ui46("כן")}</button><button disabled={waiting} onClick={()=>act('deny',{id:s.ticket?.id})}>{ui46("לא")}</button></div>}
 </main></section></Presence45>
}
