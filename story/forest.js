import en from './en.json'
import * as T from 'three'
import {makeWolf,loadWolf} from './wolf.js'
const V=T.Vector3,clamp=T.MathUtils.clamp
export const altar=new V(-50,5,6)
export async function makeForest(scene,world,fx,audio,message){
 const model=await loadWolf()
 const wolf=makeWolf(scene,model),spirit=makeWolf(scene,model,true)
 const wp=wolf.root.position
 const shadow=world.shadow(-48,11,2.5,.62)
 const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide})
 function mesh(geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);scene.add(m);m.position.set(x,y,z);return m
 }
 const cylinder=new T.CylinderGeometry(1,1,1,10)
 const stone=new T.MeshLambertMaterial({color:0xa5a68c,flatShading:true})
 for(let i=0;i<3;i++)mesh(cylinder,stone,-50,5.11+i*.23,6).scale.set(1.1-i*.24,.23,1.1-i*.24)
 const jade=new T.MeshLambertMaterial({color:0x226562})
 const brass=new T.MeshLambertMaterial({color:0xe2a34b})
 mesh(cylinder,jade,-50,5.71,6).scale.set(.59,.32,.59)
 mesh(cylinder,brass,-50,5.88,6).scale.set(.64,.055,.64)
 const petal=new T.OctahedronGeometry()
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4
  const lily=mesh(petal,stone,-50+.44*Math.sin(a),5.98,6+.44*Math.cos(a))
  lily.scale.set(.24,.32,.13);lily.rotation.set(.71,a,0,'YXZ')
 }
 const seed=mesh(new T.OctahedronGeometry(.34),basic(0x8b709e),-50,6.22,6)
 const halo=mesh(new T.TorusGeometry(.69,.035,6,36),basic(0xffdc8e),-50,6.24,6)
 const ring=mesh(new T.RingGeometry(.971,1,80),basic(0x99ffbd,.7),-50,5.08,6)
 const light=new T.PointLight(0xbaffaa,0,7);scene.add(light);light.position.set(-50,6.6,6)
 const trail=new T.Group();scene.add(trail)
 const foot=new T.CircleGeometry(1,8),gold=basic(0xffe484)
 for(let i=0;i<16;i++){
  for(let j=-1;j<3;j++){
   const pad=new T.Mesh(foot,gold)
   pad.rotation.x=-Math.PI/2
   pad.scale.setScalar(j<0?.135:.058)
   pad.position.set(-50+Math.sin(i*.5)*.75+(i%2?-.18:.18)+(j<0?0:(j-1)*.14),5.04,4-i*.77-(j<0?0:.19))
   trail.add(pad)
  }
 }
 const tell=mesh(new T.PlaneGeometry(1,1),basic(0xff4365,.57),0,0,0)
 tell.rotation.x=-Math.PI/2
 const chains=fx.targets.map(()=>{
  const line=mesh(cylinder,basic(0xa649ff,.72),0,0,0)
  const spark=mesh(new T.IcosahedronGeometry(.096,1),basic(0xffbdff),0,0,0)
  return {line,spark}
 })
 function extinguish(){for(const {line,spark} of chains)line.visible=spark.visible=false}
 wolf.root.traverse(m=>{if(m.isMesh)m.castShadow=false})
 const from=new V(),to=new V(),up=new V(0,1,0)
 const state={chains,shadow,get warning(){return phase==='wind'&&state.active},get sniff(){return state.free&&!state.restored&&friendTime<1.6},get greeting(){return state.restored&&age<2.5},wolf,spirit,wp,reset,step,begin,hit,shot,restore,limit,canSee,progress:0}
 let phase,elapsed,struck,shots,age,friendTime
 function reset(done=false,restored=false){
  Object.assign(state,{active:false,free:done,restored,hp:100,progress:0,cooldown:0,shape:false,shift:0})
  age=restored?3:0;friendTime=done?20:0
  wp.set(done?-51.5:-47,5,done?6:10)
  wolf.root.rotation.y=Math.PI/2
  wolf.pose(0,0,0,0,0,done?0:1)
  spirit.root.visible=tell.visible=false;extinguish()
  seed.material.color.setHex(restored?0xaaff84:0x8b709e)
  ring.visible=false;trail.visible=restored
  world.restore(restored?26:-1)
  phase='approach';elapsed=shots=0
  for(const t of fx.targets){
   t.hp=done?0:60;t.core.visible=!done;t.el.hidden=true
   t.el.firstChild.style.width='100%'
   t.ring.material.color.setHex(done?0x7bff96:0xd9aaff)
  }
 }
 function begin(){
  if(wp.x>-34)wp.set(-39,5,16)
  state.active=true
  message(en.warning,4)
 }
 function limit(p,unlocked,oldX){
  if(oldX>=-13.5&&p.x<-13.5&&(p.z<12.6||p.z>19.4))p.x=-13.5
  if(oldX<=-34&&p.x>-34&&(p.z<12.6||p.z>19.4||state.active||state.free))p.x=-34
  if(!unlocked||p.x>=-13.5){
   p.x=clamp(p.x,-13.5,13.5);p.z=clamp(p.z,-10.95,57.5)
  }else if(p.x>-34){
   p.z=clamp(p.z,12.6,19.4)
  }else{
   p.x=Math.max(-64,p.x);p.z=clamp(p.z,-8,20)
  }
 }
 function canSee(a,b){
  const seg=new T.Line3(a,b)
  return !world.blockers.some(o=>{
   const pt=seg.closestPointToPoint(new V(o.x,6.3,o.z),true,new V())
   return pt.y<5+o.h&&Math.hypot(pt.x-o.x,pt.z-o.z)<o.r-.32
  })
 }
 function hit(t){
  if(t.hp){audio.play('hit');return}
  audio.play('break')
  if(fx.targets.some(q=>q.hp))return
  state.free=true;state.active=false
  wolf.root.rotation.y=Math.atan2(altar.x-wp.x,altar.z-wp.z)
  const flower=wp.clone().add(new V(Math.sin(wolf.root.rotation.y),0,Math.cos(wolf.root.rotation.y)).multiplyScalar(.74))
  fx.flower(flower)
  tell.visible=false;extinguish()
  audio.stop()
  audio.breath()
  message(en.freed,3)
 }
 function shot(seg,m){
  if(!state.active)return false
  const center=wp.clone().setY(wolf.body.position.y+5)
  if(seg.closestPointToPoint(center,true,new V()).distanceTo(center)>.78)return false
  if(++shots>=2)message(en.knots,2)
  if(m.damage===45){phase='recover';elapsed=0;tell.visible=false}
  fx.scatter(center,0xfff4ad,9)
  return true
 }
 function restore(){
  if(state.restored||!state.free)return false
  state.restored=true;state.progress=0;age=0
  seed.material.color.setHex(0xaaff84)
  audio.seed();fx.scatter(altar.clone().setY(6),0x94ffba,110,4)
  return true
 }
 function toward(dest,pace,dt){
  const d=dest.clone().sub(wp).setY(0)
  if(d.length()<.04)return
  // Slide around the nearest root instead of chasing through its centre.
  for(const o of world.blockers){
   const axis=new V(o.x-wp.x,0,o.z-wp.z),r=axis.length()
   if(r>o.r+.72||r<.001)continue
   axis.normalize()
   const along=d.dot(axis)
   if(along<=0)continue
   const side=Math.sign(d.x*axis.z-d.z*axis.x)||1
   d.addScaledVector(axis,-along).add(new V(axis.z*side,0,-axis.x*side))
  }
  wolf.root.rotation.y=Math.atan2(d.x,d.z)
  wp.addScaledVector(d.normalize(),Math.min(wp.distanceTo(dest),pace*dt))
  wp.x=clamp(wp.x,-64,-34);wp.z=clamp(wp.z,-8,20)
 }
 function fight(dt,t,p,immune){
  const left=fx.targets.filter(q=>q.hp)
  const pulse=.5+.5*Math.cos(t*(2.4+left.length*1.65))
  const spine=wp.clone().setY(6.13)
  fx.targets.forEach((knot,i)=>{
   const {line,spark}=chains[i]
   line.visible=spark.visible=knot.hp>0
   if(!knot.hp)return
   const a=fx.spot(knot),delta=a.clone().sub(spine)
   line.position.lerpVectors(a,spine,.5)
   line.scale.set(.016,delta.length(),.016)
   line.quaternion.setFromUnitVectors(up,delta.normalize())
   spark.position.lerpVectors(a,spine,(t*1.23+i*.28)%1)
   knot.crystal.emissiveIntensity=.7+1.7*pulse
  })
  elapsed+=dt
  let run=0,crouch=0,leap=0
  if(phase==='approach'){
   run=1;toward(p,3.45,dt)
   if(wp.distanceTo(p)<5.8&&canSee(wp,p)){
    phase='wind';elapsed=0;struck=false
    from.copy(wp)
    const dir=p.clone().sub(wp).setY(0)
    if(dir.lengthSq()<.001)dir.set(0,0,1)
    dir.normalize();to.copy(wp).addScaledVector(dir,6.7)
    to.x=clamp(to.x,-64,-34);to.z=clamp(to.z,-8,20)
    // Clip a pounce to the first solid rock. The warning uses this same endpoint.
    const end=to.clone()
    for(let i=1;i<=32;i++){
     const point=from.clone().lerp(end,i/32)
     if(!canSee(from,point)){to.lerpVectors(from,end,(i-1)/32);break}
    }
    wolf.root.rotation.y=Math.atan2(to.x-from.x,to.z-from.z)
    tell.position.lerpVectors(from,to,.5);tell.position.y=5.07
    tell.scale.set(1.65,from.distanceTo(to),1);tell.rotation.z=wolf.root.rotation.y
    tell.visible=true;audio.growl()
   }
  }else if(phase==='wind'){
   crouch=Math.min(1,elapsed/.6)
   if(elapsed>=.8){phase='jump';elapsed=0}
  }else if(phase==='jump'){
   const u=Math.min(1,elapsed/.46)
   wp.lerpVectors(from,to,u);leap=Math.sin(u*Math.PI)
   if(!struck&&wp.distanceTo(p)<1.05){
    struck=true
    if(!immune){
     state.hp=Math.max(0,state.hp-15)
     audio.play('hit');message(en.hurt,1.15)
    }
   }
   if(u===1){phase='recover';elapsed=0;tell.visible=false}
  }else if(elapsed>=1.5){phase='approach';elapsed=0}
  wolf.pose(t,run,crouch,leap,0,pulse+.01)
 }
 function step(dt,t,p,immune,hand){
  if(state.active)fight(dt,t,p,immune)
  if(state.free){
   friendTime+=dt
   const home=new V(-51.6,5,6)
   const greeting=state.greeting&&p.distanceTo(altar)<3
   const dest=greeting?hand.clone().setY(5):home
   const run=friendTime>1.6&&wp.distanceTo(dest)>(greeting?1.16:.1)
   if(run)toward(dest,4.2,dt)
   else if(friendTime>1.6)wolf.root.rotation.y=Math.atan2((greeting?hand:altar).x-wp.x,(greeting?hand:altar).z-wp.z)
   wolf.pose(t,run?1:0,0,0,friendTime<1.6?Math.sin(friendTime*Math.PI/1.6):greeting?.37:0,0)
  }
  shadow.position.set(wp.x,wp.y+.035,wp.z)
  seed.rotation.y=t;seed.position.y=6.24+.08*Math.sin(t*2);halo.rotation.y=t*.6
  seed.visible=halo.visible=state.restored
  light.intensity=state.free?5+Math.sin(t*3):0
  if(state.restored){
   age+=dt;state.cooldown=Math.max(0,state.cooldown-dt)
   const radius=Math.min(26,age*10.4)
   world.restore(radius)
   ring.visible=age<2.5;ring.scale.setScalar(radius);trail.visible=true
  }
 }
 reset()
 return state
}
