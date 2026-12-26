// SPDX-License-Identifier: MPL-2.0
import {useCopy46} from './Copy46'
import {useRef,useState, type ReactNode} from 'react'
import {ChartNoAxesColumn,Table2,FileText} from 'lucide-react'
import {markdown38,scalar38,series38,value38,type Sheet38,type Preview38} from './data38'
import './results38.css'
import {Insight59,Numerals59} from './Insight59'

function Grid({sheet,empty=false}:{sheet:Sheet38,empty?:boolean}){
 const ui46=useCopy46()

 const [head,...rows]=sheet
 return <div className="grid38" tabIndex={0} role="region" aria-label={ui46("טבלת נתונים")}><table>
 <thead><tr>{head.map((x,j)=><th scope="col" key={j}>{x}</th>)}</tr></thead>
 <tbody>{rows.map((r,i)=><tr key={i}>{r.map((x,j)=><td key={j}><bdi>{x||(empty?'':'—')}</bdi></td>)}</tr>)}</tbody></table></div>
}

function Plot({rows,head,col,time}:{rows:Sheet38,head:string[],col:number,time:boolean}){
 const ui46=useCopy46()

 const [at,point]=useState(rows.length-1)
 const vals=rows.map(r=>value38(r[col])!.n)
 const max=Math.max(...vals),min=Math.min(...vals),lo=Math.min(0,min),hi=Math.max(0,max)
 const x=(i:number)=>600*(i+.5)/vals.length
 const y=(v:number)=>12+130*(hi-v)/(hi-lo||1)
 const bw=Math.min(58,380/vals.length)
 const show=time&&rows.length>2
 const current=rows[at]
 return <>
 <div className="line38"><div aria-live="polite" aria-atomic="true" className="focus38">
 <span>{head[col]} · <bdi>{current[0]}</bdi></span><strong dir="auto">{current[col]}</strong></div>
 <div><small>{ui46("גבוה · ")}<bdi>{rows[vals.indexOf(max)][col]}</bdi></small><small>{ui46("נמוך · ")}<bdi>{rows[vals.indexOf(min)][col]}</bdi></small></div></div>
 <div className="plot38" dir="ltr" role="group" aria-label={ui46('גרף ')+head[col]}>
 <svg viewBox="0 0 600 156" preserveAspectRatio="none" aria-hidden="true">
 {[12,77,142].map(k=><path key={k} d={'M0 '+k+'h600'} stroke="currentColor" opacity=".12" strokeDasharray="3 5"/>)}
 <path d={'M0 '+y(0)+'h600'} stroke="currentColor" opacity=".4"/>
 {show&&<polyline points={vals.map((v,i)=>x(i)+','+y(v)).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>}
 <path d={'M'+x(at)+' 0v155'} stroke="currentColor" opacity=".5" strokeDasharray="4 4"/>
 {vals.map((v,i)=>show?<circle key={i} cx={x(i)} cy={y(v)} r={i===at?5.5:2.8} fill="currentColor"/>:
 <rect key={i} x={x(i)-bw/2} y={Math.min(y(0),y(v))} width={bw} height={Math.max(Math.abs(y(0)-y(v)),1)} rx={3} fill="currentColor" opacity={at===i?1:.36}/>)}
 </svg>
 <div className="targets38">{rows.map((r,i)=><button type="button" key={i} aria-pressed={at===i} aria-label={r[0]+' · '+head[col]+' · '+r[col]} tabIndex={i===at?0:-1}
 onFocus={()=>point(i)} onPointerEnter={()=>point(i)} onClick={()=>point(i)}
 onKeyDown={e=>{
   const next=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?rows.length-1:-1
   if(next>=0&&next<rows.length){e.preventDefault();(e.currentTarget.parentElement?.children[next] as HTMLButtonElement)?.focus()}
 }}><span dir="auto">{rows.length<=9?r[0]:''}</span></button>)}</div>
 </div>
 <small>{rows.length>9?rows[0][0]+' ← '+rows.at(-1)![0]+' · ':''}{ui46("עברו על הגרף, לחצו או השתמשו בחצים · לפי סדר המקור")}</small>
 </>
}

type DisplayProps38={sheet:Sheet38,source:ReactNode,preferTable?:boolean,preferGraph?:boolean,en?:boolean}

export function Display38(props:DisplayProps38){
 // Keep keyboard focus and metric selection across equivalent renders. Reset
 // both before rendering a different sheet, even if its columns look alike.
 const key=JSON.stringify([props.sheet,!!props.preferTable,!!props.preferGraph])
 return <SheetView38 key={key} {...props}/>
}

function SheetView38({sheet,source,preferTable=false,preferGraph=false,en=false}:DisplayProps38){
 const ui46=useCopy46()

 const {rows,metrics,temporal}=series38(sheet)
 // If the plot would discard a column (e.g. row-level exceptions),
 // start with the complete table. A compatible metric is still selectable.
 const lossless=metrics.length>0 && metrics.length===sheet[0].length-1
 const [mode,setMode]=useState(metrics.length&&(lossless||preferGraph)&&!preferTable?'graph':'table')
 const [col,setCol]=useState(metrics[0])
 return <section dir={en?"ltr":"rtl"} className="display38">
 <div className="line38"><div className="kline">
 {!!metrics.length&&<button aria-pressed={mode==='graph'} onClick={()=>setMode('graph')}><ChartNoAxesColumn size={16}/>{ui46("גרף")}</button>}
 <button aria-pressed={mode==='table'} onClick={()=>setMode('table')}><Table2 size={15}/>{ui46("טבלה")}</button>
 <button aria-pressed={mode==='source'} onClick={()=>setMode('source')}><FileText size={15}/>{ui46("מקור")}</button>
 </div><small>{sheet.length-1}{ui46(" שורות")}</small></div>
 {mode==='graph'&&metrics.length>1&&<div className="kline metric38">{metrics.map(i=><button key={i} aria-pressed={col===i} onClick={()=>setCol(i)}>{sheet[0][i]}</button>)}</div>}
 {mode==='graph'&&metrics.includes(col)?<><Plot rows={rows} head={sheet[0]} col={col} time={temporal}/>{rows.length!==sheet.length-1&&<small>{ui46("שורות סיכום מוצגות בטבלה בלבד")}</small>}</>:mode==='table'?<Grid sheet={sheet}/>:source}
 </section>
}
function Caption38({text}:{text:string}){
 // Earlier replies used a single leading Markdown emphasis. Keep all other
 // characters literal, including formula operators, filenames and markup.
 const found=/^\*\*([^\r\n*]+)\*\*(?=\s|$)/u.exec(text)
 return found?<><b>{found[1]}</b>{text.slice(found[0].length)}</>:<>{text}</>
}

function Notes38({value}:{value:string}){
 const ui46=useCopy46()

 const lines=value.split('\n').map(s=>s.replace(/[*#]/g,'').trim()).filter(Boolean)
 const important=lines.find(l=>/אזהרה|חסום|נכשל|לא אומת|נדרש אישור|סכנה|חריגה|חסר מידע|שגיאה|warning|blocked|error/i.test(l))
 if(value.length<=110)return <div className="plain38">{value}</div>
 return <>{important&&<strong>{important.slice(0,150)}</strong>}<details open className="notes38"><summary>{ui46("פירוט והסתייגויות")}</summary><div className="plain38">{value}</div></details></>
}
export function Reply38({text,prompt,children,insight59,en=false,language,tableLayout=false}:{text:string,prompt:string,tableLayout?:boolean,children:ReactNode,insight59?:unknown,en?:boolean,language?:'he'|'en'|null}){
 // Keep the language of a verified answer after reopening or changing the shell locale.
 const contentEnglish=language==='en'||(language!=='he'&&en)
 if(/(?:בלי|ללא) (?:טבלה|תרשים|גרף)|טקסט בלבד|plain text only/i.test(prompt)&&!/בטבלה|כטבלה/.test(prompt))return <>{children}</>
 if(insight59!=null)return <>{text&&<div dir="auto" className="plain38"><Numerals59 text={text}/></div>}<Insight59 data={insight59} en={contentEnglish} tableLayout={tableLayout}/></>
 const result=markdown38(text), metric=scalar38(text)
 if(!result)return metric?<div className="focus38" dir={contentEnglish?"ltr":"rtl"}><span>{metric[0]}</span><strong dir="auto">{metric[1]}</strong></div>:<>{children}</>
 const short=result.before.length<=95
 const notes=[short?'':result.before,result.after].filter(Boolean).join('\n')
 return <>{short&&result.before&&<div dir="auto" className="plain38"><Caption38 text={result.before}/></div>}
 <Display38 en={contentEnglish} sheet={result.table} source={<div className="plain38">{text}</div>} preferTable={tableLayout||/בטבלה|כטבלה|ללא גרף|בלי גרף|table only/i.test(prompt)&&!/וג[ר]ף|עם גרף/.test(prompt)}/>
 {notes&&<Notes38 value={notes}/>}</>
}
