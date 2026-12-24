import {villageBeds} from './village-beds.js'
import {edge,sparks} from './village-effects.js'
import {villageAudio} from './village-samples.js'
import * as T from 'three'
import {breathe} from './pace.js'
import {dialogue} from './dialogue.js'
import {filmSound,filmSounds} from './film-sounds.js'
import {threshold} from './threshold.js'
import {passed} from './threshold-route.mjs'
import {duskhollow} from './dusk-map.js'
import {duskPeople} from './dusk-people.js'
import {journey,open,floor,region,aim,goals,names,checkpoints,spoken} from './dusk-route.mjs'
import {bladePlayer} from './blade-art.js'
import {unpack} from './village-cast.js'
import {foeCast} from './foe-cast.js'
import {foeCue} from './foes.mjs'
import {bearing,delta} from './blade-combat.mjs'
import {clamp} from './journey-map.mjs'
import {opening} from './opening.js'
import {films} from './film-cues.js'
// One mounted chapter. The host owns the page, renderer, audio device, save slot and
// what follows the exit, so the same code runs alone (solo.js) and in campaign.js.
export default function chapter(host){
const $=s=>(host.page||document).querySelector(s),canvas=host.renderer.domElement,scene=new T.Scene()
const camera=new T.PerspectiveCamera(51,16/9,.045,230)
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
scene.background=new T.Color(0xc9b3ab)
scene.fog=new T.FogExp2(0xc9b3ab,.007)
const sun=new T.DirectionalLight(0xffc48c,2.3)
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-27,right:27,bottom:-27,top:27,near:1,far:92})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.05;sun.shadow.bias=-.0004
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
let lastLife,map,state,hero,people,guests,playing=false,frozen=false,yaw=0,pitch=.24,acc=0,feedback=0,muted=host.muted,audio
const keys=new Set(),step=1/120
const fx=sparks(scene),trail=edge(scene,0x2fe7ff),base=new T.Vector3(),tip=new T.Vector3()
let cue,edgeMesh,record,beds,bedClock=0
// How near fires, woods and danger are.
const fires=[[-24.6,59.2],[-4.4,26.2],[4.4,26.2],[9.8,144.4]]
function mixAt(s){
 const {p}=s,near=Math.min(...fires.map(([x,z])=>Math.hypot(p.x-x,p.z-z)))
 let threat=0
 for(const f of [...s.foes,...s.locals])if(!f.hidden&&f.hp>0&&!f.stun&&!f.kneel&&!f.post)threat=Math.max(threat,clamp((8-Math.hypot(p.x-f.x,p.z-f.z))/5,0,1))
 return {village:clamp((p.z-18)/6,0,1)*clamp((205-p.z)/60,.25,1),fire:clamp((9-near)/8,0,.8),forest:Math.max(clamp((15-p.z)/22,0,1),.55*clamp((p.z-125)/30,0,1)),threat}
}
function sound(name,heavy=false){
 if(muted)return
 if(record)record(name,heavy)
 else if(name==='bell'){if(audio)filmSound(audio,name)}
 else cue?.(name,heavy)
}
function speak(actor,action){
 sound('voice',{role:actor===state.p?'zafu':actor===state.locals[0]?'villager':actor.voice||actor.role,action})
}
const told={parry:false}
function event(name,obj,i,source){
 if(foeCue(name,obj,sound))return
 if(name==='say'){talk.say(obj.id);return}
 if(name==='checkpoint'){save(checkpoints[i]);say(names[state.region]+'  ·  Checkpoint saved');return}
 if(name==='axe'){setTimeout(()=>sound('guard',true),380);return}
 if(name==='bolt'||name==='shutter'){sound('guard');return}
 if(name==='knock'){for(const k of [0,210,400])setTimeout(()=>playing&&sound('slam'),k);return}
 if(name==='door'){sound('slam',true);return}
 if(name==='bell'){sound('bell');return}
 if(name==='tiles'){for(const k of [520,640,790,980])setTimeout(()=>playing&&sound('break'),k);return}
 if(name==='shadow'){sound('dash');return}
 if(name==='told'||name==='passed'||name==='spotted')return
 if(name==='cursed'){
  speak(obj,'attack')
  if(!told.parry){told.parry=true;say('K or right mouse to parry  ·  Shift to dodge  ·  or walk around')}
  return
 }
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
const checkpointKey='zafu.chapter.v6.village.1'
let saved='',session=false,arrival=0
try{
 const record=host.store.getItem(checkpointKey)
 if([...checkpoints,'complete'].includes(record))saved=record
}catch{session=true}
function save(route){
 saved=route
 try{host.store.setItem(checkpointKey,route)}catch{session=true}
}
// Voices, captions and film cues. Spoken lines are listed in film-lines.json.
const voices=[...films.CS01.cues.filter(c=>c.line).map(c=>c.line),...Object.keys(spoken)]
const talk=dialogue($('#caption'),(name,heavy)=>filmSounds.includes(name)?audio&&!muted&&filmSound(audio,name):sound(name,heavy))
const say=talk.note
// CS01 plays once, on a new story. Watching and skipping both end here, so the street,
// the objective and the save are the same.
let intro=null,film=null,clock=0
function wake(){
 document.body.classList.remove('film');$('#shade').style.opacity=0
 clock=films.CS01.length*(film?.t>=films.CS01.length)||0
 film=null;map.away(false);intro?.dispose(renderer);intro=null;placed='';look=null;map.ribbon.visible=false
 yaw=facing();pitch=.2;save(checkpoints[0])
}
// Behind him, looking where the road goes.
const facing=()=>{const g=aim(state);return Math.atan2(g.x-state.p.x,state.p.z-g.z)}
function start(checkpoint=''){
 film=!checkpoint&&intro?{t:0}:null;intro?.rewind();if(!film){map.away(false);intro?.end();map.ribbon.visible=false}
 arrival=0;talk.clear();look=null
 bedClock=0;trail(-1);fx.draw(1);state=journey(event,checkpoint);yaw=facing();state.p.yaw=Math.PI-yaw;pitch=.2;acc=feedback=0
}
const stop=()=>checkpoints.includes(saved)&&saved!==checkpoints[0]?saved:''
function enter(){start(stop())}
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
 $('p').textContent=mode==='pause'?'Mouse or arrow keys to turn · M for sound · Hold your strike to charge':mode==='end'?'No villager was killed  ◆  '+Math.floor(state.time)+' seconds':mode==='death'?'Dodge the wide swing, or parry at contact.':'Lyra was taken. Her notes led here.'
 const row=$('#buttons');row.replaceChildren()
 function option(label,action){const b=document.createElement('button');b.textContent=label;b.onclick=action;row.append(b,document.createElement('br'))}
 if(mode==='pause')option('Resume',resume)
 if(mode!=='end'&&stop())option('Continue · '+stop(),()=>{enter();resume()})
 option(mode==='title'?'Enter the village':'Restart village',()=>{save('');start();resume()})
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
   const t=film.t,ride=T.MathUtils.smoothstep(t,65,66)*(1-T.MathUtils.smoothstep(t,89,91))
   if(beds)beds({village:t<10?.8:t<65?.12:t<90?.1:.35,fire:t>=47.2&&t<65?.25:0,forest:Math.max(.25+.45*ride,t>90?.4:0),threat:t>34&&t<40?.55:.35*ride,voice:talk.speaking})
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
 if(!p.hp)menu('death')
 else if(passed(0,p)&&host.open()){arrival=host.campaign?.001:1.7;if(!host.campaign)p.run=0;save('complete')}
}
// Fog colour and density, then sky light, sun and rim light of each place.
const moods={
 road:[0xd6bda9,.0052,1.35,2.5,.5],yard:[0xc4a99a,.014,1.3,2.2,.6],barn:[0xad97a0,.021,1.3,1.9,.75],
 market:[0xa892a6,.021,1.35,1.9,.85],bakery:[0xa08a9c,.026,1.35,1.7,.9],street:[0x9c88a2,.026,1.35,1.6,.9],
 witness:[0x9c88a2,.024,1.35,1.7,.9],gate:[0x8d86a2,.024,1.4,1.6,1],pass:[0x95869a,.033,1.6,1.8,.93]
}
const tone=new T.Color();let look=null,reach=4.62,swerve=0,side=.36,placed=''
function draw(dt){
 document.body.classList.toggle('film',!!film&&playing)
 const arriving=film&&playing&&film.t>=intro.cliff
 if(film&&playing){
  $('#opening').style.opacity=T.MathUtils.smoothstep(film.t,100.6,102)*(1-T.MathUtils.smoothstep(film.t,104.6,105.8))
  if(!arriving){placed='';look=null;map.away(true);intro.draw(film.t,dt,state);renderer.render(scene,camera);return}
  // The last part stands on the map itself, in the light of the game.
  intro.release();intro.whole();map.away(false)
 }
 const {p}=state,time=film?film.t:state.time+clock,h=p.floor=floor(p.x,p.z),on=region(p.x,p.z)
 p.slope=floor(p.x,p.z-.5)-floor(p.x,p.z+.5)
 const mood=moods[on],k=look?1-Math.exp(-dt*1.5):1,cool=T.MathUtils.smoothstep(12-p.z,0,27)
 look??={fog:new T.Color(mood[0]),near:mood[1],fill:mood[2],sun:mood[3],rim:mood[4],y:h}
 look.fog.lerp(tone.setHex(mood[0]),k);look.near+=(mood[1]-look.near)*k;look.fill+=(mood[2]-look.fill)*k;look.sun+=(mood[3]-look.sun)*k;look.rim+=(mood[4]-look.rim)*k
 look.y=Math.abs(h-look.y)>2?h:look.y+(h-look.y)*(1-Math.exp(-dt*16))
 scene.fog.color.copy(look.fog).lerp(tone.setHex(0x71aead),cool);scene.background.copy(look.fog).lerp(tone.setHex(0xbdedde),cool)
 scene.fog.density=look.near+.031*cool
 fill.intensity=look.fill;sun.intensity=look.sun;rim.intensity=look.rim
 // The low morning sun walks along with him in steps, so its shadows are drawn once per place.
 const cell=Math.round(p.x/12)+'.'+Math.round(p.z/12)
 if(cell!==placed){placed=cell;const x=Math.round(p.x/12)*12,z=Math.round(p.z/12)*12,y=floor(p.x,p.z);sun.target.position.set(x,y,z-5);sun.position.set(x+27,y+34,z+17);sun.target.updateMatrixWorld();sun.shadow.needsUpdate=true}
 bounce.position.set(p.x+.8,h+2.3,p.z+1.36)
 // In the open the view may leave the path a little. Between walls it may not.
 const free=(x,z)=>open(x,z,on==='road'||on==='yard'?-.7:.2)
 let lean=.36;while(lean>0&&!free(p.x+lean*Math.cos(yaw),p.z+lean*Math.sin(yaw)))lean-=.06
 side+=(Math.max(0,lean)-side)*(1-Math.exp(-dt*9));if(lean<side)side=Math.max(0,lean)
 const target=new T.Vector3(p.x+side*Math.cos(yaw),1.28+look.y+p.y*.77,p.z+side*Math.sin(yaw))
 const from=yaw+swerve,ray=new T.Vector3(-Math.sin(from),Math.tan(pitch),Math.cos(from)).normalize()
 const big=guests.near?.(p)?5.4:4.62;reach+=(big-reach)*(1-Math.exp(-dt*2))
 const room=a=>{for(let d=.12;d<reach;d+=.12)if(!free(target.x-Math.sin(a)*Math.cos(pitch)*d,target.z+Math.cos(a)*Math.cos(pitch)*d))return Math.max(.35,d-.2);return reach}
 let arm=room(from)
 {let want=0
  if(room(yaw)<2.4){let best=room(yaw);for(const a of [.3,-.3,.55,-.55,.8,-.8]){const l=room(yaw+a);if(l>best+.5){best=l;want=a;if(l>2.8)break}}if(swerve&&Math.sign(want)!==Math.sign(swerve)&&room(yaw+Math.sign(swerve)*Math.abs(want))>2.4)want=Math.sign(swerve)*Math.abs(want)}
  swerve+=(want-swerve)*(1-Math.exp(-dt*7))}
 const shock=state.impact||0
 target.y+=shock*.43*Math.sin(shock*81)
 camera.position.copy(target).addScaledVector(ray,Math.max(.32,arm-.06))
 // With his back to a wall the camera climbs over his head and keeps looking at what is in front of him.
 const climb=Math.max(0,1.7-arm);camera.position.y+=climb*.75;target.x+=climb*2.2*Math.sin(from);target.z-=climb*2.2*Math.cos(from)
 {const f=(p.z>20?map.land(camera.position.x,camera.position.z):floor(camera.position.x,camera.position.z))+.45;if(camera.position.y<f)camera.position.y=f}
 // Lead a falling soldier without changing the player's stored pitch.
 for(const f of state.foes){
  if(!f.entering)continue
  const t=f.entering.t,front=((p.z-f.z)*Math.cos(yaw)+(f.x-p.x)*Math.sin(yaw))/4
  target.y+=.93*clamp(front,0,1)*T.MathUtils.smoothstep(t,0,.29)*(1-T.MathUtils.smoothstep(t,.49,.73))
 }
 camera.lookAt(target)
 hero(p,dt,time);people(state,dt,camera);guests(state,dt,camera);map.draw(state,time,dt,camera)
 const a=p.attack
 if(a&&a.t>=a.contact*.36&&a.t<a.contact+.105){
  edgeMesh.localToWorld(base.set(0,.38,0));edgeMesh.localToWorld(tip.set(0,1.6,0))
  trail(dt,base,tip,p.power)
 }else trail(dt)
 fx.draw(dt)
 const goal=aim(state)
 $('#zone').textContent='D U S K H O L L O W'
 $('#title').textContent=arrival?'The Cursed Hunt':names[on]
 $('#hint b').style.transform='rotate('+(Math.atan2(goal.x-p.x,p.z-goal.z)-yaw)+'rad)'
 $('#hint span').textContent=arrival?'Forest reached':goals[on]
 const life=`Zafu<small>${p.hp} / ${p.maxHp} HP</small><i style="--fill:${100*p.hp/p.maxHp}%"></i><i style="--fill:${Math.round(p.energy)}%"></i>`
 if(lastLife!==life){$('#life').innerHTML=life;lastLife=life}
 if(feedback<=0)$('#status').textContent=session?'Session only':''
 if(arriving)intro.arrive(film.t,dt)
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
canvas.onmousemove=e=>{if(playing&&!film){if(Math.abs(e.movementX)>5)state.p.lock=null;yaw+=e.movementX*.005;pitch=clamp(pitch+e.movementY*.003,-.12,.6)}}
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
 const [level,player,blade]=await Promise.all([duskhollow(scene,shade),parse(heroData),parse(crystalData)])
 await breathe()
 await threshold(scene,0,'end',shade)
 await breathe()
 guests=await foeCast(scene,shadow,foeData)
 map=level;hero=bladePlayer(scene,player,blade,shadow);edgeMesh=scene.getObjectByName('Crystal Elemental Sword')
 await breathe()
 people=await duskPeople(scene,shadow,player.scene,map)
 scene.traverse(o=>{if(o.isSkinnedMesh)o.castShadow=false})
 await breathe()
 if(!saved)intro=await opening(scene,camera,player,edgeMesh,map.kit,shade,shadow,{sun,fill,rim,bounce},map.get,map,people)
 else map.ribbon.visible=false
 if(host.campaign)enter();else start()
 draw(.016);
 await host.warm(scene,camera)
 if(!host.campaign)menu('title')
 if(TEST_BUILD)window.qa={voices:()=>talk.ready.length,T,scene,villageBeds,mixAt,aim,floor,open,get bedsReady(){return !!beds},get audioState(){return audio?.state},villageAudio,listen(fn){record=fn},start,resume,draw,tick,keys,camera,map,renderer,get state(){return state},get playing(){return playing},
  get film(){return film},seek(t){film.t=t},
  freeze(v){frozen=v},face(a){yaw=a},tilt(a){pitch=a},settle(){look=null;placed='';swerve=0}}
 host.frame(frame)
}
const ready=init().catch(e=>{$('p').textContent='Unable to load the village.';throw e})
// Position and view, so a crossing can continue the same step in the next place.
function view(){
 const {p,wolf,lyra}=state,spot=o=>o&&{x:o.x,z:o.z}
 return {...spot(p),calm:state.stage===3&&!state.foes.some(f=>f.hp>0),hp:p.hp,yaw,pitch,face:p.yaw,wolf:spot(wolf),lyra:spot(lyra)}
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
