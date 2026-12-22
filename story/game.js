import {makeEscape} from './escape.js'
import {makeGuardian} from './guardian.js'
import {mirrorHall} from './mirror.js'
import {makePrison} from './prison.js'
import {sanctuary,order as glyphs} from './ruins.js'
import {forestStory} from './forest-story.js'
import {inflateSync} from 'three/addons/libs/fflate.module.js'
import {bytesOf} from './bytes.js'
import {lens} from './village-lens.js'
import {current,sceneOf,checkpoint,advance,journal} from './chapters.js'
import en from './en.json'
import {cinema,loadPack} from './cinema.js'
import {landmarks} from './landmarks.js'
import {makeAudio} from './sound.js'
const audio=makeAudio()
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {makeWorld} from './world.js'
import {onRoute} from './bridge.js'
let breaking=0,crossed=false,opening=0,falls=0,flight=null
const atPaw=()=>forest.restored&&!crossed&&Math.hypot(pos.x+32,pos.z+13)<=(falls>=2?2:1.22)
import {magic} from './magic.js'
const $=s=>document.querySelector(s), V=T.Vector3, {clamp,damp}=T.MathUtils
const canvas=$('#game'),cover=$('#cover'),hud=$('#hud')
const scene=new T.Scene(),cam=new T.PerspectiveCamera(51,1,.05,185)
const clock=new T.Clock(),keys=new Set(),actions={},events={}
import {makeForest,altar} from './forest.js'
let memoryReturn=false,ritual=0
let guardian,hall,prison,ruins,woodsStory,forest,watchWolf=null
let present,renderer,world,fx,rig,mixer,shadow,hands,active='',task=null,mode='start',yaw=0,pitch=.125,zoom=4.2
let time=0,stamina=100,mana=100,rest=0,speed=0,moving=new V(),drag=false,lock=null,target=null,down=null

