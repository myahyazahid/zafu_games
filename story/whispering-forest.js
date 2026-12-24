import {villageBeds} from './village-beds.js'
import {edge,sparks} from './village-effects.js'
import {villageAudio} from './village-samples.js'
import * as T from 'three'
import {breathe} from './pace.js'
import {dialogue} from './dialogue.js'
import {threshold} from './threshold.js'
import {passed} from './threshold-route.mjs'
import {journey,clear,aim,center} from './forest-route.mjs'
import {grove} from './forest-grove.js'
import {wolfArt} from './blade-wolf.js'
import {loadWolf} from './wolf.js'
import {bladePlayer} from './blade-art.js'
import {villageCast,unpack} from './village-cast.js'
import {bearing,delta} from './blade-combat.mjs'
import {foeCast} from './foe-cast.js'
import {foeCue,nameOf} from './foes.mjs'
// One mounted chapter. The host owns the page, renderer, audio device, save slot and
// what follows the exit, so the same code runs alone (solo.js) and in campaign.js.
export default function chapter(host){
const clamp=T.MathUtils.clamp
const $=s=>(host.page||document).querySelector(s),canvas=host.renderer.domElement,scene=new T.Scene()
const camera=new T.PerspectiveCamera(51,16/9,.045,100)
const renderer=host.renderer
let quality=host.quality
function resize(){
 const k=Math.min(1280/innerWidth,720/innerHeight,1)*quality
 renderer.setSize(innerWidth*k,innerHeight*k,false)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
resize();window.onresize=resize
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
scene.background=new T.Color(0xbadddd)
scene.fog=new T.FogExp2(0x78aaa4,.057)
const sun=new T.DirectionalLight(0xffdb96,3.25)
sun.position.set(15,27,21);sun.target.position.set(0,0,37)
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-21,right:21,bottom:-21,top:21,near:.5,far:79})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.034;sun.shadow.bias=-.00032
sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
const fill=new T.HemisphereLight(0xbedaff,0x756358,1.52)
const rim=new T.DirectionalLight(0xbadfff,.93);rim.position.set(2,6,-7)
const bounce=new T.PointLight(0x91deff,6.1,4.6)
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
let lastBar,lastLife,map,state,hero,guards,guests,playing=false,frozen=false,yaw=0,pitch=.24,acc=0,feedback=0,muted=host.muted,audio
const keys=new Set(),step=1/120
const fx=sparks(scene),trail=edge(scene,0x2fe7ff),base=new T.Vector3(),tip=new T.Vector3()
let cue,edgeMesh,record,beds,bedClock=0
function sound(name,heavy=false){
 if(muted)return
 if(record)record(name,heavy)
 else cue?.(name,heavy)
}
let wolves,water,air
function mixAt(s){
 const canyon=T.MathUtils.smoothstep(-s.p.z,15,56)
 water.gain.setTargetAtTime(.31*canyon,audio.currentTime,.31)
 return {forest:1-canyon,fire:0,village:(s.phase==='recognition'?.14:s.bond?.46:.84)*(1-canyon),threat:+s.foes.some(f=>f.hp&&s.phase!=='recognition')}
}
function streams(){
 const buf=audio.createBuffer(1,48000,24000),v=buf.getChannelData(0)
 let low=0
 for(let i=0;i<v.length;i++)v[i]=low=.74*low+.26*(Math.random()*2-1)
 const noise=audio.createBufferSource();noise.buffer=buf;noise.loop=true
 water=audio.createGain();water.gain.value=0;noise.connect(water).connect(audio.destination);noise.start()
 air=(pitch,length)=>{
  const t=audio.currentTime,o=audio.createOscillator(),filter=audio.createBiquadFilter(),g=audio.createGain()
  o.type='sawtooth';o.frequency.setValueAtTime(pitch,t);o.frequency.exponentialRampToValueAtTime(pitch*.62,t+length)
  filter.frequency.value=pitch*4
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.066,t+.058);g.gain.exponentialRampToValueAtTime(.001,t+length)
  o.connect(filter).connect(g).connect(audio.destination);o.start(t);o.stop(t+length)
 }
}
function speak(actor,action){
 if(actor.role==='wolf'){if(!muted)air?.(action==='attack'?83:132,.34);return}
 const role=actor===state.p?'zafu':actor.voice||actor.role
 sound('voice',{role,action})
}
function event(name,obj,i,source){
 if(foeCue(name,obj,sound))return
 if(name==='recognition'){signal();say('[Two short whistles. The wolf lowers its head.]');return}
 if(name==='pendant'){sound('bind');talk.say('V05-P06-1');return}
 if(name==='unlock'){sound('power');return}
 if(name==='pack'||name==='cross'){if(!muted)air?.(178,.93);return}
 if(name==='duel'){save('Moon Basin');say('Break the curse. Watch his shoulder.');return}
 if(name==='trail'){if(state.stage===1)save('Split Cedar');say('The tracks continue beyond the trees.');return}
 if(name==='lead'){say('Follow the gray wolf.');return}
 if(name==='fall'&&obj.hp)say('Behind you!')
 if(name==='rush'||name==='sync'||name==='assist'){sound(name==='rush'?'dash':'bind');fx.burst('parry',obj,state.p);return}
 if(name==='cut')speak(obj,i===4||i===6?'heavy':'attack')
 if(name==='hit'||name==='hurt')speak(obj,'hit')
 if(['hurt','break','parry','perfect','hit'].includes(name)){
  $('#status').textContent=({hurt:'Hit',break:'Staggered',parry:'Parry',perfect:'Perfect dodge',hit:state.combo+' × Spirit Blade'})[name]
  feedback=.64
 }
 fx.burst(name,obj,state.p)
 // Stagger fires before hit or parry. Play just the resolved contact.
 if(name==='break')return
 if(name==='tell'||name==='fall'&&!obj.hp)return
 if(name==='hit'&&!obj.hp&&obj.role!=='wolf')return sound('kill')
 if(name==='hurt')return sound(name,source?.action)
 if(name==='cut'||name==='hit')return sound(name,i)
 sound(name,obj.role==='raider')
}
const checkpointKey='zafu.chapter.v5.forest.1'
let saved='',session=false,arrival=0
try{
 const record=host.store.getItem(checkpointKey)
 if(['Split Cedar','Moon Basin','complete'].includes(record))saved=record
}catch{session=true}
function save(route){
 saved=route
 try{host.store.setItem(checkpointKey,route)}catch{session=true}
}
// Voices, captions and film cues. Spoken lines are listed in film-lines.json.
const voices=['V05-P06-1']
const talk=dialogue($('#caption'))
const say=talk.note
function signal(){
 if(!audio||muted)return
 for(const delay of [0,.32]){
  const now=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
  o.frequency.setValueAtTime(950,now);o.frequency.linearRampToValueAtTime(delay?1150:1280,now+.16)
  g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(.035,now+.04);g.gain.exponentialRampToValueAtTime(.0001,now+.21)
  o.connect(g).connect(audio.destination);o.start(now);o.stop(now+.23)
 }
}
function start(checkpoint=''){
 arrival=0;talk.clear()
 bedClock=0;trail(-1);fx.draw(1);state=journey(event,checkpoint);yaw=0;pitch=.24;acc=feedback=0
}
function enter(){start(host.campaign&&saved!=='complete'?saved:'')}
function resume(){
 keys.clear();playing=true;talk.mute(muted)
 if(!TEST_BUILD)canvas.requestPointerLock?.()?.catch(()=>{})
 $('main').hidden=true;$('#hud').hidden=false
 if(!muted)try{
  audio??=host.audio();audio.resume()
  talk.open(audio,voices)
  if(!cue){
   cue=villageAudio(audio);streams()
   villageBeds(audio).then(update=>{beds=update;update(mixAt(state))}).catch(console.error)
  }
 }catch{}
}
function menu(mode){
 playing=false;document.exitPointerLock?.();keys.clear();state.p.held=false;audio?.suspend()
 $('main').hidden=false;$('#hud').hidden=true
 $('h1').textContent=mode==='pause'?'Paused':mode==='end'?'Misty Canyon':mode==='death'?'Fallen':'Whispering Forest'
 $('p').textContent=mode==='pause'?'Mouse or arrow keys to turn · M for sound · Hold your strike to charge':mode==='end'?'Wolf bonded  ◆  Lyra’s crescent  ◆  '+Math.floor(state.time)+' seconds':mode==='death'?'Dodge across the charge. Strike as the wolf recovers.':'Two short whistles. A trail of paw prints beyond the pass.'
 const row=$('#buttons');row.replaceChildren()
 function option(label,action){const b=document.createElement('button');b.textContent=label;b.onclick=action;row.append(b,document.createElement('br'))}
 if(mode==='pause')option('Resume',resume)
 if(mode!=='end'&&saved&&saved!=='complete')option('Continue · '+saved,()=>{
  start(saved);resume()
 })
 option(mode==='title'?'Enter the forest':'Restart hunt',()=>{save('');start();resume()})
 host.options(option,mode)
}
function steer(){
 const r=+keys.has('KeyD')-keys.has('KeyA'),f=+keys.has('KeyW')-keys.has('KeyS')
 state.steer(Math.PI-yaw-Math.atan2(r,f),!!(f||r),keys.has('KeyC'))
}
function tick(dt){
 if(!playing)return
 if(arrival){
  arrival-=dt
  if(arrival<=0){playing=false;if(!host.leave(view()))menu('end')}
  return
 }
 if(keys.has('ArrowRight')||keys.has('ArrowLeft'))state.p.lock=null
 if(state.p.lock)yaw+=delta(Math.PI-bearing(state.p,state.p.lock)-yaw)*(1-Math.exp(-dt*10))
 yaw+=(+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*2.6
 steer()
 state.tick(dt)
 if(!state.freeze){
  state.impact=Math.max(0,(state.impact||0)-dt)
  // The final part of the windup follows the simulation, so interrupted
  // windups do not leave a delayed audio event behind.
  for(const f of state.foes){
   const drop=f.entering
   const ready=drop?drop.t>.31:f.wind>0&&f.wind<=(f.role==='raider'?.36:.22)
   if(ready&&!f.voiced)speak(f,'attack')
   f.voiced=ready
   if(!f.wind||f.wind>.16){f.swish=false;continue}
   if(!f.swish){
    f.swish=true
    sound('enemy',f.role==='wolf'?'scratch':f.action)
   }
  }
 }
 const p=state.p

 if((bedClock-=dt)<=0){
  bedClock=.08
  if(beds)beds({...mixAt(state),voice:talk.speaking})
 }
 feedback-=dt
 talk.tick(dt)
 if(!p.hp)menu('death')
 else if(state.leading&&passed(1,p)&&host.open()){arrival=host.campaign?.001:1.7;if(!host.campaign)p.run=0;save('complete')}
}
function draw(dt){
 const {p,time}=state,h=0
 const cool=T.MathUtils.smoothstep(-p.z,20,62)
 scene.fog.color.setHex(0x708b8e).lerp(new T.Color(0x8ab7ce),cool)
 bounce.position.set(p.x+.8,2.3,p.z+1.36)
 map(p,time,sun,state.drop)
 const target=new T.Vector3(p.x+.36*Math.cos(yaw),1.26+h+p.y*.77,p.z+.36*Math.sin(yaw))
 const ray=new T.Vector3(-Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).normalize()
 let arm=4.62
 for(let d=.12;d<arm;d+=.12){
  const z=target.z+ray.z*d
  if(!clear(target.x+ray.x*d,z,.2)){arm=Math.max(.35,d-.2);break}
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
 hero(p,dt,time);guards(state,dt,camera);guests(state,dt,camera);for(const drawWolf of wolves)drawWolf(state,dt,camera,false)
 const a=p.attack
 if(a&&a.t>=a.contact*.36&&a.t<a.contact+.105){
  edgeMesh.localToWorld(base.set(0,.38,0));edgeMesh.localToWorld(tip.set(0,1.6,0))
  trail(dt,base,tip,p.power)
 }else trail(dt)
 fx.draw(dt)
 const goal=aim(state),duel=state.phase==='duel'
 $('#zone').textContent='A E T H E R I A'
 $('#title').textContent=p.z< -26?'Misty Canyon':'Whispering Forest'
 $('#hint b').style.transform='rotate('+(Math.atan2(goal.x-p.x,p.z-goal.z)-yaw)+'rad)'
 $('#hint span').textContent=state.leading?'Follow the wolf':state.bond?'Fight together':duel?'Break the curse':state.phase==='recognition'?'Lyra’s crescent':'Hunt the Shadow Wolf'
 const enemy=state.phase!=='recognition'&&state.foes.find(f=>f.hp&&!f.entering&&f===goal)
 const bar=enemy?(nameOf(enemy)||(duel?'THE CURSED WOLF':enemy.shadow?'SHADOW WOLF':'FOREST STALKER'))+'<i style="width:'+100*enemy.hp/enemy.max+'%"></i>':''
 $('#skills').textContent=(state.bond?'E  Wolf Dash  '+(p.wolfCD?p.wolfCD.toFixed(1):'◆')+'     ·     ':'')+'R  Eclipse  '+(p.power?'◆':p.meter+'%')
 if(bar!==lastBar){$('#hunt').innerHTML=bar;lastBar=bar}
 const life=`Zafu<small>${p.hp} / ${p.maxHp} HP</small><i style="--fill:${100*p.hp/p.maxHp}%"></i><i style="--fill:${Math.round(p.energy)}%"></i>`
 if(lastLife!==life){$('#life').innerHTML=life;lastLife=life}
 if(feedback<=0)$('#status').textContent=session?'Session only':duel&&state.foes[0].recover?'Strike now':''
 renderer.render(scene,camera)
}
const controls={KeyE:'wolf',Tab:"lock",KeyJ:'slash',KeyK:'guard',KeyQ:'bind',KeyR:'power',ShiftLeft:'dash',ShiftRight:'dash',Space:'jump'}
window.onkeydown=e=>{
 if(e.repeat||!state)return
 if(e.code==='Escape'){
  if(playing)menu('pause')
  else if($('h1').textContent==='Paused')resume()
 }else if(playing){
  if(e.code==='Tab')e.preventDefault()
  if(arrival)return
  keys.add(e.code);steer()
  if(e.code==='KeyM'){muted=host.muted=!muted;talk.mute(muted);if(muted)audio?.suspend();else if(audio)audio.resume();else resume()}
  if(controls[e.code])state.input(controls[e.code])
 }
}
window.onkeyup=e=>{keys.delete(e.code);if(playing&&e.code==='KeyJ')state.input('up')}
document.onpointerlockchange=()=>{if(!TEST_BUILD&&!document.pointerLockElement&&playing)menu('pause')}
window.onblur=()=>{if(playing)menu('pause')}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onmousedown=e=>{if(playing&&!arrival)state.input(e.button===2?'guard':'slash')}
window.onmouseup=e=>{if(playing&&!e.button)state.input('up')}
canvas.onmousemove=e=>{if(playing){if(Math.abs(e.movementX)>5)state.p.lock=null;yaw+=e.movementX*.005;pitch=clamp(pitch+e.movementY*.003,-.05,.53)}}
let last=0,slow=0
function frame(now){
 const elapsed=(now-last)/1000;last=now
 if(playing&&!frozen){
  const dt=clamp(elapsed,.001,.066)
  acc+=dt
  while(acc>=step){tick(step);acc-=step}
  // Changing the resolution clears the canvas, so it comes before drawing.
  slow=elapsed>.039?slow+1:Math.max(0,slow-1)
  if(slow>=18&&quality===1){quality=host.quality=.75;resize()}
  draw(dt)
 }
 host.frame(frame)
}
async function init(){
 const parse=unpack
 const [level,player,blade,squad]=await Promise.all([grove(scene,shade),parse(heroData),parse(crystalData),villageCast(scene,shadow)])
 await breathe()
 await Promise.all([threshold(scene,0,'start',shade),threshold(scene,1,'end',shade)])
 await breathe()
 const model=await loadWolf()
 const mesh=(parent,g,color)=>{const o=new T.Mesh(g,new T.MeshBasicMaterial({color}));parent.add(o);return o}
 await breathe()
 wolves=await Promise.all([-1,0,1].map(i=>wolfArt(scene,mesh,shadow,model,i)))
 guests=await foeCast(scene,shadow)
 scene.traverse(o=>{if(o.isSkinnedMesh)o.castShadow=false})
 await breathe()
 map=level;hero=bladePlayer(scene,player,blade,shadow);guards=squad;edgeMesh=scene.getObjectByName('Crystal Elemental Sword')
 enter();draw(.016);
 await host.warm(scene,camera)
 if(!host.campaign)menu('title')
 if(TEST_BUILD)window.qa={aim,center,scene,villageBeds,mixAt,get bedsReady(){return !!beds},get audioState(){return audio?.state},villageAudio,listen(fn){record=fn},start,resume,draw,tick,keys,camera,map,renderer,get state(){return state},get playing(){return playing},
  freeze(v){frozen=v},face(a){yaw=a}}
 host.frame(frame)
}
const ready=init().catch(e=>{$('p').textContent='Unable to load the forest.';throw e})
// Position and view, so a crossing can continue the same step in the next place.
function view(){
 const {p,wolf,lyra}=state,spot=o=>o&&{x:o.x,z:o.z}
 return {...spot(p),calm:!state.foes.some(f=>f.hp),yaw,pitch,face:p.yaw,wolf:spot(wolf),lyra:spot(lyra)}
}
function stand({x,z,face,...o}){
 Object.assign(state.p,{x,z,yaw:face});yaw=o.yaw;pitch=o.pitch
 // Sound and picture settings may have changed since this place was built.
 muted=host.muted
 if(quality!==host.quality){quality=host.quality;resize()}
 for(const k of ['wolf','lyra'])if(state[k]&&o[k])Object.assign(state[k],o[k],{yaw:face})
}
return {ready,scene,view,stand,enter,resume,menu,keys,get playing(){return playing},
 stop(){
  playing=false;keys.clear();audio?.close();audio=null
  window.onkeydown=window.onkeyup=window.onmouseup=window.onblur=window.onresize=document.onpointerlockchange=null
  canvas.onmousedown=canvas.onmousemove=canvas.oncontextmenu=null
 }}
}
