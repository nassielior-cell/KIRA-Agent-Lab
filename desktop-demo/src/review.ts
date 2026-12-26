// SPDX-License-Identifier: MPL-2.0
import data from './reviews.json'
import {activity45} from './Motion45'

export const {quantity, battery, offers, waves} = data
export const stageSeconds = [0, 3, 5, 5, 4, 3]

export function days(value: string) {
  return /^([1-9]|1[0-4])$/.test(value) ? Number(value) : null
}

export function compare(limit: string, first: string) {
  const deadline = days(limit), delivery = days(first)
  if (deadline === null || delivery === null) return null
  const result = data.decisions[data.cases[deadline - 1][delivery - 1]]
  const rows = offers.map((offer,i) => {
    const time = i ? offer.days : delivery
    const checks = result.cells[i]
    // Independent guard against using a stale lookup after an edit.
    const actual = [offer.units >= quantity,
      offer.hours === null ? null : offer.hours >= battery, time <= deadline]
    const verified = actual.every((v,j) => (v === null ? 'unknown' : v ? 'yes' : 'no') === checks[j])
    return {...offer, days:time, total:quantity * offer.price, verified, checks, qualifies:checks.every(v=>v==='yes')}
  })
  if (!rows.every(row=>row.verified)) return null
  const ranked = rows.filter(x=>x.qualifies).sort((a,b)=>a.total - b.total)
  return {deadline, delivery, rows, best:ranked[0] as typeof rows[number] | undefined, fixes:result.corrections}
}

export type Report = NonNullable<ReturnType<typeof compare>>
export const people = [
  {id:'lead', shape:'foam', color:'#90B6AD', name:'Lead', he:'ראש הצוות'},
  {id:'inbox', shape:'pebble', color:'#CE9374', name:'Inbox', he:'דואר'},
  {id:'quotes', shape:'wave', color:'#92B7DE', name:'Quotes', he:'הצעות מחיר'},
  {id:'review', shape:'star', color:'#A6A3CC', name:'Review', he:'בקרת איכות'}
] as const

// Translate the saved planner levels into a scripted timeline for KIRA's presence engine.
export function presence(step:number) {
  const job = 'event'
  const wave = [0,0,1,2,2,3,4][step]
  const nodes = people.map(({id}) => ({
    id, worker:id, label:id, deps:people.filter(p=>waves[p.id]===waves[id]-1).map(p=>p.id),
    state:waves[id]===wave ? 'running' : waves[id]<wave ? 'verified' : 'waiting'
  }))
  const events = nodes.filter(n=>n.state==='running').map(n=>({profile:n.id,state:'running'}))
  const state = {profiles:people.map(p=>({id:p.id})), runs34:[{job,nodes}],
    busy:step>0 && step<6 ? 'lead' : undefined,
    team31:{jobs:[{id:job,state:wave>0?'running':'waiting',events}]}}
  return {state, modes:activity45(state)}
}
