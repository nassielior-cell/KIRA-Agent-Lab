// SPDX-License-Identifier: MPL-2.0
import {useEffect, useMemo, useLayoutEffect, useRef, useState} from 'react'
import {Activity, Check, CircleAlert, Clock3, FileCheck2, Inbox, Mail, Pause, Play,
  ShieldCheck, Users, Network, ChevronDown, MessageSquare} from 'lucide-react'
import {Persona} from './live33'
import {Dots45, Mode45, Presence45} from './Motion45'
import {TeamView59, type TeamAnswer} from './TeamView59'
import {Display38} from './results38'
import {useNarrow} from './small'
import {battery, compare, days, offers, people, presence, quantity, stageSeconds, type Report} from './review'
import {Threads44} from './Threads44'
import {AccessPanel59} from './Access59'
import {Mark45} from './Brand45'
import {journal} from './journal'
import './desk.css'

type Props = {en:boolean, light:boolean, theme:()=>void}
type Decision = 'approved'|'held'|null

export default function Review({en, light, theme}:Props) {
  const t = (a:string,b:string) => en ? a : b
  const [limit, setLimit] = useState('5')
  const [first, setFirst] = useState('7')
  const [step,setStep] = useState(0)
  const [paused,pause] = useState(false)
  const [cancelled,cancel] = useState(false)
  const [decision,decide] = useState<Decision>(null)
  const [allowed,grant] = useState(true)
  const [edited,edit] = useState(false)
  const [quiet,silence] = useState(false)
  const narrow = useNarrow()
  const [page,show] = useState('conversation')
  const [selected,setSelected] = useState('lead')
  const roster = useRef<HTMLDialogElement>(null)
  const [hidden,hide] = useState(document.hidden)
  useEffect(()=>{
    const visibility=()=>hide(document.hidden)
    document.addEventListener('visibilitychange',visibility)
    return ()=>document.removeEventListener('visibilitychange',visibility)
  },[])
  const running = step>0 && step<6
  const result = useMemo(()=>compare(limit,first),[limit,first])
  const {state,modes} = useMemo(()=>presence(step),[step])
  const timer = useRef({step:0,remaining:0})
  const scope = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const focused = useRef(false)
  const canRun = !!result && allowed
  const staff = people.map(p=>({...p,active:true,eyes:'bright',style44:'candy',role:p.id,name:t(p.name,p.he)}))
  const face = (id:string,size=38) => <Persona p={staff.find(x=>x.id===id)!} size={size}/>
  const fmt = (d:number) => t(d===1?'1 day':d+' days', d===1?'יום אחד':d===2?'יומיים':d+' ימים')
  const hours = (n:number|null) => n===null ? t('Missing','חסר') : t(n+' h',n+' שעות')
  const roles = [
    t('Assign work and write the brief','חלוקת העבודה ועריכת הסיכום'),
    t('Find deadlines in unread mail','איתור מועדים בהודעות חדשות'),
    t('Price the requested quantity','חישוב המחיר לכמות המבוקשת'),
    t('Check each quote against the brief','אימות מול הדרישות')
  ]
  const access = [
    t('Team replies and draft only','תשובות הצוות וטיוטה בלבד'),
    t('Read five sample messages','קריאת חמש הודעות לדוגמה'),
    t('Read four offers and calculate totals','קריאת ארבע הצעות וחישוב עלויות'),
    t('Read the brief and cross-check offers','קריאת הדרישות ואימות ההצעות')
  ]

  // A pause preserves the unelapsed part of the current stage.
  useEffect(()=>{
    if (!running) { timer.current.step=0; return }
    if (paused||hidden) return
    if (timer.current.step !== step) timer.current = {step,remaining:stageSeconds[step]*1000}
    const start = performance.now()
    const id = window.setTimeout(()=>setStep(step+1),timer.current.remaining)
    return ()=>{clearTimeout(id);timer.current.remaining=Math.max(0,timer.current.remaining-performance.now()+start)}
  },[step,paused,hidden,running])
  useLayoutEffect(()=>{
    if(step>1 && step<6)return
    if(focused.current){
      heading.current?.focus({preventScroll:true})
      window.scrollTo(0,0)
    }
    focused.current=true
  },[step])
  function go(next:number) {
    if(next && !canRun)return
    route('conversation')
    cancel(next===0 && running)
    if(step===6) edit(true)
    decide(null)
    pause(false)
    setStep(next)
  }
  function openAccess() {
    if(running) pause(true)
    scope.current?.showModal()
  }
  function field(id:string, label:string, value:string, update:(x:string)=>void) {
    return <label>{label}<input id={id} inputMode="numeric" type="text" value={value} dir="ltr"
      aria-invalid={!days(value)} aria-describedby="range" onChange={e=>update(e.target.value)}/></label>
  }
  function inbox(editable:boolean) {
    return <section id={editable?'inbox':undefined}>
      <h2 className="kline"><Inbox size={20}/>{t('Unread mail','הודעות חדשות')} · 5</h2>
      <div className="letter hot">
        <b>{t('Event desk','צוות האירוע')}</b>
        <div><strong><Clock3 size={16}/> {t('Urgent · Reply by 14:00 today','דחוף · יש להשיב היום עד 14:00')}</strong>
          <p>{t('We need '+quantity+' event lights with at least '+battery+' hours of battery life.',
            'לאירוע דרושות '+quantity+' מנורות עם חיי סוללה של '+battery+' שעות לפחות.')}</p></div>
        {editable ? field('deadline',t('Due in days','מועד אספקה בימים'),limit,setLimit) :
          <span>{t('Within ','תוך ')}{fmt(Number(limit))}</span>}
      </div>
      {offers.map((x,i)=><div key={x.name} className="letter">
        <b dir="ltr">{x.name}</b>
        <div><p>{t(x.units+' in stock at $'+x.price+' each. ',x.units+' במלאי במחיר '+x.price+' דולר ליחידה. ')}
          {x.hours===null?t('Battery life to follow.','משך הסוללה יימסר בהמשך.'):
            t('Battery lasts '+x.hours+' hours.','הסוללה מספיקה ל־'+x.hours+' שעות.')}</p></div>
        {i===0 && editable ? field('delivery',t('Delivery days','ימי אספקה'),first,setFirst) :
          <span>{fmt(i?x.days:Number(first))}</span>}
      </div>)}
      {editable&&<small id="range" role="status" className={result?'':'error'}>
        {result?t('Try changing Luma Bay’s delivery from 7 to 4 days. Both fields accept whole days from 1 to 14.',
          'נסו לשנות את זמן האספקה של Luma Bay מ־7 ל־4 ימים. אפשר להזין מספר שלם בין 1 ל־14 בשני השדות.'):
          t('Enter whole days from 1 to 14 in both fields.','יש להזין מספר ימים שלם בין 1 ל־14 בשני השדות.')}</small>}
    </section>
  }
  function conflict(r:Report) {
    return r.fixes ? t('Luma Bay was marked on time. Its offer says '+fmt(r.delivery)+' against a limit of '+fmt(r.deadline)+'.',
      'ההצעה של Luma Bay סומנה כעומדת במועד, אך זמן האספקה הוא '+fmt(r.delivery)+' והמועד המרבי הוא '+fmt(r.deadline)+'.'):
      t('Luma Bay meets the deadline. Pine Arc offers only 6 hours against the 8 required.',
        'האספקה של Luma Bay בזמן. הסוללה של Pine Arc מספיקה רק ל־6 שעות מתוך 8 הדרושות.')
  }
  function messages(r:Report) {
    const notes = [
      t('Reply by 14:00 today. Need 24 lights within '+fmt(r.deadline)+' and at least 8 hours per charge.',
        'תשובה עד 14:00 היום. דרושות 24 מנורות תוך '+fmt(r.deadline)+' ולפחות 8 שעות עבודה לטעינה.'),
      t('Luma Bay at $432 looks on time. Bright Vale costs $480. Check both against the deadline.',
        'נראה ש־Luma Bay תעמוד במועד במחיר 432 דולר. Bright Vale מציעה 480 דולר. נדרש אימות המועדים.'),
      r.fixes?t('Corrected Luma Bay to late. Pine Arc fails the battery check. Opal Run needs clarification.',
        'תיקנתי את סיווג Luma Bay לאיחור. הסוללה של Pine Arc לא מספיקה. דרוש בירור מול Opal Run.'):
        t('Luma Bay confirmed. Pine Arc fails the battery check. Opal Run needs clarification.',
          'ההצעה של Luma Bay מתאימה. הסוללה של Pine Arc לא מספיקה. דרוש בירור מול Opal Run.')
    ]
    const rows:TeamAnswer['rows'] = staff.slice(1).map(({id,name},i)=>{
      const ready = step >= (i===2?4:3)
      const state = ready ? i===1 && step===3 ? 'unverified' : 'answered' :
        step===1 || i===2 && step<3 ? 'waiting':'working'
      const detail = i===1 && step>=4 ? t('Totals for 24 lights range from $384 to $480. Delivery checked against each message.',
        'עלות 24 מנורות נעה בין 384 ל־480 דולר. מועדי האספקה נבדקו מול ההודעות.') : notes[i]
      return {id,name,state,detail: ready ? detail : i===2 && step<3 ? t('Needs the deadline and the quote totals.','מחכה למועד האספקה ולמחירים.') :
        step===3&&i===2 ? t('Checking the original mail.','בודק את הודעת המקור.') : roles[i+1]}
    })
    return <div className="kreply"><TeamView59 avatar={id=>face(id)}
      view={{kind:'interview',layout:'list',english:en,rows,hidden:[]}}/></div>
  }
  function progress(r:Report) {
    const titles = ['',t('Lead assigns the work','ראש הצוות מחלק את העבודה'),
      t('Inbox and Quotes work in parallel','הדואר והצעות המחיר נבדקים במקביל'),
      r.fixes?t('Delivery conflict found','נמצאה סתירה במועד האספקה'):t('Battery shortfall found','נמצא פער בזמן הסוללה'),
      r.fixes?t('Late offer removed from the shortlist','הצעה מאוחרת הוסרה מהרשימה'):t('Checks complete','האימות הושלם'),
      t('Lead prepares the reply','ראש הצוות מכין תשובה')]
    const body = ['',t('Inbox and Quotes can start together. Review needs both results before Lead can draft.',
      'אפשר לקרוא דואר ולחשב עלויות במקביל. בקרת האיכות תתחיל אחרי קבלת שני התוצרים ורק אז תיכתב הטיוטה.'),
      t('Inbox is reading five messages. Quotes is calculating four totals for the same quantity.',
        'סוכן הדואר קורא חמש הודעות. סוכן הצעות המחיר מחשב ארבע עלויות לאותה כמות.'), conflict(r),
      t('Review returned the checked figures to Lead. Opal Run did not specify battery life.',
        'הנתונים המאומתים הועברו לראש הצוות. בהצעת Opal Run לא צוין משך הסוללה.'),
      r.best?t(r.best.name+' has the lowest total among confirmed matches.', 'ההצעה הזולה שעומדת בכל הדרישות היא של '+r.best.name+'.'):
        t('No offer meets all requirements. Request revised terms.', 'אין הצעה שעומדת בכל הדרישות. נבקש הצעות מעודכנות.')]
    return <section className="progress">
      <div className="track" aria-hidden="true">{stageSeconds.slice(1).map((_,i)=><span key={i} className={i<step?'on':''}/>)}</div>
      <div aria-live="polite" aria-atomic="true">
        <h2 className={step===3?'error':''}>{paused?t('Paused · ','מושהה · '):''}{titles[step]}</h2>
        <p>{body[step]}</p>
      </div>
      {messages(r)}
      <button onClick={()=>go(6)}>{t('Skip to brief','מעבר ישיר לסיכום')}</button>
    </section>
  }
  function brief(r:Report) {
    const {best}=r
    const labels=[t('Supplier','ספק'),t('Stock','מלאי'),t('Total','סה״כ'),t('Battery','סוללה'),
      t('Delivery','אספקה'),t('Decision','החלטה')]
    const rows = r.rows.map(x=>[x.name,String(x.units),'$'+x.total,hours(x.hours),fmt(x.days),x.qualifies?
      t('Meets all','מתאים'):[x.checks[1]==='unknown'?t('Ask','לברר'):x.checks[1]==='no'?t('Too short','זמן קצר'):'',
      x.checks[2]==='no'?t('Late','איחור'):''].filter(Boolean).join(' · ')])
    const summary = best ? t(best.name+' · $'+best.total, best.name+' · '+best.total+' דולר') : t('No confirmed match','אין התאמה מאומתת')
    const action = best?t('Please confirm we can proceed with '+best.name+' at $'+best.total+' for 24 lights. Delivery takes '+fmt(best.days)+', with '+best.hours+' hours per charge.',
      'נא לאשר את הבחירה ב־'+best.name+' במחיר '+best.total+' דולר ל־24 מנורות. זמן אספקה של '+fmt(best.days)+' ו־'+best.hours+' שעות עבודה לטעינה.'):
      t('Please hold the order while we request revised offers for delivery within '+fmt(r.deadline)+'.',
        'נא להשהות את ההזמנה עד לקבלת הצעות מעודכנות לאספקה תוך '+fmt(r.deadline)+'.')
    return <section id="brief">
      <div aria-live="polite">
        <h2 id="recommendation">{best ? <><bdi>{best.name}</bdi> · {en?'$'+best.total:best.total+' דולר'}</> : summary}</h2>
        <p>{best?t('Lowest total meeting all three requirements. ','המחיר הנמוך ביותר שעומד בשלוש הדרישות. '):
          t('Request faster delivery before choosing. ','בקשו אספקה מהירה יותר לפני הבחירה. ')}
          {t('24 lights · 8 h minimum · due within ','24 מנורות · לפחות 8 שעות · אספקה תוך ')}{fmt(r.deadline)}</p>
      </div>
      <div id="comparison">
        {narrow ? <dl>{rows.map(([name,...values])=><div key={name}><dt><bdi>{name}</bdi> · <bdi>{values[1]}</bdi></dt>
          <dd>{values[0]} {t('in stock','במלאי')} · {values[2]} · {values[3]} · <strong>{values[4]}</strong></dd></div>)}</dl> :
          <Display38 sheet={[labels,...rows]} preferTable en={en} source={inbox(false)}/>}
      </div>
      <p className="urgent"><Clock3 size={17}/> {t('Reply by 14:00 today. Ask Opal Run to confirm battery life.',
        'יש להשיב היום עד 14:00 ולברר את משך הסוללה מול Opal Run.')}</p>
      <div id="draft" className="kpermit">
        <strong>{t('Draft to Event desk','טיוטה לצוות האירוע')}</strong>
        <p>{action}</p>
        {!decision ? <><button className="kprimary" id="approve" onClick={()=>decide('approved')}><Check size={17}/>{t('Approve draft','אישור הטיוטה')}</button>
          <button id="decline" onClick={()=>decide('held')}>{t('Hold for changes','החזרה לעריכה')}</button></>:
          <button onClick={()=>decide(null)}>{t('Reconsider','בחינה מחדש')}</button>}
        <p role="status" id="decision">{decision==='approved'?t('Approved locally. Nothing sent or ordered.','אושר מקומית. לא נשלחה הודעה ולא בוצעה הזמנה.'):
          decision==='held'?t('Held. Edit the inputs to revise the brief.','מושהה. שנו את הנתונים כדי לעדכן את הסיכום.'):
          t('Local review only. Sending and ordering are disabled.','אישור מקומי בלבד. שליחה והזמנה חסומות.')}</p>
      </div>
      <details><summary>{t('Review trail and original messages','תהליך הבדיקה והודעות המקור')}</summary><p>{conflict(r)}</p>{messages(r)}{inbox(false)}</details>
    </section>
  }
  const active = staff.find(member=>member.id===selected) || staff[0]
  const route=(next:string,id='lead')=>{
    roster.current?.close()
    setSelected(id)
    show(next)
    window.scrollTo(0,0)
  }
  const team=<aside>
    <div className="kline"><strong className="logo33"><Users size={17}/>{t('Team','הצוות')}</strong>
      {narrow&&<button onClick={()=>roster.current?.close()}>{t('Close','סגירה')} ×</button>}
    </div>
    {staff.map((a,i)=><button className="krow" id={'member-'+a.id} data-activity={modes[a.id]||undefined} key={a.id}
      aria-pressed={a.id===selected} onClick={()=>route('conversation',a.id)}>
      <span className="presence54"><Persona size={38} p={a}/>{!paused&&<Dots45 id={a.id}/>}</span>
      <span><b>{a.name}</b><small>{roles[i]}</small>
        <small>{paused?t('Paused','מושהה'):<Mode45 id={a.id}>{i===0?t('Team lead','ראש הצוות'):step===6?t('Done','הושלם'):t('Available','זמין')}</Mode45>}</small>
      </span>
    </button>)}
    <button className="motion33" aria-pressed={quiet} onClick={()=>silence(!quiet)}><Activity size={15}/>
      {quiet?t('Enable motion','הפעלת תנועה'):t('Reduce motion','הפחתת תנועה')}</button>
  </aside>
  const isLead=selected==='lead'
  const trail=result?journal(result,step,en,decision):[]
  const current=trail.filter(x=>x.src===selected||x.dst===selected)
  const userTask=t('Review my unread emails, flag urgent tasks and compare supplier quotes. Draft a reply for my approval.',
    'עברו על המיילים החדשים, סמנו משימות דחופות והשוו הצעות מחיר. הכינו טיוטת תשובה לאישורי.')
  const agent=staff.indexOf(active)
  const tab=(key:string,label:string,Icon:typeof Activity)=><button id={key} aria-pressed={page===key&&(key!=='conversation'||isLead)} onClick={()=>route(key)}>
    <Icon size={15}/>{label}</button>
  const rule={scope:'sample',actor:'lead',action:t('Read the sample quotes','קריאת הצעות הדוגמה'),resource:['inbox','quotes','review'],
    service:t('Fictional mail','דואר לדוגמה'),account:t('Event desk','צוות האירוע'),members:[]}
  return <Presence45 s={state} quiet={quiet||paused} en={en}>
    <section className={'kteam noir33'+(quiet||paused?' quiet33':'')} id="workspace" data-step={step} dir={en?'ltr':'rtl'} lang={en?'en':'he'}>
      {narrow?<dialog ref={roster} className="roster" aria-label={t('Team','צוות')}>{team}</dialog>:team}
      <main>
        <div className="desk">
          <header>
            <div className="head33">
              {narrow&&<button id="roster" aria-haspopup="dialog" onClick={()=>roster.current?.showModal()}><Users size={17}/>{t('Team','צוות')}</button>}
              <span className="presence54">{face(active.id,43)}{!paused&&<Dots45 id={active.id}/>}</span>
              <div><strong>{active.name}</strong><small>{paused?t('Paused','מושהה'):<Mode45 id={active.id}>{t('Available','זמין')}</Mode45>}</small></div>
              <details className="model33">
                <summary><Mark45 id="local" size={17}/>{t('Offline','ללא רשת')}<ChevronDown size={14}/></summary>
                <div className="drop33">
                  <b>{t('Model routing','ניתוב מודלים')}</b>
                  <p>{t('The desktop supports local model selection. This example runs without a model or provider. No messages leave this tab.',
                    'ביישום המחשב אפשר לבחור מודל מקומי. בדוגמה אין מודל או ספק פעיל. ההודעות נשארות בלשונית.')}</p>
                </div>
              </details>
            </div>
            <nav className="kline" aria-label={t('Workspace','סביבת עבודה')}>
              {tab('conversation',t('Lead chat','שיחת צוות'),MessageSquare)}
              {tab('threads',t('Communication','תקשורת'),Activity)}
              {tab('reporting',t('Hierarchy','היררכיה'),Network)}
              <button id="access" onClick={openAccess}><ShieldCheck size={15}/>{t('Team & access','צוות והרשאות')}</button>
            </nav>
          </header>
          {page==='threads' ? <div className="screen33">
            <p>{t('Sample timeline · Open an event to read the message.','ציר זמן לדוגמה · פתחו אירוע כדי לקרוא את ההודעה.')}</p>
            <Threads44 profiles={staff} en={en} locked busy={running} events={trail} problem={false}
              act={(op)=>{if(op==='stop')go(0)}} edit={()=>{}} job44="lights"/>
            <button className="kprimary" onClick={()=>route('conversation')}>{t('Back to Lead','חזרה לראש הצוות')}</button>
          </div> : page==='reporting'?<section className="screen33 org32">
            <h2>{t('Reporting to Lead','כפיפות לראש הצוות')}</h2>
            <p>{t('Inbox and Quotes work in parallel. Review needs both replies before Lead can draft.','הדואר והצעות המחיר נבדקים במקביל. בקרת איכות זקוקה לשתי התשובות לפני שראש הצוות יכין טיוטה.')}</p>
            {staff.slice(1).map((p,i)=><button key={p.id} className="roleLine" onClick={()=>route('conversation',p.id)}>
              {face(p.id)}<strong>{p.name}</strong><span>{roles[i+1]}</span></button>)}
          </section>:!isLead?<section className="screen33">
            <h2>{roles[agent]}</h2>
            <p>{access[agent]}</p>
            {current.length?current.map(e=><article key={e.seq}>
              <div className="kline">{face(e.src,24)}<b>{staff.find(a=>a.id===e.src)?.name}</b><small>{e.at.slice(11)}</small></div>
              <p className={e.src===active.id?'kreply':'kquestion'}>{e.body}</p></article>):
              <p className="kquestion">{t('No assignment yet. Start the review in Lead chat.','אין עדיין משימה. התחילו את הבדיקה בשיחת הצוות.')}</p>}
            <button className="kprimary" onClick={()=>route('conversation')}>{t('Back to Lead','חזרה לראש הצוות')}</button>
          </section>:<article data-message-at="sample">
            {step!==6&&<div id="request" className="kquestion">{userTask}</div>}

          <div className="actions">
            <h1 ref={heading} tabIndex={-1}>{running?<Activity/>:step===6?<FileCheck2/>:<Mail/>}
              {running?t('Team activity','פעילות הצוות'):step===6?t('Event lighting brief','סיכום תאורה לאירוע'):t('Event lighting','תאורה לאירוע')}</h1>
            <div className="kline">
              {step===0 && <>
                <button className="kprimary" disabled={!canRun} id="start" onClick={()=>go(1)}><Play size={17}/>{t('Run review','הפעלת הצוות')}</button>
                {edited && <button id="recalculate" disabled={!canRun} onClick={()=>go(6)}>{t('Recalculate now','חישוב מיידי')}</button>}
              </>}
              {running&&<>
                <button className="kprimary" id="pause" onClick={()=>pause(!paused)}>{paused?<Play size={16}/>:<Pause size={16}/>}{paused?t('Resume','המשך'):t('Pause','השהיה')}</button>
                <button id="cancel" onClick={()=>go(0)}>{t('Cancel','ביטול')}</button></>}
              {step===6&&<button id="edit" onClick={()=>go(0)}>{t('Edit inputs','שינוי נתונים')}</button>}
            </div>
          </div>
          {!allowed&&<p className="error" role="alert"><CircleAlert size={17}/> {t('Review blocked. Allow reading in Team & access.','הבדיקה חסומה. הפעילו קריאה בצוות והרשאות.')}</p>}
          {cancelled&&<p role="status">{t('Review cancelled. Your inputs are intact.','הבדיקה בוטלה. הנתונים נשמרו.')}</p>}
          {step===0 ? inbox(true) : result && (running ? progress(result) : brief(result))}
          </article>}
          <div className="footnote">
            <p>{t('Python checked each input pair offline. The browser ranks matching offers. Messages and team activity are simulated.',
              'כל צמד ערכים נבדק מראש בפייתון. הדפדפן מדרג את ההצעות המתאימות. ההודעות ופעילות הסוכנים מדומות.')}</p>
            <div className="kline">
              <a href="https://github.com/nassielior-cell/KIRA-Agent-Lab/tree/v1.2.0">{t('Source','קוד מקור')}</a>
              <a href="THIRD_PARTY_NOTICES.txt">{t('Licenses','רישיונות')}</a>
              <button onClick={theme}>{light?t('Dark mode','מצב כהה'):t('Light mode','מצב בהיר')}</button>

            </div>
          </div>
        </div>
      </main>
      <dialog ref={scope} aria-labelledby="scopeTitle">
        <h2 id="scopeTitle">{t('Team & access','צוות והרשאות')}</h2>
        {staff.map(({id,name},i)=><div className="kline" key={id}>{face(id,32)}<div><b>{name}</b><p>{access[i]}</p></div></div>)}
        {step===0&&<label><input id="permit" type="checkbox" checked={allowed} onChange={e=>grant(e.target.checked)}/>
          {t('Allow sample mail analysis','לאפשר ניתוח דואר לדוגמה')}</label>}
        <p>{t('Simulated access. No accounts, sending or orders. Change permissions before a run.',
          'הרשאות מדומות. אין חשבונות, שליחה או הזמנות. אפשר לשנות הרשאות לפני ההפעלה.')}</p>
        <details>
          <summary>{t('View rule · read only','תצוגת הרשאה לקריאה בלבד')}</summary>
          <AccessPanel59 en={en} sessionId="sample" people={staff} waiting={true}
            panel={{version:1,rules:[{...rule,id:'read',at:'2026-12-01T13:00',mode:allowed?'task':'block'}],events:[]}}
            act={()=>{}}/>
        </details>
        <button className="kprimary" id="close" onClick={()=>scope.current?.close()}>{t('Close','סגירה')}</button>
      </dialog>
    </section>
  </Presence45>
}