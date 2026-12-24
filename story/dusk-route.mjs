import {battle,bearing,distance,delta} from './blade-combat.mjs'
import {company,living,cap} from './foes.mjs'
import {open as trail} from './pass-route.mjs'
import {height} from './journey-map.mjs'
// Chapter 1, Duskhollow. Down from the south cliff, past the woodcutter and the barn, over the market,
// past the bakery and out of the north gate. x is east. Zafu walks toward smaller z.
const {min,max,abs,hypot,sin,cos,PI}=Math
const clamp=(v,a,b)=>min(b,max(a,v)),smooth=t=>t*t*(3-2*t)
const slope=(v,a,b)=>smooth(clamp((v-a)/(b-a),0,1))
export const cliff=10
// The road down, then the street out of the woodcutter's yard.
export const road=[[9,199],[9,187],[1,177],[-6.4,167.5],[-2,157],[5,148],[5,130],[0,120],[0,104]]
const half=3.1
const boxes=[
 {id:'road',x0:3.5,x1:15.5,z0:192,z1:205.5},
 {id:'yard',x0:3,x1:11.4,z0:131,z1:146.5},
 {id:'barn',x0:-10,x1:5.8,z0:107,z1:125},
 {id:'barn',x0:-3.3,x1:3.3,z0:95,z1:111},
 {id:'market',x0:-15,x1:14,z0:70,z1:99},
 {id:'bakery',x0:-18.4,x1:-12.6,z0:74.4,z1:79.6},
 {id:'bakery',x0:-27,x1:-16.2,z0:56,z1:80.4},
 {id:'bakery',x0:-18.4,x1:-6,z0:56,z1:60.6},
 {id:'street',x0:-2.7,x1:5.4,z0:54,z1:72.4},
 {id:'witness',x0:-9,x1:6.4,z0:47,z1:61},
 {id:'witness',x0:-2.5,x1:5.2,z0:38.6,z1:49},
 {id:'gate',x0:-9.6,x1:9.6,z0:24.4,z1:41},
 {id:'gate',x0:-1.62,x1:1.62,z0:18.4,z1:26}
]
export const camp={x:-9.4,z:166.5,r:5.2}
// Things that stand in the way: x, z, radius.
export const things={
 wagon:[12.4,198.6,1.9],horse:[5.2,198.2,1.05],pit:[-10.6,165.4,.95],cage:[-12.4,168.6,.8],logs:[9.8,144.4,1.35],stump:[8.4,136.2,.72],
 well:[1,84,1.85],stallA:[8.6,94.2,1.6],stallB:[-7.4,94.4,1.7],stallC:[-9.6,83.4,1.6],barrels:[5.8,75.6,.8],
 cart:[-21.4,68,1.75],sacks:[-25.4,77.8,.9],oven:[-25.6,59.2,1.2],crates:[-7.8,52.6,.85],trough:[5.2,59.4,.75],
 pileA:[-8,38.6,1],pileB:[8.2,27,1]
}
export const window_={x:-5.9,z:46.6},hut={x:12.6,z:139},door={x:-12.2,z:58.3}
export const spots={woodcutter:{x:9.1,z:137.6},kneel:{x:4.4,z:115.6},canopy:{x:-6.6,z:109.6},folder:{x:8.6,z:96.1},troll:{x:10.9,z:80.6},orc:{x:.4,z:30.4}}
const blocks=Object.values(things)
const seg=(x,z)=>{let best=99;for(let i=1;i<road.length;i++){const [ax,az]=road[i-1],[bx,bz]=road[i],vx=bx-ax,vz=bz-az,t=clamp(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz),0,1);best=min(best,hypot(x-ax-t*vx,z-az-t*vz))}return best}
export const roadside=seg
const inside=(b,x,z,r)=>x>b.x0+r&&x<b.x1-r&&z>b.z0+r&&z<b.z1-r
export const floor=(x,z)=>z<20?height(37.5-z):cliff*slope(z,149,193)
export function region(x,z){
 if(z<19.4)return 'pass'
 const b=boxes.find(b=>inside(b,x,z,0));if(b)return b.id
 return z>147?'road':z>127?'yard':'barn'
}
// Walkable ground without the furniture. The camera uses it too.
export function open(x,z,r=0){
 if(z<19.6)return trail(x,37.5-z)&&(z<18.4||abs(x)<1.62-r)
 return boxes.some(b=>inside(b,x,z,r))||z>103&&seg(x,z)<half-r||hypot(x-camp.x,z-camp.z)<camp.r-r
}
export function clear(x,z,r=0,s=null){
 if(!open(x,z,r))return false
 if(s?.shut&&x>door.x-.3-r&&x<door.x+.3+r&&z<61)return false
 for(const [X,Z,R] of blocks)if(hypot(x-X,z-Z)<R+r)return false
 return true
}
export function sees(s,p,f){
 if(!f||f.hidden||distance(p,f)>19)return false
 const n=Math.ceil(distance(p,f)*3)
 for(let i=1;i<n;i++)if(!clear(p.x+(f.x-p.x)*i/n,p.z+(f.z-p.z)*i/n,.03,s))return false
 return true
}
// Two ways cross the market. The marker follows the one already taken.
const south=[[9,186],[1,176.6],[-5.6,167.6],[-2,157],[5,147.6],[5,131],[1,121],[0,111],[0,97]]
export const routes={
 well:[[-2,88],[-1.6,80],[1,71],[1.4,60]],
 yard:[[-6,79],[-14,77],[-18.6,74.6],[-18.4,64],[-18.6,58.4],[-9,58.2],[-2,55]]
}
const north=[[1.2,50],[1.2,42],[0,35],[0,22],[0,12.5],[20,12.5],[20,-12.5],[0,-12.5],[0,-41]]
export const way=s=>[...south,...routes[s.route||'well'],...north]
export function aim(s){
 const list=way(s),{p}=s
 let i=s.leg||0
 // Never point back: a leg is done once it is close or already behind.
 while(i<list.length-1&&(hypot(list[i][0]-p.x,list[i][1]-p.z)<2.6||i<list.length-6&&p.z<list[i][1]-1.5&&!(s.route==='yard'&&p.x<-10&&i>9&&i<15&&hypot(list[i][0]-p.x,list[i][1]-p.z)<14&&list[i][1]<p.z)))i++
 s.leg=i
 return {x:list[i][0],z:list[i][1]}
}
export const checkpoints=['Cliff Road','South Barn','Market Square','North Gate']
export const start={x:8,z:200.4}
const spawn=[start,{x:4.6,z:127.6},{x:0,z:101},{x:1.4,z:43}]
export const goals={road:'Follow the tracks into Duskhollow.',yard:'Follow the tracks into Duskhollow.',barn:'Reach the market.',market:'Find a way through the market.',bakery:'Find a way through the market.',street:'Find a way through the market.',witness:'Reach the north gate.',gate:'Reach the north gate.',pass:'Follow the soldiers into the forest.'}
export const names={road:'The South Road',yard:'The Woodcutter',barn:'South Barn',market:'Market Square',bakery:'Bakery Yard',street:'Market Street',witness:'The Bakery',gate:'North Gate',pass:'Mountain Pass'}
// Seconds until the next line may start. test-dusk-route.mjs compares them with the recordings.
export const spoken={'V09-P10-1':2.6,'V09-P10-2':2.1,'V09-P10-3':1.8,'V09-P11-1':2.2,'V09-P12-1':1.5,'V09-P14-1':1.1,'V09-P15-1':3.6,'V09-P15-2':4.0,'V09-P15-3':4.0,'V09-P15-4':1.0,'V09-P15-5':1.0,'V09-P16-1':2.3,'V09-P16-2':1.4}
export function journey(emit,checkpoint=''){
 let s,guests
 const closed=(x,z,r=0)=>clear(x,z,r,s)
 // Soldiers stay inside the part of the village they watch.
 const lands={market:(x,z)=>z>71&&z<98&&x>-15,street:(x,z)=>z>58&&z<98,bakery:(x,z)=>x<-12.8&&z>55,barn:(x,z)=>z>106&&z<126,gate:(x,z)=>z>25.6&&z<42}
 function constrain(a,angle,d){
  const r=a.r||.35,ox=a.x-d*sin(angle),oz=a.z-d*cos(angle)
  const land=a.region&&lands[a.region],free=(x,z)=>closed(x,z,r)&&(!land||land(x,z))
  if(free(a.x,a.z))return
  for(const off of [.2,-.2,.45,-.45,.75,-.75,1.05,-1.05,1.35,-1.35]){
   const l=d*cos(off),x=ox+l*sin(angle+off),z=oz+l*cos(angle+off)
   if(free(x,z)){a.x=x;a.z=z;return}
  }
  if(!free(ox,oz))for(let far=.05;far<2;far+=.08)for(let k=0;k<16;k++){
   const x=ox+far*sin(k*PI/8),z=oz+far*cos(k*PI/8)
   if(free(x,z)){a.x=x;a.z=z;return}
  }
  a.x=ox;a.z=oz
 }
 // Talk while walking. Each line waits for the one before it.
 const say=(ids,wait=0)=>{let t=wait;for(const id of ids){s.talk.push({t,id});t+=spoken[id]+.25}return t}
 const hush=()=>{s.talk.length=0}
 function drop(f){if(!f)return;f.hp=0;f.dead=9;f.hidden=true;if(s.p.lock===f)s.p.lock=null}
 function turnTo(o,yaw,dt,rate=3){o.yaw+=clamp(delta(yaw-o.yaw),-dt*rate,dt*rate)}
 function reach(n){s.stage=n;s.p.lock=null;emit('checkpoint',s.p,n)}
 // The soldier commits to his landing before he jumps.
 function entrance(f,dt,resolve){
  if(f.breed||f.arrive)return guests.act(f,dt,resolve)
  if(f.post){
   // A guard on his round around the cart. He looks up when Zafu is close and in sight.
   const [cx,cz]=things.cart,a=f.post.a+=dt*.42
   const x=cx+2.75*sin(a),z=cz+2.75*cos(a)
   f.yaw=a+PI/2;f.x=x;f.z=z
   if(distance(f,s.p)<6.6&&sees(s,f,s.p)&&(cos(bearing(f,s.p)-f.yaw)>.1||distance(f,s.p)<3.2)){f.post=null;f.cd=.5;emit('spotted',f)}
   return true
  }
  const e=f.entering;if(!e)return false
  e.t+=dt
  const t=clamp((e.t-.11)/.62,0,1)
  f.x=e.from.x+(e.x-e.from.x)*t;f.z=e.from.z+(e.z-e.from.z)*t;f.y=e.height*(1-t*t)
  if(t>=1){f.entering=null;f.y=0;f.swing=.32;f.recover=.24;f.cd=.16;f.reach=2.28;f.kind=0;s.impact=.16;emit('slam',f);resolve(f)}
  return true
 }
 function woodcutter(dt){
  const w=s.woodcutter,{p}=s
  w.t+=dt
  if(!w.step){w.clip='chop';if(p.z<148.5&&distance(w,p)<10.5){w.step=1;w.t=0;say(['V09-P10-1','V09-P10-2','V09-P10-3'])}return}
  if(w.step===1){w.clip='idle';turnTo(w,bearing(w,p),dt,4);if(w.t>3.9){w.step=2;w.t=0;w.dropped=0;emit('axe',w)}return}
  if(w.step===2){w.dropped+=dt;w.clip='afraid';turnTo(w,bearing(w,p),dt,4);if(w.t>1.3){w.step=3;w.t=0}return}
  if(w.step===3){
   // Backwards into his house, eyes on Zafu.
   w.dropped+=dt
   const g={x:hut.x+.5,z:hut.z},d=distance(w,g);w.clip='back'
   if(d>.06){const a=bearing(w,g),n=min(d,dt*1.35);w.x+=sin(a)*n;w.z+=cos(a)*n;w.walked=(w.walked||0)+n;turnTo(w,bearing(w,p),dt,4)}
   else{w.step=4;w.t=0;emit('bolt',w)}
   return
  }
  w.dropped+=dt;w.closed=min(1,(w.closed||0)+dt*2.4);if(w.closed===1)w.hidden=true
 }
 // One villager still under the curse. He is never killed, and he can be passed on the left.
 function villager(dt,emit){
  const f=s.locals[0],{p}=s
  if(f.freed){f.fall+=dt;if(!f.after&&f.fall>1.5&&s.region!=='market'){f.after=true;say(['V09-P12-1'])}return}
  const d=distance(f,p)
  if(f.kneel){
   if(!f.heard&&d<8.2&&sees(s,p,f)){f.heard=true;f.rise=2.7;hush();say(['V09-P11-1'])}
   if(f.heard){f.rise-=dt;if(f.rise<1)turnTo(f,bearing(f,p),dt,5);if(f.rise<=0){f.kneel=false;f.wait=.45;emit('cursed',f)}}
   if(f.kneel)return
  }
  const a=p.attack
  if(a&&a.id!==f.last&&a.t>=a.contact&&a.t<a.contact+.07&&d<a.reach+.45&&(a.i===2||a.i===4||abs(delta(bearing(p,f)-p.yaw))<(a.i===6?.24:1.5))&&sees(s,p,f)){
   f.last=a.id;f.wind=f.swing=0
   f.hp=max(0,f.hp-Math.round(a.damage*(p.power?1.65:1)));f.freed=f.hp===0;f.stun=f.freed?0:.7
   emit('break',f)
   if(f.freed){f.walk=false;emit('freed',f);return}
  }
  f.stun=max(0,f.stun-dt);f.wait=max(0,f.wait-dt);f.swing=max(0,f.swing-dt);f.walk=false
  if(d>11||p.z<106){f.wind=0;return}
  if(f.stun||f.swing)return
  if(f.wind){
   if(f.wind<.21&&d>.93){const n=min(d-.93,dt*3.1*sin(PI*f.wind/.21));f.x+=sin(f.yaw)*n;f.z+=cos(f.yaw)*n;constrain(f,f.yaw,n)}
   f.wind=max(0,f.wind-dt)
   if(!f.wind){
    f.swing=.39;f.wait=1.15
    if(d<1.68&&cos(bearing(f,p)-f.yaw)>.15&&sees(s,p,f)){
     if(p.guard||p.evade){f.stun=2;emit(p.guard?'parry':'perfect',f)}
     else if(!p.inv&&p.y<.74){p.hp=max(0,p.hp-9);p.stun=.16;p.inv=.64;emit('hurt',p,undefined,{action:'punch'});if(!p.hp)s.result='Fallen'}
    }
   }
  }else{
   f.yaw=bearing(f,p)
   if(d>1.32){f.walk=true;f.x+=sin(f.yaw)*dt*3.68;f.z+=cos(f.yaw)*dt*3.68;constrain(f,f.yaw,dt*3.68)}
   else if(!f.wait)f.wind=.56
  }
 }
 function market(dt,spawnFoe){
  const {p}=s,on=s.region,m=s.market
  if(!m.bell&&on==='market'&&p.z<94){m.bell=.001;hush();emit('bell',p)}
  if(m.bell)m.bell+=dt
  // Everybody stops and looks at him.
  if(m.bell>1.5&&!m.tiles){m.tiles=.001;emit('tiles',{x:5.8,z:89})}
  if(m.tiles)m.tiles+=dt
  const f=s.folder;f.t+=dt
  if(m.bell>.5&&m.bell<6.5){f.clip='idle';turnTo(f,bearing(f,p),dt,2.4)}else{f.clip='fold';turnTo(f,PI,dt,2)}
  // Only the ambush of the chosen way wakes up. The other soldier leaves.
  if(on==='bakery'&&p.x<-15.4&&!s.guard){
   s.route='yard'
   if(!s.soldier)s.soldier=make(spawnFoe,'stalker',things.cart[0],things.cart[1]+2.75,125,'bakery',{post:{a:1.2}})
   s.guard=true
  }
  if(!s.guard&&!s.drop&&(on==='market'&&p.z<83&&p.x>-7.6||on==='street'&&!s.ambushed)){
   s.route='well';s.drop=.001;emit('shadow',p);say(['V09-P14-1'],.35)
  }
  if(s.drop&&!s.ambushed){
   s.drop+=dt
   // His shadow crosses the stones first.
   if(s.drop>1.15&&living(s)<cap&&(on==='market'||on==='street')){
    s.ambushed=true
    const x=clamp(p.x+1.2,-3,5),z=max(60,p.z-4.2),q=closed(x,z,.7)?{x,z}:closed(-1.4,z,.7)?{x:-1.4,z}:{x:1.4,z:max(60,min(80,z))}
    s.soldier=make(spawnFoe,'stalker',q.x,q.z,150,on==='market'?'market':'street',{entering:{t:0,...q,from:{x:7.6,z:q.z-.6},height:4.6},action:'drop'})
    s.soldier.x=7.6;s.soldier.yaw=bearing(q,p);emit('fall',s.soldier)
   }
  }
  // Out of the yard: the door falls shut behind him, and nobody follows.
  if(s.guard&&!s.shut&&p.x>door.x+1.1&&p.z<61){s.shut=true;emit('door',door);if(s.soldier?.hp>0)drop(s.soldier)}
  // The troll sleeps beside the road. Coming close, or a fight next to him, wakes him.
  const t=guests.slots.troll
  if(t?.resting&&on==='market'&&(distance(p,t)<2.9||p.attack&&distance(p,t)<4.4)&&living(s)<cap){const b=guests.bring({breed:'troll',type:'wake',hp:200});if(b)b.region='market'}
 }
 function make(spawnFoe,role,x,z,hp,where,more={}){
  const f=Object.assign(spawnFoe(role,x,z,hp,.1),{constrain,region:where},more)
  s.cast[+(role==='raider')]=f
  return f
 }
 function witness(dt){
  const w=s.witness,{p}=s,d=distance(window_,p)
  w.t+=dt
  if(!w.step&&(s.region==='witness'||s.region==='street'&&p.z<63)&&p.z<63&&d<17){
   w.step=1;w.t=0;emit('shutter',window_)
   // In a hurry he hears the answer first.
   const rest=['V09-P15-2','V09-P15-3','V09-P15-4','V09-P15-5']
   hush();w.told=say(p.run>6?rest:['V09-P15-1',...rest],.3);w.quick=p.run>6
  }
  if(w.step)w.open=w.step<3?min(1,(w.open||0)+dt*1.7):max(0,w.open-dt*3.4)
  if(w.step===1&&!s.told&&w.t>(w.quick?1:5)){s.told=true;emit('told',window_)}
  // He finishes even when Zafu hurries on. The street is quiet enough to hear him at the gate.
  if(w.step===1&&w.t>w.told+.3){w.step=2;w.t=0;emit('knock',window_)}
  if(w.step===2&&w.t>.75){w.step=3;w.t=0;emit('shutter',window_)}
 }
 function gate(dt,spawnFoe){
  const {p}=s,g=s.gate
  if(s.stage>2&&!g.on&&p.z<40.4){
   g.on=.001;say(['V09-P16-1'],s.talk.length?Math.max(...s.talk.map(o=>o.t+spoken[o.id]))+.3:.2)
   const o=guests.bring({breed:'orc',type:'stand',hp:190});if(o)o.region='gate'
  }
  if(!g.on)return
  g.on+=dt
  if(!g.second&&(g.on>3.2||p.z<34)&&living(s)<cap&&p.z>25){
   g.second=true
   const f=guests.bring({role:'raider',type:'run',to:{x:4.6,z:32.4},from:{x:8.6,z:36.6},pace:5.6},q=>make(spawnFoe,'raider',q.x,q.z,150,'gate'))
   if(f)f.hidden=false
  }
  if(p.z<21.6&&!g.out){g.out=true;for(const f of s.foes)if(f.hp>0)drop(f);p.lock=null;say(['V09-P16-2'],.5);emit('passed',p)}
 }
 function advance(dt,spawnFoe){
  const {p}=s,on=s.region=region(p.x,p.z)
  guests.tick(dt)
  if(s.stage<1&&p.z<128.5)reach(1)
  if(s.stage<2&&p.z<98.2)reach(2)
  market(dt,spawnFoe);witness(dt)
  if(s.stage<3&&p.z<44.6)reach(3)
  gate(dt,spawnFoe)
  // Nobody runs after him from one place into the next.
  for(let i=s.foes.length-1;i>=0;i--){
   const f=s.foes[i];f.floor=floor(f.x,f.z)
   if(f.hp>0&&f.region!=='gate'&&p.z<56&&distance(f,p)>9)drop(f)
   if(!f.hp&&f.dead>2.4)s.foes.splice(i,1)
  }
  p.floor=floor(p.x,p.z)
 }
 const run=battle(true,emit,{units:[],forest:true,constrain,advance,entrance,visible:(p,f)=>!f.entering&&!f.arrive&&!p.entering&&!p.arrive&&sees(s,p,f),awake:f=>!f.post})
 s=run
 const {p,tick}=s
 s.stage=max(0,checkpoints.indexOf(checkpoint));s.talk=[];s.leg=0;s.route='';s.region=''
 const at=spawn[s.stage]
 Object.assign(p,at,{yaw:PI,hp:250,maxHp:250})
 const none={hidden:true,hp:0,dead:2,x:99,z:99,yaw:0}
 s.locals=[{hp:42,max:42,r:.45,freed:false,fall:0,...spots.kneel,yaw:PI/2,wait:.4,wind:0,swing:0,stun:0,kneel:true}]
 s.cast=[none,none,s.locals[0]]
 s.woodcutter={...spots.woodcutter,yaw:-PI/2,t:0,step:0,clip:'chop',hidden:s.stage>0,closed:s.stage>0?1:0}
 s.folder={...spots.folder,yaw:PI,t:0,clip:'fold'}
 s.market={bell:s.stage>2?20:0,tiles:s.stage>2?20:0};s.witness={t:0,step:s.stage>2?3:0,open:0};s.gate={on:0}
 s.told=s.stage>2;s.guard=s.stage>2;s.shut=false
 guests=company(s,emit,{constrain,clear:(x,z,r=0)=>closed(x,z,r)&&(z>25.4||p.z<25)})
 guests.rest('troll',spots.troll.x,spots.troll.z,-1.9,'wake');guests.rest('orc',spots.orc.x,spots.orc.z,0,'stand')
 p.floor=floor(p.x,p.z);s.region=region(p.x,p.z)
 s.tick=dt=>{
  const freeze=s.freeze>0;tick(dt)
  if(freeze||s.result)return
  s.impact=max(0,(s.impact||0)-dt)
  if(p.z>120||s.woodcutter.step&&!s.woodcutter.hidden)woodcutter(dt)
  if(p.z>90&&p.z<134)villager(dt,emit)
  for(let i=0;i<s.talk.length;i++)if((s.talk[i].t-=dt)<=0){emit('say',s.talk.splice(i,1)[0]);break}
 }
 return s
}
