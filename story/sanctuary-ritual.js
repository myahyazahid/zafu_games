import motion from '../assets/characters/lyra/runtime/lyra-ual-v03.json'
import * as T from 'three'
import {makeFighter} from './blade-fighter.js'
import {edge} from './village-effects.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {PI,sin,cos,max,min}=Math,V=T.Vector3,ease=T.MathUtils.smoothstep
export function ritual(scene,shadow,shade,guardian,hook,lyra,hero){
 const group=new T.Group(),pivot=new T.Group(),base=shadow(),foot=shadow()
 group.add(pivot);scene.add(group)
 const {pose,body,bones}=makeFighter(guardian.scene,group,pivot)
 const weapon=hook.scene.getObjectByName('Blade').children[0]
 weapon.geometry.translate(0,0,-5500).rotateY(PI).rotateZ(PI/2).scale(.000109,.000109,.000109)
 weapon.material.metalness=.44
 weapon.material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight+=vec3(.93,.18,.014)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
   #include <opaque_fragment>`)
 }
 pivot.add(weapon)
 const studs=[]
 for(let i=0;i<52;i++){
  const a=i*PI/26
  studs.push(new T.OctahedronGeometry(1).scale(.05,i%4?.092:.24,.054).rotateZ(-a).translate(1.77*sin(a),1.77*cos(a),0))
 }
 const embers=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffcc65,depthWrite:false,blending:T.AdditiveBlending,transparent:true}),32)
 embers.frustumCulled=false
 pivot.add(embers)
 const spark=new T.Object3D()

 const trail=edge(scene,0xff6716)
 const point=(o,x=0,y=0,z=0)=>o.localToWorld(new V(x,y,z))
 function mesh(parent,geo,color){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide}))
  parent.add(m);return m
 }
 const halo=(parent,r,c)=>mesh(parent,new T.TorusGeometry(r,.025,6,52),c)
 const glow=(parent,c,size)=>{
  const o=new T.Sprite(new T.SpriteMaterial({map:shade,color:c,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
  parent.add(o);o.scale.setScalar(size);return o
 }
 const glowEdge=glow(pivot,0xff791a,1.31);glowEdge.position.z=2.41
 const hands=['L','R'].map(side=>{
  const g=new T.Group();scene.add(g)
  const cuff=new T.Mesh(new T.CylinderGeometry(.29,.247,.342,16),new T.MeshStandardMaterial({color:0x573428,roughness:.39,metalness:.68}));g.add(cuff)
  const links=[-.15,0,.15].map(y=>{
   const b=halo(g,.27+y*.14,0xffb44b);b.position.y=y;b.rotation.x=PI/2;return b
  })
  const light=glow(g,0xff6812,3.04)
  const shadowHand=shadow()
  return {g,links,light,side,shadowHand}
 })
 const strike=shadow()
 const cracks=[]
 for(let i=0;i<3;i++){
  let x=i-1
  for(let j=0;j<26;j++){
   const nx=i-1+.22*sin(i*8+j*5.1)+.116*cos(2.8*j+i)
   cracks.push(new T.BoxGeometry(.054,.019,Math.hypot(.45,nx-x)+.06).rotateY(Math.atan2(nx-x,.45)).translate((x+nx)/2,0,.42+j*.45))
   if(j%3!==0)cracks.push(new T.BoxGeometry(.019,.019,.48).rotateY(sin(j)*1.37).translate(nx,0,.56+j*.45))
   x=nx
  }
 }
 const fault=mesh(group,mergeGeometries(cracks),0xff7024)
 const seal=new T.Group();scene.add(seal)
 const rays=new T.Mesh(mergeGeometries(studs),new T.MeshStandardMaterial({color:0xb48c48,metalness:.65,roughness:.38,emissive:0x46200b}))
 seal.add(rays)
 const pieces=[]
 for(let j=0;j<12;j++){
  const arc=mesh(seal,new T.TorusGeometry(1.66,.065,7,9,PI/6-.032),0xdc8337)
  arc.rotation.z=j*PI/6;pieces.push(arc)
 }
 const ring=halo(seal,1.53,0xffb455)
 const lamp=new T.PointLight(0xff661e,18,6);scene.add(lamp)
 const ly=lyra.scene;scene.add(ly)
 ly.scale.setScalar(1.55);ly.position.set(-6.6,0,7.64);ly.rotation.y=2.49
 const bone=n=>ly.getObjectByName(n)
 const arm=bone('ArmL'),elbow=bone('ElbowL'),hand=new T.Object3D()
 const wrist=new T.Object3D();wrist.position.set(-.043,-.102,0);elbow.add(wrist);hand.position.set(-.05,-.201,0);elbow.add(hand)
 ly.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;o.material.side=T.DoubleSide}})
 const mark=glow(scene,0xff4e17,.47)
 const cord=Array.from({length:3},(_,j)=>{
  const attr=new T.BufferAttribute(new Float32Array(46*3),3)
  const thread=new T.Line(new T.BufferGeometry().setAttribute('position',attr),new T.LineBasicMaterial({color:j?0xff5840:0xffde92,transparent:true,opacity:j?.52:.86}))
  thread.frustumCulled=false;scene.add(thread);return thread
 })
 const pulse=halo(scene,1,0xffdc6c)
 const curse=new T.Group()
 hero.getObjectByName('HandR').add(curse)
 // Jagged canine profile attached to the attacking arm during the loss of control.
 const silhouette=new T.Shape()
 ;[[-.13,0],[-.28,.26],[-.16,.22],[-.16,.55],[-.03,.43],[.09,.57],[.12,.39],[.24,.29],[.36,.26],[.31,.16],[.16,.13],[.05,-.1]].forEach(([x,y],i)=>i?silhouette.lineTo(x,y):silhouette.moveTo(x,y))
 mesh(curse,new T.ShapeGeometry(silhouette),0x140e20)
 const eye=mesh(curse,new T.OctahedronGeometry(.021),0xff9835);eye.position.set(.112,.31,.014)
 const target=new V(),parentQ=new T.Quaternion(),turn=new T.Quaternion()
 function guideJoint(b,child,weight){
  const origin=point(b)
  const dir=point(child).sub(origin).normalize()
  const to=tmp.copy(target).sub(origin).normalize()
  b.parent.getWorldQuaternion(parentQ)
  turn.setFromUnitVectors(dir,to).premultiply(q.copy(parentQ).invert()).multiply(parentQ)
  b.quaternion.slerp(turn.multiply(b.quaternion),weight)
 }
 const tmp=new V(),v=new V(),up=new V(0,1,0),q=new T.Quaternion()
 return (s,camera,dt)=>{
  const {boss:f,p,time,film:t,clock:c,phase}=s
  const intro=phase==='film',listen=phase==='listen',vault=phase==='vault',gone=phase==='escape'
  const broken=gone||vault&&c>=1.1
  const charge=f.wind?1-f.wind/f.duration:0
  const fall=broken?ease(f.dead,0,1):0
  group.visible=base.visible=!gone&&fall<1
  group.position.set(f.x,-fall*4,f.z)
  pose(f,dt,time,charge)
  base.scale.set(5,5,1);base.position.set(f.x,.023,f.z)
  const pinned=listen||phase==='opening'||vault
  if(pinned){
   const k=(listen&&!s.misses?ease(c,0,.58):1)*(1-fall)
   bones.Spine.rotateZ(-.81*k)
   bones.ThighL.rotateZ(.82*k);bones.KneeL.rotateZ(-1.45*k)
   bones.ThighR.rotateZ(.67*k);bones.KneeR.rotateZ(-1.27*k)
   group.position.y-=.88*k
   const a=f.yaw+.94
   target.set(f.x+1.75*sin(a),.25,f.z+1.75*cos(a))
   guideJoint(bones.ArmL,bones.ElbowL,k)
   guideJoint(bones.ElbowL,bones.WristL,k)
  }else if(intro){
   const rise=1-ease(t,6.15,12.65)
   bones.Spine.rotateZ(-.46*rise)
   bones.Head.rotateZ(-.36*rise)
   bones.ArmL.rotateZ(.46*rise)
  }else if((f.wind||f.swing)&&f.side==='L'){
   const drive=f.swing?ease(f.swing,.015,.28):ease(charge,.72,1)
   target.set(f.x+sin(f.yaw)*2,.2,f.z+cos(f.yaw)*2)
   guideJoint(bones.ArmL,bones.ElbowL,drive)
   guideJoint(bones.ElbowL,bones.WristL,drive)
  }
  if(intro||pinned){
   const grip=bones.GripR
   pivot.position.copy(group.worldToLocal(point(grip)))
   pivot.quaternion.copy(group.getWorldQuaternion(q).invert()).multiply(grip.getWorldQuaternion(turn))
   pivot.rotateY(PI/2)
  }
  const dx=camera.position.x-p.x,dz=camera.position.z-p.z
  const u=((f.x-p.x)*dx+(f.z-p.z)*dz)/(dx*dx+dz*dz||1)
  const hidden=!intro&&!vault&&u>.09&&u<1.2&&Math.hypot(f.x-p.x-u*dx,f.z-p.z-u*dz)<1.75
  body.material.transparent=true;body.material.opacity=hidden?.16:1;body.material.depthWrite=!hidden
  body.material.emissive.setHex(f.flash?0xffc273:f.enraged?0x993c23:0x5b577a)
  weapon.material.emissiveIntensity=20+charge*28+(f.enraged?12:0);pivot.visible=!hidden&&!(listen||phase==='opening'||vault)
  embers.visible=!!f.wind&&f.side==='R'
  glowEdge.material.opacity=embers.visible?.54+.39*charge:.12
  if(embers.visible){
   for(let j=0;j<32;j++){
    const h=(j*.31+time*1.44)%1
    spark.position.set(.16*sin(j*2.4+time),.1*cos(j)+.38*h,.64+(j%7)*.39+.61*h)
    spark.scale.set(.022,.026,.11+charge*.08).multiplyScalar(1-h)
    spark.updateMatrix();embers.setMatrixAt(j,spark.matrix)
   }
   embers.instanceMatrix.needsUpdate=true
  }
  if(!hidden&&(f.swing>.17||charge>.78)&&f.side==='R')trail(dt,point(pivot,0,0,.63),point(pivot,0,0,3.56))
  else trail(dt)
  hands.forEach(({side,g,links,light,shadowHand})=>{
   const hot=f.side===side&&(f.wind||f.exposed)
   const a=point(bones['Wrist'+side]),b=point(bones['Elbow'+side])
   g.visible=group.visible&&!hidden
   g.position.copy(a).lerp(b,.42);g.quaternion.setFromUnitVectors(up,tmp.subVectors(b,a).normalize())
   links.forEach((m,i)=>m.material.color.setHex(hot?f.exposed?0x74ffed:charge>i*.19?0xffff78:0x904626:0xb27436))
   light.material.opacity=hot?.55+charge*.42:.01
   shadowHand.visible=!!f.wind&&!!hot
   shadowHand.position.set(a.x,.021,a.z);shadowHand.scale.setScalar(2.2-charge)
   if(side===f.side)lamp.position.copy(a)
  })
  lamp.intensity=hidden||gone?0:8+charge*36+f.swing*72
  fault.visible=f.action==='fracture'&&!!(f.wind||f.swing)
  fault.scale.z=f.wind?charge:1;fault.position.y=.04
  strike.visible=!!f.wind&&f.kind===1
  strike.position.set(f.x+sin(f.yaw)*3,.031,f.z+cos(f.yaw)*3)
  strike.scale.setScalar(4.8-charge*2.6)
  // Lyra takes the left side of the escape span once the tether has snapped.
  const run=gone?ease(c,0,.52)*(1-ease(c,4.25,4.85)):0
  const distance=gone?Math.min(1,Math.max(0,c-.2)/4.38):0
  ly.position.set(-6.6+4.92*ease(distance,0,.53),0,7.64-33*distance)
  ly.rotation.y=2.49+.65*ease(distance,0,.53)
  const frames=motion.Jog_Fwd_Loop
  const sample=(distance*15.8%1)*frames.length,index=Math.floor(sample)
  const channel=i=>T.MathUtils.lerp(frames[index][i],frames[(index+1)%frames.length][i],sample-index)*run
  for(const [id,i] of [['L',1],['R',5]]){
   bone('Thigh'+id).rotation.x=channel(i)*.86
   bone('Knee'+id).rotation.x=channel(i+1)*.87
   if(id==='R'){bone('ArmR').rotation.x=channel(7)*.8;bone('ElbowR').rotation.x=channel(8)*.74}
  }
  const lift=intro?1-ease(t,3,8):listen?ease(c,0,.6):phase==='opening'?1:vault?1-ease(c,0,1):0
  arm.rotation.set(-1.18*lift+channel(3)*.8,0,.13);elbow.rotation.x=-.62*lift+channel(4)*.74
  bone('Head').rotation.x=.12*sin(time*1.8)-.18*lift
  foot.position.set(ly.position.x,.016,ly.position.z);foot.scale.setScalar(1.7)
  const start=point(wrist),end=point(bones.Chest)
  mark.position.copy(start);mark.visible=!broken
  s.placeCrescent=j=>j.position.copy(lift>.01?point(hand):point(bone('Spine')).add(new V(.08,.22,-.13)))
  for(let j=0;j<cord.length;j++){
   const line=cord[j],pos=line.geometry.attributes.position
   line.visible=!broken&&!hidden
   line.material.opacity=intro?.9-j*.21:.28-j*.08
   for(let i=0;i<46;i++){
    const a=i/45,b=sin(a*PI)
    tmp.lerpVectors(start,end,a)
    pos.setXYZ(i,tmp.x+.15*b*cos(a*19+time*3+j),tmp.y+b*(1.43+.16*sin(time*4+i*.48+j)),tmp.z)
   }
   pos.needsUpdate=true
  }
  seal.position.set(f.x,3.68,f.z)
  seal.rotation.y=f.yaw
  seal.visible=!gone&&!hidden
  if(listen||phase==='opening'||vault){
   seal.position.y=2.38
   seal.rotation.y=vault?s.launch.angle:Math.atan2(p.x-f.x,p.z-f.z)
   const a=f.yaw+.94
   // Track the pinned bracer with the wolf, independent of the camera.
   if(!broken){
    const loc=point(bones.WristL)
    s.pin={x:loc.x+.67*sin(a),z:loc.z+.67*cos(a)}
   }
  }
  const split=broken?ease(f.dead,0,.85):0
  pieces.forEach((o,i)=>{
   const a=(i+.5)*PI/6
   o.position.set(4*split*cos(a),4*split*sin(a)-split*split*5,split*sin(i)*3)
   o.rotation.x=split*i;o.visible=split<1
  })
  const open=pinned?(listen&&!s.misses?ease(c,0,.72):1):0
  seal.position.x+=1.15*sin(seal.rotation.y)*open
  seal.position.z+=1.15*cos(seal.rotation.y)*open
  seal.scale.setScalar(1-.23*open)
  rays.visible=ring.visible=!broken
  curse.visible=listen
  if(listen)curse.quaternion.copy(curse.parent.getWorldQuaternion(q).invert()).multiply(camera.quaternion)
  pulse.visible=listen||phase==='opening'
  pulse.position.set(p.x,1.15+p.y,p.z);pulse.quaternion.copy(camera.quaternion)
  const beat=c<1.72?1.35:2.35
  pulse.scale.setScalar(listen?.66+min(1.46,Math.abs(c-beat)*2):1.03)
  pulse.material.color.setHex(s.failed?0xf77047:0xffdf75)
  if(intro){
   if(t<6){
    const a=ease(t,2.44,6)
    tmp.copy(start).lerp(end,a*.77);tmp.y+=.22*(1-a);tmp.y+=sin(a*.77*PI)*1.43
    camera.position.copy(tmp).add(v.set(1.23+a*1.85,.36,-1.05+a*2.6));camera.lookAt(tmp)
   }else if(t<13){
    camera.position.set(-2.42+ease(t,6,13)*4,2.61,1.13+ease(t,6,13)*2.9);camera.lookAt(f.x,3.62-.84*ease(t,6,13),f.z)
   }else{
    const a=ease(t,13,20)
    camera.position.set(.55,1.36+2.4*a,3.6+7.86*a);camera.lookAt(0,2.38-.74*a,0)
   }
  }else if(vault){
   const a=s.launch.camera
   camera.position.set(f.x+sin(a)*8.52,3.14,f.z+cos(a)*8.52)
   camera.lookAt(f.x,1.94+.24*p.y,f.z)
  }
 }
}
