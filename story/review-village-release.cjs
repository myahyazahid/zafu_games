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
 fs.mkdirSync('../tmp/5d/release-motion',{recursive:true})
 await run(()=>{
  window.events=[];window.beds=[]
  qa.listen((name,heavy)=>events.push([name,heavy,window.frameTime]))
  qa.start();qa.resume()
  qa.face(0)
 })
 for(let i=0;i<300;i++){
  const frame=await p.evaluate(i=>{
   window.frameTime=i/30
   if(i===0||i===60||i===180){
    qa.start();qa.resume()
    const s=qa.state
    if(!i){s.p.x=1.2;s.p.z=51;qa.face(.37)}
    else{
     const j=i===60?0:1
     s.p.z=j?34:42
     const f=s.locals[j]
     f.x=.32;f.z=s.p.z-1.52
     for(const e of [...s.foes,s.locals[1-j]])e.trigger=-50
     qa.face(.02)
    }
   }
   const s=qa.state,t=(i-60)%120
   if(i===34)qa.keys.add('KeyW')
   if(i===43)qa.keys.clear()
   if([4,14,24].includes(t)){s.input('slash');s.input('up')}
   for(let k=0;k<4;k++)qa.tick(1/120)
   if(i%3===0)beds.push([qa.mixAt(qa.state),i/30])
   qa.draw(1/30)
   return qa.renderer.domElement.toDataURL('image/jpeg',.9).split(',')[1]
  },i)
  if([59,179,299].includes(i))console.log(await run(()=>qa.state.locals.map(f=>[f.hp,f.fall])))
  fs.writeFileSync('../tmp/5d/release-motion/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(frame,'base64'))
 }
 const mix=await run(async()=>{
  const ctx=new OfflineAudioContext(1,300*1600,48000)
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
 fs.writeFileSync('../tmp/5d/release.f32',Buffer.from(mix[0],'base64'))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
