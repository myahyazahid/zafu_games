// Frame pacing of the five films, played live by the game's own loop. About four minutes.
// node story/bench-films.cjs [CS01 ... CS05]   Close other games and keep the opened window in front.
const {open}=require('./play-campaign.cjs')
const {films,at}=require('./check-films.cjs')
;(async()=>{
 const file=process.env.ZAFU_FILE||await require('./build-campaign.cjs')(true)
 let bad=0
 for(const name of process.argv.slice(2).length?process.argv.slice(2):Object.keys(films)){
  const {chapter,stop,length,reach}=films[name],x=await open(file,chapter?at(chapter,stop):{}),{p}=x
  try{
   await x.settled(chapter)
   await p.getByRole('button',{name:chapter?'Continue':'New story',exact:true}).click()
   await p.waitForFunction(()=>qa.playing)
   await p.evaluate(`(${reach.toString().replace(/^reach/,'function')})()`)
   const r=await p.evaluate(async()=>{
    const time=()=>'film' in qa?qa.film&&qa.film.t:qa.state.phase==='film'&&!qa.state.result?qa.state.film:null
    const frame=()=>new Promise(r=>requestAnimationFrame(r)),d=[]
    const from=await frame();let prev=from,worst=[0,0]
    for(let t;(t=time())!==null;){
     const now=await frame();d.push(now-prev);if(now-prev>worst[0])worst=[+(now-prev).toFixed(1),+t.toFixed(1)];prev=now
    }
    const gl=campaign.renderer.getContext();d.sort((a,b)=>a-b)
    return {seconds:+((prev-from)/1000).toFixed(1),fps:+(1000*d.length/d.reduce((a,b)=>a+b)).toFixed(1),p95:+d[Math.floor(d.length*.95)].toFixed(1),worst:{ms:worst[0],at:worst[1]},size:[gl.drawingBufferWidth,gl.drawingBufferHeight]}
   })
   if(r.fps<30||r.p95>42||Math.abs(r.seconds-length)>1.5)bad++
   console.log(name,JSON.stringify(r))
   if(x.errors.length)throw Error(x.errors.join('\n'))
  }finally{await x.b.close()}
 }
 console.log(bad?bad+' films miss 30 FPS / p95 42 ms or their length':'All films meet 30 FPS / p95 42 ms')
 if(bad)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1})
