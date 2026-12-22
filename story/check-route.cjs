const fs=require('node:fs'),path=require('node:path')
const build=require('./build.cjs')
const fixture=path.resolve('../tmp/route-v04.html')
const testCode=`
import {decode,route,order} from './chapters.js'
const check=(ok,msg)=>{if(!ok)throw Error(msg+' at '+run.id+' '+current(run)?.code+' '+pos.toArray()+' '+forest.hp)}
window.fixture={
 async verify(){
  for(const id of order){
   for(const step of route[id].keys()){
    const saved=checkpoint(id,step)
    reset(decode(JSON.stringify(saved)))
    check(JSON.stringify(saved)===JSON.stringify(run),'resume')
    check(forest.restored===saved.flags.includes('CS05')&&forest.free===saved.flags.includes('wolf'),'wolf checkpoint')
    check(!forest.shape&&forest.hp===100&&forest.restored===saved.flags.includes('CS05'),'state')
    check(!advance(run,'bogus'),'bad trigger')
    if(!reading())continue
    const id0=sceneOf(run)
    const pack=await loadPack(id)
    check(pack[id0]?.length,'missing pack')
    const results=[]
    for(const skip of [false,true]){
     reset(saved);playNow();sceneStart();await Promise.resolve()
     film.tick(.1,false)
     pause();const t=film.time;film.tick(3,true);check(film.time===t,'pause')
     playNow();film.tick(skip?.7:40,skip)
     check(run.seen.includes(id0),'scene end')
     if(id0==='CS09')check(memoryReturn&&run.flags.includes('glass')&&run.flags.includes('tower')&&en.events.CS09Note.includes('Lyra'),'truth preserved')
     results.push(JSON.stringify(run))
    }
    check(results[0]===results[1],'skip diverged')
   }
  }
  const bad=checkpoint('guardian');bad.flags=[]
  let rejected=false;try{decode(JSON.stringify(bad))}catch{rejected=true}
  check(rejected,'tampered save')
 },
 async auto(){
  await Promise.all(order.slice(0,-1).map(loadPack))
  const step=n=>this.step(n)
  function cut(){
   step(.1)
   if(!film.active)throw Error('scene missing '+current(run)?.code)
   keys.add('Space');step(.72);keys.clear()
  }
  function go(x,z){
   check(!reading(),'missed scene')
   keys.add('KeyW')
   for(let i=0;i<1100;i++){
    if(Math.hypot(pos.x-x,pos.z-z)<.4)break
    yaw=Math.atan2(x-pos.x,pos.z-z);step(1/60)
   }
   keys.clear();step(.28)
   check(Math.hypot(pos.x-x,pos.z-z)<1,'stuck going '+x+' '+z)
  }
  function use(code){
   const p=current(run)
   check(p.code===code,'expected '+code)
   go(p.x,p.z)
   if(p.key==='F')interact()
   if(p.key==='Q')ability('KeyQ')
   if(p.key==='Dash'){begin('DodgeRoll');step(1)}
   if(p.key==='Hold'){keys.add('KeyE');step(1.3);keys.clear()}
   if(['Lance','J'].includes(p.key)){press();if(p.key==='Lance')step(1.3);release();step(2)}
   step(.1);check(run.flags.includes(code),'action '+code)
  }
  function shift(){ability('KeyE');step(.42)}
  const capture=async name=>{
   if(window.captureVillage){this.render();await window.captureVillage(name)}
  }
  async function detail(name,object,offset){
   if(!window.captureVillage)return
   const model=scene.getObjectByName(object)
   check(model?.visible,'missing '+object)
   const center=model.getWorldPosition(new T.Vector3())
   if(object==='Village bell')center.y-=.51
   const eye=cam.position.clone(),rotation=cam.quaternion.clone()
   cam.position.copy(center).add(new T.Vector3(...offset));cam.lookAt(center)
   const ring=scene.getObjectByName('Objective ring'),visible=ring.visible
   const hud=document.getElementById('hud')
   hud.style.visibility='hidden';ring.visible=false
   await capture(name)
   hud.style.visibility='';ring.visible=visible
   cam.position.copy(eye);cam.quaternion.copy(rotation)
  }
  step(.98);await capture('before');cut();step(.08)
  await capture('ridge')
  // Looking back from the kitchen used to leave detached timbers in midair.
  for(const [x,z,heading,name] of [[0,41,Math.PI,'reverse'],[0,45,0,'threshold'],[-2.6,43,0,'inside-wall'],[2.7,49,Math.PI,'outside-wall'],[0,38,Math.PI,'reverse-far']]){
   this.place(x,z,heading);yaw=heading;step(.1)
   check(Number.isFinite(cam.position.z),'invalid camera')
   if(name==='inside-wall')check(cam.position.z<45.8,'camera through inner wall')
   if(name==='outside-wall')check(cam.position.z>47,'camera through shutter')
   if(name==='threshold')check(cam.position.z>46,'camera blocked in open passage')
   await capture(name)
  }
  this.place(0,53,0);yaw=0;step(.1)
  this.place(0,23.4,0);interact()
  keys.add('KeyW');step(.6);keys.clear()
  check(pos.z>=23.19&&current(run).code==='door','premature exit')
  this.place(0,53,0)
  use('door');await Promise.resolve()
  step(2);await capture('hinges')
  step(4);await capture('neighbor')
  step(4.1)
  check(current(run).code==='key','inspection did not finish')
  this.place(0,24,0);interact()
  check(current(run).code==='key'&&!run.flags.includes('gate'),'used gate without kitchen key')
  reset(decode(JSON.stringify(run)));playNow();step(.1)
  go(-2.5,42);yaw=-.9;step(.1);await capture('kitchen')
  await detail('key','Gate key',[1.1,.21,1.1])
  use('key')
  go(.5,37);yaw=0;step(.15);await capture('alley')
  await detail('knot','Cart binding',[.35,.09,1.37])
  step(1.42);await capture('rush')
  yaw=Math.PI;step(.1);press();release();step(1.5)
  check(current(run).code==='cart'&&world.village.roll===0,'miss cut rope')
  yaw=0;pitch=.02;step(.1)
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyJ'}))
  window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyJ'}))
  step(2)
  check(current(run).code==='gate'&&world.village.roll===1,'cart did not land')
  reset(decode(JSON.stringify(run)));playNow();step(.1)
  check(world.village.roll===1&&run.flags.includes('key'),'trap resume')
  go(0,28);yaw=0;step(.1);await capture('gate')
  await detail('bell','Village bell',[-.8,-.38,1.86])
  await detail('lock','Gate escutcheon',[-.32,.06,1.21])
  use('gate');step(.18)
  check(Math.abs(scene.getObjectByName('Village bell').rotation.z)>.1,'bell did not swing')
  step(.82)
  check(world.village.open===1&&forest.hp===100,'gate handoff')
  use('tracks');cut();go(-34,16)
  for(const [i,x,z,a] of [[2,-42,16,-Math.PI/2],[0,-42,9,0],[1,-52,6,-Math.PI/2]]){
   keys.add('KeyC');go(x,z);keys.clear();yaw=a;step(.1);this.combo(i);step(.9)
  }
  use('pendant');cut()
  this.place(-46,11,Math.PI);keys.add('KeyW');step(.45);keys.clear()
  check(pos.z<12&&run.pendant==='zafu','closed crescent or missing pendant')
  use('doorway');step(1.05)
  check(run.pendant==='zafu','pendant consumed')
  check(scene.getObjectByName('Crescent wings').position.y<-2.9,'wings not retracted')
  use('cage')
  this.place(-50,8,0);interact()
  check(current(run).code==='moon'&&!forest.restored,'out of order ring')
  this.place(-44,14,0)
  for(const code of ['moon','claw']){
   use(code)
   reset(decode(JSON.stringify(run)));playNow();step(.12)
   check(run.flags.includes(code)&&!forest.restored,'ring resume')
  }
  use('eye')
  cut();go(-51.6,7.8);go(-51.6,-13);go(-32,-13)
  begin('JumpLand');step(1);use('gap');shift();use('cell');cut()
  go(-15,-9.5);use('gift');cut()
  go(-8,-9);step(8.2)
  check(current(run).code==='bind'&&pos.x<-10,'escort retry')
  use('bind')
  reset(decode(JSON.stringify(run)));playNow()
  go(-1,-9);yaw=0;pitch=0;step(.1);press();release();step(1.1)
  check(current(run).code==='rope'&&!prison.ready,'early rope')
  step(2.6);check(prison.ready,'cover signal')
  yaw=1;step(.1);press();release();step(1.3)
  check(current(run).code==='rope','missed rope')
  yaw=0;pitch=-.04;step(.2);check(prison.aimed(cam),'binding aim')
  press();release();step(.77);check(breaking>0,'falling span');step(1.52);check(run.flags.includes('rope'),'release')
  cut()
  step(1.5);shift();go(2,-19)
  check(current(run).code==='scent','wrong scent')
  go(-2,-19);check(current(run).code==='glass','true scent')
  go(2,-19);shift();interact();check(current(run).code==='glass','false glass')
  use('glass');step(2);use('tower');cut()
  check(run.flags.includes('CS09')&&run.flags.includes('glass')&&run.flags.includes('tower'),'memory flags')
  interact();step(.2)
  go(0,-22.9)
  ability('KeyQ');check(current(run).code==='captain','early bind')
  for(let i=0;i<5*60&&mode==='play';i++)step(1/60)
  check(forest.hp<100,'unguarded attack')
  forest.hp=1
  step(4)
  check(mode==='pause'&&forest.hp===0,'mirror death')
  reset(decode(JSON.stringify(run)));playNow()
  check(run.flags.includes('CS09')&&forest.hp===100,'memory after death')
  for(let i=0;i<180&&hall.phase!=='wind';i++)step(1/60)
  check(hall.phase==='wind','second windup')
  keys.add('KeyD');yaw=0;begin('DodgeRoll');step(.83);keys.clear()
  for(let i=0;i<180&&hall.phase!=='stuck';i++)step(1/60)
  check(hall.phase==='stuck','missed swing')
  go(0,-23)
  ability('KeyQ');step(.3);check(current(run).code==='hilt','recover bind')
  yaw=1.1;step(.1);press();step(1.35);release();step(1.55)
  check(current(run).code==='hilt','missed hilt')
  reset(decode(JSON.stringify(run)));playNow()
  step(.1)
  check(hall.aimed(cam),'hilt aim')
  press();step(1.37);release();step(2)
  check(ritual>0,'hilt impact')
  step(6.4);check(run.flags.includes('hilt'),'ritual exit');cut()
  // G06. Each storage configuration takes a different arm first.
  const sign=window.Audio?-1:1
  menu.prefs.voice=menu.prefs.volume=menu.prefs.ambience=menu.prefs.music=0
  audio.unlock(0,0)
  const waitFor=(pred,n=18)=>{
   for(let i=0;i<n*60&&!pred();i++)step(1/60)
   check(pred(),'timeout '+guardian.phase+' side '+guardian.side+' cd '+forest.cooldown)
  }
  function shoot(point){
   const dx=point.x-pos.x,dz=pos.z-point.z,d=Math.hypot(dx,dz)
   yaw=Math.atan2(dx,dz)-Math.asin(.49/d)
   pitch=-Math.atan2(point.y-pos.y-1.155,d)
   step(.1);check(guardian.aim(cam)===point,'aim at '+point.toArray())
   press();step(1.37);release();step(1.65)
  }
  function wrist(s){
   const arm=guardian.arms[s]
   go(s*6,-35)
   for(const hp of [80,0]){
    waitFor(()=>guardian.phase==='stuck'&&guardian.side===s&&!forest.cooldown)
    ability('KeyQ');step(.05)
    check(guardian.bound>0,'valid bind '+JSON.stringify([task?.n,forest.shape,forest.cooldown,guardian.phase,guardian.side,guardian.arms[s].z]))
    check(decode(JSON.stringify(run)).wrist===sign,'saved choice')
    shoot(arm.gem.position)
    check(arm.hp===hp,'crystal damage '+arm.hp+' expected '+hp)
   }
  }
  ability('KeyQ');check(current(run).code==='first','early bind')
  wrist(sign)
  check(current(run).code==='wave','wave')
  shift();go(-sign*5.6,-34)
  yaw=0
  waitFor(()=>guardian.waveZ>pos.z-2&&guardian.waveZ<pos.z-1)
  keys.add('KeyW');begin('DodgeRoll');step(.85);keys.clear()
  check(current(run).code==='second','wolf dash')
  shift();wrist(-sign);cut()
  keys.add('KeyE');step(.7);keys.clear();step(.2)
  check(guardian.beat===0&&current(run).code==='answer'&&run.flags.includes('crystal2'),'pulse retry')
  keys.add('KeyE');step(1.85);keys.clear()
  check(current(run).code==='ring','pulse hold')
  yaw=2;step(.1);press();step(1.4);release();step(1.7)
  check(current(run).code==='ring','missed ring')
  shoot(guardian.ring);step(1.6);check(run.id==='escape','ritual ended');cut()
  // G07. Lose the jump, resume the arch, rescue once and finish.
  yaw=Math.PI;keys.add('KeyW');keys.add('KeyC')
  waitFor(()=>dropTime>0);waitFor(()=>!dropTime)
  step(.08)
  check(run.step===2&&Math.abs(pos.z-21)<.1&&Math.abs(prison.ally.position.z-20.2)<.2,'arch retry')
  reset(decode(JSON.stringify(run)));playNow()
  keys.add('KeyW');keys.add('KeyC')
  waitFor(()=>pos.z>=23.6);begin('JumpLand')
  waitFor(()=>pos.z>=32.85);keys.clear();step(.45)
  check(!dropTime&&current(run).code==='rescue','sprint jump')
  interact();step(.3);interact();step(2.4);interact()
  check(run.step===3&&run.flags.filter(f=>f==='rescue').length===1,'rescue once')
  reset(decode(JSON.stringify(run)));playNow();step(.1)
  keys.add('KeyW');waitFor(()=>atRidge);keys.clear()
  go(0,51);interact();interact()
  check(run.completed&&sceneOf(run)==='CS13'&&run.flags.filter(f=>f==='ridge').length===1,'completion before closing')
  cut();cut()
  check(decode(JSON.stringify(run)).id==='complete'&&!advance(run,'ridge'),'completion reload')
  return run
 },
 step(seconds){
  for(let i=0;i<Math.round(seconds*60)&&mode==='play';i++)tick(1/60)
 },
 render(){drawScene()},
 get state(){return {hp:forest.hp,active:forest.active,free:forest.free,restored:forest.restored,shape:forest.shape,progress:forest.progress,mode,
  crossed,falls,stamina,opening,air:!!flight,paw:atPaw(),bodies:+rig.visible + +forest.spirit.root.visible,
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
 const b=await chromium.launch(process.env.ZAFU_GPU==='1'?{headless:true,channel:'chrome',args:['--enable-gpu','--use-angle=d3d11']}:{headless:true,executablePath,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const context=await b.newContext({viewport:{width:1280,height:720},offline:true})
 const p=await context.newPage()
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,200))})
 p.setDefaultTimeout(60000)
 const click=id=>console.log(id)||p.locator('[data-id='+id+']').first().click()
 fs.mkdirSync(path.dirname(fixture),{recursive:true})
 const root=pathToFileURL(path.resolve('release')+path.sep).href
 fs.writeFileSync(fixture,(await build(testCode)).replace('<head>','<head><base href="'+root+'">'))
 await p.setViewportSize({width:800,height:450})
 for(const blocked of [false,true]){
  if(!blocked)await p.exposeFunction('captureVillage',name=>p.screenshot({path:path.resolve('../tmp/village-'+name+'.jpg'),quality:86}))
  if(blocked)await p.addInitScript(()=>{
   Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})
   window.AudioContext=undefined;window.Audio=undefined
  })
  await p.goto(pathToFileURL(fixture).href)
  await click('new')
  await p.waitForSelector('[data-id=intro]:enabled')
  await p.evaluate(()=>{fixture.freeze();document.querySelector('[data-id=intro]').click()})
  const result=await p.evaluate(()=>fixture.auto())
  assert.equal(result.id,'complete');assert.equal(result.seen.length,14)
  assert(await p.locator('#cover[data-page=credits]').isVisible())
  console.log('Route completed, storage blocked:',blocked)
  await p.keyboard.press('Escape');await p.waitForSelector('#cover[data-page=home]',{timeout:4500});assert.equal(await p.locator('[data-id=resume]').count(),0)
  if(!blocked){
   const stored=await p.evaluate(()=>localStorage.getItem('zafu.story.v3'))
   assert.equal(JSON.parse(stored).id,'complete')
   const reload=await p.context().newPage()
   await reload.goto(pathToFileURL(fixture).href)
   await reload.waitForSelector('[data-id=new]')
   assert.equal(await reload.locator('[data-id=resume]').count(),0)
   assert.equal(await reload.evaluate(()=>localStorage.getItem('zafu.story.v3')),stored)
   await reload.locator('[data-id=new]').click()
   await reload.waitForSelector('[data-id=load]')
   await reload.locator('[data-id=back]').click()
   assert.equal(await reload.evaluate(()=>localStorage.getItem('zafu.story.v3')),stored)
   await reload.close()
  }
  if(!blocked){await p.evaluate(()=>fixture.verify());console.log('All checkpoints + 14 skip comparisons OK')}
  assert.deepEqual(errors,[])
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.replace(/data:text\/javascript;base64,[A-Za-z0-9+/=]+/g,'fixture'));process.exitCode=1})
