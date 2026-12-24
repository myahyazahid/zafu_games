import {villageBeds} from './village-beds.js'
import {edge,sparks} from './village-effects.js'
import {villageAudio} from './village-samples.js'
import * as T from 'three'
import {breathe} from './pace.js'
import {dialogue} from './dialogue.js'
import {filmSound,filmSounds} from './film-sounds.js'
import {threshold} from './threshold.js'
import {journey,aim} from './sanctuary-route.mjs'
import {sanctuary} from './sanctuary-art.js'
import {filmKit} from './film-kit.js'
import {ritual} from './sanctuary-ritual.js'
import {wolfArt} from './blade-wolf.js'
import {loadWolf} from './wolf.js'
import {bladePlayer} from './blade-art.js'
import {unpack} from './village-cast.js'
import {bearing,delta} from './blade-combat.mjs'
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
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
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
let settle=0,lastBar,lastLife,map,state,hero,playing=false,frozen=false,yaw=0,pitch=.24,acc=0,feedback=0,muted=host.muted,audio
const keys=new Set(),step=1/120
const fx=sparks(scene),trail=edge(scene,0x2fe7ff),base=new T.Vector3(),tip=new T.Vector3()
let cue,edgeMesh,record,beds,bedClock=0
function sound(name,heavy=false){
 if(muted)return
 if(record)record(name,heavy)
 else cue?.(name,heavy)
}
let companion,details
function mixAt(s){
 return {forest:.05,fire:.28,village:s.phase==='film'?.41:.7,threat:+s.foes.some(f=>f.hp&&(f.wind||f.enraged))}
}
function speak(actor,action){
 if(actor.role==='wolf')return
 const role=actor===state.p?'zafu':actor.role==='caster'?'raider':actor.role
 sound('voice',{role,action})
}
function event(name,obj,i,source){
 if(name==='awaken'){save('Guardian');keys.clear();yaw=0;say('Strike the body or a glowing wrist.');return}
 if(name==='eclipse'){save('Eclipse');say('Watch the return swing.');sound('slam',true);return}
 if(name==='listen'){talk.say('V05-P20-1');return}
 if(name==='whistle'){if(audio&&!muted)whistle(audio,i);return}
 if(name==='ready'){say('The wolf has its arm. Strike the ring!');sound('bind');return}
 if(name==='vault'){talk.clear();sound('dash');return}
 if(name==='split'){fx.burst('parry',obj,state.p);sound('kill');return}
 if(name==='breach'){save('Broken Altar');keys.clear();yaw=0;pitch=.24;talk.say('V05-P21-1');sound('slam',true);return}
 if(name==='slam'){sound('slam',true);return}
 if(name==='wrist'){fx.burst('parry',obj,state.p);sound('parry');say('Wrist struck  ·  Guard weakened');return}
 if(name==='rush'||name==='assist'){sound('dash');fx.burst('parry',obj,state.p);return}
 if(name==='cut')speak(obj,i===4||i===6?'heavy':'attack')
 if(name==='hurt')speak(obj,'hit')
 if(['hurt','break','parry','perfect','hit'].includes(name)){
  $('#status').textContent=({hurt:'Hit',break:'Staggered',parry:'Parry',perfect:'Perfect dodge',hit:state.combo+' × Spirit Blade'})[name]
  feedback=.64
 }
 fx.burst(name,obj,state.p)
 // Stagger fires before hit or parry. Play just the resolved contact.
 if(name==='break')return
 if(name==='tell'||name==='jump'||name==='clear')return
 if(name==='hit'&&obj.boss&&!obj.hp){state.impact=.19;fx.burst('parry',obj,state.p);sound('parry')}
 if(name==='hit'&&!obj.hp&&obj.role!=='wolf')return sound('kill')
 if(name==='hurt')return sound(name,source?.action)
 if(name==='cut'||name==='hit')return sound(name,i)
 sound(name,false)
}
const checkpointKey='zafu.chapter.v5.guardian.1'
let saved='',session=false,arrival=0
try{
 const record=host.store.getItem(checkpointKey)
 if(['Guardian','Eclipse','Broken Altar','complete'].includes(record))saved=record
}catch{session=true}
function save(route){
 saved=route
 try{host.store.setItem(checkpointKey,route)}catch{session=true}
}
// Voices, captions and film cues. Spoken lines are listed in film-lines.json.
const voices=['V05-P17-1','V05-P20-1','V05-P21-1']
const talk=dialogue($('#caption'),(name,heavy)=>filmSounds.includes(name)?audio&&!muted&&filmSound(audio,name):sound(name,heavy))
const say=talk.note
function start(checkpoint=''){
 arrival=0;talk.clear()
 bedClock=0;trail(-1);fx.draw(1);state=journey(event,checkpoint);if(checkpoint){talk.clear();save(checkpoint)}yaw=0;pitch=.24;acc=feedback=0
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
   cue=villageAudio(audio)
   villageBeds(audio).then(update=>{beds=update;update(mixAt(state))}).catch(console.error)
  }
 }catch{}
}
function menu(mode){
 document.body.classList.remove('film');playing=false;document.exitPointerLock?.();keys.clear();state.input("up");audio?.suspend()
 $('main').hidden=false;$('#hud').hidden=true
 $('h1').textContent=mode==='pause'?'Paused':mode==='end'?'The Escape':mode==='death'?'Fallen':'The Hollow Guardian'
 $('p').textContent=mode==='pause'?'Mouse or arrow keys to turn · M for sound · Hold your strike to charge':mode==='end'?'Guardian defeated  ◆  The tether is broken  ◆  '+Math.floor(state.time)+' seconds':mode==='death'?'Jump the sweep. Dodge across the cracks.':'Break the tether before it consumes Lyra.'
 const row=$('#buttons');row.replaceChildren()
 function option(label,action){const b=document.createElement('button');b.textContent=label;b.onclick=action;row.append(b,document.createElement('br'))}
 if(mode==='pause')option('Resume',resume)
 if(mode!=='end'&&saved&&saved!=='complete')option('Continue · '+saved,()=>{
  start(saved);resume()
 })
 option(mode==='title'?'Enter the sanctuary':'Restart sanctuary',()=>{save('');start();resume()})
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
 let before=state.film||0
 if(state.phase==='film'&&talk.skip(keys.has('Space'),dt))state.input('skip')
 const walking=state.phase==='enter'
 state.tick(dt)
 if(walking&&state.phase==='film'){yaw=0;pitch=.24;before=0}
 if(!state.freeze){
  state.impact=Math.max(0,(state.impact||0)-dt)
  // The final part of the windup follows the simulation, so interrupted
  // windups do not leave a delayed audio event behind.
  for(const f of state.foes){
   const ready=f.wind>0&&f.wind<=.25
   if(ready&&!f.voiced)sound('guard')
   f.voiced=ready
   if(!f.wind||f.wind>.16){f.swish=false;continue}
   if(!f.swish){
    f.swish=true
    sound('enemy',f.action==='hammer'?'punch':f.kind?'crush':'sweep')
   }
  }
 }
 const p=state.p

 if((bedClock-=dt)<=0){
  bedClock=.08
  if(beds)beds({...mixAt(state),voice:talk.speaking})
 }
 feedback-=dt
 if(state.phase==='film')talk.film('CS04',before,state.film)
 else talk.tick(dt)
 if(!p.hp)menu('death')
 else if(state.result==='Escape'&&host.open()){arrival=host.campaign?.001:1.7;if(!host.campaign)p.run=0;save('complete')}
}
function draw(dt){
 const {p,time}=state
 const h=0
 const rage=state.boss.enraged
 scene.fog.color.setHex(rage?0x52202c:0x302643)
 scene.background.copy(scene.fog.color)
 scene.fog.density=.036
 fill.intensity=1.3;sun.intensity=1.75;rim.intensity=1.33
 bounce.position.set(p.x+.8,2.3,p.z+1.36)
 map(state,sun)
 settle=state.phase==='enter'?Math.max(0,settle-dt*.5):0
 const wide=settle*settle*(3-2*settle)
 const target=new T.Vector3(p.x+(.55-.19*wide)*Math.cos(yaw),1.85-.59*wide+p.y*.53,p.z+(.55-.19*wide)*Math.sin(yaw))
 const ray=new T.Vector3(-Math.sin(yaw),Math.tan(pitch),Math.cos(yaw)).normalize()
 let arm=6.28-1.66*wide
 for(let d=.2;d<arm;d+=.15){
  const z=target.z+ray.z*d,x=target.x+ray.x*d
  if(state.phase==='escape'&&z<-10.6&&Math.abs(x)<2.8)continue
  if(state.phase==='enter'&&z>10.6&&z<25.4&&Math.abs(x)<2.55)continue
  if(Math.hypot(x,z)>11.86){arm=Math.max(.74,d-.21);break}
 }
 if(arm<3.45&&state.phase!=='escape'){
  const back=1-arm/3.45
  target.y+=back*.62
  ray.y+=back*.12
  arm=Math.max(arm,1.02)
 }
 const shock=state.impact||0
 target.y+=shock*.43*Math.sin(shock*81)
 camera.position.copy(target).addScaledVector(ray,Math.max(.32,arm-.06))
 camera.lookAt(target)
 p.floor=h
 hero(p,dt,time);// Until the film begins, the arena holds its first pose.
 details(state.phase==='enter'?{...state,phase:'film',film:0,waiting:true}:state,camera,dt);companion(state,dt,camera,false)
 const a=p.attack
 if(a&&a.t>=a.contact*.36&&a.t<a.contact+.105){
  edgeMesh.localToWorld(base.set(0,.38,0));edgeMesh.localToWorld(tip.set(0,1.6,0))
  trail(dt,base,tip,p.power)
 }else trail(dt)
 fx.draw(dt)
 const goal=aim(state)
 const {phase,boss:f,film:t}=state
 $('#zone').textContent=phase==='escape'?'THE ESCAPE':'THE SANCTUARY'
 $('#title').textContent=''
 $('#hint b').style.transform='rotate('+(Math.atan2(goal.x-p.x,p.z-goal.z)-yaw)+'rad)'
 $('#hint span').textContent=phase==='escape'?'Cross the broken altar':phase==='enter'?'Enter the sanctuary':'Defeat the Hollow Guardian'
 const bar=phase==='play'?'THE HOLLOW GUARDIAN<i style="width:'+100*f.hp/f.max+'%"></i>':''
 const tell={sweep:'Jump the sweep',reverse:'Reverse sweep  ·  Jump',hammer:'Dodge the fist',fracture:'Dash sideways',hook:'Parry the hook'}
 const cue=phase==='listen'?'Release attack  ·  '+state.pulses+' / 2':phase==='opening'?'J / LMB   Split the ring':f.wind?tell[f.action]:f.exposed?'Strike the '+(f.side==='L'?'left':'right')+' wrist':f.stun?'Staggered  ·  Strike now':'E  Wolf Dash  '+(p.wolfCD?p.wolfCD.toFixed(1):'◆')+'     ·     R  Eclipse  '+(p.power?'◆':p.meter+'%')
 $('#skills').textContent=cue
 if(bar!==lastBar){$('#hunt').innerHTML=bar;lastBar=bar}
 const life=`Zafu<small>${p.hp} / ${p.maxHp} HP</small><i style="--fill:${100*p.hp/p.maxHp}%"></i><i style="--fill:${Math.round(p.energy)}%"></i>`
 if(lastLife!==life){$('#life').innerHTML=life;lastLife=life}
 const film=phase==='film'
 document.body.classList.toggle('film',film&&playing)
 $('#foot').hidden=film||phase==='vault';$('#skills').hidden=film||phase==='vault'||phase==='escape'||phase==='enter'
 if(feedback<=0)$('#status').textContent=session?'Session only':''
 renderer.render(scene,camera)
}
const controls={Enter:"skip",KeyE:'wolf',Tab:"lock",KeyJ:'slash',KeyK:'guard',KeyQ:'bind',KeyR:'power',ShiftLeft:'dash',ShiftRight:'dash',Space:'jump'}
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
 const [level,player,blade,guardian,hook,model]=await Promise.all([sanctuary(scene,shade),parse(heroData),parse(crystalData),parse(bossData),parse(hookData),loadWolf()])
 await breathe()
 await Promise.all([threshold(scene,4,'start',shade),threshold(scene,5,'end',shade)])
 const mesh=(parent,g,color)=>{const o=new T.Mesh(g,new T.MeshBasicMaterial({color}));parent.add(o);return o}
 await breathe()
 companion=await wolfArt(scene,mesh,shadow,model,-1)
 await breathe()
 const lyra=await parse(lyraData)
 await breathe()
 map=level;hero=bladePlayer(scene,player,blade,shadow);edgeMesh=scene.getObjectByName('Crystal Elemental Sword')
 await breathe()
 details=ritual(scene,shadow,shade,guardian,hook,lyra,player.scene,await filmKit('relic'))
 enter();draw(.016);
 await host.warm(scene,camera)
 if(!host.campaign)menu('title')
 if(TEST_BUILD)window.qa={voices:()=>talk.ready.length,aim,scene,villageBeds,mixAt,get bedsReady(){return !!beds},get audioState(){return audio?.state},villageAudio,listen(fn){record=fn},start,resume,draw,tick,keys,camera,map,renderer,get state(){return state},get playing(){return playing},
  freeze(v){frozen=v},face(a){yaw=a}}
 host.frame(frame)
}
const ready=init().catch(e=>{$('p').textContent='Unable to load the sanctuary.';throw e})
// Position and view, so a crossing can continue the same step in the next place.
function view(){
 const {p,wolf,lyra}=state,spot=o=>o&&{x:o.x,z:o.z}
 return {...spot(p),calm:!state.foes.some(f=>f.hp),yaw,pitch,face:p.yaw,wolf:spot(wolf),lyra:spot(lyra)}
}
function stand({x,z,face,...o}){
 Object.assign(state.p,{x,z,yaw:face});yaw=o.yaw;pitch=o.pitch
 settle=1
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
// Reuse the two existing Silent Village calls on the G06 pulse clock.
function whistle(audio,beat){
  const now=audio.currentTime,o=audio.createOscillator(),g=audio.createGain()
  o.frequency.setValueAtTime(950,now);o.frequency.linearRampToValueAtTime(beat===2?1150:1280,now+.16)
  g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(.035,now+.04);g.gain.exponentialRampToValueAtTime(.0001,now+.21)
  o.connect(g).connect(audio.destination);o.start(now);o.stop(now+.23)
}
}
