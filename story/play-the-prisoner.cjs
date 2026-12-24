// Scripted play of chapter 4 in the real page. node story/play-the-prisoner.cjs [suffix]
// Both routes, F again and again, death and retry, a reload at every checkpoint, skip and the way out.
// ZAFU_GL=swiftshader and ZAFU_CHROME=<path> run it without a graphics card.
const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const key='zafu.chapter.v6.prison.1',stops=['Cell Block','Axe Hall','Lyra','Reunion','Ancient Corridor']
exports.open=async function(file){
 const gl=process.env.ZAFU_GL||'d3d11'
 const b=await chromium.launch({...(process.env.ZAFU_CHROME?{executablePath:process.env.ZAFU_CHROME}:{channel:'chrome'}),args:['--enable-gpu','--use-angle='+gl,'--enable-unsafe-swiftshader','--disable-background-timer-throttling','--autoplay-policy=no-user-gesture-required']})
 const context=await b.newContext({offline:true,viewport:{width:1280,height:720},deviceScaleFactor:+process.env.ZAFU_SCALE||1}),p=await context.newPage(),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,300));console.error(m.text().slice(0,500))}})
 await p.addInitScript(bots=>document.addEventListener('DOMContentLoaded',()=>(0,eval)(bots)),fs.readFileSync(path.join(__dirname,'campaign-bots.js'),'utf8'))
 // The same bytes under a web address, because file pages lose writes to localStorage on reload.
 await context.route('http://zafu.test/*',r=>r.fulfill({path:file,contentType:'text/html'}))
 await p.goto('http://zafu.test/');await p.waitForFunction(()=>!!window.qa,null,{timeout:120000})
 await p.evaluate(()=>{window.campaign={busy:false,index:3}})
 return {b,p,errors,save:()=>p.evaluate(k=>localStorage.getItem(k),key)}
}
if(require.main===module)(async()=>{
 const file=await require('./build-the-prisoner.cjs')(true)
 const {b,p,errors,save}=await exports.open(file)
 const facts=()=>p.evaluate(()=>{const s=qa.state;return [s.stage,s.phase,s.free,s.wrap,s.pendant,s.weight,s.film]})
 try{
  const log=[]
  for(const route of ['Bell Gate','Bakery Yard']){
   const run=await p.evaluate(async route=>{
    qa.start('');qa.resume();qa.freeze(true)
    const r=await bots({index:3,route})
    const s=qa.state;return {...r,way:s.route,stage:s.stage,free:s.free,wrap:s.wrap,gap:+Math.hypot(s.lyra.x-s.p.x,s.lyra.z-s.p.z).toFixed(1),title:document.querySelector('h1').textContent}
   },route)
   log.push(run);console.log(JSON.stringify(run))
   assert(run.hp>0&&run.stage===4&&run.free&&run.wrap&&run.gap<6.5);assert.equal(run.title,'Mirror Hall');assert.equal(await save(),'complete')
  }
  assert.notEqual(log[0].way,log[1].way)
  // F twenty times in a row, with other keys in between, starts one release.
  const f=await p.evaluate(()=>{
   qa.start('Lyra');qa.resume();qa.freeze(true);const s=qa.state
   for(let i=0;i<60;i++)qa.tick(1/120)
   Object.assign(s.p,{x:-.3,z:-12.9})
   for(let i=0;i<20;i++){for(const code of ['KeyF','KeyJ','ShiftLeft'])dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));qa.tick(1/120)}
   return [s.phase,+s.action.toFixed(2)]
  });assert.equal(f[0],'release');assert(f[1]>.14,'the release started again');console.log('F repeated: one release')
  // Reload in the middle of the film, watch it to the end once and skip it once. The story is the same.
  const ends=[]
  for(const skip of [false,true]){
   await p.evaluate(([k])=>localStorage.setItem(k,'Reunion'),[key]);await p.reload();await p.waitForFunction(()=>!!window.qa,null,{timeout:120000})
   await p.getByRole('button',{name:'Continue · Reunion',exact:true}).click()
   await p.evaluate(()=>{qa.freeze(true);for(let i=0;i<240;i++)qa.tick(1/120);qa.draw(1/60)});assert.equal((await facts())[1],'film')
   if(skip){await p.keyboard.press('Enter')}
   await p.evaluate(()=>{for(let i=0;i<5400&&qa.state.phase==='film';i++)qa.tick(1/120)})
   assert.equal(await save(),'Ancient Corridor');ends.push(JSON.stringify(await facts()))
  }
  assert.equal(ends[0],ends[1]);console.log('Film watched or skipped:',ends[0])
  // Every checkpoint survives a reload.
  for(const [i,stop] of stops.entries()){
   await p.evaluate(([k,v])=>localStorage.setItem(k,v),[key,stop]);await p.reload();await p.waitForFunction(()=>!!window.qa,null,{timeout:120000})
   await p.getByRole('button',{name:'Continue · '+stop,exact:true}).click()
   const r=await p.evaluate(()=>{qa.freeze(true);for(let k=0;k<12;k++)qa.tick(1/120);qa.draw(1/60);const s=qa.state;return [s.stage,s.phase,s.p.hp,s.free,s.weight]})
   console.log(stop,JSON.stringify(r));assert.equal(r[0],[1,2,3,3,4][i]);assert(r[2]>=230)
  }
  // Death in the hall, then Continue. The cord and the Executioner are whole again.
  await p.evaluate(([k])=>localStorage.setItem(k,'Axe Hall'),[key]);await p.reload();await p.waitForFunction(()=>!!window.qa,null,{timeout:120000})
  await p.getByRole('button',{name:'Continue · Axe Hall',exact:true}).click()
  const dead=await p.evaluate(()=>{
   qa.freeze(true);qa.keys.clear();for(let i=0;i<20000&&qa.playing;i++)qa.tick(1/120)
   return document.querySelector('h1').textContent
  });assert.equal(dead,'Fallen')
  await p.getByRole('button',{name:'Continue · Axe Hall',exact:true}).click()
  const again=await p.evaluate(()=>{qa.freeze(true);qa.tick(1/120);const s=qa.state;return [s.p.hp,s.stage,s.weight,s.boss.hp===s.boss.max]})
  assert.deepEqual(again,[250,2,0,true]);console.log('Death and retry:',JSON.stringify(again))
  assert.deepEqual(errors,[]);console.log('Chapter 4 play passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
