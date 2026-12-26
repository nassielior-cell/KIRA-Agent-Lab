// SPDX-License-Identifier: MPL-2.0
import {Children, type ReactNode, useId, useLayoutEffect, useRef, useState} from 'react'
import {ArrowLeft, ArrowRight, ChartNoAxesCombined, Table2, FileText, Minus, Plus, RotateCcw} from 'lucide-react'
import './insight59.css'

const charts=['line','bar','combo','pie'] as const
type Chart=typeof charts[number]
const types=[...charts,'table','flow','blocks','formula','timeline','progress'] as const
type Kind=typeof types[number]
type Cell=number|string
interface Frame {kind:Kind,title:string,columns:string[],rows:Cell[][],unit?:string,source?:string}
type Props={frame:Frame,en:boolean}
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=1e15
const safe=(v:unknown,n=240):v is string=>typeof v==='string'&&v.length<=n&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(v)
const label=(v:unknown)=>safe(v)&&v.trim().length>0
const edgeTypes=['data','control','dependency','feedback']
const relationNames=(en:boolean)=>en?['Data','Control','Dependency','Feedback']:['מידע','בקרה','תלות','משוב']
const fields=['kind','title','columns','rows','unit','source']

// Validate again at the display boundary. Old history may come from a different broker revision.
export function frame59(raw:unknown):Frame|null{
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(key=>!fields.includes(key)))return null
 const {kind,title,columns,rows,unit,source}=raw as Frame
 if(!types.includes(kind)||!label(title)||unit!==undefined&&!safe(unit,80)||source!==undefined&&!safe(source,2000))return null
 if(!Array.isArray(columns)||columns.length<2||columns.length>9||!columns.every(label))return null
 if(!Array.isArray(rows)||!rows.length||rows.length>100)return null
 for(const row of rows){
  if(!Array.isArray(row)||row.length!==columns.length||!row.every(x=>safe(x)||finite(x)))return null
  if(typeof row[0]==='string'&&!label(row[0]))return null
  if(kind==='flow'||kind==='blocks'){
    if(rows.length>20||columns.length>5||!label(row[0])||!label(row[1])||row.length>2&&!edgeTypes.includes(String(row[2])))return null
  }else if(kind==='formula'){
    if(columns.length!==2||!String(row[1]).trim())return null
  }else if(kind!=='table'){
    if(!row.slice(1).every(finite))return null
    if(kind==='pie'&&(columns.length!==2||Number(row[1])<0))return null
    if(kind==='combo'&&columns.length<3)return null
    if(kind==='progress'&&(columns.length!==3||Number(row[1])<0||Number(row[2])<=0||!Number.isFinite(Number(row[1])/Number(row[2])*100)))return null
    if(kind==='timeline'&&(columns.length!==3||row[2]<row[1]))return null
  }
 }
 if(kind==='pie'&&(!rows.some(row=>Number(row[1])>0)||unit==='%'&&Math.abs(rows.reduce((a,r)=>a+Number(r[1]),0)-100)>1e-9))return null
 if((kind==='bar'||kind==='combo')&&rows.every(r=>typeof r[0]==='number')&&new Set(rows.map(r=>r[0])).size!==rows.length)return null
 return {kind,title,columns,rows,unit,source}
}
const ink=(n:number)=>'var(--ink59-'+n%8+')'
const metric=(x:Cell,unit?:string)=>String(x)+(typeof x==='number'&&unit?' '+unit:'')
const labelShort=(x:Cell)=>Array.from(String(x)).length>7?Array.from(String(x)).slice(0,6).join('')+'…':String(x)
const tick=(v:number)=>Math.abs(v)>=1e7||Math.abs(v)>0&&Math.abs(v)<1e-4?v.toExponential(3):Number(v.toPrecision(4)).toString()
const pct=(v:number)=>Number((v*100).toPrecision(4))+'%'
const asClock=(f:Frame)=>f.kind==='timeline'&&f.unit==='minutes'&&f.rows.every(row=>row.slice(1).every(x=>typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<=1440))
const clock=(mins:number)=>[Math.floor(mins/60),mins%60].map(n=>String(n).padStart(2,'0')).join(':')
const titleOf=(f:Frame,k:number)=>f.columns[k]+(k&&f.unit?' · '+(asClock(f)?'HH:mm':f.unit):'')
const isPlot=(kind:Kind):kind is Chart=>charts.some(c=>c===kind)

