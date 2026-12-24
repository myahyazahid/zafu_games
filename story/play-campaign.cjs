// Clean save to credits with scripted input. node story/play-campaign.cjs <suffix> [gate|yard]
const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const key='zafu.campaign.v7.1',names=['village','forest','ruins','prison','mirror','guardian','escape']
exports.open=async function(file,storage={}){
 const gl=process.env.ZAFU_GL||'d3d11'
 const b=await chromium.launch({...(process.env.ZAFU_CHROME?{executablePath:process.env.ZAFU_CHROME}:{channel:'chrome'}),args:['--enable-gpu','--use-angle='+gl,'--enable-unsafe-swiftshader','--disable-background-timer-throttling','--autoplay-policy=no-user-gesture-required']})
 const context=await b.newContext({offline:true,viewport:{width:1280,height:720}}),p=await context.newPage()
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,300));console.error(m.text().slice(0,500))}})
 await p.addInitScript(([bots,storage])=>{
  if(!sessionStorage.seeded){sessionStorage.seeded=1;for(const k in storage)localStorage.setItem(k,storage[k])}
  window.devices=[]
  const Real=AudioContext
  window.AudioContext=class extends Real{constructor(...a){super(...a);devices.push(this)}}
  document.addEventListener('DOMContentLoaded',()=>(0,eval)(bots))
 },[fs.readFileSync(path.join(__dirname,'campaign-bots.js'),'utf8'),storage])
 // Headless Chromium loses a fifth of the writes to localStorage when a file page reloads, even an empty page.
 // The same bytes under a web address keep them all.
 await context.route('http://zafu.test/*',r=>r.fulfill({path:file,contentType:'text/html'}))
 await p.goto('http://zafu.test/')
 const settled=i=>p.waitForFunction(i=>window.campaign&&!campaign.busy&&window.qa&&(i<0||campaign.index===i),i,{timeout:120000})
 await settled(-1)
 return {b,p,errors,settled,save:()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)}
}
if(require.main===module)(async()=>{
 const file=process.env.ZAFU_FILE||await require('./build-campaign.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/campaign-'+(process.argv[2]||0));fs.mkdirSync(dir,{recursive:true})
 const route=process.argv[3]==='yard'?'Bakery Yard':'Bell Gate'
 const old={'zafu.story.v3':'keep','zafu.chapter.v5.forest.1':'Moon Basin'}
 const {b,p,errors,settled,save}=await exports.open(file,old)
 try{
  await p.screenshot({path:path.join(dir,'title.jpg'),quality:85,type:'jpeg'})
  await p.getByText('New story',{exact:true}).click()
  const log=[]
  for(let i=0;i<7;i++){
   await settled(i);await p.waitForFunction(()=>qa.playing)
   // The old chapter's sound fades for half a second before it closes. A leak still fails the check below.
   await p.waitForFunction(()=>devices.filter(d=>d.state!=='closed').length<2,null,{timeout:15000,polling:200}).catch(()=>{})
   const entry=await p.evaluate(()=>{qa.freeze(true);qa.draw(1/60);return {hp:qa.state.p.hp,max:qa.state.p.maxHp,open:devices.filter(d=>d.state!=='closed').length,memory:{...campaign.renderer.info.memory},keys:[...qa.keys],menu:!document.querySelector('main').hidden||!document.querySelector('#cover').hidden}})
   assert.equal(entry.hp,i&&i<4?log[i-1].hp:250,'health carried over');assert.equal(entry.max,250);assert.equal(entry.open,1);assert(!entry.menu)
   if(i)assert(entry.keys.includes('KeyW')&&entry.keys.includes('KeyC'),'movement carried over')
   assert.equal((await save()).chapter,i)
   await p.screenshot({path:path.join(dir,i+1+'-'+names[i]+'.jpg'),quality:85,type:'jpeg'})
   if(!i){await p.keyboard.down('w');await p.keyboard.down('c')}
   const run=await p.evaluate(o=>bots(o),{index:i,route})
   log.push({chapter:names[i],...run,memory:entry.memory});console.log(JSON.stringify(log.at(-1)))
   assert(run.hp>0,'died in '+names[i])
   if(i<6)await p.waitForFunction(i=>campaign.index===i+1,i,{timeout:60000})
  }
  assert.equal(log[6].result,'Credits')
  assert.deepEqual(await save(),{version:1,chapter:6,checkpoint:'Together',hp:250,completed:true})
  for(const k in old)assert.equal(await p.evaluate(k=>localStorage.getItem(k),k),old[k])
  await p.getByText('Back to title',{exact:true}).click()
  assert.match(await p.locator('#note').textContent(),/Story complete/)
  await p.screenshot({path:path.join(dir,'end.jpg'),quality:85,type:'jpeg'})
  assert.deepEqual(errors,[])
  fs.writeFileSync(path.join(dir,'run.json'),JSON.stringify({route,log},null,1))
  console.log('Clean run to credits passed via',route,'seconds',log.reduce((a,c)=>a+c.time,0).toFixed(0))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
