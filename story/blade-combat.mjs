import {hunt} from './blade-hunt.mjs'
export const enemy=(x,z,id,pack)=>({
  id,x,z,yaw:0,y:0,r:pack?.64:1.27,hp:pack?175:1050,max:pack?175:1050,
  cd:.32+id*.36,wind:0,swing:0,stun:0,flash:0,poise:0,kind:0,seq:0,dead:0
 })
// Spirit Blade. World units are metres, timers in seconds. No DOM or renderer dependency.
const {cos,sin,hypot,atan2,min,max,PI}=Math
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const bearing=(a,b)=>atan2(b.x-a.x,b.z-a.z)
export const delta=a=>atan2(sin(a),cos(a))
export const radius=11
// Shift uses the same playback and travel clock. Wolf Dash has its own timing.
export const rollTime=.35
const perfectTime=.115,rollDistance=2.75
const rollPath=t=>t*.5+.5*t*t*(3-2*t)
export function move(a,angle,d){
 a.x+=sin(angle)*d;a.z+=cos(angle)*d
 if(a.constrain){a.constrain(a,angle,d);return}
 const r=hypot(a.x,a.z)
 if(r>radius-a.r){const k=(radius-a.r)/r;a.x*=k;a.z*=k}
}
export const moves=[
 // duration, contact, damage, reach beyond target radius
 [.265,.102,11,1.9],[.28,.11,14,1.95],[.35,.16,18,2.1],
 [.35,.13,21,2.1],[.44,.19,35,2.45],[.36,.12,32,2.25],[.34,.13,28,10]
]
export function battle(pack=false,emit=()=>{},chapter=null){
 const hunting=pack==="hunt"
 const p={x:0,z:4,y:0,r:.36,yaw:PI,hp:100,maxHp:100,vy:0,energy:100,meter:0,
  guard:0,guardCD:0,evade:0,dashCD:0,air:false,inv:0,stun:0,bind:0,power:0,counter:0,
  chain:0,grace:0,buffer:0,hold:0,held:false,attack:null,lock:null,run:0}
 const foes=pack?[]:[enemy(0,-2,0,false)]
 const state={p,foes,pack,time:0,freeze:0,combo:0,flow:0,result:'',hits:0,spells:0}
 if(chapter){state.chapter=chapter;p.constrain=chapter.constrain}
 const director=pack?hunt(state,emit,resolve,stagger):null
 let direction=PI,walking=false,sprint=false,serial=0
 function aim(){
  if(p.lock?.hp>0)return p.lock
  let best=null,score=Infinity
  for(const f of foes)if(f.hp&&(!chapter||chapter.visible(p,f))){
   const s=distance(p,f)-f.r+1.5*(1-cos(bearing(p,f)-(walking?direction:p.yaw)))
   if(s<score){score=s;best=f}
  }
  return best
 }
 function start(i){
  let f=aim()
  // A nearby possessed civilian can receive a cleansing slash. They never
  // enter the lethal target list, Tab cycle, or enemy collision pass.
  if(!p.lock&&state.locals){
   for(const local of state.locals){
    if(!local.hp||local.hidden||distance(p,local)>3.5)continue
    if(cos(bearing(p,local)-(walking?direction:p.yaw))<.25)continue
    if((!f||distance(p,local)<distance(p,f))&&chapter.visible(p,local))f=local
   }
  }
  const counter=p.counter>0&&i!==6
  if(counter){i=5;p.counter=0}
  // Aim assistance lasts only for this strike. Tab is a separate camera choice.
  const target=f&&(p.lock||distance(p,f)<5+f.r||i===6)?f:null
  if(target)p.yaw=bearing(p,target)
  else if(walking)p.yaw=direction
  const [length,contact,damage,reach]=moves[i]
  p.attack={i,target,t:0,length,contact,damage,reach,hit:0,id:++serial,step:f?min(2,max(0,distance(p,f)-f.r-1.05)):0}
  if(!f||distance(p,f)>f.r+4)p.attack.step=.48
  p.chain=i<4?i+1:0;p.grace=length+.34;p.buffer=0
  if(i===4)p.vy=-max(6,p.y/.17)
  if(i===6){p.energy-=30;state.spells++}
  else state.hits++
  emit('cut',p,i)
 }
 function input(key){
  if(state.result||state.phase==='recognition')return
  if(key==='wolf'){director?.dash();return}
  if(key==='up'){
   const ready=p.held&&p.hold>=.46
   p.held=false;p.hold=0
   if(ready&&!p.attack&&!p.stun&&!p.evade&&!p.guard&&p.energy>=30)start(6)
   return
  }
  if(state.result)return
  if(key==='lock'){
   const list=foes.filter(f=>f.hp&&distance(p,f)<16&&(!chapter||chapter.visible(p,f)))
   p.lock=list[list.indexOf(p.lock)+1]||null;return
  }
  if(p.stun)return
  if(key==='slash'){
   p.held=true;p.hold=0
   if(p.attack||p.guard||p.evade)p.buffer=p.counter&&p.evade?p.evade+.05:.12
   else start(p.y>.06?4:p.chain)
   return
  }
  if(key==='power'&&p.meter>=100){p.power=5;p.meter=0;state.spells++;emit('power',p);return}
  if(key==='bind'&&!p.bind&&p.energy>=22){
   const f=aim()
   if(!f||distance(p,f)>9||chapter&&!chapter.visible(p,f))return
   p.energy-=22;p.bind=4;state.spells++
   f.poise+=pack&&f.role!=="wolf"?100:52
   if(f.poise>=100)stagger(f,pack&&f.role!=="wolf"?1.65:.75)
   emit('bind',f);return
  }
  if(p.evade||p.guard||p.attack&&p.attack.t<p.attack.contact+.035)return
  if(key==='dash'&&!p.dashCD&&(!p.air||!p.y)){
   p.wolfStep=false;p.evade=rollTime;p.inv=.225;p.dashCD=.39;p.dir=walking?direction:p.yaw;p.yaw=p.dir
   if(p.y||p.vy>0){p.air=true;p.vy=1.5}
   emit('dash',p)
  }else if(key==='guard'&&!p.guardCD){
   p.guard=.15;p.guardCD=.39;emit('guard',p)
  }else if(key==='jump'&&!p.y){p.vy=8.8;emit('jump',p)}
  else return
  p.attack=null;p.chain=0;p.held=false;p.buffer=0
 }
 function stagger(f,t){
  f.second=false;f.speed=f.recover=0;f.stun=t;f.poise=f.wind=f.swing=0;f.cd=.28;emit('break',f)
 }
 function strike(a){
  for(const f of foes){
   if(chapter&&!chapter.visible(p,f))continue
   if(!f.hp||a.hit&(1<<f.id)||distance(p,f)>a.reach+f.r)continue
   if(a.i!==2&&a.i!==4&&Math.abs(delta(bearing(p,f)-p.yaw))>(a.i===6?.24:1.18))continue
   a.hit|=1<<f.id
   if(chapter?.deflect?.(p,f,a))continue
   f.hp=max(0,f.hp-Math.round(a.damage*(p.power?1.65:1)))
   f.flash=.11;f.poise+=a.damage*(f.enraged?.44:.7)
   if(f.role&&f.role!=='wolf'){
    f.knock=bearing(p,f);f.push=a.i>=3?.17:.075
   }
   if(f.poise>=100&&f.hp)stagger(f,.72)
   if(!p.power)p.meter=min(100,p.meter+9)
   state.flow=1.5;state.combo++;state.freeze=a.i>=3?.05:.017
   emit('hit',f,a.i,a.id)
   if(!pack&&!f.enraged&&f.hp&&f.hp<=f.max*.5){
    f.enraged=true;f.poise=f.stun=f.wind=f.swing=0;f.cd=.13;f.seq=0;emit('eclipse',f)
   }
   if(!f.hp&&f.role==='wolf'&&!f.shadow){director.recognize(f);return}
   if(!f.hp)emit('fall',f)
  }
 }
 function resolve(f,bolt=false){
  if(chapter&&!bolt&&!chapter.visible(p,f))return false
  if(!bolt&&(distance(p,f)>(f.reach??(pack?2.85:4.85))||cos(bearing(f,p)-f.yaw)<(f.kind?.62:-.28)))return false
  if(!f.kind&&p.y>.7){emit('clear',p);return false}
  if(p.guard||p.evade>(p.wolfStep?.075:rollTime-perfectTime)){
   p.counter=.63;p.inv=.25;stagger(f,.66)
   emit(p.guard?'parry':'perfect',f);p.guard=0;return false
  }
  if(p.inv)return false
  p.hp=max(0,p.hp-(f.power??(f.role==="raider"?17:f.shadow?9:f.role==="wolf"?(f.action==="charge"?23:15):pack?12:19)));p.evade=0;p.inv=.58;p.stun=.2;p.chain=p.buffer=0;p.attack=null;p.held=false
  state.combo=0;emit('hurt',p,undefined,f);return true
 }
 function tick(dt){
  if(state.result)return
  if(state.freeze>0){state.freeze=max(0,state.freeze-dt);return}
  state.time+=dt
  const rolling=p.evade&&!p.wolfStep?p.evade:0
  for(const k of timers)p[k]=max(0,p[k]-dt)
  if(hunting)p.wolfCD=max(0,p.wolfCD-dt)
  if(walking&&sprint&&p.lock&&cos(direction-bearing(p,p.lock))<-.25)p.lock=null
  if(!p.grace)p.chain=0
  if(p.lock&&(!p.lock.hp||distance(p,p.lock)>16))p.lock=null
  if(p.held)p.hold+=dt
  state.flow=max(0,state.flow-dt)
  if(!state.flow)state.combo=0
  p.energy=min(100,p.energy+dt*9)
  if(rolling){
   if(p.evade<1e-8)p.evade=0
   const from=1-rolling/rollTime,to=1-p.evade/rollTime
   move(p,p.dir,rollDistance*(rollPath(to)-rollPath(from)))
  }
  if(p.buffer&&!p.attack&&!p.guard&&!p.evade)start(p.y>.06?4:p.chain)
  const a=p.attack
  p.run=0
  if(a){
   a.t+=dt
   if(a.t<a.contact+dt){
    if(a.target?.hp)p.yaw+=max(-dt*7,min(dt*7,delta(bearing(p,a.target)-p.yaw)))
    else if(walking)p.yaw+=max(-dt*4,min(dt*4,delta(direction-p.yaw)))
    // Ease the assisted step into the planted contact without changing reach.
    const u=min(1,a.t/a.contact),v=max(0,(a.t-dt)/a.contact)
    move(p,p.yaw,a.step*(u*u*(3-2*u)-v*v*(3-2*v)))
   }
   if(a.t>=a.contact&&a.t<a.contact+.074){
    if(a.i===3&&!a.lift){p.vy=6.7;a.lift=true}
    strike(a)
   }
   if(a.t>=a.length)p.attack=null
  }else if(p.evade&&p.wolfStep)move(p,p.dir,dt*24)
  else if(!p.stun&&!rolling){
   if(walking){p.run=sprint?7:4.9;move(p,direction,p.run*dt);p.yaw=direction}
   else if(p.lock)p.yaw=bearing(p,p.lock)
  }
  p.vy-=23*dt;p.y=max(0,p.y+p.vy*dt)
  if(!p.y){p.vy=0;p.air=false}
  if(director)director.tick(dt)
  else if(chapter?.fight)chapter.fight(dt,resolve,stagger)
  else for(const f of foes){
   if(!f.hp){f.dead+=dt;continue}
   f.flash=max(0,f.flash-dt)
   if(f.stun>0){f.stun=max(0,f.stun-dt);continue}
   if(f.swing){f.swing=max(0,f.swing-dt);continue}
   if(f.wind){
    f.wind=max(0,f.wind-dt)
    if(!f.wind){f.swing=.32;f.cd=pack?.63:f.hp<=f.max*.5?.19:.36;resolve(f)}
    continue
   }
   f.cd=max(0,f.cd-dt)
   f.yaw=bearing(f,p)
   const d=distance(p,f)
   if(d>(pack?2.12:3.35))move(f,f.yaw,dt*(pack?3.45:3.05))
   else if(!f.cd&&!foes.some(g=>g.hp&&(g.wind||g.swing))){
    f.kind=f.seq++%2;f.duration=f.wind=(f.kind?.48:.61)*(!pack&&f.hp<=f.max*.5?.81:1);emit(f.kind?'thrust':'sweep',f)
   }else if(pack)move(f,f.yaw+PI/2,dt*.84)
  }
  for(const f of foes)if(f.hp&&!f.hidden&&!f.entering&&!f.arrive){
   for(const g of foes)if(g.hp&&!g.hidden&&!g.entering&&!g.arrive&&g.id<f.id){
    const gap=f.r+g.r-distance(f,g)
    if(gap>0)move(f,bearing(g,f),gap)
   }
   const gap=f.r+p.r-distance(p,f)
   if(gap>0){move(p,bearing(f,p),gap);move(f,bearing(p,f),max(0,f.r+p.r-distance(p,f)))}
  }
  if(!p.hp)state.result='Fallen'
  else if(!chapter&&state.phase!=='ambush'&&foes.every(f=>!f.hp))state.result='Victory'
 }
 const timers=['inv','guard','guardCD','evade','dashCD','counter','stun','power','bind','buffer','grace']
 return Object.assign(state,{input,tick,steer(angle,go,fast){direction=angle;walking=go;sprint=fast}})
}
