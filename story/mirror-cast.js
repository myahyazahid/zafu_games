import * as T from 'three'
import {unpack,create,motions} from './village-cast.js'
const {PI,sin,cos}=Math
const V=T.Vector3,Q=T.Quaternion,min=Math.min,max=Math.max
const point=o=>o.getWorldPosition(new V())
function aimJoint(bone,end,goal,weight){
 const pos=point(bone),from=point(end).sub(pos).normalize(),to=goal.clone().sub(pos).normalize()
 const parent=bone.parent.getWorldQuaternion(new Q())
 const turn=new Q().setFromUnitVectors(from,to)
 const dest=parent.clone().invert().multiply(turn).multiply(parent).multiply(bone.quaternion)
 bone.quaternion.slerp(dest,weight)
}
function arm([upper,elbow,hand],goal,k){
 const a=point(upper),v=goal.clone().sub(a),d=max(.02,v.length()),dir=v.normalize()
 const l=point(elbow).distanceTo(a),m=point(hand).distanceTo(point(elbow))
 const u=min(l,(l*l-m*m+d*d)/(2*d))
 const pole=new V(0,-1,-.32)
 pole.addScaledVector(dir,-pole.dot(dir)).normalize()
 const bend=a.addScaledVector(dir,u).addScaledVector(pole,Math.sqrt(max(0,l*l-u*u)))
 aimJoint(upper,elbow,bend,k);aimJoint(elbow,hand,goal,k)
}
export async function mirrorCast(scene,shadow){
 const [blade,shield,guard,elite,boss,ghost,venetian]=await Promise.all([...guardData,...castData,relics.king,relics.king,relics.mask].map(unpack))
 const bank=[blade,shield],clips=motions()
 const make=(body,i,special=false)=>create(body,i,bank,clips,scene,shadow,special)
 const pair=[make(guard,0),make(elite,1)]
 for(const g of [boss,ghost]){
  g.scene.rotation.y=PI
  g.scene.traverse(o=>{if(o.isMesh&&['helmet','plume'].includes(o.material.name))o.visible=false})
  g.scene.updateMatrixWorld(true)
 }
 const rest=[]
 boss.scene.traverse(o=>{if(o.isBone)rest.push([o,o.quaternion.clone()])})
 const captain=make(boss,0,true),echo=make(ghost,0,true)
 captain.gear[1].mount.traverse(o=>{
  if(o.isMesh){
   o.material.color.setHex(0xcbdaf8)
   o.material.emissive.setHex(0x262f49)
   o.material.metalness=.42;o.material.roughness=.25
  }
 })
 const gold=new T.MeshStandardMaterial({color:0xf2af47,metalness:.58,roughness:.26,emissive:0x552001})
 const crest=new T.Group(),mask=new T.Group()
 scene.add(crest,mask)
 function put(p,g,x,y,z,m=gold){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o
 }
 put(crest,new T.TorusGeometry(.113,.021,6,20),0,0,0)
 for(let i=0;i<10;i++){
  const a=i*PI/5
  const o=put(crest,new T.OctahedronGeometry(.046),.16*sin(a),.16*cos(a),0)
  o.rotation.z=-a;o.scale.y=1.55
 }
 mask.add(venetian.scene)
 venetian.scene.scale.setScalar(.202)
 venetian.scene.traverse(o=>{if(o.isMesh){o.material.side=T.DoubleSide;o.material.roughness=.49}})
 const ice=new T.MeshBasicMaterial({color:0x77dfff,transparent:true,opacity:.28,depthWrite:false,blending:T.AdditiveBlending})
 echo.root.traverse(o=>{if(o.isMesh)o.material=ice})
 const shards=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({color:0xe5eaff,emissive:0x685030,roughness:.19}),24)
 shards.frustumCulled=false;scene.add(shards)
 const fragment=new T.Object3D(),impactPoint=new T.Vector3()
 const wrist=captain.limbs[1][2],middle=wrist.children.find(o=>o.name.startsWith('middle_01'))
 // Preserve the gauntlet's roll when the mask tilts.
 const bind=wrist.getWorldQuaternion(new Q())
 const axis=point(middle).sub(point(wrist)).normalize()
 const palm=new Q().setFromUnitVectors(axis,new V(.26,.96,-.05).normalize()).multiply(bind)
 const curls=[]
 wrist.traverse(o=>{
  if(/^(index|middle|ring|pinky)_0[12]/.test(o.name))curls.push([o,o.quaternion.clone()])
 })
 const hidden={hidden:true,dead:2}
 const v=new T.Vector3(),ease=T.MathUtils.smoothstep
 return (s,dt,camera)=>{
  pair.forEach((draw,i)=>draw(s.cast[i],dt,s,camera))
  const f=s.stage<2?s.captain:s.cast[2]
  captain(f,dt,s,camera)
  const {root,gear,head,limbs}=captain
  const t=s.film
  for(const [joint,rest] of curls)joint.quaternion.copy(rest)
  const fall=s.stage===2&&!f.hp?Math.max(.001,f.dead):f.dead||0
  if(s.stage===2&&!fall)gear[1].mount.localToWorld(impactPoint.set(0,.64,0))
  shards.visible=s.stage===2&&fall>0||s.stage===3
  if(shards.visible){
   for(let i=0;i<24;i++){
    const u=Math.min(1,(fall+s.gate)*(.88+.05*(i%7))),a=i*2.4
    fragment.position.copy(impactPoint)
    fragment.position.x+=u*cos(a)*1.33;fragment.position.z+=u*sin(a)*1.33
    fragment.position.y=.044+(1-u)*(impactPoint.y+u*(2+i%5))
    fragment.rotation.set(u*PI*2.5,a,u*PI*2)
    fragment.scale.set(.037,.075+.044*(i%5),.034)
    fragment.updateMatrix();shards.setMatrixAt(i,fragment.matrix)
   }
   shards.instanceMatrix.needsUpdate=true
  }
  gear[1].mount.visible=s.stage<3&&!fall&&t>40
  if(s.phase==='film'&&t>39){gear[1].mount.scale.setScalar(1.42*ease(t,40,42.5))}
  else gear[1].mount.scale.setScalar(1.42)
  root.rotation.z=f.wind?-.17*sin(PI*Math.min(1,(1-f.wind/f.duration)*2)):0
  if(s.stage<2){
   const neutral=1-ease(t,38,40.3)
   for(const [joint,q] of rest)joint.quaternion.slerp(q,neutral)
   root.position.y*=1-neutral
   head.rotateX(-.048*neutral*sin(s.time*2.45))
   head.rotateZ(.032*neutral*sin(s.time*1.23))
  }
  root.updateMatrixWorld(true)
  crest.visible=root.visible
  mask.visible=root.visible&&t<6
  if(root.visible){
   limbs[0][0].getWorldPosition(crest.position);crest.position.add(v.set(0,.018,.214).applyQuaternion(root.quaternion));crest.quaternion.copy(root.quaternion)
   head.getWorldPosition(mask.position)
   const reach=ease(t,.72,2.12),pull=ease(t,2.17,3.26),down=ease(t,3.19,5.6)
   mask.position.add(v.set(-.12*pull-.11*down,.117-.14*pull-.38*down,.198+.29*pull).applyQuaternion(root.quaternion))
   mask.rotation.set(.43*down,f.yaw-.32*pull,.12*down)
   if(s.phase==='film'&&t<6){
    const lock=ease(t,1.03,1.76)
    const grip=v.set(-.167,-.121,.114).applyQuaternion(mask.quaternion)
    const target=mask.position.clone().add(grip)
    // Approach from outside the cheek before closing the fingers.
    target.x-=.18*(1-ease(t,1.48,2.12))
    arm(limbs[1],target,reach)
    const pose=wrist.parent.getWorldQuaternion(new Q()).invert().multiply(mask.quaternion).multiply(palm)
    wrist.quaternion.slerp(pose,lock)
    for(const [joint] of curls)joint.rotateZ(.31*ease(t,1.84,2.17))
    mask.position.lerp(point(wrist).sub(grip),ease(t,2.1,2.17))
   }
  }
  const e=s.echo
  echo(e||hidden,dt,s,camera)
  if(e){
   echo.root.position.x-=1.04*cos(e.yaw)*Math.min(1,e.wind*4)
   ice.opacity=.21+.19*(1-e.wind/.68)
  }
 }
}
