import {battle,enemy,bearing,distance,delta,move} from './blade-combat.mjs'
import {company,turns} from './foes.mjs'
import {arriving,leaving,spawn,target} from './threshold-route.mjs'
const {min,max,abs,hypot,sin,cos,PI}=Math
const clamp=(v,a,b)=>min(b,max(a,v))
export const cover=[[-3.75,99,1.68],[2.45,94,1.05],[-2.45,85,1.12],[3.35,70,1.15],[-4.85,49,1.24],[3.8,45,1.18],[-3.7,32,1.18],[3.2,24,1.1],[-2.35,13,.9]]
export const width=z=>z>75?6.7:z>62?5.5:z>28?8.4:z>15?5.8:z> -19?3.12:4.35
export const floor=(x,z)=>x>17?-4-clamp((z+46)*.24,0,8):-clamp((-z-20)*.19,0,4)
export function clear(x,z,r=0){
 const lane=z<114-r&&z> -54+r&&abs(x)<width(z)-r
 const turn=z> -54+r&&z< -46-r&&x>0&&x<26-r
 const stair=x>18+r&&x<26-r&&z> -54+r&&z< -9-r
 return arriving(1,x,z,r)||leaving(2,x,z,r)||(lane||turn||stair)&&!cover.some(([X,Z,R])=>hypot(x-X,z-Z)<R+r)
}
function visible(p,f){
 if(!f||f.hidden||f.arrive||abs(f.z-p.z)>20||p.x>10)return false
 const n=Math.ceil(distance(p,f)*3)
 for(let i=1;i<n;i++)if(!clear(p.x+(f.x-p.x)*i/n,p.z+(f.z-p.z)*i/n,.04))return false
 return true
}
export function aim(s){
 const p=s.p
 if(s.stage===3||s.phase==='crossing'){
  if(p.x>18)return target(2)
  if(p.z< -48||p.x>5)return {x:22,z:-50}
  return {x:0,z:-51}
 }
 if(s.stage===2&&p.z<10)return {x:0,z:-10}
 return p.lock||s.foes.filter(f=>f.hp).sort((a,b)=>distance(p,a)-distance(p,b))[0]||{x:0,z:p.z-7}
}
export function journey(emit,checkpoint=''){
 let s,guests,queue
 const blank={hidden:true,hp:0,dead:2}
 function constrain(a,angle,d){
  const r=a.r||.35,ox=a.x-d*sin(angle),oz=a.z-d*cos(angle)
  if(a===s.p&&s.stage===3&&a.z> -7.2&&a.x<8)a.z=-7.2
  if(a.role==='caster'){
   a.z=clamp(a.z,a.post-3,a.post+2)
   a.x=clamp(a.x,-width(a.z)+1,width(a.z)-1)
  }
  if(a===s.p&&s.stage<2&&s.foes.some(f=>f.hp))a.z=max(s.stage?27:71,a.z)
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
 function intercept(q){
  if(clear(q.x,q.z,.09))return false
  emit('stone',q);return true
 }
 function deflect(p,f,a){
  if(f.role!=='stalker'||f.stun||f.swing||f.wind||p.power||a.i===5||cos(f.yaw-bearing(f,p))<.36)return false
  f.poise+=a.i===4?65:26
  if(f.poise>=100){f.stun=1;f.poise=0;emit('break',f);return false}
  emit('shield',f);return true
 }
 function dash(){
  const {p,wolf:w}=s
  if(s.phase==='falling'||s.phase==='crossing')return
  if(s.stage===2&&p.z<=4.9&&p.z>=0&&!p.y){
   s.phase='crossing';s.arc={x:p.x,z:p.z,t:0,wx:w.x,wz:w.z}
   p.wolfCD=2.6;p.inv=1;p.yaw=PI;p.lock=null;p.held=false;p.buffer=0
   emit('rush',p);return
  }
  const f=aim(s)
  if(!f.hp||!visible(p,f)||distance(p,f)>15||s.stage===2)return
  p.wolfCD=2.6;p.inv=.34;p.yaw=bearing(p,f)
  p.evade=min(.19,max(0,distance(p,f)-1.34)/24);p.dir=p.yaw;p.wolfStep=true
  w.target=f;w.rush=.39;w.sync=!!(p.counter||f.stun);w.cd=1.6
  emit('rush',p)
 }
 function ally(dt){
  const {p,wolf:w}=s
  const f=aim(s)
  w.cd=max(0,w.cd-dt)
  if(f.hp&&s.stage!==2&&!w.cd&&distance(p,f)<5&&visible(p,f)){
   w.target=f;w.rush=.42;w.cd=2.2;w.sync=!!(p.counter||f.stun)
  }
  const foe=w.rush?w.target:f
  const fighting=foe?.hp&&s.stage<2&&(w.rush||distance(p,foe)<6)
  const a=fighting?bearing(foe,p)+1.89:p.yaw+2.15
  const dest=fighting?{x:foe.x+sin(a)*1.36,z:foe.z+cos(a)*1.36}:{x:p.x+sin(a)*1.8,z:p.z+cos(a)*1.8}
  if(s.stage===3){
   if(p.x>18){dest.x=23.2;dest.z=min(-10,p.z+3)}
   else if(p.z< -48||p.x>5){dest.x=min(22,p.x+3);dest.z=-51}
   else {dest.x=-1.4;dest.z=max(-51,p.z-3)}
  }
  if(!clear(dest.x,dest.z,.48))Object.assign(dest,{x:p.x,z:p.z})
  const d=distance(w,dest),angle=bearing(w,dest)
  w.yaw+=clamp(delta((d>.25?angle:fighting?bearing(w,foe):p.yaw)-w.yaw),-9*dt,9*dt)
  if(d>.18)move(w,angle,min(d,dt*(w.rush?18:8.2)))
  if(distance(p,w)>7.8||w.z<0&&w.z> -6.8){
   w.x=p.x;w.z=p.z
  }
  if(w.rush){
   w.rush=max(0,w.rush-dt)
   if(!w.rush&&foe.hp&&distance(w,foe)<2.6&&visible(w,foe)){
    foe.hp=max(1,foe.hp-(w.sync?36:12));foe.flash=.12;foe.wind=foe.swing=0
    foe.stun=w.sync?1.1:.61;foe.poise=0;emit(w.sync?'sync':'assist',foe)
   }
  }
 }
 const waves=[[
  {role:'caster',x:-.35,z:89,hp:182,at:103,say:'scar'},
  {breed:'stelae',type:'statue',at:95}
 ],[
  {role:'stalker',x:-.82,z:48,hp:340,at:61,gap:0,say:'split'},
  {role:'caster',x:-2.2,z:39,hp:186,at:61},
  {breed:'dragonkin',type:'step',at:61,from:{x:-6.7,z:47},to:{x:-3.6,z:44.6},pace:5.5}
 ]]
 function advance(dt,spawn){
  const {p,foes,wolf:w}=s
  guests.tick(dt)
  function unit(role,x,z,hp){
   const f=spawn(role,x,z,hp,role==='caster'?.09:.28)
   f.constrain=constrain;f.post=z
   if(role==='stalker')s.cast[0]=f
   return f
  }
  if(s.stage<2)queue.tick(dt,s,e=>{
   if(e.breed)return guests.bring(e)
   if(e.say){if(e.say==='scar')s.scar=2;emit(e.say,p)}
   return unit(e.role,e.x,e.z,e.hp)
  })
  if(s.stage===2&&!foes.length&&p.z<18)unit('caster',.65,-9.8,140)
  s.scar=max(0,s.scar-dt)
  if(s.stage<2&&queue.done&&foes.length&&foes.every(f=>!f.hp&&f.dead>1)){
   foes.length=0;s.cast=[blank];s.stage++;queue=turns(waves[s.stage]||[]);p.hp=min(p.maxHp,p.hp+27)
   emit(s.stage===1?'court':'span',p)
  }
  if(s.stage===2&&p.z<0&&p.z> -6.8&&s.phase!=='crossing'){
   s.phase='falling';s.fall=0;p.inv=2;p.attack=null;p.lock=null;emit('miss',p)
  }
  if(s.phase!=='crossing'&&s.phase!=='falling')ally(dt)
 }
 s=battle('hunt',emit,{units:[],gallery:true,constrain,advance,entrance:(f,dt,resolve)=>guests.act(f,dt,resolve),intercept,visible,deflect,dash,awake:(f,p)=>(s.stage<3||p.z> -18)&&abs(p.z-f.z)<24})
 const {p}=s
 s.stage=checkpoint==='Broken Span'?2:checkpoint==='Sun Court'?1:0
 s.cast=[blank];s.phase='ruins';s.scar=0
 guests=company(s,emit,{constrain,clear:(x,z,r)=>clear(x,z,r)&&z>(s.stage?28:72)})
 queue=turns(waves[s.stage]||[])
 if(!s.stage)guests.rest('stelae',4.6,86,-.9,'statue')
 s.leading=s.bond=true;s.pendant='zafu';p.unbound=false
 Object.assign(p,{x:0,z:[spawn(1).z,66,20][s.stage],hp:250,maxHp:250})
 const w=s.wolf=Object.assign(enemy(1.5,p.z+1,0,true),{role:'wolf',yaw:PI,cd:0,r:.42,recover:0,rush:0,constrain})
 const tick=s.tick,input=s.input
 s.input=k=>{if(s.phase==='ruins')input(k)}
 s.tick=dt=>{
  if(s.phase==='falling'){
   s.time+=dt;s.fall+=dt;p.floor=-11*s.fall*s.fall
   if(s.fall>=.65){
    s.phase='ruins'
    Object.assign(p,{x:0,z:4,floor:0,vy:0,y:0,inv:1.5,wolfCD:0,evade:0,buffer:0,held:false})
    Object.assign(w,{x:1.45,z:4.65,rush:0});emit('retry',p)
   }
  }else if(s.phase==='crossing'){
   const a=s.arc,t=min(1,(a.t+=dt)/.59),u=t*t*(3-2*t)
   // Keep the final volley in motion while the player is airborne.
   if(s.shot){s.shot.x+=sin(s.shot.yaw)*dt*15;s.shot.z+=cos(s.shot.yaw)*dt*15}
   s.time+=dt;p.run=7;p.x=a.x*(1-u);p.z=a.z+(-8-a.z)*u;p.y=1.22*sin(PI*t)
   w.x=a.wx+(1.45-a.wx)*u;w.z=a.wz+(-8.45-a.wz)*u;w.yaw=PI
   if(t===1){
    s.stage=3
    for(const f of s.foes){f.wind=f.swing=0;f.stun=1.4;f.push=.23;f.knock=f.x>0?PI/2:-PI/2}
    s.phase='ruins';p.y=0;s.arc=null;p.lock=null;emit('land',p)
   }
  }else tick(dt)
  w.floor=floor(w.x,w.z)+(s.arc?p.y:0)
 }
 return s
}
