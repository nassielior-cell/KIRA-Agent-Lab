// SPDX-License-Identifier: MPL-2.0
import {useEffect, useLayoutEffect, useRef, useState} from 'react'
import {Activity, Check, CircleAlert, Clock3, FileCheck2, FlaskConical, Inbox, Mail, Pause, Play,
  ShieldCheck, UsersRound} from 'lucide-react'
import {Persona} from './live33'
import {Dots45, Presence45} from './Motion45'
import {TeamView59, type TeamAnswer} from './TeamView59'
import {Display38} from './results38'
import {useNarrow} from './small'
import {battery, compare, days, offers, people, presence, quantity, stageSeconds, type Report} from './review'
import './desk.css'

type Props = {en:boolean, light:boolean, theme:()=>void, openLab:()=>void}
type Decision = 'approved'|'held'|null

export default function Review({en, light, theme, openLab}:Props) {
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
  const running = step>0 && step<6
  const result = compare(limit,first)
  const {state,modes} = presence(step)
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
    if (paused) return
    if (timer.current.step !== step) timer.current = {step,remaining:stageSeconds[step]*1000}
    const start = performance.now()
    const id = window.setTimeout(()=>setStep(step+1),timer.current.remaining)
    return ()=>{clearTimeout(id);timer.current.remaining=Math.max(0,timer.current.remaining-performance.now()+start)}
  },[step,paused,running])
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
        <h2 id="recommendation">{summary}</h2>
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
  return <Presence45 s={state} quiet={quiet||paused} en={en}>
    <section className="kteam noir33" id="workspace" data-step={step} dir={en?'ltr':'rtl'}>
      {!narrow&&<aside><div className="kline"><b className="logo33"><UsersRound size={19}/>{t('Team','צוות')}</b></div>
        {staff.map(({id,name},i)=><button key={id} className="krow" onClick={openAccess}>
          <span className="presence54">{face(id,40)}{!paused&&<Dots45 id={id}/>}</span>
          <span><b>{name}</b><small>{roles[i]}</small>
            {running && <small className="mode">{paused?t('Paused','מושהה'):modes[id]==='wait'?t('Waiting','ממתין'):
              modes[id]?t('Working','בעבודה'):step===1?t('Assigned','הוקצה'):t('Done','הושלם')}</small>}</span>
        </button>)}
        <div className="sideNote"><ShieldCheck size={19}/><p>{t('Read and analyze only. No mail account or model connected.',
          'קריאה וניתוח בלבד. אין חיבור לחשבון דואר או למודל.')}</p></div>
      </aside>}
      <main>
        <div className="desk">
          <div className="head33">{face('lead',43)}
            <div><strong>{t('Lead','ראש הצוות')}</strong>
              <small>{step===6?t('Decision brief','סיכום להחלטה'):running?t('Team activity','פעילות צוות'):t('New request','בקשה חדשה')}</small></div>
            <button id="access" onClick={openAccess}><ShieldCheck size={17}/>{t('Team & access','צוות והרשאות')}</button>
          </div>
          {step!==6&&<div id="request" className="kquestion">{t('Review my unread emails, flag urgent tasks and compare supplier quotes. Draft a reply for my approval.',
            'עברו על המיילים החדשים, סמנו משימות דחופות והשוו הצעות מחיר. הכינו טיוטת תשובה לאישורי.')}</div>}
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
          <div className="footnote">
            <p>{t('Python checked each input pair offline. The browser ranks matching offers. Messages and team activity are simulated.',
              'כל צמד ערכים נבדק מראש בפייתון. הדפדפן מדרג את ההצעות המתאימות. ההודעות ופעילות הסוכנים מדומות.')}</p>
            <div className="kline">
              <a href="https://github.com/nassielior-cell/KIRA-Agent-Lab/tree/v1.1.0">{t('Source','קוד מקור')}</a>
              <a href="THIRD_PARTY_NOTICES.txt">{t('Licenses','רישיונות')}</a>
              <button onClick={theme}>{light?t('Dark mode','מצב כהה'):t('Light mode','מצב בהיר')}</button>
              <button aria-pressed={quiet} onClick={()=>silence(!quiet)}>{t('Reduce motion','הפחתת תנועה')}</button>
              {!running&&<button id="lab" onClick={openLab}><FlaskConical size={16}/>{t('Open technical lab','למעבדה הטכנית')}</button>}
            </div>
            <details id="history">
              <summary>{t('What happened in a real desktop run?', 'מה קרה בהרצה אמיתית של יישום המחשב?')}</summary>
              <p>{t('26 December 2026 · In a separate desktop test, Lead asked two team members to check their assigned roles. After one approval, both workers ran in parallel via Hermes Agent with local Qwen3.5 9B. Each role lookup returned a reply that matched its source. The run recorded eleven local calls and zero cloud calls.',
                '26 בדצמבר 2026 · בבדיקה נפרדת ביישום השולחני ביקש ראש הצוות משני סוכנים לבדוק את תפקידיהם. אחרי אישור אחד הם פעלו במקביל באמצעות Hermes Agent ומודל מקומי Qwen3.5 9B. כל אחד החזיר תשובה שתאמה לרישום שלו. נרשמו 11 קריאות מקומיות ואפס קריאות לענן.')}</p>
              <p>{t('Coverage was partial. Other members were outside the allowed scope, disabled or in testing. Both replies survived a restart. A follow-up asking for a list in English went to the wrong tool and failed the evidence check. This summary omits the private conversation. The supplier exercise above is a separate simulation.',
                'הכיסוי היה חלקי. יתר חברי הצוות היו מחוץ להיקף המותר, מושבתים או בבדיקה. שתי התשובות נשמרו אחרי הפעלה מחדש. בקשת המשך לרשימה באנגלית נותבה לכלי שגוי ונפסלה בבדיקת המקורות. תוכן השיחה פרטי. תרחיש הספקים הוא הדמיה נפרדת.')}</p>
            </details>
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
        <button className="kprimary" id="close" onClick={()=>scope.current?.close()}>{t('Close','סגירה')}</button>
      </dialog>
    </section>
  </Presence45>
}