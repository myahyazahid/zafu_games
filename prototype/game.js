import {makeAudio} from './sound.js'
const audio=makeAudio()
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {makeWorld} from './world.js'
import {magic} from './magic.js'
const $=s=>document.querySelector(s), V=T.Vector3, {clamp,damp}=T.MathUtils
const canvas=$('#game'),cover=$('#cover'),hud=$('#hud'),play=$('#play')
const scene=new T.Scene(),cam=new T.PerspectiveCamera(51,1,.05,185)
const clock=new T.Clock(),keys=new Set(),actions={},events={}
let renderer,world,fx,rig,mixer,shadow,hands,active='',task=null,mode='start',yaw=0,pitch=.125,zoom=4.2
let time=0,stamina=100,mana=100,rest=0,speed=0,moving=new V(),drag=false,lock=null,target=null,down=null
let ambience=0
let quality=0,low=false,reduced=false,sound=true,elapsed=0,frames=0,slow=0,noticeTime=0,won=false
const pos=new V(0,0,8.3),forward=()=>new V(Math.sin(yaw),0,-Math.cos(yaw)),right=()=>new V(Math.cos(yaw),0,Math.sin(yaw))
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
function footfall(gait,foot,level=1){
 if(!sound)return
 const group=gait.toLowerCase()
 const side=foot==='L'?-1:1
 const pan=side*.085*Math.cos(rig.rotation.y+yaw-Math.PI)
 cue(group+sample(group,6),level*(.91+.12*Math.random()),pan)
}
function moveAndMix(dt){
 const gait=active,action=actions[gait],before=action.time
 mix(dt)
 if(!clipSpeed[gait]||!sound)return
 // Read only the active clip. The outgoing stride shares its phase during a fade.
 const after=action.time
 for(const marker of events[gait]){
  const crossed=after<before ? marker.time>before||marker.time<=after
                             : marker.time>before&&marker.time<=after
  if(crossed)footfall(gait,marker.name)
 }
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
  const firstPlant=rate&&active==='Idle'
  const phase=rate&&paceByClip[active]?actions[active].time/actions[active].getClip().duration:0
  const duration=actions[n].getClip().duration
  change(n,landing?.105:rate&&clipSpeed[active]?.165:.14,phase*duration)
  if(firstPlant)footfall(n,events[n][0].name,.62)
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
 if(task||mode!=='play')return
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
function move(dt){
 const dir=getDir(),roll=task?.n==='DodgeRoll',jump=task?.n==='JumpLand'
 const sprint=dir.lengthSq()>0&&tap()&&!alt()&&!task&&stamina>0
 const pace=alt()?paceByClip.Walk:sprint?paceByClip.Sprint:paceByClip.Run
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
  face(task.dir,dt,36);pos.addScaledVector(task.dir,dt*7.15*Math.sin(Math.PI*t))
 }else{
  const look=task&&!jump?(target?fx.spot(target).sub(pos).setY(0):forward()):dir
  face(look,dt,air?10:task?29:18);pos.addScaledVector(moving,speed*dt)
 }
 for(const ob of [...world.obstacles,...fx.targets.map(t=>({x:t.group.position.x,z:t.group.position.z,r:.99}))]){
  const x=pos.x-ob.x,z=pos.z-ob.z,d=Math.hypot(x,z)
  if(d<ob.r&&d>.0001){pos.x=ob.x+x/d*ob.r;pos.z=ob.z+z/d*ob.r}
 }
 pos.clampLength(0,13.65)
 if(sprint){stamina=Math.max(0,stamina-8*dt);rest=.5}
 else if((rest-=dt)<=0)stamina=Math.min(100,stamina+15*dt)
 if(task?.n!=='SolarLance')mana=Math.min(100,mana+10*dt)
 rig.position.copy(pos);shadow.position.set(pos.x,.02,pos.z)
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
 if(!task){moveAndMix(dt);return}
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
function camera(dt){
 if(mode==='start'){
  cam.position.set(-1.25,1.25,10.85)
  cam.lookAt(-.94,.84,7.05)
  return
 }
 if(lock?.hp>0){
  const d=fx.spot(lock).sub(pos)
  const delta=Math.atan2(d.x,-d.z)-yaw
  yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*12))
 }else lock=null
 const f=forward(),aim=pos.clone().addScaledVector(right(),.49).setY(1.155+jumpCamera)
 const offset=f.clone().multiplyScalar(-Math.cos(pitch)).setY(Math.sin(pitch))
 let distance=zoom
 for(const o of world.obstacles){
  const diff=new V(o.x,aim.y,o.z).sub(aim)
  const u=diff.dot(offset)
  if(u>0&&u<distance+.6&&diff.addScaledVector(offset,-u).setY(0).length()<1.03)distance=Math.max(.85,u-1.08)
 }
 cam.position.copy(aim).addScaledVector(offset,distance);cam.position.y=Math.max(.23,cam.position.y)
 cam.lookAt(aim)
}
function aimAt(){
 cam.updateMatrixWorld()
 let best=.47;target=lock?.hp>0?lock:null
 for(const t of fx.targets){
  if(!t.hp)continue
  const center=fx.spot(t),vec=center.clone().sub(pos),d=vec.length()
  const ndc=center.clone().project(cam),label=center.clone().add(new V(0,1.27,0)).project(cam)
  const visible=ndc.z<1&&ndc.z>-1&&Math.abs(ndc.x)<1.05&&Math.abs(ndc.y)<1.25
  t.el.hidden=!visible
  if(visible)t.el.style.transform='translate('+((label.x+1)*innerWidth/2-31)+'px,'+((1-label.y)*innerHeight/2)+'px)'
  if(lock||!visible)continue
  const cost=Math.hypot(ndc.x*cam.aspect,ndc.y*.52)
  if((cost<best||d<2.5)&&vec.dot(forward())>-.35){best=cost;target=t}
 }
 for(const t of fx.targets)t.el.classList.toggle('active',target===t)
 $('#aim').style.borderColor=target?'#ffdf89':'#fff9'
}
function hit(t){
 if(t.hp){cue('hit');return}
 cue('break')
 const count=fx.targets.filter(t=>!t.hp).length
 $('#score').textContent=count+' / 3'
 if(t===lock)lock=null
 if(count===3){
  won=true;$('#goal').textContent='Padang pulih'
  message('Semua kristal pecah!　 R untuk latihan lagi',6)
  for(const p of fx.targets)fx.scatter(p.group.position,0x80ffd1,85,5)
 }else message('Kristal pecah　◆　'+count+' / 3　·　Tab untuk sasaran berikutnya',2)
}
function cycle(){
 const pool=fx.targets.filter(t=>t.hp)
 if(!pool.length)return
 lock=pool[(pool.indexOf(lock||target)+1)%pool.length];target=lock
 message('Sasaran terkunci　·　Gerakkan mouse untuk melepas',1.4)
}
function reset(){
 audio.stop();jumpCamera=0;keys.clear();fx.reset();pos.set(0,0,8.3);yaw=0;pitch=.125;zoom=4.2
 stamina=mana=100;speed=0;task=lock=target=down=null;rest=0;won=false
 rig.position.copy(pos);rig.rotation.y=Math.PI;shadow.position.set(0,.02,8.3)
 mixer.stopAllAction();active='';change('Idle',0);mixer.update(0)
 $('#score').textContent='0 / 3';$('#goal').textContent='Pecahkan kristal';$('#cast').hidden=true
 message('Bidik kristal ungu　·　Tab untuk mengganti sasaran',3)
}
function playNow(){
 if(mode==='start')reset()
 mode='play';cover.hidden=true;hud.hidden=false
 canvas.focus()
 audio.unlock(sound?[1,.5,0][ambience]:0)
 try{canvas.requestPointerLock?.()?.catch(()=>message('Seret tombol kanan untuk memutar kamera',3))}catch{message('Seret tombol kanan untuk memutar kamera',3)}
 clock.getDelta()
}
function pause(){
 if(mode!=='play')return
 audio.pause();mode='pause';keys.clear();down=null;drag=false
 if(task?.n==='SolarLance'&&!task.shot)finish()
 document.exitPointerLock?.();hud.hidden=true;cover.hidden=false
 $('h1').textContent='Jeda';play.textContent='Lanjut bermain'
 $('#intro').textContent=won?'Semua kristal telah pecah. Tekan R untuk mengulang latihan.':'Stamina berwarna hijau, mana berwarna biru. Gunakan Tab untuk mengunci kristal berikutnya.'
}
function press(){
 if(mode!=='play'||down!==null)return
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
 if(mode!=='play')return
 if(Math.abs(x)+Math.abs(y)>1)lock=null
 yaw+=x*.0033;pitch=clamp(pitch+y*.003,-.24,1.04)
}
function fullscreen(){
 const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 p?.catch(()=>message('Layar penuh tidak tersedia'))
}
function inputs(){
 play.onclick=playNow
 $('#sound').onclick=()=>{sound=!sound;$('#sound').textContent='Suara · '+(sound?'Aktif':'Mati')}
 $('#nature').onclick=()=>{
  ambience=(ambience+1)%3
  $('#nature').textContent='Alam · '+['Pelan','Samar','Mati'][ambience]
 }
 $('#quality').onclick=()=>{
  quality=(quality+1)%3;low=quality===1;reduced=false;slow=0;resize()
  $('#quality').textContent='Grafis · '+['Otomatis','Rendah','Tinggi'][quality]
 }
 $('#full').onclick=fullscreen
 document.addEventListener('fullscreenchange',()=>{$('#full').textContent=document.fullscreenElement?'Keluar layar penuh':'Layar penuh'})
 window.addEventListener('resize',resize)
 window.addEventListener('keydown',e=>{
  if(mode!=='play'){if(!e.repeat&&e.code==='Escape'&&mode==='pause')playNow();return}
  if(e.ctrlKey||e.metaKey)return
  if(['Tab','Space','AltLeft','AltRight','ShiftLeft','ShiftRight'].includes(e.code))e.preventDefault()
  if(e.repeat)return
  keys.add(e.code)
  switch(e.code){
   case 'KeyH':case 'Escape':pause();break
   case 'KeyR':reset();break
   case 'KeyF':fullscreen();break
   case 'KeyG':$('#fps').hidden=!$('#fps').hidden;break
   case 'Space':begin('JumpLand');break
   case 'ShiftLeft':case 'ShiftRight':begin('DodgeRoll');break
   case 'Tab':cycle();break
   case 'KeyJ':press();break
  }
 })
 window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyJ')release()})
 canvas.addEventListener('mousedown',e=>{if(e.button===0)press();if(e.button===2)drag=true})
 window.addEventListener('mouseup',e=>{if(e.button===0)release();if(e.button===2)drag=false})
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas||drag)rotate(e.movementX,e.movementY)})
 document.addEventListener('pointerlockerror',()=>message('Seret tombol kanan untuk kamera　·　Tab untuk sasaran',4))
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
  rotate((+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*530,(+keys.has('ArrowDown')-keys.has('ArrowUp'))*dt*310)
  move(dt);camera(dt);aimAt()
  if(down!==null&&!task&&time-down>=.25){
   if(mana<20){down=null;message('Mana belum cukup')}
   else {begin('SolarLance');task.k=.25;actions.SolarLance.time=.25;cue('gather')}
  }
  actionStep(dt)
  audio.meadow(dt,pos,yaw,world.trees,active==='SolarLance'||active==='SpiritBloom')
  $('#stamina').style.transform='scaleX('+stamina/100+')';$('#mana').style.transform='scaleX('+mana/100+')'
  $('#bloom').classList.toggle('on',active==='SpiritBloom');$('#lance').classList.toggle('on',active==='SolarLance')
  if((noticeTime-=dt)<0)$('#notice').style.opacity=0
 }
 fx.update(dt,time,hit);world.update(time,cam)
}
function frame(){
 const raw=clock.getDelta()
 if(mode==='pause')return
 const dt=Math.min(raw,.23),steps=Math.max(1,Math.ceil(dt/.025))
 for(let s=0;s<steps;s++)tick(dt/steps)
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
async function boot(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 world=makeWorld(scene);fx=magic(scene,world);resize()
 const blob=Uint8Array.from(atob($('#model').textContent.trim()),c=>c.charCodeAt(0))
 $('#model').remove()
 const gltf=await new GLTFLoader().parseAsync(blob.buffer,'')
 rig=gltf.scene;scene.add(rig);rig.position.copy(pos)
 rig.rotation.y=-.47
 rig.traverse(o=>{
  if(o.isSkinnedMesh){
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
 inputs();tick(0);renderer.render(scene,cam)
 play.textContent='Mulai latihan　→';play.disabled=false;renderer.setAnimationLoop(frame)
}
boot().catch(e=>{console.error(e);play.textContent='Tidak bisa memulai';$('#intro').textContent='Buka dengan Chrome atau Edge dan aktifkan akselerasi grafis. '+e.message})
