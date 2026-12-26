// SPDX-License-Identifier: MPL-2.0
import React, {useState} from 'react'
import {Choice59} from './MessageTools59'

type Run={passed:number,scored:number,domains:Record<string,number[]>,timeMedian:number,rate:number,firstMedian:number,firstN:number,rateN:number}
export type Model59={analysisOnly?:boolean,id:string,hash:string,installed:boolean,bestFor?:string[],unsupported?:string[],scores?:{date:string,direct:Run,product:Run,hold:boolean,draftRecheck:boolean}}
export type Plan59={measured?:boolean,second?:string,emergency?:string,inherited?:boolean,team?:{model:string,second:string,emergency:string}}
export type Switch59={review?:string,outline?:{category:string,goal:string,constraint?:string},worker:string,mode:string,primary:string,selected:string,reason:string}
const domain:Record<string,string[]>={all:['כל המבחנים','All tests'],L:['עברית והקשר','Language'],V:['ראייה','Vision'],M:['תעדוף','Triage'],T:['בחירת כלי','Tools'],P:['תכנון','Planning'],D:['ניתוח וכתיבה','Data and writing']}

export function rate59(run:Run|undefined,key:string){
 const pair=run&&(key==='all'?[run.passed,run.scored]:run.domains[key])
 return pair&&pair[1]>0?Math.round(pair[0]*100/pair[1])+'% · '+pair[0]+'/'+pair[1]:null
}
export function LocalPlan59({models,current,plan,lead,en,locked,certified,send}:{certified?:boolean,models:Model59[],current:string,plan:Plan59,lead:boolean,en:boolean,locked:boolean,send:(payload:Record<string,string>)=>void}){
 const [section,pick]=useState('all')
 const [inspect,review]=useState('')
 const second=plan.second||''
 const last=plan.emergency||''
 const available=models.filter(m=>m.installed&&m.scores&&!m.scores.hold)
 const tr=(he:string,english:string)=>en?english:he
 function set(model:string,backup:string,emergency:string,planMode='self'){
   send({provider:'ollama',model,second:backup,emergency,planMode})
 }
 const grade=(m:Model59,run=m.scores?.product)=>m.unsupported?.includes(section)?tr('לא נתמך','Not supported'):rate59(run,section)??tr('טרם נבדק','Untested')
 const show=(m:Model59)=>({id:m.id,label:m.id+' · '+(!m.installed?tr('לא מותקן','Not installed'):m.scores?.hold?tr('חסום לבדיקה','Safety hold'):grade(m)),disabled:!available.includes(m)})
 const reviewers=models.filter(m=>m.installed&&m.analysisOnly&&m.scores?.hold&&m.id!==current&&m.id!==second)
 const empty={id:'',label:tr('ללא','None')}
 const item=models.find(m=>m.id===inspect)||models.find(m=>m.id===current)
 const data=item?.scores
 const top=available.find(m=>m.bestFor?.includes(section)&&!m.unsupported?.includes(section))
 const suggested=available.find(m=>m.bestFor?.includes('all'))
 const usable=(model:string,next='',review='')=>{
   const chain=[model,next,review].filter(Boolean)
   return Boolean(model)&&new Set(chain).size===chain.length&&available.some(m=>m.id===model)
     &&(!next||available.some(m=>m.id===next))
     &&(!review||(!!next&&models.some(m=>m.id===review&&m.installed&&m.analysisOnly&&m.scores?.hold)))
 }
 const valid=usable(current,second,last)
 const validTeam=plan.team&&usable(plan.team.model,plan.team.second,plan.team.emergency)
 const keep=(value:string,options:{id:string,label:string,disabled?:boolean}[])=>{
   if(!value||options.some(o=>o.id===value))return options
   return [...options,{id:value,label:value+' · '+tr('לא זמין','Unavailable'),disabled:true}]
 }
 if(certified)return <small role="status">
   {tr('מסלול מוסמך · נעול לדגם שנבדק','Certified workflow · locked to the tested model')} · <bdi>{current}</bdi>
   {!available.some(m=>m.id===current)&&<> · {tr('הזמינות לא אומתה','Availability unverified')}</>}
 </small>
 if(!models.length)return <small>{tr('זמינות המודלים לא אומתה','Local inventory unavailable')}</small>
 return <div className="models59" style={{display:'grid',gap:6,minWidth:0}}>
  <Choice59 name={tr('מודל מקומי','Local model')} value={current} options={keep(current,models.map(show))} disabled={locked} select={id=>{review('');set(id,id===second?'':second,id===second||id===last?'':last)}}/>
  <small>{tr('שני הדגמים מדומים. הבחירה משנה תווית בלבד. לא מחובר מודל.','Both choices change the label only. No model is connected.')}</small>
 </div>
}
