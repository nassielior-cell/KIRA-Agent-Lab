// SPDX-License-Identifier: MPL-2.0
// Display-only parsing. Keep malformed, incomplete, or ambiguous replies in their original form.
export type Sheet38=string[][]
export type Preview38={thumb40?:string,view39?:"text"|"auto"|"table"|"graph",quotes39?:string[],label39?:string,name:string,digest:string,text:string,truncated:boolean,table?:Sheet38}
function split(line:string){
 return line.trim().replace(/^\||\|$/g,'').split('|').map(v=>v.trim().replace(/^\*\*([^*]+)\*\*$/,'$1'))
}
export function markdown38(text:string){
 // Auto-chart only unambiguous data. Leave Markdown literals, including
 // unclosed fences and mixed blocks, to Hermes' preview-only renderer.
 if(text.length>24000||/(?:\x60{3}|~{3})/.test(text)||text.includes('\\|'))return
 const lines=text.split(/\r?\n/)
 const separator=(v:string)=>v.includes('|')&&split(v).every(x=>/^:?-{3,}:?$/.test(x))
 const i=lines.findIndex(separator)
 if(i<1||lines.slice(i+1).some(separator))return
 const literal=(v:string)=>/^(?: {4}| {0,3}\t)/.test(v)||v.includes('\x60')
 if(literal(lines[i-1])||literal(lines[i]))return
 const head=split(lines[i-1])
 if(head.length<2||head.length>12||!head.every(Boolean)||new Set(head).size!==head.length||split(lines[i]).length!==head.length)return
 const table=[head]
 let j=i+1
 for(;j<lines.length&&lines[j].includes('|');j++){
  if(literal(lines[j]))return
  const row=split(lines[j])
  if(row.length!==head.length||table.length>100||row.some(c=>/^:?-{3,}:?$/.test(c)))return
  table.push(row)
 }
 if(table.length<2)return
 return {table,before:lines.slice(0,i-1).join('\n').trim(),after:lines.slice(j).join('\n').trim()}
}
export function value38(raw:string){
 const m=raw.trim().match(/^([₪$€£]?)\s*([+−-]?(?:0|[1-9]\d{0,11}|[1-9]\d{0,2}(?:,\d{3}){1,3})(?:\.\d{1,8})?)\s*(%|₪|€|£|\$|USD|ILS|EUR|ש״ח|ש"ח|ק״ג|יחידות|שעות|דקות|ms|kg)?$/i)
 if(!m||m[1]&&m[3])return
 const n=Number(m[2].replaceAll(',','').replace('−','-'))
 if(!Number.isFinite(n)||m[2].replace(/\D/g,'').length>15)return
 return {n,unit:m[1]||m[3]||''}
}
export function series38(table:Sheet38){
 const [head,...all]=table
 const rows=all.filter(r=>!/^(סה["״]?כ|סך הכול|סך הכל|total|grand total|ממוצע|average)$/i.test(r[0]))
 const metrics:number[]=[]
 if(rows.length>=2&&rows.length<=50&&rows.every(r=>r[0])&&new Set(rows.map(r=>r[0])).size===rows.length){
  head.forEach((h,i)=>{
   if(!i||/^(id|sku|zip|year|code|phone|date|קוד|מק["״]?ט|מזהה|שנה|טלפון|תאריך|מספר סידורי)$/i.test(h))return
   const vals=rows.map(row=>value38(row[i]))
   if(vals.every(v=>v&&v.unit===vals[0]?.unit))metrics.push(i)
  })
 }
 const temporal=/^(יום|תאריך|חודש|שנה|שבוע|רבעון|תקופה|זמן|day|date|month|year|time|week|quarter|period)$/i.test(head[0])
 return {rows,metrics,temporal}
}
export function scalar38(s:string){
 const match=s.trim().match(/^([א-תa-zA-Z '"״.-]{2,40})\s*[:·=]\s*([^\n]{1,32})$/)
 if(match&&value38(match[2]))return [match[1],match[2]]
}
