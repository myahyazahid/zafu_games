import {releaseEffect} from './village-release.js'
import {wolfMotion} from './wolf-motion.js'
import * as T from 'three'
import {loadWolf,makeWolf} from './wolf.js'
const {PI,sin,cos,min,max}=Math
const smooth=T.MathUtils.smoothstep
export async function wolfArt(scene,mesh,shadow,model=null,slot=-1){
 const chapterArt=!!model
 model??=await loadWolf()
 const {root}=makeWolf(scene,model)
 const bone=name=>root.getObjectByName(name)
 const coat=bone('Wolf').material
 const blend={value:0},night={value:0},paint=coat.onBeforeCompile
 coat.customProgramCacheKey=()=>'hunt-coat'
 coat.onBeforeCompile=shader=>{
  paint(shader)
  shader.uniforms.bond=blend;shader.uniforms.night=night
  shader.fragmentShader='uniform float bond,night;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 silver=vec3(.49,.56,.62)*(.12+sqrt(max(l,0.))*.91);
    vec3 rim=vec3(.03,.22,.19)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    outgoingLight=mix(outgoingLight,silver+rim+vec3(.66,.43,.1)*face*violet,bond);
    // The wolf of chapter 2: gray sides, a dark back and amber eyes. No jewel, no other colour.
    vec3 fur=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
    float shade=dot(fur,vec3(.33)),back=smoothstep(.72,1.18,rest.y)*(1.-face);
    fur=vec3(.96,1.,1.06)*(shade*1.55+.012)*mix(1.,.36,back)+totalEmissiveRadiance;
    outgoingLight=mix(outgoingLight,fur+vec3(1.35,.62,.06)*face*violet+rim*.25,night);
    #include <opaque_fragment>`)
 }
 const base=shadow()
 const mist=slot===-1&&chapterArt?releaseEffect(scene):null
 const facePos=new T.Vector3(),dull=new T.Color(0x7d7488)
 const jewel=mesh(scene,new T.TorusGeometry(.125,.031,7,24,4.82),0xffdc65)
 const smoke=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0x95fff1}),28)
 smoke.frustumCulled=false;scene.add(smoke)
 const dot=new T.Object3D()
 const animate=wolfMotion(root)
 // The gray wolf wears nothing. Black smoke stands on his shoulder as long as the curse holds him.
 function gray(s,w,dt,camera){
  jewel.visible=false
  const curse=w.curse||0,fade=w.fade||0,busy=w.wind||w.swing||w.stun||s.phase==='contact'
  // The curse dulls his fur. It clears when he is free.
  coat.color.setHex(0xffffff).lerp(dull,Math.min(1,curse)*.85);coat.emissive.setHex(0x8d5cc0);coat.emissiveIntensity=(w.flash||0)*3+(w.wind?.1*curse:0)
  coat.transparent=fade>0;coat.opacity=1-fade;base.visible=fade<.6
  if(w.stance===2&&!w.swing){
   // His hind leg shakes under him.
   const k=w.recover?1:.55;bone('HindL').rotation.x+=.09*k*sin(s.time*34);bone('HindLLower').rotation.x-=.13*k*sin(s.time*34+.6);root.position.y-=.015*k
  }
  if(!mist)return
  if(curse>.05&&(busy||curse>1||s.phase==='duel')){
   bone('Chest').getWorldPosition(facePos);mist({x:facePos.x,z:facePos.z,freed:true,fall:s.phase==='contact'?1.2*(1-curse)+.2:.16+(.34*s.time%.38)},camera,true)
  }else mist({},camera,false)
 }
 return function draw(s,dt,camera,lean){
  const {p,time,foes,shot,phase}=s
  const w=slot<0?s.wolf||s.cross||foes.find(f=>f.role==='wolf'&&!f.shadow):foes.find(f=>f.shadow&&!f.breed&&f.slot===slot)
  smoke.visible=false
  root.visible=base.visible=jewel.visible=!!w&&!(w.dead>.68)
  if(mist&&!root.visible)mist({},camera,false)
  if(!root.visible)return
  const plain=!!s.chapter?.cursed
  const t=plain?0:phase==='recognition'?s.recognition||0:s.bond?3:0
  const bow=smooth(t,.34,.92)*(1-smooth(t,1.38,2.18))
  const scale=plain?1.12:w.shadow?max(.01,.83*(1-smooth(w.dead,.27,.69))):1.24-.37*smooth(t,.4,1.9)
  const leap=animate(w,dt,time,t,scale),yaw=root.rotation.y
  root.position.set(w.x,.012+(w.floor||0),w.z);root.rotation.z=w.shadow?smooth(w.dead,0,.41)*1.45:0;root.scale.setScalar(scale)
  base.position.set(w.x,.023+(w.floor||0),w.z);base.scale.setScalar(scale*3.5-leap*.62)
  blend.value=smooth(t,.36,1.74);night.value=+plain
  if(plain)return gray(s,w,dt,camera)
  coat.color.setHex(w.shadow?0x97779d:0xffeade)
  coat.emissive.setHex(t?0x23484a:0x342435)
  coat.emissiveIntensity=t?.62:.56+w.flash*6
  if(mist&&!s.bond&&(t||w.wind||w.swing)){
   bone('Head').getWorldPosition(facePos)
   mist({x:facePos.x,z:facePos.z,freed:true,fall:t||.16+(.34*time% .38)},camera,true)
  }
  else if(mist)mist({},camera,false)
  const transfer=smooth(t,1,1.68)
  jewel.visible=!!t||!!s.chapter?.forest&&!w.shadow
  jewel.position.set(w.x+.82*sin(yaw),1.03-.35*bow,w.z+.82*cos(yaw))
  if(!t&&s.chapter?.forest){
   bone('Neck').localToWorld(jewel.position.set(0,-.38,.31))
  }
  jewel.position.x+=(p.x-jewel.position.x)*transfer
  jewel.position.z+=(p.z-jewel.position.z)*transfer
  jewel.position.y+=((p.floor||0)+p.y+1.42-jewel.position.y)*transfer+sin(transfer*PI)*1.05
  if(s.crescentSocket){
   s.crescentSocket.getWorldPosition(jewel.position)
   jewel.position.y+=.04
   jewel.position.x-=sin(p.yaw)*.145
   jewel.position.z-=cos(p.yaw)*.145
  }
  s.placeCrescent?.(jewel)
  jewel.quaternion.copy(camera.quaternion);jewel.rotateZ(.8+min(t,1.68)*2)
  jewel.scale.setScalar(1+sin(transfer*PI)*.33-.6*smooth(t,1.7,2.23))
  if(t&&t<2.25||w.rush){
   smoke.visible=!lean
   if(!lean){
    for(let i=0;i<28;i++){
     const a=i*2.4+time*4,h=(i/28+time*.9)%1
     dot.position.set(w.x+sin(a)*(1-h*.5),h*2.6+(w.floor||0),w.z+cos(a)*(1-h*.5))
     dot.scale.set(.035,.18*(1-h),.035);dot.rotation.z=.8*sin(a);dot.updateMatrix()
     smoke.setMatrixAt(i,dot.matrix)
    }
    smoke.instanceMatrix.needsUpdate=true
   }
  }
 }
}
