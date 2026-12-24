import {battle,enemy,bearing,distance,delta,move} from './blade-combat.mjs'
import {company,turns} from './foes.mjs'
import {arriving,leaving,spawn,target} from './threshold-route.mjs'
const {min,max,abs,hypot,sin,cos,PI}=Math
const clamp=(v,a,b)=>min(b,max(a,v))
export const cover=[[-4.3,49,.89],[4.3,49,.89],[-5.9,20,.87],[5.9,20,.87],[-5.9,8,.87],[5.9,8,.87]]
export const floor=()=>0
export const near=s=>s.stage===1&&s.p.z<10
export function clear(x,z,r=0){
 const lane=z<73.5-r&&z> -21+r&&abs(x)<(z>26?6.7:z>0?8:3.7)-r
 const turn=z< -13-r&&z> -21+r&&x>0&&x<13.5-r
 if(abs(z-26)<.55+r&&abs(x)>2.53-r||abs(z)<1+r&&abs(x)>2.2-r)return false
 return arriving(3,x,z,r)||leaving(4,x,z,r)||(lane||turn)&&!cover.some(([X,Z,R])=>hypot(x-X,z-Z)<R+r)
}
function visible(p,f){
 if(!f||f.hidden||f.arrive||abs(f.z-p.z)>20||p.x>10)return false
 const n=Math.ceil(distance(p,f)*3)
 for(let i=1;i<n;i++)if(!clear(p.x+(f.x-p.x)*i/n,p.z+(f.z-p.z)*i/n,.04))return false
 return true
}
export function aim(s){
 const {p}=s
 if(s.stage===4)return p.z< -16||p.x>4?target(4):{x:0,z:-18}
 if(s.stage>=2&&!s.foes.some(f=>f.hp))return {x:0,z:-3}
 return p.lock||s.foes.filter(f=>f.hp).sort((a,b)=>distance(p,a)-distance(p,b))[0]||{x:0,z:6}
}
export function journey(emit,checkpoint=''){
 let s,contact,guests,queue
 const blank={hidden:true,hp:0,dead:2}
 function constrain(a,angle,d){
  const r=a.r||.35,ox=a.x-d*sin(angle),oz=a.z-d*cos(angle)
  if(s.stage<4)a.z=max((s.stage===0?27:1.32)+r,a.z)
  if(s.stage===2&&a===s.p)a.z=min(25-r,a.z)
  for(const [x,z,h] of cover){
   if(hypot(a.x-x,a.z-z)>=h+r)continue
   const t=Math.atan2(a.x-x,a.z-z)
   a.x=x+sin(t)*(h+r+.002);a.z=z+cos(t)*(h+r+.002)
  }
  if(clear(a.x,a.z,r))return
  if(clear(ox,a.z,r))a.x=ox
  else if(clear(a.x,oz,r))a.z=oz
  else {a.x=ox;a.z=oz}
 }
 function deflect(p,f,a){
  if(f.boss&&f.wind>.31&&a.i!==5&&!p.power&&cos(f.yaw-bearing(f,p))>.42){emit('shield',f);return true}
  if(f.role!=='stalker'||f.stun||f.swing||f.wind||p.power||a.i===5||cos(f.yaw-bearing(f,p))<.36)return false
  f.poise+=a.i===4?65:26
  if(f.poise>=100){f.stun=1;f.poise=0;emit('break',f);return false}
  emit('shield',f);return true
 }
 function dash(){
  const {p,wolf:w}=s
  const f=aim(s)
  if(!f.hp||!visible(p,f)||distance(p,f)>15)return
  p.wolfCD=2.6;p.inv=.34;p.yaw=bearing(p,f)
  p.evade=min(.19,max(0,distance(p,f)-1.34)/24);p.dir=p.yaw;p.wolfStep=true
  w.target=f;w.rush=.39;w.sync=!!(p.counter||f.stun);w.cd=1.6
  emit('rush',p)
 }
 function ally(dt){
  const {p,wolf:w}=s
  const f=aim(s)
  w.cd=max(0,w.cd-dt)
  if(f.hp&&s.stage<3&&!w.cd&&distance(p,f)<5&&visible(p,f)){
   w.target=f;w.rush=.42;w.cd=2.2;w.sync=!!(p.counter||f.stun)
  }
  const foe=w.rush?w.target:f
  const fighting=foe?.hp&&s.stage<3&&(w.rush||distance(p,foe)<6)
  const a=fighting?bearing(foe,p)+(f.boss?1.49:1.89):p.yaw+2.15
  const dest=fighting?{x:foe.x+sin(a)*1.36,z:foe.z+cos(a)*1.36}:{x:p.x+sin(a)*1.8,z:p.z+cos(a)*1.8}
  if(s.stage===4){
   if(p.z< -16||p.x>4){dest.x=min(13,p.x+3);dest.z=-18}
   else {dest.x=-1.2;dest.z=max(-18,p.z-3)}
  }
  if(!clear(dest.x,dest.z,.48))Object.assign(dest,{x:p.x,z:p.z})
  const d=distance(w,dest),angle=bearing(w,dest)
  w.yaw+=clamp(delta((d>.25?angle:fighting?bearing(w,foe):p.yaw)-w.yaw),-9*dt,9*dt)
  if(d>.18)move(w,angle,min(d,dt*(w.rush?18:8.2)))
  if(distance(p,w)>7.8){
   w.x=p.x;w.z=p.z
  }
  if(w.rush){
   w.rush=max(0,w.rush-dt)
   if(!w.rush&&foe?.hp&&distance(w,foe)<2.6&&visible(w,foe)){
    foe.hp=max(1,foe.hp-(w.sync?36:12));foe.flash=.12;foe.wind=foe.swing=0
    if(foe.boss&&foe.recover>.45)emit('interrupt',foe)
    foe.stun=foe.boss?(w.sync?.72:.29):w.sync?1.1:.61;foe.recover=0;foe.poise=0;emit(w.sync?'sync':'assist',foe)
   }
  }
 }

 function entrance(f,dt,resolve){
  if(guests.act(f,dt,resolve))return true
  if(!f.boss)return false
  contact=resolve
  const {p}=s
  if(f.swing){f.swing=max(0,f.swing-dt);return true}
  if(f.wind){
   f.wind=max(0,f.wind-dt)
   if(f.wind>.21)f.yaw+=delta(bearing(f,p)-f.yaw)*dt*7
   if(f.wind<.17)move(f,f.yaw,min(15*dt,max(0,distance(f,p)-1.38)))
   if(!f.wind){
    f.swing=.32;f.recover=.57;f.cd=.12
    s.echo={...f,shadow:true,role:'echo',hp:1,action:'cleave',wind:.68,duration:.68,swing:0,kind:0,reach:3.48}
    resolve(f);emit('steel',f)
   }
   return true
  }
  if(f.recover>0){f.recover=max(0,f.recover-dt);return true}
  f.cd=max(0,f.cd-dt)
  f.yaw=bearing(f,p)
  if(distance(f,p)>4.15)move(f,f.yaw,dt*4.85)
  else if(!f.cd){
   f.kind=1;f.action=f.seq++%2?'bash':'chop';f.reach=3.25
   f.duration=f.wind=f.hp<f.max*.5?.48:.63;emit('tell',f)
  }
  return true
 }
 const wave=[
  {role:'stalker',x:-3.25,z:48,hp:235,slot:0,cd:.16,at:61,gap:0,say:'pair'},
  {role:'raider',x:3.25,z:47,hp:265,slot:1,cd:.43,at:61},
  {breed:'bronze',type:'mirror',at:61,d:5}
 ]
 function advance(dt,spawn){
  const {p,foes}=s
  guests.tick(dt)
  if(!p.hp)return
  const e=s.echo
  if(e&&foes[0]?.hp){
   if(e.wind){
    e.wind=max(0,e.wind-dt)
    if(!e.wind){e.swing=.32;contact(e);emit('echo',e)}
   }else if((e.swing-=dt)<=0)s.echo=null
  }else s.echo=null
  if(s.stage===0)queue.tick(dt,s,e=>{
   if(e.breed)return guests.bring(e)
   if(e.say)emit(e.say,p)
   return s.cast[e.slot]=Object.assign(spawn(e.role,e.x,e.z,e.hp,e.cd),{constrain})
  })
  if(s.stage===2&&!foes.length){
   s.cast[2]=Object.assign(spawn('raider',0,5.7,1080,.79),{boss:true,enraged:true,constrain,r:.71})
  }
  if((s.stage||queue.done)&&foes.length&&foes.every(f=>!f.hp&&f.dead>.93)){
   foes.length=0;p.hp=min(p.maxHp,p.hp+40);p.lock=null;s.echo=null
   if(s.stage===0){s.stage=1;emit('hall',p)}
   else {s.stage=3;s.gate=0;emit('broken',s.cast[2])}
  }
  if(near(s)&&!p.y&&!p.attack&&!p.evade){
   s.phase='film';s.origin={x:p.x,z:p.z,lyra:{...s.lyra}}
   Object.assign(p,{held:false,buffer:0,guard:0,lock:null,run:0,power:0})
   emit('truth',p)
  }
  if(s.stage===3&&(s.gate+=dt)>2.4){s.stage=4;emit('exit',p)}
  ally(dt)
  const l=s.lyra
  let target=s.stage===2?{x:-6.1,z:4.5}:{x:p.x-1.22,z:p.z+1.25}
  if(!clear(target.x,target.z,.37))target={x:p.x,z:p.z}
  for(const z of [26,0]){
   if(l.z>z+1&&target.z<z+1)target={x:0,z:z-1.3}
   else if(l.z<z-1&&target.z>z-1)target={x:0,z:z+1.3}
  }
  if(l.z> -14&&p.x>3.2)target={x:0,z:-17}
  const d=distance(l,target),before={x:l.x,z:l.z}
  l.walk=d>(l.walk?.17:.55)
  const goal=l.walk?bearing(l,target):s.stage===2?bearing(l,s.foes[0]||p):p.yaw
  l.yaw+=clamp(delta(goal-l.yaw),-6*dt,6*dt)
  l.speed+=((l.walk?min(8.2,d*4+.6)*max(0,cos(goal-l.yaw)):0)-l.speed)*(1-Math.exp(-dt*12))
  if(l.walk)move(l,l.yaw,min(d,l.speed*dt))
  const step=distance(l,before)
  l.stride+=step*(4.2-2.56*clamp((l.speed-2)/4,0,1))
  l.weight+=(min(1,step/dt*.38)-l.weight)*(1-Math.exp(-dt*13))
 }
 s=battle('hunt',emit,{units:[],forest:true,constrain,advance,entrance,visible,deflect,dash,awake:()=>true})
 const {p,input,tick}=s
 p.maxHp=250
 p.hp=p.maxHp
 s.stage=max(0,({'Mirror Hall':1,Captain:2,'Eclipse Gate':4})[checkpoint]||0)
 guests=company(s,emit,{constrain,clear:(x,z,r)=>clear(x,z,r)&&z>27+r})
 queue=turns(wave)
 s.cast=[blank,blank,blank];s.phase='play';s.leading=s.bond=true;p.unbound=false
 s.pendant='lyra';s.destroyed=s.transferred=s.stage>=2;s.film=s.destroyed?45:0;s.gate=s.stage===4?3:0
 Object.assign(p,{x:0,z:[spawn(3).z,22,9,9,4][s.stage]})
 s.wolf=Object.assign(enemy(1.65,p.z+.45,0,true),{role:'wolf',yaw:PI,cd:0,r:.42,recover:0,rush:0,constrain})
 s.lyra={x:-1.3,z:p.z+1,yaw:PI,walk:false,speed:0,stride:0,weight:0,r:.29,constrain}
 s.captain=Object.assign(enemy(0,5.7,2,true),{role:'raider',boss:true,yaw:0})
 function finish(){
  s.film=45;s.phase='play';s.stage=2;s.destroyed=s.transferred=true
  Object.assign(p,{x:0,z:9,yaw:PI,inv:.66,hp:p.maxHp})
  Object.assign(s.lyra,{x:-1.35,z:8,yaw:2.55,walk:false,speed:0,weight:0})
  Object.assign(s.wolf,{x:2.16,z:7.52,yaw:PI,rush:0,cd:.32})
  emit('duel',p)
 }
 s.input=k=>{
  if(s.phase==='film'){if(k==='skip')finish();return}
  input(k)
 }
 s.tick=dt=>{
  if(s.phase==='film'){
   s.time+=dt;s.film+=dt
   s.captain.x=s.film>=6&&s.film<23?-2.34:0
   const u=min(1,s.film/1.4)
   p.x=s.origin.x*(1-u);p.z=s.origin.z*(1-u)+9*u;p.yaw=PI
   const l=s.lyra,a=s.origin.lyra,b=min(1,s.film/4),k=b*b*(3-2*b)
   l.x=a.x+(-1.35-a.x)*k;l.z=a.z+(8-a.z)*k;l.yaw=a.yaw+delta(2.55-a.yaw)*k
   l.weight=a.weight*(1-k)
   const step=min(1,max(0,(s.film-4)/2),max(0,(21-s.film)/2))
   Object.assign(s.wolf,{x:2.16-.48*step,z:7.52-5.43*step,yaw:PI})
   if(s.film>=45)finish()
   return
  }
  tick(dt)
 }
 return s
}
