// SPDX-License-Identifier: MPL-2.0
// The scroll position after a layout change does not identify a user scroll.
// Track the viewport and the flowing message stack, including late chart layout.
export function watchTail59(view: HTMLElement, stream: HTMLElement, follow: {current:boolean}) {
 let width=view.clientWidth, height=view.clientHeight, length=view.scrollHeight
 const resize=()=>{
   width=view.clientWidth
   height=view.clientHeight
   length=view.scrollHeight
   if(follow.current && length>height)view.scrollTop=length
 }
 const scrolled=()=>{
   if(width!==view.clientWidth || height!==view.clientHeight || length!==view.scrollHeight){
     resize()
     return
   }
   follow.current=length-view.scrollTop-height<32
 }
 const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(resize)
 observer?.observe(view)
 observer?.observe(stream)
 view.addEventListener('scroll',scrolled,{passive:true})
 resize()
 return ()=>{
   view.removeEventListener('scroll',scrolled)
   observer?.disconnect()
 }
}
