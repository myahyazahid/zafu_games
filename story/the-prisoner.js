import {villageBeds} from './village-beds.js'
import {edge,sparks} from './village-effects.js'
import {villageAudio} from './village-samples.js'
import * as T from 'three'
import {filmKit} from './film-kit.js'
import {breathe} from './pace.js'
import {dialogue} from './dialogue.js'
import {filmSound,filmSounds} from './film-sounds.js'
import {threshold} from './threshold.js'
import {passed} from './threshold-route.mjs'
import {journey,open,aim,floor,near,region} from './prison-route.mjs'
import {prison} from './prison-block.js'
import {rescue} from './prison-rescue.js'
import {executionerArt} from './executioner-art.js'
import {strikes} from './executioner.mjs'
import {fangArt} from './spectral-fang.js'
import {bladePlayer} from './blade-art.js'
import {prisonCast,unpack} from './village-cast.js'
import {bearing,delta} from './blade-combat.mjs'
import {foeCast} from './foe-cast.js'
import {foeCue,nameOf} from './foes.mjs'
// One mounted chapter. The host owns the page, renderer, audio device, save slot and
// what follows the exit, so the same code runs alone (solo.js) and in campaign.js.
export default function chapter(host){
const clamp=T.MathUtils.clamp
const $=s=>(host.page||document).querySelector(s),canvas=host.renderer.domElement,scene=new T.Scene()
const camera=new T.PerspectiveCamera(51,16/9,.045,90)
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
scene.background=new T.Color(0x16262f)
scene.fog=new T.FogExp2(0x16262f,.03)
const sun=new T.DirectionalLight(0xa9cdea,1.3)
sun.position.set(5,34,9);sun.target.position.set(0,0,-3)
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-15,right:15,bottom:-15,top:15,near:4,far:44})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.04;sun.shadow.bias=-.0004
sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
const fill=new T.HemisphereLight(0x9cc3d8,0x4a3f3a,.9)
const rim=new T.DirectionalLight(0x9fd6ff,.9);rim.position.set(2,6,-7)
const bounce=new T.PointLight(0x91deff,4,4.6)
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
// Sparks appear at the height of the floor they fight on.
const spark=(name,o,p=state.p)=>{const lift=o.at??(o.y||0)+floor(o.x,o.z);fx.burst(name,{x:o.x,z:o.z,y:lift},{x:p.x,z:p.z,y:o.at??p.y+floor(p.x,p.z)})}
// The first look down at Lyra: the view leans to her for a moment. Any turn of the camera ends it.
let glance=9
let cue,edgeMesh,record,beds,bedClock=0
function sound(name,heavy=false){
 if(muted)return
 if(record)record(name,heavy)
 else cue?.(name,heavy)
}
let details,boss,fang,water
function mixAt(s){
 // Wind falls down the well. Closed rooms keep only their fires.
 const wide=['stairs','gallery','balcony','arena','cell'].includes(s.on)
 water.gain.setTargetAtTime(s.on==='stairs'?.11:wide?.06:.02,audio.currentTime,.31)
 return {forest:s.on==='stairs'?.2:.03,fire:s.on==='corridor'?.1:.26,village:wide?.8:.5,threat:+s.foes.some(f=>f.hp&&f.wind)}
}
function streams(){
 const buf=audio.createBuffer(1,48000,24000),v=buf.getChannelData(0)
 let low=0
 for(let i=0;i<v.length;i++)v[i]=low=.74*low+.26*(Math.random()*2-1)
 const noise=audio.createBufferSource();noise.buffer=buf;noise.loop=true
 water=audio.createGain();water.gain.value=0;noise.connect(water).connect(audio.destination);noise.start()
}
function speak(actor,action){
 const role=actor===state.p?'zafu':actor.role==='caster'?'raider':actor.role
 sound('voice',{role,action})
}
function event(name,obj,i,source){
 if(foeCue(name,obj,sound))return
 if(name==='protest'){talk.say('V09-P25-1');glance=0;return}
 if(name==='block'){save('Cell Block');say('Cell Block  ·  Checkpoint saved');return}
 if(name==='medical'){sound('breath');return}
 if(name==='jailer')return
 if(name==='yard'){save('Axe Hall');say('Axe Chamber  ·  Checkpoint saved');return}
 if(name==='executioner'){sound('guard',true);return}
 if(name==='pillar'){sound('slam',true);return}
 if(name==='axe'){sound('guard',true);return}
 if(name==='strike'){boss?.cue(name,obj);speak(obj,'attack');return}
 if(name==='swing'){sound('enemy',obj.action);if(obj.act.id==='charge')sound('dash');return}
 if(name==='hook'){sound('bind');return}
 if(name==='clank'){sound('parry');spark('parry',obj);return}
 if(name==='caught'){sound('bind',true);return}
 if(name==='stuck'){sound('slam',true);boss?.cue(name,obj);return}
 if(name==='crash'){sound('slam',true);sound('break');boss?.cue(name,obj);return}
 if(name==='cord'){sound('guard');return}
 if(name==='loose'){sound('bind',true);return}
 if(name==='drop'){sound('slam',true);sound('kill');boss?.cue(name,obj);return}
 if(name==='clearCell'){save('Lyra');sound('bind');return}
 if(name==='reach'){keys.clear();talk.say('V09-P27-1');sound('guard');return}
 if(name==='snap'){sound('parry');sound('bind');save('Reunion');spark('parry',{x:-.2,z:-14.44,at:-1.1},{x:-.3,z:-14.3});return}
 if(name==='reunion'){keys.clear();return}
 if(name==='together'){keys.clear();yaw=0;pitch=.22;save('Ancient Corridor');if(skipped){skipped=false;say('Lyra was looking for a cure. The Captain used her blood to open the seal.')}return}
 if(name==='shield'||name==='stone'){
  if(name==='shield'){$('#status').textContent='Guarded';feedback=.64}
  spark('parry',obj,state.p);sound('parry');return
 }
 if(name==='rush'||name==='sync'||name==='assist'){sound(name==='rush'?'dash':'bind');spark('parry',obj,state.p);return}
 if(name==='cut')speak(obj,i===4||i===6?'heavy':'attack')
 if(name==='hit'||name==='hurt')speak(obj,'hit')
 if(['hurt','break','parry','perfect','hit'].includes(name)){
  $('#status').textContent=({hurt:'Hit',break:'Staggered',parry:'Parry',perfect:'Perfect dodge',hit:state.combo+' × Spirit Blade'})[name]
  feedback=.64
 }
 spark(name,obj,state.p)
 // Stagger fires before hit or parry. Play just the resolved contact.
 if(name==='break')return
 if(name==='tell'||name==='fall'&&!obj.hp)return
 if(name==='hit'&&!obj.hp)return sound('kill')
 if(name==='hurt')return sound(name,source?.action)
 if(name==='cut'||name==='hit')return sound(name,i)
 sound(name,obj.role==='raider')
}
const checkpointKey='zafu.chapter.v6.prison.1'
let saved='',session=false,arrival=0
try{
 const record=host.store.getItem(checkpointKey)
 if(['Cell Block','Axe Hall','Lyra','Reunion','Ancient Corridor','complete'].includes(record))saved=record
}catch{session=true}
function save(route){
 saved=route
 try{host.store.setItem(checkpointKey,route)}catch{session=true}
}
// Voices, captions and film cues. Spoken lines are listed in film-lines.json.
const voices=['V09-P25-1','V09-P27-1',...Array.from({length:12},(_,i)=>'V09-P28-'+(i+1))]
let skipped=false
const talk=dialogue($('#caption'),(name,heavy)=>filmSounds.includes(name)?audio&&!muted&&filmSound(audio,name):sound(name,heavy))
const say=talk.note
function start(checkpoint=''){
 arrival=0;talk.clear()
 glance=9;bedClock=0;trail(-1);fx.draw(1);state=journey(event,checkpoint);yaw=state.stage===2?Math.PI-state.p.yaw:state.stage===1?Math.PI-state.p.yaw:0;pitch=.24;skipped=false;acc=feedback=0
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
   // Making the beds takes a frame of its own. It waits until the walk in from chapter 3 is on screen.
   const device=audio;setTimeout(()=>{if(device.state!=='closed')villageBeds(device).then(update=>{beds=update;update(mixAt(state))}).catch(console.error)},500)
  }
 }catch{}
}
function menu(mode){
 document.body.classList.remove('film');playing=false;document.exitPointerLock?.();keys.clear();state.p.held=false;audio?.suspend()
 $('main').hidden=false;$('#hud').hidden=true
 $('h1').textContent=mode==='pause'?'Paused':mode==='end'?'Mirror Hall':mode==='death'?'Fallen':'The Prisoner'
 $('p').textContent=mode==='pause'?'Mouse or arrow keys to turn · M for sound · Hold your strike to charge':mode==='end'?'Lyra freed  ◆  '+Math.floor(state.time)+' seconds':mode==='death'?'His axe is heavy. Move while it is stuck.':'The blue medicine leads down. Lyra is somewhere below.'
 const row=$('#buttons');row.replaceChildren()
 function option(label,action){const b=document.createElement('button');b.textContent=label;b.onclick=action;row.append(b,document.createElement('br'))}
 if(mode==='pause')option('Resume',resume)
 if(mode!=='end'&&saved&&saved!=='complete')option('Continue · '+saved,()=>{
  start(saved);resume()
 })
 option(mode==='title'?'Enter the prison':'Restart prison',()=>{save('');start();resume()})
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
 const before=state.film||0
 if(state.phase==='film'&&talk.skip(keys.has('Space'),dt)){skipped=state.film<33;state.input('skip')}
 state.tick(dt)
 if(!state.freeze){
  state.impact=Math.max(0,(state.impact||0)-dt)
  // The final part of the windup follows the simulation, so interrupted
  // windups do not leave a delayed audio event behind.
  for(const f of state.foes){
   if(f.boss)continue
   const drop=f.entering
   const ready=drop?drop.t>.31:f.wind>0&&f.wind<=(f.role==='raider'?.36:.22)
   if(ready&&!f.voiced)speak(f,'attack')
   f.voiced=ready
   if(!f.wind||f.wind>.16){f.swish=false;continue}
   if(!f.swish){
    f.swish=true
    sound('enemy',f.role==='caster'?'scratch':f.action)
   }
  }
 }
 const p=state.p

 if((bedClock-=dt)<=0){
  bedClock=.08
  if(beds)beds({...mixAt(state),voice:talk.speaking})
 }
 feedback-=dt
 if(state.phase==='film')talk.film('CS02',before,state.film)
 else talk.tick(dt)
 if(!p.hp)menu('death')
 else if(state.stage===4&&passed(3,p)&&host.open()){arrival=host.campaign?.001:1.7;if(!host.campaign)p.run=0;save('complete')}
}
function draw(dt){
 const {p,time}=state
 const h=p.floor=floor(p.x,p.z),on=state.on=region(p.x,p.z)
 // Air and light of each place. Values glide, so a door never flashes.
 const mood=moods[on],k=look?1-Math.exp(-dt*2.6):1
 look??={fog:new T.Color(mood[0]),near:mood[1],fill:mood[2],sun:mood[3],rim:mood[4],y:h}
 look.fog.lerp(tone.setHex(mood[0]),k);look.near+=(mood[1]-look.near)*k;look.fill+=(mood[2]-look.fill)*k;look.sun+=(mood[3]-look.sun)*k;look.rim+=(mood[4]-look.rim)*k
 // Steps are walked one by one. The camera glides over them.
 look.y=Math.abs(h-look.y)>2?h:look.y+(h-look.y)*(1-Math.exp(-dt*13))
 scene.fog.color.copy(look.fog);scene.background.copy(look.fog);scene.fog.density=look.near
 fill.intensity=look.fill;sun.intensity=look.sun;rim.intensity=look.rim
 bounce.position.set(p.x+.8,h+2.3,p.z+1.36)
 // Close to a wall on his right, the view moves back over his head.
 let lean=.36;while(lean>0&&!open(p.x+lean*Math.cos(yaw),p.z+lean*Math.sin(yaw),.2,state))lean-=.06
 side+=(Math.max(0,lean)-side)*(1-Math.exp(-dt*9));if(lean<side)side=Math.max(0,lean)
 const target=new T.Vector3(p.x+side*Math.cos(yaw),1.28+look.y+p.y*.77,p.z+side*Math.sin(yaw))
 const from=yaw+swerve,ray=new T.Vector3(-Math.sin(from),Math.tan(pitch),Math.cos(from)).normalize()
 // Room for a tall enemy: the camera steps back while the Executioner is near.
 const wide=state.boss?.hp>0?5.5:4.62;reach+=(wide-reach)*(1-Math.exp(-dt*2))
 const free=a=>{for(let d=.12;d<reach;d+=.12)if(!open(target.x-Math.sin(a)*Math.cos(pitch)*d,target.z+Math.cos(a)*Math.cos(pitch)*d,.2,state))return Math.max(.35,d-.2);return reach}
 let arm=free(from)
 // A pillar right behind him would push the camera into his hair. It looks past the pillar instead.
 {let want=0
  if(free(yaw)<2.4){let best=free(yaw);for(const a of [.3,-.3,.55,-.55,.8,-.8]){const l=free(yaw+a);if(l>best+.5){best=l;want=a;if(l>2.8)break}}if(swerve&&Math.sign(want)!==Math.sign(swerve)&&free(yaw+Math.sign(swerve)*Math.abs(want))>2.4)want=Math.sign(swerve)*Math.abs(want)}
  swerve+=(want-swerve)*(1-Math.exp(-dt*7))}
 // Under low vaults and on stairs the floor or roof stops it.
 const under=floor(target.x+ray.x*arm,target.z+ray.z*arm)
 if(target.y+ray.y*arm<under+.25&&ray.y<0)arm=Math.max(.35,(target.y-under-.25)/-ray.y)
 if(state.phase==='play'&&camera.fov!==51&&glance>=4.2){camera.fov=51;camera.updateProjectionMatrix()}
 const shock=state.impact||0
 target.y+=shock*.43*Math.sin(shock*81)
 camera.position.copy(target).addScaledVector(ray,Math.max(.32,arm-.06))
 // With his back to a wall the camera climbs over his head and keeps looking at what is in front of him.
 const climb=state.phase==='play'?Math.max(0,1.7-arm):0
 camera.position.y+=climb*.75;target.x+=climb*2.2*Math.sin(from);target.z-=climb*2.2*Math.cos(from)
 {const f=floor(camera.position.x,camera.position.z)+.95;if(f-h<(on==='quarters'||on==='stairs'||on==='corridor'?7:3.6)&&camera.position.y<f)camera.position.y=f}
 // Walking down, the edge of the floor above would hide his legs. The camera rises until it sees over that edge.
 {let up=0;const feet=h+.3,c=camera.position
  if(state.phase==='play'&&(on==='quarters'||on==='stairs'))for(let k=.1;k<.95;k+=.06){const f=floor(p.x+(c.x-p.x)*k,p.z+(c.z-p.z)*k);if(f>h+.2&&f-h<7)up=Math.max(up,feet+(f+.04-feet)/k-c.y)}
  over+=(Math.min(1.5,up)-over)*(1-Math.exp(-dt*6));c.y+=over}
 camera.lookAt(target)
 if(glance<4.2&&state.phase==='play'&&p.hp){
  glance+=dt;const k=T.MathUtils.smoothstep(glance,.1,1.3)*(1-T.MathUtils.smoothstep(glance,3,4.2)),l=state.lyra
  const d=Math.hypot(l.x-p.x,l.z-p.z);aside.position.set(p.x+(l.x-p.x)/d*.9,h+2.6,p.z+(l.z-p.z)/d*.9);aside.lookAt(l.x,1.7,l.z)
  camera.position.lerp(aside.position,k);camera.quaternion.slerp(aside.quaternion,k);camera.fov=51-35*k;camera.updateProjectionMatrix()
 }
 hero(p,dt,time);guards(state,dt,camera);guests(state,dt,camera);boss(state,dt,camera);details(state,camera,dt);fang(state,dt)
 map(state,sun,camera)
 const a=p.attack
 if(a&&a.t>=a.contact*.36&&a.t<a.contact+.105){
  edgeMesh.localToWorld(base.set(0,.38,0));edgeMesh.localToWorld(tip.set(0,1.6,0))
  trail(dt,base,tip,p.power)
 }else trail(dt)
 fx.draw(dt)
 const goal=aim(state)
 $('#zone').textContent='A E T H E R I A'
 $('#title').textContent=places[on]
 $('#hint b').style.transform='rotate('+(Math.atan2(goal.x-p.x,p.z-goal.z)-yaw)+'rad)'
 $('#hint span').textContent=state.stage===4?'Follow the corridor.':'Free Lyra.'
 const enemy=goal.hp?goal:null
 const bar=enemy?(nameOf(enemy)||(enemy.boss?'THE EXECUTIONER':'PRISON GUARD'))+'<i style="width:'+100*enemy.hp/enemy.max+'%"></i>':''
 $('#skills').textContent='E  Spectral Fang  '+(p.wolfCD?p.wolfCD.toFixed(1):'◆')+'     ·     '+'R  Eclipse  '+(p.power?'◆':p.meter+'%')
 if(bar!==lastBar){$('#hunt').innerHTML=bar;lastBar=bar}
 const life=`Zafu<small>${p.hp} / ${p.maxHp} HP</small><i style="--fill:${100*p.hp/p.maxHp}%"></i><i style="--fill:${Math.round(p.energy)}%"></i>`
 if(lastLife!==life){$('#life').innerHTML=life;lastLife=life}
 const film=state.phase==='film',t=state.film
 document.body.classList.toggle('film',film&&playing)
 $('#foot').hidden=state.phase!=='play';$('#skills').hidden=state.phase!=='play'
 if(feedback<=0)$('#status').textContent=state.phase!=='play'?'':near(state)?'F  ·  Free Lyra':session?'Session only':''
 renderer.render(scene,camera)
}
const controls={KeyF:"free",Enter:"skip",KeyE:'wolf',Tab:"lock",KeyJ:'slash',KeyK:'guard',KeyQ:'bind',KeyR:'power',ShiftLeft:'dash',ShiftRight:'dash',Space:'jump'}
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
canvas.onmousemove=e=>{if(playing){if(Math.abs(e.movementX)>5)state.p.lock=null;if(Math.abs(e.movementX)+Math.abs(e.movementY)>14&&glance<3)glance=3;yaw+=e.movementX*.005;pitch=clamp(pitch+e.movementY*.003,-.18,.74)}}
// Fog colour and density, then sky light, moon and rim light.
const moods={
 stairs:[0x33302f,.034,.95,.3,.7],gallery:[0x1b3340,.022,.95,1.15,1],balcony:[0x1b3340,.024,.95,1.05,1],
 quarters:[0x33241c,.03,.85,.1,.6],block:[0x15242b,.045,.8,.1,.8],blood:[0x1a282b,.036,.9,.1,.8],
 arena:[0x1a313d,.028,.9,1.25,1.1],cell:[0x1a313d,.028,.95,1.1,1.1],corridor:[0x14262f,.04,.85,.1,1]
}
const places={stairs:'Temple Stairway',gallery:'Upper Prison Gallery',balcony:'Broken Balcony',quarters:'Guard Quarters',block:'Lower Cell Block',blood:'Blood Extraction Room',arena:'Axe Chamber',cell:'The Prisoner',corridor:'Ancient Corridor'}
const tone=new T.Color(),aside=new T.PerspectiveCamera();let look=null,reach=4.62,swerve=0,over=0,side=.36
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
 const [level,player,blade,squad]=await Promise.all([prison(scene,shade),parse(heroData),parse(crystalData),prisonCast(scene,shadow)])
 await breathe()
 await Promise.all([threshold(scene,2,'start',shade),threshold(scene,3,'end',shade)])
 await breathe()
 const lyra=await parse(lyraData)
 await breathe()
 guests=await foeCast(scene,shadow,{minotaur:foeData.minotaur})
 await breathe()
 boss=await executionerArt(scene,shadow,level.mats,player.scene)
 fang=fangArt(scene)
 scene.traverse(o=>{if(o.isSkinnedMesh)o.castShadow=false})
 await breathe()
 map=level;hero=bladePlayer(scene,player,blade,shadow);guards=squad;edgeMesh=scene.getObjectByName('Crystal Elemental Sword')
 await breathe()
 details=rescue(scene,player.scene,lyra.scene,edgeMesh,shadow,level.kit.relic)
 enter();draw(.016);
 await host.warm(scene,camera)
 if(!host.campaign)menu('title')
 if(TEST_BUILD)window.qa={T,strikes,pose(dt){boss(state,dt,camera)},get boss(){return boss},side(f,a=.9,d=4.6,h=1.7){draw(1/60);camera.position.set(f.x+d*Math.cos(a),h,f.z+d*Math.sin(a));camera.lookAt(f.x,1.35,f.z);const l=fill.intensity;fill.intensity=window.studio?5:l;renderer.render(scene,camera)},voices:()=>talk.ready.length,aim,near,floor,scene,villageBeds,mixAt,get bedsReady(){return !!beds},get audioState(){return audio?.state},villageAudio,listen(fn){record=fn},start,resume,draw,tick,keys,camera,map,renderer,get state(){return state},get playing(){return playing},
  freeze(v){frozen=v;look=null},face(a){yaw=a},tilt(a){pitch=a}}
 host.frame(frame)
}
const ready=init().catch(e=>{$('p').textContent='Unable to load the prison.';throw e})
// Position and view, so a crossing can continue the same step in the next place.
function view(){
 const {p,lyra}=state,spot=o=>o&&{x:o.x,z:o.z}
 return {...spot(p),hp:p.hp,calm:state.stage===4&&state.phase==='play',yaw,pitch,face:p.yaw,lyra:spot(lyra)}
}
function stand({x,z,face,...o}){
 Object.assign(state.p,{x,z,yaw:face,hp:o.hp||state.p.hp});yaw=o.yaw;pitch=o.pitch
 // Sound and picture settings may have changed since this place was built.
 muted=host.muted
 if(quality!==host.quality){quality=host.quality;resize()}
 look=null
}
return {ready,scene,view,stand,enter,resume,menu,keys,get playing(){return playing},
 stop(){
  playing=false;keys.clear();audio?.close();audio=null
  window.onkeydown=window.onkeyup=window.onmouseup=window.onblur=window.onresize=document.onpointerlockchange=null
  canvas.onmousedown=canvas.onmousemove=canvas.oncontextmenu=null
 }}
}