function Table({frame:f,en}:Props){
 const relations=(f.kind==='flow'||f.kind==='blocks')?relationNames(en):null
 const display=(cell:Cell,j:number)=>asClock(f)&&typeof cell==='number'?clock(cell):
   relations&&j===2?relations[edgeTypes.indexOf(String(cell))]:String(cell)
 return <div className="i59scroll" tabIndex={0} role="region" aria-label={f.title}><table className="i59table">
  <thead><tr>{f.columns.map((_,i)=><th scope="col" key={i}><bdi>{titleOf(f,i)}</bdi></th>)}</tr></thead>
  <tbody>{f.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>
    <span className="i59key" aria-hidden>{titleOf(f,j)}</span>
    <bdi data-cell59={display(cell,j)} dir={typeof cell==='number'?'ltr':'auto'}>{cell===''?<span aria-label={en?'Empty':'ריק'}>—</span>:display(cell,j)}</bdi>
  </td>)}</tr>)}</tbody>
 </table></div>
}

function Formula({frame:f}:Props){
 return <dl className="i59math">{f.rows.map(([name,expr],i)=><div key={i}>
   <dt dir="auto">{name}</dt><dd dir="ltr"><bdi>{expr}</bdi></dd>
 </div>)}</dl>
}

function Tracks({frame:f,en}:Props){
 const timeline=f.kind==='timeline'
 const stamp=(x:number)=>asClock(f)?clock(x):x
 const lo=Math.min(...f.rows.map(r=>Number(r[1]))),hi=Math.max(...f.rows.map(r=>Number(r[2])))
 const span=hi-lo
 return <div className="i59tracks">
 <div className="i59small"><bdi>{f.columns[1]}</bdi> / <bdi>{f.columns[2]}</bdi> <bdi>{asClock(f)?'HH:mm':f.unit}</bdi></div>
 {timeline&&<div className="i59line" dir="ltr"><b>{stamp(lo)}</b><span>{en?'Time':'זמן'}</span><b>{stamp(hi)}</b></div>}
 {f.rows.map(([label,a,b],i)=>{
   const x=Number(a),y=Number(b),ratio=timeline?(span?(y-x)/span:0):x/y
   const start=timeline&&span?(x-lo)/span:0
   return <div key={i}><div className="i59line">
    <bdi>{label}</bdi><bdi dir="ltr">{stamp(x)} {timeline?'→':'/'} {asClock(f)?clock(y):metric(y,f.unit)}{!timeline?' · '+pct(ratio):''}</bdi>
   </div>
   <div aria-hidden className="i59rail" dir="ltr">
   <div style={{left:(100*start)+'%',width:(100*Math.min(1,ratio))+'%',background:ink(i)}}/>
   {timeline&&!ratio&&<i style={{left:(100*start)+'%'}}/>}
   </div></div>
 })}
 </div>
}

// Add the decimal spellings shown in the source tab. A binary floating point
// running sum can display a spurious final digit even for 0.1 plus 0.2.
function decimalSum(rows:Cell[][]){
 const parts=rows.map(r=>{
  const [coefficient,power='0']=String(r[1]).split('e')
  const [whole,fraction='']=coefficient.split('.')
  return {n:BigInt(whole+fraction),e:Number(power)-fraction.length}
 })
 const scale=Math.min(0,...parts.map(p=>p.e))
 const total=parts.reduce((a,p)=>a+p.n*10n**BigInt(p.e-scale),0n)
 const digits=String(total).padStart(1-scale,'0')
 if(!scale)return digits
 const decimals=digits.slice(scale).replace(/0+$/,'')
 return digits.slice(0,scale)+(decimals?'.'+decimals:'')
}

