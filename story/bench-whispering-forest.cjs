const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const file=await require('./build-whispering-forest.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/forest-'+(process.argv[2]||0))
 fs.mkdirSync(dir,{recursive:true})
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
 await p.goto(require('url').pathToFileURL(file).href)
 const run=fn=>p.evaluate(fn)
 await p.waitForFunction(()=>!!window.qa,null,{timeout:15000})
 await p.locator("button").first().click();await run(()=>qa.freeze(true))

 const info=await run(()=>{
  const gl=qa.renderer.getContext(),d=gl.getExtension('WEBGL_debug_renderer_info')
  return [gl.getParameter(d.UNMASKED_RENDERER_WEBGL),gl.drawingBufferWidth,gl.drawingBufferHeight]
 })
 console.log(info)
 const report=await run(async()=>{
  const stats={}
  const expect=(x,n)=>{if(!x)throw Error(n)}
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  for(const mode of ['pack','duel','canyon']){
   qa.start(mode==='pack'?'':'Moon Basin')
   const s=qa.state
   if(mode==='canyon'){
    s.stage=5;s.leading=true;s.p.x=18;s.p.z=-44
   }
   if(mode==='pack')s.p.z=101
   if(mode==='duel')s.p.z=7
   const samples=[]
   let prev=await frame()
   for(let i=0;i<195;i++){
    if(mode!=='canyon'){
     s.p.inv=2
     for(let j=0;j<2;j++)qa.tick(1/120)
    }
    qa.face(.52*Math.sin(i*.046))
    qa.draw(1/60)
    const t=await frame()
    if(i>14)samples.push(t-prev)
    prev=t
   }
   stats[mode]=[Math.round(10000*samples.length/samples.reduce((a,b)=>a+b))/10,+samples.sort((a,b)=>a-b)[Math.floor(.95*samples.length)].toFixed(2),qa.renderer.info.render.calls]
  }
  qa.start('Moon Basin');qa.state.p.z=8
  for(let i=0;i<5000&&qa.playing;i++)qa.tick(1/120)
  expect(!qa.playing&&qa.state.result==='Fallen','death')
  document.querySelector('button').click()
  expect(qa.playing&&qa.state.p.z===12&&qa.state.p.hp===100,'checkpoint')
  for(let i=0;i<72;i++){
   qa.face(i*Math.PI/36);qa.draw(1/60)
   expect(qa.camera.position.toArray().every(Number.isFinite),'camera')
  }
  expect(qa.bedsReady,'sound')
  return stats
 })
 console.log(report)
 fs.writeFileSync(path.join(dir,'bench.json'),JSON.stringify({info,report}))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
