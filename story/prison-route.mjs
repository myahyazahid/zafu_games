import {battle,enemy,bearing,distance,delta,move} from './blade-combat.mjs'
import {company} from './foes.mjs'
import {executioner} from './executioner.mjs'
import {arriving,leaving,passed,spawn,starts,target,world,ends} from './threshold-route.mjs'
// Chapter 4, The Prisoner. A round well with the Axe Chamber at its bottom and a gallery eight metres up.
// Angles are measured from +Z toward +X, so a point of the ring is (r sin a, r cos a).
const {min,max,abs,hypot,sin,cos,atan2,sqrt,PI}=Math
const clamp=(v,a,b)=>min(b,max(a,v)),rad=PI/180
const slope=(v,a,b)=>clamp((v-a)/(b-a),0,1)
const angleOf=(x,z)=>atan2(x,z)/rad
export const ring=(a,r)=>({x:r*sin(a*rad),z:r*cos(a*rad)})
export const well={floor:12.5,rail:13.6,wall:18,gallery:8}
export const gallery={from:-62,to:88},balcony={to:160,inner:14.3,outer:17.3}
// Straight rooms. Each one reaches a little into the next, so a body never catches on a joint.
export const rooms=[
 {id:'stairs',x0:-6.4,x1:-1.6,z0:30.6,z1:42.6,y:(x,z)=>12-1.2*slope(z,39,35.4)},
 {id:'stairs',x0:-15.4,x1:-1.6,z0:30.6,z1:35.4,y:x=>10.8-1.4*slope(x,-6.4,-10.6)},
 {id:'stairs',x0:-15.4,x1:-10.6,z0:12,z1:35.4,y:(x,z)=>9.4-1.4*slope(z,30.6,21)},
 {id:'quarters',x0:15.6,x1:20.6,z0:1.4,z1:5.6,y:()=>8},
 {id:'quarters',x0:19.4,x1:33,z0:-5,z1:9,y:()=>8},
 {id:'quarters',x0:28,x1:32.4,z0:-21.6,z1:-4,y:(x,z)=>8*(1-slope(z,-6,-19.6))},
 {id:'block',x0:4.6,x1:9,z0:-21.6,z1:-13.4,y:()=>0},
 {id:'block',x0:3,x1:33.4,z0:-28,z1:-20.4,y:()=>0},
 {id:'blood',x0:0,x1:4.4,z0:-26.4,z1:-22,y:()=>0},
 {id:'blood',x0:-16.4,x1:1.4,z0:-33,z1:-19.6,y:()=>0},
 {id:'blood',x0:-16.4,x1:-11.6,z0:-21.6,z1:-4.8,y:()=>0},
 {id:'arena',x0:-16.4,x1:-9,z0:-9.2,z1:-4.8,y:()=>0},
 {id:'cell',x0:-2.9,x1:2.9,z0:-17,z1:-10.8,y:()=>0},
 {id:'corridor',x0:-17.4,x1:-9.4,z0:.8,z1:5.2,y:()=>0},
 {id:'corridor',x0:-31.4,x1:-16,z0:.8,z1:5.2,y:x=>-3*slope(x,-18.6,-26.6)},
 {id:'corridor',x0:-31.4,x1:-26.6,z0:.8,z1:24,y:()=>-3},
 {id:'corridor',x0:-46,x1:-26.6,z0:19.6,z1:24,y:()=>-3}
]
export const pillars=[45,135,225,315].map(a=>({...ring(a,7.7),r:.82}))
// Cover and furniture outside the arena: x, z, radius.
export const cover=[[23.6,-1.4,.95],[25.4,5.6,1.2],[21.4,-26.2,.8],[12.6,-22,.8],[-8.4,-22.6,.95],[-2.6,-30.6,1.1],[-11.6,-29.6,.9]]
export const cell={x:0,z:-14.6},bars={x:1.05,z:-13.05},anchor={x:0,z:0,r:1.05}
export const start=world(starts[2],0,6)
const inside=(q,x,z,r)=>x>q.x0+r&&x<q.x1-r&&z>q.z0+r&&z<q.z1-r
const onRing=(x,z,r)=>{const d=hypot(x,z),a=angleOf(x,z),m=r/d/rad;return d>well.rail+r&&d<well.wall-r&&a>gallery.from+m&&a<gallery.to+4}
const onStair=(x,z,r)=>{const d=hypot(x,z),a=angleOf(x,z);return d>balcony.inner+r&&d<balcony.outer-r&&a>gallery.to-2&&a<balcony.to-r/d/rad}
export function region(x,z){
 if(hypot(x,z)<well.floor-.4)return 'arena'
 if(onRing(x,z,0)&&angleOf(x,z)<gallery.to)return 'gallery'
 if(onStair(x,z,0))return 'balcony'
 return rooms.find(q=>inside(q,x,z,0))?.id||(arriving(2,x,z)?'stairs':'corridor')
}
export function floor(x,z){
 const d=hypot(x,z),a=angleOf(x,z)
 if(d<well.floor)return 0
 if(d>well.rail-.4&&d<well.wall+.4&&a>gallery.from-3&&a<balcony.to+2)return 8*(1-slope(a,92,146))
 const q=rooms.find(q=>inside(q,x,z,-.001));if(q)return q.y(x,z)
 return z>30?12:-3
}
// Doors that open and close: which one, and the slab it fills.
const doors={gate:[-13,-12.1,-9.4,-4.6],exit:[-13.4,-12.5,.6,5.4],grille:[-3,3,-12.5,-11.9]}
const shut=(s,id)=>id==='gate'?s.stage>1:id==='exit'?s.stage<4:s.stage<3||s.grille<.95
export function clear(x,z,r=0,s=null){
 if(s)for(const id in doors){const [a,b,c,d]=doors[id];if(x>a-r&&x<b+r&&z>c-r&&z<d+r&&shut(s,id))return false}
 if(s?.weight===2&&hypot(x-anchor.x,z-anchor.z)<anchor.r+r)return false
 if(hypot(x,z)<well.floor-r)return !pillars.some(q=>hypot(x-q.x,z-q.z)<q.r+r)
 if(cover.some(([X,Z,R])=>hypot(x-X,z-Z)<R+r))return false
 return onRing(x,z,r)||onStair(x,z,r)||rooms.some(q=>inside(q,x,z,r))||arriving(2,x,z,r)||leaving(3,x,z,r)
}
// The camera may lean out over the rail, where nobody can walk.
export function open(x,z,r,s){
 const on=region(s.p.x,s.p.z)
 if((on==='gallery'||on==='balcony')&&hypot(x,z)<well.wall-r&&(hypot(x,z)>balcony.inner-.2||floor(s.p.x,s.p.z)>4))return true
 return clear(x,z,r,s)
}
const same=(a,b)=>abs(floor(a.x,a.z)-floor(b.x,b.z))<2.6
export function sees(s,p,f){
 if(!f||f.hidden||f.arrive||distance(p,f)>20||!same(p,f))return false
 const n=Math.ceil(distance(p,f)*3)
 for(let i=1;i<n;i++)if(!clear(p.x+(f.x-p.x)*i/n,p.z+(f.z-p.z)*i/n,.04,s))return false
 return true
}
export const near=s=>s.stage===3&&s.grille>=.95&&s.settled&&distance(s.p,cell)<2.35&&!s.p.y&&!s.p.evade&&!s.p.attack&&!s.foes.some(f=>f.hp>0&&f.region==='arena')
// The way on. Two routes leave the gallery, and the marker follows the one already taken.
export const routes={
 quarters:[[30.2,1],[30.2,-19],[24,-24.2]],
 balcony:[[...Object.values(ring(110,15.8))],[...Object.values(ring(135,15.8))],[...Object.values(ring(155,15.8))],[6.8,-19]]
}
export function aim(s){
 const {p}=s,on=region(p.x,p.z),at=([x,z])=>({x,z})
 if(s.stage===4){
  if(p.x<-44)return target(3)
  if(on!=='corridor'&&(p.z<-10.8||abs(p.x)<3.4&&p.z<-8))return {x:-3.4,z:-7.6}
  if(on==='arena')return p.x>-8?{x:-9.4,z:3}:{x:-17,z:3}
  if(p.z<17&&p.x>-27.4)return {x:-29,z:3}
  return p.z<20.4?{x:-29,z:21.8}:target(3)
 }
 if(s.stage===3)return p.z>-10.6&&abs(p.x)>1.6?{x:0,z:-9.6}:cell
 if(on==='stairs')return p.z>35.5&&p.x>-6.4?{x:-4,z:33}:p.z>30.6&&p.x>-12?{x:-13,z:33}:p.z>17?{x:-12.6,z:15}:ring(-42,15.8)
 if(on==='gallery'){const a=angleOf(p.x,p.z);if(a<0&&hypot(p.x,p.z)>17)return ring(a+3,14.6);return a<66?ring(min(a+24,s.route==='balcony'?100:74),16):s.route==='balcony'?ring(100,15.8):{x:19.4,z:3.5}}
 const follow=list=>{for(let i=0;i<list.length;i++)if(!list[i].done)return list[i]}
 if(on==='quarters'){
  if(p.z>-4.6)return p.x<27.6?{x:28.8,z:.8}:{x:30.2,z:-6}
  return {x:30.2,z:-22.4}
 }
 if(on==='balcony')return angleOf(p.x,p.z)<149?ring(angleOf(p.x,p.z)+16,15.8):{x:6.8,z:-17}
 if(on==='block')return p.z>-20.4?{x:6.8,z:-22.6}:p.x>5.4?{x:p.x>16?14:5,z:-24.4}:{x:.4,z:-24.2}
 if(on==='blood')return p.z<-21.4?p.x>-9.6?{x:-10,z:-26}:{x:-14,z:-19.4}:p.z<-8.4?{x:-14,z:-6.8}:{x:-6,z:-6.6}
 return s.boss?.hp?s.boss:{x:-6,z:-6.6}
}
export const checkpoints=['','Cell Block','Axe Hall','Lyra','Ancient Corridor']
// A free kill is never asked for. These guards only answer to people inside their own rooms.
const posts={
 quarters:[
  {role:'stalker',slot:0,x:24.4,z:-3.2,yaw:-1.9,hp:120},
  {role:'raider',slot:1,x:27.6,z:4.6,yaw:-2.2,hp:135}],
 balcony:[{role:'stalker',slot:2,...ring(128,15.8),yaw:-.6,hp:120}]
}
const beat={quarters:['quarters'],balcony:['balcony'],block:['block']}
export function journey(emit,checkpoint=''){
 let s,guests,boss,make
 const blank=()=>({hidden:true,hp:0,dead:2,x:99,z:99,yaw:0})
 const closed=(x,z,r)=>clear(x,z,r,s)
 function constrain(a,angle,d){
  const r=a.r||.35,ox=a.x-d*sin(angle),oz=a.z-d*cos(angle)
  if(s.stage<4&&a===s.p&&s.phase==='play'&&distance(a,s.lyra)<.72){
   const t=bearing(s.lyra,a);a.x=s.lyra.x+.72*sin(t);a.z=s.lyra.z+.72*cos(t)
  }
  const walls=a.region==='arena'?(x,z)=>hypot(x,z)<well.floor-r-.1&&closed(x,z,r):(x,z)=>closed(x,z,r)
  if(walls(a.x,a.z))return
  // Slide along whatever is in the way, round or straight.
  for(const off of [.2,-.2,.45,-.45,.75,-.75,1.05,-1.05,1.35,-1.35]){
   const l=d*cos(off),x=ox+l*sin(angle+off),z=oz+l*cos(angle+off)
   if(walls(x,z)){a.x=x;a.z=z;return}
  }
  if(!walls(ox,oz)){
   // Pushed into stone by something else: step out by the shortest way.
   for(let far=.05;far<1.6;far+=.08)for(let k=0;k<16;k++){
    const x=ox+far*sin(k*PI/8),z=oz+far*cos(k*PI/8)
    if(walls(x,z)){a.x=x;a.z=z;return}
   }
  }
  a.x=ox;a.z=oz
 }
 function deflect(p,f,a){
  if(f.role!=='stalker'||f.stun||f.swing||f.wind||p.power||a.i===5||cos(f.yaw-bearing(f,p))<.36)return false
  f.poise+=a.i===4?65:26
  if(f.poise>=100){f.stun=1;f.poise=0;emit('break',f);return false}
  emit('shield',f);return true
 }
 // Spectral Fang: a strike in the wolf's shape. No wolf walks these halls.
 function dash(){
  const {p}=s
  const f=p.lock?.hp?p.lock:s.foes.filter(f=>f.hp>0&&!f.hidden&&sees(s,p,f)).sort((a,b)=>distance(p,a)-distance(p,b))[0]
  if(!f||distance(p,f)>13)return
  p.wolfCD=2.6;p.inv=.34;p.yaw=bearing(p,f)
  p.evade=min(.19,max(0,distance(p,f)-f.r-.75)/24);p.dir=p.yaw;p.wolfStep=true
  s.fang={f,t:.2,sync:!!(p.counter||f.stun||f.recover>.45)}
  emit('rush',p)
 }
 function fang(dt){
  const g=s.fang;if(!g||(g.t-=dt)>0)return
  s.fang=null
  const {f}=g;if(!f.hp||distance(s.p,f)>f.r+3)return
  f.hp=max(1,f.hp-(g.sync?36:16));f.flash=.12;f.poise=0
  if(f.boss)f.stun=max(f.stun,g.sync?.6:0);else{f.wind=f.swing=f.recover=0;f.stun=g.sync?1.1:.6}
  emit(g.sync?'sync':'assist',f)
 }
 const known=new Set()
 function post(name,make){
  if(known.has(name))return
  known.add(name)
  for(const e of posts[name]){
   const f=make(e.role,e.x,e.z,e.hp,.5)
   Object.assign(f,{constrain,slot:e.slot,region:name,home:{x:e.x,z:e.z,yaw:e.yaw},yaw:e.yaw,awake:false});s.cast[e.slot]=f
  }
 }
 function drop(f){f.hp=0;f.dead=9;f.hidden=true;if(s.p.lock===f)s.p.lock=null}
 function reach(n){
  s.stage=n;s.p.lock=null
  if(n<3)s.p.hp=min(s.p.maxHp,s.p.hp+30)
  emit(['','block','yard','clearCell'][n],s.p)
 }
 function advance(dt,spawnFoe){
  const {p,foes}=s,on=s.on=region(p.x,p.z)
  make=spawnFoe;guests.tick(dt)
  if(s.stage<2){
   if(on==='gallery'){post('quarters',spawnFoe);post('balcony',spawnFoe)}
   if(on==='quarters'||on==='balcony')s.route=on
   if(on==='block'&&s.stage<1)reach(1)
   // Out of sight and out of the fight: the other route empties when one is taken to its end.
   if(on==='block'||on==='blood'||s.stage===1)for(const f of foes)if((f.region==='quarters'||f.region==='balcony')&&f.hp>0&&(on==='blood'||!f.awake||distance(f,p)>9))drop(f)
   if(on==='block'&&!s.jailer){
    s.jailer=guests.bring({breed:'minotaur',type:'stand',hp:230})
    if(s.jailer){s.jailer.region='block';s.jailer.home={x:s.jailer.x,z:s.jailer.z,yaw:PI/2};emit('jailer',s.jailer)}
   }
   if(on==='blood'){if(!s.medical){s.medical=true;emit('medical',p)}if(s.jailer?.hp>0&&distance(s.jailer,p)>13)drop(s.jailer)}
   if(on==='arena'&&hypot(p.x,p.z)<11){
    for(const f of foes)if(f.hp>0)drop(f)
    foes.length=0;reach(2);boss.enter(spawnFoe)
   }
  }
  if(s.stage===2)boss.tick(dt)
  if(!s.heard&&on==='gallery'&&s.stage===0){s.heard=true;emit('protest',s.lyra)}
  // Nobody follows past the rooms they guard.
  for(let i=foes.length-1;i>=0;i--){
   const f=foes[i]
   f.floor=floor(f.x,f.z)
   if(f.region&&f.region!=='arena'){
    const was=f.awake;f.awake=f.region===on&&(was||distance(f,p)<11)
    if(!f.awake&&f.hp>0){f.wind=f.swing=0;if(p.lock===f)p.lock=null}
   }
   if(!f.hp&&f.dead>2.4&&!f.boss)foes.splice(i,1)
  }
  fang(dt);cord(dt);lyra(dt)
  p.floor=floor(p.x,p.z)
 }
 // Lyra pulls the cord once. The iron weight falls, and its chain lifts her grille.
 function pull(){if(s.weight||s.cord>0)return;s.cord=.001;emit('cord',s.lyra)}
 s={}
 function cord(dt){
  if(s.cord>0&&s.weight<2){
   s.cord+=dt
   if(s.cord>=.55&&!s.weight){s.weight=1;s.fall=0;emit('loose',anchor)}
   if(s.weight===1){
    s.fall=min(1,s.fall+dt/.9)
    if(s.fall>=1){
     // Everyone is beside it when it lands. It never hurts Zafu.
     for(const a of [s.p,s.boss])if(a&&hypot(a.x,a.z)<anchor.r+(a.r||.4)+.1){
      const t=hypot(a.x,a.z)>.05?atan2(a.x,a.z):a.yaw+PI,d=anchor.r+(a.r||.4)+.12;a.x=d*sin(t);a.z=d*cos(t)
     }
     s.weight=2;s.impact=.24;emit('drop',anchor)
     if(s.boss?.hp>0)boss.shaken(distance(s.boss,anchor))
    }
   }
  }
  // The grille jumps when the weight lands and opens once the hall is quiet.
  const goal=s.weight===2?s.stage>=3?1:.22:0
  if(s.grille<goal)s.grille=min(goal,s.grille+dt*(s.stage>=3?.85:2))
 }
 function lyra(dt){
  const l=s.lyra,{p}=s
  l.floor=floor(l.x,l.z)
  if(s.stage<3){
   const t=bearing(l,s.boss?.hp?s.boss:p);l.yaw+=clamp(delta(clamp(delta(t),-1.1,1.1)-l.yaw),-dt*3,dt*3);l.walk=false;return
  }
  if(s.stage===3){
   if(s.phase!=='play')return
   const gap=distance(l,cell);l.walk=gap>.03&&s.weight===2;s.settled=gap<=.03
   if(l.walk){const a=bearing(l,cell),d=min(gap,dt*1.25);l.x+=sin(a)*d;l.z+=cos(a)*d;l.yaw+=clamp(delta(a-l.yaw),-dt*5,dt*5)}
   else l.yaw+=clamp(delta(0-l.yaw),-dt*4,dt*4)
   return
  }
  // Along Zafu's own steps, so she never cuts a corner through a wall. She waits beside doors.
  const list=s.steps,last=list.at(-1)
  if(!last||distance(last,p)>.35)list.push({x:p.x,z:p.z})
  let left=1.75,goal=list[0],k=list.length-1
  for(let a=p;k>=0;k--){const d=distance(a,list[k]);if(d>=left){goal={x:a.x+(list[k].x-a.x)*left/d,z:a.z+(list[k].z-a.z)*left/d};break}left-=d;a=list[k];goal=a}
  if(k>1)list.splice(0,k-1)
  const side={x:goal.x+.62*cos(p.yaw),z:goal.z-.62*sin(p.yaw)}
  if(p.run&&clear(side.x,side.z,.42,s))goal=side
  const gap=distance(l,goal),yaw=bearing(l,goal)
  l.walk=gap>(l.walk?.12:.4)
  if(l.walk){const d=min(gap,dt*min(8,2.4+gap*2.6));l.x+=sin(yaw)*d;l.z+=cos(yaw)*d}
  l.yaw+=clamp(delta((l.walk?yaw:bearing(l,p))-l.yaw),-dt*6,dt*6)
  if(distance(l,p)>7)Object.assign(l,{x:goal.x,z:goal.z})
 }
 function entrance(f,dt,resolve){
  if(f.boss){boss.act(f,dt,resolve);return true}
  if(f.arrive)return guests.act(f,dt,resolve)
  if(!f.awake){
   // Back to the post, at a walk.
   const h=f.home;if(!h)return true
   const gap=distance(f,h)
   if(gap>.3)move(f,bearing(f,h),min(gap,dt*2.2))
   f.yaw+=clamp(delta((gap>.3?bearing(f,h):h.yaw)-f.yaw),-dt*3,dt*3)
   return true
  }
  return guests.act(f,dt,resolve)
 }
 const run=battle('hunt',emit,{units:[],gallery:false,prison:true,forest:true,constrain,advance,entrance,visible:(p,f)=>sees(s,p,f),deflect,dash,awake:()=>true})
 s=run
 const {p,input,tick}=s
 s.stage=max(0,checkpoints.indexOf(checkpoint));s.phase='play'
 s.cast=[blank(),blank(),blank()];s.leading=s.bond=true;p.unbound=false
 guests=company(s,emit,{constrain,clear:(x,z,r)=>closed(x,z,r)&&region(x,z)===(s.on||region(p.x,p.z))})
 boss=executioner(s,emit,{constrain,clear:closed,pillars,anchor,pull,done(){reach(3);if(!s.weight)pull()}})
 if(s.stage<2)guests.rest('minotaur',13.4,-25.4,PI/2,'stand')
 Object.assign(p,[start,{x:6.8,z:-18.6},{x:-10.2,z:-7},{x:0,z:-8.6},{x:-.9,z:-13.4}][s.stage],{yaw:[PI,PI,1.15,PI,-.4][s.stage],hp:250,maxHp:250})
 const freed=s.stage===4
 s.pendant='lyra';s.free=s.wrap=freed;s.film=freed?45:0;s.action=freed?2.8:0
 s.weight=s.stage>2?2:0;s.fall=s.weight?1:0;s.cord=s.weight?9:0;s.grille=s.stage>2?1:0;s.settled=s.stage===3
 s.route='quarters';s.steps=[];s.heard=s.stage>0;s.fang=null;s.boss=null
 s.lyra={...(s.stage<3?bars:cell),yaw:0,walk:false,r:.29,constrain}
 if(freed)Object.assign(s.lyra,{x:.35,z:-14.2,yaw:-.4})
 if(checkpoint==='Reunion'){s.stage=3;s.free=true;s.action=2.8;s.phase='film';s.weight=2;s.fall=1;s.cord=9;s.grille=1;s.settled=true;Object.assign(s.lyra,cell);Object.assign(p,stand)}
 p.floor=floor(p.x,p.z);s.lyra.floor=0;s.on=region(p.x,p.z)
 if(s.stage===2)s.pending=true
 function finish(){
  s.film=45;s.phase='play';s.stage=4;s.free=s.wrap=true;p.inv=.3;s.steps=[]
  Object.assign(p,{x:-.78,z:-13.5,yaw:-.25});Object.assign(s.lyra,{x:.2,z:-14.3,yaw:-.3})
  emit('together',p)
 }
 s.input=k=>{
  if(s.phase==='film'&&k==='skip'){finish();return}
  if(s.phase!=='play')return
  if(k==='free'){
   if(!near(s))return
   s.phase='release';s.origin={x:p.x,z:p.z,yaw:p.yaw};s.turned=s.lyra.yaw
   Object.assign(p,{held:false,buffer:0,guard:0,lock:null,run:0,inv:3,power:0,chain:0})
   emit('reach',p);return
  }
  input(k)
 }
 s.tick=dt=>{
  if(s.pending&&s.phase==='play'){s.pending=false;boss.enter((role,x,z,hp,cd)=>{const f=Object.assign(enemy(x,z,0,true),{role,hp,max:hp,cd,recover:0});s.foes.push(f);return f})}
  if(s.phase==='play'){tick(dt);return}
  s.time+=dt
  if(s.phase==='release'){
   const t=s.action=min(2.8,s.action+dt),a=s.origin,u=min(1,t/.51),k=u*u*(3-2*u)
   p.x=a.x+(stand.x-a.x)*k;p.z=a.z+(stand.z-a.z)*k;p.yaw=a.yaw+delta(stand.yaw-a.yaw)*k
   p.run=u<1?3:0
   if(t>=1.56&&!s.free){s.free=true;emit('snap',p)}
   if(t>=2.8){s.phase='film';emit('reunion',p)}
  }else{
   s.film+=dt;p.run=0
   if(s.film>=39)s.wrap=true
   if(s.film>=45)finish()
  }
 }
 return s
}
export const stand={x:-.74,z:-14.12,yaw:2.19}
