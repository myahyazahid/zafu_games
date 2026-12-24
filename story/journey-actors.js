import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {bytesOf} from './bytes.js'
import {height,pending,clamp} from './journey-map.mjs'

const vec=(...p)=>new T.Vector3(...p),world=o=>o.getWorldPosition(vec())
export const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
function aim(bone,end,target,weight){
 const p=world(bone),inv=bone.parent.getWorldQuaternion(new T.Quaternion()).invert()
 const axis=v=>v.sub(p).normalize().applyQuaternion(inv)
 const delta=new T.Quaternion().setFromUnitVectors(axis(world(end)),axis(target.clone()))
 bone.quaternion.slerp(delta.multiply(bone.quaternion),weight)
}
function reach(upper,lower,tip,target,pole,w){
 const p=world(upper),a=p.distanceTo(world(lower)),b=world(lower).distanceTo(world(tip))
 const axis=target.clone().sub(p),d=clamp(axis.length(),Math.abs(a-b)+.001,a+b-.001)
 axis.normalize()
 const along=(a*a-b*b+d*d)/(2*d)
 pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 aim(upper,lower,p.addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along))),w)
 aim(lower,tip,target,w)
}
export async function actors(scene){
 const loader=new GLTFLoader()
 const [g,l,sword]=await Promise.all([heroData,lyraData,crystalData].map(data=>loader.parseAsync(bytesOf(data).buffer,'')))
 const hero=g.scene,lyra=l.scene,mixer=new T.AnimationMixer(hero)
 const H=name=>hero.getObjectByName(name),L=name=>lyra.getObjectByName(name)
 const clips=Object.fromEntries(g.animations.map(a=>[a.name,mixer.clipAction(a)]))
 let last=clips.Idle.play()
 lyra.scale.setScalar(1.55)
 scene.add(hero,lyra)
 const fingers=new T.Object3D()
 fingers.position.set(-.045,-.134,.01);L('ElbowL').add(fingers)
 const parts=[]
 let mat
 sword.scene.getObjectByName('RootNode').traverse(o=>{
  if(o.isMesh){parts.push(o.geometry.clone().applyMatrix4(o.parent.matrix));mat=o.material}
 })
 const blade=new T.Mesh(mergeGeometries(parts),mat)
 blade.geometry.translate(-15.52,-255,0).rotateZ(Math.PI).scale(.0031,.0031,.0031)
 blade.position.set(0,.068,.01);blade.rotation.x=Math.PI/2;mat.metalness=.36
 H('HandR').add(blade)
 const rightFingers=new T.Object3D()
 rightFingers.position.set(.045,-.134,.01);L('ElbowR').add(rightFingers)
 const gold=new T.MeshStandardMaterial({color:0xefbc6c,emissive:0x734015})
 const chain=new T.Group(),link=new T.TorusGeometry(.053,.015,6,12)
 for(let j=0;j<20;j++)chain.add(new T.Mesh(link,gold))
 scene.add(chain)
 const shade=new T.Mesh(new T.CircleGeometry(.48,20),new T.MeshBasicMaterial({color:0x120e22,transparent:true,opacity:.44}))
 shade.rotation.x=-Math.PI/2;scene.add(shade)
 const rest=[...lyra.getObjectsByProperty('isBone',true),...hero.getObjectsByProperty('isBone',true)].map(o=>[o,o.quaternion.clone(),o.position.clone()])
 let staged=false
 return function animate(p,v,dt,t){
  const a=p.action,bridge=v.area===6,c=v.area*75,h=height(c),time=a?.time||0
  if(staged)for(const [o,q,pos] of rest){o.quaternion.copy(q);o.position.copy(pos)}
  staged=v.area===3||bridge
  const next=p.roll>0?clips.DodgeRoll:p.y>0?clips.JumpLand:p.speed>5?clips.Sprint:p.speed>0?clips.Run:clips.Idle
  if(next!==last){last.fadeOut(.13);next.reset().fadeIn(.13).play();last=next}
  if(p.roll>0)next.time=(1-p.roll/.35)*next.getClip().duration
  mixer.update(dt)
  if(staged)for(const [o,q,pos] of rest){q.copy(o.quaternion);pos.copy(o.position)}
  hero.position.set(p.x,height(p.s)+p.y,-p.s);hero.rotation.y=p.face
  shade.position.set(p.x,height(p.s)+.03,-p.s);shade.rotation.x=-Math.PI/2+Math.atan(height(p.s+.5)-height(p.s-.5))
  lyra.visible=staged
  const safe=staged&&!pending(v)&&!a
  chain.visible=staged&&!safe&&!bridge&&time<2.32
  blade.rotation.set(Math.PI/2,0,0)
  const gripParent=bridge?H('Chest'):H('HandR')
  if(blade.parent!==gripParent)gripParent.add(blade)
  if(bridge){blade.position.set(.15,.08,-.16);blade.rotation.set(Math.PI,0,-.72)}
  else blade.position.set(0,.068,.01)
  if(!staged)return
  const grip=ease(time,.32,.95)*(1-ease(time,1.96,2.55))
  const lift=bridge?(safe?1:ease(time,1,1.93)):0,drop=ease(time,1.77,2.32)
  const bend=grip*(1-lift)
  const aside=safe?1:ease(time,1.98,2.68)
  lyra.position.set(aside*1.32,h-(bridge?.58*(1-lift):0)+.045*Math.sin(aside*Math.PI*2)**2,-c+(bridge?.038+.235*lift:.06))
  lyra.rotation.y=aside*-.86
  L('Spine').rotation.x=.04-.12*bend+.018*Math.sin(t*3)
  L('Head').rotation.x=.18-.38*grip
  L('ThighR').rotation.x=-.88*Math.sin(lift*Math.PI)
  L('KneeR').rotation.x=1.1*Math.sin(lift*Math.PI)
  L('ArmR').rotation.x=bridge?-1.2*(1-lift):-.28
  if(aside){
   L('ThighL').rotation.x=.46*Math.sin(aside*2*Math.PI)
   L('ThighR').rotation.x=-L('ThighL').rotation.x
  }
  if(safe)return
  const wrist=vec(-.18,h+(bridge?.81+.32*lift:1.12),-c+(bridge?.31+.18*lift:.44))
  reach(L('ArmL'),L('ElbowL'),fingers,wrist,vec(-.4,-1,0),1-aside)
  if(chain.visible)chain.children.forEach((o,j)=>{
   const k=j/19
   o.position.copy(world(fingers)).lerp(vec(-1.22,h+.04,-c+.23),k)
   o.position.y=Math.max(h+.045,o.position.y-.26*Math.sin(k*Math.PI)-drop*1.12)
   o.rotation.set(0,j%2?1.3:0,.55);o.scale.setScalar(j?1:1.68)
  })
  if(!a)return
  const feet=['L','R'].map(side=>world(H('Foot'+side)))
  H('Hips').position.y-=bend*(bridge?.21:.065)
  H('Chest').rotateX(bridge?.4*bend:.18*bend)
  for(const [j,side] of ['L','R'].entries()){
   reach(H('Thigh'+side),H('Shin'+side),H('Foot'+side),feet[j],vec(0,0,-1),grip)
  }
  const hand=world(fingers)
  reach(H('UpperArmL'),H('ForearmL'),H('HandL'),hand,vec(-1,-1,0),grip)
  const right=vec(.17,h+1.01,-c+.52)
  if(bridge){
   reach(L('ArmR'),L('ElbowR'),rightFingers,vec(.18,wrist.y,wrist.z),vec(.4,-1,0),1-aside)
   right.copy(world(rightFingers))
  }
  if(!bridge){
   right.x-=.105*ease(time,1.1,1.71)
   right.y+=.14*ease(time,1.1,1.71)
  }
  reach(H("UpperArmR"),H("ForearmR"),H("HandR"),right,vec(1,-1,0),grip)
  if(!bridge){
   const q=H('HandR').getWorldQuaternion(new T.Quaternion()).invert()
   const direction=hand.clone().sub(right).normalize().applyQuaternion(q)
   blade.quaternion.slerp(new T.Quaternion().setFromUnitVectors(vec(0,1,0),direction),grip)
  }
  if(bridge){
   // Settle each wrist against its actual contact, including a moving shoulder during the lift.
   for(const [side,tip] of [['L',fingers],['R',rightFingers]]){
    const target=world(H('Hand'+side))
    reach(L('Arm'+side),L('Elbow'+side),tip,target,vec(side==='L'?-.4:.4,-1,0),grip)
   }
  }
  if(TEST_BUILD)a.gap=Math.max(world(fingers).distanceTo(world(H("HandL"))),bridge?world(rightFingers).distanceTo(world(H("HandR"))):0)
 }
}
