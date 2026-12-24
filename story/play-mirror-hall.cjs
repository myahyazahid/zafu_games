const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const file=await require('./build-mirror-hall.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/mirror-'+(process.argv[2]||0))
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
  const {aim}=qa,s=qa.state,p=s.p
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
    const g=aim(s),d=Math.hypot(g.x-p.x,g.z-p.z)
    qa.face(Math.atan2(g.x-p.x,p.z-g.z))
    if(!g.hp||d>1.97)qa.keys.add('KeyW')
    else qa.keys.delete('KeyW')
    
    if(g.hp){
     if(!p.wolfCD&&!p.attack&&d<8){s.input('bind');s.input('wolf')}
     if(p.meter===100)s.input('power')
     if(s.echo?.wind&&s.echo.wind<.13)s.input('dash')
     else if(s.echo?.wind&&s.echo.wind<.49){}
     else if(g.wind&&g.wind<.12)s.input('guard')
     else if(d<3.4&&(!p.attack||p.attack.length-p.attack.t<.07)){s.input('slash');s.input('up')}
    }
   }
   qa.tick(1/120)
   if(i%12===0)qa.draw(.1)
   if(i%480===0)await new Promise(r=>requestAnimationFrame(r))
   if(s.stage===0&&p.z<63)capture('stride')
   if(s.phase==='film'&&s.film>3.35)capture('reveal')
   if(s.phase==='film'&&s.film>10.42)capture('creep')
   if(s.stage===0&&p.attack)capture('guard')
   if(s.stage===2&&s.foes[0]?.wind)capture('swing')
   if(s.echo?.wind&&s.echo.wind<.36)capture('echo')
   if(s.phase==='film'&&s.film>16.35)capture('beast')
   if(s.stage===2&&s.cast[2]?.dead>.36&&s.foes.length)capture('shards')
   if(s.stage===3&&s.gate>1.15)capture('break')
   if(s.stage===4&&p.z< -9)capture('escape')
  }
  if(!s.destroyed||!s.transferred||s.pendant!=='lyra')throw Error('missing reveal')
  return {time:s.time,hp:p.hp,stage:s.stage,screen:document.querySelector('h1').textContent,images,events:[...new Set(events)]}
 })
 for(const [n,v] of Object.entries(runLog.images))fs.writeFileSync(path.join(dir,n+'.jpg'),Buffer.from(v,'base64'))
 delete runLog.images
 console.log(runLog)
 assert.equal(runLog.screen,'Sanctuary')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
