import {bearing,delta,distance,move} from './blade-combat.mjs'
// The Executioner. Heavy, slow to turn, quick once the weight moves. No DOM or renderer.
const {min,max,sin,cos,abs,hypot,PI}=Math
const down=(v,dt)=>max(0,v-dt)
const smooth=t=>t*t*(3-2*t)
// wind: the read. hold: seconds before contact when he stops turning. kind 0 can be jumped, kind 1 is a narrow line.
export const strikes={
 sweep:{name:'Iron Sweep',wind:.92,hold:.2,swing:.42,recover:.72,reach:3.75,kind:0,step:1.1,power:24,action:'cleave'},
 guillotine:{name:'Guillotine',wind:1.12,hold:.3,swing:.3,recover:1.75,reach:3.5,kind:1,step:1.7,power:36,action:'crush',stuck:true},
 chain:{name:'Chain Pull',wind:.95,hold:.26,swing:.75,recover:.55,reach:0,kind:1,step:0,power:9,action:'bash'},
 yank:{name:'Chain Pull',wind:.62,hold:.18,swing:.4,recover:.9,reach:3.2,kind:0,step:.5,power:20,action:'sweep'},
 charge:{name:'Prison Charge',wind:.86,hold:.24,swing:1.15,recover:.95,reach:1.9,kind:1,step:0,power:26,action:'crush'},
 one:{name:'Execution Combo',wind:.72,hold:.16,swing:.3,recover:0,reach:3.5,kind:0,step:1.5,power:17,action:'cleave',then:'two'},
 two:{name:'Execution Combo',wind:.46,hold:.14,swing:.3,recover:0,reach:3.5,kind:0,step:1.4,power:17,action:'sweep',then:'three'},
 three:{name:'Execution Combo',wind:.86,hold:.24,swing:.3,recover:1.55,reach:3.4,kind:1,step:1.9,power:30,action:'crush',stuck:true}
}
export const health=1150,intro=5
export function executioner(s,emit,{constrain,clear,pillars,anchor,pull,done}){
 const post=pillars[0]
 let last='',count=0,rest=0,over=0,calls=0
 function enter(spawn){
  const a=Math.atan2(post.x,post.z),d=hypot(post.x,post.z)-post.r-1.5
  const f=spawn('raider',d*sin(a-.25),d*cos(a-.25),health,1)
  Object.assign(f,{boss:true,breed:'executioner',region:'arena',r:.92,constrain,enraged:true,awake:true,act:null,intro:0,yaw:0,speed:0,seq:0,hook:null})
  f.yaw=bearing(f,post);s.boss=f;last='';count=calls=0;rest=over=0
  emit('executioner',f);return f
 }
 function begin(f,id){
  const m=strikes[id];f.act={id,m,t:0,phase:'wind',hit:false}
  f.wind=f.duration=m.wind;f.swing=0;f.recover=0;f.kind=m.kind;f.reach=m.reach;f.power=m.power;f.action=m.action;f.seq++
  last=id
  if(id==='one')f.combo=true
  // The first late combo is where Lyra acts. The weight lands between his first and second blow.
  if(id==='one'&&!s.weight)pull()
  emit('strike',f)
 }
 function land(f,resolve){
  const {m,id}=f.act
  f.act.phase='swing';f.act.t=0;f.wind=0;f.swing=m.swing
  emit('swing',f)
  if(id==='chain'){f.hook={x:f.x+.5*sin(f.yaw),z:f.z+.5*cos(f.yaw),yaw:f.yaw,far:0,back:false,got:false};emit('hook',f);return}
  if(id==='charge')return
  resolve(f)
  if(m.stuck&&!f.stun){s.impact=.17;emit('stuck',f)}
 }
 function tick(dt){
  const f=s.boss;if(!f)return
  // A parry or a break ends whatever he was doing.
  if(f.stun>0&&f.act){f.act=null;f.hook=null;f.combo=false;f.swing=f.wind=0;rest=.35}
  if(!f.hp){f.hook=null;over+=dt;if(over>1.3&&s.stage===2)done()}
 }
 function choose(f,d){
  const late=f.hp<f.max*.6,line=clearLine(f,s.p)
  if(late&&count>=(calls?4:0)&&d<4.6&&(s.weight||hypot(f.x,f.z)<5.4||rest<-7)){count=0;calls++;return 'one'}
  const list=d>6?line?['charge','chain']:[]:d>4.1?line?['chain','guillotine','charge']:['guillotine']:['sweep','guillotine','sweep']
  const options=list.filter(k=>k!==last)
  count++
  const from=options.length?options:list
  return from[Math.floor((f.seq*.618+.3)%1*from.length)]
 }
 function clearLine(a,b){
  const n=Math.ceil(distance(a,b)*3)
  for(let i=1;i<n;i++)if(!clear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,.35))return false
  return true
 }
 function act(f,dt,resolve){
  const {p}=s,d=distance(f,p),face=bearing(f,p)
  f.push=0
  const turn=rate=>{f.yaw+=max(-rate*dt,min(rate*dt,delta(face-f.yaw)))}
  // Five quiet seconds: he works on a pillar with his back half turned.
  if(f.intro<intro){
   const before=f.intro;f.intro+=dt
   if(before<1.5&&f.intro>=1.5){s.impact=.16;emit('pillar',post)}
   if(f.intro>3.3)turn(2.1)
   if(f.hp<f.max&&f.intro>1.5)f.intro=intro
   if(f.intro>=intro){rest=.5;emit('axe',f)}
   return
  }
  const a=f.act
  if(!a){
   rest-=dt
   const range=3.1,late=f.hp<f.max*.6&&!s.weight
   turn(rest>0?1.9:3.1)
   const facing=cos(face-f.yaw)
   if(rest<=0&&facing>.92){
    const id=choose(f,d)
    if(id){begin(f,id);return}
   }
   // He closes in by walking. Late in the fight he drags it back under the great weight.
   if(d>range||rest<-.2){
    let to=face
    if(late&&hypot(f.x,f.z)>4.4&&d<6)to=face+delta(bearing(f,anchor)-face)*.45
    const go=min(4.4,1.7+max(0,d-range)*.8)
    f.speed+=(go-f.speed)*min(1,dt*3)
    if(facing>.3)move(f,to,min(max(0,d-2),dt*f.speed))
   }else{f.speed+=(1.1-f.speed)*min(1,dt*4);move(f,f.yaw+(f.seq%2?1.5:-1.5),dt*f.speed*.8)}
   return
  }
  const m=a.m;a.t+=dt
  if(a.phase==='wind'){
   if(f.wind>m.hold)turn(a.id==='two'||a.id==='three'?3.4:2.7)
   const before=f.wind;f.wind=down(f.wind,dt)
   // The step starts at the back foot and ends as the axe lands.
   if(m.step&&before<.34){const u=1-before/.34,v=1-f.wind/.34;move(f,f.yaw,min(max(0,d-1.75),m.step*(smooth(v)-smooth(u))))}
   if(!f.wind)land(f,resolve)
   return
  }
  if(a.phase==='swing'){
   if(a.id==='charge'){
    const x=f.x,z=f.z,k=min(1,a.t/.18)*(f.swing<.22?f.swing/.22:1);move(f,f.yaw,dt*11.5*k)
    if(a.t<.5)turn(.7)
    if(!a.hit&&distance(f,p)<2.05&&cos(bearing(f,p)-f.yaw)>.3){a.hit=true;if(resolve(f))f.swing=min(f.swing,.2);if(f.stun)return}
    if(k>.9&&hypot(f.x-x,f.z-z)<dt*4){
     // Into stone. The hall pays for the miss, and so does he.
     f.act=null;f.swing=0;f.stun=1.7;f.poise=0;s.impact=.2;emit('crash',f);return
    }
   }
   if(f.hook&&throwing(f,f.hook,dt,resolve))return
   f.swing=down(f.swing,dt)
   if(f.swing||f.hook)return
   if(m.then)return begin(f,m.then)
   a.phase='recover';a.t=0;f.recover=m.recover;f.combo=false
   return
  }
  f.recover=down(f.recover,dt)
  if(!f.recover){f.act=null;rest=m.stuck?.25:.3+.2*(f.seq%3)}
 }
 // The hook flies straight. Stone stops it. What it catches is set down in front of him, never inside a wall.
 function throwing(f,h,dt,resolve){
  const {p}=s
  if(!h.back){
   const step=dt*21;h.far+=step;h.x+=sin(h.yaw)*step;h.z+=cos(h.yaw)*step
   if(!clear(h.x,h.z,.1)){h.back=true;s.impact=.06;emit('clank',{x:h.x,z:h.z,y:1})}
   else if(h.far>11)h.back=true
   else if(hypot(h.x-p.x,h.z-p.z)<.62&&p.y<1.1){
    h.back=true;f.reach=99;const hurt=resolve(f);f.reach=0
    if(f.stun)return true
    if(hurt){h.got=true;p.stun=.5;emit('caught',p)}
   }
  }else{
   const home=bearing(h,f),gap=distance(h,f),step=min(gap,dt*(h.got?15:24))
   h.x+=sin(home)*step;h.z+=cos(home)*step
   if(h.got){
    if(distance(p,f)>2.75){move(p,bearing(p,f),min(distance(p,f)-2.7,dt*15));p.inv=max(p.inv,.2)}
    else h.got=false
   }
   if(gap<1){const caught=distance(p,f)<3.4&&p.stun>0;f.hook=null;f.swing=0;if(caught){begin(f,'yank');return true}}
  }
  return false
 }
 function shaken(d){
  const f=s.boss;f.act=null;f.hook=null;f.combo=false;f.wind=f.swing=f.recover=0;f.poise=0;f.intro=intro
  f.stun=d<6?2.6:1.5;emit('break',f)
 }
 return {enter,tick,act,shaken}
}
