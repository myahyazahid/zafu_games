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
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(require('url').pathToFileURL(file).href)
 const run=fn=>p.evaluate(fn)
 await p.waitForFunction(()=>!!window.qa,null,{timeout:15000})
 await run(()=>{qa.freeze(true);qa.resume()})
 const log=await run(async()=>{
  const key='zafu.chapter.v5.escape.1'
  const expect=(v,k)=>{if(!v)throw Error(k)}
  let saves=0,grips=0,worst=0
  const write=Storage.prototype.setItem
  Storage.prototype.setItem=function(k,v){if(k===key&&v==='complete')saves++;return write.call(this,k,v)}
  qa.start()
  const s=qa.state,p=s.p,shots={},events=new Set()
  qa.listen(name=>events.add(name))
  function capture(name){
   if(shots[name])return
   qa.draw(1/60)
   shots[name]=qa.renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]
  }
  for(let i=0;i<28600&&qa.playing;i++){
   const g=qa.aim(s)
   qa.keys.clear()
   if(s.phase==='play'||s.phase==='slip'&&!qa.near(s)){
    qa.face(Math.atan2(g.x-p.x,p.z-g.z))
    qa.keys.add('KeyW');qa.keys.add('KeyC')
   }
   if(s.phase==='play'){
    if([398,218,62].some(z=>p.z-z>1.48&&p.z-z<2.54)&&!p.y)s.input('jump')
    if(!p.attack&&!p.y&&s.foes.some(f=>f.hp&&!f.entering&&Math.hypot(f.x-p.x,f.z-p.z)<3.34)&&![398,218,62].some(z=>Math.abs(z-p.z)<10)){s.input('slash');s.input('up')}
   }
   if(qa.near(s)||s.phase==='pull')s.input('pull')
   qa.tick(1/120)
   if(i%24===0||s.phase==='pull'&&i%3===0||s.phase==='film'&&i%12===0){
    qa.draw(1/60)
    if(s.foes.some(f=>f.entering&&f.entering.u>.4))capture('entry')
    if(p.attack&&p.attack.hit)capture('cut')
    if(p.y>1.38&&p.z<401)capture('jump')
    if(s.phase==='pull'){
     if(s.clock>1.05&&s.clock<2.46){grips++;worst=Math.max(worst,s.contact)}
     if(s.clock>1.25)capture('grip')
     if(s.clock>2.29)capture('rise')
    }
    if(s.phase==='film'){
     expect(saves===1&&localStorage.getItem(key)==='complete','completion before film')
     if(s.film>19)capture('home')
     if(s.film>35.38)capture('blink')
    }
   }
   if(i%720===0)await new Promise(r=>requestAnimationFrame(r))
  }
  expect(s.result==='Credits'&&saves===1,'credits '+s.result+' '+p.z+' '+s.phase)
  expect(grips>45&&worst<.005,'contact '+worst)
  return {time:s.time,hp:p.hp,events:[...events],grips,worst,saves,shots}
 })
 for(const [k,b] of Object.entries(log.shots))fs.writeFileSync(path.join(dir,'live-'+k+'.jpg'),Buffer.from(b,'base64'))
 delete log.shots;console.log(log)
 await p.keyboard.press('Escape')
 await p.getByText('Restart escape',{exact:true}).click()
 await p.getByText('Cancel',{exact:true}).click()
 await p.reload()
 await p.getByText('View credits',{exact:true}).click()
 await p.getByText('Back to title',{exact:true}).click()
 await run(()=>{qa.freeze(true);qa.start('Together');qa.resume();qa.state.p.z=11;qa.tick(1/120);qa.state.input('skip')})
 assert.equal(await p.locator('h1').textContent(),'Zafu · Wild Odyssey')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
