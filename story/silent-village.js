import {villageBeds,mixAt} from './village-beds.js'
import {edge,sparks} from './village-effects.js'
import {villageAudio} from './village-samples.js'
import * as T from 'three'
import {breathe} from './pace.js'
import {dialogue} from './dialogue.js'
import {filmSound,filmSounds} from './film-sounds.js'
import {threshold} from './threshold.js'
import {passed} from './threshold-route.mjs'
import {district,elevation} from './silent-district.js'
import {bladePlayer} from './blade-art.js'
import {villageCast,unpack} from './village-cast.js'
import {foeCast} from './foe-cast.js'
import {foeCue} from './foes.mjs'
import {bearing,delta} from './blade-combat.mjs'
import {clamp} from './journey-map.mjs'
import {open} from './pass-route.mjs'
import {opening} from './opening.js'
import {filmKit} from './film-kit.js'
import {wreck} from './opening-set.js'
import {films} from './film-cues.js'
// One mounted chapter. The host owns the page, renderer, audio device, save slot and
// what follows the exit, so the same code runs alone (solo.js) and in campaign.js.
export default function chapter(host){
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
let lastLife,map,state,hero,guards,guests,playing=false,frozen=false,yaw=0,pitch=.24,acc=0,feedback=0,muted=host.muted,audio
const keys=new Set(),step=1/120
const fx=sparks(scene),trail=edge(scene,0x2fe7ff),base=new T.Vector3(),tip=new T.Vector3()
let cue,edgeMesh,record,beds,bedClock=0
function sound(name,heavy=false){
 if(muted)return
 if(record)record(name,heavy)
 else cue?.(name,heavy)
}
function speak(actor,action){
 const role=actor===state.p?'zafu':actor===state.locals[0]?'villager':actor===state.locals[1]?'witch':actor.voice||actor.role
 sound('voice',{role,action})
}
function event(name,obj,i,source){
 if(foeCue(name,obj,sound))return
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
let saved='',session=false,windowBeat=false,whistle=false,arrival=0
try{
 const record=host.store.getItem(checkpointKey)
 if(['Village Road','Bell Gate','Bakery Yard','complete'].includes(record))saved=record
}catch{session=true}
function save(route){
 saved=route
 try{host.store.setItem(checkpointKey,route)}catch{session=true}
}
// Voices, captions and film cues. Spoken lines are listed in film-lines.json.
const voices=['V05-P01-1','V05-P01-2','V05-P01-3','V05-P02-1','V05-P03-1']
const talk=dialogue($('#caption'),(name,heavy)=>filmSounds.includes(name)?audio&&!muted&&filmSound(audio,name):sound(name,heavy))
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
// CS01 plays once, on a new story. Watching and skipping both end here, so the street,
// the objective and the save are the same.
let intro=null,film=null,debris
function wake(){
 film=null;document.body.classList.remove('film');$('#shade').style.opacity=0
 intro?.dispose(renderer);intro=null
 yaw=0;pitch=.24;save('Village Road');talk.note('Find Lyra. Follow the road out.')
}
function start(){
 film=intro?{t:0}:null;intro?.rewind()
 windowBeat=whistle=false;arrival=0;talk.clear()
 bedClock=0;trail(-1);fx.draw(1);state=map.start(event);yaw=0;pitch=.24;acc=feedback=0
}
function enter(){
 start()
 if(saved&&saved!=='complete'&&saved!=='Village Road'){map.restore(saved);windowBeat=whistle=true}
}
function resume(){
 keys.clear();playing=true;talk.mute(muted)
 if(!TEST_BUILD)canvas.requestPointerLock?.()?.catch(()=>{})
 $('main').hidden=true;$('#hud').hidden=false
 if(!muted)try{
  audio??=host.audio();audio.resume()
  talk.open(audio,voices)
  if(!cue){
   cue=villageAudio(audio)
   villageBeds(audio).then(update=>{beds=update;update(mixAt(state))}).catch(console.error)
  }
 }catch{}
}
function menu(mode){
 document.body.classList.remove('film');playing=false;document.exitPointerLock?.();keys.clear();state.p.held=false;audio?.suspend()
 $('main').hidden=false;$('#hud').hidden=true
 $('h1').textContent=mode==='pause'?'Paused':mode==='end'?'The Cursed Hunt':mode==='death'?'Fallen':'The Silent Village'
 $('p').textContent=mode==='pause'?'Mouse or arrow keys to turn · M for sound · Hold your strike to charge':mode==='end'?map.exit+'  ◆  No villagers killed  ◆  '+Math.floor(state.time)+' seconds':mode==='death'?'Dodge the wide swing or parry at contact.':'Lyra is gone. The road to the pass is burning.'
 const row=$('#buttons');row.replaceChildren()
 function option(label,action){const b=document.createElement('button');b.textContent=label;b.onclick=action;row.append(b,document.createElement('br'))}
 if(mode==='pause')option('Resume',resume)
 if(mode!=='end'&&saved&&saved!=='complete'&&saved!=='Village Road')option('Continue · Mountain Pass',()=>{enter();resume()})
 option(mode==='title'?'Enter the village':'Restart village',()=>{start();resume()})
 host.options(option,mode)
}
function steer(){
 const r=+keys.has('KeyD')-keys.has('KeyA'),f=+keys.has('KeyW')-keys.has('KeyS')
 state.steer(Math.PI-yaw-Math.atan2(r,f),!!(f||r),keys.has('KeyC'))
}
function tick(dt){
 if(!playing)return
 if(film){
  const before=film.t
  film.t=Math.min(films.CS01.length,film.t+dt)
  if(talk.skip(keys.has('Space'),dt)){wake();return}
  talk.film('CS01',before,film.t)
  if((bedClock-=dt)<=0){
   bedClock=.08
   const t=film.t,burn=T.MathUtils.smoothstep(t,40.7,42)
   if(beds)beds({village:t<29?.3:t<40.7?.55:.85,fire:t>32&&t<41?.12:burn*(t<46?1:.5),forest:t<32?.75:.1,threat:t>36.4&&t<41?.8:0,voice:talk.speaking})
  }
  if(film.t>=films.CS01.length)wake()
  return
 }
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
  if(beds)beds({...mixAt(state),voice:talk.speaking})
 }
 feedback-=dt
 talk.tick(dt)
 if(!windowBeat&&p.z<50){windowBeat=true;talk.say('V05-P02-1')}
 if(!whistle&&map.exit&&p.z<20&&!p.y&&!p.evade){
  whistle=true;save(map.exit);signal();talk.say('V05-P03-1')
 }
 if(!p.hp)menu('death')
 else if(passed(0,p)&&host.open()){arrival=host.campaign?.001:1.7;if(!host.campaign)p.run=0;save('complete')}
}
function draw(dt){
 debris.draw(performance.now()/1000)
 document.body.classList.toggle('film',!!film&&playing)
 if(film&&playing&&intro.draw(film.t,dt)){renderer.render(scene,camera);return}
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
  if(z<20&&!open(target.x+ray.x*d,37.5-z)){arm=Math.max(.35,d-.2);break}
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
 hero(p,dt,time);guards(state,dt,camera);guests(state,dt,camera)
 const a=p.attack
 if(a&&a.t>=a.contact*.36&&a.t<a.contact+.105){
  edgeMesh.localToWorld(base.set(0,.38,0));edgeMesh.localToWorld(tip.set(0,1.6,0))
  trail(dt,base,tip,p.power)
 }else trail(dt)
 fx.draw(dt)
 const pass=p.z<20
 const aim=p.z>22&&p.x< -4.8?[-7,21]:p.z>=20&&p.x< -2?[0,21]:p.z>13?[0,12.5]:p.z>10&&p.x<19?[20,12.5]:p.z> -12?[20,-12.5]:p.x>1?[0,-12.5]:[0,-41]
 $('#zone').textContent='A E T H E R I A'
 $('#title').textContent=arrival?'The Cursed Hunt':pass?'Mountain Pass':'The Silent Village'
 $('#hint b').style.transform='rotate('+(Math.atan2(aim[0]-p.x,p.z-aim[1])-yaw)+'rad)'
 $('#hint span').textContent=arrival?'Forest reached':pass?'Cross the pass':p.z<22?'Reach the pass':'Survive and leave the village'
 const life=`Zafu<small>${p.hp} / ${p.maxHp} HP</small><i style="--fill:${100*p.hp/p.maxHp}%"></i><i style="--fill:${Math.round(p.energy)}%"></i>`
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
  if(film){
   if(e.code==='Enter')wake()
   if(e.code!=='KeyM'){keys.add(e.code);return}
  }
  keys.add(e.code);steer()
  if(e.code==='KeyM'){muted=host.muted=!muted;talk.mute(muted);if(muted)audio?.suspend();else if(audio)audio.resume();else resume()}
  if(controls[e.code])state.input(controls[e.code])
 }
}
window.onkeyup=e=>{keys.delete(e.code);if(playing&&e.code==='KeyJ')state.input('up')}
document.onpointerlockchange=()=>{if(!TEST_BUILD&&!document.pointerLockElement&&playing)menu('pause')}
window.onblur=()=>{if(playing)menu('pause')}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onmousedown=e=>{if(playing&&!film)state.input(e.button===2?'guard':'slash')}
window.onmouseup=e=>{if(playing&&!e.button)state.input('up')}
canvas.onmousemove=e=>{if(playing&&!film){if(Math.abs(e.movementX)>5)state.p.lock=null;yaw+=e.movementX*.005;pitch=clamp(pitch+e.movementY*.003,-.05,.53)}}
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
 const [level,player,blade,squad]=await Promise.all([district(scene,shade),parse(heroData),parse(crystalData),villageCast(scene,shadow)])
 await breathe()
 await threshold(scene,0,'end',shade)
 await breathe()
 guests=await foeCast(scene,shadow)
 map=level;hero=bladePlayer(scene,player,blade,shadow);guards=squad;edgeMesh=scene.getObjectByName('Crystal Elemental Sword')
 const art=await filmKit('road','home','relic');await breathe();debris=wreck(art);scene.add(debris.root)
 if(!saved)intro=await opening(scene,camera,player,edgeMesh,map.kit,shade,shadow,{sun,fill,rim,bounce},art)
 if(host.campaign)enter();else start()
 draw(.016);
 await host.warm(scene,camera)
 if(!host.campaign)menu('title')
 if(TEST_BUILD)window.qa={voices:()=>talk.ready.length,scene,villageBeds,mixAt,get bedsReady(){return !!beds},get audioState(){return audio?.state},villageAudio,listen(fn){record=fn},start,resume,draw,tick,keys,camera,map,renderer,get state(){return state},get playing(){return playing},
  get film(){return film},seek(t){film.t=t},
  freeze(v){frozen=v},face(a){yaw=a}}
 host.frame(frame)
}
const ready=init().catch(e=>{$('p').textContent='Unable to load the village.';throw e})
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
