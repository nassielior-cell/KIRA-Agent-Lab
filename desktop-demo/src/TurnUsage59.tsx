// SPDX-License-Identifier: MPL-2.0
/** Only the aggregate supplied by the broker. IDs and credentials stay local to it. */
export type Usage59 = {unavailable:true} | {
  calls:number, measured:number, known:number|null, pending:number, local:number, cloud:number
}

export function TurnUsage59({value,tokens,en}:{value?:Usage59,tokens?:number|null,en:boolean}) {
  const unknown=en?'Usage unavailable':'צריכה לא ידועה'
  if (!value) return tokens ? <> · <bdi>{tokens}</bdi> {en?'tokens':'אסימונים'}</> : null
  if ('unavailable' in value) return <> · {unknown}</>
  const {calls,measured,known,pending,local,cloud}=value
  if (![calls,measured,pending,local,cloud].every(x=>Number.isSafeInteger(x)&&x>=0)
     || !calls || calls!==local+cloud || measured+pending>calls
     || (measured===0 ? known!==null : known===null||!Number.isSafeInteger(known)||known<0))
    return <> · {unknown}</>
  const partial=measured<calls
  const extra=en?`Local ${local} · Cloud ${cloud} · Pending ${pending}`
                :`מקומי ${local} · ענן ${cloud} · בהמתנה ${pending}`
  const label=known===null ? unknown : en?`${known.toLocaleString('en-US')} tokens${partial?' reported':''}`
                                       :`${known.toLocaleString('en-US')} אסימונים${partial?' מדווחים':''}`
  return <> · <bdi title={extra} dir={en?'ltr':'rtl'}>{label} · {partial?
      <>{en?'Measured':'נמדדו'} <bdi dir="ltr">{measured}/{calls}</bdi></>
      :<>{en?'Requests':'בקשות'} {calls}</>}</bdi></>
}

/** The general shell ellipsizes small labels. Chat metadata must stay legible. */
export function TurnMeta59({children,...props}:Parameters<typeof TurnUsage59>[0] & {children:React.ReactNode}) {
  return <small style={{whiteSpace:'normal',overflowWrap:'anywhere',textOverflow:'clip',lineHeight:1.55}}>
    <bdi>{children}</bdi><wbr/><TurnUsage59 {...props}/>
  </small>
}

export function ConversationUsage59({history,en}:{history:ReadonlyArray<{tokens?:number|null,outcome:string,usage59?:Usage59}>,en:boolean}){
 let total=0,measured=false,incomplete=false,pending=false
 for(const row of history){
   const u=row.usage59
   if(row.outcome==='pending'||(u&&'pending' in u&&u.pending>0))pending=true
   if(u&&('unavailable' in u||u.measured+u.pending<u.calls))incomplete=true
   const known=u&&'known' in u?u.known:row.tokens
   if(typeof known==='number'&&Number.isSafeInteger(known)&&known>=0){
     total+=known
     measured=true
   }
 }
 const state=pending?(en?'Usage pending':'המדידה בתהליך'):incomplete?(en?'Usage incomplete':'מדידה חלקית'):''
 const count=total.toLocaleString(en?'en-US':'he-IL')
 if(state)return <>{measured&&<>{count} {en?'measured':'נמדדו'} · </>}{state}</>
 return <>{measured?count:'—'} {en?'tokens':'טוקנים בשיחה'}</>
}