function Pie({frame:f,en}:Props){
 const [at,set]=useState(0)
 const exact=decimalSum(f.rows),sum=Number(exact)
 let offset=0
 return <div className="i59pie">
   <figure>
    <svg viewBox="0 0 180 180" aria-hidden="true" direction="ltr">
     {f.rows.map((r,i)=>{
       const arc=Number(r[1])/sum,angle=360*offset-90
       offset+=arc
       return arc>0?<circle key={i} cx="90" cy="90" r="69" fill="none" pathLength="1"
        transform={'rotate('+angle+' 90 90)'} stroke={ink(i)} strokeWidth={i===at?29:21}
        strokeDasharray={arc+' '+(1-arc)} opacity={i===at?1:0.69}
        onPointerEnter={()=>set(i)} onClick={()=>set(i)}/>:null
     })}
    </svg>
    <strong dir="ltr">{pct(Number(f.rows[at][1])/sum)}</strong>
   </figure>
   <div className="i59slices" role="group" aria-label={f.columns[0]}>
    <small>{en?'Total':'סה״כ'} · <bdi dir="ltr">{exact}{f.unit&&' '+f.unit}</bdi></small>
    {f.rows.map(([label,n],i)=><button key={i} type="button" aria-pressed={at===i}
      onPointerEnter={()=>set(i)} onFocus={()=>set(i)} onClick={()=>set(i)}>
      <i style={{background:ink(i)}}/><bdi>{label}</bdi><bdi dir="ltr">{metric(n,f.unit)}</bdi>
    </button>)}
   </div>
 </div>
}

