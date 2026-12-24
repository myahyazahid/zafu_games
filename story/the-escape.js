import {villageBeds} from './village-beds.js'
import {edge,sparks} from './village-effects.js'
import {villageAudio} from './village-samples.js'
import * as T from 'three'
import {filmKit} from './film-kit.js'
import {homecoming} from './escape-ridge.js'
import {breathe} from './pace.js'
import {dialogue} from './dialogue.js'
import {filmSound,filmSounds} from './film-sounds.js'
import {threshold} from './threshold.js'
import {journey,edge as lip,center,width,arches,half,gaps,near,aim} from './escape-route.mjs'
import {causeway} from './escape-span.js'
import {epilogue,homeward} from './escape-ending.js'
import {wolfArt} from './blade-wolf.js'
import {loadWolf} from './wolf.js'
import {bladePlayer} from './blade-art.js'
import {unpack} from './village-cast.js'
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
let settle=0,lastBar,lastLife,map,state,hero,guests,playing=false,frozen=false,yaw=0,pitch=.24,acc=0,feedback=0,muted=host.muted,audio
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
 const day=T.MathUtils.smoothstep(110-s.p.z,0,90)
 const fade=s.phase==='film'?1-T.MathUtils.smoothstep(s.film,31,35):1
 return {forest:(.06+.58*day)*fade,fire:.44*(1-day)*fade,village:(.91-.58*day)*fade,threat:+s.foes.some(f=>f.hp&&f.wind)}
}
function event(name,obj,i,source){
 if(foeCue(name,obj,sound))return
 if(name==='save'){save(i);say(i+'  ·  Checkpoint');return}
 if(name==='land'||name==='ambush'){sound(name==='land'?'slam':'dash');state.impact=.1;return}
 if(name==='falling'){sound('fall');return}
 if(name==='slip'){say('[The stone breaks under Lyra.]');sound('slam',true);return}
 if(name==='pull'){keys.clear();talk.say('V05-P22-1');return}
 if(name==='rescued'){save('Together');keys.clear();yaw=0;pitch=.24;sound('bind');return}
 if(name==='complete'){
  if(!completed){completed=true;save('complete')}
  keys.clear();return
 }
 if(name==='credits'){talk.clear();menu('credits');return}
 if(name==='whistle'){if(audio&&!muted)whistle(audio,i);return}
 if(name==='rush'||name==='assist'){sound('dash');fx.burst('parry',obj,state.p);return}
 if(name==='cut'||name==='hurt')sound('voice',{role:'zafu',action:name==='hurt'?'hit':i===4?'heavy':'attack'})
 if(['hurt','break','parry','perfect','hit'].includes(name)){
  $('#status').textContent=({hurt:'Hit',break:'Staggered',parry:'Parry',perfect:'Perfect dodge',hit:state.combo+' × Spirit Blade'})[name]
  feedback=.64
 }
 fx.burst(name,obj,state.p)
 if(['break','tell','fall','jump','clear'].includes(name))return
 if(name==='hit'&&!obj.hp)return sound('kill')
 if(name==='hurt')return sound('hurt','scratch')
 if(name==='cut'||name==='hit')return sound(name,i)
 sound(name,false)
}
const checkpointKey='zafu.chapter.v5.escape.1'
let saved='',session=false,screen='',completed=false
try{
 const record=host.store.getItem(checkpointKey)
 if(arches.some(([key])=>key===record)||record==='complete')saved=record
 completed=record==='complete'
}catch{session=true}
function save(route){
 if(route===saved)return
 saved=route
 try{host.store.setItem(checkpointKey,route)}catch{session=true}
}
// Voices, captions and film cues. Spoken lines are listed in film-lines.json.
const voices=['V05-P22-1','V05-P23-1','V05-P23-2']
const talk=dialogue($('#caption'),(name,heavy)=>filmSounds.includes(name)?audio&&!muted&&filmSound(audio,name):sound(name,heavy))
const say=talk.note
function start(checkpoint=''){
 talk.clear()
 bedClock=0;trail(-1);fx.draw(1)
 state=journey(event,checkpoint);yaw=0;pitch=.24;acc=feedback=0
}
function enter(){start(host.campaign&&saved!=='complete'?saved:'')}
function resume(){
 screen='';keys.clear();playing=true;talk.mute(muted)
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
 if(mode==='title'&&host.title()){playing=false;return}
 screen=mode;playing=false;document.exitPointerLock?.();keys.clear()
 state.p.held=false;audio?.suspend()
 document.body.classList.remove('film','rescue')
 $('main').hidden=false;$('#hud').hidden=true
 $('#shade').style.opacity=$('#epilogue').style.opacity=0
 $('h1').textContent=({pause:'Paused',credits:'Zafu · Wild Odyssey',death:'Fallen',confirm:'Restart the escape?',title:'The Final Escape'})[mode]
 $('p').textContent=({pause:'M  Sound   ·   Mouse or arrows  Look   ·   Shift  Dodge',credits:'The End    ◆    Zafu, Lyra and the gray wolf reached the ridge.',death:'Sprint and jump from the gold lip. Stay on the lit side.',confirm:'This replaces your local escape progress.',title:completed?'Story complete   ◆   The ridge is safe.':'Get Lyra out and return to the ridge.'})[mode]
 const row=$('#buttons');row.replaceChildren()
 function option(label,action){const b=document.createElement('button');b.textContent=label;b.onclick=action;row.append(b,document.createElement('br'))}
 const reset=()=>{completed=false;save(arches[0][0]);start();resume()}
 if(mode==='credits'){option('Back to title',()=>menu('title'));return}
 if(mode==='confirm'){option('Cancel',()=>menu('title'));option('Replace and restart',reset);return}
 if(mode==='pause'){option('Resume',resume);option('Back to title',()=>menu('title'));return}
 if(completed)option('View credits',()=>menu('credits'))
 else if(saved)option((mode==='death'?'Retry · ':'Continue · ')+saved,()=>{start(saved);resume()})
 option(saved?'Restart escape':'Run the span',saved?()=>menu('confirm'):reset)
}
function steer(){
 const r=+keys.has('KeyD')-keys.has('KeyA'),f=+keys.has('KeyW')-keys.has('KeyS')
 state.steer(Math.PI-yaw-Math.atan2(r,f),!!(f||r),keys.has('KeyC'))
}
function tick(dt){
 if(!playing)return
 if(keys.has('ArrowRight')||keys.has('ArrowLeft'))state.p.lock=null
 if(state.p.lock)yaw+=delta(Math.PI-bearing(state.p,state.p.lock)-yaw)*(1-Math.exp(-dt*10))
 yaw+=(+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*2.6
 steer()
 const before=state.film||0
 if(state.phase==='film'&&talk.skip(keys.has('Space'),dt))state.input('skip')
 state.tick(dt)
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
    sound('enemy','scratch')
   }
  }
 }
 const p=state.p

 if((bedClock-=dt)<=0){
  bedClock=.08
  if(beds)beds({...mixAt(state),voice:talk.speaking})
 }
 feedback-=dt
 if(state.phase==='film')talk.film('CS05',before,state.film)
 else talk.tick(dt)
 if(!p.hp||state.result==='Fall')menu('death')
}
function draw(dt){
 const {p,time,phase,film:t}=state
 const day=1-T.MathUtils.smoothstep(p.z,16,125)
 scene.fog.color.setHex(0x342342).lerp(new T.Color(0xffc782),day)
 scene.background.copy(scene.fog.color)
 scene.fog.density=state.phase==='film'?.011:.043-.018*day
 fill.intensity=1.26+.55*day;sun.intensity=1.89+.43*day;rim.intensity=1.31
 bounce.position.set(p.x+.8,2.3,p.z+1.36)
 map(state,sun)
 // Coming from the sanctuary, the camera eases in from the wider view used there.
 settle=Math.max(0,settle-dt*.7)
 const wide=settle*settle*(3-2*settle)
 const target=new T.Vector3(p.x+.38*Math.cos(yaw),1.46+.39*wide+p.y*.52,p.z+.38*Math.sin(yaw))
 const ray=new T.Vector3(-Math.sin(yaw),Math.tan(pitch+.073*(1-wide)),Math.cos(yaw)).normalize()
 let arm=5.26+.96*wide
 for(let d=.2;d<arm;d+=.15){
  const z=target.z+ray.z*d,x=target.x+ray.x*d
  if(Math.abs(x-center(z))>width(z)+.08){arm=Math.max(.84,d-.24);break}
 }
 target.y+=state.impact*.4*Math.sin(state.impact*76)
 camera.position.copy(target).addScaledVector(ray,arm)
 camera.lookAt(target)
 if(phase==='slip'){camera.position.set(-2.48,1.71,lip+2.64);camera.lookAt(0,.1,lip)}
 p.floor=state.drop||0
 if(phase==='film'){
  const [me]=homeward(state,t)
  p.x=T.MathUtils.lerp(me.x,-.59,me.done);p.z=T.MathUtils.lerp(me.z,3.62,me.done)
  p.run=0;p.yaw=me.yaw
 }
 hero(p,dt,time);details(state,camera,dt);companion(state,dt,camera);guests(state,dt,camera)
 const a=p.attack
 if(a&&a.t>=a.contact*.36&&a.t<a.contact+.105){
  edgeMesh.localToWorld(base.set(0,.38,0));edgeMesh.localToWorld(tip.set(0,1.6,0))
  trail(dt,base,tip,p.power)
 }else trail(dt)
 fx.draw(dt)
 const goal=aim(state)
 const f=state.foes.find(o=>o.hp&&!o.entering&&!o.arrive&&Math.hypot(o.x-p.x,o.z-p.z)<10)
 $('#zone').textContent=state.rescued?'THE RIDGE':arches[state.index][0].toUpperCase()
 $('#hint b').style.transform='rotate('+(Math.atan2(goal.x-p.x,p.z-goal.z)-yaw)+'rad)'
 $('#hint span').textContent=phase==='slip'?'Reach Lyra':state.rescued?'Return to the ridge':'Get Lyra out'
 const bar=f?(nameOf(f)||'PURSUING SHADOW')+'<i style="width:'+100*f.hp/f.max+'%"></i>':''
 const d=gaps.map(z=>p.z-z).find(d=>d>=1.45&&d<12)
 const side=half(p.z-8)||half(p.z)
 $('#skills').textContent=near(state)?'F   Pull Lyra up':phase==='slip'?'Move to the broken edge':d?d<3.78?'Space   Jump now':'C   Sprint to the gold lip':side?side<0?'Keep right':'Keep left':f?.wind?'Dodge or parry':state.rescued?'Follow the dawn':'E  Wolf Dash  '+(p.wolfCD?p.wolfCD.toFixed(1):'◆')+'     ·     R  Eclipse  '+(p.power?'◆':p.meter+'%')
 if(bar!==lastBar){$('#hunt').innerHTML=bar;lastBar=bar}
 const life=`Zafu<small>${p.hp} / ${p.maxHp} HP</small><i style="--fill:${100*p.hp/p.maxHp}%"></i><i style="--fill:${Math.round(p.energy)}%"></i>`
 if(lastLife!==life){$('#life').innerHTML=life;lastLife=life}
 const film=phase==='film'
 document.body.classList.toggle('film',film&&playing)
 document.body.classList.toggle('rescue',phase==='pull'&&playing)
 $('#shade').style.opacity=playing?film?T.MathUtils.smoothstep(t,35.68,35.8):phase==='fall'?T.MathUtils.smoothstep(state.clock,.18,.7):0:0
 $('#epilogue').style.opacity=film&&playing?T.MathUtils.smoothstep(t,36,37.1):0
 if(feedback<=0)$('#status').textContent=session?'Session only':''
 // During the close-up the masonry and sun are fixed. Actors use contact shadows.
 renderer.shadowMap.autoUpdate=phase!=='pull'
 renderer.render(scene,camera)
}
const controls={KeyF:'pull',Enter:"skip",KeyE:'wolf',Tab:"lock",KeyJ:'slash',KeyK:'guard',KeyQ:'bind',KeyR:'power',ShiftLeft:'dash',ShiftRight:'dash',Space:'jump'}
window.onkeydown=e=>{
 if(e.repeat||!state)return
 if(e.code==='Escape'){
  if(playing)menu('pause')
  else if(screen==='pause')resume()
  else if(screen==='confirm'||screen==='credits')menu('title')
 }else if(playing){
  if(e.code==='Tab')e.preventDefault()

  keys.add(e.code);steer()
  if(e.code==='KeyM'){muted=host.muted=!muted;talk.mute(muted);if(muted)audio?.suspend();else if(audio)audio.resume();else resume()}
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
  // Changing the resolution clears the canvas, so it comes before drawing.
  slow=elapsed>.039?slow+1:Math.max(0,slow-1)
  if(slow>=18&&quality===1){quality=host.quality=.75;resize()}
  draw(dt)
 }
 host.frame(frame)
}
async function init(){
 const parse=unpack
 const [level,player,blade,model]=await Promise.all([causeway(scene,shade),parse(heroData),parse(crystalData),loadWolf()])
 await breathe()
 await threshold(scene,5,'start',shade)
 const mesh=(parent,g,color)=>{const o=new T.Mesh(g,new T.MeshBasicMaterial({color}));parent.add(o);return o}
 const ally={}
 await breathe()
 const wolves=await Promise.all([-1,0,1].map(slot=>wolfArt(scene,mesh,shadow,model,slot)))
 // Separate spectral fur from the bronze bridge without another dynamic light.
 for(const wolf of scene.getObjectsByProperty('name','Wolf').slice(1)){
  const mat=wolf.material,paint=mat.onBeforeCompile
  mat.customProgramCacheKey=()=>'shadow-pursuit'
  mat.onBeforeCompile=shader=>{
   paint(shader)
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float fringe=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.3);
    outgoingLight+=vec3(.55,.13,.98)*fringe+vec3(.05,.005,.072);
    #include <opaque_fragment>`)
  }
 }
 companion=(s,dt,camera)=>{
  // Keep the companion within the lit lane even if a camera test starts off-center.
  const z=s.wolf.z,c=center(z),r=width(z)-.88
  const ax=clamp(s.wolf.x,c-r,c+r)
  const ahead=s.phase==='play'&&!s.wolf.rush?1-T.MathUtils.smoothstep(Math.abs(ax-s.p.x),1.4,2.16):0
  const lead=z-ahead*2.46*(1-T.MathUtils.smoothstep(Math.abs(z-s.p.z),.95,1.56))
  Object.assign(ally,s.wolf,{x:ax,z:lead})
  if(lead!==z){
   ally.floor=0
   for(const g of gaps)if(Math.abs(lead-g)<3)ally.floor=1.21*Math.cos((lead-g)*Math.PI/6)
  }
  wolves[0]({...s,wolf:ally},dt,camera,false)
  const dark={time:s.time,p:s.p,foes:s.foes,phase:s.phase,bond:false}
  wolves[1](dark,dt,camera,false);wolves[2](dark,dt,camera,false)
 }
 await breathe()
 const lyra=await parse(lyraData)
 await breathe()
 map=level;hero=bladePlayer(scene,player,blade,shadow);edgeMesh=scene.getObjectByName('Crystal Elemental Sword')
 await breathe()
 const kit=await filmKit('road','relic','hill')
 await breathe()
 const home=homecoming(scene,kit)
 await breathe()
 details=epilogue(scene,shadow,player.scene,lyra.scene,edgeMesh,kit,home)
 guests=await foeCast(scene,shadow)
 scene.traverse(o=>{if(o.isSkinnedMesh)o.castShadow=false})
 enter();draw(.016);
 await host.warm(scene,camera)
 if(!host.campaign)menu('title')
 if(TEST_BUILD)window.qa={voices:()=>talk.ready.length,near,aim,scene,villageBeds,mixAt,get bedsReady(){return !!beds},get audioState(){return audio?.state},villageAudio,listen(fn){record=fn},start,resume,draw,tick,keys,camera,map,renderer,get state(){return state},get playing(){return playing},
  freeze(v){frozen=v},face(a){yaw=a}}
 host.frame(frame)
}
const ready=init().catch(e=>{$('p').textContent='Unable to load the span.';throw e})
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
 settle=1
}
return {ready,scene,view,stand,enter,resume,menu,keys,get playing(){return playing},
 stop(){
  playing=false;keys.clear();audio?.close();audio=null
  window.onkeydown=window.onkeyup=window.onmouseup=window.onblur=window.onresize=document.onpointerlockchange=null
  canvas.onmousedown=canvas.onmousemove=canvas.oncontextmenu=null
 }}
// Reuse the two existing Silent Village calls on the G07 ending clock.
function whistle(audio,beat){
  const now=audio.currentTime,o=audio.createOscillator(),g=audio.createGain()
  o.frequency.setValueAtTime(950,now);o.frequency.linearRampToValueAtTime(beat===2?1150:1280,now+.16)
  g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(.035,now+.04);g.gain.exponentialRampToValueAtTime(.0001,now+.21)
  o.connect(g).connect(audio.destination);o.start(now);o.stop(now+.23)
}
}
