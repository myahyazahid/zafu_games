const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const file=await require('./build-the-escape.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/escape-'+(process.argv[2]||0))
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
  qa.start('First Arch');qa.face(0);qa.keys.add('KeyW');qa.keys.add('KeyC')
  qa.state.p.z=425;qa.state.index=0
  for(let i=0;i<2500&&qa.playing;i++)qa.tick(1/120)
  expect(!qa.playing&&qa.state.result==='Fall','fall')
  document.querySelector('button').click()
  expect(qa.playing&&qa.state.p.hp===250&&qa.state.p.z===424&&qa.state.foes.length===0,'retry')
  for(let i=0;i<72;i++){
   qa.face(i*Math.PI/36);qa.draw(1/60)
   expect(qa.camera.position.toArray().every(Number.isFinite),'camera')
  }
  for(const mode of ['bridge','shadows','rescue','ridge']){
   qa.start(mode==='rescue'||mode==='ridge'?'Together':'')
   const s=qa.state
   if(mode==='shadows'){s.p.z=489;s.front=504;s.tick(1/120)}
   if(mode==='rescue'){s.rescued=false;s.p.z=60;s.tick(1/120);for(let j=0;j<92;j++)s.tick(1/120);s.input('pull')}
   if(mode==='ridge'){s.p.z=11;s.lyra.z=14;s.wolf.z=12;s.tick(1/120);s.film=14}
   const samples=[]
   let prev=await frame()
   for(let i=0;i<195;i++){
    {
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
  expect(qa.bedsReady,'sound')
  return stats
 })
 console.log(report)
 fs.writeFileSync(path.join(dir,'bench.json'),JSON.stringify({info,report}))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