function Cartesian({frame:f,en,mode}:{frame:Frame,en:boolean,mode:Chart}){
 const [hidden,hide]=useState<number[]>([])
 const [at,point]=useState(f.rows.length>8?0:f.rows.length-1)
 const [pinned,pin]=useState(false)
 const indices=f.columns.slice(1).map((_,i)=>i+1)
 const shown=indices.filter(k=>!hidden.includes(k))
 const bar=(k:number)=>mode==='bar'||mode==='combo'&&k<f.columns.length-1
 const bars=shown.filter(bar),values=f.rows.flatMap(r=>shown.map(k=>Number(r[k])))
 const lo=Math.min(...values,0),hi=Math.max(...values,0)
 const n=f.rows.length
 // Size the drawing space, not the data. Let dense charts scroll horizontally
 // while keeping the selected values together below the plot.
 const viewport=useRef<HTMLDivElement>(null)
 const [available,setAvailable]=useState(0)
 const [short,setShort]=useState(false)
 useLayoutEffect(()=>{
   const el=viewport.current
   if(!el)return
   const chat=el.closest('.kscroll')
   const measure=()=>{
     setAvailable(el.clientWidth)
     setShort(!!chat && chat.clientHeight>0 && chat.clientHeight<340)
   }
   measure()
   if(typeof ResizeObserver==='undefined')return
   const observer=new ResizeObserver(measure)
   observer.observe(el)
   if(chat)observer.observe(chat)
   return ()=>observer.disconnect()
 },[])
 const left=94,top=18,bottom=short?92:171
 const width=Math.max(292,available-left-13,n*Math.max(66,10*bars.length))
 const numeric=f.rows.every(r=>typeof r[0]==='number')
 const xValues=f.rows.map((r,i)=>numeric?Number(r[0]):i)
 const minX=Math.min(...xValues),maxX=Math.max(...xValues)
 const gap=Math.min(68,width/n)
 const x=(i:number)=>left+(maxX===minX?width/2:gap/2+(width-gap)*((xValues[i]-minX)/(maxX-minX)))
 const y=(v:number)=>bottom-(hi===lo?0:(bottom-top)*((v-lo)/(hi-lo)))
 const ordered=xValues.map((_,i)=>i).sort((a,b)=>x(a)-x(b))
 const distances=ordered.slice(1).map((k,i)=>x(k)-x(ordered[i]))
 const bw=Math.min(34,gap*.78/Math.max(1,bars.length),...distances.map(v=>v*.78/Math.max(1,bars.length)))
 const yTicks=hi===lo?[0]:[hi,(hi+lo)/2,lo]
 const navigate=(e:React.KeyboardEvent)=>{
   const keys=new Map(Object.entries({ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:n-1}))
   if(e.key==='Escape'){pin(false);return}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();pin(!pinned);return}
   const k=keys.get(e.key)
   if(k===undefined)return
   const next=Math.max(0,Math.min(n-1,k))
   e.preventDefault();point(next)
   const el=e.currentTarget
   el.scrollLeft=x(next)*el.scrollWidth/(width+left+12)-el.clientWidth/2
 }
 function move(e:React.PointerEvent<SVGSVGElement>|React.MouseEvent<SVGSVGElement>,click=false){
   if(pinned&&!click)return
   const bounds=e.currentTarget.getBoundingClientRect()
   if(!bounds.width)return
   const target=(e.clientX-bounds.left)*(width+left+12)/bounds.width
   const pick=ordered.reduce((a,b)=>Math.abs(x(a)-target)<=Math.abs(x(b)-target)?a:b)
   point(pick);if(click)pin(!pinned||pick!==at)
 }
 const sr=f.rows[at].map((v,i)=>f.columns[i]+' '+(i?metric(v,f.unit):v)).join(' · ')
 const labels:number[]=[]
 const last=ordered.at(-1)!
 for(const i of ordered){
   if(!labels.length||x(i)-x(labels.at(-1)!)>=62&&(i===last||x(last)-x(i)>=62))labels.push(i)
 }
 return <>
  <div ref={viewport} className="i59scroll i59graph" dir="ltr" aria-description={en?'Move across the chart or use arrow keys. Click to pin.':'עברו על הגרף או השתמשו בחצים. לחיצה מקבעת את הערכים.'} role="slider" aria-label={f.columns[0]} tabIndex={0}
    aria-valuemin={1} aria-valuemax={n} aria-valuenow={at+1} aria-valuetext={sr} onKeyDown={navigate}>
    <svg aria-hidden viewBox={'0 0 '+(width+left+12)+' '+(bottom+33)} style={{minWidth:width+left+12}}
     onPointerMove={move} onClick={e=>move(e,true)}>
     {yTicks.map((v,i)=><g key={i}>
      <text x={left-10} y={y(v)+4} textAnchor="end">{tick(v)}</text>
      <path d={'M'+left+' '+y(v)+'h'+width} opacity=".18" stroke="currentColor" strokeDasharray="3 5"/>
     </g>)}
     <path d={'M'+left+' '+y(0)+'h'+width} opacity=".45" stroke="currentColor"/>
     <path stroke="currentColor" strokeDasharray="3 4" opacity=".6" d={'M'+x(at)+' '+top+'V'+bottom}/>
     {bars.map((k,j)=>f.rows.map((r,i)=>{
       const value=Number(r[k])
       return <rect key={i} x={x(i)+bw*(j-bars.length/2)} y={Math.min(y(0),y(value))} rx="2"
        width={bw*.94} height={Math.abs(y(value)-y(0))} fill={ink(k-1)} opacity={i===at?1:.76}/>
     }))}
     {shown.filter(k=>!bar(k)).map(k=><g key={k} fill={ink(k-1)}>
       <polyline stroke={ink(k-1)} strokeWidth="2.5" fill="none" strokeLinejoin="round"
        points={f.rows.map((r,i)=>x(i)+','+y(Number(r[k]))).join(' ')}/>
       {f.rows.map((r,i)=><circle key={i} r={i===at?5:2.7} cx={x(i)} cy={y(Number(r[k]))}/>)}
     </g>)}
     {labels.map(i=><text key={i} x={x(i)} y={bottom+23} textAnchor="middle" direction={typeof f.rows[i][0]==='string'&&!en?'rtl':'ltr'}>{labelShort(f.rows[i][0])}</text>)}
    </svg>
  </div>
  <div className="i59readout">
   <span><small>{f.columns[0]} · </small><strong><bdi>{f.rows[at][0]}</bdi></strong></span>
  <div className="i59series">
   {indices.map(k=><button type="button" key={k} aria-pressed={shown.includes(k)} disabled={shown.length===1&&shown[0]===k}
    onClick={()=>hide(hidden.includes(k)?hidden.filter(i=>i!==k):[...hidden,k])}>
     <i className={bar(k)?'':'i59dash'} style={{background:ink(k-1)}}/>
     <bdi>{f.columns[k]}</bdi><strong dir="ltr">{metric(f.rows[at][k],f.unit)}</strong>
   </button>)}
  </div>
   <button type="button" title={en?'Move across the chart or use arrow keys. Click to pin.':'עברו על הגרף או השתמשו בחצים. לחיצה מקבעת את הערכים.'} aria-pressed={pinned} onClick={()=>pin(!pinned)}>{pinned?(en?'Release':'שחרור'):(en?'Pin':'קיבוע')}</button>
  </div>
 </>
}

