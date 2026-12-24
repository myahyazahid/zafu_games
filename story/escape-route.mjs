import {battle,bearing,distance,enemy,delta} from './blade-combat.mjs'
import {company} from './foes.mjs'
import {spawn} from './threshold-route.mjs'
const {min,max,abs,sin,cos,PI}=Math
export const gaps=[398,218,62]
export const arches=[['Broken Altar',506],['First Arch',424],['Ember Gallery',338],['Storm Arch',244],['Skybridge',156],['Last Arch',88],['Together',53]]
export const center=z=>z<98?0:3.9*sin((min(z,514)-98)*.038)
// The road starts inside the passage from the sanctuary, which is straight and narrow.
export const width=z=>z>514?2.65:z<=36?7.1:4.65+.66*sin(.069*z)
export const edge=60.55
export const gap=z=>gaps.some(g=>abs(z-g)<1.45)
export const half=z=>z>285&&z<300?-1:z>113&&z<126?1:0
export const safe=(x,z)=>!gap(z)&&(!half(z)||half(z)*(x-center(z))<.25)
export const near=s=>s.phase==='slip'&&s.clock>.67&&!s.p.y&&!s.p.evade&&Math.hypot(s.p.x,s.p.z-edge)<2.6
export const aim=s=>{
 const z=max(9,s.p.z-9),side=half(z)||half(s.p.z)
 return s.phase==='slip'?{x:0,z:edge}:{z,x:center(z)-side*2}
}
const clamp=(x,a,b)=>max(a,min(b,x))
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export function journey(emit=()=>{},checkpoint=''){
 let s,guests,next=0
 function constrain(o){
  o.z=clamp(o.z,s.phase==='slip'?edge-2.1:7,525.4)
  if(s.phase==='slip')o.z=min(o.z,edge-.14)
  const w=width(o.z)-.36
  o.x=clamp(o.x,center(o.z)-w,center(o.z)+w)
 }
 const visible=(p,f)=>!!f.hp&&distance(p,f)<17&&!f.entering&&!f.arrive
 function enter(f,dt,resolve){
  if(guests.act(f,dt,resolve))return true
  if(!f.entering)return false
  const t=f.entering
  t.u=min(1,t.u+dt/.68)
  f.x=t.from+(t.to-t.from)*t.u
  f.z=t.z+2.6*t.u
  f.floor=3.5*(1-t.u)+1.22*sin(t.u*PI)
  if(t.u===1){f.entering=null;f.floor=0;emit('land',f)}
  return true
 }
 function dash(){
  p.wolfCD=3.2;p.inv=.34;p.wolfStep=true;p.evade=.19;p.dir=p.yaw
  w.rush=.44;w.cd=1.7;emit('rush',w)
 }
 const waves=[489,449,385,354,324,277,258,207,175,146,106,80]
 // Hounds break out of the bridge and reapers come through the sky between the wolves.
 const guest={1:'hound',3:'reaper',5:'hound',7:'reaper',9:'hound',10:'reaper'}
 function advance(dt,spawn){
  guests.tick(dt)
  if(s.phase!=='play'||!p.hp)return
  for(let j=s.foes.length-1;j>=0;j--){
   const f=s.foes[j]
   if(f.z>p.z+18||f.dead>.68)s.foes.splice(j,1)
  }
  if(next<waves.length&&p.z<=waves[next]&&s.foes.length<2){
   const sign=next%2?-1:1,breed=guest[next],ahead=breed==='reaper'?12:10
   if(breed){
    let z=p.z-ahead
    while(gap(z)||gap(z+1.6)||gap(z-1.6))z-=1
    const to={x:center(z)+(half(z)?-half(z)*1.7:sign*1.1),z}
    if(guests.bring({breed,type:breed==='hound'?'erupt':'glide',span:breed==='hound'?.85:1.15,hp:breed==='reaper'?170:128,to}))next++
    return
   }
   const z=p.z-9
   const f=spawn('wolf',center(z)+sign*6,z,128,.06)
   Object.assign(f,{slot:+s.foes.some(o=>o!==f&&o.slot===0),shadow:true,constrain,pattern:next%3===1?2:0,
    entering:{from:f.x,to:center(z)+sign*1.34,z,u:0},floor:3.5})
   f.yaw=bearing(f,p);next++
   emit('ambush',f)
  }
  const target=s.foes.find(f=>visible(p,f)&&distance(p,f)<6.2)
  w.cd=max(0,w.cd-dt)
  if(target&&!w.cd){w.rush=.39;w.cd=2.45}
  const side=half(p.z)
  const to=w.rush&&target?target:{x:center(p.z)+(side?-side*2.9:2.18),z:p.z-.53}
  follow(w,to,dt,w.rush?17:8.45)
  if(w.rush){
   w.rush=max(0,w.rush-dt)
   if(target&&distance(target,w)<1.94){
    w.rush=0;target.stun=.52;target.wind=target.swing=target.speed=0
    target.hp=max(1,target.hp-28);target.flash=.12;emit('assist',target)
   }
  }
  const z=p.z+2.18
  follow(s.lyra,{x:center(z)+(half(z)?-half(z)*1.42:-1.62),z},dt,7.68)
  for(const a of [s.lyra,w,...s.foes]){
   if(!a.entering)a.x=clamp(a.x,center(a.z)-width(a.z)+.7,center(a.z)+width(a.z)-.7)
   if(a.entering)continue
   a.floor=0
   for(const g of gaps)if(abs(a.z-g)<3)a.floor=1.21*cos((a.z-g)*PI/6)
  }
 }
 function follow(o,to,dt,speed){
  const d=distance(o,to),step=min(d,dt*speed)
  const a=d>.18?bearing(o,to):PI
  o.yaw+=clamp(delta(a-o.yaw),-dt*8,dt*8)
  if(d>.1){o.x+=step*sin(a);o.z+=step*cos(a);o.stride=(o.stride||0)+step}
  o.speed=d>.1?step/dt:0
 }
 s=battle('hunt',emit,{units:[],constrain,advance,dash,visible,awake:()=>true,entrance:enter})
 const {p,input,tick}=s
 guests=company(s,emit,{constrain,clear:(x,z,r=0)=>safe(x,z)&&abs(x-center(z))<width(z)-.36-r})
 const index=max(0,arches.findIndex(([n])=>n===checkpoint)),z=index?arches[index][1]:spawn(5).z
 while(next<waves.length&&waves[next]>z)next++
 Object.assign(p,{hp:250,maxHp:250,z,x:center(z),inv:1.28,unbound:false})
 const w=Object.assign(enemy(p.x+2.2,z-.52,0,true),{role:'wolf',yaw:PI,recover:0,rush:0,cd:0,span:.32})
 Object.assign(s,{wolf:w,lyra:{x:p.x-1.5,z:z+2,yaw:PI,stride:0,speed:0,floor:0},phase:'play',clock:0,film:0,
  bond:true,leading:true,pendant:'lyra',index,rescued:index===arches.length-1,front:z+15,impact:0})
 function phase(name){
  s.phase=name;s.clock=0;s.foes.length=0;p.attack=p.lock=null
  p.held=false;p.run=p.stun=p.buffer=p.chain=p.guard=p.evade=p.hold=p.vy=p.y=w.rush=0
 }
 function fall(){
  phase('fall');s.drop=0;emit('falling',p)
 }
 function finish(){
  if(s.result)return
  s.result='Credits';emit('credits',p)
 }
 s.input=k=>{
  if(s.result)return
  if(s.phase==='film'){if(k==='skip')finish();return}
  if(k==='pull'&&near(s)){
   s.from={x:p.x,z:p.z,yaw:p.yaw}
   phase('pull');emit('pull',p);return
  }
  if(s.phase==='play'||s.phase==='slip'&&['dash','up'].includes(k))input(k)
 }
 s.tick=dt=>{
  if(s.result)return
  s.clock+=dt
  if(s.phase==='film'){
   const prev=s.film;s.time+=dt;s.film+=dt
   for(const beat of [17.8,18.46])if(prev<beat&&s.film>=beat)emit('whistle',p,beat<18?1:2)
   if(s.film>=40)finish()
   return
  }
  if(s.phase==='fall'){
   s.drop=-12*s.clock*s.clock
   if(s.clock>.76)s.result='Fall'
   return
  }
  if(s.phase==='pull'){
   const a=smooth(s.clock/.69),b=smooth((s.clock-1.1)/1.7)
   p.x=s.from.x*(1-a);p.z=s.from.z*(1-a)+(edge-.38-1.22*b)*a
   p.yaw=s.from.yaw+delta(-s.from.yaw)*a
   s.time+=dt
   if(s.clock>=3.56){
    phase('play');s.rescued=true;s.index=arches.length-1;p.inv=3;p.yaw=PI
    Object.assign(s.lyra,{x:-1,z:edge-.64,yaw:PI,floor:0})
    emit('rescued',p)
   }
   return
  }
  tick(dt)
  if(s.freeze||s.result)return
  if(s.phase==='slip'){
   p.inv=1
   follow(w,{x:1.9,z:edge-1.46},dt,7)
   return
  }
  if(!p.y&&!safe(p.x,p.z)){fall();return}
  if(!s.rescued&&p.z<edge&&!p.y){
   phase('slip');p.inv=2
   s.ledge={...s.lyra}
   emit('slip',p);return
  }
  if(!s.rescued){
   s.front=min(s.front,p.z+15)
   if(p.z>s.front-1&&!p.y){fall();return}
   if(s.index<arches.length-2&&p.z<=arches[s.index+1][1]&&!p.y){
    s.index++;emit('save',p,arches[s.index][0])
   }
  }
  if(s.rescued&&p.z<12&&!p.y){
   phase('film');s.end={x:p.x,z:p.z,lyra:{...s.lyra},wolf:{...w}}
   emit('complete',p)
  }
 }
 return s
}
