// SPDX-License-Identifier: MPL-2.0
import {Cpu, Wrench} from 'lucide-react'
// Indicator substitutes for provider logos. No connected services in the lab.
export function Mark45({size=15,kind}:{size?:number,kind?:string,id?:string}) {
  return kind==='Tools' ? <Wrench size={size}/> : <Cpu size={size}/>
}
export function Model46({name}:{name?:string}) { return name ? <Cpu size={13}/> : null }