function Network({frame:f,en}:Props){
 const [scale,zoom]=useState(1)
 const [current,select]=useState(0)
 const drag=useRef<{x:number,y:number,left:number,top:number}|null>(null)
 const marker=useId().replace(/[^a-zA-Z0-9_-]/g,'')
 const labels=Array.from(new Set(f.rows.flatMap(r=>[String(r[0]),String(r[1])])))
 const unit=177,margin=15,canvas=unit*labels.length+2*margin
 const center=(i:number)=>margin+unit*((en?i:labels.length-1-i)+.5)
 const names=relationNames(en)
 const wires=f.rows.map(([a,b,type],i)=>{
  const src=labels.indexOf(String(a)),dst=labels.indexOf(String(b)),kind=Math.max(0,edgeTypes.indexOf(String(type)))
  return {src,dst,kind,lower:kind===3||dst<=src,i}
 })
 const related=(i:number)=>wires.filter(w=>w.src===i||w.dst===i)
 const choose=(n:number)=>select(n)
 function arcs(lower:boolean){
   const edges=wires.filter(w=>w.lower===lower)
   const h=edges.length?30+14*edges.length:8
   return <svg aria-hidden width={canvas} height={h} style={{display:'block'}}>
    {edges.map(({src,dst,kind,i},j)=>{
     const dir=lower?1:-1
     const port=(index:number,from:boolean)=>{
       const slots=edges.flatMap(w=>[...(w.src===index?[w.i*2]:[]),...(w.dst===index?[w.i*2+1]:[])])
       return center(index)+120*((slots.indexOf(2*i+(from?0:1))+1)/(slots.length+1)-.5)
     }
     const a=port(src,true),b=port(dst,false),y=lower?0:h
     const lane=y+dir*(20+14*j),end=y+dir*2
     const relevant=src===current||dst===current
     return <g key={i} opacity={relevant?1:.48}>
      <path d={'M'+a+' '+y+'V'+lane+'H'+b+'V'+(end+dir*6)}
        stroke={ink(kind)} strokeWidth={relevant?2.1:1.6} strokeLinejoin="round" fill="none"
        strokeDasharray={['','7 4','2 3','8 3 2 3'][kind]}/>
      <polygon points={b+','+end+' '+(b-4)+','+(end+dir*7)+' '+(b+4)+','+(end+dir*7)} fill={ink(kind)}/>
     </g>
    })}
   </svg>
 }
 const arrow=en?<ArrowRight size={14}/>:<ArrowLeft size={14}/>
 return <>
  <div className="i59line">
   <div className="i59keys">{names.map((s,i)=>wires.some(w=>w.kind===i)&&<span key={i}><i style={{background:ink(i)}}/>{s}</span>)}</div>
   <div className="i59zoom">
    <button type="button" aria-label={en?'Zoom out':'הקטנה'} disabled={scale<=.75} onClick={()=>zoom(scale-.25)}><Minus size={15}/></button>
    <button type="button" aria-label={en?'Reset zoom':'איפוס הגדלה'} onClick={()=>zoom(1)}><RotateCcw size={14}/>{100*scale}%</button>
    <button type="button" aria-label={en?'Zoom in':'הגדלה'} disabled={scale>=2} onClick={()=>zoom(scale+.25)}><Plus size={15}/></button>
   </div>
  </div>
  <div className="i59scroll i59map" tabIndex={0} role="region" aria-label={f.title}
   onPointerDown={e=>{
    if(e.button!==0||(e.target as Element).closest('button')||e.pointerType==='touch')return
    const node=e.currentTarget
    drag.current={x:e.clientX,y:e.clientY,left:node.scrollLeft,top:node.scrollTop}
    node.setPointerCapture(e.pointerId)
   }}
   onPointerMove={e=>{
    const d=drag.current
    if(!d||!e.currentTarget.hasPointerCapture(e.pointerId))return
    e.currentTarget.scrollLeft=d.left+d.x-e.clientX
    e.currentTarget.scrollTop=d.top+d.y-e.clientY
   }}
   onLostPointerCapture={()=>{drag.current=null}}>
    <div style={{width:canvas,zoom:scale,marginInline:'auto'}}>
     {arcs(false)}
     <div className="i59nodes" style={{paddingInline:margin}}>
      {labels.map((label,i)=><div key={i} style={{width:unit}}>
       <button type="button" aria-pressed={i===current} aria-controls={marker} onClick={()=>choose(i)}
        onFocus={()=>choose(i)} onPointerEnter={()=>choose(i)}><bdi>{label}</bdi></button>
      </div>)}
     </div>
     {arcs(true)}
    </div>
  </div>
  <div className="i59links" id={marker}>
   {related(current).map(({kind,i,src,dst})=><div key={i}>
    <div className="i59keys"><span><i style={{background:ink(kind)}}/>{names[kind]}</span>
      <bdi>{labels[src]}</bdi>{arrow}<bdi>{labels[dst]}</bdi></div>
    {f.rows[i].slice(3).map((v,k)=>v!==''&&<div key={k}><small>{f.columns[k+3]} · </small><bdi>{v}</bdi></div>)}
   </div>)}
  </div>
 </>
}

