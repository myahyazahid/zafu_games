import * as T from 'three'
import {battle,bearing,delta,radius} from './blade-combat.mjs'
import {court} from './blade-art.js'
const $=s=>document.querySelector(s),canvas=$('canvas')
const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.06,140)
const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance'})
const {min,max,sin,cos,PI}=Math
const keys=new Set(),point=new T.Vector3()
let shoulder=0,ending=0,audio,art,state,playing=false,lean=false,muted=false,reduced=matchMedia('(prefers-reduced-motion)').matches
let yaw=PI,pitch=0,notice='',until=0,shake=0,beat=0,acc=0,frames=0,elapsed=0,quality=0,late=0
function sound(hz,end,len,gain,type='sine',delay=0){
 if(!audio||muted||!playing)return
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(gain,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(v).connect(audio.destination);o.start(t);o.stop(t+len)
}
function event(name,obj,i){
 art.effect(name,obj,i)
 if(name==='release')sound(990,135,.19,.09,'triangle')
 else if(name==='recognition'){
  sound(990,1260,.2,.12);sound(990,1260,.19,.12,'sine',.32)
 }else if(name==='tell')sound(obj.action==='bolt'?320:104,490,obj.duration,.06,'triangle')
 else if(name==='unlock'||name==='pendant'||name==='sync')sound(660,1320,.6,.11)
 const labels={sync:'TWIN STRIKE',rush:'WOLF DASH',assist:'FLANK',unlock:'WOLF DASH UNLOCKED',eclipse:'TOTAL ECLIPSE',power:'ECLIPSE AWAKENING',parry:'PARRY  /  COUNTER',perfect:'PERFECT DODGE',clear:'CLEARED',break:'STAGGER',bind:'ROOT BIND'}
 if(labels[name]){notice=labels[name];until=state.time+(name==='unlock'?1.8:.54)}
 if(name==='eclipse'){
  shake=.19;beat=0;sound(151,28,1.34,.1,'sawtooth');sound(70,28,1.7,.22)
 }else if(name==='hit'||name==='hurt'){
  shake=name==='hurt'?.12:i>=3?.078:.032
  sound(155,35,.18,.18,'triangle');sound(state.pack?365:1280,187,.14,.052,'sawtooth')
 }else if(name==='cut'||name==='dash')sound(620,65,.16,.037,'triangle')
 else if(name==='sweep'||name==='thrust')sound(65,330,obj.duration,.045,'sawtooth')
 else if(name==='parry'||name==='perfect')sound(1380,710,.44,.13)
 else if(name==='fall'||name==='power')sound(88,22,1.2,.31,'triangle')
}
function size(){
 const k=min(1,Math.sqrt((quality===1?921600:2073600)/(innerWidth*innerHeight)))
 renderer.setSize(Math.round(innerWidth*k),Math.round(innerHeight*k),false)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
function prefs(){
 $('#prefs').textContent=`Sound ${muted?'off':'on'}　 /　 Motion ${reduced?'reduced':'full'}　 /　 ${['Auto','Economy','Full'][quality]}`
}
function reset(pack){
 shoulder=ending=0;art.effect("reset");state=battle(pack,event);yaw=PI;pitch=0;beat=until=acc=shake=0;keys.clear()
 art.animate(state.p,0,0)
 $('#name').textContent=pack?'The Ash Sentinels':'The Hollow Guardian'
}
function start(pack){
 if(pack!==undefined)reset(pack)
 if(!audio&&window.AudioContext)audio=new AudioContext()
 if(!muted)audio?.resume();frames=elapsed=late=samples.length=0;playing=true;last=performance.now()
 $('main').hidden=false;$('section').hidden=true
 if(!TEST_BUILD)canvas.requestPointerLock?.()?.catch(()=>{})
}
function pause(){
 if(!playing)return
 playing=false;audio?.suspend();document.exitPointerLock?.();keys.clear()
 state.p.held=false;state.p.buffer=0
 $('main').hidden=true;$('section').hidden=false
 $('#hunt').textContent=state.phase&&state.result?'Retry the hunt':'The Cursed Hunt'
 $('#resume').hidden=!!state.result
 $('h1').textContent=state.result||'Paused'
 $('#sub').textContent=`${state.hits} blade actions　 /　 ${state.spells} casts　 /　 ${state.time.toFixed(1)} s`
 prefs()
}
const controls={KeyE:'wolf',KeyJ:'slash',KeyK:'guard',KeyQ:'bind',KeyR:'power',ShiftLeft:'dash',ShiftRight:'dash',Space:'jump',Tab:'lock'}
function steer(){
 const x=+keys.has('KeyD')-keys.has('KeyA'),z=+keys.has('KeyW')-keys.has('KeyS')
 state.steer(yaw-Math.atan2(x,z),!!(x||z),keys.has('KeyC'))
}
window.onkeydown=e=>{
 if(e.repeat){if(playing&&controls[e.code])e.preventDefault();return}
 const k=e.code
 if(k==='KeyV')reduced=!reduced
 if(k==='KeyM'){muted=!muted;if(muted)audio?.suspend();else audio?.resume()}
 if(k==='KeyL'){late=0;quality=(quality+1)%3;lean=quality===1;size()}
 prefs()
 if(!playing)return
 if(k==='Escape'){pause();return}
 keys.add(k);steer()
 if(controls[k]){e.preventDefault();state.input(controls[k])}
}
window.onkeyup=e=>{keys.delete(e.code);if(playing&&e.code==='KeyJ')state.input('up')}
window.onblur=pause
document.onpointerlockchange=()=>{if(!document.pointerLockElement)pause()}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onmousedown=e=>{if(playing)state.input(e.button===2?'guard':'slash')}
window.onmouseup=e=>{if(playing&&!e.button)state.input('up')}
window.onmousemove=e=>{
 if(!playing||!document.pointerLockElement)return
 if(Math.abs(e.movementX)>5)state.p.lock=null
 if(!state.p.lock)yaw-=e.movementX*.0035
 pitch=T.MathUtils.clamp(pitch+e.movementY*.008,-.8,2.4)
}
function render(dt){
 const {p,foes,pack,time}=state,doom=!pack&&foes[0].hp<=foes[0].max*.5
 const turn=+keys.has('ArrowLeft')-keys.has('ArrowRight')
 if(turn){p.lock=null;yaw+=dt*2.6*turn}
 if(p.lock)yaw+=delta(bearing(p,p.lock)-yaw)*(1-Math.exp(-dt*10))
 const danger=foes.find(f=>f.wind&&f.hp)||state.shot
 const wide=reduced?51:pack===true?(danger?61:56)-min(1.4,shake*15):danger?56:51
 camera.fov=T.MathUtils.damp(camera.fov,wide,8,dt);camera.updateProjectionMatrix()
 // Stay clear of the columns while keeping the fighter fully framed at the rim.
 shoulder=T.MathUtils.damp(shoulder,state.phase==='recognition'?4:state.phase==='duel'?2:0,6,dt)
 const x=p.x-sin(yaw)*5.7+cos(yaw)*shoulder,z=p.z-cos(yaw)*5.7-sin(yaw)*shoulder,k=min(1,(radius+5.4)/Math.hypot(x,z))
 const lift=(1-k)*4
 shake=max(0,shake-dt)
 camera.position.set(x*k,2.52+shoulder*.24+pitch+p.y*.61+lift+(reduced?0:shake*sin(time*110)),z*k)
 camera.lookAt(p.x+sin(yaw)*1.7,(pack?1.38-.09*shoulder:1.87)+p.y*.55,p.z+cos(yaw)*1.7)
 art.draw(state,state.freeze?0:dt,lean,reduced,camera)
 renderer.render(scene,camera)
 if(playing&&!state.result&&time>beat){
  beat=time+(doom?.59:pack?1.37:1.08)
  sound(92,36,.32,.16);sound(72,32,.25,.09,'sine',.17)
  sound(doom?57:49,43,1.45,.055,'triangle');sound(98,86,1.35,.029)
 }
 const set=(s,t)=>{const el=$(s);if(el.textContent!==t)el.textContent=t}
 function bar(s,v){$(s).style.transform='scaleX('+v+')'}
 bar('#hp',p.hp/100);bar('#mana',p.energy/100);bar('#rage',p.meter/100)
 bar('#health',foes.reduce((n,f)=>n+f.hp,0)/(foes.reduce((n,f)=>n+f.max,0)))
 set('#phase',pack===true?foes.filter(f=>f.hp).length+' LEFT   /   ASH COURT':pack?'ASH COURT':doom?'II　 /　 TOTAL ECLIPSE':'I　 /　 FIRST SHADOW')
 set('#read',p.hp+' HP')
 if(state.phase){
  set('#phase',({ambush:'I   /   AMBUSH',duel:'II   /   BREAK THE CURSE',recognition:'TWO SHORT WHISTLES',flank:'III   /   FIGHT TOGETHER'})[state.phase])
  set('#name',({ambush:'The Ash Stalkers',duel:'The Cursed Wolf',recognition:'Lyra’s Crescent',flank:'The Last Stalker'})[state.phase])
  if(state.phase==='recognition')bar('#health',min(1,(state.recognition||0)/1.68))
 }
 const cue=state.shot?'BOLT  ·  DODGE':danger?.action?({crush:'LEAP  ·  EVADE',chop:'AXE  ·  PARRY',bash:'SHIELD  ·  DODGE',bolt:'BOLT  ·  SIDESTEP',sweep:'SWEEP  ·  JUMP',cleave:'CLEAVE  ·  PARRY',pounce:'POUNCE  ·  DODGE',charge:'CHARGE  ·  SIDESTEP',rake:'DOUBLE RAKE  ·  PARRY',return:'SECOND RAKE'})[danger.action]:null
 const angle=danger?delta(bearing(p,danger)-yaw):0
 const side=cos(angle)<0?'BEHIND   ':angle>.68?'◀ LEFT   ':angle<-.68?'RIGHT ▶   ':''
 set('#call',state.result?state.result.toUpperCase():danger?side+(cue||(danger.kind?'CLEAVE  ·  PARRY':'SWEEP  ·  JUMP')):state.phase==='recognition'?(state.pendant==='wolf'?'THE CURSE BREAKS':'CRESCENT RECEIVED'):time<until?notice:state.phase==='duel'&&foes[0].recover?'EXHAUSTED  ·  STRIKE':p.held&&p.hold>=.46?'RELEASE  ·  CRESCENT':'')
 set('#combo',state.combo>1?state.combo+' ×':'')
 set('#skills',(state.bond?'E   Wolf Dash  '+(p.wolfCD?p.wolfCD.toFixed(1):foes[0].stun?'Twin strike':'◆')+'　 /　 ':'')+`Q   Root Bind  ${p.bind?p.bind.toFixed(1):p.energy<22?'Low spirit':'◆'}　 /　 R   Eclipse  ${p.power?p.power.toFixed(1):p.meter+'%'}`)
 const focus=p.lock||p.attack?.target
 $('#reticle').hidden=!focus?.hp||state.phase==='recognition'
 if(focus?.hp){
  point.set(focus.x,focus.role==='wolf'?1.02:pack?1.5:2.7,focus.z).project(camera)
  if(point.z>1||point.z<0)$('#reticle').hidden=true
  $('#reticle').style.left=(point.x+1)*50+'%';$('#reticle').style.top=(1-point.y)*50+'%'
 }
}
const samples=[]
let last=0
function advance(dt,scripted=false){
 if(!TEST_BUILD||!scripted)steer()
 acc+=min(dt,.1)
 // Sample the actual sword path on the combat clock, including on 30 Hz displays.
 while(acc>=1/120){
  const before=state.time
  state.tick(1/120)
  if(state.time!==before)art.animate(state.p,1/120,state.time)
  acc-=1/120
 }
 render(dt)
}
function loop(now){
 if(!playing)return
 const dt=min(.1,max(0,(now-last)*.001));last=now
 advance(dt)
 samples.push(dt);frames++;elapsed+=dt
 if(elapsed>=1){
  $('#fps').textContent=Math.round(frames/elapsed)+' FPS  /  '+canvas.height+'p'
  const p95=samples.sort((a,b)=>a-b)[Math.floor(frames*.95)]
  samples.length=0
  late=frames/elapsed<44||p95>(canvas.height>720?.023:.042)?late+1:0
  if(!quality&&late>=2){quality=1;lean=true;size()}
  frames=elapsed=0
 }
 if(state.result){ending+=dt;if(ending>1.08)pause()}
}
async function init(){
 art=await court(scene,heroData,bossData)
 size();prefs();reset(false);render(0)
 window.onresize=()=>{size();if(!playing)render(0)}
 $('#hunt').disabled=$('#duel').disabled=$('#pack').disabled=false
 $('#sub').textContent='Survive the ambush. Break the curse.'
 $('#hunt').onclick=()=>start('hunt')
 $('#duel').onclick=()=>start(false);$('#pack').onclick=()=>start(true);$('#resume').onclick=()=>start()
 if(TEST_BUILD)window.trial={start,render,advance,keys,get state(){return state},camera,renderer,
  effects(on){lean=!on},reduce(on){reduced=on}}
 else renderer.setAnimationLoop(loop)
}
init().catch(e=>{$('#sub').textContent=e.message;console.error(e)})
