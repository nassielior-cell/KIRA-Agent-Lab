// SPDX-License-Identifier: MPL-2.0
// Demonstration adapter only. No IPC, browser storage, model or external tools.
import trace from './trace.json'
import type {Run34} from './live33'
import type {TeamAnswer} from './TeamView59'
import type {Page44} from './Threads44'
import type {Model59,Plan59} from './LocalPlan59'

type Turn={usage59?:import('./TurnUsage59').Usage59,item59?:{action:string},at:string,prompt:string,reply:string,model:string,outcome:string,tokens?:number,teamView59?:TeamAnswer,
  panel38?:{digest:string}[],events40?:{id:string,who:string,state:string,at:string,tools:number}[]}
export type Agent={id:string,name:string,role:string,instructions:string,memory:string,shape:string,color:string,
  active:boolean,level:number,denied:string[],docs:string[],history:Turn[],muted:boolean,alarms:number,route?:{model:string,provider:string},
  parentId?:string,eyes?:string,texture45?:string,movement45?:string,style44?:string,plan59?:Plan59,permanent35?:false,work59?:{revision?:number}}
type Job={id:string,state:string,q:string,start:string,events:{
  id:string,state:string,role:string,at:string,profile:string,task:string,model:string,
  seconds:number,toolnames:string[],error:string
}[]}
export type TeamState={jobs:Job[],approvals:{state:string}[],unread:number}
type Ticket={id:string,owner59:string,detail:string,detailEn59:string,scope59?:string,target59?:string,
  access53?:boolean,create59?:boolean,style59?:boolean,method59?:boolean}
export type Snapshot={pulse54?:import('./Threads44').Pulse54,profiles:Agent[],status?:string,statusOwner59?:string,busy?:string,live?:string,
  team31?:TeamState,job44?:string,journal44?:Page44,ticket?:Ticket,runs34?:Run34[],models59?:Model59[]}
export const task=trace.task
const lead='kira-lead', reviewer='demo-reviewer', qa='demo-qa'
const route={provider:'ollama',model:'Mock A'}
const noTools=['files','open','sound','web','alarm','chrome','org']
const person=(id:string,name:string,role:string,shape:string,color:string):Agent=>({
  id,name,role,color,shape,active:true,style44:'candy',eyes:'bright',history:[],docs:[],muted:true,
  level:id===lead?3:1,denied:id===lead?noTools:[...noTools,'team'],alarms:0,route,
  instructions:'Use only supplied figures. Report missing evidence.',memory:'',
  parentId:id===lead?undefined:lead
})
const examples=[
  person(lead,'Lead','Assign ready work and return the result','foam','#90B6AD'),
  person(reviewer,'Reviewer','Compare both quantities to the minimum','pebble','#CE9374'),
  person(qa,'Quality','Review exceptions on request','star','#A6A3CC')
]
const empty={scored:0,passed:0,timeMedian:0,rate:0,firstMedian:0,firstN:0,rateN:0,domains:{}}
const models59=['Mock A','Mock B'].map(id=>({id,hash:'fixture',installed:true,
  scores:{date:'2026-01-01',direct:empty,product:empty,hold:false,draftRecheck:false}}))
