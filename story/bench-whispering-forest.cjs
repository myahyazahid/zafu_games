// Frame times of chapter 2 on a graphics card, 1280x720 without a frame limit.
// node story/bench-whispering-forest.cjs [out.json]   Every frame waits for the card, so slow frames are not hidden.
// The build changes the working folder, so the target is fixed first.
const out=process.argv[2]&&require('node:path').resolve(process.argv[2])
const fs=require('node:fs'),path=require('node:path')
const {chromium}=require('../prototype/node_modules/playwright-core')
// name, checkpoint, x, z, yaw, steps before the measurement
const list=[['pass','',-7,101,.1],['cedar','',0,87,-.35],['high','',-13.5,72,.15],['root','',11.5,73,.1],['camp','',5.8,53,-.45,200],['bend','',-4.5,38,.35],['bridge','',0,26,0,60],['shrine','',-2,6,-.9],['duel','Moon Basin',1.5,-21,0,60],['canyon','Shrine Echo',7,-40,.8],['exit','Shrine Echo',3,-74,-.4]]
;(async()=>{
 const page=process.env.ZAFU_FILE||await require('./build-whispering-forest.cjs')(true)
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-frame-rate-limit','--disable-gpu-vsync','--disable-background-timer-throttling']})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.goto(require('node:url').pathToFileURL(path.resolve(page)).href);await p.waitForFunction(()=>!!window.qa,null,{timeout:120000})
  await p.locator('button').first().click()
  const gpu=await p.evaluate(()=>{qa.freeze(true);const g=qa.renderer.getContext();return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
  const scenes={}
  for(const s of list)scenes[s[0]]=await p.evaluate(async([,cp,x,z,yaw,pre=0])=>{
   const frame=()=>new Promise(r=>requestAnimationFrame(r)),g=qa.renderer.getContext(),px=new Uint8Array(4),times=[]
   qa.start(cp);const st=qa.state;Object.assign(st.p,{x,z});for(let j=0;j<pre;j++){st.p.inv=2;st.tick(1/120)}
   let before=await frame(),calls=0,tris=0
   for(let i=0;i<240;i++){
    st.p.inv=2;qa.tick(1/120);qa.tick(1/120);qa.face(yaw+.5*Math.sin(i*.04));qa.draw(1/60)
    g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px)
    calls=Math.max(calls,qa.renderer.info.render.calls);tris=Math.max(tris,qa.renderer.info.render.triangles)
    const t=await frame();if(i>=20)times.push(t-before);before=t
   }
   times.sort((a,b)=>a-b);const at=k=>+times[Math.floor(k*times.length)].toFixed(2)
   return {median:at(.5),p95:at(.95),max:+times.at(-1).toFixed(1),calls,tris}
  },s)
  const r={gpu,bytes:fs.statSync(page).size,scenes,errors};console.log(JSON.stringify(r));if(out)fs.writeFileSync(out,JSON.stringify(r,null,1))
  if(errors.length||Object.values(scenes).some(s=>s.median>33.3||s.p95>42)){console.error('Over the budget of 30 FPS and 42 ms');process.exitCode=1}
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
