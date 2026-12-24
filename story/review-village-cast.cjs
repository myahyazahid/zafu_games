const build=require('./build-silent-village.cjs'),{chromium}=require('../prototype/node_modules/playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const file=await build(true)
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await p.goto(require('url').pathToFileURL(file).href)
 const run=fn=>p.evaluate(fn)
 const shot=async name=>p.screenshot({path:'../tmp/5d/'+name+'.jpg',quality:85})
 await p.waitForFunction(()=>window.qa,null,{timeout:12000})
 await run(()=>{qa.freeze(true);qa.resume()})
const fs=require('node:fs')
 fs.mkdirSync('../tmp/5d/cast-motion',{recursive:true})
 await run(()=>{
  window.events=[];window.beds=[]
  qa.listen((name,heavy)=>events.push([name,heavy,window.frameTime]))
  qa.start();qa.resume()
  qa.face(0)
 })
 for(let i=0;i<336;i++){
  const frame=await p.evaluate(i=>{
   window.frameTime=i/30
   if(i%84===0){
    qa.start();qa.resume();qa.face(0)
    const stage=i/84,s=qa.state
    s.p.z=[49.1,43.1,36.1,30.1][stage]
    for(const f of [...s.foes,...s.locals])if(f.trigger>s.p.z)f.trigger=-50
    qa.keys.add('KeyW')
   }
   const s=qa.state,t=i%84
   if(t===17)qa.keys.clear()
   if(t===20)s.input('guard')
   if(t===35||t===49||t===65){s.input('slash');s.input('up')}
   for(let k=0;k<4;k++)qa.tick(1/120)
   if(i%3===0)beds.push([qa.mixAt(qa.state),i/30])
   qa.draw(1/30)
   return qa.renderer.domElement.toDataURL('image/jpeg',.9).split(',')[1]
  },i)
  fs.writeFileSync('../tmp/5d/cast-motion/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(frame,'base64'))
 }
 const mix=await run(async()=>{
  const ctx=new OfflineAudioContext(1,336*1600,48000)
  const cue=qa.villageAudio(ctx),update=await qa.villageBeds(ctx)
  for(const frame of beds)update(...frame)
  const played=events.map(args=>cue(...args)).filter(Boolean)
  console.log(events)
  const pcm=(await ctx.startRendering()).getChannelData(0)
  let str=''
  for(let i=0;i<pcm.length;i+=8192)str+=String.fromCharCode(...new Uint8Array(pcm.buffer,i*4,Math.min(8192,pcm.length-i)*4))
  return [btoa(str),[...new Set(played)]]
 })
 console.log(mix[1])
 fs.writeFileSync('../tmp/5d/combat.f32',Buffer.from(mix[0],'base64'))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
