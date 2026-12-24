// How long a frame takes while the next place is built, and at the change itself. About a minute.
// node story/bench-crossings.cjs [first,second,...]   Keep the opened window in front.
// ZAFU_FILE and ZAFU_SAVE measure an older test page, whose save has another name.
const {open}=require('./play-campaign.cjs')
const last=['North Gate','Shrine Echo','Broken Span','Ancient Corridor','Eclipse Gate','Broken Altar']
;(async()=>{
 const file=process.env.ZAFU_FILE||await require('./build-campaign.cjs')(true)
 let slow=0
 for(const i of (process.argv[2]||'0,1,2,3,4,5').split(',').map(Number)){
  const {b,p,errors}=await open(file,{[process.env.ZAFU_SAVE||'zafu.campaign.v7.1']:JSON.stringify({version:1,chapter:i,checkpoint:last[i],hp:250,completed:false})})
  try{
   await p.getByRole('button',{name:'Continue',exact:true}).click();await p.waitForFunction(()=>qa.playing)
   await p.evaluate(async i=>{
    qa.freeze(true)
    // The next place is built once no enemy is left, or close to the way out.
    const goal=[s=>s.p.z<-10,s=>s.p.z<-64&&!s.foes.some(f=>f.hp),s=>s.p.x>12&&s.p.z>-20,s=>s.p.x<-28,s=>s.p.x>10,s=>s.p.z<-3][i]
    await bots({index:i,limit:60000,until:'('+goal+')(s)'});qa.keys.clear()
    window.log=[];let before=performance.now()
    const see=()=>{const t=performance.now();log.push({ms:t-before,i:campaign.index,state:campaign.spare?campaign.spare.done?2:1:0});before=t;requestAnimationFrame(see)}
    see();qa.freeze(false);window.t0=performance.now()
   },i)
   await p.waitForFunction(()=>campaign.spare?.done,null,{timeout:90000,polling:'raf'})
   const built=await p.evaluate(()=>Math.round(performance.now()-t0))
   await p.evaluate(async i=>{
    qa.freeze(true)
    const goal=[s=>s.p.z<-33,s=>s.p.z<-87,s=>s.p.x>18&&s.p.z>-5.5,s=>s.p.x<-43.5,s=>s.p.x>17.6,s=>s.p.z<-32.5][i]
    await bots({index:i,limit:60000,until:'('+goal+')(s)'});qa.keys.clear();qa.face({2:Math.PI,3:-Math.PI/2,4:Math.PI/2}[i]||0);log.push({ms:0,i,state:3});qa.freeze(false)
   },i)
   await p.keyboard.down('KeyW')
   await p.waitForFunction(n=>campaign.index===n,i+1,{timeout:60000});await p.waitForTimeout(2000)
   const r=await p.evaluate(n=>{
    const top=a=>a.map(f=>Math.round(f.ms)).sort((a,b)=>b-a).slice(0,5),at=log.findIndex(f=>f.i===n)
    return {building:top(log.filter(f=>f.state===1)),change:log.slice(at-2,at+5).map(f=>Math.round(f.ms)),after:top(log.slice(at+5))}
   },i+1)
   if(r.change.concat(r.after).some(v=>v>150))slow++
   console.log(i+1,'to',i+2,'built in',built,'ms. Longest frames',JSON.stringify(r),errors.length?errors:'')
  }finally{await b.close()}
 }
 console.log(slow?slow+' crossings hold a frame longer than 150 ms':'No crossing holds a frame longer than 150 ms')
})().catch(e=>{console.error(e);process.exitCode=1})
