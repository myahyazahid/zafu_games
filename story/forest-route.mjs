import {battle,distance,bearing,delta} from './blade-combat.mjs'
const {sin,cos,min,max,hypot}=Math
const clamp=(x,a,b)=>max(a,min(x,b))
const ease=t=>t*t*(3-2*t)
const ramp=(z,a,b)=>ease(clamp((z-a)/(b-a),0,1))
export const center=z=>9*(ramp(z,100,75)-ramp(z,76,50))-7*(ramp(z,53,35)-ramp(z,35,13))+18*(ramp(z,-15,-37)-ramp(z,-48,-70))
export const width=z=>4.15+6.75*ramp(Math.abs(z),19,10)+3.5*(ramp(z,108,98)-ramp(z,82,73))+3*(ramp(z,67,57)-ramp(z,47,40))
export const pillars=[[-3,96,1],[3.6,90,.94],[5,57,.88],[-3,52,.78],[-8,6,1],[8,-5,.95]]
export function clear(x,z,r=0){
 return z<118-r&&z> -84+r&&Math.abs(x-center(z))<width(z)-r&&!pillars.some(([a,b,h])=>hypot(a-x,b-z)<h+r)
}
function visible(p,f){
 if(f.hidden||f.entering)return false
 const n=Math.ceil(distance(p,f)*2)
 for(let i=1;i<n;i++)if(!clear(p.x+(f.x-p.x)*i/n,p.z+(f.z-p.z)*i/n))return false
 return true
}
export function journey(emit,checkpoint=''){
 let s
 const stops=[77,40,-12,-12,-12,-82]
 function constrain(a,angle,d){
  const r=a.r||.4,z0=a.z-d*cos(angle),x0=a.x-d*sin(angle)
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
 function appear(role,hp,spawn){
  reset()
  const side=s.p.x>0?-1:1
  unit(spawn,role,side*4,clamp(s.p.z-6,-9,7),hp,.68)
  s.p.inv=.58
 }
 function advance(dt,spawn,phase){
  const {p,foes}=s
  if(s.phase==='recognition')return
  const done=foes.length&&foes.every(f=>!f.hp&&f.dead>1)
  if(done&&s.stage<2){
   s.stage++;reset();p.hp=min(100,p.hp+24)
   emit('trail',p)
  }
  if(!foes.length&&s.stage<2&&p.z<(s.stage?65:104)){
   const z=s.stage?55:94,c=center(z)
   for(const side of [-1,1]){
    const f=unit(spawn,'wolf',c+side*2.25,z+side*1.45,s.stage?98:78,side>0?.7:.13)
    f.shadow=true;f.r=.6;f.pattern=side>0?2:0
   }
   s.drop=1.5
   emit('pack',p)
  }
  if(s.drop>0&&(s.drop-=dt)<=0){
   const z=clamp(p.z+1.9,s.stage?45:82,s.stage?64:103)
   const x=center(z)+(p.x>center(z)?-1.2:1.2)
   const f=unit(spawn,s.stage?'raider':'stalker',x,z,s.stage?165:135)
   f.entering={x,z,height:4.2,t:0,side:x>center(z)?1:-1}
   f.action='drop';emit('fall',f)
  }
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
    s.stage=3;phase('duel');p.hp=100
    unit(spawn,'wolf',0,-5,560,.57)
   }
  }else if(s.stage===3&&s.bond)s.stage=4
  else if(s.stage===4&&done){
   s.stage=5;s.leading=true;emit('lead',p)
  }
  if(s.leading){
   const w=s.wolf
   const z=max(-80,p.z-4.4),x=center(z)
   const goal={x,z},d=distance(w,goal)
   w.yaw+=clamp(delta(bearing(w,goal)-w.yaw),-dt*6,dt*6)
   const stride=min(d,dt*min(10,d*3))
   w.x+=stride*sin(bearing(w,goal));w.z+=stride*cos(bearing(w,goal))
   w.x=clamp(w.x,center(w.z)-width(w.z)+1,center(w.z)+width(w.z)-1)
   w.rush=0
  }
 }
 s=battle('hunt',emit,{forest:true,units:[],advance,appear,visible,constrain,entrance,awake:()=>true})
 reset();s.stage=checkpoint==='Moon Basin'?2:checkpoint==='Split Cedar'?1:0
 s.crossed=s.stage===2
 const z=[112,74,12][s.stage]
 Object.assign(s.p,{x:center(z),z})
 s.locals=[]
 return s
}
export function aim(s){
 const {p}=s
 const live=s.foes.filter(f=>f.hp&&!f.entering)
 const target=p.lock||live.sort((a,b)=>distance(a,p)-distance(b,p))[0]
 if(target)return target
 if(s.phase==='recognition')return s.wolf
 const z=p.z-5
 return {x:center(z),z}
}
