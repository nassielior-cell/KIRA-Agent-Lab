// SPDX-License-Identifier: MPL-2.0
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react'
import {useReducedMotion} from 'motion/react'
import './motion45.css'

export type Look45={texture45?:string,movement45?:string}
type Signal={state:string,who?:string,profile?:string}
type Turn={at?:string,outcome?:string,events40?:Signal[]}
import type {Pulse54} from './Threads44'
type FlowNode45={id:string,worker:string,label:string,state:string,deps:string[]}
type Flow45={job:string,nodes:FlowNode45[]}
type Data={runs34?:Flow45[],pulse54?:Pulse54,busy?:string,phase45?:string,live?:string,profiles:{id:string,history?:Turn[]}[],team31?:{jobs:{id?:string,state:string,events:Signal[]}[]}}
export const textures45=['satin','matte','silk','grain','glass']
export const movement45=['steady','subtle','spring','drift']
export const contours45:Record<string,string>={
 heart:'M23 46C18 42 2 30 2 17C2 4 18 0 26 12C34 0 50 4 50 17C50 30 34 42 29 46Q26 48 23 46Z',
 star:'M20 7Q26 -4 32 7L36 14L45 16Q56 18 47 28L41 34L42 43Q42 53 32 48L26 45L19 48Q8 53 10 41L11 34L5 28Q-4 18 7 16L16 14Z',
 pebble:'M5 22C12 2 35 -2 45 16S48 46 27 47 0 39 5 22Z',
 foam:'M12 43C-1 43 -2 26 7 22C3 11 16 4 23 9C30 -2 47 6 44 20C56 28 49 44 39 43Q24 51 12 43Z',
 wave:'M3 27C3 14 12 17 19 11C32 0 47 5 46 18C44 28 54 33 45 42C39 48 32 43 24 45C10 50 1 43 3 27Z',
 seed:'M6 30C6 12 29 1 39 4C49 8 50 33 40 42C28 53 6 49 6 30Z',
 orbit:'M6 16C14 1 34 2 35 12C53 9 56 35 40 37C36 55 13 50 13 39C1 37 -2 24 6 16Z',
 mist:'M11 43C-2 42 -2 24 8 22C6 15 11 10 17 11C23 0 39 3 40 19C54 17 57 43 40 43Z'
}
type Modes=Record<string,string>
// Use worker IDs from receipts. current31 identifies a run, not a person.
// Only a running job can be waiting. A later step owned by the same
// person must not put a currently executing worker on hold.
export function waitingOn45(nodes:FlowNode45[],worker:string):FlowNode45[]{
 if(!worker||nodes.some(x=>x.worker===worker&&x.state==='running'))return []
 const ids=new Set(nodes.filter(n=>n.worker===worker&&n.state==='waiting').flatMap(n=>n.deps))
 return nodes.filter(n=>ids.has(n.id)&&(n.state==='running'||n.state==='waiting'))
}
export function activity45(s:Data):Modes{
 const m:Modes=Object.create(null)
 const phase=s.pulse54
 const owner=s.busy
 if(!owner){
   if(phase?.approval&&phase.agent&&s.profiles.some(p=>p.id===phase.agent))m[phase.agent]='approval'
   return m
 }
 const people=new Set(s.profiles.map(x=>x.id))
 const turn=s.profiles.find(p=>p.id===owner)?.history?.at(-1)
 const running=turn?.outcome==='pending'?turn.events40?.filter(x=>x.state==='running')||[]:[]
 for(const item of running)if(item.who&&item.who!==owner)m[item.who]='work'
 let delegated=false
 for(const job of s.team31?.jobs??[])if(job.state==='running'){
    if(job.id&&owner==='kira-lead'&&job.events.some(e=>e.state==='running'&&e.profile==='lab-'+job.id+'-compose'))delegated=true
    for(const e of job.events)if(e.profile&&e.state==='running'&&people.has(e.profile))m[e.profile]='work'
 }
 const open=new Map<string,string>()
 if(phase&&!phase.finished&&phase.job&&phase.agent===owner)for(const e of phase.events){
    if(e.job!==phase.job||!e.run)continue
    if(['request','dependency','repair'].includes(e.kind)&&e.state==='running'&&people.has(e.dst))open.set(e.run,e.dst)
    if(['reply','error'].includes(e.kind)||['dependency','repair'].includes(e.kind)&&e.state!=='running')open.delete(e.run)
 }
 for(const worker of open.values())if(worker!==owner)m[worker]='work'
 const waiting=delegated||Object.keys(m).some(id=>id!==owner)
 m[owner]=waiting?'wait':s.live?'speak':running.some(x=>x.who===owner)?'think':s.phase45||'work'
 // Waiting for an input is not delegated work and cannot stall its producer.
 for(const job of s.team31?.jobs??[])if(job.id&&job.state==='running'){
   const flow=s.runs34?.find(x=>x.job===job.id)
   if(flow)for(const worker of new Set(flow.nodes.map(x=>x.worker))){
     if(people.has(worker)&&!m[worker]&&waitingOn45(flow.nodes,worker).length)m[worker]='wait'
   }
 }
 return m
}
export function activeFirst45<T extends {id:string}>(profiles:T[],m:Modes,byIdle:(a:T,b:T)=>number){
 // Group by real activity only. Never re-order active peers on status/tool updates.
 const order=new Map(profiles.map((p,i)=>[p.id,p.id==='kira-lead'?profiles.length:i]))
 return profiles.slice().sort((a,b)=>m[a.id]&&m[b.id]?order.get(a.id)!-order.get(b.id)!:m[a.id]?-1:m[b.id]?1:byIdle(a,b))
}
export function Dots45({id}:{id:string}){
 const {m,en,quiet}=useContext(Presence)
 const phase=m[id]
 const ref=useRef<HTMLSpanElement>(null)
 const [seen,setSeen]=useState(false)
 const show=!!phase&&!['success','error','partial','stopped','idle'].includes(phase)
 useEffect(()=>{
   if(!show||quiet||!ref.current){setSeen(false);return}
   return observeFace(ref.current,setSeen)
 },[show,quiet])
 if(!show)return null
 const delay=[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))%801,0)
 return <span ref={ref} className={'dots54 '+phase+(quiet||!seen?' paused54':'')} role="img" aria-label={en?phase:words[phase]||phase} style={{'--shift54':-delay+'ms'} as React.CSSProperties}><i/><i/><i/></span>
}
const Presence=createContext<{m:Modes,quiet:boolean,en:boolean}>({m:{},quiet:false,en:false})
export function Presence45({s,quiet,en,children}:{s:Data,quiet:boolean,en:boolean,children:ReactNode}){
 const modes=activity45(s)
 const last=useRef<Modes>({})
 const [flash,set]=useState<Modes>({})
 useEffect(()=>{
   const next:Modes={}
   for(const who of Object.keys(last.current)){
     if(modes[who]||last.current[who]==='approval')continue
     const own=s.profiles.find(x=>x.id===who)?.history?.at(-1)
     const receipt=s.pulse54?.events.filter(e=>e.src===who&&['reply','error'].includes(e.kind)).at(-1)
     const state=receipt?.state||(s.pulse54?.agent===who?s.pulse54.stage:!s.pulse54?own?.outcome:undefined)
     if(state==='completed'||state==='returned')next[who]='success'
     if(state==='stopped'||state==='interrupted')next[who]='stopped'
     if(state==='partial')next[who]='partial'
     if(['failed','error','blocked'].includes(state||''))next[who]='error'
   }
   last.current=modes
   if(Object.keys(next).length)set(next)
 })
 useEffect(()=>{if(Object.keys(flash).length){
   const timer=setTimeout(()=>set({}),1450)
   return ()=>clearTimeout(timer)
 }},[flash])
 return <Presence.Provider value={{m:{...flash,...modes},quiet,en}}>{children}</Presence.Provider>
}
export function Mode45({id,children}:{id:string,children:ReactNode}){
 const {m,en}=useContext(Presence)
 return m[id]?<bdi className="current45">{en?m[id]:words[m[id]]||m[id]}</bdi>:<>{children}</>
}
// One observer for the whole mounted team, including long chat histories.
const faces=new Map<Element,{inView:boolean,show:(value:boolean)=>void}>()
let observer:IntersectionObserver|undefined
function visibility(){
 for(const row of faces.values())row.show(row.inView&&!document.hidden)
}
function observeFace(el:Element,show:(value:boolean)=>void){
 if(typeof IntersectionObserver==='undefined')return
 if(!observer){
   observer=new IntersectionObserver(items=>{
     for(const item of items){
       const row=faces.get(item.target)
       if(row){row.inView=item.isIntersecting;row.show(row.inView&&!document.hidden)}
     }
   })
   document.addEventListener('visibilitychange',visibility)
 }
 faces.set(el,{inView:false,show})
 observer.observe(el)
 return ()=>{
   observer?.unobserve(el)
   faces.delete(el)
   if(!faces.size){
     observer?.disconnect()
     observer=undefined
     document.removeEventListener('visibilitychange',visibility)
   }
 }
}
const words:Modes={approval:'ממתין לאישור',stopped:'נעצר',idle:'במנוחה',search:'מחפש',read:'קורא',think:'חושב',work:'בעבודה',wait:'ממתין',speak:'משיב',success:'הושלם',partial:'תוצאה חלקית',error:'שגיאה'}
const poses=['tilt','stretch','lean','settle','glance']
const responses=['smile','surprise','dodge','squint','blink','bob']
export function useLife45(p:Look45&{id:string,active:boolean},size:number,hint:string,stageOnly=false){
 const {m,quiet,en}=useContext(Presence)
 const ref=useRef<HTMLSpanElement>(null),reduced=useReducedMotion()
 const [visible,show]=useState(false),[tap,react]=useState(''),[pace]=useState(()=>.89+Math.random()*.23)
 const [pose,move]=useState({x:0,y:0,r:0,blink:false,idle:''})
 const counter=useRef(0)
 const mode=stageOnly?hint:(m[p.id]||hint)
 const paused=!!reduced||quiet||!p.active||!visible
 useEffect(()=>{
    const el=ref.current
    if(!el||!p.active||quiet||reduced)return
    return observeFace(el,show)
 },[quiet,reduced,p.active])
 const speed=pace*({spring:.72,subtle:1.45,drift:1.2,steady:1}[p.movement45||'steady']||1)
 useEffect(()=>{
    if(paused||size<23)return
    let change:number,reset:number,rest:number
    const expressive=mode==='think'||mode==='work'
    const options=['up54','tilt54','focus54','idea54']
    let last=-1
    const pause=()=>Math.max(1,speed)*(4800+Math.random()*5300)
    const step=()=>{
      if(expressive){
        last=(last+1+Math.floor(Math.random()*(options.length-1)))%options.length
        move({x:0,y:0,r:0,blink:false,idle:options[last]})
        rest=window.setTimeout(()=>move({x:0,y:0,r:0,blink:false,idle:''}),2020)
        change=window.setTimeout(step,pause()+2100)
        return
      }
      const x=(Math.random()-.5)*(p.movement45==='subtle'?3:6.8)
      const y=Math.random()*3-1.5
      move({x,y,r:x*1.45,blink:true,idle:poses[Math.floor(Math.random()*poses.length)]})
      reset=window.setTimeout(()=>move(o=>({...o,blink:false})),88+Math.random()*64)
      change=window.setTimeout(step,speed*(1550+Math.random()*2950))
    }
    move({x:0,y:0,r:0,blink:false,idle:''})
    change=window.setTimeout(step,expressive?1800+Math.random()*3800:220+Math.random()*2300)
    return ()=>{clearTimeout(change);clearTimeout(reset);clearTimeout(rest)}
 },[paused,speed,size,p.movement45,mode])
 useEffect(()=>{if(tap){
   const timer=setTimeout(()=>react(''),740)
   return ()=>clearTimeout(timer)
 }},[tap])
 function touch(){
   if(paused)return
   const index=counter.current
   counter.current=(index+1)%responses.length
   react(responses[index])
 }
 return {ref,paused,pose,mode,tap:paused?'':tap,speed,touch,label:en?mode:words[mode]||mode}
}
