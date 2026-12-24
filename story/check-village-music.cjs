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
 await p.waitForFunction(()=>qa.bedsReady&&qa.audioState==='running')
 await p.keyboard.press('m')
 await p.waitForFunction(()=>qa.audioState==='suspended')
 await p.keyboard.press('m')
 await p.waitForFunction(()=>qa.audioState==='running')
 const data=await run(async()=>{
  const ctx=new OfflineAudioContext(1,24000*40,24000)
  const update=await qa.villageBeds(ctx)
  const s=qa.state
  for(let j=0;j<400;j++){
   s.p.z=j<100?52-j*.095:j<325?42:42-(j-325)*.87
   s.p.x=j<100?Math.sin(j*.034)*3:0
   s.foes[0].hidden=j<95||j>=201
   const mix=qa.mixAt(s)
   if(j===160&&mix.threat<.8||j===399&&(mix.forest<.9||mix.village||mix.fire))throw Error('mix '+JSON.stringify(mix))
   update(mix,j/10)
  }
  const pcm=(await ctx.startRendering()).getChannelData(0)
  let str=''
  for(let i=0;i<pcm.length;i+=8192)str+=String.fromCharCode(...new Uint8Array(pcm.buffer,i*4,Math.min(8192,pcm.length-i)*4))
  return btoa(str)
 })
 require('node:fs').writeFileSync('../tmp/5d/score.f32',Buffer.from(data,'base64'))
 assert.deepEqual(errors,[])
 console.log('Offline beds, mute, combat and pass tested')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
