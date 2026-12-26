// SPDX-License-Identifier: MPL-2.0
import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import './MessageTools59.css'
export function usePicker59(context:string) {
 const ref=useRef<HTMLDetailsElement>(null)
 useLayoutEffect(()=>{if(ref.current)ref.current.open=false},[context])
 useEffect(()=>{
   const outside=(event:Event)=>{
     const picker=ref.current
     if(!picker?.open||event.composedPath().includes(picker))return
     // A single Back press belongs to the foremost control. Let the
     // click handler close this disclosure before consuming a visit.
     const back=event.target instanceof Element?event.target.closest('[data-return59]'):null
     if(back&&picker.closest('.kteam')?.contains(back))return
     picker.open=false
   }
   const escape=(event:KeyboardEvent)=>{
     if(!event.defaultPrevented&&event.key==='Escape'&&ref.current?.open){
       event.preventDefault()
       ref.current.open=false
       ref.current.querySelector('summary')?.focus()
     }
   }
   document.addEventListener('pointerdown',outside,true)
   document.addEventListener('keydown',escape)
   return ()=>{
      document.removeEventListener('pointerdown',outside,true)
      document.removeEventListener('keydown',escape)
   }
 },[])
 return ref
}

export function Choice59({name,value,options,disabled,select}:{name:string,value:string,options:{id:string,label:string,disabled?:boolean}[],disabled:boolean,select:(id:string)=>void}){
 const container=useRef<HTMLDetailsElement>(null)
 const current=options.find(opt=>opt.id===value)
 function close(){
   if(container.current){
     container.current.open=false
     container.current.querySelector('summary')?.focus()
   }
 }
 return <details className="pick59" ref={container} onKeyDown={ev=>{
    if(ev.key==='Escape'&&container.current?.open){ev.preventDefault();ev.stopPropagation();close()}
    if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){
       ev.preventDefault()
       const base=container.current
       if(!base)return
       base.open=true
       const els=Array.from(base.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
       const pos=els.indexOf(document.activeElement as HTMLButtonElement)
       if(els.length)els[(pos<0?(ev.key==='ArrowDown'?0:els.length-1):(pos+(ev.key==='ArrowDown'?1:-1)+els.length)%els.length)].focus()
    }
 }}>
  <summary>{name} · <bdi>{current?.label??value}</bdi></summary>
  <div role="group" aria-label={name}>
  {options.map(opt=><button type="button" key={opt.id} aria-pressed={opt.id===value} disabled={disabled||opt.disabled} onClick={()=>{close();if(value!==opt.id)select(opt.id)}}>{opt.label}</button>)}
  </div>
 </details>
}
