// Full screen from the menus or F11. Esc stays the pause key where the browser allows it.
const labels=['Full screen · F11','Leave full screen · F11']
export const label=()=>labels[+!!document.fullscreenElement]
export async function toggle(){
 try{
  if(document.fullscreenElement){navigator.keyboard?.unlock?.();await document.exitFullscreen()}
  else{
   await document.documentElement.requestFullscreen({navigationUI:'hide'})
   // Without this the browser takes Esc for itself: it would leave full screen on every pause.
   await navigator.keyboard?.lock?.(['Escape'])
  }
 }catch(e){console.warn('Full screen',e.message)}
}
// The browser's own F11 would not let the page keep Esc.
addEventListener('keydown',e=>{
 if(e.code!=='F11')return
 e.preventDefault();e.stopImmediatePropagation()
 if(!e.repeat)toggle()
},true)
document.addEventListener('fullscreenchange',()=>{
 for(const b of document.querySelectorAll('button'))if(labels.includes(b.textContent))b.textContent=label()
})
