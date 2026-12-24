import {battle,distance,bearing,delta,move} from './blade-combat.mjs'
import {company} from './foes.mjs'
import {arriving,leaving,spawn} from './threshold-route.mjs'
// Chapter 2, The Cursed Hunt. One way through the forest with a fork, a camp, a bridge and a round basin.
// The walk goes from +Z to -Z. Every trail is a curve with a width and a height.
const {sin,cos,min,max,abs,hypot,ceil,round,floor:down,PI}=Math
const clamp=(x,a,b)=>max(a,min(x,b)),ease=t=>t*t*(3-2*t)
const slope=(v,a,b)=>ease(clamp((v-a)/(b-a),0,1))
// x, z, half width, height
const plans={
 pass:[[0,120,2.6],[0,113,2.8],[-5.4,105.6,3],[-7.4,98,3],[-3.2,91,3],[0,85,3.7],[0,81,3.7]],
 high:[[-1,84.6,3],[-7,80,2.6],[-12.6,74.4,2.4,1],[-14.6,66.4,2.6,2.3],[-13.9,59.4,2.4,1.7],[-9.4,52.6,2.6],[-6,50,2.6]],
 root:[[1,84.6,3],[7,79.6,2.6],[11.4,72.6,2.4],[12.2,64.6,2.2],[10.2,57.6,2.5],[6.6,52.4,2.7]],
 bend:[[-2,43,3],[-4.7,37.4,2.7],[-3.8,32.4,2.6],[-.6,29,2.6],[0,26.4,2.1]],
 bridge:[[0,27,2],[0,19,2],[0,11,2]],
 shrine:[[0,11.6,2.2],[-1.6,6.4,3],[-5.8,1.6,4.5],[-7.4,-5,4.7],[-5.8,-11.4,3.2],[-3,-17.4,3],[-1,-21,3]],
 canyon:[[6,-37.6,3],[12.2,-46.4,3],[14.4,-55.4,3.4],[11.2,-65,3.2],[4,-73.6,3],[0,-80.4,2.65],[0,-84.4,2.65]]
}
function curve(id,list){
 const out=[],n=list.length
 for(let i=0;i<n-1;i++){
  const p=[list[max(0,i-1)],list[i],list[i+1],list[min(n-1,i+2)]],steps=max(2,ceil(hypot(p[2][0]-p[1][0],p[2][1]-p[1][1])/.5))
  for(let k=0;k<steps+(i===n-2);k++){
   const t=k/steps,f=j=>{const [a,b,c,d]=p.map(q=>q[j]||0);return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)}
   out.push({id,i:out.length,x:f(0),z:f(1),w:f(2),y:max(0,f(3))})
  }
 }
 return out
}
export const trails=Object.fromEntries(Object.entries(plans).map(([k,v])=>[k,curve(k,v)]))
const points=Object.values(trails).flat(),cells=new Map()
for(const p of points)for(let k=down((p.z-6)/4);k<=down((p.z+6)/4);k++){if(!cells.has(k))cells.set(k,[]);cells.get(k).push(p)}
const around=z=>cells.get(down(z/4))||[]
export const camp={x:1,z:47.6,rx:13,rz:9.6},basin={x:1.5,z:-29.5,r:12},river={z:19,w:4.8,y:-4.2}
// The river comes from the north-east and leaves to the south-west.
export const stream=x=>river.z-.34*max(0,x-5)+.42*max(0,-x-7)
export const tents=[{x:.6,z:54.6,yaw:PI*.5+.12,s:.95},{x:11.2,z:47.4,yaw:.25,s:1},{x:8,z:39.9,yaw:-.62,s:.95}]
const across=(t,k)=>[t.x+k*cos(t.yaw),t.z-k*sin(t.yaw),1.45]
export const places={fire:[-3.9,48.2],cage:[-7,43.4],table:[6.9,45],crates:[2.4,41.4],log:[.5,44.3],altar:[-12.3,.2],golem:[-11.6,-7.6],claws:[-10.9,98.4],tower:[-19.6,69.6],perch:[6.4,7.2],post:[1.86,17.2]}
// Round things in the way: x, z, radius.
export const blocks=[
 ...tents.flatMap(t=>[across(t,-.95),across(t,.95)]),
 [...places.fire,.75],[...places.cage,1.05],[...places.table,.75],[2,41.4,.6],[3,41.2,.6],[-.6,44.5,.5],[.5,44.3,.52],[1.6,44.1,.5],
 [-10.7,3.9,.62],[-11.4,-3,.62],[-3.6,-6.8,.6],[-4.9,6.3,.55],[-9.4,-10.2,.6]
]
const ring=(x,z)=>hypot(x-basin.x,z-basin.z)
const inCamp=(x,z,r)=>hypot((x-camp.x)/(camp.rx-r),(z-camp.z)/(camp.rz-r))<1
const near=(x,z)=>{let best=null,far=Infinity;for(const p of around(z)){const d=hypot(x-p.x,z-p.z)-p.w*.35;if(d<far){far=d;best=p}}return best}
export function region(x,z){
 if(ring(x,z)<basin.r-.4)return 'basin'
 if(inCamp(x,z,0))return 'camp'
 return near(x,z)?.id||(z>60?'pass':'canyon')
}
export function floor(x,z){
 if(z>85||z<52||x>-1.5||inCamp(x,z,.6))return 0
 // Between two samples of the high trail, so a step up is never felt.
 let a=null,b=null,da=Infinity,db=Infinity
 for(const p of trails.high){const d=hypot(x-p.x,z-p.z);if(d<da){b=a;db=da;a=p;da=d}else if(d<db){b=p;db=d}}
 return da+db?(a.y*db+b.y*da)/(da+db):a.y
}
// Free ground without the furniture. Negative numbers are inside.
export function margin(x,z){
 let far=min(ring(x,z)-basin.r,(hypot((x-camp.x)/camp.rx,(z-camp.z)/camp.rz)-1)*camp.rz)
 for(const p of points)if(abs(p.z-z)<24){const d=hypot(x-p.x,z-p.z)-p.w;if(d<far)far=d}
 return far
}
const walk=(x,z,r)=>{
 if(ring(x,z)<basin.r-r||inCamp(x,z,r))return true
 for(const p of around(z)){const w=p.w-r;if(w>0&&(x-p.x)**2+(z-p.z)**2<w*w)return true}
 return arriving(0,x,z,r)||leaving(1,x,z,r)
}
export function clear(x,z,r=0,s=null){
 // While the wolf fights, black smoke closes both ways out of the basin.
 if(s?.sealed&&ring(x,z)>basin.r-r)return false
 for(const [a,b,h] of blocks)if((a-x)**2+(b-z)**2<(h+r)**2)return false
 return walk(x,z,r)
}
// The camera may pass over low things.
const low=new Set(blocks.slice(6,14))
export function open(x,z,r=0){
 for(const b of blocks)if(!low.has(b)&&(b[0]-x)**2+(b[1]-z)**2<(b[2]+r)**2)return false
 return walk(x,z,r)
}
export function sees(s,p,f){
 if(!f||f.hidden||f.arrive||f.entering||f.far||distance(p,f)>22)return false
 const n=ceil(distance(p,f)*2.5)
 for(let i=1;i<n;i++)if(!clear(p.x+(f.x-p.x)*i/n,p.z+(f.z-p.z)*i/n,.04,s))return false
 return true
}
// A point further along a trail.
function ahead(id,p,d=7){
 const list=trails[id];let best=0,far=Infinity
 for(const q of list){const g=hypot(q.x-p.x,q.z-p.z);if(g<far){far=g;best=q.i}}
 return list[min(list.length-1,best+round(d*2))]
}
// The camp is full of furniture, so its way out is a field of steps over a small grid.
const cell=.4,cols=70,x0=camp.x-camp.rx-1,z0=36.6;let steps=null
function through(p){
 const rows=52,at=(i,j)=>[x0+i*cell,z0+j*cell]
 if(!steps){
  steps=new Float32Array(cols*rows).fill(Infinity)
  const first=round((-4.6-x0)/cell)+cols,line=[first];steps[first]=0
  for(let n=0;n<line.length;n++){const c=line[n],i=c%cols,j=down(c/cols)
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b,k=J*cols+I;if(I<0||J<0||I>=cols||J>=rows||steps[k]<Infinity||!clear(...at(I,J),.46))continue;steps[k]=steps[c]+1;line.push(k)}}
 }
 const free=q=>{const n=ceil(distance(p,q)/.2);for(let k=1;k<=n;k++)if(!clear(p.x+(q.x-p.x)*k/n,p.z+(q.z-p.z)*k/n,.37))return false;return true}
 let i=round((p.x-x0)/cell),j=round((p.z-z0)/cell),best=null
 for(let n=0;n<14;n++){
  let low=Infinity,I=i,J=j;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const v=steps[(j+b)*cols+i+a];if(v<low){low=v;I=i+a;J=j+b}}
  if(low===Infinity||I===i&&J===j)break
  i=I;j=J;const [x,z]=at(i,j),q={x,z};if(!best||distance(p,best)<.8||free(q))best=q
 }
 return best||{x:-4.6,z:36.6}
}
export function aim(s){
 const {p}=s,on=region(p.x,p.z)
 if(s.phase==='duel'){const w=s.foes.find(f=>f.role==='wolf'&&f.hp);if(w)return w}
 if(s.phase==='contact')return s.wolf||p
 if(on==='pass')return p.z>87?ahead('pass',p):s.route?ahead(s.route,p):{x:0,z:80}
 if(on==='camp')return through(p)
 if(on==='basin')return s.stage<3?{x:basin.x,z:basin.z}:ahead('canyon',p,6)
 if(on==='bridge')return p.z<14?ahead('shrine',p):{x:0,z:11}
 if(on==='canyon'&&p.z<-79)return {x:0,z:-96}
 const list=trails[on],last=list.at(-1)
 if(hypot(last.x-p.x,last.z-p.z)<4)return {high:{x:-3,z:47.6},root:{x:3.6,z:49},bend:{x:0,z:22},shrine:basin,canyon:{x:0,z:-96}}[on]
 return ahead(on,p)
}
const wolfHealth=1250
export const checkpoints=['','Split Cedar','Moon Basin','Shrine Echo']
export const goals={trail:'Follow Lyra’s trail through the forest.',river:'Cross the river.',curse:'Break the curse.',canyon:'Reach Misty Canyon.'}
// Guards that only answer to people inside their own part of the forest.
const posts={
 high:{role:'stalker',slot:0,x:-13.9,z:60.6,yaw:.2,hp:120},
 root:{role:'stalker',slot:0,x:11.6,z:60.6,yaw:-.1,hp:120},
 canyon:{role:'raider',slot:1,x:13.4,z:-59,yaw:.1,hp:170}
}
// Where the gray shape crosses the ridge, once, on whichever trail was taken.
export const ridge={high:[[-22.2,64.5],[-20.2,54.6]],root:[[18.8,63],[17.2,53.6]]}
export const ridgeTop=2.9
const flee=[[0,12.4],[-1.8,6],[-6.6,1],[-6.6,-3.6]],into=[[-6.6,-3.6],[-6,-11],[-2.6,-18],[1.4,-28.4]]
export function journey(emit,checkpoint='',hp){
 const known=new Set()
 let s,guests,make
 function constrain(a,angle,d){
  const r=a.r||.36,ox=a.x-d*sin(angle),oz=a.z-d*cos(angle)
  const free=(x,z)=>clear(x,z,r,s)&&(!a.region||a.region==='basin'||a.region===region(x,z)||a.region==='camp'&&z>31&&z<60)
  if(free(a.x,a.z))return
  for(const off of [.2,-.2,.45,-.45,.75,-.75,1.05,-1.05,1.35,-1.35]){
   const l=d*cos(off),x=ox+l*sin(angle+off),z=oz+l*cos(angle+off)
   if(free(x,z)){a.x=x;a.z=z;return}
  }
  if(!free(ox,oz))for(let far=.05;far<1.6;far+=.08)for(let k=0;k<16;k++){
   const x=ox+far*sin(k*PI/8),z=oz+far*cos(k*PI/8)
   if(free(x,z)){a.x=x;a.z=z;return}
  }
  a.x=ox;a.z=oz
 }
 const blank=()=>({hidden:true,hp:0,dead:2,x:99,z:199,yaw:0})
 const goal=id=>{if(s.goal!==id){s.goal=id;emit('goal',s.p,id)}}
 function drop(f){f.hp=0;f.dead=9;f.hidden=true;if(s.p.lock===f)s.p.lock=null}
 function unit(role,slot,x,z,hp,cd=.4){
  const f=make(role,x,z,hp,cd);s.cast[slot]=f
  return Object.assign(f,{constrain,slot})
 }
 const alive=()=>s.foes.filter(f=>f.hp>0&&!f.far).length
 const save=n=>{s.stage=n;emit('save',s.p,checkpoints[n])}
 // ---- Mountain Pass and Split Cedar
 function patrol(id){
  if(known.has(id))return
  known.add(id)
  const e=posts[id],f=unit(e.role,e.slot,e.x,e.z,e.hp)
  Object.assign(f,{yaw:e.yaw,region:id,home:{x:e.x,z:e.z,yaw:e.yaw},awake:false})
 }
 function forest(on,dt){
  const {p}=s
  if(!s.marks&&p.z<101.6){s.marks=1e-4;emit('claws',p)}
  if(s.marks)s.marks+=dt
  if(s.stage<1&&p.z<87.6){heal(40);save(1)}
  if(on==='high'||on==='root'){
   s.route=on
   if(!known.has('camp'))patrol(on)
   // Two seconds of gray fur on the ridge. It cannot be reached or marked.
   if(!s.glimpse&&p.z<(on==='high'?75.4:74)){s.glimpse=on;s.cross={x:0,z:0,yaw:0,floor:ridgeTop,hp:1,flash:0,stun:0,recover:0,wind:0,swing:0,t:0};emit('glimpse',p)}
  }
  const c=s.cross
  if(c){
   c.t+=dt;const [a,b]=ridge[s.glimpse],u=c.t/2.2
   // He stops for a breath and looks down.
   const k=u<.45?u/.45*.42:u<.62?.42:.42+(u-.62)/.38*.58
   c.x=a[0]+(b[0]-a[0])*k;c.z=a[1]+(b[1]-a[1])*k
   c.yaw=u>.45&&u<.62?bearing(c,p):Math.atan2(b[0]-a[0],b[1]-a[1])
   if(u>=1)s.cross=null
  }
 }
 // ---- Eclipse Camp
 function ambush(on,dt){
  const {p}=s,inside=on==='camp'
  if(inside&&!known.has('camp')){known.add('camp');emit('camp',p)}
  if(!known.has('camp'))return
  if(!s.found&&inside&&(hypot(p.x-places.table[0],p.z-places.table[1])<3.4||p.z<47.4)){s.found=true;emit('medicine',{x:places.table[0],z:places.table[1]})}
  if(on==='bend'&&p.z<39.4)goal('river')
  if(p.z<33){
   // The chase ends at the bend. Nothing that was fired follows him to the bridge.
   if(!s.left){s.left=true;s.bolts.length=0;emit('quiet',p)}
   for(const f of s.foes)if(f.region==='camp'&&f.hp>0&&distance(f,p)>5&&p.z<30)drop(f)
   return
  }
  if(!inside){s.wait=max(s.wait,.8);return}
  s.wait=max(0,s.wait-dt)
  if(s.wait||s.left)return
  const next=s.beat
  if(next===0){s.shade=1e-4;s.beat=1;s.wait=1.25;emit('shade',p);return}
  if(alive()>=2)return
  if(next===1){
   // Down from the branches, behind him, one attacker only. Nobody appears next to a man who already left.
   const q=ground(p.yaw+PI,2.7);if(!q)return
   const f=unit('stalker',2,q.x,q.z,125,.3);f.region='camp';f.awake=true
   f.entering={x:q.x,z:q.z,height:4.4,t:0,side:q.x>p.x?1:-1};f.action='drop';emit('fall',f)
   s.beat=2;s.wait=2.1;return
  }
  if(next===2){
   const f=guests.bring({breed:'archer',type:'step',from:{x:4.6,z:39.2},to:{x:3.4,z:39.9},pace:2.4,hp:115})
   if(f){f.region='camp';f.awake=true;s.beat=3;s.wait=3.2;emit('archer',f)}
   return
  }
  if(next===3&&!s.foes.some(f=>f.hp>0&&f.slot===2)){
   const f=guests.bring({role:'raider',type:'run',from:{x:9.6,z:43.6},to:{x:6,z:43.6},pace:3.4},q=>unit('raider',1,q.x,q.z,175))
   if(f){f.region='camp';f.awake=true;s.beat=4}
  }
 }
 function ground(turn,d){
  const {p}=s
  for(let far=d;far>1.7;far-=.4)for(const off of [0,.4,-.4,.8,-.8,1.3,-1.3]){
   const q={x:p.x+far*sin(turn+off),z:p.z+far*cos(turn+off)}
   if(region(q.x,q.z)==='camp'&&clear(q.x,q.z,.8,s))return q
  }
  return null
 }
 // ---- Hunter's Crossing. One clock for the marksman, the wolf and the arrow. The player keeps control.
 const land=[0,12.7]
 function crossing(on,dt){
  const {p}=s
  if(!s.rescue&&(on==='bridge'||on==='bend')&&p.z<25.6){
   for(const f of s.foes)if(f.region==='camp')drop(f)
   s.bolts.length=0
   const [x,z]=places.perch
   s.rescue={t:0,look:0};s.marksman={breed:'archer',role:'archer',far:true,x,z,floor:3.1,yaw:bearing({x,z},p),y:0,r:.5,hp:1,dead:0,flash:0,stun:0,wind:0,swing:0,recover:0,seq:0,duration:.8,move:{take:'aim',wind:.8}}
   guests.slots.archer=s.marksman;s.foes.push(s.marksman)
   emit('sight',s.marksman)
  }
  const r=s.rescue;if(!r||r.done)return
  const was=r.t,m=s.marksman;r.t+=dt
  const at=t=>was<t&&r.t>=t
  if(r.t<1){m.yaw=bearing(m,p);m.wind=max(.01,.8-r.t*.8)}
  if(at(.72)){s.wolf={x:m.x+4.2,z:m.z-3.4,floor:3.1,yaw:0,r:.9,hp:1,flash:0,stun:0,recover:0,wind:0,swing:0,span:.3,action:'pounce',curse:1};emit('howl',s.wolf)}
  const w=s.wolf
  if(r.t>.72&&r.t<=1.02&&w){
   // Through the marksman, from the trees behind the ledge.
   const u=(r.t-.72)/.3;w.x=m.x+4.2*(1-u);w.z=m.z-3.4*(1-u);w.yaw=bearing(w,{x:land[0],z:land[1]});w.floor=3.1+.8*sin(PI*u*.5);w.swing=.3*(1-u)+.001
  }
  if(at(1)){m.wind=0;m.swing=.32;s.arrow={t:0,from:{x:m.x-.5,y:4.5,z:m.z+.5},to:{x:places.post[0],y:.95,z:places.post[1]}};s.bow={t:0,x:m.x-.6,y:4.3,z:m.z+.6};m.stun=.9;m.yaw+=.9;emit('intercept',m)}
  if(r.t>1.02&&r.t<=1.5){
   const u=(r.t-1.02)/.48;w.x=m.x+(land[0]-m.x)*u;w.z=m.z+(land[1]-m.z)*u;w.floor=3.9*(1-u*u)+.9*u*(1-u);w.yaw=bearing({x:m.x,z:m.z},{x:land[0],z:land[1]});w.swing=.3*(1-u)
  }
  if(at(1.5)){w.floor=0;w.swing=0;w.action='';w.x=land[0];w.z=land[1];s.impact=.12;emit('landed',w)}
  if(r.t>1.5&&r.t<9){
   // He stands in the way, side on, and only looks.
   w.yaw+=clamp(delta(bearing(w,p)-w.yaw),-dt*5,dt*5)
   r.look+=dt
   if(!r.said&&r.look>.75){r.said=true;emit('saved',p)}
   // A blow at him finds only air. He steps back and leaves.
   if(p.attack&&distance(p,w)<3.4)r.look=9
   if(r.look>2.9||distance(p,w)<2.5){r.t=9;r.run=0;if(!r.said){r.said=true;emit('saved',p)}}
  }
  if(m){m.stun=max(0,m.stun-dt);m.swing=max(0,m.swing-dt);if(r.t>1.9&&r.t-dt<9){m.x+=dt*4.4;m.z-=dt*3.4;m.yaw=2.2}if(r.t>3||r.t>=9){drop(m);s.foes.splice(s.foes.indexOf(m),1);s.marksman=null;delete guests.slots.archer}}
  if(r.t>=9&&run(w,flee,8.6,dt)){r.done=true;s.haunt={t:0}}
 }
 // Along a list of points. True at the end.
 function run(w,list,pace,dt){
  w.leg??=0
  const [x,z]=list[w.leg],g={x,z},d=hypot(x-w.x,z-w.z),step=min(d,pace*dt)
  w.yaw+=clamp(delta(bearing(w,g)-w.yaw),-dt*9,dt*9)
  if(d>1e-4){w.x+=(x-w.x)/d*step;w.z+=(z-w.z)/d*step}
  if(d-step<.05&&++w.leg>=list.length){w.leg=undefined;return true}
  return false
 }
 // ---- Forgotten Shrine. He waits among the statues, smoking, then goes ahead into the basin.
 function shrine(on,dt){
  const h=s.haunt,{p}=s;if(!h||h.gone)return
  const w=s.wolf;h.t+=dt
  if(!h.leave){
   w.yaw+=clamp(delta(bearing(w,p)-w.yaw),-dt*5,dt*5);w.curse=1.6
   if(!h.said&&(p.z<7||on==='shrine')&&distance(w,p)<11){h.said=true;h.t=0;emit('curse',p);goal('curse')}
   if(h.said&&(h.t>1.5||distance(w,p)<4.2))h.leave=true
  }else if(run(w,into,7.4,dt)){h.gone=true;w.yaw=0}
  if(on==='basin'&&h.leave&&!h.gone&&distance(w,p)<7){h.gone=true}
 }
 function golem(on){
  const {p}=s,g=guests.slots.golem
  if(g?.resting&&on==='shrine'&&distance(g,p)<4.3&&alive()<1){const f=guests.bring({breed:'golem',type:'wake',hp:240});if(f){f.region='shrine';f.awake=true}}
  if(on==='basin')for(const f of s.foes)if(f.region==='shrine'&&f.hp>0)drop(f)
 }
 // ---- Moon Basin
 function duel(on,phase){
  const {p}=s
  if(s.stage<2&&on==='basin'&&ring(p.x,p.z)<basin.r-1){heal(60);save(2);s.pending=true}
  if(s.pending&&on==='basin'&&ring(p.x,p.z)<basin.r-1.2){
   s.pending=false;s.sealed=true;goal('curse')
   for(const f of [...s.foes])drop(f)
   s.foes.length=0
   const w=s.wolf||{x:basin.x,z:basin.z+1},f=make('wolf',w.x,w.z,wolfHealth,1.05)
   Object.assign(f,{constrain,region:'basin',curse:1,stance:0});s.wolf=null;s.haunt=null
   phase('duel');p.inv=.4
  }
 }
 // His fight has three moods. A new one starts only after the move he is in.
 const moods=[
  {plan:['pounce','rake','charge','rake'],haste:1,tired:.72},
  {plan:['rake','charge','rake','rake','charge'],haste:.84,tired:.62},
  {plan:['pounce','charge'],haste:1.02,tired:1.5}
 ]
 function stance(f){
  const k=f.hp/f.max,want=k<.35?2:k<.7?1:0
  if(want>f.stance&&!f.wind&&!f.swing&&!f.second){f.stance=want;f.pattern=0;emit('stance',f,want)}
  return moods[f.stance]
 }
 function recognize(f){
  // The last blow never kills. It ends the curse, once.
  if(s.contact||s.bond)return
  s.foes.length=0;s.phase='contact';s.sealed=false
  const {p}=s;p.lock=null;p.held=false;p.buffer=p.chain=0;p.inv=1
  s.wolf={x:f.x,z:f.z,yaw:f.yaw,r:.9,hp:1,flash:0,stun:0,recover:0,wind:0,swing:0,down:0,curse:1};s.contact={t:0,touch:0,away:0}
  emit('freed',s.wolf)
 }
 function heal(n){s.p.hp=min(s.p.maxHp,s.p.hp+n)}
 function unlock(){
  if(s.bond)return
  s.bond=true;s.p.unbound=false;s.p.wolfCD=0;heal(40);emit('unlock',s.p)
 }
 function contact(dt){
  const c=s.contact,w=s.wolf,{p}=s;if(!c||!w)return
  c.t+=dt
  const d=distance(w,p),turn=(a,b,k)=>{a.yaw+=clamp(delta(bearing(a,b)-a.yaw),-dt*k,dt*k)}
  w.curse=max(0,1-c.t/1.9)
  if(c.part){
   // Goodbye. Up into the mist, with one look back.
   c.part+=dt
   if(c.part>.5&&!c.asked){c.asked=true;emit('asked',p)}
   w.down=max(0,w.down-dt)
   if(c.part<1)turn(w,p,4)
   else if(c.part<3.1||w.leg!==undefined){const stop=c.part>1.9&&c.part<2.7;if(stop)turn(w,p,6);else run(w,[[5.4,-39.2],[9.6,-43.4]],5.2,dt)}
   w.fade=clamp((c.part-2.6)/1,0,1)
   if(c.part>=3.7){s.wolf=null;s.contact=null;s.phase='play';s.stage=3;emit('save',p,checkpoints[3]);goal('canyon')}
   return
  }
  w.down=c.t<1.2?ease(clamp(c.t/.5,0,1)):max(0,w.down-dt*1.3)
  if(c.touch>0){
   w.down+=((c.touch<.9?.55:.28)-w.down)*(1-Math.exp(-dt*4))
   if(!p.run&&!p.attack&&!p.evade)turn(p,w,6)
   turn(w,p,5)
   if(d>2.6)c.away+=dt;else c.touch+=dt
   if(c.touch>1.15&&!c.said){c.said=true;emit('known',p)}
   if(c.touch>2.1)unlock()
   if(c.touch>3.7||c.away>.7)end()
   return
  }
  if(c.t<1.5)return
  turn(w,p,5)
  const gap=max(0,d-1.42)
  if(d<7&&gap>0){const a=bearing(w,p),l=min(gap,dt*2.9);w.x+=l*sin(a);w.z+=l*cos(a)}
  if(gap<.06&&!p.run)c.touch=1e-3
  // He will not hold anyone back. A look and a light in the palm are enough.
  if(c.t>7||d>6.4&&c.t>2.2)end()
  function end(){if(!c.said){c.said=true;emit('known',p)}unlock();c.part=1e-3;c.touch=0}
 }
 // ---- The last guard and the wolf's gift
 function canyon(on){
  const {p}=s
  if(s.stage<3)return
  if(on==='canyon'||p.z<-37)patrol('canyon')
  if(!s.taught){const f=s.foes.find(f=>f.region==='canyon'&&f.hp>0);s.teach=!!f&&distance(f,p)<11&&sees(s,p,f);if(s.fang)s.taught=true}else s.teach=false
 }
 function dash(){
  const {p}=s
  if(s.phase!=='play')return
  const f=p.lock?.hp?p.lock:s.foes.filter(f=>f.hp>0&&sees(s,p,f)).sort((a,b)=>distance(p,a)-distance(p,b))[0]
  if(!f||distance(p,f)>13||!sees(s,p,f)){emit('nofang',p);return}
  p.wolfCD=2.6;p.inv=.34;p.yaw=bearing(p,f)
  p.evade=min(.19,max(0,distance(p,f)-f.r-.75)/24);p.dir=p.yaw;p.wolfStep=true
  s.fang={f,t:.2,sync:!!(p.counter||f.stun||f.recover>.45)};emit('rush',p)
 }
 function bite(dt){
  const g=s.fang;if(!g||(g.t-=dt)>0)return
  s.fang=null
  const {f}=g;if(!f.hp||distance(s.p,f)>f.r+3)return
  f.hp=max(1,f.hp-(g.sync?36:16));f.flash=.12;f.poise=0
  f.wind=f.swing=f.recover=0;f.stun=g.sync?1.1:.6
  emit(g.sync?'sync':'assist',f)
 }
 function advance(dt,spawnFoe,phase){
  make=spawnFoe
  const {p,foes}=s,on=s.on=region(p.x,p.z)
  guests.tick(dt)
  forest(on,dt);ambush(on,dt);crossing(on,dt);shrine(on,dt);golem(on);duel(on,phase);contact(dt);canyon(on);bite(dt)
  if(s.shade){s.shade+=dt;if(s.shade>1.6)s.shade=0}
  if(s.arrow)s.arrow.t+=dt
  if(s.bow&&(s.bow.t+=dt)>2)s.bow=null
  for(let i=foes.length-1;i>=0;i--){
   const f=foes[i]
   if(!f.far)f.floor=floor(f.x,f.z)
   if(f.home){
    // Nobody follows past the part of the forest they guard.
    const was=f.awake,at=on===f.region||f.region!=='canyon'&&on==='pass'&&p.z<87
    f.awake=at&&(was?distance(f,p)<17:distance(f,p)<9.5&&sees(s,p,f))
    if(!f.awake&&f.hp>0){f.wind=f.swing=0;if(p.lock===f)p.lock=null}
   }
   if(f.home&&f.hp>0&&f.region!=='canyon'&&(p.z<44||s.beat>1&&distance(f,p)>12))drop(f)
   if(!f.hp&&f.dead>2.4)foes.splice(i,1)
  }
  p.floor=floor(p.x,p.z)
 }
 function entrance(f,dt,resolve){
  if(f.far)return true
  const e=f.entering
  if(e){
   e.t+=dt
   const t=clamp((e.t-.11)/.62,0,1)
   f.y=e.height*(1-t*t);f.x=e.x+e.side*2*(1-t);f.z=e.z+1.1*(1-t);f.yaw=bearing(f,s.p)
   if(!clear(f.x,f.z,f.r,s)){f.x=e.x;f.z=e.z}
   if(t>=1){f.entering=null;f.swing=.32;f.recover=.24;f.cd=.16;f.reach=2.4;f.kind=0;f.y=0;s.impact=.16;emit('slam',f);resolve(f)}
   return true
  }
  if(f.home&&!f.awake&&!f.arrive){
   const h=f.home,gap=distance(f,h)
   if(gap>.3)move(f,bearing(f,h),min(gap,dt*2.2))
   f.yaw+=clamp(delta((gap>.3?bearing(f,h):h.yaw)-f.yaw),-dt*3,dt*3)
   return true
  }
  return guests.act(f,dt,resolve)
 }
 s=battle('hunt',emit,{units:[],forest:true,cursed:true,constrain,advance,entrance,dash,recognize,stance,visible:(p,f)=>sees(s,p,f),awake:()=>true})
 const {p}=s,stage=s.stage=max(0,checkpoints.indexOf(checkpoint)),bond=stage===3
 guests=company(s,emit,{constrain,clear:(x,z,r)=>clear(x,z,r,s)})
 s.phase='play';s.cast=[blank(),blank(),blank()]
 // No companion here: the wolf only appears when the story brings him.
 s.leading=true;s.bond=bond;p.unbound=!bond
 Object.assign(s,{on:'pass',goal:['trail','trail','curse','canyon'][stage],route:'',marks:stage?9:0,glimpse:'',cross:null,beat:0,wait:0,shade:0,found:false,left:stage>1,
  rescue:stage>1?{done:true}:null,marksman:null,arrow:null,bow:null,haunt:null,wolf:null,pending:stage===2,sealed:false,contact:null,taught:false,teach:false,fang:null,impact:0,locals:[]})
 if(stage<3)guests.rest('golem',...places.golem,1.2,'wake')
 if(stage===2)s.wolf={x:basin.x,z:basin.z+1,yaw:0,r:.9,hp:1,flash:0,stun:0,recover:0,wind:0,swing:0,curse:1}
 const start=spawn(0)
 Object.assign(p,[{x:start.x,z:start.z,yaw:PI},{x:0,z:86.2,yaw:PI},{x:-2.6,z:-18.6,yaw:2.8},{x:4.6,z:-36,yaw:2.5}][stage],{maxHp:250,hp:clamp(Number.isFinite(hp)&&hp>0&&!checkpoint?hp:250,1,250)})
 p.floor=0;s.on=region(p.x,p.z)
 return s
}
