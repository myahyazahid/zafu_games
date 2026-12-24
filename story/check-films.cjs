// The five films: watch, skip, pause, window switch, reload and lost recordings.
// node story/check-films.cjs [CS01 ... CS05]. Without a name all five run in turn.
const assert=require('node:assert/strict')
const {open}=require('./play-campaign.cjs')
const key='zafu.campaign.v7.1'
const at=(chapter,checkpoint='')=>({[key]:JSON.stringify({version:1,chapter,checkpoint,hp:250,completed:false})})
const click=(p,name)=>p.getByRole('button',{name,exact:true}).click()
// Chapter, the checkpoint before the film, its length, its spoken lines and how to reach it.
const films={
 CS01:{chapter:0,stop:'',length:110,lines:11,reach(){qa.start()}},
 CS02:{chapter:3,stop:'Lyra',mid:'Reunion',length:45,lines:12,reach(){
  qa.start('Lyra');const s=qa.state;for(let i=0;i<60;i++)qa.tick(1/120);Object.assign(s.p,{x:-.3,z:-12.9});s.input('free');for(let i=0;s.phase!=='film'&&i<2000;i++)qa.tick(1/120)
  if(window.voices)voices.length=0 // his line at the chain comes before the film
 }},
 CS03:{chapter:4,stop:'Mirror Hall',length:45,lines:5,reach(){
  qa.start('Mirror Hall');const s=qa.state;Object.assign(s.p,{x:0,z:9,yaw:Math.PI});Object.assign(s.lyra,{x:-1.25,z:10});for(let i=0;s.phase!=='film'&&i<200;i++)qa.tick(1/120)
 }},
 CS04:{chapter:5,stop:'',length:20,lines:1,reach(){
  // Zafu walks in from the passage first.
  qa.start('');const s=qa.state;s.p.z=8.7;qa.keys.add('KeyW');qa.face(0);for(let i=0;s.phase!=='film'&&i<200;i++)qa.tick(1/120);qa.keys.clear()
 }},
 CS05:{chapter:6,stop:'Together',length:40,lines:2,reach(){
  qa.start('Together');const s=qa.state;Object.assign(s.p,{x:0,z:11.93});Object.assign(s.lyra,{x:-1.5,z:14});Object.assign(s.wolf,{x:2,z:12});for(let i=0;s.phase!=='film'&&i<200;i++)qa.tick(1/120)
 }}
}
async function run(name,file){
 const {chapter,stop,mid=stop,length,lines,reach}=films[name],x=await open(file,chapter?at(chapter,stop):{}),{p}=x
 const go=()=>p.evaluate(`(${reach.toString().replace(/^reach/,'function')})()`)
 const time=()=>p.evaluate(()=>window.filmTime())
 const advance=s=>p.evaluate(s=>{for(let i=0;i<s*120&&window.filmTime()!==null;i++)qa.tick(1/120);qa.draw(1/60)},s)
 // What the player owns after the film. Clocks and idle phases are left out.
 const after=()=>p.evaluate(()=>{
  qa.draw(1/60)
  // After the ending only the title screen is left, so places do not matter.
  const s=qa.state,at=o=>o&&!s.result&&{x:+o.x.toFixed(2),z:+o.z.toFixed(2),yaw:+o.yaw.toFixed(2)}
  return {phase:s.phase,stage:s.stage,result:s.result,pendant:s.pendant,mark:s.mark,given:s.transferred,broken:s.destroyed,hp:s.p.hp,p:at(s.p),lyra:at(s.lyra),wolf:at(s.wolf),
   film:document.body.classList.contains('film'),fov:qa.camera.fov,far:qa.camera.far,save:localStorage.getItem('zafu.campaign.v7.1'),
   memory:{...campaign.renderer.info.memory},screen:campaign.titled,objective:document.querySelector('#hint span').textContent}
 })
 async function load(){
  await x.settled(chapter)
  await p.evaluate(()=>{
   qa.freeze(true)
   window.filmTime=()=>'film' in qa?qa.film&&qa.film.t:qa.state.phase==='film'&&!qa.state.result?qa.state.film:null
   window.voices=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...a){if(a.length===3)voices.push(+(a[2]-.12).toFixed(2));return start.apply(this,a)}
  })
 }
 const enter=async()=>{await click(p,chapter?'Continue':'New story');await p.waitForFunction(()=>qa.playing);await p.evaluate(()=>qa.freeze(true))}
 const voiced=()=>p.waitForFunction(()=>qa.voices?.()>0,null,{timeout:20000})
 try{
  // Watch it all. Every line is heard and shown, and control comes back at the end.
  await load();await enter();await voiced();await go()
  assert.equal(await time(),0)
  const seen=await p.evaluate(length=>{
   const seen=[];let last='',steps=0
   while(window.filmTime()!==null&&steps<length*120+4){
    qa.tick(1/120);steps++
    if(steps%60===0)qa.draw(1/2)
    const c=document.querySelector('#caption').textContent
    if(c!==last&&window.filmTime()!==null){last=c;if(c)seen.push(c)}
   }
   return {seen,seconds:steps/120,voices:[...voices]}
  },length)
  assert(Math.abs(seen.seconds-length)<.05,name+' lasts '+seen.seconds)
  assert.equal(seen.voices.length,lines);const spoken=seen.seen.filter(t=>t.includes('  ·  '));assert.equal(spoken.length,lines)
  const watched=await after();assert(!watched.film);assert.equal(watched.fov,51)
  console.log(name,'watched',seen.seconds.toFixed(1),'s',JSON.stringify(spoken))
  // CS02 and CS03 replay in the same page. The others start from their saved stop.
  const again=async fresh=>{
   if(!fresh&&['CS02','CS03'].includes(name)){if(await p.evaluate(()=>!qa.playing)){await p.evaluate(()=>{qa.start();qa.resume()})}await go();return}
   await p.evaluate(([k,v])=>v?localStorage.setItem(k,v):localStorage.removeItem(k),[key,chapter?at(chapter,stop)[key]:null])
   await p.reload();await load();await enter();await go()
  }
  const same=async how=>{
   assert.equal(await time(),null,how+' leaves the film')
   const now=await after();now.memory=watched.memory
   // A held key can leave room for one step of play. Companions may have started to turn.
   for(const who of ['wolf','lyra'])if(now[who]){assert(Math.hypot(now[who].x-watched[who].x,now[who].z-watched[who].z)<.2);now[who]=watched[who]}
   assert.deepEqual(now,watched,how+' ends as watching does')
   console.log(name,how,'matches watching')
  }
  await again();await advance(3);await p.keyboard.press('Enter');await same('Enter')
  await again();await advance(3);await p.keyboard.down('Space');await advance(.4)
  assert(await time()!==null,'a tap of Space keeps the film');await p.keyboard.up('Space');await advance(.1)
  assert.equal(await p.evaluate(()=>parseFloat(document.querySelector('#skip i').style.width)||0),0)
  await p.keyboard.down('Space');await advance(.7);await p.keyboard.up('Space');await same('hold Space')
  // Pause and window switch hold the clock and the sound, then go on from the same moment.
  await again();await advance(8)
  for(const [how,stop] of [['pause',()=>p.keyboard.press('Escape')],['window switch',()=>p.evaluate(()=>window.dispatchEvent(new Event('blur')))]]){
   const t=await time();await stop()
   assert(await p.evaluate(()=>!qa.playing&&!document.querySelector('main').hidden&&!document.body.classList.contains('film')),how)
   await p.waitForFunction(()=>devices.at(-1).state==='suspended')
   await p.evaluate(()=>qa.freeze(false));await p.waitForTimeout(250);assert.equal(await time(),t);await p.evaluate(()=>qa.freeze(true))
   await click(p,'Resume');await p.waitForFunction(()=>devices.at(-1).state==='running'&&qa.playing)
   assert(await time()-t<.2);await advance(1);assert(Math.abs(await time()-t-1)<.25)
   assert(await p.evaluate(()=>document.body.classList.contains('film')))
   console.log(name,how,'holds at',t.toFixed(2))
  }
  // Mute in the middle, then finish.
  await p.keyboard.press('m');await p.evaluate(()=>{voices.length=0});await advance(length);await same('muted')
  assert.equal(await p.evaluate(()=>voices.length),0);await p.keyboard.press('m')
  // Reload in the middle. The save is whole and the story goes on from the stop before the film.
  await again(true);await advance(6);const before=await x.save();await p.reload();await load()
  assert.deepEqual(await x.save(),before)
  if(name==='CS05'){assert(before.completed);assert.match(await p.locator('#note').textContent(),/Story complete/)}
  else{
   assert.equal(before.chapter,chapter);assert.equal(before.checkpoint,mid)
   await click(p,'Continue');await p.waitForFunction(()=>qa.playing);await p.evaluate(()=>qa.freeze(true));await go()
   assert(await time()<.3);await advance(length+1);assert.equal(await time(),null)
  }
  console.log(name,'reload keeps',JSON.stringify(before))
  assert.deepEqual(x.errors,[])
 }finally{await x.b.close()}
 // Lost recordings. Captions stay and the film ends on time.
 const y=await open(file,chapter?at(chapter,stop):{})
 try{
  await y.p.evaluate(()=>{qa.freeze(true);BaseAudioContext.prototype.decodeAudioData=()=>Promise.reject(Error('lost'))})
  await y.p.getByRole('button',{name:chapter?'Continue':'New story',exact:true}).click();await y.p.waitForFunction(()=>qa.playing)
  await y.p.evaluate(()=>qa.freeze(true));await y.p.evaluate(`(${reach.toString().replace(/^reach/,'function')})()`)
  const r=await y.p.evaluate(length=>{
   const on=()=>'film' in qa?!!qa.film:qa.state.phase==='film'&&!qa.state.result,seen=new Set();let i=0
   for(;on()&&i<length*120+4;i++){qa.tick(1/120);const c=document.querySelector('#caption').textContent;if(c.includes('  ·  '))seen.add(c)}
   return {seconds:i/120,lines:seen.size}
  },length)
  assert(Math.abs(r.seconds-length)<.05);assert(r.lines>=lines);console.log(name,'without recordings',JSON.stringify(r))
 }finally{await y.b.close()}
}
Object.assign(exports,{films,at})
if(require.main===module)(async()=>{
 const file=process.env.ZAFU_FILE||await require('./build-campaign.cjs')(true)
 for(const name of process.argv.slice(2).length?process.argv.slice(2):Object.keys(films))await run(name,file)
 console.log('Film checks passed')
})().catch(e=>{console.error(e);process.exitCode=1})
