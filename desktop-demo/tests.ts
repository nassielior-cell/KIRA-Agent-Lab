// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import { fixture, task, type Snapshot } from './src/fixture'
import { markdown38 } from './src/data38'
import { activity45 } from './src/Motion45'
import trace from './src/trace.json'

const lead='kira-lead'
const reviewer='demo-reviewer'
const api=fixture(10)
let current:Snapshot
const read=()=>current
const un=api.listen(s=>current=s)
const send=(op:string,extra:Record<string,unknown>={})=>api.send({op,agent:lead,...extra})
const delay=()=>new Promise(resolve=>setTimeout(resolve,50))
send('state')
assert.equal(read().profiles.length,3)
assert.ok(!read().ticket)
assert.equal(read().models59?.length,2)
send('route',{model:'unknown'})
assert.equal(read().profiles[0].route?.model,'Mock A')
send('route',{model:'Mock B'})
assert.equal(read().profiles[0].route?.model,'Mock B')
send('send',{text:'Unsupported message'})
assert.equal(read().profiles[0].history.at(-1)?.outcome,'error')
assert.ok(!read().ticket)
send('send',{text:task})
const first=read().ticket!.id
send('approve',{id:'wrong'})
send('approve',{id:first,agent:reviewer})
assert.equal(read().ticket?.id,first)
send('deny',{id:first})
assert.ok(!read().busy)
assert.equal(read().profiles[0].history.at(-1)?.outcome,'stopped')
send('send',{text:task})
send('approve',{id:read().ticket!.id})
assert.equal(activity45(read())[lead],'wait')
assert.equal(activity45(read())[reviewer],'work')
assert.deepEqual(read().runs34![0].nodes.map(n=>n.state),['done','running','waiting'])
send('stop')
await delay()
assert.equal(read().team31?.jobs[0].state,'stopped')
assert.equal(read().profiles[1].history.length,0)
send('send',{text:task})
send('approve',{id:read().ticket!.id})
await delay()
const result=read().profiles[0].history.at(-1)!
assert.equal(result.outcome,'completed')
assert.equal(result.reply,trace.review.text)
assert.deepEqual(markdown38(result.reply)?.table.slice(1),[['Alpha','✗ 6 units'],['Beta','✓ 9 units']])
assert.equal(trace.review.corrections,1)
assert.equal(read().journal44?.events.at(-1)?.kind,'result')
assert.equal(read().profiles[1].history.length,1)
assert.deepEqual(read().runs34![0].nodes.map(n=>n.state),['done','done','verified'])
assert.ok(!read().busy)
assert.ok(!read().ticket)
// Denying the next request must leave the previous run intact.
send('send',{text:task})
send('deny',{id:read().ticket!.id})
assert.equal(read().team31?.jobs[0].state,'completed')
assert.equal(read().runs34![0].phase,'completed')
assert.equal(read().profiles[0].history.at(-1)?.outcome,'stopped')
send('save',{profile:{...read().profiles[0],denied:['team']}})
send('send',{text:task})
assert.ok(!read().ticket)
un()
console.log('Offline scenario tests passed.')

import {compare, presence} from './src/review'
for (const invalid of ['', '0', '1.2', '1e1', '-2', '15', ' 5', 'five']) {
  assert.equal(compare(invalid, '7'), null)
  assert.equal(compare('5', invalid), null)
}
for (let deadline=1; deadline<=14; ++deadline) {
  for (let delivery=1; delivery<=14; ++delivery) {
    const result=compare(String(deadline),String(delivery))
    assert.ok(result)
    const winner=delivery<=deadline ? 'Luma Bay' : deadline>=5 ? 'Bright Vale' : undefined
    assert.equal(result.best?.name,winner)
    assert.equal(result.best?.total,winner==='Luma Bay'?432:winner?480:undefined)
    assert.equal(result.fixes,Number(delivery>deadline))
    assert.equal(result.rows[3].checks[1],'unknown')
  }
}
assert.deepEqual({...presence(2).modes},{inbox:'work',quotes:'work',review:'wait',lead:'wait'})
assert.deepEqual({...presence(3).modes},{lead:'wait',review:'work'})
assert.deepEqual({...presence(6).modes},{})
console.log('Supplier review tests passed.')

import {journal} from './src/journal'
const original=compare('5','7')!
const parallel=journal(original,2,true,null)
assert.deepEqual(parallel.filter(row=>row.kind==='request').map(row=>row.dst),['inbox','quotes'])
assert.equal(parallel[1].at,parallel[2].at)
const events=journal(original,3,true,null)
assert.deepEqual(events.slice(-3).map(row=>row.kind),['reply','reply','request'])
assert.equal(events.at(-1)?.dst,'review')
assert.equal(journal(original,6,true,null).at(-1)?.body,'Bright Vale · $480')
assert.equal(journal(compare('5','4')!,6,false,null).at(-1)?.body,'Luma Bay · $432')
assert.equal(journal(compare('2','4')!,6,true,'held').at(-2)?.body,'No confirmed match')
assert.equal(journal(original,6,false,'approved').at(-1)?.body,'אושר מקומית')
console.log('Thread reconstruction tests passed.')
