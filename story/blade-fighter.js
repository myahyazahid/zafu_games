import {player} from './blade-clips.js'
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
const {sin,cos,min,PI}=Math
const ease=T.MathUtils.smoothstep

// One independent skeleton per attacker. GLB faces +X, combat uses +Z.
export function makeFighter(source,group,pivot){
 const root=clone(source)
 let body
 root.traverse(o=>{if(o.isSkinnedMesh)body=o})
 if(!body||body.skeleton.bones.length!==20)throw Error('Guardian V2 rig required')
 body.frustumCulled=false
 body.material=body.material.clone()
 body.material.emissiveMap=body.material.map
 body.material.metalness=.52
 body.material.roughness=.85
 const bones=Object.fromEntries(body.skeleton.bones.map(b=>[b.name,b]))
 root.scale.setScalar(4.8)
 root.rotation.y=-PI/2
 root.position.y=2.4
 group.add(root)
 const play=player(root,bossClips)
 const anchor=new T.Vector3(),q=new T.Quaternion()
 const grip=bones.GripR
 const target=new T.Vector3(),line=new T.Vector3(),adjust=new T.Quaternion(),identity=new T.Quaternion()
 // The giant's arm is longer than the source actor's. Aim through the
 // signalled lane at impact without moving the weapon out of the hand.
 function guide(f,u){
  const w=1-ease(Math.abs(u),.04,f.reverse&&f.wind?3.88:1)
  if(!w)return
  const wrist=bones.WristR
  const local=group.worldToLocal(socket.getWorldPosition(anchor))
  target.set(u*(f.kind?.85:2.7),f.kind?.96:.58,f.reverse?3.23+Math.abs(u)*1.34:3.23).sub(local).normalize()
  socket.getWorldDirection(line)
  line.applyQuaternion(group.getWorldQuaternion(q).invert())
  adjust.setFromUnitVectors(line,target)
  adjust.slerp(identity,1-w)
  group.getWorldQuaternion(q)
  adjust.premultiply(q).multiply(q.invert())
  wrist.parent.getWorldQuaternion(q)
  wrist.quaternion.premultiply(adjust.premultiply(q.clone().invert()).multiply(q))
 }
 // Calculate clearance from the actual hook tip and lower cutting edge.
 const edge=new T.Vector3(),groundAxis=new T.Vector3(),localQ=new T.Quaternion()
 function clearance(){
  const hand=bones.WristR
  const pos=group.worldToLocal(socket.getWorldPosition(anchor))
  group.getWorldQuaternion(q).invert()
  socket.getWorldQuaternion(localQ).premultiply(q)
  line.set(0,0,1).applyQuaternion(localQ)
  edge.set(0,1,0).applyQuaternion(localQ)
  const limit=T.MathUtils.clamp((.13+.39*Math.abs(edge.y)-pos.y)/3.73,-.995,0)
  if(line.y>=limit)return
  groundAxis.set(line.z,0,-line.x).normalize()
  if(!groundAxis.lengthSq())return
  adjust.setFromAxisAngle(groundAxis,Math.asin(line.y)-Math.asin(limit))
  group.getWorldQuaternion(q)
  adjust.premultiply(q).multiply(q.invert())
  hand.parent.getWorldQuaternion(q)
  hand.quaternion.premultiply(adjust.premultiply(localQ.copy(q).invert()).multiply(q))
 }
 const socket=new T.Group()
 grip.add(socket);socket.rotation.y=PI/2
 let actor,phase=0,stun=0,angle=0,walk=0
 function pose(f,dt,time,charge){
  if(actor!==f){actor=f;phase=stun=walk=0;angle=f.yaw;pose.x=f.x;pose.z=f.z;root.position.y=2.4}
  const delta=f.yaw-angle
  angle+=Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*13))
  group.rotation.y=angle
  const travel=Math.hypot(f.x-(pose.x??f.x),f.z-(pose.z??f.z))/group.scale.x
  pose.x=f.x;pose.z=f.z
  phase+=min(.16,travel)*9
  walk=T.MathUtils.damp(walk,travel>.002?1:0,15,dt)
  if(f.stun)stun+=dt
  else stun=0
  if(f.dead||f.stun){
   play('stagger','Hit_Chest',min(8,(stun+f.dead)*32),dt,.082,false,f)
   bones.Spine.rotateZ(-.51*ease(stun+f.dead,.07,.42))
   root.position.y=2.4-1.76*ease(f.dead,0,.45)
  }else if(f.wind||f.swing){
   const jump=f.kind&&f.enraged&&f.action!=='hammer'
   const [clip,first,hit,end]=jump?['Great Sword Jump Attack',11,34,46]:
    f.kind?['Great Sword Slash',4,27.5,39]:['Sword_Heavy_Combo',0,14.62,24]
   const progress=1-f.swing/.32
   const frame=f.wind?T.MathUtils.lerp(first,hit,charge*(1.39-.39*charge)):
    T.MathUtils.lerp(hit,end,progress*(.58+.42*progress))
   play(f.seq,clip,f.reverse? (f.wind?T.MathUtils.lerp(end,hit,charge):T.MathUtils.lerp(hit,first,progress)):frame,dt,.11,false,f)
   root.position.y=2.4+(jump&&f.wind?.58*sin(PI*charge):0)
   const u=f.wind?(charge-1)*4:progress*3
   if(!f.kind){
    bones.ArmR.rotateZ(-.3*(1-ease(Math.abs(u),0,1.18)))
   }
   guide(f,f.reverse?-u:u)
   if(f.action==='hammer'||f.action==='fracture'){
    // Put the free arm ahead of the sword during the overhead clip.
    const lift=ease(charge,0,.51)*(1-ease(charge,.57,1))
    const drive=1-ease(Math.abs(u),0,1.42)
    bones.ArmL.rotateZ(2.28*lift+.54*drive)
    bones.ElbowL.rotateZ(.56*lift)
    bones.Spine.rotateZ(-.52*drive)
   }
  }else{
   root.position.y=2.4
   if(walk>.37)play('advance','Walk_Loop',phase%30,dt,.13,false,f)
   else play('guard','Sword_Idle',(time*30+f.id*8)%50,dt,.16,false,f)
  }
  if(!f.dead)clearance()
  group.getWorldQuaternion(q).invert()
  pivot.position.copy(group.worldToLocal(socket.getWorldPosition(anchor)))
  socket.getWorldQuaternion(pivot.quaternion).premultiply(q)
 }
 return {pose,body,bones}
}