let limitAutoPixels=false,lateFrames=0
let quality=0,low=false,reduced=false,sound=true,elapsed=0,frames=0,slow=0,noticeTime=0
const pos=new V(0,6,53),forward=()=>new V(Math.sin(yaw),0,-Math.cos(yaw)),right=()=>new V(Math.cos(yaw),0,Math.sin(yaw))
const tap=()=>keys.has('KeyC'),alt=()=>keys.has('AltLeft')||keys.has('AltRight')||keys.has('KeyX')
function message(text,duration=1.7){$('#notice').textContent=text;noticeTime=duration;$('#notice').style.opacity=1}
function cue(name,level,pan){if(sound)audio.play(name,level,pan)}
// Authored ground speeds determine distance per stride. Keep cadence in sync with travel.
const clipSpeed={Walk:1.07,Run:3.2,Sprint:5.25}
const paceByClip={Walk:1.18,Run:3.50,Sprint:5.60}
const lastTake={}
function sample(key,count){
 // Choose a different recording on consecutive contacts.
 const prev=lastTake[key]
 const take=prev===undefined?Math.floor(Math.random()*count):(prev+1+Math.floor(Math.random()*(count-1)))%count
 lastTake[key]=take
 return take+1
}
let transition=null
let jumpCamera=0
function mix(dt){
 if(transition){
  const tr=transition
  tr.time+=dt
  const u=T.MathUtils.smoothstep(tr.time,0,tr.duration)
  for(const [action,weight] of tr.from){
   action.setEffectiveWeight(weight*(1-u)+(action===tr.to?u:0))
   if(u===1&&action!==tr.to)action.stop()
  }
  if(u===1)transition=null
 }
 mixer.update(dt)
}
function resize(){
 if(!renderer)return
 const w=innerWidth,h=innerHeight
 cam.aspect=w/h;cam.updateProjectionMatrix()
 // Keep the HUD at display resolution. High remains a manual override.
 const budget=reduced?518400:(low||(!quality&&limitAutoPixels))?921600:2073600
 renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(budget/(w*h))))
 renderer.setSize(w,h,false);world?.quality(low)
}
function change(n,fade=.15,start=0){
 if(active===n)return
 const next=actions[n]
 const from=Object.values(actions).filter(a=>a.isScheduled()||a===next).map(a=>[a,a.isScheduled()?a.getEffectiveWeight():0])
 next.reset().setEffectiveTimeScale(1);next.time=start;next.play()
 transition=null
 if(active&&fade>0){
  transition={from,to:next,duration:fade,time:0}
  next.setEffectiveWeight(from.find(([a])=>a===next)[1])
 }else{
  for(const [a] of from)if(a!==next)a.stop()
  next.setEffectiveWeight(1)
 }
 active=n
}
function locomotion(){
 // Select the intended gait directly so a short acceleration doesn't cycle through three clips.
 const n=!getDir().lengthSq()?'Idle':alt()?'Walk':tap()&&stamina>0?'Sprint':'Run'
 const rate=clipSpeed[n]
 if(n!==active){
  const landing=active==='JumpLand'
  const phase=rate&&paceByClip[active]?actions[active].time/actions[active].getClip().duration:0
  const duration=actions[n].getClip().duration
  change(n,landing?.105:rate&&clipSpeed[active]?.165:.14,phase*duration)
 }
 if(rate){
  const cycle=actions[n].getClip().duration
  let distance=rate*cycle
  // Both feet stay in phase when the gait changes mid-stride.
  if(transition){
   const u=T.MathUtils.smoothstep(transition.time,0,transition.duration)
   for(const [a,weight] of transition.from){
    const clip=a.getClip()
    if(clipSpeed[clip.name])distance+=(clipSpeed[clip.name]*clip.duration-rate*cycle)*weight*(1-u)
   }
  }
  const cadence=clamp(speed/distance,.62/cycle,1.24/cycle)
  actions[n].timeScale=cadence*cycle
  if(transition)for(const [a] of transition.from){
   if(clipSpeed[a.getClip().name])a.timeScale=cadence*a.getClip().duration
  }
 }
}
function begin(n){
 if(pulling||dropTime)return
 if(task||flight||forest.shift||forest.progress||mode!=='play')return
 if(n==='JumpLand'&&forest.shape&&atPaw()){
  noticeTime=0
  flight={from:pos.clone(),elapsed:0,jump:true}
  rig.rotation.y=Math.PI/2
  cue('leap');fx.scatter(pos,0xffda77,26,2)
  return
 }
 if(ritual||memoryReturn||guardian?.phase==='release')return
 if(n==='DodgeRoll'&&stamina<20){message(en.stamina);return}
 if(n==='SolarLance'&&mana<20){message(en.mana);return}
 task={n,k:0,queue:1,shot:0,released:false,dir:getDir()}
 if(task.dir.lengthSq()===0)task.dir.set(Math.sin(rig.rotation.y),0,Math.cos(rig.rotation.y))

 if(n==='DodgeRoll'){stamina-=20;rest=.5;cue('roll')}
 if(n==='JumpLand'){
  task.k=speed>1.3?.045:0
  task.launchSpeed=speed
  const take=sample('jump',3)
  task.suffix=take===1?'':String(take)
  change(n,.083,task.k)
  return
 }
 change(n,n==='DodgeRoll'?.064:.1)
}
function finish(){
 if(task?.n==='SolarLance')audio.cancel()
 task=null;fx.charge(null,0,time);$('#cast').hidden=true;locomotion()
}
function getDir(){
 const dx=+keys.has('KeyD')-keys.has('KeyA'),dz=+keys.has('KeyW')-keys.has('KeyS')
 return forward().multiplyScalar(dz).addScaledVector(right(),dx).normalize()
}
function face(v,dt,factor=19){
 if(!v.lengthSq())return
 const theta=Math.atan2(v.x,v.z),delta=theta-rig.rotation.y
 rig.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*factor))
}
function crossingStep(dt){
 const f=flight
 f.elapsed+=dt
 const t=Math.min(1,f.elapsed/(f.jump?.94:.64))
 speed=0;moving.set(0,0,0)
 pos.copy(f.from)
 if(f.jump){
  pos.lerp(new V(-24,7,-13),t)
  pos.y+=8*t*(1-t)
 }else pos.y-=7*t*t
 shadow.visible=false
 jumpCamera=0
 if(t===1){
  if(f.jump){
   crossed=true;cue('land');audio.chime()
   fx.scatter(pos,0xfff2a2,42,2)
   reach('leap');message(en.human,3)
  }else{
   falls++;metrics.failed()
   pos.set(crossed?-23:-33,7,-13)
   yaw=Math.PI/2;pitch=.32;keys.clear()
   message(crossed?en.safe:forest.shape?en.jump:en.spirit,3)
  }
  lastFlower.copy(pos);flight=null;shadow.visible=true
  shadow.position.copy(pos);shadow.position.y+=.05
 }
 rig.position.copy(pos)
}
let escapeSet,pulling=0,dropTime=0,atRidge=false
function escapeDeck(){return run.id==='escape'&&!atRidge}
function escapeMove(dt){
 const fade=dawnFade
 fade.style.opacity=atRidge?Math.max(0,Number(fade.style.opacity)-dt*2.2):T.MathUtils.smoothstep(pos.z,38,39.85)
 if(dropTime){
  escapeSet.travel(pos,time,0,false,0)
  dropTime+=dt
  rig.position.y=pos.y-10*dropTime*dropTime
  shadow.visible=false
  if(dropTime>.7){
   dropTime=0;metrics.failed();keys.clear();speed=0;moving.set(0,0,0)
   pos.set(0,world.ground(0,21),21);rig.position.copy(pos)
   shadow.visible=true;yaw=Math.PI;pitch=.19
   message(en.escapeRetry,2)
  }
  return
 }
 if(pulling){
  pulling+=dt;mix(dt)
  escapeSet.travel(pos,time,0,false,pulling)
  escapeSet.pullView(pulling,cam,rig)
  if(pulling>2.45){
   pulling=0;hud.classList.remove('inspection');shadow.visible=true
   pos.set(.45,world.ground(0,33),33);rig.position.copy(pos)
   reach('rescue');keys.clear();yaw=Math.PI;pitch=.19
  }
  return
 }
 move(dt)
 if(!atRidge){
  if(pos.z>=21&&current(run)?.code==='arch')reach('arch')
  const airborne=task?.n==='JumpLand'&&task.k>=events.JumpLand[0].time&&task.k<events.JumpLand[2].time
  if(pos.z>25&&pos.z<27.2&&!airborne){
   dropTime=.001;keys.clear();if(task)finish()
   audio.play('land',.7);return
  }
  escapeSet.travel(pos,time,Math.min(1,speed/4),run.flags.includes('rescue'),0)
  if(pos.z>=40&&run.flags.includes('rescue')){
   atRidge=true;fade.style.opacity=1;keys.clear();speed=0;moving.set(0,0,0)
   pos.set(0,world.ground(0,54.5),54.5);rig.position.copy(pos);rig.rotation.y=Math.PI
   yaw=0;pitch=.17;message(en.events.ridge,2)
  }
 }else escapeSet.companion(-1.15,51.1,time,0,0,0,Math.PI)
 camera(dt)
}
function move(dt){
 if(flight){crossingStep(dt);return}
 const oldX=pos.x,oldZ=pos.z
 const dir=getDir(),roll=task?.n==='DodgeRoll',jump=task?.n==='JumpLand'
 const sprint=!forest.shape&&dir.lengthSq()>0&&tap()&&!alt()&&!task&&stamina>0
 const pace=forest.shape?7:alt()?paceByClip.Walk:sprint?paceByClip.Sprint:paceByClip.Run
 const air=jump&&task.k>=events.JumpLand[0].time&&task.k<events.JumpLand[2].time
 let desire=dir.lengthSq()?pace:0
 if(task&&!jump)desire=0
 if(jump&&dir.lengthSq())desire=Math.max(task.launchSpeed,pace)
 speed=damp(speed,desire,air?3.3:18,dt)
 if(dir.lengthSq()){
  if(air)moving.lerp(dir,1-Math.exp(-7*dt))
  else moving.copy(dir)
 }
 if(roll){
  const t=task.k/.8
  face(task.dir,dt,36);pos.addScaledVector(task.dir,dt*(forest.shape?9.82:7.15)*Math.sin(Math.PI*t))
 }else{
  const look=task&&!jump?(target?fx.spot(target).sub(pos).setY(0):forward()):dir
  face(look,dt,air?10:task?29:18);pos.addScaledVector(moving,speed*dt)
 }
 for(const ob of [...world.obstacles,{x:-50,z:6,r:1.15},...fx.targets.map(t=>({x:t.group.position.x,z:t.group.position.z,r:.99}))]){
  const x=pos.x-ob.x,z=pos.z-ob.z,d=Math.hypot(x,z)
  const radius=ob.r+(forest.shape?.12:0)
  if(d<radius&&d>.0001){pos.x=ob.x+x/d*radius;pos.z=ob.z+z/d*radius}
 }
 if(run.id==='escape'){
  if(atRidge){
   pos.x=clamp(pos.x,-2.9,2.9);pos.z=clamp(pos.z,50,56)
  }else{
   pos.x=clamp(pos.x,-2.1,2.1)
   pos.z=clamp(pos.z,run.flags.includes('rescue')?30:run.flags.includes('arch')?20:15,run.flags.includes('rescue')?40.5:33.38)
  }
 }else if(forest.restored){
  if(!onRoute(pos.x,oldZ,crossed,opening===1))pos.x=oldX
  if(!onRoute(pos.x,pos.z,crossed,opening===1))pos.z=oldZ
  if(pos.x>-31&&pos.x<-25){
   if(task)finish()
   down=null;forest.shift=0
   flight={from:pos.clone(),elapsed:0,jump:false}
   crossingStep(dt);return
  }
  prison.limit(pos,oldX,oldZ,run,forest.shape)
  if(run.id==='mirror'){pos.z=clamp(pos.z,-24.12,-14.8);pos.x=clamp(pos.x,-2.6,2.6)}
  if(run.id==='guardian'){pos.z=clamp(pos.z,-38,-27);pos.x=clamp(pos.x,-10,10)}
 }else{
  forest.limit(pos,run.flags.includes('tracks')&&run.id!=='escape',oldX)
  woodsStory.limit(pos,oldX,oldZ)
  ruins.limit(pos,oldX,oldZ)
  if(pos.z>20&&['village','forest'].includes(run.id))world.village.limit(pos,oldX,oldZ,run.id==='village')

 }
 if(pos.x<=-34&&current(run)?.code==='wolf'&&!forest.active&&!forest.free)forest.begin()
 pos.y=world.ground(pos.x,pos.z)
 if(run.id!=='prison'&&run.id!=='mirror'&&run.id!=='guardian'&&run.id!=='escape'&&pos.z<22&&!air&&lastFlower.distanceTo(pos)>.95){
  const p=pos.clone().addScaledVector(moving,-.56)
  p.x+=Math.sin(time*8)*.18
  p.y=world.ground(p.x,p.z)+.025
  fx.flower(p);lastFlower.copy(pos)
 }
 if(sprint){stamina=Math.max(0,stamina-8*dt);rest=.5}
 else if((rest-=dt)<=0&&!air)stamina=Math.min(100,stamina+15*dt)
 if(task?.n!=='SolarLance')mana=Math.min(100,mana+10*dt)
 rig.position.copy(pos);shadow.position.set(pos.x,pos.y+.052,pos.z)
 shadow.rotation.x=-Math.PI/2+Math.atan(world.ground(pos.x,pos.z+1)-pos.y)
 const arc=jump?clamp((task.k-events.JumpLand[0].time)/(events.JumpLand[2].time-events.JumpLand[0].time),0,1):0
 const lift=4*arc*(1-arc)
 jumpCamera=damp(jumpCamera,.32*lift,11,dt)
 shadow.scale.setScalar(1-.53*lift);shadow.material.opacity=.68-.36*lift
 if(!task)locomotion()
}
function fire(solar,idx=0){
 rig.updateMatrixWorld(true)
 const left=hands[0].getWorldPosition(new V()),rightHand=hands[1].getWorldPosition(new V())
 const start=solar||idx===3?left.lerp(rightHand,.5):idx===1?left:rightHand
 const dst=target?fx.spot(target):new V(0,0,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(35).add(cam.position)
 const marked=current(run)
 const boss=run.id==='guardian'?guardian.shot(cam,solar,marked?.code):null
 const hilt=solar&&marked?.code==='hilt'&&nearby(marked)&&hall.aimed(cam)
 if(marked?.code==='hilt'&&!hilt)message(en.events.aimHilt)
 const cut=marked?.code==='rope'&&prison.ready&&pos.x>=-2.38&&prison.aimed(cam)
 if(marked?.code==='rope'&&!cut)message(prison.ready?en.events.missRope:en.events.waitRope)
 const rope=marked?.code==='cart'&&nearby(marked)&&world.village.aim(cam)
 fx.launch(start,boss?.point|| (hilt?hall.hilt:cut?prison.knot:rope?world.village.knot:dst),solar,solar?120:[15,15,25,45][idx],target,boss?.impact||(hilt?breakHilt:cut?cutBridge:rope?cutRope:null))
 if(!boss&&marked?.code!=='hilt'&&marked?.code!=='rope'&&marked?.code!=='cart'&&nearby(marked)&&(marked.key==='J'||solar&&marked.key==='Lance')){
  fx.scatter(new V(marked.x,world.ground(marked.x,marked.z)+1,marked.z),0xffe595,45,3)
  reach(marked.code)
 }
 if(solar)audio.cancel()
 cue(solar?'lance':'bloom'+(idx+1))
 if(solar)mana=Math.max(0,mana-20)
}
function breakHilt(segment){
 if(ritual||current(run)?.code!=='hilt'||segment.closestPointToPoint(hall.hilt,true,new V()).distanceTo(hall.hilt)>.61)return false
 fx.scatter(hall.hilt,0xe27dff,82,5);audio.chime()
 ritual=.001;hud.classList.add('inspection');film.ritualVoice();message(en.events.ritual,7.6);keys.clear();down=null;speed=0;return true
}
function cutBridge(segment){
 if(breaking||current(run)?.code!=='rope'||!prison.ready||pos.x< -2.38||segment.closestPointToPoint(prison.knot,true,new V()).distanceTo(prison.knot)>.46)return false
 fx.scatter(prison.knot,0xffcd42,45,3);breaking=.001;keys.clear();down=null;speed=0;audio.play('land',.9);return true
}
function cutRope(segment){
 const {knot}=world.village
 if(current(run)?.code!=='cart'||segment.closestPointToPoint(knot,true,new V()).distanceTo(knot)>.29)return false
 fx.scatter(knot,0xffcf66,38,2);cue('land');reach('cart');message(en.cartDown,2)
 return true
}
function actionStep(dt){
 if(!task){mix(dt);return}
 const a=task,action=actions[a.n],solar=a.n==='SolarLance',bloom=a.n==='SpiritBloom'
 a.k+=dt
 if(solar&&!a.released&&a.k>=1.2){
  a.k=1.2;action.time=1.2;action.paused=true
 }else action.paused=false
 mix(dt)
 if(solar){
  const ratio=Math.min(1,a.k/1.2)
  $('#cast').hidden=a.shot>0
  $('#cast i').style.transform='scaleX('+ratio+')'
  $('#cast span').textContent=ratio>=1?en.release:en.lance+' · '+Math.floor(ratio*100)+'%'
  const focus=hands[0].getWorldPosition(new V()).lerp(hands[1].getWorldPosition(new V()),.5)
  fx.charge(focus,a.shot?0:ratio,time,pos)
  if(!a.shot&&a.k>=events.SolarLance[2].time){fire(true);a.shot++}
 }else if(bloom){
  const schedule=events.SpiritBloom
  if(a.shot<a.queue&&a.k>=schedule[a.shot].time){
   fire(false,a.shot);a.shot++
   $('#cast').hidden=false;$('#cast span').textContent=en.bloom+' · '+a.shot+' / 4'
   $('#cast i').style.transform='scaleX('+(a.shot/4)+')'
  }
  if(a.shot===a.queue&&a.shot<4&&a.k>=schedule[a.shot].time-.12){finish();return}
 }else if(a.n==='JumpLand'){
  // The push starts while the toes are loaded, two frames before lift-off.
  if(!a.pushed&&a.k>=events.JumpLand[0].time-2/30){
   a.pushed=true;cue('leap'+a.suffix)
  }
  if(!a.shot&&a.k>=events.JumpLand[2].time){
   a.shot=1;fx.scatter(pos,0xffdf95,13,1);cue('land'+a.suffix)
  }
 }
 if(a.n==='JumpLand'&&a.k>=events.JumpLand[2].time+.046&&getDir().lengthSq()){finish();return}
 if(a.k>=action.getClip().duration-.018)finish()
}
function meetingView(){
 const a=forest.wolf.root.rotation.y
 const focus=forest.wp.clone().add(new V(.26*Math.sin(a),.66,.26*Math.cos(a)))
 const roots=fx.targets.map(t=>t.group.position)
 for(const angle of [1.23,-1.23,.74,-.74,1.8,-1.8,0]){
  const eye=focus.clone().add(new V(3.45*Math.sin(a+angle),.68,3.45*Math.cos(a+angle)))
  const view=new T.Line3(eye,focus)
  const clear=[...roots,pos,altar].every(pt=>{
   const closest=view.closestPointToPoint(pt,true,new V())
   return Math.hypot(closest.x-pt.x,closest.z-pt.z)>(pt===pos?.6:1.65)
  })
  if(clear&&forest.canSee(eye,focus))return {eye,focus}
 }
 return {eye:focus.clone().add(new V(2*Math.sin(a),3,2*Math.cos(a))),focus}
}
function camera(dt){
 if(!forest.sniff||getDir().lengthSq()||down!==null)watchWolf=null
 hud.classList.toggle('meeting',!!watchWolf)
 if(watchWolf){
  cam.position.copy(watchWolf.eye);cam.lookAt(watchWolf.focus)
  return
 }
 if(lock&&!available(lock))lock=null
 if(lock?.hp>0){
  const d=fx.spot(lock).sub(pos)
  const delta=Math.atan2(d.x,-d.z)-yaw
  yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*12))
 }else lock=null
 const f=forward(),ridge=T.MathUtils.smoothstep(pos.z,48,53)*Math.max(0,-f.z)
 const aim=pos.clone().addScaledVector(right(),.49-.47*ridge).setY(pos.y+1.155+jumpCamera+.47*ridge)
 const offset=f.clone().multiplyScalar(-Math.cos(pitch)).setY(Math.sin(pitch))
 let distance=zoom+(forest.shape?.85:0)
 for(const o of world.obstacles){
  const diff=new V(o.x,aim.y,o.z).sub(aim)
  const u=diff.dot(offset)
  if(u>0&&u<distance+.6&&diff.addScaledVector(offset,-u).setY(0).length()<o.r)distance=Math.max(.85,u-o.r)
 }
 if(Math.abs(aim.x)<14&&offset.z<0&&aim.z>-13.45&&(!crossed||Math.abs(aim.x)>2.6))
  distance=Math.min(distance,(-13.45-aim.z)/offset.z)
 if(run.id==='prison'&&current(run)?.code==='cell'&&pos.x>-18&&pos.z<-10.7){
  cam.position.set(pos.x-.96,9.97,pos.z+2.73)
  cam.lookAt(-16.1,8.84,-12.82);return
 }
 if(escapeDeck()){cam.position.copy(aim).addScaledVector(offset,distance);cam.lookAt(aim);return}
 if(woodsStory)distance=woodsStory.cameraLimit(aim,offset,distance)
 distance=world.village.cameraLimit(pos,aim,offset,distance)
 cam.position.copy(aim).addScaledVector(offset,distance);cam.position.y=Math.max(world.ground(cam.position.x,cam.position.z)+.32,cam.position.y)
 if(run.id==='guardian'&&pitch<-.22){
  // Preserve the crosshair ray even when the camera hits the floor.
  cam.lookAt(aim.lerp(cam.position.clone().addScaledVector(offset,-distance),T.MathUtils.smoothstep(-pitch,.22,.34)))
 }else cam.lookAt(aim)
 if(forest.restored&&!crossed&&pos.x>-39&&pos.z<-10){
  const blend=T.MathUtils.smoothstep(pos.x,-39,-34)*(flight?.jump?1-T.MathUtils.smoothstep(pos.x,-28,-24):1)
  const center=pos.clone().setY(7.65).lerp(new V(-28,7.65,-13),.8)
  cam.position.lerp(center.clone().add(new V(-3,5,10)),blend)
  cam.lookAt(aim.lerp(center,blend))
 }
}
function available(t){
 if(!forest.active||!t.hp)return false
 const center=fx.spot(t)
 return center.distanceTo(pos)<=14&&forest.canSee(cam.position,center)&&forest.canSee(pos.clone().setY(pos.y+1.1),center)
}
function cycle(){
 const choices=fx.targets.filter(available)
 if(!choices.length){message(en.closer);return}
 lock=choices[(choices.indexOf(lock)+1)%choices.length]
 target=lock
}
function aimAt(){
 cam.updateMatrixWorld()
 let best=.47;target=lock?.hp>0?lock:null
 for(const t of fx.targets){
  if(!t.hp||!forest.active){t.el.hidden=true;continue}
  const center=fx.spot(t),vec=center.clone().sub(pos),d=vec.length()
  const ndc=center.clone().project(cam),label=center.clone().add(new V(0,1.27,0)).project(cam)
  const visible=ndc.z<1&&ndc.z>-1&&Math.abs(ndc.x)<1.05&&Math.abs(ndc.y)<1.25
  t.el.hidden=!visible
  if(visible)t.el.style.transform='translate('+((label.x+1)*innerWidth/2-31)+'px,'+((1-label.y)*innerHeight/2)+'px)'
  if(lock||!visible||!available(t))continue
  const cost=Math.hypot(ndc.x*cam.aspect,ndc.y*.52)
  if((cost<best||d<2.5)&&vec.dot(forward())>-.35){best=cost;target=t}
 }
 for(const t of fx.targets)t.el.classList.toggle('active',target===t)
 $('#aim').style.borderColor=target||run.id==='guardian'&&guardian.aim(cam)||current(run)?.code==='hilt'&&hall.aimed(cam)||current(run)?.code==='rope'&&prison.ready&&prison.aimed(cam)||current(run)?.code==='cart'&&nearby(current(run))&&world.village.aim(cam)?'#ffdf89':'#fff9'
}
const lastFlower=new V()
const metrics=journal()
let run=checkpoint(),marks,film,hold=0
const reading=()=>!!sceneOf(run)
const distance=p=>Math.hypot(pos.x-p.x,pos.z-p.z)
const nearby=p=>p&&distance(p)<=((p.code==='glass'||p.code==='tower')?1.52:['J','Lance'].includes(p.key)?5:2.5)
const dawnFade=document.createElement('div')
dawnFade.id='dawnFade';hud.append(dawnFade)
const hint=document.createElement('div')
hint.id='trailHint';hud.append(hint)
function saveProgress(){
 if(!menu.save(run))message(en.blocked,4)
}
function sceneStart(){
 const id=sceneOf(run)
 if(!id||film.active||task||flight)return
 keys.clear();down=null;speed=0;hold=0;hud.hidden=true
 metrics.log('scene',id)
 film.start(id)
}
function reach(code){
 const prev=run.id
 if(!advance(run,code))return
 metrics.progress()
 if(run.id!==prev)metrics.enter(run.id)
 saveProgress()
 if(code==='doorway')loadPack('ruins').catch(()=>{})
 if(code==='cage'){
  ruins.read();message(en.events.cageNote,3.1);film.labVoice()
 }
 if(code==='captain')loadPack('guardian').catch(()=>{})
 if(code==='hilt'){loadPack('guardian').catch(()=>{});hud.classList.add('guardian');guardian.reset(run);pos.set(0,world.ground(0,-27),-27);rig.position.copy(pos);yaw=0;pitch=-.195;camera(0);hall.update(run)}
 if(code==='CS08'){
  pos.set(0,8,-15.7);rig.position.copy(pos);shadow.visible=rig.visible=true;rig.rotation.y=Math.PI;yaw=0;pitch=.14
 }
 if(code==='scent')message(en.events.pendantGlass,2)
 if(code==='glass'){hall.glance();message(en.events.glassNote,3)}
 if(code==='CS09'){memoryReturn=true;yaw=0;pitch=.12;rig.rotation.y=Math.PI;pos.set(0,world.ground(0,-19.3),-19.3);rig.position.copy(pos)}
 if(code==='CS05'){
  loadPack('prison').catch(()=>{})
  ruins.end();forest.restore();forest.shape=true
  pos.set(-50,5,8);rig.rotation.y=Math.PI;speed=0
  rig.position.copy(pos);shadow.visible=true;shadow.position.copy(pos);shadow.position.y+=.05
  yaw=0;pitch=.19;message(en.events.CS05Note,4)
 }
 if(code==='gate'){audio.villageCall();message(en.events.gateNote,4)}
 if(code==='leap'){audio.reply();loadPack('prison').catch(()=>{})}
 if(code==='CS06'||code==='CS07'){
  if(code==='CS06')pos.set(-14.92,world.ground(-14.92,-9.28),-9.28)
  rig.position.copy(pos);rig.visible=shadow.visible=true
  yaw=code==='CS06'?1.63:Math.PI/2;pitch=.18
  if(code==='CS07')message(en.events.CS07Note,3)
 }
 if(code==='bind'){loadPack('mirror').catch(()=>{});yaw=Math.PI/2;pitch=.17}
 if(code==='rope'){yaw=0;pitch=.12;opening=1;marks(null,time,run.ally,pos,true);world.gate.update(5,time,true,1)}
 if(code==='CS02'){rig.visible=true;audio.breath();message(en.events.doorNote,3)}
 if(code==='CS03'||code==='CS04'){
  rig.visible=shadow.visible=true;rig.position.copy(pos)
  shadow.position.set(pos.x,pos.y+.05,pos.z)
  woodsStory.update(time,0,run,pos)
  if(code==='CS03'){yaw=-Math.PI/2;message(en.events.tracksNote,3)}
  else{yaw=Math.atan2(-46-pos.x,pos.z-11);message(en.events.CS04Note,3)}
 }
 if(code==='key')message(en.events.keyNote,2.4)
 if(code==='CS11')loadPack('escape').catch(()=>{})
 if(code==='CS10'||code==='CS11'){
  if(code==='CS11')guardian.reset(run)
  yaw=0;pitch=-.195;rig.rotation.y=Math.PI;rig.visible=shadow.visible=true;keys.clear()
 }
 if(code==='crystal1'){yaw=0;pitch=.085}
 if(code==='wave'){yaw=0;pitch=-.19}
 if(code==='answer'){yaw=Math.atan2(-pos.x-.49,pos.z+46);pitch=-.32}
 if(code==='ring')reset(run)
 if(code==='CS12'){yaw=Math.PI;pitch=.19;rig.visible=shadow.visible=true;rig.rotation.y=0}
 if(code==='ridge'){speed=0;change('Idle',.15)}
 if(run.id==='complete'){
  metrics.log('credits');pause();menu.ending();return
 }
 if(reading())sceneStart()
 else{
  hud.hidden=false
 if(code==='CS01'){rig.visible=shadow.visible=true;world.village.memory(time,false);message(en.findLyra,3)}
  if(code==='CS09')message(en.events.CS09Note,4)
  if(code==='CS11')message(en.held,3)
 }
}
function objective(){
 const p=current(run)
 if(!p?.key)return
 if(run.id==='escape'){
  const help=p.code==='arch'?en.escapeRun:p.code==='rescue'&&pos.z<27.2?en.escapeJump:p.code==='ridge'&&!atRidge?en.escapeExit:en.events[p.code]
  $('#goal').textContent=help;$('#region div').textContent=en.events.escape
  const prompt=$('#interact')
  prompt.hidden=pulling||dropTime||task||p.code==='arch'||!nearby(p)||p.code==='ridge'&&!atRidge
  prompt.textContent='F · '+en.events[p.code];hint.hidden=true
  marks(null,time,run.ally,pos,true);return
 }
 if(run.id==='guardian'){
  const [goal,line]=guardian.guide(forest,pos)
  $('#interact').hidden=true
  if($('#goal').textContent!==goal)$('#goal').textContent=goal
  $('#region div').textContent=en.events.guardian
  hint.hidden=false;hint.textContent=line
  marks(null,time,run.ally,pos,true)
  return
 }
 const fighting=forest.active
 const count=fx.targets.filter(t=>!t.hp).length
 const wolf=p.code==='leap'||['Wolf','Dash','Space'].includes(p.key)
 let key=en.actions[p.key]||p.key
 if(forest.shape!==wolf&&!fighting)key=en.actions.Wolf
 let label=en.events[p.code]
 let guide=p.code==='scent'?{x:-2,z:-19}:p
 if(p.code==='captain'&&hall.phase!=='stuck'){
  label=hall.phase==='wind'?en.events.evade:pos.z> -20.7?en.events.bait:en.events.waitBlade
 }
 if(memoryReturn){label=en.events.returnHall;key='F'}
 if(p.code==='hilt')label=en.events.aimHilt
 if(p.code==='glass')label=en.events.pendantGlass
 if(p.code==='rope'){
  if(!prison.ready)label=en.events.waitRope
  else if(pos.x>=-2.38)guide=prison.knot
 }
 if(fighting){
  label=en.knots+' · '+count+' / 3'
  guide=fx.targets.find(t=>t.hp&&available(t))?.group.position||fx.targets.find(t=>t.hp)?.group.position||p
 }
 if(p.code==='wolf'&&!fighting&&pos.x>-14&&Math.abs(pos.z-16)>3)guide={x:0,z:16}
 if(p.code==='leap'&&pos.z>-11)guide={x:-50,z:-13}
 if(p.code==='leap'&&atPaw())label=forest.shape?en.jump:en.spirit
 if(p.code==='answer')label=en.held+'  '+(hold>.3?'◆':'◇')+' '+(hold>.9?'◆':'◇')
 const prompt=$('#interact')
 prompt.hidden=p.code==='scent'&&forest.shape||p.code==='captain'&&hall.phase!=='stuck'||p.code==='rope'&&(!prison.ready||pos.x< -2.38)||!!task||!!flight||fighting||!nearby(p)||forest.shift>0
 if(memoryReturn)prompt.hidden=false
 if(!prompt.hidden){
  const desc=p.code==='leap'&&atPaw()?label:forest.shape!==wolf?(wolf?en.spirit:en.human):key+' · '+label
  if(prompt.textContent!==desc)prompt.textContent=desc
 }
 if($('#goal').textContent!==label)$('#goal').textContent=label
 const region=en.events[run.id]
 if($('#region div').textContent!==region)$('#region div').textContent=region
 hud.classList.toggle('forest',pos.x<-16)
 marks(p,time,run.ally,pos,run.id==='mirror')
 hint.hidden=!!flight||!!watchWolf||memoryReturn||p.code==='captain'||p.code==='hilt'
 const offset=Math.atan2(guide.x-pos.x,pos.z-guide.z)-yaw
 const arrow='↑↗→↘↓↙←↖'[(Math.round(offset*4/Math.PI)%8+8)%8]
 const line=arrow+'  '+Math.round(distance(guide))+en.units.meters+(metrics.hint?'  ·  '+(metrics.hint===2?key:en.hint):'')
 if(hint.textContent!==line)hint.textContent=line
 hint.classList.toggle('lit',metrics.hint>0)
}
function interact(){
 const p=current(run)
 if(!p||task||flight||down!==null||forest.shift||ritual)return
 if(memoryReturn){memoryReturn=false;message(en.events.bait);return}
 if(run.id==='village'&&pos.z<26&&p.code!=='gate'){message(run.flags.includes('key')?en.alley:en.locked);return}
 if(glyphs.includes(p.code)&&!nearby(p)){message(en.alignHint,2);return}
 if(hall.inspecting&&run.id==='mirror')return
 if(p.code==='glass'||p.code==='tower'){
  if(distance(p)>1.52){message(en.events.falseGlass);return}
 }
 if(p.key!=='F'||!nearby(p))return
 if(run.id==='escape'){
  if(pulling||dropTime||p.code==='arch'||p.code==='ridge'&&!atRidge)return
  if(p.code==='rescue'){
   pulling=.001;noticeTime=0;$('#notice').style.opacity=0;keys.clear();speed=0;moving.set(0,0,0);shadow.visible=false
   pos.set(1.7,world.ground(0,33),33);change('Idle',.1)
   hud.classList.add('inspection');audio.chime();return
  }
 }
 if(p.code==='gate'&&(!run.flags.includes('key')||world.village.roll<1)){message(en.cartDown);return}
 if(forest.shape){message(en.human);return}
 if(p.code!=='gate')audio.chime()
 reach(p.code)
}
function journey(dt){
 woodsStory.update(time,dt,run,pos)
 ruins.update(run,pos,time,dt)
 world.flowers.visible=false
 if(run.flags.includes('rope'))opening=Math.min(1,opening+dt*.8)
 world.gate.update(run.id==='village'?-1:5,time,forest.restored,opening)
 world.bridge.update(forest.restored,crossed,falls>=2,run.id==='prison'||run.id==='mirror'||run.id==='guardian',run.id==='guardian')
 prison.update(run,pos,time,dt,()=>{
  if(pos.x>=-2.38&&menu.prefs.motion){yaw=Math.atan2(prison.knot.x-pos.x-.49,pos.z-prison.knot.z);pitch=-.053}
  film.cutVoice();message(en.events.cutRope,3)
 },()=>{
  metrics.failed();reset(checkpoint('prison',5));playNow();message(en.events.retryBind,3)
 })
 const p=current(run)
 if(!escapeDeck())world.village.update(dt,time,pos,run,p?.code,task?.n==='DodgeRoll',message,audio)
 hall.update(run,p?.code,pos,time,dt,forest,task,audio,message)
 if(run.id==='guardian'){
  if(window.zafuPacks.guardian?.actor)guardian.tick(dt,time,run,p?.code,pos,forest,task,keys.has('KeyE'))
  if(run.id!=='guardian')return
  objective();return
 }
 if(p?.key==='Wolf'&&(p.code!=='gap'||pos.x>=-21.45)&&forest.shape&&!forest.shift&&!flight){
  if(p.code==='scent'?Math.hypot(pos.x+2,pos.z+19)<1.3:nearby(p))reach(p.code)
 }
 if(p?.key==='Hold'&&keys.has('KeyE')&&!forest.shape&&!task&&nearby(p)){
  const before=hold
  hold+=dt
  if((before<.3&&hold>=.3)||(before<.9&&hold>=.9))audio.whistle()
  if(hold>=1.2){hold=0;reach(p.code)}
 }else hold=0
 objective()
}
function ability(code){
 if(run.id==='escape'||guardian?.phase==='release'||ritual||memoryReturn||breaking||!forest.restored||task||flight||down!==null||forest.shift||forest.progress)return
 const point=current(run)
 if(run.id==='guardian'){
  if(point?.code==='answer'||point?.code==='ring')return
  if(code==='KeyQ'){
   if(!guardian.bind(run,pos,forest,point.code))message(forest.cooldown?'Roots are recovering':'Wait for the wrist to land and move closer',1.5)
   return
  }
 }
 if(code==='KeyE'&&point?.key==='Hold'&&!forest.shape)return
 if(code==='KeyQ'&&!forest.shape&&point?.key==='Q'&&nearby(point)){
  if(point.code==='captain'){
   if(!hall.bind()){message(en.events.waitBlade);return}
   yaw=Math.atan2(hall.hilt.x-pos.x-.49,pos.z-hall.hilt.z);pitch=.036
  }
  fx.shock(pos.clone().setY(pos.y+.12),0x97ffad,2,true);audio.chime()
  reach(point.code);return
 }
 if(code==='KeyE'){
  noticeTime=0
  if(!forest.shape&&world.obstacles.some(o=>Math.hypot(o.x-pos.x,o.z-pos.z)<o.r+.12)){
   message(en.noSpace);return
  }
  forest.shift=.3;fx.scatter(pos.clone().setY(pos.y+.7),0xb0ffc4,60,3)
  audio.play('roll',.45)
 }else if(forest.shape)message(en.human)
 else if(!forest.cooldown&&forest.hp<100){
  forest.hp=Math.min(100,forest.hp+25);forest.cooldown=12
  fx.shock(pos.clone().setY(pos.y+.12),0x97ffad,2,true);audio.chime()
 }
}
function encounter(dt){
 const immune=task?.n==='DodgeRoll'&&task.k<=.25
 // Raise the forearm toward the wolf while holding the altar interaction.
 if((forest.progress||forest.greeting||forest.sniff)&&!task&&!getDir().lengthSq()&&!forest.shape){
  const reach=forest.wp.clone().sub(pos).setY(0)
  face(reach,dt,6)
  const arm=hands[0].parent
  const aim=arm.parent.worldToLocal(pos.clone().addScaledVector(reach.normalize(),.75).setY(pos.y+1))
  const direction=aim.sub(arm.position).normalize()
  arm.quaternion.setFromUnitVectors(new V(0,1,0),direction)
 }
 const hand=hands[0].getWorldPosition(new V())
 forest.step(dt,time,pos,immune,hand)
 if(!forest.hp){
  if(run.id==='guardian')menu.save(checkpoint('guardian',1))
  metrics.failed();pause();menu.lost();return
 }
 if(forest.shift){
  const before=forest.shift
  forest.shift=Math.max(0,before-dt)
  if(before>.15&&forest.shift<=.15)forest.shape=!forest.shape
 }
 rig.visible=!forest.shape&&!ruins.inspecting&&!(run.id==='mirror'&&hall.inspecting)
 const spirit=forest.spirit
 spirit.root.visible=forest.shape
 if(forest.shape){
  spirit.root.position.copy(pos);spirit.root.rotation.y=rig.rotation.y
  spirit.pose(time,Math.min(1,speed/5),0,flight?.jump?Math.sin(Math.PI*flight.elapsed/.94):jumpCamera*4,0,0)
 }
 $('#spells').hidden=forest.shape||run.id==='escape'
 $('#powers').hidden=!forest.restored||run.id==='escape'
 const powers=forest.shape?en.wolfPowers:en.powers+(forest.cooldown?' '+Math.ceil(forest.cooldown)+en.units.sec:'')
 if($('#powers').textContent!==powers)$('#powers').textContent=powers
 $('#health').style.transform='scaleX('+forest.hp/100+')'
 if($('#hpText').textContent!==forest.hp+en.hp)$('#hpText').textContent=forest.hp+en.hp
 objective()
}
function reset(saved){
 run=saved?{...saved}:checkpoint()
 if(run.flags.includes('CS05'))loadPack('prison').catch(()=>{})
 hud.classList.toggle('guardian',run.id==='guardian')
 dawnFade.style.opacity=0;pulling=dropTime=0;atRidge=run.id==='escape'&&run.flags.includes('ridge')
 if(run.id==='escape')loadPack('escape').catch(()=>{})
 guardian.reset(run)
 if(run.id==='guardian')loadPack('guardian').catch(()=>{})
 if(run.id==='mirror')loadPack('mirror').catch(()=>{})
 if(run.id==='ruins')loadPack('ruins').catch(()=>{})
 const has=k=>run.flags.includes(k)
 world.village.reset(run.flags)
 crossed=has('leap');opening=has('rope')?1:0
 hud.classList.remove('inspection');memoryReturn=false;ritual=breaking=0;falls=0;flight=watchWolf=null;hold=0;shadow.visible=true
 rig.visible=true;film.cancel();audio.stop();jumpCamera=0;keys.clear();fx.reset();forest.reset(has('wolf'),has('CS05'))
 const [x,z,angle]=run.id==='guardian'?[0,run.step<2?-28:-34,0]:run.id==='mirror'&&run.step===1?[0,-15.7,0]:run.id==='mirror'&&run.step===6?[-.96,-22.53,0]:run.anchor
 pos.set(x,world.ground(x,z),z)
 yaw=angle;pitch=run.id==='escape'?.19:run.id==='guardian'?-.195:run.id==='ruins'?.32:run.id==='mirror'&&run.step===6?.025:.16;zoom=4.2
 stamina=mana=100;speed=0;task=lock=target=down=null;rest=0
 moving.set(0,0,0);lastFlower.copy(pos);time=0
 rig.position.copy(pos);rig.rotation.y=saved&&run.id!=='guardian'?0:Math.PI
 shadow.position.set(pos.x,pos.y+.05,pos.z)
 mixer.stopAllAction();active='';change('Idle',0);mixer.update(0)
 $('#cast').hidden=true
 if(pos.z<22&&run.id!=='escape'&&run.id!=='forest'&&run.id!=='prison'&&run.id!=='mirror'&&run.id!=='guardian')fx.flower(pos.clone().add(new V(.34,.04,.32)))
 journey(0)
 if(run.id==='escape'){$('#notice').style.opacity=0;noticeTime=0}
 else message('◆  '+en.events[run.id],2)
}
function playNow(){
 metrics.resume();menu.hide()
 mode='play';cover.hidden=true;hud.hidden=reading();film.resume()
 canvas.focus()
 try{audio.unlock(menu.prefs.ambience/100,menu.prefs.volume/100)}
 catch{sound=false;message(en.audio)}
 try{canvas.requestPointerLock?.()?.catch(()=>message(en.drag,3))}catch{message(en.drag,3)}
 clock.getDelta()
}
function pause(){
 if(mode!=='play')return
 film.pause();hold=0;metrics.pause();forest.progress=0;audio.pause();mode='pause';keys.clear();down=null;drag=false
 if(task?.n==='SolarLance'&&!task.shot)finish()
 document.exitPointerLock?.();hud.hidden=true;cover.hidden=false
 menu.pause()
}
function press(){
 if(run.id==='escape'||guardian?.phase==='release'||ritual||memoryReturn||breaking||flight||reading()||mode!=='play'||down!==null||forest.shift||forest.progress)return
 if(forest.shape){message(en.human);return}
 if(task?.n==='SpiritBloom'){task.queue=Math.min(4,task.queue+1);return}
 if(task)return
 down=time
}
function release(){
 if(mode!=='play')return
 if(task?.n==='SolarLance'){
  if(task.k<1.2&&!task.shot){finish();message(en.hold,1.25)}
  else task.released=true
 }else if(down!==null&&!task)begin('SpiritBloom')
 down=null
}
function rotate(x,y){
 if(mode!=='play'||reading())return
 if(Math.abs(x)+Math.abs(y)>1){lock=null;watchWolf=false}
 const scale=menu.prefs.sensitivity/50
 yaw+=x*.0033*scale;pitch=clamp(pitch+y*.003*scale,run.id==='guardian'?-1.18:-.24,1.04)
}
function inputs(){
 window.addEventListener('resize',resize)
 window.addEventListener('keydown',e=>{
  if(mode!=='play')return
  if(e.ctrlKey||e.metaKey)return
  if(e.code==='Tab'&&document.activeElement===canvas&&lock){e.preventDefault();if(!e.repeat)cycle();return}
  if(['Space','AltLeft','AltRight','ShiftLeft','ShiftRight'].includes(e.code))e.preventDefault()
  if(e.repeat)return
  if(reading()){
   if(e.code==='Escape')pause()
   if(e.code==='Space'&&film.active)keys.add(e.code)
   if(e.code==='KeyR')film.retry()
   return
  }
  keys.add(e.code)
  switch(e.code){
   case 'KeyH':pause();menu.show('guide');break
   case 'Escape':pause();break
   case 'KeyG':$('#fps').hidden=!$('#fps').hidden;break
   case 'KeyR':if(run.id==='ruins'&&Math.hypot(pos.x+44,pos.z-14)<3)message(en.record,6);break
   case 'Space':begin('JumpLand');break
   case 'ShiftLeft':case 'ShiftRight':begin('DodgeRoll');break
   case 'KeyF':interact();break
   case 'KeyE':case 'KeyQ':ability(e.code);break
   case 'KeyJ':press();break
  }
 })
 window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyJ')release()})
 canvas.addEventListener('mousedown',e=>{if(e.button===0)press();if(e.button===1)drag=true;if(e.button===2&&forest.active){if(lock)lock=null;else cycle()}})
 window.addEventListener('mouseup',e=>{if(e.button===0)release();if(e.button===1)drag=false})
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas||drag)rotate(e.movementX,e.movementY)})
 document.addEventListener('pointerlockerror',()=>message(en.arrows,4))
 document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&mode==='play')pause()})
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom+e.deltaY*.0025,2.3,6.8)},{passive:false})
 window.addEventListener('blur',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
}
function tick(dt){
 time+=dt
 if(mode==='start'){
  mixer.update(dt);camera(dt)
 }else{
  if(ritual){
   ritual+=dt;actionStep(dt);fx.update(dt,time,forest)
   prison.ignite(ritual)
   hall.ending(ritual,cam,menu.prefs.motion)
   if(ritual>=7.5){hud.classList.remove('inspection');ritual=0;keys.clear();noticeTime=0;reach('hilt')}
   return
  }
  if(breaking){
   breaking+=dt
   mixer.update(dt);actionStep(dt);fx.update(dt,time,forest)
   prison.collapse(breaking,cam,menu.prefs.motion)
   if(breaking>=1.42){breaking=0;keys.clear();reach('rope')}
   return
  }
  if(reading()&&!task){
   sceneStart()
   film.tick(dt,keys.has('Space'))
   audio.music(dt,menu.prefs.music)
   mixer.update(dt);camera(dt)
   if(['CS03','CS04'].includes(sceneOf(run))){
    woodsStory.film(sceneOf(run),film.time,cam,rig,hands[0],menu.prefs.motion)
    shadow.visible=rig.visible
    shadow.position.set(rig.position.x,rig.position.y+.05,rig.position.z)
    forest.shadow.position.copy(forest.wp);forest.shadow.position.y+=.035
   }
   if(run.id==='escape'&&reading()){
    prison.update(run,pos,time,dt,()=>{},()=>{})
    if(sceneOf(run)==='CS12')escapeSet.opening(film.time,cam,rig,shadow,menu.prefs.motion)
    else {
     shadow.visible=false
     world.village.memory(time,false)
     escapeSet.ending(film.time,cam,rig,forest,menu.prefs.motion)
    }
   }
   if(run.id==='guardian'&&reading()){
    prison.update(run,pos,time,dt,()=>{},()=>{})
    world.bridge.update(true,true,false,true,true)
    guardian.film(sceneOf(run),film.time,cam,rig,menu.prefs.motion);shadow.visible=false
   }
   if(sceneOf(run)==='CS08'){
    prison.update(run,pos,time,dt,()=>{},()=>{})
    hall.update(run,'CS08',pos,time,dt,forest,task,audio,message)
    hall.film(film.time,cam,rig,menu.prefs.motion);shadow.visible=false
   }
   if(['CS06','CS07'].includes(sceneOf(run))){
    prison.film(sceneOf(run),film.time,cam,rig,menu.prefs.motion)
    shadow.visible=false
   }
   if(sceneOf(run)==='CS05')ruins.transform(film.time,cam,rig,shadow,menu.prefs.motion)
   if(sceneOf(run)==='CS02'){
    rig.visible=false
    world.village.inspect(cam,film.time,menu.prefs.motion)
   }
   const intact=sceneOf(run)==='CS01'&&film.time<3
   if(sceneOf(run)==='CS01'){
    world.village.memory(time,intact)
    rig.visible=shadow.visible=!intact
   }
   if(intact){
    const u=menu.prefs.motion?film.time:1
    cam.position.set(-1.84+.32*u,10.2-.22*u,44.1-.85*u)
    cam.lookAt(2.4,14.95,27)
   }else if(sceneOf(run)==='CS01'&&menu.prefs.motion){
    const u=1-T.MathUtils.smoothstep(film.time,11,20)
    cam.position.x+=u*3;cam.position.y+=u*3
    cam.lookAt(pos.x,pos.y+1.2,pos.z-1.2)
   }
   world.update(time,cam,pos,intact,run.id==='prison'||run.id==='mirror'||run.id==='guardian',run.id==='mirror'||run.id==='guardian')
   return
  }
  journey(dt)
  rotate((+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*530,(+keys.has('ArrowDown')-keys.has('ArrowUp'))*dt*310)
  if(run.id==='escape')escapeMove(dt)
  else if(!reading()&&!memoryReturn&&guardian.phase!=='release')move(dt)
  if(run.id!=='escape'){
   camera(dt);ruins.inspectCamera(cam,menu.prefs.motion);if(run.id==='mirror')hall.camera(cam)
   aimAt()
  }
  hud.classList.toggle('inspection',!!pulling||ruins.inspecting||run.id==='mirror'&&hall.inspecting)
  if(down!==null&&!task&&time-down>=.25){
   if(mana<20){down=null;message(en.mana)}
   else {begin('SolarLance');task.k=.25;actions.SolarLance.time=.25;cue('gather')}
  }
  if(!pulling)actionStep(dt)
  audio.music(dt,menu.prefs.music)
  audio.meadow(dt,pos,yaw,world.trees,!forest.restored||!!task)
  $('#stamina').style.transform='scaleX('+stamina/100+')';$('#mana').style.transform='scaleX('+mana/100+')'
  $('#bloom').classList.toggle('on',active==='SpiritBloom');$('#lance').classList.toggle('on',active==='SolarLance')
  if((noticeTime-=dt)<0)$('#notice').style.opacity=0
 }
 // Resolve knot impacts before wolf damage in the same simulation step.
 const wasBound=forest.active
 const before=wasBound&&fx.targets.reduce((sum,t)=>sum+t.hp,0)
 fx.update(dt,time,forest)
 if(wasBound&&fx.targets.reduce((sum,t)=>sum+t.hp,0)<before)metrics.progress()
 if(wasBound&&forest.free){reach('wolf');watchWolf=meetingView();lock=target=null}
 if(mode==='play')encounter(dt)
 world.update(time,cam,pos,false,run.id==='prison'||run.id==='mirror'||run.id==='guardian',run.id==='mirror'||run.id==='guardian')
}
let staticTown=false
function drawScene(){
 if(escapeDeck()){escapeSet.render(renderer,cam,rig,shadow);return}
 const inTown=pos.z>22&&Math.abs(pos.x)<16
 forest.wolf.root.visible=!inTown||run.id==='escape'&&reading()
 const fixed=inTown||(!forest.restored&&pos.z>=-8&&pos.z<=22)
 if(fixed!==staticTown){
  rig.traverse(o=>{if(o.isMesh)o.castShadow=!fixed})
  staticTown=fixed
 }
 if((pos.z>=-8||run.id==='ruins')&&world.village&&(!reduced||limitAutoPixels))present()
 else renderer.render(scene,cam)
}
function frame(){
 const raw=clock.getDelta()
 if(mode!=='play')return
 metrics.tick(raw,!!(reading()||watchWolf))
 const dt=Math.min(raw,.23),steps=Math.max(1,Math.ceil(dt/.025))
 // Cinematics follow wall time so recorded speech stays synchronized on slow GPUs.
 if(film.active)tick(raw)
 else for(let s=0;s<steps&&mode==='play';s++)tick(dt/steps)
 // Skip the 3D pass while the opening artwork covers the viewport.
 if(film.active&&(sceneOf(run)==='CS01'&&film.time>=3&&film.time<12||sceneOf(run)==='CS14'||sceneOf(run)==='CS13'&&film.time>=11&&film.time<24))return
 drawScene()
 trackSpeed(raw)
}
function trackSpeed(raw){
 elapsed+=raw;frames++
 if(raw>.042)lateFrames++
 if(elapsed>=1){
  const fps=Math.round(frames/elapsed)
  if(!quality&&!reduced&&time>2){
   // Two sustained windows. A smooth average may still hide frequent long frames.
   slow=(fps<(low?30:39)||lateFrames>frames*.05)?slow+1:0
   if(slow>=2){reduced=low;low=true;slow=0;resize()}
  }
  $('#fps').textContent=fps+en.units.fps+' · '+en.levels[low?1:2]+' · '+active+' · '+renderer.info.render.calls+en.units.draw+' · '+renderer.info.render.triangles+en.units.tris
  elapsed=frames=lateFrames=0
 }
}
async function boot(progress){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
 limitAutoPixels=!!info&&/Intel.*UHD/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
 present=lens(renderer,scene,cam)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 progress(1)
 const blob=inflateSync(bytesOf(window.zafuPlayer))
 const [environment,gltf]=await Promise.all([makeWorld(scene),new GLTFLoader().parseAsync(blob.buffer,'')])
 world=environment;marks=landmarks(scene,world.ground);fx=magic(scene,world);forest=await makeForest(scene,world,fx,audio,message);woodsStory=forestStory(scene,world,forest,audio);hall=mirrorHall(scene,world);guardian=makeGuardian(scene,world,fx,audio,n=>film.guardianVoice(n),reach,message,out=>prison.wristPosition(out));prison=makePrison(scene,world);escapeSet=makeEscape(world,prison);ruins=sanctuary(scene,world,forest);resize()
 pos.y=world.ground(pos.x,pos.z)
 progress(2)
 rig=gltf.scene;scene.add(rig);rig.position.copy(pos)
 rig.rotation.y=Math.PI
 rig.traverse(o=>{
  if(o.isSkinnedMesh){
   o.castShadow=o.receiveShadow=true
   o.frustumCulled=false
   o.material.emissiveMap=o.material.map
   o.material.emissive.setRGB(.38,.41,.48)
  }
 })
 hands=['HandL','HandR'].map(n=>rig.getObjectByName(n))
 if(!hands.every(Boolean))throw Error(en.invalidRig)
 mixer=new T.AnimationMixer(rig)
 for(const [i,clip] of gltf.animations.entries()){
  const a=actions[clip.name]=mixer.clipAction(clip),meta=gltf.parser.json.animations[i].extras
  events[clip.name]=meta.events
  if(!meta.loop){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true}
 }
 change('Idle',0);shadow=world.shadow(pos.x,pos.z,1.58,.68)
 progress(3);tick(0)
 inputs()
 renderer.setAnimationLoop(frame)
 progress(4)
}

import {createMenu} from './menu.js'
const menu=createMenu({
 boot,
 start(saved){
  metrics.enter(saved?.id||'village',mode!=='pause'||!saved)
  reset(saved);saveProgress();playNow();sceneStart()
 },
 resume:playNow,
 graphics(value){
  quality=value
  low=value===1
  reduced=false
  elapsed=frames=lateFrames=slow=0
  resize()
 }
})

film=cinema(menu.prefs,audio,(id,skipped)=>{
 if(sceneOf(run)!==id)return
 metrics.log(skipped?'skip':'scene-end',id)
 keys.clear();down=null;noticeTime=0;speed=0;hold=0
 reach(id)
})
loadPack('village').catch(()=>{})
