import {makeAudio} from './sound.js'
const audio=makeAudio()
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {makeWorld} from './world.js'
import {onRoute} from './bridge.js'
let crossed=false,opening=0,falls=0,flight=null,arena=false
const atPaw=()=>forest.restored&&!crossed&&Math.hypot(pos.x+32,pos.z+13)<=(falls>=2?2:1.22)
import {magic} from './magic.js'
const $=s=>document.querySelector(s), V=T.Vector3, {clamp,damp}=T.MathUtils
const canvas=$('#game'),cover=$('#cover'),hud=$('#hud')
const scene=new T.Scene(),cam=new T.PerspectiveCamera(51,1,.05,185)
const clock=new T.Clock(),keys=new Set(),actions={},events={}
import {makeForest,altar} from './forest.js'
let forest,watchWolf=null
let renderer,world,fx,rig,mixer,shadow,hands,active='',task=null,mode='start',yaw=0,pitch=.125,zoom=4.2
let time=0,stamina=100,mana=100,rest=0,speed=0,moving=new V(),drag=false,lock=null,target=null,down=null

let quality=0,low=false,reduced=false,sound=true,elapsed=0,frames=0,slow=0,noticeTime=0,gateAge=-1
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
 renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt((reduced?518400:low?921600:2073600)/(w*h))))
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
 if(task||flight||forest.shift||forest.progress||mode!=='play')return
 if(n==='JumpLand'&&forest.shape&&atPaw()){
  noticeTime=0
  flight={from:pos.clone(),elapsed:0,jump:true}
  rig.rotation.y=Math.PI/2
  cue('leap');fx.scatter(pos,0xffda77,26,2)
  return
 }
 if(n==='DodgeRoll'&&stamina<20){message('Stamina belum cukup');return}
 if(n==='SolarLance'&&mana<20){message('Mana belum cukup');return}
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
   message('Gerbang terbuka · Ikuti daun emas',3)
  }else{
   falls++
   pos.set(crossed?-23:-33,7,-13)
   yaw=Math.PI/2;pitch=.32;keys.clear()
   message(crossed?'Kembali ke pijakan aman':forest.shape?'Spasi di lingkaran emas':'Tekan E di jejak cakar',3)
  }
  lastFlower.copy(pos);flight=null;shadow.visible=true
  shadow.position.copy(pos);shadow.position.y+=.05
 }
 rig.position.copy(pos)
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
 if(forest.restored){
  if(!onRoute(pos.x,oldZ,crossed,opening===1))pos.x=oldX
  if(!onRoute(pos.x,pos.z,crossed,opening===1))pos.z=oldZ
  if(pos.x>-31&&pos.x<-25){
   if(task)finish()
   down=null;forest.shift=0
   flight={from:pos.clone(),elapsed:0,jump:false}
   crossingStep(dt);return
  }
  if(crossed&&!arena&&pos.z<=-26.5){
   arena=true
   message(menu.save('arena')?'Arena Guardian · Titik aman tersimpan':'Arena Guardian · Tersimpan di sesi ini',3)
  }
 }else forest.limit(pos,gateAge>=3.6,oldX)
 if(pos.x<=-34&&!forest.active&&!forest.free)forest.begin()
 pos.y=world.ground(pos.x,pos.z)
 if(!air&&lastFlower.distanceTo(pos)>.95){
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
 fx.launch(start,dst,solar,solar?120:[15,15,25,45][idx],target)
 if(solar)audio.cancel()
 cue(solar?'lance':'bloom'+(idx+1))
 if(solar)mana=Math.max(0,mana-20)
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
  $('#cast span').textContent=ratio>=1?'Lepas untuk menembak':'Solar Lance · '+Math.floor(ratio*100)+'%'
  const focus=hands[0].getWorldPosition(new V()).lerp(hands[1].getWorldPosition(new V()),.5)
  fx.charge(focus,a.shot?0:ratio,time,pos)
  if(!a.shot&&a.k>=events.SolarLance[2].time){fire(true);a.shot++}
 }else if(bloom){
  const schedule=events.SpiritBloom
  if(a.shot<a.queue&&a.k>=schedule[a.shot].time){
   fire(false,a.shot);a.shot++
   $('#cast').hidden=false;$('#cast span').textContent='Spirit Bloom · '+a.shot+' / 4'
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
 if(gateAge>=0&&gateAge<3.6){
  const pan=T.MathUtils.smoothstep(gateAge,2,3.3)
  cam.position.set(.1+2*pan,11.3,-6.1-4*pan)
  cam.lookAt(-pan*10,11.45-5*pan,-14+30*pan)
  return
 }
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
 const f=forward(),aim=pos.clone().addScaledVector(right(),.49).setY(pos.y+1.155+jumpCamera)
 const offset=f.clone().multiplyScalar(-Math.cos(pitch)).setY(Math.sin(pitch))
 let distance=zoom+(forest.shape?.85:0)
 for(const o of world.obstacles){
  const diff=new V(o.x,aim.y,o.z).sub(aim)
  const u=diff.dot(offset)
  if(u>0&&u<distance+.6&&diff.addScaledVector(offset,-u).setY(0).length()<o.r)distance=Math.max(.85,u-o.r)
 }
 if(Math.abs(aim.x)<14&&offset.z<0&&aim.z>-13.45&&(!crossed||Math.abs(aim.x)>2.6))
  distance=Math.min(distance,(-13.45-aim.z)/offset.z)
 cam.position.copy(aim).addScaledVector(offset,distance);cam.position.y=Math.max(world.ground(cam.position.x,cam.position.z)+.32,cam.position.y)
 cam.lookAt(aim)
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
 if(!choices.length){message('Dekati simpul atau pindah dari balik batu');return}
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
 $('#aim').style.borderColor=target?'#ffdf89':'#fff9'
}
const lastFlower=new V()
const nearGate=()=>Math.hypot(pos.x,pos.z+14)<=4.2
const reading=()=>gateAge>=0&&gateAge<3.6
let lastObjective=''
function objective(){
 const near=nearGate()
 const forestZone=pos.x<-16
 const count=fx.targets.filter(t=>!t.hp).length
 const atAltar=forest.free&&!forest.restored&&pos.distanceTo(altar)<=2.35
 const bridge=pos.z<-8&&pos.x<-12
 const state=[pos.z<-3,near,gateAge>=0,!!task,forestZone,count,forest.active,forest.restored,atAltar,forest.shape,bridge,atPaw(),falls,crossed,arena,!!flight].join()
 if(state===lastObjective)return
 lastObjective=state
 hud.classList.toggle('forest',forestZone)
 $('#region div').textContent=forestZone?'Whispering Forest':pos.z<-3?'Ancient Gate':'Emerald Plains'
 $('#interact').hidden=!!task||(!atAltar&&(!near||gateAge>=0))
 if(forest.restored){
  $('#region div').textContent=arena?'Arena Guardian':bridge?'Jembatan Akar':forestZone?'Whispering Forest':'Ancient Gate'
  $('#goal').textContent=arena?'Arena tercapai · Akhir tahap 3':crossed?'Ikuti daun emas ke arena':flight?flight.jump?'Lompatan roh':'Kembali ke tepi aman':
   atPaw()||bridge&&falls>=2?forest.shape?'Spasi · Lompat dari jejak cakar':'E · Ubah wujud di jejak cakar':bridge?'Ikuti jejak cakar ke timur':'Ikuti jejak cakar ke utara'
  return
 }
 $('#interact').innerHTML=atAltar?'<kbd>F</kbd> Tahan untuk memulihkan altar<progress max="1" value="0"></progress>':'<kbd>F</kbd> Baca relief'
 if(forestZone){
  $('#goal').textContent=forest.restored?'Hutan pulih · Ikuti jejak cakar':forest.free?'Pulihkan altar hutan':forest.active?'Pecahkan simpul di akar · '+count+' / 3':'Ikuti cahaya ungu ke hutan'
  return
 }
 $('#goal').textContent=gateAge>=0?'Ikuti jejak daun ke barat':near?'Periksa segel daun':'Ikuti bunga putih menuju gerbang'
}
function interact(){
 if(forest.restored)return
 if(!nearGate()||task||down!==null)return
 if(gateAge>=0){message('Gerbang terkunci · Segel daun masih gelap');return}
 gateAge=0;keys.clear();speed=0;rig.rotation.y=Math.PI
 const saved=menu.save()
 message(saved?'Titik aman tersimpan':'Titik aman hanya di sesi ini',1.8)
 audio.chime()
 objective()
}
function journey(dt){
 if(gateAge>=0){
  const before=gateAge
  gateAge+=dt
  if(before<2&&gateAge>=2){
   audio.growl()
   message('Gerbang terkunci · Segel daun masih gelap',3.5)
  }
  if(before<3.6&&gateAge>=3.6){
   yaw=-Math.PI+.08;pitch=.16;rig.rotation.y=0
   keys.clear()
  }
 }
 hud.classList.toggle("reading",reading())
 world.flowers.visible=gateAge<0
 if(crossed)opening=Math.min(1,opening+dt*.8)
 world.gate.update(gateAge,time,forest.restored,opening)
 world.bridge.update(forest.restored,crossed,falls>=2)
 objective()
}
function ability(code){
 if(!forest.restored||task||flight||down!==null||forest.shift||forest.progress)return
 if(code==='KeyE'){
  noticeTime=0
  if(!forest.shape&&world.obstacles.some(o=>Math.hypot(o.x-pos.x,o.z-pos.z)<o.r+.12)){
   message('Cari ruang untuk berubah');return
  }
  forest.shift=.3;fx.scatter(pos.clone().setY(pos.y+.7),0xb0ffc4,60,3)
  audio.play('roll',.45)
 }else if(forest.shape)message('Tekan E untuk kembali ke wujud manusia')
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
  pause();menu.lost();return
 }
 if(forest.free&&!forest.restored&&keys.has('KeyF')&&!task&&down===null&&pos.distanceTo(altar)<=2.35){
  forest.progress+=dt
  if(forest.progress>=1&&forest.restore()){
   const saved=menu.save('altar')
   message(saved?'Hutan pulih · Titik aman tersimpan':'Hutan pulih · Tersimpan di sesi ini',3)
  }
 }else forest.progress=0
 const bar=$('#interact progress')
 if(bar)bar.value=forest.progress
 if(forest.shift){
  const before=forest.shift
  forest.shift=Math.max(0,before-dt)
  if(before>.15&&forest.shift<=.15)forest.shape=!forest.shape
 }
 rig.visible=!forest.shape
 const spirit=forest.spirit
 spirit.root.visible=forest.shape
 if(forest.shape){
  spirit.root.position.copy(pos);spirit.root.rotation.y=rig.rotation.y
  spirit.pose(time,Math.min(1,speed/5),0,flight?.jump?Math.sin(Math.PI*flight.elapsed/.94):jumpCamera*4,0,0)
 }
 $('#spells').hidden=forest.shape
 $('#powers').hidden=!forest.restored
 const powers=forest.shape?'E  ·  Manusia     Shift  ·  Melesat':'E  ·  Spirit Wolf     Q  ·  '+(forest.cooldown?Math.ceil(forest.cooldown)+' dtk':'Akar +25 HP')
 if($('#powers').textContent!==powers)$('#powers').textContent=powers
 $('#health').style.transform='scaleX('+forest.hp/100+')'
 if($('#hpText').textContent!==forest.hp+' HP')$('#hpText').textContent=forest.hp+' HP'
 objective()
}
function reset(saved){
 arena=crossed=saved==='arena';opening=crossed?1:0;falls=0;flight=null;shadow.visible=true
 audio.stop();jumpCamera=0;keys.clear();fx.reset();forest.reset(saved==='altar'||arena)
 pos.set(0,saved?8:6,saved?-10.5:53)
 yaw=saved?-Math.PI+.08:0;pitch=saved?.16:.016;zoom=4.2
 if(saved==='retry'){pos.set(-34,5,16);yaw=-Math.PI/2}
 if(saved==='altar'){pos.set(-37,7,-13);yaw=Math.PI/2;pitch=.32}
 if(arena){pos.set(0,9,-27);yaw=0;pitch=.2}
 stamina=mana=100;speed=0;task=lock=target=down=null;rest=0;gateAge=saved?5:-1
 moving.set(0,0,0);lastFlower.copy(pos);time=0
 rig.position.copy(pos);rig.rotation.y=saved?0:Math.PI
 shadow.position.set(pos.x,pos.y+.05,pos.z)
 mixer.stopAllAction();active='';change('Idle',0);mixer.update(0)
 $('#cast').hidden=true
 fx.flower(pos.clone().add(new V(.34,.04,.32)))
 journey(0)
 message(arena?'Titik aman · Arena Guardian':saved==='altar'?'Titik aman · Jembatan Akar':saved==='retry'?'Whispering Forest':saved?'Titik aman · Ancient Gate':'W A S D untuk bergerak · Mouse untuk melihat',3)
}
function playNow(){
 menu.hide()
 mode='play';cover.hidden=true;hud.hidden=false
 canvas.focus()
 try{audio.unlock(menu.prefs.ambience/100,menu.prefs.volume/100)}
 catch{sound=false;message('Audio tidak tersedia')}
 try{canvas.requestPointerLock?.()?.catch(()=>message('Seret tombol tengah untuk memutar kamera',3))}catch{message('Seret tombol tengah untuk memutar kamera',3)}
 clock.getDelta()
}
function pause(){
 if(mode!=='play')return
 forest.progress=0;audio.pause();mode='pause';keys.clear();down=null;drag=false
 if(task?.n==='SolarLance'&&!task.shot)finish()
 document.exitPointerLock?.();hud.hidden=true;cover.hidden=false
 menu.pause()
}
function press(){
 if(flight||reading()||mode!=='play'||down!==null||forest.shift||forest.progress)return
 if(forest.shape){message('Tekan E untuk kembali ke wujud manusia');return}
 if(task?.n==='SpiritBloom'){task.queue=Math.min(4,task.queue+1);return}
 if(task)return
 down=time
}
function release(){
 if(mode!=='play')return
 if(task?.n==='SolarLance'){
  if(task.k<1.2&&!task.shot){finish();message('Tahan sampai muatan penuh',1.25)}
  else task.released=true
 }else if(down!==null&&!task)begin('SpiritBloom')
 down=null
}
function rotate(x,y){
 if(mode!=='play'||reading())return
 if(Math.abs(x)+Math.abs(y)>1){lock=null;watchWolf=false}
 const scale=menu.prefs.sensitivity/50
 yaw+=x*.0033*scale;pitch=clamp(pitch+y*.003*scale,-.24,1.04)
}
function inputs(){
 window.addEventListener('resize',resize)
 window.addEventListener('keydown',e=>{
  if(mode!=='play')return
  if(e.ctrlKey||e.metaKey)return
  if(e.code==='Tab'&&document.activeElement===canvas&&lock){e.preventDefault();if(!e.repeat)cycle();return}
  if(['Space','AltLeft','AltRight','ShiftLeft','ShiftRight'].includes(e.code))e.preventDefault()
  if(e.repeat||reading()&&!['Escape','KeyH'].includes(e.code))return
  keys.add(e.code)
  switch(e.code){
   case 'KeyH':pause();menu.show('guide');break
   case 'Escape':pause();break
   case 'KeyG':$('#fps').hidden=!$('#fps').hidden;break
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
 document.addEventListener('pointerlockerror',()=>message('Gunakan tombol panah untuk kamera',4))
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
  journey(dt)
  rotate((+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*530,(+keys.has('ArrowDown')-keys.has('ArrowUp'))*dt*310)
  move(dt);camera(dt);aimAt()
  if(down!==null&&!task&&time-down>=.25){
   if(mana<20){down=null;message('Mana belum cukup')}
   else {begin('SolarLance');task.k=.25;actions.SolarLance.time=.25;cue('gather')}
  }
  actionStep(dt)
  audio.music(dt,menu.prefs.music)
  audio.meadow(dt,pos,yaw,world.trees,!forest.restored||!!task)
  $('#stamina').style.transform='scaleX('+stamina/100+')';$('#mana').style.transform='scaleX('+mana/100+')'
  $('#bloom').classList.toggle('on',active==='SpiritBloom');$('#lance').classList.toggle('on',active==='SolarLance')
  if((noticeTime-=dt)<0)$('#notice').style.opacity=0
 }
 // Resolve knot impacts before wolf damage in the same simulation step.
 const wasBound=forest.active
 fx.update(dt,time,forest)
 if(wasBound&&forest.free){watchWolf=meetingView();lock=target=null}
 if(mode==='play')encounter(dt)
 world.update(time,cam,pos)
}
function frame(){
 const raw=clock.getDelta()
 if(mode!=='play')return
 const dt=Math.min(raw,.23),steps=Math.max(1,Math.ceil(dt/.025))
 for(let s=0;s<steps&&mode==='play';s++)tick(dt/steps)
 renderer.render(scene,cam)
 elapsed+=raw;frames++
 if(elapsed>=1){
  const fps=Math.round(frames/elapsed)
  if(!quality&&!reduced&&time>2){
   slow=fps<(low?25:39)?slow+1:0
   if(slow>=2){reduced=low;low=true;slow=0;resize()}
  }
  $('#fps').textContent=fps+' FPS · '+(low?'Rendah':'Tinggi')+' · '+active+' · '+renderer.info.render.calls+' draw · '+renderer.info.render.triangles+' tris'
  elapsed=frames=0
 }
}
async function boot(progress){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 progress(1)
 world=await makeWorld(scene);fx=magic(scene,world);forest=await makeForest(scene,world,fx,audio,message);resize()
 const blob=Uint8Array.from(atob($('#model').textContent.trim()),c=>c.charCodeAt(0))
 progress(2)
 const gltf=await new GLTFLoader().parseAsync(blob.buffer,'')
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
 if(!hands.every(Boolean))throw Error('Kontrol tangan tidak ditemukan.')
 mixer=new T.AnimationMixer(rig)
 for(const [i,clip] of gltf.animations.entries()){
  const a=actions[clip.name]=mixer.clipAction(clip),meta=gltf.parser.json.animations[i].extras
  events[clip.name]=meta.events
  if(!meta.loop){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true}
 }
 change('Idle',0);shadow=world.shadow(pos.x,pos.z,1.58,.68)
 progress(3);tick(0);renderer.render(scene,cam)
 inputs()
 renderer.setAnimationLoop(frame)
 progress(4)
}

import {createMenu} from './menu.js'
const menu=createMenu({
 boot,
 start(saved){reset(saved);playNow();if(!saved)audio.seed()},
 resume:playNow,
 graphics(value){
  quality=value
  low=value===1
  reduced=false
  slow=0
  resize()
 }
})
