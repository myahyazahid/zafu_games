import * as T from 'three'
import motion from '../assets/characters/lyra/runtime/lyra-ual-v03.json'
const {PI,sin,cos}=Math,V=T.Vector3,ease=T.MathUtils.smoothstep
export function betrayal(scene,rig,actor,blade,shadow,model){
 const B={},foot=shadow(),memory=new T.Group()
 actor.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isMesh){o.frustumCulled=false;o.material.side=T.DoubleSide}})
 actor.scale.setScalar(1.55);scene.add(actor,memory)
 const root=model.beast.scene
 memory.add(root)
 root.traverse(o=>{
  if(o.isLight)o.visible=false
  if(!o.isMesh)return
  o.frustumCulled=false
  o.material.roughness=.86
  o.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 wolfBind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wolfBind=position;')
   shader.fragmentShader='varying vec3 wolfBind;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 eye=vec2(abs(wolfBind.x)-.068,wolfBind.y-1.019);
    eye.y-=eye.x*.28;
    float radius=length(eye*vec2(1.,1.76));
    outgoingLight+=vec3(1.8,.125,.024)*(1.-smoothstep(.009,.024,radius))*step(.84,wolfBind.z);
    #include <opaque_fragment>
   `)
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float ash=dot(diffuseColor.rgb,vec3(.25,.65,.1));
    diffuseColor.rgb=vec3(.012,.014,.021)+vec3(.44,.49,.59)*ash;
   `)
  }
 })
 const mixer=new T.AnimationMixer(root)
 const clips=['idle_loop','taunt','walk_loop','run_loop','attack'].map(name=>
  mixer.clipAction(T.AnimationClip.findByName(model.beast.animations,name)).play())
 const shade=shadow()
 shade.scale.set(2.75,4.15,1);memory.add(shade)
 const red=new T.PointLight(0xff5624,48,10);red.position.set(0,3,-1);memory.add(red)
 const wood=new T.MeshStandardMaterial({color:0x873620}),iron=new T.MeshStandardMaterial({color:0x232139})
 const house=new T.Group();memory.add(house)
 const cage=new T.Group(),door=new T.Group();memory.add(cage,door)
 function box(parent,x,y,z,w,h,d,m){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),m)
  o.position.set(x,y,z);parent.add(o);return o
 }
 const base=new T.Group();memory.add(base)
 const bars=model.cage.scene
 bars.scale.set(4.5,2.12,4.5);bars.position.set(0,0,-4.02);cage.add(bars)
 // Separate the fixed metal base so the rising cage clears the crouching animal.
 bars.updateMatrixWorld(true)
 bars.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,idx=g.index,pt=new V(),low=[],high=[]
  const bottom=new T.Mesh(g.clone(),o.material)
  for(let i=0;i<(idx?.count||g.attributes.position.count);i+=3){
   const tri=[i,i+1,i+2].map(j=>idx?idx.getX(j):j)
   const top=Math.max(...tri.map(j=>pt.fromBufferAttribute(g.attributes.position,j).applyMatrix4(o.matrixWorld).y))
   ;(top<.28?low:high).push(...tri)
  }
  bottom.geometry.setIndex(low);g.setIndex(high)
  bottom.matrix.copy(o.matrixWorld);bottom.matrixAutoUpdate=false;base.add(bottom)
 })
 const timber=model.door.scene
 timber.traverse(o=>{if(/collider/i.test(o.name))o.visible=false})
 timber.scale.set(3.02,1.92,2.1);timber.position.set(1.434*3.02,0,6.922*2.1)
 door.add(timber)
 const band=new T.Mesh(new T.TorusGeometry(.32,.085,9,34),new T.MeshStandardMaterial({color:0x080517,roughness:.24}))
 memory.add(band)
 const curse=new T.MeshBasicMaterial({color:0xff7970})
 const orb=new T.Mesh(new T.IcosahedronGeometry(.043),curse)
 scene.add(orb)
 const paw=root.getObjectByName('leg_fl_c')
 const hand=rig.getObjectByName('HandL'),wrist=new T.Object3D()
 wrist.position.set(-.043,-.102,0);B.ElbowL.add(wrist)
 const scar=new T.Group()
 for(let j=-1;j<=1;j++){
  const cut=new T.Mesh(new T.OctahedronGeometry(.009),curse)
  cut.position.x=j*.023;cut.rotation.z=.42;cut.scale.y=5.8-Math.abs(j);scar.add(cut)
 }
 scene.add(scar)
 const motes=new T.InstancedMesh(new T.OctahedronGeometry(.019),curse,22),o=new T.Object3D()
 scene.add(motes);motes.frustumCulled=false
 for(const side of [-1,1]){
  for(let j=0;j<7;j++)box(house,side*(2.05+j*.38),1.91,-.88,.372,3.82,.27,j%3?wood:iron)
  box(house,side*1.98,1.9,-.72,.26,3.8,.38,iron)
 }
 box(house,0,3.64,-.72,5,.42,.5,wood)

 const fade=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({transparent:true,color:0x070613,depthWrite:false,depthTest:false}))
 fade.renderOrder=1000;scene.add(fade)
 const pos=o=>o.getWorldPosition(new V())
 return (s,camera,dt)=>{
  const f=s.film,l=s.lyra,film=s.phase==='film',u=ease(f,24,31)*(1-ease(f,38,41))
  const sample=(frames,cycle,i)=>{
   const n=frames.length,k=(cycle%1)*n,j=Math.floor(k)
   return T.MathUtils.lerp(frames[j][i],frames[(j+1)%n][i],k-j)
  }
  const gait=l.stride/(PI*2),jog=ease(l.speed,3.4,6.6)
  const channel=i=>T.MathUtils.lerp(sample(motion.Idle_Loop,s.time*.32,i),T.MathUtils.lerp(sample(motion.Walk_Loop,gait,i),sample(motion.Jog_Fwd_Loop,gait,i),jog),l.weight)
  actor.position.set(l.x,Math.max(-.028,(channel(0)-.87)*.63),l.z);actor.rotation.y=l.yaw
  B.Head.rotation.set(.13*sin(s.time),.27*sin(s.time*.77),-.18*u)
  for(const [id,k] of [['L',-1],['R',1]]){
   const i=k<0?1:5
   B['Thigh'+id].rotation.x=channel(i)*.86
   B['Knee'+id].rotation.x=channel(i+1)*.87
   B['Arm'+id].rotation.set(channel(i+2)*.8-.12-(k<0?1.42*u:0),0,-k*.16)
   B['Elbow'+id].rotation.x=channel(i+3)*.74-.25*u
  }
  foot.position.set(l.x,.021,l.z);foot.scale.setScalar(1.58)
  s.placeCrescent=j=>j.position.copy(pos(B.Spine)).add(new V(.168*sin(l.yaw),.22,.168*cos(l.yaw)))
  blade.visible=!film&&!s.p.evade
  memory.visible=film&&f>=6&&f<23
  motes.visible=orb.visible=film&&f>31&&f<40
  scar.visible=s.transferred||film&&f>16
  if(scar.visible){
   scar.position.copy(f>=38?pos(wrist):pos(hand))
   scar.position.z+=.044;scar.scale.setScalar(.95);scar.quaternion.copy(camera.quaternion)
  }
  fade.visible=film&&f>11.26&&f<12.02
  if(!film)return
  const at=(x,y,z,X,Y,Z)=>{camera.position.set(x,y,z);camera.lookAt(X,Y,Z)}
  if(f<6)at(s.captain.x+.46+.25*ease(f,1,4.7),2.11,7.74,s.captain.x-.07,2.04-.31*ease(f,2.6,5.4),5.95)
  else if(f<23){
   const burst=ease(f,13.84,14.38)
   const open=ease(f,8.2,10.8)
   cage.position.y=4.28*open
   base.visible=cage.visible=band.visible=f<11.64
   house.visible=door.visible=!cage.visible
   door.position.set(0,.058,-.58+.21*burst)
   door.rotation.x=burst*PI*.495
   band.position.set(0,1.74+4.28*open,-1.67)
   // Absolute film clock keeps the imported tracks in sync after skips or slow frames.
   const walk=ease(f,9.98,10.35)*(1-ease(f,11.6,11.94))
   const bite=ease(f,13.15,13.44)*(1-ease(f,14.12,14.47))
   const run=ease(f,11.96,12.44)*(1-ease(f,15,15.48))*(1-bite)
   const howl=1-ease(f,7.74,8.13)
   const times=[f,Math.max(0,f-6),f-9.98,f-11.96,Math.max(0,f-13.15)]
   const weights=[1-walk-bite-run-howl,howl,walk,run,bite]
   clips.forEach((a,i)=>{
    a.time=Math.max(0,times[i])%a.getClip().duration
    a.weight=Math.max(0,weights[i])
   })
   mixer.update(0)
   const z=cage.visible?-4.12+1.91*ease(f,10,11.95):
    -8.65+5.97*ease(f,11.98,13.83)+3.55*ease(f,13.82,15.52)
   const ground=cage.visible ? .11 : .012+.166*ease(f,14.5,15.24)
   root.position.set(0,ground,z)
   shade.position.set(0,ground+.019,z)
   root.scale.setScalar(1.53)
   if(f<19){
    if(f<11.64)at(.55-.53*open,1.34,4.47-1.21*open,0,1.28,-1);else if(f<13.88)at(-3.13,1.08,-1.36,0,1.36,z+.82);else at(.37,1.3,5.07,0,1.46,0)
    const h=pos(paw)
    scar.position.copy(paw.localToWorld(new V(.018,.073,.14)));scar.scale.setScalar(1.43)
    if(f>17)at(h.x+.34,h.y+.46,h.z+1.36,h.x,h.y,h.z)
    scar.quaternion.copy(camera.quaternion)
   }
   else {const h=pos(hand);at(h.x-.36,h.y+.16,h.z+.51,h.x,h.y,h.z);scar.quaternion.copy(camera.quaternion)}
  }else if(f<39){
   orb.position.copy(pos(hand)).lerp(pos(wrist),ease(f,32,38));orb.position.y+=.41*sin(PI*ease(f,32,38))
   for(let i=0;i<22;i++){
    const k=i*.0455,a=s.time*6+i*1.73
    o.position.copy(orb.position);o.position.x+=.15*k*cos(a);o.position.y+=.18*k*sin(a);o.position.z+=.16*k*cos(2*a)
    o.scale.set(.6,1.8,1);o.rotation.z=a;o.updateMatrix();motes.setMatrixAt(i,o.matrix)
   }
   motes.instanceMatrix.needsUpdate=true
   at(-.92,1.52,5.02+.84*u,-.54,1.2,8.13)
  }else at(2.69,1.55,10.58,0,1.92,4.43)
  if(fade.visible){fade.material.opacity=1-ease(Math.abs(f-11.64),.08,.38);fade.quaternion.copy(camera.quaternion);fade.position.copy(camera.position);fade.translateZ(-.16)}
 }
}
