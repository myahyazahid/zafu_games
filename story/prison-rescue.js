import * as T from 'three'
const {sin,cos,PI,min,max}=Math
const {smoothstep:ease,lerp}=T.MathUtils,V=T.Vector3,Q=T.Quaternion
const point=o=>o.getWorldPosition(new V())
function aimJoint(bone,end,goal,weight){
 const pos=point(bone),from=point(end).sub(pos).normalize(),to=goal.clone().sub(pos).normalize()
 const parent=bone.parent.getWorldQuaternion(new Q())
 const turn=new Q().setFromUnitVectors(from,to)
 const dest=parent.clone().invert().multiply(turn).multiply(parent).multiply(bone.quaternion)
 bone.quaternion.slerp(dest,weight)
}
function arm(rig,id,goal,k){
 const upper=rig.getObjectByName('UpperArm'+id),elbow=rig.getObjectByName('Forearm'+id),hand=rig.getObjectByName('Hand'+id)
 const a=point(upper),v=goal.clone().sub(a),d=max(.02,v.length()),dir=v.normalize()
 const l=point(elbow).distanceTo(a),m=point(hand).distanceTo(point(elbow))
 const u=min(l,(l*l-m*m+d*d)/(2*d))
 const pole=new V(0,-1,id==='L'?-.4:.4)
 pole.addScaledVector(dir,-pole.dot(dir)).normalize()
 const bend=a.addScaledVector(dir,u).addScaledVector(pole,Math.sqrt(max(0,l*l-u*u)))
 aimJoint(upper,elbow,bend,k);aimJoint(elbow,hand,goal,k)
}
export function rescue(scene,rig,actor,blade,shadow){
 const root=new T.Group(),B={},foot=shadow()
 actor.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isMesh){o.frustumCulled=false;o.material.side=T.DoubleSide}})
 actor.scale.setScalar(1.55);root.add(actor);scene.add(root)
 const hand=rig.getObjectByName('HandL'),right=rig.getObjectByName('HandR')
 const control=new T.PerspectiveCamera(),grip=new V(),tip=new T.Object3D()
 tip.position.set(0,1,0);blade.add(tip)
 const bladeRest=blade.quaternion.clone()
 const wrist=new T.Object3D();wrist.position.set(-.047,-.109,0);B.ElbowL.add(wrist)
 const mark=new T.Group();B.ElbowL.add(mark)
 const black=new T.MeshBasicMaterial({color:0x35112f})
 for(let i=0;i<3;i++){
  const m=new T.Mesh(new T.TorusGeometry(.036,.008,5,15),black)
  m.rotation.set(1.33,.17,-.31);m.position.set(-.026-i*.004,-.051-i*.017,0);mark.add(m)
 }
 for(let i=0;i<3;i++){
  const pts=[]
  for(let j=0;j<13;j++){
   const u=j/12,a=i*2.09+u*4+.23*sin(19*u)
   pts.push(new V(-.045*u+.043*cos(a),.045-.156*u,.044*sin(a)))
  }
  mark.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.005,4),black))
 }
 const bronze=new T.MeshStandardMaterial({color:0xe1a553,metalness:.5,roughness:.33})
 const cuff=new T.Mesh(new T.TorusGeometry(.083,.022,7,24),bronze)
 const clasp=new T.Mesh(new T.BoxGeometry(.119,.135,.079),bronze)
 const latch=new T.Mesh(new T.BoxGeometry(.084,.092,.083),new T.MeshBasicMaterial({color:0x82ffef}))
 const links=new T.InstancedMesh(new T.TorusGeometry(.054,.013,6,12),bronze,17)
 links.frustumCulled=false;scene.add(links,cuff,clasp,latch)
 const dummy=new T.Object3D(),hook=new V(1.55,1.72,7.43)
 let phase=0,last
 function pose(s,camera,dt){
  const {lyra:l,p,time}=s,t=s.action,f=s.film,active=s.phase!=='play',film=s.phase==='film'
  const stand=ease(t,1.8,2.72),kneel=s.free?1-stand:1
  const contact=ease(t,.35,.89)*(1-ease(t,2.32,2.8))
  const gift=film?ease(f,7,9)*(1-ease(f,13,15)):0
  if(last!==s){last=s;phase=0}
  if(l.walk)phase+=dt*12
  const stride=l.walk?sin(phase):0
  root.position.set(l.x,.01-.205*kneel+.023*stride*stride,l.z)
  root.rotation.y=film?-.93+.96*ease(f,15,17.3)+2.66*ease(f,21,25):l.yaw-.85*ease(t,1.6,2.8)*(s.stage===4?0:1)
  B.Head.rotation.set(.4*kneel-.27*contact+.037*sin(time*2),-.32+.15*sin(time*1.5)+.75*ease(f,20,23),-.055+.08*sin(time))
  B.Spine.rotation.x=.19*kneel+.028*sin(time*2.8)+.11*gift+(l.walk?.09:0)
  for(const [id,k] of [['L',-1],['R',1]]){
   B['Thigh'+id].rotation.x=-1.1*kneel+.54*stride*k
   B['Knee'+id].rotation.x=1.41*kneel+.63*max(0,-stride*k)
   B['Arm'+id].rotation.set(-.09-.43*stride*k-(k<0?1.11*kneel+.51*contact+1.39*gift+.91*(ease(f,15,17)-ease(f,19,22)):1.13*contact+.44*gift),0,-k*.16)
   B['Elbow'+id].rotation.x=-.19-.29*kneel-.69*gift
  }
  mark.visible=s.mark
  if(film&&f>14){B.ElbowL.rotation.x-=.8*(ease(f,14,17)-ease(f,19,22))}
  foot.position.set(l.x,.018,l.z);foot.scale.setScalar(1.6)
  blade.quaternion.copy(bladeRest);blade.visible=!(film||p.evade||active&&t>2.24)
  const W=point(wrist),key=W.clone().add(new V(-.052,-.012,.04))
  if(active){
   const bow=ease(t,.14,.61)*(1-ease(t,1.92,2.74))
   rig.rotation.y=p.yaw+.12*bow+.32*gift
   rig.position.y-=.14*bow
   rig.getObjectByName('Spine').rotation.x+=.34*bow
   const spine=rig.getObjectByName('Spine')
   const shoulders={getWorldPosition:out=>out.copy(point(rig.getObjectByName('UpperArmL'))).lerp(point(rig.getObjectByName('UpperArmR')),.5)}
   aimJoint(spine,shoulders,point(spine).add(new V(.035,1,-.04)),ease(t,2,2.78))
   const leftGoal=key.clone().add(new V(-.023,.017,0))
   leftGoal.lerp(new V(.12,1.04,8.33),ease(t,1.52,2.31))
   arm(rig,'L',film?new V(.04,1.14,8.32):leftGoal,film?gift:contact)
   const drive=ease(t,.58,1.16)*(1-ease(t,1.73,2.25))
   arm(rig,'R',new V(-.15,.82,8.74),drive)
   const bladeGoal=key.clone().add(new V(0,-.12+.19*ease(t,1.16,1.59),.13))
   aimJoint(blade,tip,bladeGoal,drive)
   blade.rotateY(.76*ease(t,1.23,1.59)*(1-ease(t,1.65,2.2)))
   if(t>1.63&&t<2.71)aimJoint(B.ArmL,wrist,point(hand),.91*contact)
   if(gift)aimJoint(B.ArmL,wrist,point(hand),gift*.81)
  }
  const drop=ease(t,1.56,2.32)
  grip.copy(key).lerp(point(hand),contact*(1-ease(t,1.53,1.68))*.7).lerp(new V(.85,.08,7.92),drop)
  cuff.position.copy(W).lerp(grip,drop);cuff.rotation.set(1.19+drop*.39,0,.35)
  clasp.position.copy(grip);clasp.rotation.z=1.23*drop
  latch.position.copy(grip);latch.position.x-=.056+.26*ease(t,1.56,1.83)
  latch.position.z+=.052;latch.rotation.z=-1.64*drop
  latch.visible=clasp.visible=cuff.visible=links.visible=s.stage!==4||l.z>0
  for(let i=0;i<17;i++){
   const u=i/16
   dummy.position.lerpVectors(hook,grip,u)
   dummy.position.y=max(.055,dummy.position.y-sin(PI*u)*(.27+.14*sin(t*12)*contact))
   const dir=grip.clone().sub(hook)
   dir.y-=PI*cos(PI*u)*(.27+.14*sin(t*12)*contact)
   dummy.quaternion.setFromUnitVectors(new V(0,1,0),dir.clone().normalize())
   dummy.rotateY(i%2?1.16:.12)
   dummy.scale.set(.65,Math.max(.65,dir.length()/1.54),1)
   dummy.updateMatrix();links.setMatrixAt(i,dummy.matrix)
  }
  links.instanceMatrix.needsUpdate=true
  s.placeCrescent=j=>{
   if(!film&&!s.mark)return
   const transfer=ease(f,8.6,12.6)
   if(!transfer)return
   const chest=point(B.Spine).add(new V(.155*sin(root.rotation.y),.215,.155*cos(root.rotation.y)))
   const path=point(hand).lerp(W,ease(f,9,11))
   j.position.lerp(path,ease(f,8.6,9.6)).lerp(chest,ease(f,11.2,12.6))
   j.scale.setScalar(.65)
  }
  if(!active)return
  const u=ease(t,0,.62)
  const eye=new V(.58,1.33,10.12),focus=new V(.045,1.02,8.31)
  if(film){
   const cut=ease(f,5.5,8),close=ease(f,13,16),turn=ease(f,20,25)
   eye.set(.42-.44*cut-.49*close,1.49+.08*cos(f*.57),9.73-.05*cut+.037*close)
   eye.lerp(new V(-1.4,1.9,11.35),turn)
   focus.set(.06+.29*close,1.29-.21*gift-.09*close,8.29)
  }
  camera.position.lerp(eye,u)
  const look=control;look.position.copy(camera.position);look.lookAt(focus)
  camera.quaternion.slerp(look.quaternion,u)
 }
 return pose
}
