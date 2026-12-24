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
 const [voices,selected]=await run(async()=>{
  const ctx=new OfflineAudioContext(1,48000*22,48000),cue=qa.villageAudio(ctx),selected=[]
  let t=.1
  for(const [role,steps] of Object.entries({zafu:[3,2,3],stalker:[3,0,3],raider:[3,0,2],villager:[2,0,2],witch:[2,0,2]})){
   for(const [i,action] of ['attack','heavy','hit'].entries()){
    for(let k=0;k<steps[i];k++){
     const arg={role,action}
     const id=cue('voice',arg,t)
     if(!id||cue('voice',arg,t+.05))throw Error(role+' '+action)
     selected.push(id);t+=role==='raider'?.93:.7
    }
   }
   t+=.27
  }
  const pcm=(await ctx.startRendering()).getChannelData(0)
  let str=''
  for(let i=0;i<pcm.length;i+=8192)str+=String.fromCharCode(...new Uint8Array(pcm.buffer,i*4,Math.min(8192,pcm.length-i)*4))
  return [btoa(str),selected]
 })
 console.log(selected)
 assert.equal(new Set(selected).size,27)
 require('node:fs').writeFileSync('../tmp/5d/casting.f32',Buffer.from(voices,'base64'))
 const [data,used]=await run(async()=>{
  const ctx=new OfflineAudioContext(1,48000*19,48000),cue=qa.villageAudio(ctx),ids=new Set()
  function play(name,arg,t){const id=cue(name,arg,t);if(!id)throw Error('missing '+name+' '+arg);ids.add(id);return id}
  for(let i=0;i<7;i++){
   const t=.2+[0,.36,.76,1.19,1.78,3.62,4.5][i]
   play('cut',i,t);const id=play('hit',i,t+[.102,.11,.16,.13,.19,.12,.13][i]);if(id!==[2,62,2,62,2,62,42][i])throw Error('Wrong contact '+i)
  }
  play('guard',0,2.79);play('parry',0,2.95)
  play('dash',0,5.65);play('perfect',0,5.74)
  for(const [i,key] of ['punch','scratch','sweep','cleave','bash','crush','chop'].entries()){
   play('enemy',key,6.7+i*.84);play('hurt',key,6.86+i*.84)
  }
  play('fall',true,12.9);play('slam',true,13.63);play('parry',0,13.63)
  play('power',0,14.6);play('bind',0,15.32)
  play('cut',3,16.3);play('kill',0,16.43)
  const pcm=(await ctx.startRendering()).getChannelData(0)
  let str=''
  for(let i=0;i<pcm.length;i+=8192)str+=String.fromCharCode(...new Uint8Array(pcm.buffer,i*4,Math.min(8192,pcm.length-i)*4))
  return [btoa(str),[...ids].sort((a,b)=>a-b)]
 })
 console.log(used);assert.deepEqual(used,[1,2,5,7,18,19,21,22,26,31,35,40,41,42,53,62])
 require('node:fs').writeFileSync('../tmp/5d/amvs-test.f32',Buffer.from(data,'base64'))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
