import {battle,distance,bearing,delta} from './blade-combat.mjs'
import {company,turns} from './foes.mjs'
import {arriving,leaving,slide,spawn} from './threshold-route.mjs'
const {sin,cos,min,max,hypot}=Math
const clamp=(x,a,b)=>max(a,min(x,b))
const ease=t=>t*t*(3-2*t)
const ramp=(z,a,b)=>ease(clamp((z-a)/(b-a),0,1))
export const center=z=>9*(ramp(z,100,75)-ramp(z,76,50))-7*(ramp(z,53,35)-ramp(z,35,13))+18*(ramp(z,-15,-37)-ramp(z,-48,-70))
export const width=z=>4.15+6.75*ramp(Math.abs(z),19,10)+3.5*(ramp(z,108,98)-ramp(z,82,73))+3*(ramp(z,67,57)-ramp(z,47,40))
export const pillars=[[-3,96,1],[3.6,90,.94],[5,57,.88],[-3,52,.78],[-8,6,1],[8,-5,.95]]
export function clear(x,z,r=0){
 return arriving(0,x,z,r)||leaving(1,x,z,r)||ground(x,z,r)
}
function ground(x,z,r=0){
 return z<118-r&&z> -83+r&&Math.abs(x-center(z))<width(z)-r&&!pillars.some(([a,b,h])=>hypot(a-x,b-z)<h+r)
}
function visible(p,f){
 if(f.hidden||f.entering||f.arrive)return false
 const n=Math.ceil(distance(p,f)*2)
 for(let i=1;i<n;i++)if(!clear(p.x+(f.x-p.x)*i/n,p.z+(f.z-p.z)*i/n))return false
 return true
}
export function journey(emit,checkpoint=''){
 let s,guests,queue
 const stops=[77,40,-12,-12,-12,-82]
 function constrain(a,angle,d){
  const r=a.r||.4,z0=a.z-d*cos(angle),x0=a.x-d*sin(angle)
  const passage=(x,z)=>arriving(0,x,z,r)||s.stage===5&&leaving(1,x,z,r)
  if(passage(a.x,a.z))return
  if(!ground(a.x,a.z,r)&&passage(x0,z0)){slide(passage,a,x0,z0);return}
  a.z=clamp(a.z,stops[s.stage]+r,117-r)
  // Keep simultaneous sidesteps along the same tree tangent.
  for(const [x,z,h] of pillars){
   const gap=h+r,dist=hypot(a.x-x,a.z-z)
   if(dist>=gap)continue
   const t=Math.atan2(a.x-x,a.z-z)
   a.x=x+sin(t)*gap;a.z=z+cos(t)*gap
  }
  const c=center(a.z),w=width(a.z)-r
  a.x=clamp(a.x,c-w,c+w)
  if(!clear(a.x,a.z,r-.001)){a.z=z0;a.x=x0}
 }
 function entrance(f,dt,resolve){
  if(guests.act(f,dt,resolve))return true
  const e=f.entering
  if(!e)return false
  e.t+=dt
  const t=clamp((e.t-.11)/.62,0,1)
  f.y=e.height*(1-t*t);f.x=e.x+e.side*2*(1-t);f.z=e.z+1.1*(1-t)
  f.yaw=bearing(f,s.p)
  if(t>=1){
   f.entering=null;f.swing=.32;f.recover=.24;f.cd=.16;f.reach=2.4;f.kind=0
   s.impact=.16;emit('slam',f);resolve(f)
  }
  return true
 }
 const blank={hidden:true,hp:0,dead:2}
 function reset(){s.foes.length=0;s.cast=[blank,blank];s.p.lock=null}
 function unit(spawn,role,x,z,hp,delay=.23){
  const f=spawn(role,x,z,hp,delay);f.constrain=constrain
  if(role!=='wolf')s.cast[+(role==='raider')]=f
  return f
 }
 function drop(e,spawn){
  const {p}=s,z=clamp(p.z+1.9,s.stage?45:82,s.stage?64:103)
  const x=center(z)+(p.x>center(z)?-1.2:1.2)
  const f=unit(spawn,e.role,x,z,e.hp)
  f.entering={x,z,height:4.2,t:0,side:x>center(z)?1:-1}
  f.action='drop';emit('fall',f)
  s.drop=0
  return f
 }
 const waves=[[
  {role:'wolf',hp:78,type:'run',at:104,d:5,turn:-.5,far:7,pace:9.5},
  {role:'wolf',hp:78,type:'run',at:104,d:5,turn:.6,far:7,pace:9.5,pattern:2},
  {role:'stalker',hp:135,type:'drop',at:104},
  {breed:'archer',type:'step',at:104,from:{x:3.7,z:88.6},to:{x:1.4,z:86.8},pace:3}
 ],[
  {role:'wolf',hp:98,type:'run',at:65,d:5,turn:.5,far:7,pace:9.5},
  {breed:'golem',type:'wake',at:57},
  {role:'raider',hp:165,type:'mist',at:62,d:3.6},
  {role:'wolf',hp:98,type:'run',at:62,d:5,turn:-.6,far:7,pace:9.5,pattern:2}
 ]]
 function appear(role,hp,spawn){
  reset()
  const side=s.p.x>0?-1:1
  unit(spawn,role,side*4,clamp(s.p.z-6,-9,7),hp,.68)
  s.p.inv=.58
 }
 function advance(dt,spawn,phase){
  const {p,foes}=s
  guests.tick(dt)
  if(s.phase==='recognition')return
  const waiting=s.stage<2&&!queue.done
  const done=foes.length&&!waiting&&foes.every(f=>!f.hp&&f.dead>1)
  if(done&&s.stage<2){
   s.stage++;reset();queue=turns(waves[s.stage]||[]);p.hp=min(p.maxHp,p.hp+24)
   emit('trail',p)
  }
  if(s.stage<2)queue.tick(dt,s,e=>{
   if(e.breed)return guests.bring(e)
   if(e.type==='drop'){
    // The branches shake first. Whoever is up there lands behind the player.
    if(!s.drop){s.drop=1.5;return null}
    return s.drop<.05?drop(e,spawn):null
   }
   return guests.bring(e,q=>{
    const f=unit(spawn,e.role,q.x,q.z,e.hp)
    if(e.role==='wolf'){
     f.shadow=true;f.r=.6;f.pattern=e.pattern||0
     f.slot=+foes.some(o=>o!==f&&o.shadow&&o.slot===0&&!(o.dead>.7))
     if(!f.slot&&!e.pattern)emit('pack',p)
    }
    return f
   })
  })
  if(s.drop>0)s.drop=max(.01,s.drop-dt)
  if(s.stage===2){
   if(p.z<36&&!s.crossed){
    s.crossed=true;s.cross={x:center(27)-5,z:27,yaw:1.8,hp:1,flash:0,stun:0,recover:0,wind:0,swing:0}
    emit('cross',p)
   }
   if(s.cross){
    s.cross.x+=dt*7;s.cross.z-=dt*2.8
    if(s.cross.x>center(s.cross.z)+6.5)s.cross=null
   }
   if(p.z<11){
    s.stage=3;phase('duel');p.hp=p.maxHp
    unit(spawn,'wolf',0,-5,560,.57)
   }
  }else if(s.stage===3&&s.bond)s.stage=4
  else if(s.stage===4&&done){
   s.stage=5;s.leading=true;emit('lead',p)
  }
  if(s.leading){
   const w=s.wolf
   const z=max(-93,p.z-4.4),x=center(z)
   const goal={x,z},d=distance(w,goal)
   w.yaw+=clamp(delta(bearing(w,goal)-w.yaw),-dt*6,dt*6)
   const stride=min(d,dt*min(10,d*3))
   w.x+=stride*sin(bearing(w,goal));w.z+=stride*cos(bearing(w,goal))
   w.x=clamp(w.x,center(w.z)-width(w.z)+1,center(w.z)+width(w.z)-1)
   if(w.z<-82)w.x=clamp(w.x,-2,2)
   w.rush=0
  }
 }
 s=battle('hunt',emit,{forest:true,units:[],advance,appear,visible,constrain,entrance,awake:()=>true})
 reset();s.stage=checkpoint==='Moon Basin'?2:checkpoint==='Split Cedar'?1:0
 guests=company(s,emit,{constrain,clear:(x,z,r)=>clear(x,z,r)&&z>stops[s.stage]+r&&z<112})
 queue=turns(waves[s.stage]||[])
 if(s.stage<2)guests.rest('golem',center(50)+3.4,50,-1.1,'wake')
 s.crossed=s.stage===2
 const z=[spawn(0).z,74,12][s.stage]
 Object.assign(s.p,{x:center(z),z,hp:250,maxHp:250})
 s.locals=[]
 return s
}
export function aim(s){
 const {p}=s
 const live=s.foes.filter(f=>f.hp&&!f.entering&&!f.arrive)
 const target=p.lock||live.sort((a,b)=>distance(a,p)-distance(b,p))[0]
 if(target)return target
 if(s.phase==='recognition')return s.wolf
 const z=p.z-5
 return {x:center(z),z}
}
