// The next place is built while the current one is still played. Long work asks for a turn
// between its steps, so one frame never carries more than a few milliseconds of it.
let began=0,turn=Promise.resolve()
export const pace={busy:0,rush:false,held:false}
const frame=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r)))
export function breathe(){
 if(!pace.busy||pace.rush)return
 return turn=turn.then(async()=>{
  if(pace.rush||performance.now()-began<5)return
  await frame();began=performance.now()
 })
}
