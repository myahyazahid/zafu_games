import {villageBeds,mixAt} from './village-beds.js'
import {edge,sparks} from './village-effects.js'
import {villageAudio} from './village-samples.js'
import * as T from 'three'
import {district,elevation} from './silent-district.js'
import {bladePlayer} from './blade-art.js'
import {villageCast,unpack} from './village-cast.js'
import {bearing,delta} from './blade-combat.mjs'
import {clear,clamp} from './journey-map.mjs'
const $=s=>document.querySelector(s),canvas=$('canvas'),scene=new T.Scene()
const camera=new T.PerspectiveCamera(51,16/9,.045,100)
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
let quality=1
function resize(){
 const k=Math.min(1280/innerWidth,720/innerHeight,1)*quality
 renderer.setSize(innerWidth*k,innerHeight*k,false)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
resize();window.onresize=resize
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
scene.background=new T.Color(0xfbc9a5)
scene.fog=new T.FogExp2(0x95869a,.033)
const sun=new T.DirectionalLight(0xffba75,2.2)
sun.position.set(15,27,21);sun.target.position.set(0,0,37)
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-21,right:21,bottom:-21,top:21,near:.5,far:79})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.034;sun.shadow.bias=-.00032
sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
const fill=new T.HemisphereLight(0xbedaff,0xa58271,1.67)
const rim=new T.DirectionalLight(0xbadfff,.93);rim.position.set(2,6,-7)
const bounce=new T.PointLight(0x91deff,4.2,4.6)
scene.add(sun,sun.target,fill,rim,bounce)
const can=document.createElement('canvas');can.width=can.height=96
const ctx=can.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48)
grad.addColorStop(0,'white');grad.addColorStop(.5,'#ffffff99');grad.addColorStop(1,'#fff0')
ctx.fillStyle=grad;ctx.fillRect(0,0,96,96)
const shade=new T.CanvasTexture(can)
function shadow(){
 const mesh=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,color:0x100c20,opacity:.75}))
 mesh.rotation.x=-Math.PI/2;scene.add(mesh);return mesh
}
let lastLife,map,state,hero,guards,playing=false,frozen=false,yaw=0,pitch=.24,acc=0,feedback=0,muted=false,audio
const keys=new Set(),step=1/120
const fx=sparks(scene),trail=edge(scene,0x2fe7ff),base=new T.Vector3(),tip=new T.Vector3()
let cue,edgeMesh,record,beds,bedClock=0
function sound(name,heavy=false){
 if(muted)return
 if(record)record(name,heavy)
 else cue?.(name,heavy)
}
function speak(actor,action){
 const role=actor===state.p?'zafu':actor===state.locals[0]?'villager':actor===state.locals[1]?'witch':actor.role
 sound('voice',{role,action})
}
function event(name,obj,i,source){
 if(name==='freed'){
  $('#status').textContent='Curse lifted'
  feedback=1.45
  sound('bind')
  return
 }
 if(name==='cut')speak(obj,i===4||i===6?'heavy':'attack')
 if(name==='hit'||name==='hurt'||(name==='break'&&state.locals.includes(obj)))speak(obj,'hit')
 if(['hurt','break','parry','perfect','hit'].includes(name)){
  $('#status').textContent=({hurt:'Hit',break:'Staggered',parry:'Parry',perfect:'Perfect dodge',hit:state.combo+' × Spirit Blade'})[name]
  feedback=.64
 }
 fx.burst(name,obj,state.p)
 // Stagger fires before hit or parry. Play just the resolved contact.
 if(name==='break'){
  if(state.locals.includes(obj))sound('local')
  return
 }
 if(name==='tell'||name==='fall'&&!obj.hp)return
 if(name==='hit'&&!obj.hp)return sound('kill')
 if(name==='hurt')return sound(name,source?.action)
 if(name==='cut'||name==='hit')return sound(name,i)
 sound(name,obj.role==='raider')
}
const checkpointKey='zafu.chapter.v5.village.1'
let saved='',session=false,caption=0,windowBeat=false,whistle=false,arrival=0
try{
 const record=localStorage.getItem(checkpointKey)
 if(['Bell Gate','Bakery Yard','complete'].includes(record))saved=record
}catch{session=true}
function save(route){
 saved=route
 try{localStorage.setItem(checkpointKey,route)}catch{session=true}
}
function say(text){
 $('#caption').textContent=text;caption=2.38
}
function signal(){
 if(!audio||muted)return
 for(const delay of [0,.32]){
  const now=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
  o.frequency.setValueAtTime(950,now);o.frequency.linearRampToValueAtTime(delay?1150:1280,now+.16)
  g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(.035,now+.04);g.gain.exponentialRampToValueAtTime(.0001,now+.21)
  o.connect(g).connect(audio.destination);o.start(now);o.stop(now+.23)
 }
}
function start(){
 windowBeat=whistle=false;arrival=caption=0;$('#caption').textContent=''
 bedClock=0;trail(-1);fx.draw(1);state=map.start(event);yaw=0;pitch=.24;acc=feedback=0
}
function resume(){
 keys.clear();playing=true
 if(!TEST_BUILD)canvas.requestPointerLock?.()?.catch(()=>{})
 $('main').hidden=true;$('#hud').hidden=false
 if(!muted)try{
  audio??=new AudioContext();audio.resume()
  if(!cue){
   cue=villageAudio(audio)
   villageBeds(audio).then(update=>{beds=update;update(mixAt(state))}).catch(console.error)
  }
 }catch{}
}
function menu(mode){
 playing=false;document.exitPointerLock?.();keys.clear();state.p.held=false;audio?.suspend()
 $('main').hidden=false;$('#hud').hidden=true
 $('h1').textContent=mode==='pause'?'Paused':mode==='end'?'The Cursed Hunt':mode==='death'?'Fallen':'The Silent Village'
 $('p').textContent=mode==='pause'?'Mouse or arrow keys to turn · M for sound · Hold your strike to charge':mode==='end'?map.exit+'  ◆  No villagers killed  ◆  '+Math.floor(state.time)+' seconds':mode==='death'?'Dodge the wide swing or parry at contact.':'Lyra is gone. The road to the pass is burning.'
 const row=$('#buttons');row.replaceChildren()
 function option(label,action){const b=document.createElement('button');b.textContent=label;b.onclick=action;row.append(b,document.createElement('br'))}
 if(mode==='pause')option('Resume',resume)
 if(mode!=='end'&&saved&&saved!=='complete')option('Continue · Mountain Pass',()=>{
  start();map.restore(saved);windowBeat=whistle=true;resume()
 })
 option(mode==='title'?'Enter the village':'Restart village',()=>{start();resume()})
}
function steer(){
 const r=+keys.has('KeyD')-keys.has('KeyA'),f=+keys.has('KeyW')-keys.has('KeyS')
 state.steer(Math.PI-yaw-Math.atan2(r,f),!!(f||r),keys.has('KeyC'))
}
function tick(dt){
 if(!playing)return
 if(arrival){
  arrival-=dt
  if(arrival<=0)menu('end')
  return
 }
 if(keys.has('ArrowRight')||keys.has('ArrowLeft'))state.p.lock=null
 if(state.p.lock)yaw+=delta(Math.PI-bearing(state.p,state.p.lock)-yaw)*(1-Math.exp(-dt*10))
 yaw+=(+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*2.6
 steer()
 state.tick(dt)
 if(!state.freeze){
  map.tick(dt,event)
  // The final part of the windup follows the simulation, so interrupted
  // windups do not leave a delayed audio event behind.
  for(const group of [state.foes,state.locals])for(const f of group){
   const drop=f.entering
   const ready=drop?drop.t>.31:f.wind>0&&f.wind<=(f.role==='raider'?.36:.22)
   if(ready&&!f.voiced)speak(f,'attack')
   f.voiced=ready
   if(!f.wind||f.wind>.16){f.swish=false;continue}
   if(!f.swish){
    f.swish=true
    sound('enemy',f.action||(f===state.locals[0]?'punch':'scratch'))
   }
  }
 }
 const p=state.p

 if((bedClock-=dt)<=0){
  bedClock=.08
  if(beds)beds(mixAt(state))
 }
 feedback-=dt;caption-=dt
 if(caption<=0)$('#caption').textContent=''
 if(!windowBeat&&p.z<50){windowBeat=true;say('Villager  ·  Lock it. Don’t let him back in.')}
 if(!whistle&&map.exit&&p.z<20&&!p.y&&!p.evade){
  whistle=true;save(map.exit);signal();say('Zafu  ·  Two short whistles. That’s her.')
 }
 if(!p.hp)menu('death')
 else if(p.z<=-23&&!p.y&&!p.evade){arrival=1.7;p.run=0;save('complete')}
}
function draw(dt){
 const {p,time}=state,h=elevation(p.z)
 p.slope=elevation(p.z-.5)-elevation(p.z+.5)
 const cool=T.MathUtils.smoothstep(12-p.z,0,27)
 scene.fog.color.setHex(0x95869a).lerp(new T.Color(0x71aead),cool)
 scene.background.setHex(0xfbc9a5).lerp(new T.Color(0xbdedde),cool)
 scene.fog.density=.033+.031*cool
 bounce.position.set(p.x+.8,h+2.3,p.z+1.36)
 map.draw(dt)
 const target=new T.Vector3(p.x+.36*Math.cos(yaw),1.26+h+p.y*.77,p.z+.36*Math.sin(yaw))
 const ray=new T.Vector3(-Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).normalize()
 let arm=map.cameraLimit(p,target,ray,4.62)
 for(let d=.12;d<arm;d+=.12){
  const z=target.z+ray.z*d
  if(z<20&&!clear(target.x+ray.x*d,37.5-z)){arm=Math.max(.35,d-.2);break}
 }
 const shock=state.impact||0
 target.y+=shock*.43*Math.sin(shock*81)
 camera.position.copy(target).addScaledVector(ray,Math.max(.32,arm-.06));// Lead the falling silhouette without changing the player's stored pitch.
 for(const f of state.foes){
  if(!f.entering)continue
  const t=f.entering.t
  const front=((p.z-f.z)*Math.cos(yaw)+(f.x-p.x)*Math.sin(yaw))/4
  target.y+=.93*clamp(front,0,1)*T.MathUtils.smoothstep(t,0,.29)*(1-T.MathUtils.smoothstep(t,.49,.73))
 }
 camera.lookAt(target)
 p.floor=h
 hero(p,dt,time);guards(state,dt,camera)
 const a=p.attack
 if(a&&a.t>=a.contact*.36&&a.t<a.contact+.105){
  edgeMesh.localToWorld(base.set(0,.38,0));edgeMesh.localToWorld(tip.set(0,1.6,0))
  trail(dt,base,tip,p.power)
 }else trail(dt)
 fx.draw(dt)
 const pass=p.z<20
 const aim=p.z>22&&p.x< -4.8?[-7,21]:p.z>=20&&p.x< -2?[0,21]:p.z>13?[0,12.5]:p.z>10&&p.x<19?[20,12.5]:p.z> -12?[20,-12.5]:p.x>1?[0,-12.5]:[0,-25]
 $('#zone').textContent='A E T H E R I A'
 $('#title').textContent=arrival?'The Cursed Hunt':pass?'Mountain Pass':'The Silent Village'
 $('#hint b').style.transform='rotate('+(Math.atan2(aim[0]-p.x,p.z-aim[1])-yaw)+'rad)'
 $('#hint span').textContent=arrival?'Forest reached':pass?'Cross the pass':p.z<22?'Reach the pass':'Survive and leave the village'
 const life='Zafu　'+p.hp+' HP<i style="width:'+p.hp*1.78+'px"></i><i style="background:#77efcf;height:4px;width:'+Math.round(p.energy)*1.78+'px"></i>'
 if(lastLife!==life){$('#life').innerHTML=life;lastLife=life}
 if(feedback<=0)$('#status').textContent=session?'Session only':pass&&whistle?'Checkpoint saved':''
 renderer.render(scene,camera)
}
const controls={Tab:"lock",KeyJ:'slash',KeyK:'guard',KeyQ:'bind',KeyR:'power',ShiftLeft:'dash',ShiftRight:'dash',Space:'jump'}
window.onkeydown=e=>{
 if(e.repeat||!state)return
 if(e.code==='Escape'){
  if(playing)menu('pause')
  else if($('h1').textContent==='Paused')resume()
 }else if(playing){
  if(e.code==='Tab')e.preventDefault()
  if(arrival)return
  keys.add(e.code);steer()
  if(e.code==='KeyM'){muted=!muted;if(muted)audio?.suspend();else audio?.resume()}
  if(controls[e.code])state.input(controls[e.code])
 }
}
window.onkeyup=e=>{keys.delete(e.code);if(playing&&e.code==='KeyJ')state.input('up')}
document.onpointerlockchange=()=>{if(!TEST_BUILD&&!document.pointerLockElement&&playing)menu('pause')}
window.onblur=()=>{if(playing)menu('pause')}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onmousedown=e=>{if(playing)state.input(e.button===2?'guard':'slash')}
window.onmouseup=e=>{if(playing&&!e.button)state.input('up')}
canvas.onmousemove=e=>{if(playing){if(Math.abs(e.movementX)>5)state.p.lock=null;yaw+=e.movementX*.005;pitch=clamp(pitch+e.movementY*.003,-.05,.53)}}
let last=0,slow=0
function frame(now){
 const elapsed=(now-last)/1000;last=now
 if(playing&&!frozen){
  const dt=clamp(elapsed,.001,.066)
  acc+=dt
  while(acc>=step){tick(step);acc-=step}
  draw(dt)
  slow=elapsed>.039?slow+1:Math.max(0,slow-1)
  if(slow>=18&&quality===1){quality=.75;resize()}
 }
 requestAnimationFrame(frame)
}
async function init(){
 const parse=unpack
 const [level,player,blade,squad]=await Promise.all([district(scene,shade),parse(heroData),parse(crystalData),villageCast(scene,shadow)])
 map=level;hero=bladePlayer(scene,player,blade,shadow);guards=squad;edgeMesh=scene.getObjectByName('Crystal Elemental Sword')
 start();draw(.016);menu('title')
 if(TEST_BUILD)window.qa={scene,villageBeds,mixAt,get bedsReady(){return !!beds},get audioState(){return audio?.state},villageAudio,listen(fn){record=fn},start,resume,draw,tick,keys,camera,map,renderer,get state(){return state},get playing(){return playing},
  freeze(v){frozen=v},face(a){yaw=a}}
 requestAnimationFrame(frame)
}
init().catch(e=>{$('p').textContent='Unable to load the village.';throw e})
