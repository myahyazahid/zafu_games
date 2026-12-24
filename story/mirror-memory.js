import * as T from 'three'
import {person} from './people.js'
import {sister} from './sister.js'
import {scar,cuts,ink,flames} from './film-kit.js'
const point=o=>o.getWorldPosition(new T.Vector3())
const {PI,sin,cos}=Math,V=T.Vector3,ease=T.MathUtils.smoothstep
// CS03 · Betrayal. A mask comes off, a memory comes back and the mark changes hands.
export function betrayal(scene,rig,actor,blade,shadow,model,get,captain){
 const Z=person(rig,'zafu'),L=sister(actor,scene,shadow,get),palm=scar(Z),mark=ink(L,0),memory=new T.Group();scene.add(memory)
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
 // The number of lights must not change, or every shader in the hall is built again mid-film.
 const red=new T.PointLight(0xff5624,0,10);red.position.set(0,3,-1);scene.add(red)
 const cage=new T.Group(),door=new T.Group();memory.add(cage,door)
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
 const band=get('cuff');band.scale.setScalar(.62);band.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.setHex(0x3a3340)}});memory.add(band)
 const paw=root.getObjectByName('leg_fl_c'),pelt=root.getObjectByProperty('isSkinnedMesh',true)
 const bind=pelt.skeleton.boneInverses[pelt.skeleton.bones.indexOf(paw)].clone().invert()
 const wound=cuts(pelt,new V().setFromMatrixPosition(bind).add(new V(0,.05,.03)),new V(0,1,0),new V(0,0,1),.17)
 // Fire runs along the joined hands while the mark crosses over.
 const pulse=flames(7,0xff7a5a);scene.add(pulse.mesh);const spark=new T.PointLight(0xff4a24,0,2.6);scene.add(spark)

 const fade=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({transparent:true,color:0x070613,depthWrite:false,depthTest:false}))
 fade.renderOrder=1000;scene.add(fade)