const captions:Record<Kind,[string,string]>={
 line:['קווים','Lines'],bar:['עמודות','Bars'],pie:['עוגה','Pie'],combo:['משולב','Combined'],table:['טבלה','Table'],
 blocks:['בלוקים','Blocks'],flow:['זרימה','Flow'],timeline:['ציר זמן','Timeline'],progress:['התקדמות','Progress'],formula:['נוסחה','Formula']
}
function Visual({frame:f,en,tableLayout=false}:Props&{tableLayout?:boolean}){
 const [mode,set]=useState<Kind|'source'>(tableLayout?'table':f.kind)
 const plot=isPlot(f.kind)
 const title=(kind:Kind)=>captions[kind][Number(en)]
 const options=plot?charts.filter(kind=>frame59({...f,kind})!==null):[]
 const shared={frame:f,en}
 return <section className="insight59" data-plot={charts.some(kind=>kind===mode)||undefined} dir={en?'ltr':'rtl'} aria-label={f.title}>
  <div className="i59line">
   <strong dir="auto">{f.title}</strong>
   <div className="i59tabs" role="group" aria-label={en?'View':'תצוגה'}>
    {f.kind!=='table'&&<button type="button" aria-pressed={mode!=='source'&&mode!=='table'} onClick={()=>set(f.kind)}>
     <ChartNoAxesCombined size={15}/>{plot?(en?'Chart':'גרף'):title(f.kind)}</button>}
    <button type="button" aria-pressed={mode==='table'} onClick={()=>set('table')}><Table2 size={15}/>{title('table')}</button>
    <button type="button" aria-pressed={mode==='source'} onClick={()=>set('source')}><FileText size={15}/>{en?'Source':'מקור'}</button>
   </div>
  </div>
  {mode==='source'?<div>
    <p dir="auto">{f.source||(en?'Source not provided':'לא צוין מקור')}</p>
    <pre dir="ltr" className="i59scroll">{JSON.stringify({columns:f.columns,rows:f.rows,unit:f.unit},null,2)}</pre>
   </div>:
   mode==='table'?<Table {...shared}/>:
   mode==='flow'||mode==='blocks'?<Network {...shared}/>:
   mode==='formula'?<Formula {...shared}/>:
   mode==='timeline'||mode==='progress'?<Tracks {...shared}/>:
   <><div className="i59types">
    {options.map(k=><button type="button" key={k} aria-pressed={mode===k} onClick={()=>set(k)}>{title(k)}</button>)}
   </div>
   {mode==='pie'?<Pie {...shared}/>:<Cartesian {...shared} mode={mode}/>}</>}
  {f.source&&mode!=='source'&&<small dir="auto">{en?'Source':'מקור'} · <bdi>{f.source}</bdi></small>}
 </section>
}

