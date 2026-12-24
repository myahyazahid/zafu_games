// Hunt uses the same fixed clock, contact checks and player as the Guardian.
import {distance,bearing,move,enemy,delta} from './blade-combat.mjs'
const {max,min,sin,cos,PI}=Math
const down=(v,dt)=>max(0,v-dt)
export function hunt(s,emit,resolve,stagger){
 const {p,foes}=s
 let lane=0,clock=0,shot=null
 const squad=s.pack===true
 s.bond=false;s.pendant='wolf';s.phase=squad?null:'ambush'
 p.wolfCD=0;p.unbound=!squad
 function spawn(role,x,z,hp,cd){
  // Reuse the lowest free id. A strike marks who it has hit in one 32-bit mask.
  let id=0;while(foes.some(f=>f.id===id))id++
  const f=enemy(x,z,id,true)
  Object.assign(f,{role,hp,max:hp,cd,yaw:bearing(f,p),recover:0,r:role==='wolf'?.9:.62})
  foes.push(f)
  return f
 }
 if(s.chapter){
  for(const unit of s.chapter.units)Object.assign(spawn(unit.role,unit.x,unit.z,unit.hp,.1),{constrain:s.chapter.constrain,trigger:unit.trigger})
 }else{
 spawn('stalker',-1.7,-.7,150,.18)
 if(squad)spawn('raider',3,-1,130,.46)
 spawn('caster',squad?-.3:3,-4,95,.74)
 }
 function phase(name){
  s.phase=name;lane=clock=0;shot=s.shot=null
  p.lock=null;p.attack=null;p.buffer=p.chain=p.hold=p.guard=p.evade=0;p.held=false
  emit(name,p)
 }
 function appear(role,hp){
  if(s.chapter?.appear)return s.chapter.appear(role,hp,spawn)
  foes.length=0
  const angle=Math.hypot(p.x,p.z)>2?bearing(p,{x:0,z:0}):p.yaw
  spawn(role,p.x+sin(angle)*7,p.z+cos(angle)*7,hp,.45)
  p.inv=.55
 }
 function recognize(f){
  // A chapter may end the duel in its own way.
  if(s.chapter?.recognize)return s.chapter.recognize(f)
  phase('recognition')
  f.backstep=0
  f.hp=1;f.flash=0;f.wind=f.swing=f.stun=f.recover=0;f.action=''
  s.wolf=f;f.speed=0;f.yaw=bearing(f,p)
  p.hp=max(1,p.hp);p.inv=2.5

 }
 function tell(f,action,wind,reach){
  if(f.haste)wind*=f.haste
  f.action=action;f.seq++;f.wind=f.duration=wind;f.reach=reach
  f.kind=+(action!=='sweep');if(f.role!=='wolf')f.yaw=bearing(f,p)
  if(action==='bolt')f.aimRange=distance(f,p)
  lane=wind+.36
  emit('tell',f)
 }
 function turn(f,goal,dt){
  f.yaw+=max(-dt*7,min(dt*7,delta(goal-f.yaw)))
 }
 // Use actual separation at commitment. No homing once the paws leave the ground.
 function chase(f,d,dt){
  const angle=bearing(f,p),mood=s.chapter?.stance?.(f),plan=mood?.plan||['pounce','rake','charge','rake']
  if(mood)f.haste=mood.haste
  turn(f,angle,dt)
  const aligned=cos(angle-f.yaw)>.95
  // Close a widening gap immediately instead of jogging up for a stationary rake.
  const planned=plan[(f.pattern||0)%plan.length]
  const next=planned==='rake'&&d>5.3?(f.seq%3?'pounce':'charge'):planned
  const side=f.seq%3===0?1:-1
  if(f.shadow&&lane>0&&d<6){move(f,angle+side*1.53,dt*2.6);return}
  if(!aligned&&!(f.backstep>0))return
  if(next!=='rake'&&d<3.75&&!f.backstep)f.backstep=.44
  if(f.backstep>0){
   f.backstep=down(f.backstep,dt)
   move(f,f.yaw+PI+side*.78,dt*12.6*sin(PI*f.backstep/.44))
   if(!f.backstep)f.backstep=-1
   return
  }
  const range=next==='rake'?2.22:next==='charge'?9:6.7
  if(d>range){
   move(f,f.yaw+side*min(.42,(d-range)*.24),dt*min(7.6,3+(d-range)*4))
  }else if(!f.cd){
   f.pattern=((f.pattern||0)+1)%plan.length
   f.backstep=0
   const attack=d<2.2?'rake':next
   tell(f,attack,attack==='pounce'?.45:attack==='charge'?.57:.38,attack==='rake'?2.55:d)
  }else move(f,f.yaw+side*1.62,dt*2.9)
 }
 function lunge(f,dt){
  const t=1-f.swing/f.span
  f.swing=down(f.swing,dt)
  const u=1-f.swing/f.span
  const pounce=f.action==='pounce'
  // Pounce travels ballistically. A ground charge accelerates then brakes.
  const path=x=>pounce?x:x*x*(3-2*x)
  const travel=f.travel*(path(u)-path(t))
  const facing=cos(bearing(f,p)-f.yaw)
  const room=facing>.5?max(0,distance(f,p)-1.47):travel
  if(!f.hit)move(f,f.yaw,min(room,travel))
  if(!f.checked&&distance(f,p)<1.94&&cos(bearing(f,p)-f.yaw)>.62&&(!pounce||u>.54)){
   f.checked=true
   f.hit=resolve(f)
   if(f.stun)return
   if(f.hit&&!pounce)f.swing=min(f.swing,.12)
  }
  if(!f.swing){
   f.speed=0;f.recover=f.hit?.21:s.chapter?.stance?.(f)?.tired??.72;f.cd=.04
  }
 }
 function attack(f,dt){
  const d=distance(p,f)
  if(f.wind){
   if(f.role!=='wolf'){
    if(f.wind>.22){turn(f,bearing(f,p),dt);if(f.action==='bolt')f.aimRange=d}
    if(f.role!=='caster'&&d>1.28&&f.wind<.24)
     move(f,f.yaw,min(d-1.28,dt*(f.action==='crush'?8.4:4.1)*sin(PI*f.wind/.24)))
   }
   // Plant the hind feet then drive into the bite. Reach is measured after the step.
   if((f.action==='rake'||f.action==='return')&&f.wind<.145&&d>1.6)
    move(f,f.yaw,min(d-1.6,dt*4.45*sin(PI*f.wind/.145)))
   if(f.role==='wolf'&&f.wind>.24)turn(f,bearing(f,p),dt)
   f.wind=down(f.wind,dt)
   if(!f.wind){
    f.swing=.32
    if(f.action==='bolt'){
     // Spawn at the rail and keep the committed line even if the player dodges.
     const yaw=f.yaw+Math.atan2(.45,max(1.4,f.aimRange))
     shot=s.shot={x:f.x-.45*cos(f.yaw)+.94*sin(yaw),z:f.z+.45*sin(f.yaw)+.94*cos(yaw),yaw,source:f,life:1.65}
     f.cd=s.chapter?.gallery?.48:.95;f.reload=.55;emit('release',f)
    }else if(f.action==='pounce'||f.action==='charge'){
     f.hit=f.checked=false
     const jump=f.action==='pounce'
     f.travel=max(.5,f.reach-(jump?1.45:-1.1))
     f.span=f.swing=jump?.26+f.travel*.039:.24+f.travel*.055
     f.speed=f.travel/f.span
     f.reach=2
    }else{
     const first=f.action==='rake'
     const hit=resolve(f)
     if(!f.stun){
      f.second=first
      f.recover=first?0:hit?.16:.48
      f.cd=.07
     }
    }
   }
   return
  }
  if(f.swing){
   if(f.speed)lunge(f,dt)
   else f.swing=down(f.swing,dt)
   return
  }
  if(f.second){f.second=false;tell(f,'return',.275,2.55);return}
  if(f.recover){f.recover=down(f.recover,dt);return}
  f.cd=down(f.cd,dt)
  if(f.role==='wolf')return chase(f,d,dt)
  turn(f,bearing(f,p),dt)
  const free=(!lane&&!shot||s.chapter?.gallery&&f.role==='stalker')&&cos(bearing(f,p)-f.yaw)>.94
  if(f.role==='caster'){
   if(f.reload){f.reload=down(f.reload,dt);return}
   if(free&&!f.cd&&d<(s.chapter?.gallery?21:15))tell(f,'bolt',s.chapter?.gallery?.54:.63,16)
   else{
    const rim=s.chapter?.gallery||Math.hypot(f.x,f.z)>9
    const angle=d<4.3?(rim?1.43:2.64):d>10?.32:1.52
    move(f,f.yaw+angle*(f.seq%2?1:-1),dt*(d<4?4.35:2.8))
   }
   return
  }
  const axe=f.role==='raider'
  const side=axe?1:-1
  const reach=axe?3.12:2.45
  const archerWaiting=foes.some(g=>g.hp&&g.role==='caster'&&!g.stun&&!g.cd&&!g.reload&&distance(g,p)<15)
  if(d>reach){
   move(f,f.yaw+side*min(.69,(d-reach)*.42),dt*(axe?6.3:5.6))
  }else if(free&&!f.cd&&!archerWaiting){
   const action=axe?(f.seq%2?'chop':'crush'):['sweep','cleave','bash'][f.seq%3]
   tell(f,action,({sweep:.46,cleave:.37,bash:.4,crush:.55,chop:.42})[action],axe?2.46:2.25)
  }else move(f,f.yaw+side*(d<1.52?2.13:1.54),dt*2.3)
 }
 function dash(){
  if(!s.bond||p.wolfCD||p.stun||p.evade||p.guard||p.attack||s.result)return
  if(s.chapter?.dash)return s.chapter.dash()
  const f=foes[0],w=s.wolf
  if(!f.hp)return
  p.wolfCD=2.6;p.inv=.34;p.yaw=bearing(p,f)
  p.evade=min(.19,max(0,distance(p,f)-1.34)/24);p.dir=p.yaw
  p.wolfStep=true;w.rush=.34;w.sync=!!f.stun;w.cd=1.5
  emit('rush',p)
 }
 function follow(dt){
  const w=s.wolf,f=foes[0]
  w.cd=down(w.cd,dt)
  // A chapter can supply collision queries. Never make player movement depend on the companion.
  const blocked=s.blocked||(()=>false)
  if(distance(w,p)>9||w.stuck>.28){
   w.x=p.x;w.z=p.z;w.stuck=0
   for(const angle of [2.2,-2.2,PI,0]){
    const spot={x:p.x,z:p.z,r:w.r}
    move(spot,p.yaw+angle,1.65)
    if(!blocked(spot,w.r,p)){w.x=spot.x;w.z=spot.z;break}
   }
  }
  if(!w.cd&&f.hp&&(p.counter||f.stun||distance(f,p)<3.6)){
   w.rush=.32;w.sync=!!(p.counter||f.stun);w.cd=2.35
  }
  const a=bearing(f,p)+1.5
  const dest=distance(f,p)>6&&!w.rush?p:{x:f.x+sin(a)*1.48,z:f.z+cos(a)*1.48}
  const gap=distance(w,dest)
  w.running=gap>.18
  turn(w,bearing(w,w.running?dest:f),dt)
  if(w.running){
   const old={x:w.x,z:w.z}
   move(w,bearing(w,dest),min(gap,dt*(w.rush?min(16,6+gap*3):6.6)))
   if(blocked(w,w.r,old)){Object.assign(w,old);w.stuck=(w.stuck||0)+dt}
   else w.stuck=0
  }

  if(w.rush){
   w.rush=down(w.rush,dt)
   if(!w.rush&&f.hp&&distance(w,f)<2.35){
    f.hp=max(1,f.hp-(w.sync?32:9));f.flash=.1
    stagger(f,w.sync?.52:.24);emit(w.sync?'sync':'assist',f)
   }
  }
 }
 function tick(dt){
  lane=down(lane,dt);clock+=dt
  // Guests share the same turn: nobody else starts a swing during theirs.
  if(foes.some(f=>f.hp&&f.breed&&(f.wind||f.swing)))lane=max(lane,.2)
  if(s.phase==='recognition'){
   s.recognition=clock
   const w=s.wolf
   w.yaw=bearing(w,p)
   move(w,w.yaw,max(-dt*4,min(dt*6,distance(w,p)-2.35)))
   if(clock>=1.68&&s.pendant==='wolf'){s.pendant='zafu';emit('pendant',p)}
   if(clock>=2.25){
    phase('flank');s.bond=true;p.unbound=false;w.cd=1.25;w.rush=0;p.hp=min(p.maxHp,p.hp+35)
    appear('stalker',275);emit('unlock',p)
   }
   return
  }
  if(shot&&foes.every(f=>!f.hp))shot=s.shot=null
  if(shot){
   shot.x+=sin(shot.yaw)*dt*15;shot.z+=cos(shot.yaw)*dt*15;shot.life-=dt
   if(s.chapter?.intercept?.(shot))shot.life=0
   else if(distance(shot,p)<.65&&p.y<1.12){resolve(shot.source,true);shot.life=0}
   if(shot.life<=0||(!s.chapter&&Math.hypot(shot.x,shot.z)>11))shot=s.shot=null
  }
  if(s.bond&&!s.leading)follow(dt)
  for(const f of foes){
   if(f.push>0){
    move(f,f.knock,dt*f.push*38)
    f.push=down(f.push,dt)
   }
   if(!f.hp){f.dead+=dt;f.wind=f.swing=0;continue}
   f.flash=down(f.flash,dt)
   if(f.stun){f.stun=down(f.stun,dt);continue}
   if(s.chapter?.entrance?.(f,dt,resolve,emit))continue
   if(s.chapter&&!s.chapter.awake(f,p))continue
   attack(f,dt)
  }
  if(s.chapter?.advance){s.chapter.advance(dt,spawn,phase);return}
  if(s.phase==='ambush'&&!foes.some(f=>f.hp)&&p.hp&&foes.every(f=>f.dead>.72)){
   phase('duel');appear('wolf',540);p.hp=min(p.maxHp,p.hp+25)
  }
 }
 return {tick,dash,recognize}
}
