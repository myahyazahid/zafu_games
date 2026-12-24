const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const file=await require('./build-hollow-guardian.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/guardian-'+(process.argv[2]||0))
 fs.mkdirSync(dir,{recursive:true})
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(require('url').pathToFileURL(file).href)
 const run=fn=>p.evaluate(fn)
 await p.waitForFunction(()=>!!window.qa,null,{timeout:15000})
 await run(()=>{qa.freeze(true);qa.resume()})
 const log=await run(async()=>{
  qa.start()
  const s=qa.state,f=s.boss,p=s.p,shots={},events=new Set()
  qa.listen(name=>events.add(name))
  function capture(name){
   if(shots[name])return
   qa.draw(1/60)
   shots[name]=qa.renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]
  }
  for(let i=0;i<60000&&qa.playing;i++){
   const g=qa.aim(s),d=Math.hypot(g.x-p.x,g.z-p.z)
   if(i%2===0){
    qa.face(Math.atan2(g.x-p.x,p.z-g.z))
    qa.keys.clear()
    if(s.phase==='escape'||s.phase==='play'&&d>2.35){qa.keys.add('KeyW');qa.keys.add('KeyC')}
    if(s.phase==='play'&&!s.freeze){
     if(f.wind&&f.wind<.115)s.input('guard')
     else if(d<3.24&&(!p.attack||p.attack.length-p.attack.t<.07)){s.input('slash');s.input('up')}
    }
    if(s.phase==='opening'&&s.clock>.46)s.input('slash')
   }
   qa.tick(1/120)
   if(i%24===0||s.phase==='vault'||s.phase==='listen'&&i%6===0){
    qa.draw(1/60)
    if(s.phase==='film'&&s.film>1)capture('brand')
    if(s.phase==='play'&&f.wind>.16&&f.wind<.39)capture(f.action)
    if(s.phase==='play'&&f.enraged&&p.attack)capture('clash')
    if(s.phase==='listen'&&s.clock>1.34)capture('hold')
    if(s.phase==='vault'&&s.clock>.73)capture('leap')
    if(s.phase==='vault'&&s.clock>1.12)capture('sever')
    if(s.phase==='vault'&&s.clock>1.42)capture('land')
    if(s.phase==='escape'&&s.clock>1.9)capture('breach')
   }
   if(i%600===0)await new Promise(r=>requestAnimationFrame(r))
  }
  return {shots,time:s.time,hp:p.hp,phase:s.phase,events:[...events],end:document.querySelector('h1').textContent}
 })
 for(const [key,buf] of Object.entries(log.shots))fs.writeFileSync(path.join(dir,'live-'+key+'.jpg'),Buffer.from(buf,'base64'))
 delete log.shots
 console.log(log)
 assert.equal(log.end,'The Escape')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