export function Insight59({data,en=false,tableLayout=false,viewId}:{data:unknown,en?:boolean,tableLayout?:boolean,viewId?:string}){
 const frame=frame59(data)
 return frame?<Visual key={JSON.stringify([frame.kind,viewId??frame,tableLayout])} frame={frame} en={en} tableLayout={tableLayout}/>:<small role="status">
   {en?'The data did not pass validation. No chart was drawn.':'הנתונים לא עברו אימות. התרשים לא הוצג.'}
 </small>
}

// Isolate range direction in mixed Hebrew and Latin paragraphs without
// inserting invisible marks into text copied to the clipboard.
// A plain numerical equality has no strong LTR characters. Isolate the
// whole run before splitting out shorter ranges. Do not change saved text.
const operand59 = String.raw`[+−-]?\d{1,18}(?:[.,]\d{1,12})?%?`
const equality59 = new RegExp(String.raw`(?<![\w./:+−-])((?:$O[ \t]{0,4}(?:[-+−×*/÷]|[=≈])[ \t]{0,4}){1,12}$O)(?![\w/:]|[.,]\d)`.replaceAll('$O',operand59),'gu')

function numberRun59(text:string,ranges:boolean) {
 if (!ranges && !/[=≈]/u.test(text)) return text
 const chunks=text.split(equality59)
 return chunks.map((part,i)=>{
  if (i%2 && /[=≈]/u.test(part)) return <bdi dir="ltr" key={i}>{part}</bdi>
  if(!ranges) return part
  return part.split(/([±−+-]?\d{1,18}(?:[.,]\d{1,12})?(?:[ \t]{0,3}[-–—−][ \t]{0,3}[−+-]?\d{1,18}(?:[.,]\d{1,12})?)+|[±−+-]?\d{1,18}(?:[.,]\d{1,12})?[ \t]{1,2}[A-Za-zµ°%][A-Za-zµ°%/²³]{0,17}(?![A-Za-z])|[±−+]\d{1,18}(?:[.,]\d{1,12})?)/u).map((part,i)=>i%2?<bdi dir="ltr" key={i}>{part}</bdi>:part)
 })
}

// Use Hermes's text decorator. Do not rewrite Markdown or descend into
// links, code, math nodes or other components.
export function arithmetic59(children:ReactNode):ReactNode {
 return Children.map(children,child=>typeof child==='string'?numberRun59(child,false):child)
}

export function Numerals59({text}:{text:string}){
 if(!/[\u0590-\u08ff]/u.test(text))return <>{text}</>
 return <>{numberRun59(text,true)}</>
}
