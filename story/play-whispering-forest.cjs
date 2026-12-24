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
 await run(()=>{qa.freeze(true);qa.resume()})

 const runLog=await p.evaluate(async()=>{
  const {aim,center}=qa,s=qa.state,p=s.p
  const events=[],images={}
  qa.listen(n=>events.push(n))
  qa.keys.add('KeyC')
  const capture=n=>{
   if(images[n])return
   qa.draw(1/60)
   qa.scene.traverseVisible(o=>{if(o.isBone&&!o.matrixWorld.elements.every(Number.isFinite))throw Error(n+' invalid joint '+o.name)})
   images[n]=document.querySelector('canvas').toDataURL('image/jpeg',.9).split(',')[1]
  }
  for(let i=0;i<16000&&qa.playing;i++){
   if(i%2===0&&!s.freeze){
    const target=aim(s),d=Math.hypot(p.x-target.x,p.z-target.z)
    const f=target.hp&&s.phase!=='recognition'&&s.foes.includes(target)
    const goal=f||s.phase==='recognition'?target:{x:center(p.z-2.5),z:p.z-2.5}
    qa.face(Math.atan2(goal.x-p.x,p.z-goal.z))
    if(f?d>2.08:s.phase!=='recognition')qa.keys.add('KeyW')
    else qa.keys.delete('KeyW')
    if(f){
     if(s.bond&&!p.wolfCD&&!p.attack){s.input('bind');s.input('wolf')}
     if(p.meter>=100)s.input('power')
     if(target.wind&&target.wind<.12||target.swing&&target.speed&&d<4)s.input('guard')
     else if(d<3.34&&(!p.attack||p.attack.length-p.attack.t<.068)){s.input('slash');s.input('up')}
    }
   }
   qa.tick(1/120)
   if(i%12===0)qa.draw(.1)
   if(i%480===0)await new Promise(r=>requestAnimationFrame(r))
   if(s.foes.some(o=>o.entering?.t>.4))capture('drop')
   if(s.cross&&Math.abs(s.cross.x-center(s.cross.z))<1)capture('cross')
   if(s.phase==='duel'&&p.attack&&p.attack.t>.1)capture('strike')
   if(s.bond&&s.wolf.rush)capture('sync')
   if(s.leading&&p.z< -42)capture('lead')
   if(s.leading&&p.z< -73)capture('exit')
  }
  return {time:s.time,hp:p.hp,stage:s.stage,screen:document.querySelector('h1').textContent,images,events:[...new Set(events)]}
 })
 for(const [n,v] of Object.entries(runLog.images))fs.writeFileSync(path.join(dir,n+'.jpg'),Buffer.from(v,'base64'))
 delete runLog.images
 console.log(runLog)
 assert.equal(runLog.screen,'Misty Canyon')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