export function fixture(delay=6000) {
  const profiles=structuredClone(examples), manager=profiles[0]
  const at=()=>new Date().toISOString()
  const journal44:Page44={events:[],problem:false,more:false}
  const team31:TeamState={jobs:[],approvals:[],unread:0}
  const s:Snapshot={profiles,models59,journal44,team31,status:'In memory only  ·  Mock responses'}
  manager.history.push({at:at(),prompt:'Who can help review an offer?',model:route.model,
    outcome:'completed',reply:'Responsibilities',teamView59:{kind:'roles',english:true,layout:'table',
      rows:profiles.map(({id,name,role})=>({id,name,detail:role,state:'registered'})),hidden:[]}})
  const subscribers=new Set<(s:Snapshot)=>void>()
  let timer:ReturnType<typeof setTimeout> | undefined, count=0
  const emit=()=>subscribers.forEach(fn=>fn(structuredClone(s)))
  const line=(kind:string,src:string,dst:string,body:string,state='done')=>{
    const job=s.job44!
    journal44.events.push({job,run:job,at:at(),seq:journal44.events.length+1,kind,src,dst,body,state})
  }
  function finish(done:boolean,reason:string){
    clearTimeout(timer)
    const job=team31.jobs[0], flow=s.runs34?.[0], turn=manager.history.at(-1)!
    s.busy=undefined
    s.ticket=undefined
    s.live=undefined
    s.status=done?'1 correction  ·  Synthetic evidence only':reason
    if(job&&flow&&job.id===s.job44&&flow.job===job.id){
      job.state=done?'completed':'stopped'
      flow.phase=job.state
      job.events.forEach(e=>{if(e.state==='running') e.state=done?'returned':'stopped'})
      flow.nodes.forEach(n=>{if(['waiting','running'].includes(n.state))n.state=done?'verified':'stopped'})
    }
    turn.outcome=done?'completed':'stopped'
    turn.reply=done?trace.review.text:reason
    line('result',lead,'user',done?'Beta qualifies at 9 units. Alpha falls short by 2.':reason,turn.outcome)
  }
  function run(){
    s.ticket=undefined
    s.busy=lead
    const id=s.job44!, start=at(), turn=manager.history.at(-1)!
    const job:Job={id,state:'running',q:task,start,events:[]}
    team31.jobs.unshift(job)
    const flow:Run34={job:id,phase:'Review row A',version:1,title:'Minimum quantity',
      brief:task,fail:'',at:start,pics:[],events:[],canOpen:false,nodes:[
        {id:'a',label:'Select row A',worker:lead,note:'First wave',deps:[],state:'done',attempt:1,files:[]},
        {id:'b',label:'Compare offers',worker:reviewer,note:'Check 6 and 9',deps:['a'],state:'running',attempt:1,files:[]},
        {id:'c',label:'Verify result',worker:lead,note:'Review proposal',deps:['b'],state:'waiting',attempt:1,files:[]}
      ]}
    s.runs34=[flow]
    const event=(profile:string,role:string,state:string)=>job.events.push({
      id:profile+role,at:at(),profile,role,state,model:turn.model,task,seconds:0,toolnames:[],error:''})
    event(lead,'lead','returned')
    event(reviewer,'review','running')
    line('request',lead,reviewer,'Row A · '+task,'running')
    turn.reply='Sent row A to Reviewer.'
    s.status='Mock handoff  ·  Comparing both offers'
    timer=setTimeout(()=>{
      const raw='Initial mock proposal · Alpha and Beta both pass.'
      line('reply',reviewer,lead,raw,'returned')
      profiles[1].history.push({...turn,at:at(),reply:raw,outcome:'completed'})
      job.events[1].state='returned'
      event(lead,'review','running')
      flow.nodes[1].state='done'
      flow.nodes[2].state='running'
      line('repair',lead,reviewer,'6 is below 8. Correct Alpha to fail.','verified')
      s.status='Mock handoff  ·  Checking the proposed verdict'
      turn.reply=raw
      emit()
      timer=setTimeout(()=>{finish(true,'');emit()},delay)
    },delay)
  }
  return {
    listen(fn:(s:Snapshot)=>void){subscribers.add(fn);return ()=>{subscribers.delete(fn)}},
    send(msg:Record<string,unknown>){
      const p=profiles.find(a=>a.id===msg.agent)
      if(msg.op==='stop'&&s.busy) finish(false,'Stopped. Restore the draft to try again.')
      else if(s.ticket&&s.ticket.id===msg.id&&p===manager){
        if(msg.op==='deny')finish(false,'Declined. No handoff.')
        if(msg.op==='approve')run()
      }else if(p&&!s.ticket&&!s.busy){
        if(msg.op==='send'){
          if(p!==manager||msg.text!==task||!manager.active||manager.denied.includes('team')||manager.level<3||!profiles[1].active){
            s.status='Use Lead with delegation enabled and an active Reviewer. Try the sample task.'
            p.history.push({at:at(),model:'Mock',prompt:String(msg.text),reply:task,outcome:'error'})
          }else{
            s.job44='sample-'+(++count)
            line('task','user',lead,task)
            const detail='Ready rows: '+trace.ready.join(', ')+'. Send only row A to Reviewer? This simulation stays in memory.'
            s.ticket={id:s.job44,owner59:lead,detail:'השורות A ו־B מוכנות. להעביר רק את שורה A לסוכן Reviewer? ההדגמה נשמרת בזיכרון בלבד.',detailEn59:detail}
            s.status='Waiting for approval  ·  Mock handoff'
            p.history.push({at:at(),prompt:task,reply:'Row A is ready for comparison.',outcome:'pending',model:p.route!.model})
          }
        }else if(msg.op==='save'){
          const profile=msg.profile as Agent
          if(profile.id===p.id) Object.assign(p,profile)
          if(!profile.id)profiles.push({...profile,id:'demo-'+profiles.length,route,history:[],parentId:lead})
          s.status='Profile saved in memory'
        }else if(msg.cmd==='look44'){
          for(const key of ['color','eyes','style44','shape','movement45','texture45'] as const)
            if(typeof msg[key]==='string') p[key]=msg[key]
          s.status='Look saved in memory'
        }else if(msg.op==='route'&&models59.some(m=>m.id===msg.model)){
          p.route={...route,model:String(msg.model)}
          p.plan59={second:String(msg.second||'')}
          s.status='Mock route only  ·  Both labels use the same fixture'
        }
      }
      emit()
    }
  }
}
export const api=fixture()
