import * as T from 'three'
import {makeFighter} from './blade-fighter.js'
import {edge} from './village-effects.js'
import {Line2} from 'three/addons/lines/Line2.js'
import {LineGeometry} from 'three/addons/lines/LineGeometry.js'
import {LineMaterial} from 'three/addons/lines/LineMaterial.js'
import {sister} from './sister.js'
import {ink} from './film-kit.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {PI,sin,cos,max,min}=Math,V=T.Vector3,ease=T.MathUtils.smoothstep
export function ritual(scene,shadow,shade,guardian,hook,lyra,hero,get){
 const group=new T.Group(),pivot=new T.Group(),base=shadow()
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
 const emblem=get('sun');emblem.scale.setScalar(3.9);seal.add(emblem)
 let gold;emblem.traverse(o=>{if(o.isMesh)gold=o.material=o.material.clone()});gold.emissive.setHex(0x6a3208);gold.emissiveIntensity=.9
 const pieces=[]
 for(let j=0;j<12;j++){
  const arc=new T.Mesh(new T.TorusGeometry(1.4,.12,7,9,PI/6-.032),gold);seal.add(arc)
  arc.rotation.z=j*PI/6;pieces.push(arc)
 }
 const lamp=new T.PointLight(0xff661e,18,6);scene.add(lamp)
 const L=sister(lyra.scene,scene,shadow,get),burn=ink(L,0)
 const wrist=()=>point(L.arms[0][2]).lerp(point(L.arms[0][1]),.2)
 const mark=glow(scene,0xff4e17,.27)
 const cord=Array.from({length:3},(_,j)=>{
  const thread=new Line2(new LineGeometry(),new LineMaterial({color:j?0xff5840:0xffde92,worldUnits:true,linewidth:j?.007:.013,transparent:true,opacity:j?.52:.86,depthWrite:false,blending:T.AdditiveBlending}))
  thread.frustumCulled=false;scene.add(thread);thread.points=new Float32Array(46*3);return thread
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
   bones.Head.rotateZ(-.36*(1-ease(t,6.4,8))+.62*ease(t,6.4,8)*(1-ease(t,13,16)))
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
  const at={x:-6.6+4.92*ease(distance,0,.53),z:7.64-33*distance,yaw:2.49+.65*ease(distance,0,.53)}
  const lift=intro?1-ease(t,3,8):listen?ease(c,0,.6):phase==='opening'?1:vault?1-ease(c,0,1):0,heart=point(bones.Chest)
  L.follow(at,time,dt)
  if(run)L.play('Jog_Fwd_Loop',distance*7.6*L.length('Jog_Fwd_Loop'),run)
  L.end()
  if(!gone){
   // The thread drags her marked arm toward the stone. She leans away and holds it with the other hand.
   const pull=intro?1-.55*ease(t,3,8)+.55*ease(t,13.2,14.4)*(1-ease(t,17,18.6)):Math.max(.25,lift),tug=.012*sin(time*23)*pull
   L.bend(L.chest,-.14*pull,0,0).look(heart,.9,1.1)
   const f=heart.clone().sub(point(L.chest)).setY(0).normalize(),s=new V(f.z,0,-f.x),from=point(L.chest)
   const goal=from.clone().addScaledVector(f,.4+tug).addScaledVector(s,.08).add(new V(0,.1+.1*pull,0))
   L.hand(0,goal,pull,{pole:s.clone().add(new V(0,-1,0)),fingers:f.clone().add(new V(0,.35,0)),palm:s.clone().negate()}).open(0,.7*pull)
   L.hand(1,point(L.arms[0][1]).lerp(point(L.arms[0][2]),.45).addScaledVector(s,-.05).add(new V(0,-.04,0)),pull,{pole:s.clone().negate().add(new V(0,-1,0)),fingers:s.clone().addScaledVector(f,.5),palm:f.clone().multiplyScalar(.4).add(new V(0,1,0))}).grip(1,.7*pull)
  }
  burn(1,broken?0:.35+.65*lift)
  const start=wrist(),end=heart
  mark.position.copy(start);mark.visible=!broken
  s.placeCrescent=j=>{j.visible=false}
  for(let j=0;j<cord.length;j++){
   const line=cord[j],pos=line.points
   line.visible=!broken&&!hidden
   line.material.opacity=intro?.9-j*.21:.28-j*.08
   for(let i=0;i<46;i++){
    const a=i/45,b=sin(a*PI)
    tmp.lerpVectors(start,end,a)
    pos.set([tmp.x+.15*b*cos(a*19+time*3+j),tmp.y+b*(1.43+.16*sin(time*4+i*.48+j)),tmp.z],i*3)
   }
   // The first shot looks along the thread from beside it, so it has to be finer there.
   line.material.linewidth=(j?.007:.013)*(intro?.3+.7*ease(t,2.6,4):1)
   line.geometry.setPositions(pos)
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
   o.rotation.x=split*i;o.visible=split>0&&split<1
  })
  const open=pinned?(listen&&!s.misses?ease(c,0,.72):1):0
  seal.position.x+=1.15*sin(seal.rotation.y)*open
  seal.position.z+=1.15*cos(seal.rotation.y)*open
  seal.scale.setScalar(broken?1:1.6-.8*open)
  emblem.visible=!broken
  curse.visible=listen
  if(listen)curse.quaternion.copy(curse.parent.getWorldQuaternion(q).invert()).multiply(camera.quaternion)
  pulse.visible=listen||phase==='opening'
  pulse.position.set(p.x,1.15+p.y,p.z);pulse.quaternion.copy(camera.quaternion)
  const beat=c<1.72?1.35:2.35
  pulse.scale.setScalar(listen?.66+min(1.46,Math.abs(c-beat)*2):1.03)
  pulse.material.color.setHex(s.failed?0xf77047:0xffdf75)
  if(intro&&!s.waiting){
   if(t<6){
    const a=ease(t,2.44,6)
    tmp.copy(start).lerp(end,a*.77);tmp.y+=.22*(1-a);tmp.y+=sin(a*.77*PI)*1.43
    camera.position.copy(tmp).add(v.set(1.23+a*1.85,.36,-1.05+a*2.6).multiplyScalar(.52+.48*ease(t,1.7,3)));camera.lookAt(tmp)
   }else if(t<8.8){
    // The face first. The light comes up under the stone.
    const h=point(bones.Head),u=ease(t,6,8.8)
    camera.position.set(h.x-.75+.3*u,h.y-.62,h.z+2.5-.35*u);camera.lookAt(h.x,h.y-.06,h.z)
    lamp.position.set(h.x+.7,h.y-.5,h.z+1.3);lamp.intensity=11*ease(t,6,7.2)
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
