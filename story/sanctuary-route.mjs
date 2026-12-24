import {battle,bearing,delta,distance,move,enemy} from './blade-combat.mjs'
import {passed,target,spawn} from './threshold-route.mjs'
const {PI,sin,cos,hypot,max,min,abs}=Math
export const exit=target(5)
export const aim=s=>s.phase==='escape'?exit:s.boss
// The chapter opens inside the passage. The film starts where Zafu steps onto the inner ring.
const inner=8.6,gate=11.1
const clamp=(v,a,b)=>min(b,max(a,v))
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
const script=['hammer','hook','sweep','fracture','hook','hammer','sweep']
const fury=['sweep','reverse','fracture','hammer','hook','sweep','reverse','hook']
export function journey(send=()=>{},cp=''){
 let s,down=false
 function constrain(o){
  if(s.phase==='enter'&&o.z>gate){o.x=clamp(o.x,-2.3,2.3);o.z=min(25.1,o.z);return}
  if(s.phase==='escape'&&s.gate<.86&&o.z<-10.2)o.z=-10.2
  if(s.phase==='escape'&&abs(o.x)<2.86&&o.z<-9){
   o.z=max(-38.5,o.z)
   if(o.z<-28)o.x=clamp(o.x,-2.3,2.3)
   return
  }
  if(s.phase==='escape'&&o.z<-11){o.x=clamp(o.x,-2.85,2.85);return}
  const r=hypot(o.x,o.z),limit=o===s.p?11.45:8.55
  if(r>limit){o.x*=limit/r;o.z*=limit/r}
 }
 function emit(name,obj,i,source){
  if(name==='hurt')s.impact=.24
  if(name==='break')f.reverse=false
  send(name,obj,i,source)
 }
 function deflect(p,f,a){
  if(s.phase!=='play')return true
  // In the committed recovery the closer flank can reach the exposed bracer.
  const side=sin(bearing(f,p)-f.yaw)*(f.side==='R'?-1:1)
  if(f.exposed>0&&side>.22&&distance(p,f)<3.7&&a.i!==6){
   f.poise+=78;f.exposed=0;s.wrists[f.side]++;emit('wrist',f)
  }
  if(f.hp<=Math.round(a.damage*(p.power?1.65:1))){
   f.hp=1;resist();return true
  }
  return false
 }
 function fight(dt,resolve,stagger){
  if(s.phase!=='play')return
  for(const k of ['flash','exposed','cd'])f[k]=max(0,f[k]-dt)
  if(f.stun){f.stun=max(0,f.stun-dt);return}
  if(f.swing){f.swing=max(0,f.swing-dt);return}
  if(f.wind){
   f.wind=max(0,f.wind-dt)
   if(f.wind>.4&&f.action!=='fracture'&&!f.reverse)
    f.yaw+=clamp(delta(bearing(f,p)-f.yaw),-dt*2.35,dt*2.35)
   if(f.wind)return
   const crack=f.action==='fracture'
   f.swing=.32;f.cd=f.action==='sweep'&&f.enraged?.35:f.enraged?.59:.81
   f.exposed=f.reverse?.4:.78;s.impact=crack?.26:.12
   emit('slam',f)
   if(crack){
    const dx=p.x-f.x,dz=p.z-f.z,depth=dx*sin(f.yaw)+dz*cos(f.yaw)
    if(depth>0&&depth<12&&abs(dx*cos(f.yaw)-dz*sin(f.yaw))<1.22&&p.y<.83)resolve(f,true)
   }else resolve(f)
   return
  }
  const pattern=f.enraged?fury:script
  const next=pattern[f.seq%pattern.length]
  const d=distance(f,p)
  if(next!=='reverse'&&!f.exposed)f.yaw=bearing(f,p)
  if(d>3.35&&next!=='fracture'&&next!=='reverse'){
   if(!f.exposed)move(f,f.yaw,dt*(f.enraged?4.65:3.65))
   return
  }
  if(f.cd)return
  f.seq++;f.action=next;f.reverse=next==='reverse'
  f.kind=+(next!=='sweep'&&!f.reverse)
  f.side=next==='hammer'||next==='fracture'?'L':'R'
  f.reach=next==='hammer'?3.85:4.88
  if(!f.reverse)f.yaw=bearing(f,p)
  f.exposed=0;f.duration=f.wind=({sweep:.78,reverse:.52,hammer:.69,hook:.64,fracture:1.12})[next]*(f.enraged?.88:1)
  emit('tell',f)
 }
 s=battle(false,emit,{visible:()=>true,constrain,deflect,fight})
 const {p,tick,input}=s,f=s.boss=s.foes[0]
 Object.assign(p,{hp:250,maxHp:250,x:0,z:8,wolfCD:0})
 Object.assign(f,{boss:true,x:0,z:-3.5,hp:6200,max:6200,side:'L',exposed:0,constrain,action:'hammer',cd:1})
 Object.assign(s,{phase:cp?'film':'enter',film:0,clock:0,impact:0,bond:true,wrists:{L:0,R:0},misses:0,pulses:0,gate:0})
 const w=s.wolf=Object.assign(enemy(2.48,5.43,1,true),{role:'wolf',recover:0,rush:0,span:.32,yaw:PI})
 function clear(){
  p.attack=p.lock=null;p.guard=p.held=false;p.evade=p.buffer=p.run=p.hold=p.stun=p.chain=p.y=p.vy=0
  f.wind=f.swing=f.stun=f.exposed=f.flash=0;w.rush=0;s.freeze=0
 }
 // Everyone takes the place the film expects, whichever way Zafu came in.
 function arrive(){
  clear();s.phase='film';s.film=0
  Object.assign(p,{x:0,z:8,yaw:PI});Object.assign(w,{x:2.48,z:5.43,yaw:PI})
 }
 function awaken(){
  s.phase='play';s.film=20;clear();p.inv=.85;p.hp=250
  if(cp==='Eclipse'){f.enraged=true;f.hp=f.max/2}
  emit('awaken',f)
 }
 function resist(){
  clear();s.phase='listen';s.clock=0;s.pulses=0;s.failed=false;f.stun=1;f.side='L'
  emit('listen',f)
 }
 function finish(){
  s.phase='vault';s.clock=0;clear();f.stun=1
  const angle=bearing(f,p)
  // Choose an unblocked side of the plunge, even against a perimeter column.
  let camera=angle+.78,cost=Infinity
  for(const off of [.78,-.78,1.36,-1.36,2.13,-2.13,PI]){
   const a=angle+off
   const score=max(0,hypot(f.x+8.52*sin(a),f.z+8.52*cos(a))-11.36)*12+abs(off)
   if(score<cost){camera=a;cost=score}
  }
  s.launch={x:p.x,z:p.z,angle,camera}
  p.yaw=bearing(p,f);p.unbound=true
  emit('vault',p)
 }
 function escape(){
  clear();s.phase='escape';s.clock=0;f.hp=0;f.dead=2
  p.unbound=false;p.hp=250;p.yaw=PI
  if(cp==='Broken Altar'){p.z=-4;w.z=-2}
  emit('breach',f)
 }
 s.arrive=arrive
 if(!cp){const at=spawn(4);Object.assign(p,{...at,yaw:PI});Object.assign(w,{x:1.5,z:at.z-1.2})}
 if(cp==='Broken Altar'){s.film=20;escape()}
 else if(cp)awaken()
 s.input=k=>{
  if(s.result)return
  if(k==='up')down=false
  if(s.phase==='film'){if(k==='skip')awaken();return}
  if(k==='skip')return
  if(k==='slash')down=true
  if(s.phase==='opening'&&k==='slash'){finish();return}
  if(s.phase==='vault')return
  if(s.phase!=='play'&&!['jump','dash','up'].includes(k))return
  if(k==='wolf'){
   if(!p.wolfCD&&distance(p,f)<12){p.wolfCD=6;w.rush=.54;emit('rush',w)}
   return
  }
  input(k)
 }
 function follow(dt){
  const pin=['listen','opening','vault'].includes(s.phase)
  const a=f.yaw+.94
  const x=pin?(s.pin?.x??f.x+sin(a)*1.82):w.rush?f.x+1.15:p.x+2.58*cos(p.yaw)
  const z=pin?(s.pin?.z??f.z+cos(a)*1.82):w.rush?f.z:p.z-2.58*sin(p.yaw)-.72
  const d=hypot(x-w.x,z-w.z),k=min(1,dt*(w.rush?24:pin?9:7.6)/max(.001,d))
  if(d>.14){w.yaw=Math.atan2(x-w.x,z-w.z);w.x+=(x-w.x)*k;w.z+=(z-w.z)*k}
  else w.yaw=bearing(w,f)
  if(s.phase==='escape'&&w.z<-10)w.x=clamp(w.x,-2.28,2.28)
  else if(s.phase==='enter'&&w.z>10.9)w.x=clamp(w.x,-2.2,2.2)
  else if(hypot(w.x,w.z)>11.48){const k=11.48/hypot(w.x,w.z);w.x*=k;w.z*=k}
  if(w.rush){
   w.rush=max(0,w.rush-dt)
   if(distance(w,f)<2){w.rush=0;f.hp=max(1,f.hp-44);f.poise+=42;f.flash=.1;emit('assist',f)}
  }
 }
 s.tick=dt=>{
  if(s.result)return
  if(s.phase==='film'){
   s.film+=dt;s.time+=dt
   if(s.film>=20)awaken()
   return
  }
  if(s.phase==='vault'){
   const prev=s.clock,t=s.clock+=dt;s.time+=dt
   const u=smooth(t/.92),{x,z,angle}=s.launch
   const reach=1.9+.55*smooth((t-1.12)/.3)
   p.x=x+(f.x+sin(angle)*reach-x)*u;p.z=z+(f.z+cos(angle)*reach-z)*u
   p.y=3.32*sin(PI*clamp(t/1.34,0,1))
   if(t>.64&&t<1.45)p.attack={id:999999,i:4,t:t-.64,length:.81,contact:.46}
   else p.attack=null
   if(prev<1.1&&t>=1.1){s.impact=.34;emit('split',f)}
   if(t>=1.1)f.dead=t-1.1
   if(t>2.48)escape()
   return
  }
  const before=s.phase
  tick(dt)
  if(s.result||s.freeze||before!==s.phase)return
  follow(dt)
  p.wolfCD=max(0,p.wolfCD-dt)
  if(s.phase==='enter'){if(p.z<inner&&!p.y&&!p.evade)arrive();return}
  const prev=s.clock;s.clock+=dt
  if(s.phase==='listen'){
   for(const beat of [1.35,2.35])if(prev<beat&&s.clock>=beat){
    s.pulses++;if(down)s.failed=true;emit('whistle',p,s.pulses)
   }
   if(s.clock>=2.95){
    if(s.failed){s.misses++;resist()}
    else{s.phase='opening';s.clock=0;emit('ready',p)}
   }
  }else if(s.phase==='opening'&&s.clock>3.8){
   s.misses++;s.clock=0;emit('ready',p)
  }else if(s.phase==='escape'){
   s.gate=min(1,s.clock/1.8)
   if(passed(5,p))s.result='Escape'
  }
 }
 return s
}
