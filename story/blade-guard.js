import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {unzlibSync} from 'three/addons/libs/fflate.module.js'
import {bytesOf} from './bytes.js'

const {min,max,sin,cos,atan2}=Math
const attacks={
 sweep:['1H_Melee_Attack_Slice_Horizontal',.232],
 cleave:['1H_Melee_Attack_Stab',.47],
 chop:['1H_Melee_Attack_Chop',.612],
 crush:['1H_Melee_Attack_Jump_Chop',.59],
 bash:['Block_Attack',.46]
}

export async function ashGuard(scene,shadow,ranged=null){
 const loader=new GLTFLoader()
 const bank=await Promise.all((ranged||guardData).map(data=>{
  if(!data)return null
  const b=unzlibSync(bytesOf(data))
  return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 }))
 const units=[]
 function create(index,role,tint){
  const root=bank[index].scene,base=shadow()
  root.name='Ash '+role
  const skins=[]
  root.traverse(o=>{if(o.isSkinnedMesh)skins.push(o)})
  const skin=skins[0],mat=skin.material
  // All pieces share the atlas and skin. Keep rigid hats parented to the head.
  skin.geometry=mergeGeometries(skins.map(o=>o.geometry))
  for(const piece of skins.slice(1))piece.removeFromParent()
  skin.frustumCulled=false
  mat.color.setHex(tint)
  root.getObjectByName('head').scale.multiplyScalar(.59)
  mat.roughness=.72
  const socket=side=>root.getObjectByName('handslot'+side)
  const weapon=bank[index+3].scene.children[0].clone()
  weapon.material=mat
  weapon.name=role+' weapon'
  socket('r').add(weapon)
  if(index===0){
   const shield=bank[7].scene.children[0].clone()
   shield.material=mat;socket('l').add(shield)
  }
  if(index===2){
   // KayKit's ranged slot points along local X, the crossbow along Z.
   weapon.rotation.y=Math.PI/2
   const quiver=bank[8].scene.children[0].clone()
   quiver.material=mat
   root.getObjectByName('chest').add(quiver)
   quiver.position.set(.16,.11,-.3);quiver.rotation.z=.4
  }
  scene.add(root)
  const mixer=new T.AnimationMixer(root)
  const clips=Object.fromEntries(bank[0].animations.map(c=>[c.name,mixer.clipAction(c)]))
  let last,active,phase=0,hit=0,x,z,yaw,reaction=0,finish=0
  function play(key,pos,dt){
   const action=clips[key]
   if(action!==active){
    active?.fadeOut(.08)
    action.reset().setLoop(T.LoopOnce,1)
    if(active)action.fadeIn(.078)
    action.play()
    action.paused=true
    active=action
   }
   action.time=min(.99999,max(0,pos))*action.getClip().duration
   mixer.update(dt)
  }
  units.push({role,root,base,pose(f,dt,s,camera){
   if(last!==f){
    last=f;x=f.x;z=f.z;yaw=f.yaw;phase=hit=reaction=finish=0
    mixer.stopAllAction();active=null
   }
   // The simulation stops on victory. Finish the last collapse on the render clock.
   if(s.result&&!f.hp)finish+=dt
   const dead=f.dead+finish
   const flash=max(0,f.flash-dead)
   const dx=f.x-x,dz=f.z-z,travel=Math.hypot(dx,dz)
   x=f.x;z=f.z
   const along=dx*sin(f.yaw)+dz*cos(f.yaw),cross=dx*cos(f.yaw)-dz*sin(f.yaw)
   yaw+=atan2(sin(f.yaw-yaw),cos(f.yaw-yaw))*(1-Math.exp(-dt*19))
   root.rotation.y=yaw+(index===1&&(f.wind||f.swing)?.21:0)
   root.position.set(x,0,z)
   const scale=ranged?1.12:s.chapter?(index===0?.86:.91):index===0?1.23:index===1?1.14:1.06
   root.scale.set(scale*.89,scale*1.1,scale*.89)
   base.position.set(x,.024,z);base.scale.setScalar(2.4*scale)
   phase=(phase+travel/(along<0?1.24:2.18))%1
   if(f.flash>hit)reaction=.27
   hit=f.flash;reaction=max(0,reaction-dt)
   const progress=f.wind?1-f.wind/f.duration:1-f.swing/.32
   const [strike,contact]=attacks[f.action]||attacks.sweep
   if(index===2)weapon.rotation.y=Math.PI/2+(f.wind||f.swing?Math.atan2(.45,max(1.4,f.aimRange||6)):0)
   if(!f.hp)play(index===1?'Death_B':'Death_A',dead/.74,dt)
   else if(f.stun||reaction&&!f.wind&&!f.swing)play(f.seq%2?'Hit_A':'Hit_B',f.stun?min(.65,.28+(.72-f.stun)*.72):1-reaction/.27,dt)
   else if(index===2&&(f.wind||f.swing||f.reload)){
    if(f.wind)play('2H_Ranged_Aiming',min(1,progress*1.55),dt)
    else if(f.swing)play('2H_Ranged_Shoot',progress,dt)
    else play('2H_Ranged_Reload',1-f.reload/.55,dt)
   }else if(f.wind||f.swing){
    play(strike,f.wind?progress*contact:contact+(1-contact)*progress,dt)
   }else if(travel>.0001)play(Math.abs(cross)>Math.abs(along)?cross>0?'Running_Strafe_Left':'Running_Strafe_Right':along<0?'Walking_Backwards':'Running_A',phase,dt)
   else play('Idle_Combat',(s.time*.69+index*.31)%1,dt)
   const vx=camera.position.x-s.p.x,vz=camera.position.z-s.p.z
   const k=((x-s.p.x)*vx+(z-s.p.z)*vz)/(vx*vx+vz*vz)
   const occluded=!ranged&&k>.08&&k<1.15&&Math.hypot(x-s.p.x-k*vx,z-s.p.z-k*vz)<.9
   mat.transparent=occluded||dead>.68;mat.depthWrite=!mat.transparent
   base.scale.multiplyScalar(1-T.MathUtils.smoothstep(dead,.65,.98))
   mat.opacity=occluded?.16:1-T.MathUtils.smoothstep(dead,.68,.98)
   mat.emissive.setHex(flash?0xffc789:index===2?0x40cfff:0xff792c)
   mat.emissiveIntensity=flash?flash*2.15:f.wind&&f.hp?.009+progress*.048:.002
  }})
 }
 if(!ranged){
  create(0,'stalker',0xffd9b5)
  create(1,'raider',0xffd6ae)
 }
 create(2,'caster',0xcbdeff)
 const arrow=bank[6].scene.children[0].clone()
 arrow.material=new T.MeshBasicMaterial({color:0x99edff})
 arrow.rotation.order='YXZ';arrow.rotation.x=Math.PI/2
 arrow.scale.setScalar(1.55)
 scene.add(arrow)
 return function draw(s,dt,camera){
  for(const unit of units){
   const f=s.foes.find(f=>f.role===unit.role)
   unit.root.visible=unit.base.visible=!!f&&f.dead<.98
   if(unit.root.visible)unit.pose(f,dt,s,camera)
  }
  arrow.visible=!!s.shot
  if(s.shot){
   arrow.position.set(s.shot.x,1.17,s.shot.z)
   arrow.rotation.y=s.shot.yaw
  }
 }
}
