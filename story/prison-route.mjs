import {battle,enemy,bearing,distance,delta,move} from './blade-combat.mjs'
import {company,turns} from './foes.mjs'
import {arriving,leaving,spawn,target} from './threshold-route.mjs'
const {min,max,abs,hypot,sin,cos,PI}=Math
const clamp=(v,a,b)=>min(b,max(a,v))
export const cover=[[-3.9,98,.89],[3.9,90,.89],[-4,74,.92],[4,65,.92],[-4.9,42,1],[4.9,33,1]]
export const width=z=>z>53?5.75:z>17?7.25:4.6
export const floor=()=>0
export const cell={x:.45,z:8}
export const near=s=>s.stage===3&&distance(s.p,cell)<2.35&&!s.p.y&&!s.p.evade&&!s.p.attack
export function clear(x,z,r=0){
 const lane=z<114-r&&z> -54+r&&abs(x)<width(z)-r
 const turn=z> -54+r&&z< -46-r&&x>0&&x<26-r
 const stair=x>18+r&&x<26-r&&z> -54+r&&z< -11.2-r
 if(x<12&&([84,54,18,-12].some(k=>abs(z-k)<.58+r&&abs(x)>2.34-r)||abs(z-12)<.3+r&&abs(x)>1.33-r||abs(z-7.1)<.38+r&&x>1.28-r))return false
 return arriving(2,x,z,r)||leaving(3,x,z,r)||(lane||turn||stair)&&!cover.some(([X,Z,R])=>hypot(x-X,z-Z)<R+r)
}
function visible(p,f){
 if(!f||f.hidden||f.arrive||abs(f.z-p.z)>20||p.x>10)return false
 const n=Math.ceil(distance(p,f)*3)
 for(let i=1;i<n;i++)if(!clear(p.x+(f.x-p.x)*i/n,p.z+(f.z-p.z)*i/n,.04))return false
 return true
}
export function aim(s){
 const {p}=s
 if(s.stage===4){
  if(p.x>20||p.x>18&&p.z> -46)return target(3)
  if(p.z< -48||p.x>5)return {x:22,z:-50}
  return {x:0,z:-51}
 }
 return p.lock||s.foes.filter(f=>f.hp).sort((a,b)=>distance(p,a)-distance(p,b))[0]||cell
}
export function journey(emit,checkpoint=''){
 let s,guests,queue
 const blank={hidden:true,hp:0,dead:2}
 function constrain(a,angle,d){
  const r=a.r||.35,ox=a.x-d*sin(angle),oz=a.z-d*cos(angle)
  if(s.stage<4)a.z=max([80,55,19,7.9][s.stage]+r,a.z)
  if(s.stage<4&&a===s.p&&distance(a,cell)<.72){
   const dir=bearing(cell,a)
   a.x=cell.x+.72*sin(dir);a.z=cell.z+.72*cos(dir)
  }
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
  const a=fighting?bearing(foe,p)+1.89:p.yaw+2.15
  const dest=fighting?{x:foe.x+sin(a)*1.36,z:foe.z+cos(a)*1.36}:{x:p.x+sin(a)*1.8,z:p.z+cos(a)*1.8}
  if(s.stage===4){
   if(p.x>18){dest.x=23.2;dest.z=min(-10,p.z+3)}
   else if(p.z< -48||p.x>5){dest.x=min(22,p.x+3);dest.z=-51}
   else {dest.x=-1.4;dest.z=max(-51,p.z-3)}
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
   if(!w.rush&&foe.hp&&distance(w,foe)<2.6&&visible(w,foe)){
    foe.hp=max(1,foe.hp-(w.sync?36:12));foe.flash=.12;foe.wind=foe.swing=0
    if(foe.boss&&foe.recover>.45)emit('interrupt',foe)
    foe.stun=foe.boss?(w.sync?.72:.29):w.sync?1.1:.61;foe.recover=0;foe.poise=0;emit(w.sync?'sync':'assist',foe)
   }
  }
 }

 const waves=[[
  {role:'stalker',x:-1,z:92,hp:151,slot:0,cd:.38,at:103,turn:.88,say:'whistle'},
  {breed:'sentinel',type:'stand',at:97}
 ],[
  {role:'stalker',x:2.5,z:63,hp:180,slot:0,cd:.22,at:73,gap:0,say:'pair'},
  {role:'raider',x:-2.4,z:58,hp:190,slot:1,cd:.66,at:73},
  {breed:'minotaur',type:'run',at:73,from:{x:0,z:56.4},to:{x:0,z:61.5},pace:7}
 ],[
  {role:'raider',x:0,z:33,hp:610,slot:2,cd:.38,at:45,say:'axe'}
 ]]
 function advance(dt,spawn){
  const {p,foes}=s
  guests.tick(dt)
  function add(role,x,z,hp,slot,cd){
   const f=spawn(role,x,z,hp,cd)
   f.constrain=constrain;f.slot=slot;s.cast[slot]=f
   if(slot===2){f.r=.87;f.boss=true;f.enraged=true}
   return f
  }
  if(s.stage<3)queue.tick(dt,s,e=>{
   if(e.breed)return guests.bring(e)
   const f=add(e.role,e.x,e.z,e.hp,e.slot,e.cd)
   if(e.turn){f.yaw=Math.PI;f.turn=e.turn}
   if(e.say)emit(e.say,p)
   return f
  })
  if(queue.done&&foes.length&&foes.every(f=>!f.hp&&f.dead>1)){
   foes.length=0;s.cast=[blank,blank,blank];s.stage++;queue=turns(waves[s.stage]||[])
   p.hp=min(p.maxHp,p.hp+30);p.lock=null
   emit(['','block','yard','clearCell'][s.stage],p)
  }
  ally(dt)
  if(s.stage===4){
   const l=s.lyra
   const a=p.yaw-2.38
   const target={x:p.x+sin(a)*1.65,z:p.z+cos(a)*1.65}
   if(!clear(target.x,target.z,.52))Object.assign(target,{x:p.x,z:p.z})
   const gap=distance(l,target),yaw=bearing(l,target)
   l.walk=gap>.2
   if(l.walk)move(l,yaw,min(gap,dt*min(8,3+gap*2)))
   l.yaw+=clamp(delta((l.walk?yaw:p.yaw)-l.yaw),-dt*6,dt*6)
   if(distance(l,p)>6.4)Object.assign(l,clear(target.x,target.z,.4)?target:{x:p.x,z:p.z})
  }
 }
 function entrance(f,dt,resolve){
  if(guests.act(f,dt,resolve))return true
  if(f.turn>0){
   f.turn-=dt;f.yaw+=delta(bearing(f,s.p)-f.yaw)*dt*5
   return true
  }
  if(f.boss){
   if(f.swing&&!f.recover){f.recover=f.action==='crush'?.97:.66;emit('impact',f)}
   if(f.stun)f.recover=0
  }
  return false
 }
 s=battle('hunt',emit,{units:[],gallery:false,prison:true,forest:true,constrain,advance,entrance,visible,deflect,dash,awake:()=>true})
 const {p,input,tick}=s
 s.stage=max(0,['','Cell Block','Axe Hall','Lyra','Ancient Corridor'].indexOf(checkpoint))
 guests=company(s,emit,{constrain,clear:(x,z,r)=>clear(x,z,r)&&z>([80,55,19][s.stage]||0)+r})
 queue=turns(waves[s.stage]||[])
 if(!s.stage)guests.rest('sentinel',-4.6,88.4,1.35,'stand')
 s.cast=[blank,blank,blank];s.phase='play';s.leading=s.bond=true;p.unbound=false
 s.free=s.mark=s.stage===4;s.pendant=s.free?'lyra':'zafu';s.film=s.free?25:0;s.action=s.free?2.8:0
 Object.assign(p,{x:0,z:[spawn(2).z,78,51,13,4][s.stage],hp:250,maxHp:250})
 s.wolf=Object.assign(enemy(1.65,p.z+.45,0,true),{role:'wolf',yaw:PI,cd:0,r:.42,recover:0,rush:0,constrain})
 s.lyra={...cell,yaw:0,walk:false,r:.29,constrain}
 if(s.free)Object.assign(s.lyra,{x:-1.3,z:5,yaw:PI})
 function finish(){
  s.film=25;s.phase='play';s.stage=4;s.mark=true;p.yaw=PI;s.pendant='lyra';p.inv=.3
  Object.assign(s.lyra,{x:.73,z:8.12,yaw:PI})
  emit('together',p)
 }
 s.input=k=>{
  if(s.phase==='film'&&k==='skip'){finish();return}
  if(s.phase!=='play')return
  if(k==='free'){
   if(!near(s))return
   s.phase='release';s.origin={x:p.x,z:p.z,yaw:p.yaw}
   Object.assign(p,{held:false,buffer:0,guard:0,lock:null,run:0,inv:3,power:0,chain:0})
   emit('reach',p);return
  }
  input(k)
 }
 s.tick=dt=>{
  if(s.phase==='play'){tick(dt);return}
  s.time+=dt
  if(s.phase==='release'){
   const t=s.action=min(2.8,s.action+dt),a=s.origin,u=min(1,t/.51),k=u*u*(3-2*u)
   p.x=a.x+(-.29-a.x)*k;p.z=a.z+(8.48-a.z)*k;p.yaw=a.yaw+delta(2.19-a.yaw)*k
   p.run=u<1?3:0
   s.wolf.x+=(2.92-s.wolf.x)*dt*4;s.wolf.z+=(10.4-s.wolf.z)*dt*4;s.wolf.yaw=-2.2
   if(t>=1.56&&!s.free){s.free=true;emit('snap',p)}
   if(t>=2.8){s.phase='film';emit('reunion',p)}
  }else{
   s.film+=dt
   p.run=0
   if(s.film>=12.6)s.pendant='lyra'
   if(s.film>=17.2)s.mark=true
   if(s.film>=25)finish()
  }
 }
 return s
}
