// SPDX-License-Identifier: MPL-2.0
import {createRoot} from 'react-dom/client'
import {useLayoutEffect} from 'react'
import Team from './team'
import {useEnglish46} from './Copy46'
import './host.css'

function Workspace() {
  const en = useEnglish46()
  useLayoutEffect(() => {
    document.documentElement.lang = en ? 'en' : 'he'
    document.documentElement.dir = en ? 'ltr' : 'rtl'
  },[en])
  return <>
    <div id="notice">
      <b dir="ltr">KIRA Desktop</b>
      <span>{en ? 'Isolated demo · Mock responses' : 'הדגמה מבודדת · תשובות מדומות'}</span>
      <a href="https://github.com/nassielior-cell/KIRA-Agent-Lab/tree/v1.0.0">{en ? 'Source' : 'קוד מקור'}</a>
      <a href="THIRD_PARTY_NOTICES.txt">{en ? 'Licenses' : 'רישיונות'}</a>
      <button id="reset" type="button" onClick={()=>location.reload()}>{en ? 'Reset' : 'איפוס'}</button>
    </div>
    <Team/>
  </>
}
createRoot(document.getElementById('root')!).render(<Workspace/>)
