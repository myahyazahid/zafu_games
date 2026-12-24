// Scripted play of chapter 1 in the real page. node story/check-silent-village.cjs
// Both ways, the opening watched and skipped, death and retry, and a reload at every checkpoint.
// ZAFU_GL=swiftshader and ZAFU_CHROME=<path> run it without a graphics card.
const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const key='zafu.chapter.v6.village.1'
async function open(file){
 const b=await chromium.launch({...(process.env.ZAFU_CHROME?{executablePath:process.env.ZAFU_CHROME}:{channel:'chrome'}),args:['--enable-gpu','--use-angle='+(process.env.ZAFU_GL||'d3d11'),'--enable-unsafe-swiftshader','--disable-background-timer-throttling','--autoplay-policy=no-user-gesture-required']})
 const context=await b.newContext({offline:true,viewport:{width:1280,height:720}}),p=await context.newPage(),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,300));console.error(m.text().slice(0,500))}})
 await p.addInitScript(bots=>document.addEventListener('DOMContentLoaded',()=>(0,eval)(bots)),fs.readFileSync(path.join(__dirname,'campaign-bots.js'),'utf8'))
 // The same bytes under a web address, because file pages lose writes to localStorage on reload.
 await context.route('http://zafu.test/*',r=>r.fulfill({path:file,contentType:'text/html'}))
 const ready=()=>p.waitForFunction(()=>!!window.qa,null,{timeout:120000})
 await p.goto('http://zafu.test/');await ready();await p.evaluate(()=>{window.campaign={busy:false,index:0}})
 return {b,p,errors,save:()=>p.evaluate(k=>localStorage.getItem(k),key),async at(stop){await p.evaluate(([k,v])=>v?localStorage.setItem(k,v):localStorage.removeItem(k),[key,stop]);await p.reload();await ready();await p.evaluate(()=>{window.campaign={busy:false,index:0}})}}
}
const parts={
 // Watch the opening, then skip it early and late. The same morning follows.
 async film(x){
  const {p}=x,ends=[]
  for(const skip of [0,3,96]){
   await x.at('');await p.getByRole('button',{name:'Enter the village',exact:true}).click()
   const seen=await p.evaluate(skip=>{qa.freeze(true);let n=0;while(qa.film&&(!skip||qa.film.t<skip)){qa.tick(1/120);if(++n%(skip?600:240)===0)qa.draw(1/60)}return n/120},skip)
   if(skip)await p.keyboard.press('Enter');else assert(seen>109&&seen<110.05,'film lasts '+seen)
   ends.push(await p.evaluate(()=>{qa.draw(1/60);qa.draw(1/60);const s=qa.state,seen=[];qa.scene.traverse(o=>{if(o.isMesh&&o.visible){let q=o;while(q&&q.visible)q=q.parent;if(!q)seen.push(o.name)}})
    return JSON.stringify([!!qa.film,document.body.classList.contains('film'),qa.camera.fov,qa.camera.far,qa.camera.position.toArray().map(v=>+v.toFixed(1)),s.p.x,s.p.z,s.p.hp,seen.length,document.querySelector('#hint span').textContent])}))
   assert.equal(await x.save(),'Cliff Road')
  }
  console.log('Film watched or skipped:',ends[0]);assert.equal(ends[1],ends[0]);assert.equal(ends[2],ends[0])
 },
 async ways(x){
  const log=[]
  for(const route of ['Bell Gate','Bakery Yard']){
   await x.at('')
   const run=await x.p.evaluate(async route=>{qa.start();qa.resume();qa.freeze(true);if(qa.film)qa.state.input('skip');dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true}));const r=await bots({index:0,route});return {...r,way:qa.state.route,stage:qa.state.stage,freed:qa.state.locals[0].freed,told:qa.state.told}},route)
   log.push(run);console.log(JSON.stringify(run));assert(run.hp>0&&run.stage===3&&run.told);assert.equal(await x.save(),'complete')
  }
  assert.deepEqual(log.map(r=>r.way),['well','yard'])
 },
 async stops(x){
  const {p}=x
  for(const [i,stop] of ['South Barn','Market Square','North Gate'].entries()){
   await x.at(stop);await p.getByRole('button',{name:'Continue · '+stop,exact:true}).click()
   const r=await p.evaluate(()=>{qa.freeze(true);for(let k=0;k<12;k++)qa.tick(1/120);qa.draw(1/60);return [qa.state.stage,qa.state.p.hp,!!qa.film,qa.scene.getObjectByName('Blue cloth').visible]})
   console.log(stop,JSON.stringify(r));assert.deepEqual(r,[i+1,250,false,false])
  }
  const dead=await p.evaluate(()=>{Object.assign(qa.state.p,{x:0,z:33});for(let i=0;i<30000&&qa.playing;i++)qa.tick(1/120);return document.querySelector('h1').textContent});assert.equal(dead,'Fallen')
  await p.getByRole('button',{name:'Continue · North Gate',exact:true}).click()
  assert.deepEqual(await p.evaluate(()=>{qa.tick(1/120);return [qa.state.p.hp,qa.state.stage]}),[250,3]);console.log('Death and retry passed')
 }
}
;(async()=>{
 const file=process.env.ZAFU_FILE||await require('./build-silent-village.cjs')(true)
 // Each part has its own browser, so they run side by side.
 await Promise.all((process.argv[2]?[process.argv[2]]:Object.keys(parts)).map(async part=>{const x=await open(file);try{await parts[part](x);assert.deepEqual(x.errors,[])}finally{await x.b.close()}}))
 console.log('Chapter 1 play passed')
})().catch(e=>{console.error(e);process.exitCode=1})
