// Frame times of chapter 1 on a graphics card, 1280x720 without a frame limit.
// node story/bench-silent-village.cjs [out.json]   Every frame waits for the card, so slow frames are not hidden.
// The build changes the working folder, so the target is fixed first.
const out=process.argv[2]&&require('node:path').resolve(process.argv[2])
const fs=require('node:fs'),path=require('node:path')
const {chromium}=require('../prototype/node_modules/playwright-core')
const list=[['film-market','',8,200,0,'',240],['film-road','',8,200,0,'',8200],['cliff','film',8,199,0],['road','film',-3,166,.2],['yard','film',5,142,0],['barn','South Barn',1,118,0],['market','Market Square',0,92,0],['bakery','Market Square',-19,72,.6],['street','Market Square',1.4,66,0],['witness','North Gate',1.4,48,.4],['gate','North Gate',0,37,0],['pass','North Gate',0,12,0]]
;(async()=>{
 const page=process.env.ZAFU_FILE||await require('./build-silent-village.cjs')(true)
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-frame-rate-limit','--disable-gpu-vsync','--disable-background-timer-throttling']})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.goto(require('node:url').pathToFileURL(path.resolve(page)).href);await p.waitForFunction(()=>!!window.qa,null,{timeout:120000})
  await p.evaluate(()=>document.querySelector('main button').click())
  const gpu=await p.evaluate(()=>{qa.freeze(true);const g=qa.renderer.getContext();return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
  const scenes={}
  for(const s of list)scenes[s[0]]=await p.evaluate(async([,cp,x,z,yaw,key,pre=0])=>{
   const frame=()=>new Promise(r=>requestAnimationFrame(r)),g=qa.renderer.getContext(),px=new Uint8Array(4),times=[]
   qa.start(cp==='film'?'':cp);if(cp==='film')dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true}));const st=qa.state;Object.assign(st.p,{x,z});for(let j=0;j<pre;j++)qa.tick(1/120)
   let before=await frame(),calls=0,tris=0
   for(let i=0;i<260;i++){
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