const bump=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
 return (s,camera,dt)=>{
  const f=s.film,l=s.lyra,film=s.phase==='film',eyes=w=>point(w.head).add(new V(0,.08,0))
  // She comes to his side, and turns to him when the Captain asks for a hand.
  const come=film?ease(f,28.9,30.6)*(1-ease(f,40.6,42.4)):0,say=film?bump(f,24,24.4,26.6,27.4):0
  L.follow(l,s.time,dt)
  if(film){
   const walk=bump(f,28.9,29.3,30.2,30.6)+bump(f,40.6,41,42,42.4)
   L.stand(l.x+.82*come,0,l.z+.4*come,l.yaw-.75*come)
   L.play('Idle_Talking_Loop',f+.4,.85*say).play('Walk_Loop',f*1.15,.8*Math.min(1,walk))
  }
  L.end();s.placeCrescent=j=>{j.visible=false}
  blade.visible=!film&&!s.p.evade
  memory.visible=film&&f>=6&&f<23;red.intensity=memory.visible?48:0
  fade.visible=film&&f>11.26&&f<12.02
  const cross=film?ease(f,32.2,37.6):+s.transferred,hot=film?bump(f,31.6,32.4,37.6,39):0
  mark(.42+.58*cross,hot);wound(0);palm(0)
  pulse.mesh.visible=hot>.01;spark.intensity=1.7*hot
  if(!film)return
  // Zafu stands as himself until the Captain draws. He opens his palm to see the scar.
  const own=1-ease(f,40.6,42)
  if(own){
   const show=bump(f,18.3,19,21.2,21.7),give=bump(f,29.8,31.1,38,39.3),shame=bump(f,21,21.8,23.4,24.4)
   Z.begin().play('Idle_Loop',s.time).play('Idle_Talking_Loop',f,.45*bump(f,19.3,19.7,21,21.6)).end(own)
   const both=point(Z.chest).lerp(point(L.chest),.5).add(new V(.02,-.17,-.16))
   Z.hand(0,new V(-.24,1.2,8.6),show,{pole:new V(-.8,-1,.2),fingers:new V(.2,.45,-.85),palm:new V(-.35,.7,.55)}).open(0,show)
   if(give){
    Z.hand(0,both.clone().add(new V(.09,0,.06)),give,{pole:new V(-.1,-1,.7),fingers:new V(-.75,.05,-.6),palm:new V(.1,1,-.15)}).open(0,.9*give).grip(0,.3*give)
    L.hand(0,both.clone().add(new V(-.1,.045,-.05)),give,{pole:new V(-.4,-1,-.4),fingers:new V(.8,-.05,.55),palm:new V(-.1,-1,.15)}).open(0,.8*give).grip(0,.45*give)
   }
   const heart=.8*say;L.hand(1,point(L.chest).add(new V(-.02,-.02,-.24)),heart,{pole:new V(-.4,-1,.3),fingers:new V(.8,.5,.1),palm:new V(-.2,0,1)}).open(1,.6*heart)
   const face=captain(),down=both
   Z.look(face.clone().lerp(point(Z.arms[0][2]),bump(f,18.2,18.8,20.9,21.7)).lerp(new V(0,.2,7.4),shame).lerp(eyes(L),bump(f,24.2,24.8,27.4,28.4)).lerp(down,.8*give),own,.95)
   L.look(face.clone().lerp(eyes(Z),bump(f,18.6,19.4,23,24)).lerp(down,.75*give).lerp(eyes(Z),bump(f,37.6,38.3,39.6,40.4)),1-ease(f,42,43),.95)
   const flinch=hot*.004;Z.bend(Z.chest,.05*hot+flinch*sin(f*37));L.bend(L.chest,.07*hot+flinch*sin(f*41))
   if(f>31){
    const w=point(L.arms[0][2]),e=point(L.arms[0][1]),h=Z.palm(0,.02,.05)
    for(let i=0;i<7;i++){const u=(i/7+f*.45)%1,p=h.clone().lerp(w.clone().lerp(e,.5),ease(f,31.8,37.4)*u);pulse.at(i,p.x,p.y-.02,p.z,.1*sin(PI*u)+.001,.17*sin(PI*u)+.001)}
    pulse.mesh.instanceMatrix.needsUpdate=true;pulse.tick(f,.75*hot);spark.position.copy(h).add(new V(0,.25,-.1))
    palm(.9*(1-cross))
   }else if(f>18&&f<23)palm(.95)
  }
  const at=(x,y,z,X,Y,Z)=>{camera.position.set(x,y,z);camera.lookAt(X,Y,Z)}
  if(f<6)at(s.captain.x+.46+.25*ease(f,1,4.7),2.11,7.74,s.captain.x-.07,2.04-.31*ease(f,2.6,5.4),5.95)
  else if(f<23){
   const burst=ease(f,13.84,14.38)
   const open=ease(f,8.2,10.8)
   cage.position.y=4.28*open
   base.visible=cage.visible=band.visible=f<11.64
   door.visible=f>=11.64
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
    if(f>17){const h=point(paw);wound(.9);at(h.x+.3,h.y+.3,h.z+1.05,h.x,h.y+.05,h.z)}
   }
   else if(f<21.3){
    const h=Z.palm(0);at(-.66,1.62,8.98,h.x,h.y,h.z)
   }else at(-.52+.08*ease(f,21.3,23),1.5,7.72,.02,1.42,9)
  }else if(f<39){
   if(f<28.1)at(-.9-.08*ease(f,23,28),1.5,6.8+.12*ease(f,23,28),-1.44,1.4,8)
   else if(f<30.9)at(-.62,1.72,8.34-.16*ease(f,28.1,30.9),.04,1.84,5.9)
   else if(f<33.6)at(-1.05,1.5,6.2+.3*ease(f,30.9,33.6),-.45,1.22,8.4)
   else{const h=Z.palm(0);at(h.x+.42-.12*ease(f,33.6,38),h.y+.46,h.z-1.05,h.x-.08,h.y+.04,h.z)}
  }else at(2.9-.12*ease(f,39,45),1.7,11.1-.25*ease(f,39,45),.05,1.72,4.43)
  if(fade.visible){fade.material.opacity=1-ease(Math.abs(f-11.64),.08,.38);fade.quaternion.copy(camera.quaternion);fade.position.copy(camera.position);fade.translateZ(-.16)}
 }
}
