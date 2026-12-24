// Frame pacing in every place of the campaign, after real crossings. About one minute.
// node story/bench-campaign.cjs   Close other games and keep the opened window in front.
const {open}=require('./play-campaign.cjs')
;(async()=>{
 const file=process.env.ZAFU_FILE||await require('./build-campaign.cjs')(true)
 const x=await open(file),{p}=x
 try{
  console.log(await p.evaluate(()=>{
   const gl=campaign.renderer.getContext(),d=gl.getExtension('WEBGL_debug_renderer_info')
   return [gl.getParameter(d.UNMASKED_RENDERER_WEBGL),gl.drawingBufferWidth,gl.drawingBufferHeight]
  }))
  let bad=0
  // The village comes again at the end, to show that nothing piles up.
  for(const i of [0,1,2,3,4,5,6,0]){
   const load=await p.evaluate(async i=>{const t=performance.now();await campaign.enter(i,true);return Math.round(performance.now()-t)},i)
   await x.settled(i)
   const r=await p.evaluate(async i=>{
    const frame=()=>new Promise(r=>requestAnimationFrame(r))
    qa.freeze(true)
    if(i===5)qa.start('Guardian')
    const d=[];let prev=await frame()
    for(let n=0;n<240;n++){
     qa.state.p.hp=250
     qa.keys.clear();if(n>120)qa.keys.add('KeyW')
     qa.face(.5*Math.sin(n*.046));qa.tick(1/120);qa.tick(1/120);qa.draw(1/60)
     const t=await frame();if(n>30)d.push(t-prev);prev=t
    }
    const gl=campaign.renderer.getContext()
    const {geometries,textures}=campaign.renderer.info.memory
    d.sort((a,b)=>a-b)
    return {fps:+(1000*d.length/d.reduce((a,b)=>a+b)).toFixed(1),p95:+d[Math.floor(d.length*.95)].toFixed(1),size:[gl.drawingBufferWidth,gl.drawingBufferHeight],geometries,textures}
   },i)
   if(r.fps<30||r.p95>42)bad++
   console.log(i+1,'crossing ms',load,JSON.stringify(r))
  }
  if(x.errors.length)throw Error(x.errors.join('\n'))
  console.log(bad?bad+' places are below 30 FPS / p95 42 ms':'All places meet 30 FPS / p95 42 ms')
  if(bad)process.exitCode=1
 }finally{await x.b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
