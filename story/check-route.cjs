const fs=require('node:fs'),path=require('node:path')
const build=require('./build.cjs')
const fixture=path.resolve('../tmp/route-v03.html')
const testCode=`
import {decode} from './chapters.js'
window.fixture={
 verify(){
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  for(const [id,[,,steps]] of Object.entries(chapters)){
   if(id==='complete')continue
   for(let i=0;i<(id==='plains'?3:steps.length);i++){
    const data=checkpoint(id,i,true)
    reset(decode(JSON.stringify(data),false))
    this.step(.06)
    check(run.id===id&&run.step===i&&run.remembered,id)
    check(forest.hp===100&&!forest.shape&&forest.restored===(index(id)>=4),'resources '+id)
    check(!!$('#goal').textContent,'missing goal')
    if(id==='altar'&&i)check(crossed&&pos.x===-24&&!opening,'terrace')
   }
  }
  reset(false)
  metrics.tick(15,false);this.step(.05);check(hint.classList.contains('lit'),'hint')
  metrics.tick(15,false);this.step(.05);check(hint.textContent.includes('F'),'key')
  this.place(0,-10,0);interact();check(run.id==='village'&&!run.step&&pos.z>=36,'village gate')
  reset(checkpoint('ruins',1));this.place(0,16,-Math.PI/2)
  keys.add('KeyW');this.step(5);keys.clear()
  check(pos.x>=-13.5,'forest gate')
  reset(false)
 },
 auto(){
  function step(n){for(let i=0;i<Math.round(n*60);i++)tick(1/60)}
  function go(x,z){
   keys.add('KeyW')
   for(let i=0;i<1200;i++){
    if(Math.hypot(pos.x-x,pos.z-z)<.4)break
    yaw=Math.atan2(x-pos.x,pos.z-z);step(1/60)
   }
   keys.clear();step(.28)

   if(Math.hypot(pos.x-x,pos.z-z)>1)throw Error('stuck '+x+' '+z)
  }
  function use(x,z,id){
   go(x,z);interact();step(.1)
   if(run.id!==id)throw Error('expected '+id+' got '+JSON.stringify(run))
  }
  use(0,46,'village');use(5,43,'village');use(-4,39,'plains')
  use(6,22,'plains');use(-6,29,'ruins')
  use(0,-10.7,'ruins');step(3.7)
  use(-3,-6,'ruins');use(0,0,'ruins');use(3,6,'forest')
  go(0,16);go(-34,16)
  for(const [i,x,z,a] of [[2,-42,16,-Math.PI/2],[0,-42,9,0],[1,-52,6,-Math.PI/2]]){
   keys.add('KeyC');go(x,z);keys.clear();yaw=a;step(.1);this.combo(i);step(.9)
  }
  go(-50,7.8);step(.5);keys.add('KeyF');step(1.2);keys.clear();step(3)
  ability('KeyE');step(.4);go(-51.6,7.8);go(-51.6,-13);go(-32,-13)
  begin('JumpLand');step(1);ability('KeyE');step(.4);use(-21,-13,'sanctuary')
  go(-16,-13);go(-15,-9.5);go(0,-9.5)
  use(-2,-18,'sanctuary');use(2,-21,'sanctuary');use(0,-24,'arena')
  go(0,-31);use(-7,-39,'arena');use(7,-39,'arena');use(0,-49,'rebirth')
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))
  use(-3,46,'complete')
  return run
 },
 step(seconds){
  for(let i=0;i<Math.round(seconds*60)&&mode==='play';i++)tick(1/60)
 },
 render(){renderer.render(scene,cam)},
 get state(){return {hp:forest.hp,active:forest.active,free:forest.free,restored:forest.restored,shape:forest.shape,progress:forest.progress,mode,
  crossed,arena,falls,stamina,opening,air:!!flight,paw:atPaw(),bodies:+rig.visible + +forest.spirit.root.visible,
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
 freeze(){renderer.setAnimationLoop(null);canvas.requestPointerLock=()=>{}}
}
`
const {chromium}=require('../prototype/node_modules/playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const shell=process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
 const executablePath=process.env.BROWSER_EXE||(require('node:fs').existsSync(shell)?shell:'C:/Program Files/Google/Chrome/Application/chrome.exe')
 const b=await chromium.launch({headless:true,executablePath,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,200))})
 p.setDefaultTimeout(60000)
 const click=id=>console.log(id)||p.locator('[data-id='+id+']').first().click()
 fs.mkdirSync(path.dirname(fixture),{recursive:true})
 fs.writeFileSync(fixture,await build(testCode))
 await p.setViewportSize({width:960,height:540})
 for(const blocked of [false,true]){
 if(blocked)await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}))
 await p.goto(pathToFileURL(fixture).href)
 await click('new');await click('intro');await p.evaluate(()=>{fixture.freeze();document.querySelector('[data-id=enter]').click()})
 if(!blocked){
  await p.evaluate(()=>{fixture.verify();fixture.render()})
  await p.screenshot({path:path.resolve('../tmp/village.jpg')})
 }
 const result=await p.evaluate(()=>fixture.auto())
 assert.equal(result.id,'complete')
 assert(result.remembered)
 assert.deepEqual(errors,[])
 assert(await p.locator('#cover[data-page=credits]').isVisible())
 if(!blocked){
  const log=await p.evaluate(()=>JSON.parse(localStorage.getItem('zafu.playtest.v2')))
  assert.deepEqual(log.filter(e=>e.event==='enter').map(e=>e.id),['village','plains','ruins','forest','altar','sanctuary','arena','rebirth','complete'])
  assert(log.some(e=>e.event==='optional')&&log.some(e=>e.event==='skip'))
  await p.reload()
  assert.equal(await p.locator('[data-id=resume]').count(),0)
  await click('new');assert(await p.locator('[data-page=confirm]').isVisible())
 }
 console.log('Route OK, blocked storage:',blocked)
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
