import * as T from 'three'
import {bytesOf} from './bytes.js'
const {sin,cos,PI,min,max,hypot,atan2,exp}=Math
const {smoothstep:smooth,clamp}=T.MathUtils
const stride=34
function decode(){
 const bytes=bytesOf(wolfClips),v=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
 const clips={}
 for(let i=0;i<bytes.length;){
  const name=new TextDecoder().decode(bytes.subarray(i,i+12)).replace(/\0/g,'')
  const n=v.getUint16(i+12,true)
  i+=14
  const data=new Float32Array(n*stride)
  for(let j=0;j<data.length;j++,i+=2)data[j]=v.getInt16(i,true)/30000
  clips[name]={data,last:n-1}
 }
 return clips
}
export function wolfMotion(root){
 const clips=decode(),bone=n=>root.getObjectByName(n)
 const joints=['Body','Spine','Chest','Neck','Head','Jaw','Tail','TailTip'].map(bone)
 const [body,spine,chest,,,jaw]=joints
 let landing=0
 const origin=body.position.clone(),rest=new T.Vector3(),v=new T.Vector3()
 const goal=new Float32Array(stride),pose=new Float32Array(stride)
 const q=new T.Quaternion(),inv=new T.Quaternion(),axis=new T.Vector3()
 // All contact targets are solved in model space before the world transform.
 const legs=['ForeL','ForeR','HindL','HindR'].map((name,i)=>{
  const upper=bone(name),lower=bone(name+'Lower'),paw=bone(name+'Paw')
  const a=lower.position,b=paw.position
  const shoulder=i<2?upper.parent:null
  const anchor=new T.Vector3()
  for(let j=paw;j!==root;j=j.parent)anchor.add(j.position)
  return {upper,lower,paw,shoulder,anchor,a:a.length(),b:b.length(),
   first:atan2(a.z,-a.y),second:atan2(b.z,-b.y),sign:i<2?1:-1}
 })
 function mix(name,frame,weight=1,first=0,end=stride){
  const {last,data}=clips[name],k=clamp(frame,0,last),i=Math.floor(k)
  const a=i*stride,b=min(last,i+1)*stride
  for(let j=first;j<end;j++){
   const val=data[a+j]+(data[b+j]-data[a+j])*(k-i)
   goal[j]+=(val-goal[j])*weight
  }
 }
 let actor,px,pz,cycle,run,yaw,hit=0,flash=0,hitSide=false
 return function animate(w,dt,time,t,scale){
  const reset=actor!==w
  if(reset){actor=w;px=w.x;pz=w.z;yaw=w.yaw;cycle=run=flash=hit=landing=0}
  const dx=w.x-px,dz=w.z-pz,travel=hypot(dx,dz),speed=dt?travel/dt:0
  px=w.x;pz=w.z
  const turn=atan2(sin(w.yaw-yaw),cos(w.yaw-yaw))
  yaw+=turn*(1-exp(-dt*24))
  const fast=smooth(speed,3,6.7)
  const forward=dx*sin(w.yaw)+dz*cos(w.yaw)
  const length=scale*(1.17+fast*1.77)
  cycle=(cycle+1+(forward<-.001?-1:1)*min(travel/length,dt*4.35))%1
  run+=(min(speed*.39,1)-run)*(1-exp(-dt*21))
  const charge=w.wind?1-w.wind/w.duration:0
  const rake=w.action==='rake'||w.action==='return'
  const jump=w.action==='pounce'
  const u=w.swing?1-w.swing/(rake?.32:w.span):0
  const side=w.action==='rake'?1:-1
  const recoil=w.backstep>0?sin(PI*w.backstep/.44):0
  const bow=max(w.down||0,smooth(t,.34,.92)*(1-smooth(t,1.38,2.18)))
  const tired=max(min(1,w.recover*5),min(1,w.stun*5))
  const flight=jump&&w.swing?4*u*(1-u):0
  mix('idle',time*30%100)
  mix('walk',cycle*32,run)
  mix(w.rush?'rush':'run',cycle*(w.rush?18:17),fast*run)
  if(jump&&(w.wind||w.swing)){
   mix('jump',w.wind?charge*10:10+18*u,1)
   // Retain the captured compression but clear the floor with a single arc.
   goal[0]=w.wind?-.13*charge:.49*flight-.11*(1-u)
   for(let i=27;i<34;i+=2)goal[i]=max(0,goal[i]-.36*flight)+.47*flight
  }
  if(w.action==='charge'&&w.wind){
   mix('walk',charge*32,.36)
   goal[0]-=.102*charge;goal[8]+=.2*charge
   goal[27]+=.17*max(0,sin(charge*PI*3))
  }
  // Lock the bite to Soresa's marked contact. Layer it over the jump or gallop.
  const impact=w.checked&&w.swing&&w.speed
  if(rake&&(w.wind||w.swing))mix('bite',w.wind?charge*21:21+u*19)
  else if(w.wind||w.swing||w.rush){
   const f=w.rush?1-w.rush/.34:w.wind?charge*.29:.29+.71*u
   mix('bite',impact?21:21*min(1,f/.87),smooth(f,.08,.63),11,20)
  }
  if(t>0&&t<2.25)mix('howl',min(64,t*42),1-smooth(t,.21,.77),8,20)
  if(w.flash>flash||w.stun>.62&&!hit){hit=.35;hitSide=!hitSide}
  flash=w.flash
  hit=max(0,hit-dt)
  if(hit)mix(hitSide?'hitL':'hitR',(.35-hit)*56,(w.stun?.88:.43)*min(1,hit*8),2,17)
  goal[0]+=.21*recoil-.115*tired-.083*bow
  const swipe=rake?(w.wind?smooth(charge,.58,1):w.swing?1-smooth(u,0,.74):0):0
  const lift=rake?(w.wind?smooth(charge,0,.68):w.swing?1-smooth(u,0,.54):0):0
  const lean=jump?(w.wind?charge:flight*.75+u*.36):w.action==='charge'?(w.wind?charge:w.swing?1-u*.5:0):0
  goal[8]+=.105*tired+.12*lean
  goal[11]+=.25*lean+.14*swipe
  goal[14]+=.13*lean
  goal[17]=max(goal[17],.15*lean+.21*lift)
  goal[11]+=.85*bow+.37*tired
  goal[14]+=.19*bow
  goal[9]+=side*(lift*.28-swipe*.51)
  goal[10]+=side*lift*.13
  goal[12]-=side*(lift*.17-swipe*.32)
  goal[21]+=.28*turn
  const alpha=reset?1:1-exp(-dt*(w.swing||w.wind?46:23))
  for(let j=0;j<stride;j++)pose[j]+=(goal[j]-pose[j])*alpha
  body.position.copy(origin);body.position.z+=pose[1];body.position.y+=pose[0]
  for(let j=0;j<joints.length;j++){
   const i=2+j*3
   axis.fromArray(pose,i)
   const angle=axis.length()
   joints[j].quaternion.setFromAxisAngle(axis.normalize(),angle)
  }
  jaw.rotation.x=clamp(jaw.rotation.x,0,.255)
  let lowest=Infinity
  for(let i=0;i<4;i++){
   const {upper,lower,paw,anchor,shoulder,a,b,first,second,sign}=legs[i]
   const off=26+i*2,active=i===(side>0?1:0)
   const strike=active?swipe:0
   v.copy(anchor)
   v.z+=pose[off]+strike*.19
   v.y+=pose[off+1]+.2*recoil+(active?lift*.32:0)
   rest.copy(upper.position)
   q.copy(body.quaternion)
   if(shoulder){
    shoulder.rotation.x=clamp(-pose[off]*.58-.21*strike,-.32,.32)
    rest.applyQuaternion(shoulder.quaternion).add(shoulder.position)
    rest.applyQuaternion(chest.quaternion).add(chest.position)
    rest.applyQuaternion(spine.quaternion).add(spine.position)
    q.multiply(spine.quaternion).multiply(chest.quaternion).multiply(shoulder.quaternion)
   }
   rest.applyQuaternion(body.quaternion).add(body.position)
   v.sub(rest)
   const y=max(.1,-v.y),z=v.z
   const knee=sign*Math.acos(clamp((y*y+z*z-a*a-b*b)/(2*a*b),-.96,.999))
   const angle=atan2(z,y)-atan2(b*sin(knee),a+b*cos(knee))
   upper.rotation.set(first-angle,0,clamp(v.x/y,-.27,.27)+side*strike*.18)
   upper.quaternion.premultiply(inv.copy(q).invert())
   lower.rotation.x=second-first-knee
   paw.rotation.x=angle+knee-second-.36*flight-.28*strike
   // Measure the actual ankle after reach clamping, including lateral roll.
   v.copy(paw.position).applyQuaternion(lower.quaternion).add(lower.position)
   v.applyQuaternion(upper.quaternion).applyQuaternion(q).add(rest)
   lowest=min(lowest,v.y-anchor.y)
  }
  // Blend out the remaining launch pose immediately on ground contact.
  const grounded=w.recover||w.stun||w.wind||(!w.swing&&speed<.2)
  landing=grounded&&!recoil?clamp(lowest,0,.17):landing*exp(-dt*34)
  body.position.y-=min(landing,max(0,lowest))
  root.rotation.y=yaw
  return flight+.5*recoil
 }
}
