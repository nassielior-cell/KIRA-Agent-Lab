// SPDX-License-Identifier: MPL-2.0
import {createRoot} from 'react-dom/client'
import {useLayoutEffect, useState, useEffect} from 'react'
import Team from './team'
import {memory} from './memory'
import {useEnglish46} from './Copy46'
import './host.css'
import Review from './ReviewDesk'

function Workspace() {
  const en = useEnglish46()
  const [lab, setLab] = useState(location.hash==='#lab')
  useEffect(()=>{
    const change = () => setLab(location.hash==='#lab')
    window.addEventListener('hashchange',change)
    return ()=>window.removeEventListener('hashchange',change)
  },[])
  const [revision, setRevision] = useState(0)
  const [light, setLight] = useState(false)
  useLayoutEffect(() => {
    document.documentElement.lang = en ? 'en' : 'he'
    document.documentElement.dir = en ? 'ltr' : 'rtl'
    document.documentElement.classList.toggle('light',light)
    document.documentElement.classList.toggle('product',!lab)
    document.title = en ? 'KIRA Desktop · Team demo' : 'KIRA Desktop · הדגמת צוות'
  },[en,light,lab])
  function changeLanguage() {
    memory.setItem('k40.lang',en?'he':'en')
    window.dispatchEvent(new Event('kira-language'))
  }
  return <>
    <div id="notice">
      <b dir="ltr">{lab?"KIRA · Engineering Archive":"KIRA Desktop"}</b>
      <span>{en ? 'Synthetic inbox · Simulated agents' : 'תיבה לדוגמה · סוכנים מדומים'}</span>
      {!lab&&<button id="language" type="button" lang={en?'he':'en'} onClick={changeLanguage}>{en?'עברית':'English'}</button>}
      <button id="reset" type="button" onClick={()=>{setRevision(x=>x+1);window.scrollTo(0,0)}}>{en?'Reset':'איפוס'}</button>
      {lab&&<button id="product" onClick={()=>location.hash='conversation'}>{en?'Back to inbox':'חזרה לדואר'}</button>}
    </div>
    {lab ? <Team key={revision}/> : <Review key={revision} en={en} light={light}
      theme={()=>setLight(!light)}/>}
  </>
}
createRoot(document.getElementById('root')!).render(<Workspace/>)
