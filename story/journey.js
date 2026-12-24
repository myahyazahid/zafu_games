import * as T from 'three'
import {start,saves,anchor,names,routes,events,advance,pending,guide,clear,height,inside,clamp} from './journey-map.mjs'
import {landscape} from './journey-landscape.js'
import {actors,ease} from './journey-actors.js'
const $=s=>document.querySelector(s),scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.045,68)
const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
let quality=1
function resize(){
 const scale=Math.min(1,720/innerHeight,1280/innerWidth)*quality
 renderer.setSize(innerWidth*scale,innerHeight*scale,false)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
resize();window.onresize=resize
const sun=new T.DirectionalLight(0xffdb9d,2.45),rim=new T.DirectionalLight(0x91d6ff,1.7)
sun.position.set(5,8,4);rim.position.set(-3,4,-6)
const torch=new T.PointLight(0xffac61,9,7)
scene.add(sun,rim,new T.HemisphereLight(0xdfeaff,0x94798a,1.46),torch)
scene.background=new T.Color();scene.fog=new T.Fog(0,9,44)
const build=landscape(),db=saves(windowStorage()),keys=new Set()
function windowStorage(){try{return localStorage}catch{return null}}
let originMenu,active,ready,v,p,animate,playing=false,clock=0,blocked=false,inject=false,frozen=false,loads=0,freed=0,peak=0,notice=0
let audio,gain,osc,water
function sound(){
 if(!window.AudioContext)return
 if(!audio){
  audio=new AudioContext()
  const sound=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),samples=sound.getChannelData(0)
  for(let i=1;i<samples.length;i++)samples[i]=.86*samples[i-1]+.14*(Math.random()*2-1)
  const source=audio.createBufferSource()
  source.buffer=sound;source.loop=true;water=audio.createGain();water.gain.value=0
  source.connect(water).connect(audio.destination);source.start()
  gain=audio.createGain();osc=audio.createOscillator()
  gain.gain.value=0;osc.connect(gain).connect(audio.destination);osc.start()
 }
 audio.resume().catch(()=>{})
}
function load(i){
 if(TEST_BUILD&&inject){inject=false;throw Error('Test failure')}
 const before=performance.now(),chunk=build(i)
 peak=Math.max(peak,performance.now()-before);loads++
 return chunk
}
function discard(chunk){if(chunk){chunk.dispose();freed++}}
function activate(chunk){
 discard(active);active=chunk;scene.add(active.group)
 scene.background.setHex([0xf2bd94,0x87bbc0,0xefa970,0x495472,0x7e81b5,0xb14839,0xffc59a][chunk.area])
 scene.fog.color.copy(scene.background)
}
function reset(state){
 discard(ready);ready=null;blocked=false;v={...state}
 activate(load(v.area))
 p={...anchor(v),y:0,vy:0,roll:0,cool:0,air:false,yaw:0,face:Math.PI,speed:0,action:null}
 keys.clear();clock=0
}
function save(){db.write(v);notice=clock+1.6}
function prefetch(dir){
 if(blocked||!dir||ready?.area===v.area+dir)return
 discard(ready);ready=null
 try{ready=load(v.area+dir)}catch{blocked=true}
}
function stream(){
 const z=p.s-v.area*75,dir=Math.sign(z)
 if(Math.abs(z)<22){
  discard(ready);ready=null;blocked=false;return
 }
 if(Math.abs(z)>26)prefetch(dir)
 if(Math.abs(z)<38.5)return
 if(!ready||p.y||p.roll){
  const limit=ready?44:38.49
  p.s=75*v.area+dir*Math.min(limit,Math.abs(z));return
 }
 activate(ready);ready=null;v.area+=dir
 if(dir>0&&events[v.progress][1]<v.area&&events[v.progress+1]?.[1]===v.area)v.progress++
 save()
}
function canAct(){return pending(v)&&Math.hypot(p.x,p.s-v.area*75+.86)<2.05&&!p.y&&!p.roll&&!p.action}
function direction(){
 const f=+keys.has('KeyW')-keys.has('KeyS'),r=+keys.has('KeyD')-keys.has('KeyA')
 return [Math.atan2(r,f)+p.yaw,!!(r||f)]
}
function press(k){
 if(k==='KeyR'&&blocked){blocked=false;return}
 if(p.action||(!p.y&&p.vy>0))return
 if(k==='KeyF'&&canAct())p.action={time:0,x:p.x,s:p.s,yaw:p.yaw,face:p.face,done:false}
 if(k==='Space'&&!p.y&&!p.roll)p.vy=8
 if(k==='ShiftLeft'&&!p.cool&&!p.air){
  p.roll=.35;p.cool=.72;p.dash=direction()[0];p.air=!!p.y
 }
}
const turn=(a,b,w)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*w
function step(dt){
 if(!playing)return
 clock+=dt
 const c=75*v.area,a=p.action
 if(a){
  a.time+=dt;p.speed=0;p.vy=0
  const k=ease(a.time,0,.44)
  p.x=a.x*(1-k);p.s=T.MathUtils.lerp(a.s,c-(v.area===6?.72:.86),k);p.face=turn(a.face,Math.PI,k)
  if(!a.done&&a.time>=(v.area===3?1.8:1.96)){
   a.done=true;if(advance(v,p.s,true))save()
  }
  if(a.time>=2.68){p.action=null;p.yaw=0}
  return
 }
 p.yaw+=(+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*2.55
 const [angle,moving]=direction(),dir=p.roll?p.dash:angle
 const dist=p.roll?Math.min(dt,p.roll)*2.75/.35:moving?(keys.has('KeyC')?8:4.65)*dt:0
 p.roll=Math.max(0,p.roll-dt);p.cool=Math.max(0,p.cool-dt)
 if(dist)p.face=turn(p.face,Math.PI-dir,1-Math.exp(-19*dt))
 p.vy-=19*dt;p.y=Math.max(0,p.y+p.vy*dt)
 if(!p.y){p.vy=0;p.air=false}
 const x=p.x+Math.sin(dir)*dist,s=p.s+Math.cos(dir)*dist
 const prevX=p.x,prevS=p.s
 if(clear(x,p.s))p.x=x
 if(clear(p.x,s)&&(!pending(v)||s<c-.63))p.s=s
 stream()
 p.speed=Math.hypot(p.x-prevX,p.s-prevS)/dt
 if(!p.y&&!p.roll&&advance(v,p.s)){
  save()
  if(v.progress===events.length-1)menu('end')
 }
}
function draw(dt){
 const i=v.area,z=p.s-i*75,h=height(p.s),t=p.action?.time||0
 const k=ease(t,0,.68)*(1-ease(t,2,2.68))
 const yaw=p.action?turn(turn(p.action.yaw,1.08,ease(t,0,.68)),0,ease(t,2,2.68)):p.yaw
 const target=new T.Vector3(p.x,h+1.32+p.y-.3*k,-p.s-.36*k)
 const ray=new T.Vector3(-Math.sin(yaw),.32,Math.cos(yaw))
 let arm=4.35-2.13*k
 for(let d=.15;d<=arm+.25;d+=.14){
  if(!clear(target.x+ray.x*d,-target.z-ray.z*d)){arm=Math.max(.24,d-.33);break}
 }
 camera.position.copy(target).addScaledVector(ray,arm);camera.lookAt(target)
 torch.position.set(p.x+.7,h+2.2,-p.s+.9)
 for(const {mesh,kind,y,s} of active.parts){
  const lift=1-ease(Math.min(Math.abs(p.s-s),Math.abs(-camera.position.z-s)),2.9,5.1)
  if(kind==='barrier')mesh.position.y=y-2.4*(p.action?ease(t,1.94,2.66):+!pending(v))
  else if(kind==='bridge')mesh.position.y=y+.55*(p.action?ease(t,1.28,1.92):+!pending(v))
  else if(kind==='gate'){mesh.rotation.x=-1.56*lift;mesh.position.y=y+2.95*lift}
  else mesh.position.y=y-4*ease(p.s,s+1.5,s+5)
 }
 if(active.dust){active.dust.position.y=height(410)-.3+.27*Math.sin(clock*2);active.dust.material.opacity=.82-.58*ease(p.s,406,410)}
 if(gain&&playing){
  water.gain.setTargetAtTime(.4*(1-ease(Math.abs(p.s-100),2,17)),audio.currentTime,.1)
  osc.frequency.setTargetAtTime(t>1&&t<2?220:55+i*6,audio.currentTime,.08)
  gain.gain.setTargetAtTime(t>1&&t<2?.032:.002,audio.currentTime,.04)
 }
 animate(p,v,dt,clock)
 renderer.render(scene,camera)
 const [x,s]=guide(v,p.x,p.s),j=z>17?i:z< -17?i-1:-1
 $('#zone').textContent='AETHERIA   ◆   0'+(i+1)
 $('#title').textContent=routes[j]||names[i]
 $('#hint b').style.transform='rotate('+(Math.atan2(x-p.x,s-p.s)-yaw)+'rad)'
 $('#hint span').textContent=blocked?'R · Retry passage':p.action?(i===3?'Releasing the clasp':'Lifting Lyra'):canAct()?(i===3?'F · Free Lyra':'F · Pull Lyra up'):pending(v)?'Reach Lyra':i===6?'Reach the ridge':'Head to '+names[i+1]
 $('#status').textContent=db.session?'Session only':clock<notice?'Checkpoint saved':''
}
function resume(){
 try{sound()}catch{gain=null;audio=null}
 keys.clear();playing=true;$('main').hidden=true;$('#hud').hidden=false
}
function begin(){reset(start());save();resume()}
function menu(mode){
 playing=false;keys.clear();audio?.suspend().catch(()=>{})
 $('main').hidden=false;$('#hud').hidden=true
 const buttons=$('#buttons');buttons.replaceChildren()
 function button(label,click){
  const b=document.createElement('button');b.textContent=label;b.onclick=click
  buttons.append(b,document.createElement('br'))
 }
 const pause=mode==='pause',done=db.current?.progress===events.length-1
 $('h1').textContent=pause?'Paused':mode==='confirm'?'Start over?':mode==='end'?'The Ridge':'The Crossing'
 $('p').textContent=mode==='confirm'?'Replace this journey checkpoint?':pause?names[v.area]:db.broken?'Unreadable checkpoint. Start over to replace it.':done?'Journey complete · Lyra is safe.':'Seven arenas   ·   Six passages   ·   Two rescues'
 if(mode==='confirm'){button('Cancel',()=>menu(originMenu));button('Replace checkpoint',begin);return}
 if(pause){
  button('Resume',resume);button('Retry checkpoint',()=>{reset(db.current);resume()})
 }else if(db.current&&!done)button('Continue · '+names[db.current.area],()=>{reset(db.current);resume()})
 button('New journey',()=>{
  if(db.current||db.broken){originMenu=mode;menu('confirm')}else begin()
 })
 if(mode==='end')button('Return to title',()=>menu('title'))
}
window.onkeydown=e=>{
 if(e.repeat||!animate)return
 if(e.code==='Escape'){
  if(playing)menu('pause')
  else if($('h1').textContent==='Paused')resume()
  else if($('h1').textContent==='Start over?')menu(originMenu)
 }else if(playing){keys.add(e.code);press(e.code)}
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{if(playing)menu('pause')}
canvas.onmousemove=e=>{if(playing&&!p.action)p.yaw+=e.movementX*.005}
let prev=0,slow=0
function frame(now){
 const elapsed=(now-prev)/1000;prev=now
 if(playing&&!frozen){
  const dt=clamp(elapsed,.001,.06)
  step(dt);draw(dt)
  slow=elapsed>.039?slow+1:Math.max(0,slow-1)
  if(slow>=18&&quality===1){quality=.75;resize()}
 }
 requestAnimationFrame(frame)
}
actors(scene).then(fn=>{
 animate=fn;reset(start());draw(0);menu('title')
 if(TEST_BUILD)window.qa={reset,resume,step,draw,keys,press,menu,db,save,
  get p(){return p},get v(){return v},fail(){inject=true},freeze(x){frozen=x},
  stats:()=>({loads,freed,peak,blocked,playing,quality,...renderer.info.memory,...renderer.info.render})}
 requestAnimationFrame(frame)
}).catch(e=>{$('p').textContent='Unable to prepare journey. Reload to retry.';console.error(e);throw e})
