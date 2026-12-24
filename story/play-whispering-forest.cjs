// Scripted play of chapter 2 in the real page. node story/play-whispering-forest.cjs [suffix]
// Both trails with pictures of the story, reload at every checkpoint, death and retry, muted, and the way out.
// ZAFU_GL=swiftshader and ZAFU_CHROME=<path> run it without a graphics card. ZAFU_FILE plays an existing test build.
const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const key='zafu.chapter.v6.forest.1',stops=['Split Cedar','Moon Basin','Shrine Echo']
exports.open=async function(file){
 const gl=process.env.ZAFU_GL||'d3d11'
 const b=await chromium.launch({...(process.env.ZAFU_CHROME?{executablePath:process.env.ZAFU_CHROME}:{channel:'chrome'}),args:['--enable-gpu','--use-angle='+gl,'--enable-unsafe-swiftshader','--disable-background-timer-throttling','--autoplay-policy=no-user-gesture-required']})
 const context=await b.newContext({offline:true,viewport:{width:1280,height:720},deviceScaleFactor:+process.env.ZAFU_SCALE||1}),p=await context.newPage(),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,300));console.error(m.text().slice(0,500))}})
 await p.addInitScript(bots=>document.addEventListener('DOMContentLoaded',()=>(0,eval)(bots)),fs.readFileSync(path.join(__dirname,'campaign-bots.js'),'utf8'))
 // The same bytes under a web address, because file pages lose writes to localStorage on reload.
 await context.route('http://zafu.test/*',r=>r.fulfill({path:file,contentType:'text/html'}))
 const load=async()=>{await p.waitForFunction(()=>!!window.qa,null,{timeout:180000});await p.evaluate(()=>{window.campaign={busy:false,index:1}})}
 await p.goto('http://zafu.test/');await load()
 return {b,p,errors,load,save:()=>p.evaluate(k=>localStorage.getItem(k),key)}
}
// Runs in the page. Each beat of the story is photographed the first time it is on screen.
async function walk(route){
 const names=[
  ['glimpse',q=>q.cross&&q.cross.t>1.05],['shade',q=>q.shade>.7],['drop',q=>q.foes.some(f=>f.entering?.t>.45),q=>q.foes.find(f=>f.entering)],
  ['aim',q=>q.rescue?.t>.5&&!q.rescue.done,q=>q.marksman],['leap',q=>q.rescue?.t>1.2&&!q.rescue.done,q=>q.wolf],['guard',q=>q.rescue?.t>2.2&&!q.rescue.done,q=>q.wolf],['shrine',q=>q.haunt&&q.on==='shrine',q=>q.wolf],
  ['duel',q=>q.phase==='duel'&&q.foes[0]?.wind>.15],['weak',q=>q.phase==='duel'&&q.foes[0]?.stance===2],['bow',q=>q.contact?.t>.7,q=>q.wolf],['touch',q=>q.contact?.touch>1.9,q=>q.wolf],['farewell',q=>q.contact?.part>2.2,q=>q.wolf],
  ['teach',q=>q.teach],['fang',q=>q.fang],['exit',q=>q.p.z<-86]]
 qa.start('');qa.resume();qa.freeze(true)
 const shots={},real=qa.renderer.render.bind(qa.renderer);let low=250,most=0
 for(let i=0;i<120*400&&qa.playing;i++){
  const q=qa.state;if(i%120===0)await new Promise(r=>setTimeout(r))
  await bots({index:1,route,limit:1});low=Math.min(low,q.p.hp);most=Math.max(most,q.foes.filter(f=>f.hp>0&&!f.far).length)
  if(i%4)continue
  const due=names.find(([n,t])=>!shots[n]&&t(q)),to=due?.[2]?.(q)
  if(to)qa.face(Math.atan2(to.x-q.p.x,q.p.z-to.z))
  qa.renderer.render=()=>{};qa.draw(1/30);qa.renderer.render=real
  if(due){qa.draw(1/60);qa.scene.traverseVisible(o=>{if(o.isBone&&!o.matrixWorld.elements.every(Number.isFinite))throw Error(due[0]+' has a broken joint '+o.name)});shots[due[0]]=document.querySelector('canvas').toDataURL('image/jpeg',.9)}
 }
 const s=qa.state;return {shots,time:+s.time.toFixed(1),hp:s.p.hp,low,most,stage:s.stage,bond:s.bond,wolf:!!s.wolf,title:document.querySelector('h1').textContent}
}
if(require.main===module)(async()=>{
 const file=process.env.ZAFU_FILE||await require('./build-whispering-forest.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/forest-'+(process.argv[2]||0));fs.mkdirSync(dir,{recursive:true})
 const both=async route=>{
  const {b,p,errors,save}=await exports.open(file)
  try{
   const {shots,...run}=await p.evaluate(walk,route)
   for(const [n,u] of Object.entries(shots))fs.writeFileSync(path.join(dir,(route==='Bakery Yard'?'high-':'root-')+n+'.jpg'),Buffer.from(u.split(',')[1],'base64'))
   console.log(route,JSON.stringify(run),Object.keys(shots).join(' '))
   assert(run.hp>0&&run.stage===3&&run.bond&&!run.wolf&&run.most<=2);assert.equal(run.title,'Misty Canyon');assert.equal(await save(),'complete');assert.equal(Object.keys(shots).length,15);assert.deepEqual(errors,[])
  }finally{await b.close()}
 }
 const loads=async()=>{
  const {b,p,errors,load}=await exports.open(file)
  const from=async stop=>{await p.evaluate(([k,v])=>localStorage.setItem(k,v),[key,stop]);await p.reload();await load();await p.getByRole('button',{name:'Continue · '+stop,exact:true}).click()}
  try{
   for(const [i,stop] of stops.entries()){
    await from(stop);const r=await p.evaluate(()=>{qa.freeze(true);for(let k=0;k<12;k++)qa.tick(1/120);qa.draw(1/60);const s=qa.state;return [s.stage,s.phase,s.p.hp,s.bond,document.querySelector('#skills').textContent.includes('Spectral Fang')]})
    console.log(stop,JSON.stringify(r));assert.equal(r[0],i+1);assert.equal(r[2],250);assert.equal(r[3],i===2);assert.equal(r[4],i===2)
   }
   // Fall in the basin, then Continue. The wolf is whole again.
   await from('Moon Basin')
   const dead=await p.evaluate(async()=>{qa.freeze(true);await bots({index:1,until:"s.phase==='duel'"});qa.keys.clear();for(let i=0;i<30000&&qa.playing;i++)qa.tick(1/120);return document.querySelector('h1').textContent});assert.equal(dead,'Fallen')
   await p.getByRole('button',{name:'Continue · Moon Basin',exact:true}).click()
   const again=await p.evaluate(async()=>{qa.freeze(true);await bots({index:1,until:"s.phase==='duel'"});const s=qa.state,w=s.foes[0];return [s.p.hp>200,w.role,w.hp===w.max]});assert.deepEqual(again,[true,'wolf',true]);console.log('Death and retry passed')
   // Without sound the captions still tell the story.
   await p.evaluate(()=>{qa.start('');qa.freeze(true);qa.keys.clear();dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM',bubbles:true}))})
   const lines=await p.evaluate(async()=>{const seen=new Set();for(let i=0;i<120*150&&qa.playing;i++){await bots({index:1,limit:1});const t=document.querySelector('#caption').textContent;if(t)seen.add(t)}return [...seen]})
   console.log(lines.join(' | '));for(const t of ['following me','wraps her medicine','save me','Stay with me','met before','What are you'])assert(lines.some(l=>l.includes(t)),t)
   assert.deepEqual(errors,[])
  }finally{await b.close()}
 }
 await Promise.all([both('Bell Gate'),both('Bakery Yard'),loads()]);console.log('Chapter 2 play passed')
})().catch(e=>{console.error(e);process.exitCode=1})
