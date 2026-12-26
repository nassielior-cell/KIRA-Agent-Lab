// SPDX-License-Identifier: MPL-2.0
import {useCopy46} from './Copy46'
import {useRef,useState,useLayoutEffect} from 'react'
import {motion,useReducedMotion} from 'motion/react'
import {Persona} from './live33'
type Row={role:string,active:boolean,id:string,name:string,shape:string,color:string,parentId?:string}
type Pt={x:number,y:number}
export function Chart<T extends Row>({rows,enter}:{rows:T[],enter:(a:T)=>void}){
 const ui46=useCopy46()

 const [factor,zoom]=useState(1)
 const [shift,move]=useState<Record<string,Pt>>({})
 const drag=useRef<{id:string,start:Pt,base:Pt}|null>(null)
 const reduced=useReducedMotion()
 const box=useRef<HTMLDivElement>(null)
 const [view,size]=useState({x:800,y:540})
 const [offset,pan]=useState<Pt>({x:0,y:0})
 useLayoutEffect(()=>{const el=box.current;if(!el)return
 const observer=new ResizeObserver(([z])=>{if(z)size({x:z.contentRect.width,y:z.contentRect.height})})
 observer.observe(el);return ()=>observer.disconnect()},[])
 const positions=new Map<string,Pt>()
 const seen=new Set<string>()
 let cursor=0
 function layout(a:T,level:number):number{
    if(seen.has(a.id))return cursor
    seen.add(a.id)
    const children=rows.filter(c=>c.parentId===a.id&&!seen.has(c.id))
    const xs=children.map(c=>layout(c,level+1))
    const x=xs.length?(xs[0]+xs[xs.length-1])/2:24+244*cursor++
    positions.set(a.id,{x,y:24+136*level});return x
 }
 const lead=rows.find(a=>a.id==='kira-lead')
 if(lead)layout(lead,0)
 const bottom=Math.max(24,...Array.from(positions.values()).map(p=>p.y))
 const orphans=rows.filter(a=>!seen.has(a.id))
 const middle=positions.get('kira-lead')?.x??300
 orphans.forEach((a,i)=>positions.set(a.id,{x:middle+(i-(orphans.length-1)/2)*244,y:bottom+155}))
 const radius=Math.max(230,...Array.from(positions.values()).map(p=>Math.abs(p.x-middle)+140))
 positions.forEach((p,id)=>positions.set(id,shift[id]??{x:p.x-middle+radius-110,y:p.y}))
 const width=2*radius,height=Math.max(300,...Array.from(positions.values()).map(t=>t.y+116))
 const scale=Math.max(.1,Math.min(1,view.x/width,view.y/height))*factor
 return <><div className="kline">
 <button onClick={()=>zoom(Math.max(.4,factor-.2))}>−</button>
 <label>{ui46("תצוגה ")}{Math.round(scale*100)}% <input aria-label={ui46("גודל תרשים")} type="range" value={factor} min=".4" max="3" step=".05" onChange={e=>zoom(+e.target.value)}/></label>
 <button onClick={()=>zoom(Math.min(3,factor+.2))}>+</button>
 <button onClick={()=>pan({x:0,y:0})}>{ui46("מרכוז")}</button>
 <button onClick={()=>{move({});pan({x:0,y:0});zoom(1)}}>{ui46("התאמה למסך")}</button></div>
 <div className="stage40" ref={box} dir="ltr" onPointerDown={e=>{if((e.target as Element).closest('button'))return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:'',start:{x:e.clientX,y:e.clientY},base:offset}}} onPointerMove={e=>{const d=drag.current;if(d&&d.id==='')pan({x:d.base.x+e.clientX-d.start.x,y:d.base.y+e.clientY-d.start.y})}} onLostPointerCapture={()=>drag.current=null}>
 <div style={{width,height,position:'absolute',left:(view.x-scale*width)/2+offset.x,top:12+offset.y,transformOrigin:'top left',transform:'scale('+scale+')'}}>
 <svg width={width} height={height} style={{position:'absolute',inset:0}}>{rows.map(a=>{
    const p=positions.get(a.parentId??''),c=positions.get(a.id)!
    if(!p)return null
    const mid=(p.y+62+c.y)/2
    return <path key={a.id} stroke="currentColor" opacity=".45" strokeWidth="1.8" fill="none" d={['M',p.x+110,p.y+62,'C',p.x+110,mid,c.x+110,mid,c.x+110,c.y].join(' ')}/>
 })}</svg>
 {rows.map(a=>{
   const pos=positions.get(a.id)!
   return <motion.div key={a.id} className="knode" style={{left:pos.x,top:pos.y}} initial={false} whileHover={reduced?undefined:{scale:1.02}}>
   <button aria-label={'הזזת '+a.name} style={{cursor:'grab',touchAction:'none'}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:a.id,start:{x:e.clientX,y:e.clientY},base:pos}}}
    onLostPointerCapture={()=>{drag.current=null}} onPointerMove={e=>{
     const d=drag.current;if(!d||d.id!==a.id)return
     move(prev=>({...prev,[a.id]:{x:Math.max(0,d.base.x+(e.clientX-d.start.x)/scale),y:Math.max(0,d.base.y+(e.clientY-d.start.y)/scale)}}))
    }}>⠿</button>
   <button dir="rtl" onClick={()=>enter(a)}><Persona p={a} size={36}/><span>{a.name}</span></button>
   </motion.div>
 })}</div></div>{!!orphans.length&&<small>{ui46("ללא שיוך ל־Lead · ")}{orphans.map(p=>p.name).join(' · ')}</small>}</>
}
