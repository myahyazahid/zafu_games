// Run from story. Test hooks are compiled only into the temporary page.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium}=require('../prototype/node_modules/playwright-core')
const build=require('./build.cjs')
const id=process.argv[2]||'baseline'
if(!/^[a-z0-9_-]+$/i.test(id))throw Error('Invalid run name')
const folder=path.resolve(__dirname,'../tmp/4d',id)
fs.mkdirSync(folder,{recursive:true})
const html=path.join(folder,'test.html')
const code=`
window.loadPrison=()=>loadPack('prison').then(()=>true)
window.bench={
 start(){
  renderer.setAnimationLoop(null)
  canvas.requestPointerLock=()=>{}
  document.querySelector('[data-id=intro]').click()
  renderer.info.autoReset=false
  if(${!!process.env.PROFILE}){
   window.heavy=[]
   scene.traverse(o=>{
    if(!o.isMesh)return
    const before=o.onBeforeRender
    o.onBeforeRender=function(...args){
     before.apply(this,args)
     if(!window.heavy)return
     const g=o.geometry,count=(g.index?.count||g.attributes.position.count)/3*(o.count||1)*(g.isInstancedBufferGeometry?g.instanceCount:1)
     const c=new T.Box3().setFromObject(o).getCenter(new T.Vector3())
     if(count>8000)window.heavy.push([Math.round(count),o.name||o.parent.name||o.type,o.material?.type,o.count,Math.round(c.x),Math.round(c.z)])
    }
   })
  }
 },
 view(i){
  reset(checkpoint('prison',i?6:3));playNow()
  const x=i?-1:-14.8,z=i?-8:-9;pos.set(x,world.ground(x,z),z);yaw=i?0:Math.PI/2;pitch=.18;forest.shape=false
  time=0
  for(let j=0;j<60;j++)tick(1/60)
  renderer.info.reset();drawScene()
  return {step:current(run).code,eye:cam.position.toArray(),q:cam.quaternion.toArray(),clock:time,
   calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,low,reduced,
   width:canvas.width,height:canvas.height,light:renderer.shadowMap.enabled}
 },
 async sample(){
  const baseYaw=yaw;let frames=[],prev=0,start=performance.now(),cost=[]
  do{
   const now=await new Promise(requestAnimationFrame)
   const dt=prev?now-prev:16
   if(prev&&prev-start>2000)frames.push(dt)
   prev=now
   yaw=baseYaw+.22*Math.sin((now-start)*.0018)
   let n=Math.min(10,Math.ceil(dt/24))
   for(let j=0;j<n;j++)tick(Math.min(dt,230)/1000/n)
   renderer.info.reset()
   const cpu=performance.now();drawScene();cost.push(performance.now()-cpu)
   if(${!!process.env.ADAPT})trackSpeed(dt/1000)
  }while(prev-start<8500)
  return {end:[canvas.width,canvas.height,low,reduced],frames,drawCPU:cost,triangles:renderer.info.render.triangles,calls:renderer.info.render.calls}
 },
 async stories(){
  async function frame(name){drawScene();await window.saveView(name)}
  reset(checkpoint('prison',1));playNow();pos.set(-17.25,world.ground(-17.25,-12),-12);yaw=1;pitch=.14
  tick(.05);await frame('lever')
  for(const [n,times] of [[2,[3,6,11,17]],[4,[1,4]]]){
   reset(checkpoint('prison',n));playNow();sceneStart();await Promise.resolve()
   let prev=0
   for(const t of times){tick(t-prev);prev=t;await frame('film-'+n+'-'+t)}
  }
  reset(checkpoint('prison',5));playNow();pos.set(-8.1,8,-9);yaw=-Math.PI/2;pitch=.22
  for(let j=0;j<180;j++)tick(1/60)
  await frame('masks')
  reset(checkpoint('prison',6));playNow();pos.set(-1,8,-9);yaw=0;pitch=.04
  for(let j=0;j<306;j++)tick(1/60)
  if(!prison.ready)throw Error('Cover')
  await frame('ready')
  if(!prison.aimed(cam))throw Error('Signal did not frame rope')
  press();release()
  for(let j=0;j<63;j++)tick(1/60)
  if(!breaking)throw Error('Span did not fall')
  await frame('collapse')
 },
 async skip(){await loadPack('village');keys.add('Space');for(let i=0;i<48;i++)tick(1/60);keys.clear()}
}
`
;(async()=>{
 if(process.env.REPLAY){
 const replay=process.env.REPLAY
 if(!/^p[0-4]$/.test(replay)||id===replay)throw Error('Invalid archive')
 fs.copyFileSync(path.join(folder,'..',replay,'test.html'),html)
 }else{
 const source=(await build(code)).replace('<head>','<head><base href="'+pathToFileURL(path.resolve('release')+path.sep).href+'">')
 fs.writeFileSync(html,source)
 }
 const b=await chromium.launch({channel:'chrome',headless:!process.env.HEADED,args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const w=Number(process.env.WIDTH||1280)
 const p=await b.newPage({viewport:{width:w,height:w*9/16},offline:true})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,450))})
 await p.goto(pathToFileURL(html).href)
 await p.locator('[data-id=new]').first().click()
 await p.waitForSelector('[data-id=intro]:enabled',{timeout:60000})
 const device=await p.evaluate(async()=>{
  bench.start();await bench.skip();await Promise.race([loadPrison(),new Promise((_,reject)=>setTimeout(()=>reject(Error('load timeout')),10000))]);
  const gl=document.querySelector('canvas').getContext('webgl2')
  return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 })
 console.log(device)
 if(/swiftshader|llvmpipe|basic render/i.test(device))throw Error('Software rendering')
 const results={device,browser:b.version(),headed:!!process.env.HEADED,adaptive:!!process.env.ADAPT,views:[],errors}
 for(const i of (process.env.STORY_ONLY?[]:process.env.REPEAT?[0,1,0,1]:[0,1])){
  const info=await p.evaluate(i=>bench.view(i),i)
  if(process.env.PROFILE&&i===0)console.log(JSON.stringify(await p.evaluate(async()=>{
   const top=window.heavy.sort((a,b)=>b[0]-a[0]).slice(0,28);window.heavy=null
   const start=performance.now();let frames=0
   while(performance.now()-start<2000){await new Promise(requestAnimationFrame);frames++}
   return {top,idle:frames/2}
  })))
  const name=['cell','rope'][i]
  await p.waitForTimeout(600)
  await p.screenshot({path:path.join(folder,name+'.png')})
  const sample=await p.evaluate(()=>bench.sample())
  const frames=sample.frames
  const pct=(a,q)=>[...a].sort((a,b)=>a-b)[Math.ceil(a.length*q)-1]
  const summary={name,info,end:sample.end,steadyCalls:sample.calls,steadyTris:sample.triangles,fps:1000*frames.length/frames.reduce((a,b)=>a+b,0),p95:pct(frames,.95),
   max:Math.max(...frames),slow:frames.filter(t=>t>50).length,cpu:pct(sample.drawCPU,.5)}
  console.log(JSON.stringify(summary))
  results.views.push({...summary,...sample})
  fs.writeFileSync(path.join(folder,'timing.json'),JSON.stringify(results,null,2))
 }
 await p.exposeFunction('saveView',name=>p.screenshot({path:path.join(folder,name+'.png')}))
 if(!process.env.TIMING_ONLY)await p.evaluate(()=>bench.stories())
 if(errors.length)throw Error(errors.join('\n'))
 if(results.views.some(v=>v.fps<30||v.p95>42))throw Error('Prison performance below the 30 FPS / 42 ms threshold')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,600));process.exitCode=1})
