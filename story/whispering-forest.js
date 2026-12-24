import {villageBeds} from './village-beds.js'
import {edge,sparks} from './village-effects.js'
import {villageAudio} from './village-samples.js'
import * as T from 'three'
import {breathe} from './pace.js'
import {dialogue} from './dialogue.js'
import {threshold} from './threshold.js'
import {passed} from './threshold-route.mjs'
import {sees,journey,open,aim,floor,region,goals,checkpoints} from './forest-route.mjs'
import {grove} from './forest-grove.js'
import {eclipseCamp} from './forest-camp.js'
import {moonBasin} from './forest-shrine.js'
import {bondArt} from './forest-bond.js'
import {cataracts} from './forest-water.js'
import {wolfArt} from './blade-wolf.js'
import {loadWolf} from './wolf.js'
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
const camera=new T.PerspectiveCamera(51,16/9,.045,110)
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
scene.background=new T.Color(0x7f9fab)
scene.fog=new T.FogExp2(0x7f9fab,.026)
// Low evening sun from the front left. It draws the edges of trunks, fur and cloth.
const sun=new T.DirectionalLight(0xffcf94,3.2)
sun.position.set(-17,20,-9)
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-25,right:25,bottom:-25,top:25,near:.5,far:80})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.05;sun.shadow.bias=-.0004
sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
const fill=new T.HemisphereLight(0xb9d6ea,0x5d5a48,1.35)
const rim=new T.DirectionalLight(0xa9d4ff,.9);rim.position.set(5,7,8)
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
let cue,edgeMesh,record,beds,bedClock=0
function sound(name,heavy=false){
 if(muted)return
 if(record)record(name,heavy)
 else cue?.(name,heavy)
}
let fang,bond,wolves,camp,shrine,falls,water,air
function mixAt(s){
 // The river is heard from the bend on, and the falls of the basin and the canyon after it.
 const z=s.p.z,near=Math.exp(-(((z-19)/13)**2))+.55*Math.exp(-(((z+44)/14)**2))+.12*(z<-30)
 water.gain.setTargetAtTime(.26*Math.min(1,near),audio.currentTime,.31)
 return {forest:s.on==='canyon'?.45:1,fire:Math.max(0,1-Math.hypot(s.p.x+3.9,s.p.z-48)/13)*.6,village:s.phase==='contact'?.12:s.phase==='duel'?.8:.55,threat:+s.foes.some(f=>f.hp>0&&!f.far&&(f.awake!==false))}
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
const growl=(pitch,length)=>{if(!muted&&audio)air?.(pitch,length)}
function speak(actor,action){
 if(actor.role==='wolf'){growl(action==='attack'?83:132,.34);return}
 const role=actor===state.p?'zafu':actor.voice||actor.role
 sound('voice',{role,action})
}
function event(name,obj,i,source){
 if(foeCue(name,obj,sound))return
 if(name==='save'){save(i);return}
 if(name==='goal'){if(started)say(goals[i]);return}
 if(name==='claws'){birds.t=0;talk.say('V09-P17-1');sound('dash');return}
 if(name==='glimpse'){growl(150,.9);return}
 if(name==='camp'||name==='quiet')return
 if(name==='medicine'){talk.say('V09-P18-1');return}
 if(name==='shade'){sound('dash');return}
 if(name==='archer'){sound('guard');return}
 if(name==='sight'){sound('guard');return}
 if(name==='howl'){growl(178,.7);return}
 if(name==='intercept'){sound('slam',true);sound('break');spark('parry',{x:obj.x,z:obj.z,at:4.2});return}
 if(name==='landed'){sound('slam');return}
 if(name==='saved'){talk.say('V09-P19-1');return}
 if(name==='curse'){talk.say('V09-P19-2');growl(96,.8);return}
 if(name==='duel'){growl(74,1.1);return}
 if(name==='stance'){growl(i>1?64:92,.9);return}
 if(name==='freed'){sound('bind');growl(120,1.2);return}
 if(name==='known'){talk.say('V09-P20-1');return}
 if(name==='unlock'){sound('power');return}
 if(name==='asked'){talk.say('V09-P20-2');return}
 if(name==='nofang'){$('#status').textContent='No target';feedback=.7;return}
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
 if(name==='hit'&&!obj.hp&&obj.role!=='wolf')return sound('kill')
 if(name==='hurt')return sound(name,source?.action)
 if(name==='cut'||name==='hit')return sound(name,i)
 sound(name,obj.role==='raider')
}
const checkpointKey='zafu.chapter.v6.forest.1'
let saved='',session=false,arrival=0
try{
 const record=host.store.getItem(checkpointKey)
 if([...checkpoints.slice(1),'complete'].includes(record))saved=record
}catch{session=true}
function save(route){
 saved=route
 try{host.store.setItem(checkpointKey,route)}catch{session=true}
}
// Voices, captions and film cues. Spoken lines are listed in film-lines.json.
const voices=['V09-P17-1','V09-P18-1','V09-P19-1','V09-P19-2','V09-P20-1','V09-P20-2']
// Birds that leave the marked tree.
const birds={t:9}
let started=false
const talk=dialogue($('#caption'))
const say=talk.note
function start(checkpoint=''){
 arrival=0;talk.clear();started=false;birds.t=9;look=null
 bedClock=0;trail(-1);fx.draw(1);state=journey(event,checkpoint,host.hp);yaw=Math.PI-state.p.yaw;pitch=.2;acc=feedback=0
 started=true
}
function enter(){start(host.campaign&&saved!=='complete'?saved:'')}
function resume(){
 keys.clear();playing=true;talk.mute(muted)
 if(!TEST_BUILD)canvas.requestPointerLock?.()?.catch(()=>{})
 $('main').hidden=true;$('#hud').hidden=false
 if(!muted)try{
  audio??=host.audio();audio.resume()
  talk.open(audio,voices)
  if(state.time<.1&&!state.stage)say(goals.trail)
  if(!cue){
   cue=villageAudio(audio);streams()
   // Making the beds takes a frame of its own. It waits until the walk in is on screen.
   const device=audio;setTimeout(()=>{if(device.state!=='closed')villageBeds(device).then(update=>{beds=update;update(mixAt(state))}).catch(console.error)},500)
  }
 }catch{}
}
function menu(mode){
 playing=false;document.exitPointerLock?.();keys.clear();state.p.held=false;audio?.suspend()
 $('main').hidden=false;$('#hud').hidden=true
 $('h1').textContent=mode==='pause'?'Paused':mode==='end'?'Misty Canyon':mode==='death'?'Fallen':'Whispering Forest'
 $('p').textContent=mode==='pause'?goals[state.goal]+' · Mouse or arrow keys to turn · M for sound · Hold your strike to charge':mode==='end'?'The curse is broken  ◆  '+Math.floor(state.time)+' seconds':mode==='death'?(state.phase==='duel'||state.stage===2)?'Dodge across his charge. Strike while he recovers.':'Break their line of sight. Strike one at a time.':'Boot tracks leave the village. Something else follows them.'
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
   if(f.far)continue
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
 else if(state.stage===3&&passed(1,p)&&host.open()){arrival=host.campaign?.001:1.7;if(!host.campaign)p.run=0;save('complete')}
}
function draw(dt){
 const {p,time}=state
 const h=p.floor=floor(p.x,p.z),on=state.on
 // Air and light of each place. Values glide, so a border is never seen.
 const mood=moods[on]||moods.pass,k=look?1-Math.exp(-dt*1.3):1
 look??={fog:new T.Color(mood[0]),near:mood[1],fill:mood[2],sun:mood[3],rim:mood[4],y:h,arm:4.6}
 look.fog.lerp(tone.setHex(mood[0]),k);look.near+=(mood[1]-look.near)*k;look.fill+=(mood[2]-look.fill)*k;look.sun+=(mood[3]-look.sun)*k;look.rim+=(mood[4]-look.rim)*k
 look.y+=(h-look.y)*(1-Math.exp(-dt*13))
 scene.fog.color.copy(look.fog);scene.background.copy(look.fog);scene.fog.density=look.near
 fill.intensity=look.fill;sun.intensity=look.sun;rim.intensity=look.rim
 bounce.position.set(p.x+.8,h+2.3,p.z+1.36)
 let lean=.36;while(lean>0&&!open(p.x+lean*Math.cos(yaw),p.z+lean*Math.sin(yaw),.2))lean-=.06
 side+=(Math.max(0,lean)-side)*(1-Math.exp(-dt*9));if(lean<side)side=Math.max(0,lean)
 // While he reaches for the wolf the view moves to his left, so hand and brow are both seen. Walking brings it back.
 const c=state.contact;orbit+=((c&&c.t>1&&!(c.part>1.5)&&!p.run?.62:0)-orbit)*(1-Math.exp(-dt*2.2))
 const turn=yaw+orbit
 const target=new T.Vector3(p.x+side*Math.cos(turn),1.28+look.y+p.y*.77,p.z+side*Math.sin(turn))
 const ray=new T.Vector3(-Math.sin(turn),Math.tan(pitch),Math.cos(turn)).normalize()
 // More room in the duel, so the wolf stays in the picture.
 reach+=((state.phase==='duel'?5.5:4.62)-reach)*(1-Math.exp(-dt*2))
 let arm=reach
 for(let d=.12;d<reach;d+=.12)if(!open(target.x+ray.x*d,target.z+ray.z*d,.12)){arm=Math.max(.5,d-.15);break}
 // Trunks and ferns beside the trail may be passed. The view comes back slowly and moves in at once.
 look.arm=arm<look.arm?arm:look.arm+(arm-look.arm)*(1-Math.exp(-dt*4))
 const shock=state.impact||0
 target.y+=shock*.43*Math.sin(shock*81)
 camera.position.copy(target).addScaledVector(ray,Math.max(.32,look.arm-.06))
 const climb=Math.max(0,1.7-look.arm);camera.position.y+=climb*.75;target.x+=climb*2.2*Math.sin(turn);target.z-=climb*2.2*Math.cos(turn)
 {const f=floor(camera.position.x,camera.position.z)+.42;if(camera.position.y<f)camera.position.y=f}
 // Look up a little while someone falls from the branches.
 for(const f of state.foes){
  if(!f.entering)continue
  const t=f.entering.t,front=((p.z-f.z)*Math.cos(yaw)+(f.x-p.x)*Math.sin(yaw))/4
  target.y+=.93*clamp(front,0,1)*T.MathUtils.smoothstep(t,0,.29)*(1-T.MathUtils.smoothstep(t,.49,.73))
 }
 {const r=state.rescue,t=r&&!r.done?r.t:0;target.y+=.75*T.MathUtils.smoothstep(t,.05,.5)*(1-T.MathUtils.smoothstep(t,1.15,1.7))}
 camera.lookAt(target)
 hero(p,dt,time);guards(state,dt,camera);guests(state,dt,camera);wolves(state,dt,camera,false);bond(state,dt,camera);fang(state,dt)
 map(p,time,dt)
 const a=p.attack
 if(a&&a.t>=a.contact*.36&&a.t<a.contact+.105){
  edgeMesh.localToWorld(base.set(0,.38,0));edgeMesh.localToWorld(tip.set(0,1.6,0))
  trail(dt,base,tip,p.power)
 }else trail(dt)
 fx.draw(dt)
 const goal=aim(state),duel=state.phase==='duel'
 $('#zone').textContent='A E T H E R I A'
 $('#title').textContent=places[on]||places.pass
 $('#hint b').style.transform='rotate('+(Math.atan2(goal.x-p.x,p.z-goal.z)-yaw)+'rad)'
 $('#hint span').textContent=goals[state.goal]
 const near=state.foes.filter(f=>f.hp>0&&!f.far&&!f.hidden&&!f.entering&&f.awake!==false&&Math.hypot(f.x-p.x,f.z-p.z)<12).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)),enemy=p.lock||near[0]
 const bar=enemy?(nameOf(enemy)||(enemy.role==='wolf'?'THE CURSED WOLF':enemy.role==='raider'?'ECLIPSE HUNTER':'FOREST STALKER'))+'<i style="width:'+100*enemy.hp/enemy.max+'%"></i>':''
 $('#skills').textContent=(state.bond?'E  Spectral Fang  '+(p.wolfCD?p.wolfCD.toFixed(1):'◆')+'     ·     ':'')+'R  Eclipse  '+(p.power?'◆':p.meter+'%')
 if(bar!==lastBar){$('#hunt').innerHTML=bar;lastBar=bar}
 const life=`Zafu<small>${p.hp} / ${p.maxHp} HP</small><i style="--fill:${100*p.hp/p.maxHp}%"></i><i style="--fill:${Math.round(p.energy)}%"></i>`
 if(lastLife!==life){$('#life').innerHTML=life;lastLife=life}
 if(feedback<=0)$('#status').textContent=session?'Session only':state.teach?'E  ·  Spectral Fang':duel&&state.foes[0]?.recover>.3?'Strike now':''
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
canvas.onmousemove=e=>{if(playing){if(Math.abs(e.movementX)>5)state.p.lock=null;yaw+=e.movementX*.005;pitch=clamp(pitch+e.movementY*.003,-.1,.6)}}
// Fog colour and density, then sky light, sun and rim light.
const moods={
 pass:[0x86a0a6,.027,1.75,3.7,1],high:[0x8fa9b0,.024,1.8,3.8,1],root:[0x6f8d93,.031,1.7,3.4,1],camp:[0x77858f,.028,1.55,3.4,1],
 bend:[0x7f9fab,.027,1.75,3.6,1],bridge:[0x8fb0ba,.022,1.8,3.6,1.1],shrine:[0x718f9a,.031,1.65,3.2,1.1],basin:[0x7c9dac,.023,1.7,3.3,1.25],canyon:[0x9aa7ae,.026,1.8,3.6,1.1]
}
const places={pass:'Mountain Pass',high:'Split Cedar',root:'Split Cedar',camp:'Eclipse Camp',bend:'Hunter’s Crossing',bridge:'Hunter’s Crossing',shrine:'Forgotten Shrine',basin:'Moon Basin',canyon:'Misty Canyon'}
const tone=new T.Color();let orbit=0,look=null,reach=4.62,side=.36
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
// Dark birds leave the tree with the claw marks. Two crossed wings each, gone after three seconds.
function flock(){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,.12, .42,.0,-.05, .06,0,-.12, 0,0,.12, -.06,0,-.12, -.42,0,-.05],3));g.computeVertexNormals()
 const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0x14161c,side:T.DoubleSide}),9),o=new T.Object3D();m.frustumCulled=false;m.visible=false;scene.add(m)
 return dt=>{
  birds.t+=dt;m.visible=birds.t<3.2;if(!m.visible)return
  for(let i=0;i<9;i++){const t=Math.max(0,birds.t-i*.05),a=-.4+i*.33;o.position.set(-10.4+t*(3+i%3)*Math.cos(a),5.2+i%3*.5+t*(2.2+i%4*.5),98-t*4.4*Math.sin(a+.7));o.rotation.set(0,-a+Math.PI/2,.8*Math.sin(t*23+i));o.scale.set(1,1+Math.abs(Math.sin(t*23+i)),1);o.updateMatrix();m.setMatrixAt(i,o.matrix)}
  m.instanceMatrix.needsUpdate=true
 }
}
async function init(){
 const parse=unpack,timer={value:0}
 const [level,player,blade,squad,model]=await Promise.all([grove(scene,shade),parse(heroData),parse(crystalData),prisonCast(scene,shadow),loadWolf()])
 await breathe()
 camp=eclipseCamp(scene,shade,level,timer)
 await breathe()
 shrine=moonBasin(scene,shade,level,timer,model)
 falls=cataracts(scene,shade,[[24,11.4,-1.35,6.5,15,-4.2],[-26,28.6,1.2,5,11,-4.2],[-1.6,-49.6,.1,5.5,14,.2],[19.6,-63,-1.2,3.6,12,.2]],timer)
 await breathe();await level.grown();await breathe()
 await Promise.all([threshold(scene,0,'start',shade),threshold(scene,1,'end',shade)])
 await breathe()
 const mesh=(parent,g,color)=>{const o=new T.Mesh(g,new T.MeshBasicMaterial({color}));parent.add(o);return o}
 wolves=await wolfArt(scene,mesh,shadow,model,-1)
 await breathe()
 guests=await foeCast(scene,shadow,{archer:foeData.archer,golem:foeData.golem})
 scene.traverse(o=>{if(o.isSkinnedMesh)o.castShadow=false})
 await breathe()
 hero=bladePlayer(scene,player,blade,shadow);guards=squad;edgeMesh=scene.getObjectByName('Crystal Elemental Sword')
 let gray;scene.traverse(o=>{if(o.name==='Wolf'&&o.isSkinnedMesh)gray=o})
 while(!gray.getObjectByName('Head'))gray=gray.parent
 bond=bondArt(scene,player.scene,edgeMesh,gray,shade);fang=fangArt(scene,model)
 const fly=flock()
 map=(p,time,dt)=>{
  timer.value=time;level.sway(p,time);camp(state,time);shrine(state,time,dt);falls(p,time);fly(playing?dt:0)
  // The shadow map follows in large steps, so it is drawn rarely.
  const cz=Math.round(p.z/12)*12,cx=Math.round(p.x/12)*12
  if(sun.target.position.z!==cz||sun.target.position.x!==cx){sun.target.position.set(cx,0,cz);sun.position.set(cx-17,20,cz-9);sun.shadow.needsUpdate=true}
 }
 enter();draw(.016)
 await host.warm(scene,camera)
 if(!host.campaign)menu('title')
 if(TEST_BUILD)window.qa={T,aim,sees,floor,region,goals,scene,villageBeds,mixAt,birds,voices:()=>talk.ready.length,get bedsReady(){return !!beds},get audioState(){return audio?.state},villageAudio,listen(fn){record=fn},start,resume,draw,tick,keys,camera,map,renderer,sun,get state(){return state},get playing(){return playing},
  shot(x,y,z,a,b,c){draw(1/60);camera.position.set(x,y,z);camera.lookAt(a,b,c);renderer.render(scene,camera)},
  freeze(v){frozen=v;look=null},face(a){yaw=a},tilt(a){pitch=a}}
 host.frame(frame)
}
const ready=init().catch(e=>{$('p').textContent='Unable to load the forest.';throw e})
// Position and view, so a crossing can continue the same step in the next place.
function view(){
 const {p}=state
 // He leaves the forest alone. Damage goes with him.
 return {x:p.x,z:p.z,hp:p.hp,calm:state.stage===3&&state.phase==='play'&&!state.foes.some(f=>f.hp>0&&f.awake!==false&&!f.far),yaw,pitch,face:p.yaw}
}
function stand({x,z,face,hp,...o}){
 Object.assign(state.p,{x,z,yaw:face});yaw=o.yaw;pitch=o.pitch
 if(Number.isFinite(hp)&&hp>0)state.p.hp=Math.min(state.p.maxHp,hp)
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
