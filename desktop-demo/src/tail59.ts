// SPDX-License-Identifier: MPL-2.0
// Show a tall answer from its heading. Do not scroll a parent window,
// focus a control or capture a user who has already scrolled away.
const anchor59=new WeakMap<HTMLElement,number>()
export function positionTail59(view:HTMLElement,stream:HTMLElement|null) {
 anchor59.delete(view)
 const latest=stream?.lastElementChild
 const report=latest?.matches('article[data-message-at]')?latest.querySelector('.staff59'):null
 if(report && view.clientHeight>0){
   const top=view.scrollTop+report.getBoundingClientRect().top-view.getBoundingClientRect().top-view.clientTop
   if(view.scrollHeight-view.clientHeight>top){
     view.scrollTop=Math.max(0,top-6)
     anchor59.set(view,view.scrollTop)
     return
   }
 }
 view.scrollTop=view.scrollHeight
}

// The scroll position after a layout change does not identify a user scroll.
// Track the viewport and the flowing message stack, including late chart layout.
export function watchTail59(view: HTMLElement, stream: HTMLElement, follow: {current:boolean}) {
 let width=view.clientWidth, height=view.clientHeight, length=view.scrollHeight
 const resize=()=>{
   width=view.clientWidth
   height=view.clientHeight
   length=view.scrollHeight
   if(follow.current && length>height)positionTail59(view,stream)
 }
 const scrolled=()=>{
   if(width!==view.clientWidth || height!==view.clientHeight || length!==view.scrollHeight){
     resize()
     return
   }
   if(anchor59.get(view)===view.scrollTop)return
   anchor59.delete(view)
   follow.current=length-view.scrollTop-height<32
 }
 const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(resize)
 observer?.observe(view)
 observer?.observe(stream)
 view.addEventListener('scroll',scrolled,{passive:true})
 resize()
 return ()=>{
   anchor59.delete(view)
   view.removeEventListener('scroll',scrolled)
   observer?.disconnect()
 }
}
