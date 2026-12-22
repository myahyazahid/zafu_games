const fs=require('node:fs'),path=require('node:path')
const build=require('./build.cjs')
const fixture=path.resolve('../tmp/forest-check.html')
const testCode=`
window.fixture={
 async init(){
  await boot(()=>{})
  renderer.setAnimationLoop(null)
  canvas.requestPointerLock=()=>{}
  reset(checkpoint('forest',2));saveProgress();pos.set(0,8,-10.5);yaw=-Math.PI+.08;playNow()
 },
 step(seconds){
  for(let i=0;i<Math.round(seconds*60)&&mode==='play';i++)tick(1/60)
 },
 render(){drawScene()},
 get state(){return {pendant:run.pendant,chains:forest.chains.filter(c=>c.line.visible).length,hp:forest.hp,active:forest.active,free:forest.free,restored:forest.restored,shape:forest.shape,progress:forest.progress,mode,
  crossed,chapter:run.id,falls,stamina,opening,air:!!flight,paw:atPaw(),bodies:+rig.visible + +forest.spirit.root.visible,
  pos:pos.toArray(),wolf:forest.wp.toArray(),knots:fx.targets.map(t=>t.hp),open:fx.targets.map(available),goal:$('#goal').textContent}},
 place(x,z,angle){
  pos.set(x,5,z);yaw=angle;pitch=.14;speed=0;moving.set(0,0,0);this.step(.05)
 },
 combo(i){
  const knot=fx.targets[i]
  if(!available(knot))throw Error('Covered knot '+i)
  lock=knot;this.step(.35)
  for(let j=0;j<4;j++){press();release();this.step(.15)}
  this.step(1.7)
 },
 blocked(){
  const start=new V(-42,6.5,16)
  const end=fx.spot(fx.targets[0])
  if(forest.canSee(start,end))throw Error('Expected a blocked line')
  fx.launch(start,end,true,120,null)
  this.step(.5)
 },
 warning(){
  for(let i=0;i<360&&!forest.warning;i++)this.step(1/60)
  if(!forest.warning)throw Error('No pounce')
  this.step(.35)
 },
 exhaust(){stamina=0;rest=3},
 north(){yaw=0;this.step(.05)},
 freeze(){renderer.setAnimationLoop(null);canvas.requestPointerLock=()=>{}}
}
`
const {chromium}=require('../prototype/node_modules/playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const shell=process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
 const executablePath=process.env.BROWSER_EXE||(require('node:fs').existsSync(shell)?shell:'C:/Program Files/Google/Chrome/Application/chrome.exe')
 const b=await chromium.launch(process.env.ZAFU_GPU==='1'?{headless:true,channel:'chrome',args:['--enable-gpu','--use-angle=d3d11']}:{headless:true,executablePath,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,200))})
 p.setDefaultTimeout(60000)
 const click=id=>console.log(id)||p.locator('[data-id='+id+']').first().click()
 fs.mkdirSync(path.dirname(fixture),{recursive:true})
 fs.writeFileSync(fixture,(await build(testCode)).replace('<head>','<head><base href="'+pathToFileURL(path.resolve('release')+path.sep).href+'">'))
 await p.setViewportSize({width:960,height:540})
 await p.goto(pathToFileURL(fixture).href)
 await p.evaluate(()=>fixture.init())
 const step=seconds=>p.evaluate(n=>fixture.step(n),seconds)
 const state=()=>p.evaluate(()=>fixture.state)
 const place=(x,z,a)=>p.evaluate(args=>fixture.place(...args),[x,z,a])
 const shot=async name=>{
  await p.evaluate(()=>fixture.render())
  await p.screenshot({path:path.resolve('../tmp/forest-'+name+'.jpg')})
 }
 await p.keyboard.down('w');await step(7.55);await p.keyboard.up('w')
 await p.keyboard.down('d');await step(9.45);await p.keyboard.up('d')
 const entry=await state()
 assert.equal(entry.chains,3)
 await p.keyboard.press('e');await p.keyboard.press('q');await step(.12)
 assert(!(await state()).shape&&!(await state()).restored)
 assert(entry.active&&entry.open.filter(Boolean).length<3)
 await place(-35,16,-Math.PI/2);await shot('entry')
 await p.evaluate(()=>fixture.blocked())
 assert.deepEqual((await state()).knots,[60,60,60])
 await p.evaluate(()=>fixture.warning());await shot('wolf')
 await step(1.1);assert.equal((await state()).hp,85)
 await step(38)
 assert.equal((await state()).hp,0)
 await click('retryForest')
 await step(.1)
 assert.deepEqual((await state()).knots,[60,60,60])
 for(const [i,x,z,a] of [[2,-42,16,-Math.PI/2],[0,-42,9,0],[1,-52,6,-Math.PI/2]]){
  await place(x,z,a)
  await p.evaluate(i=>fixture.combo(i),i)
  const s=await state()
  assert.equal(s.knots[i],0,JSON.stringify(s))
  if(i!==1)await step(.9)
 }
 assert((await state()).free)
 assert.equal((await state()).chains,0)
 assert.equal((await state()).pendant,'wolf')
 await step(.35);await shot('free')
 const hp=(await state()).hp
 await step(5)
 assert.equal((await state()).hp,hp)
 await place(-50,7.8,0);await step(3)
 await shot('altar')
 await p.keyboard.press('f');await step(.1)
 const skip=async()=>{await p.keyboard.down('Space');await step(.8);await p.keyboard.up('Space')}
 await skip()
 assert.equal((await state()).chapter,'ruins')
 await p.keyboard.press('f');await p.keyboard.press('e');await p.keyboard.press('q');await step(.12)
 const gift=await state()
 assert(gift.pendant==='zafu'&&!gift.restored&&!gift.shape&&gift.hp===hp)
 for(const [x,z] of [[-46,11],[-44,14],[-47,16],[-50,13],[-50,8]]){
  await place(x,z,0);await p.keyboard.press('f');await step(.1)
 }
 await skip()
 assert((await state()).restored&&(await state()).shape)
 await p.keyboard.press('e');await step(.4)
 await shot('green')
 await p.keyboard.press('q');await step(.05)
 assert.equal((await state()).hp,Math.min(hp+25,100))
 await p.keyboard.press('q');await step(.05)
 assert.equal((await state()).hp,Math.min(hp+25,100))
 await p.keyboard.press('e');await step(.4);assert((await state()).shape)
 await shot('spirit')
 const walk=async(key,t)=>{await p.keyboard.down(key);await step(t);await p.keyboard.up(key);await step(.35)}
 // Leave the altar around its west side, then follow the prints north and east.
 await walk('a',.24);await walk('w',3)
 assert((await state()).pos[2]<-12,JSON.stringify(await state()))
 await walk('s',.14);await walk('d',2.8)
 assert((await state()).paw,JSON.stringify(await state()))
 await shot('bridge')
 await p.reload()
 await click('resume');await click('intro')
 await p.waitForSelector('#powers')
 await p.evaluate(()=>fixture.freeze())
 const altarSave=await state()
 assert(altarSave.restored&&!altarSave.crossed&&!altarSave.shape)
 assert.deepEqual(altarSave.pos,[-37,7,-13])
 await p.keyboard.down('c');await p.keyboard.down('w');await step(.65)
 await p.keyboard.press('Space');await step(.25);await p.keyboard.press('e');await step(.55)
 await p.keyboard.up('w');await p.keyboard.up('c');await step(.75)
 assert.equal((await state()).falls,1)
 assert(!(await state()).shape)
 await p.keyboard.down('w');await p.keyboard.press('Shift');await step(1.6);await p.keyboard.up('w')
 const retry=await state()
 assert.equal(retry.falls,2)
 assert(!retry.crossed&&retry.restored&&retry.paw)
 await walk('s',.17)
 assert((await state()).paw)
 await p.keyboard.press('e');await step(.1);await p.keyboard.press('e');await step(.3)
 assert((await state()).shape)
 await p.evaluate(()=>fixture.exhaust())
 await p.keyboard.press('Space');await step(.42);await p.keyboard.press('e')
 const air=await state()
 assert(air.air&&air.shape&&air.bodies===1&&air.stamina===0)
 await shot('leap')
 await p.keyboard.press('Escape');await step(1)
 assert.deepEqual((await state()).pos,air.pos)
 await click('resume');await step(.55)
 const landed=await state()
 assert.deepEqual(landed.pos,[-24,7,-13])
 assert(landed.crossed&&landed.shape&&landed.bodies===1)
 await shot('landing')
 assert.equal((await state()).chapter,'prison')
 await p.reload();await click('resume');await click('intro')
 await p.waitForSelector('#powers')
 const resumed=await state()
 assert(resumed.restored&&resumed.crossed&&!resumed.shape&&resumed.hp===100&&resumed.opening===0)
 assert.deepEqual(resumed.pos,[-24,7,-13])
 assert.deepEqual(errors,[])
 console.log('Forest and bridge U04 OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
