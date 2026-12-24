import * as T from 'three'
import {unpack,create,motions} from './village-cast.js'
import {person} from './people.js'
import {wear} from './film-kit.js'
const {PI,sin,cos}=Math
const V=T.Vector3,Q=T.Quaternion,min=Math.min,max=Math.max
const point=o=>o.getWorldPosition(new V())
export async function mirrorCast(scene,shadow,get){
 const [blade,shield,guard,elite,boss,ghost,venetian]=await Promise.all([...guardData,...castData,relics.king,relics.king,relics.mask].map(unpack))
 const bank=[blade,shield],clips=motions()
 const make=(body,i,special=false)=>create(body,i,bank,clips,scene,shadow,special)
 const pair=[make(guard,0),make(elite,1)]
 for(const g of [boss,ghost]){
  g.scene.rotation.y=PI
  g.scene.traverse(o=>{if(o.isMesh&&['helmet','plume'].includes(o.material.name))o.visible=false})
  g.scene.updateMatrixWorld(true)
 }
 const K=person(boss.scene,'king',{rest:true})
 const captain=make(boss,0,true),echo=make(ghost,0,true)
 captain.gear[1].mount.traverse(o=>{
  if(o.isMesh){
   o.material.color.setHex(0xcbdaf8)
   o.material.emissive.setHex(0x262f49)
   o.material.metalness=.42;o.material.roughness=.25
  }
 })
 const medal=get('sun'),mask=new T.Group();medal.scale.setScalar(.19/K.root.getWorldScale(new V()).y*K.root.scale.y);wear(K,K.chest,medal,.12);scene.add(mask)
 mask.add(venetian.scene)
 venetian.scene.scale.setScalar(.202)
 venetian.scene.traverse(o=>{if(o.isMesh){o.material.side=T.DoubleSide;o.material.roughness=.49}})
 const ice=new T.MeshBasicMaterial({color:0x77dfff,transparent:true,opacity:.28,depthWrite:false,blending:T.AdditiveBlending})
 echo.root.traverse(o=>{if(o.isMesh)o.material=ice})
 const shards=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({color:0xe5eaff,emissive:0x685030,roughness:.19}),24)
 shards.frustumCulled=false;scene.add(shards)
 const fragment=new T.Object3D(),impactPoint=new T.Vector3()
 const hidden={hidden:true,dead:2}
 const v=new T.Vector3(),ease=T.MathUtils.smoothstep
 function draw(s,dt,camera){
  pair.forEach((draw,i)=>draw(s.cast[i],dt,s,camera))
  const f=s.stage<2?s.captain:s.cast[2]
  captain(f,dt,s,camera)
  const {root,gear,head}=captain
  const t=s.film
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
   // Until he draws, he stands and talks like a man who has done this before.
   const talk=ease(t,28.2,28.7)*(1-ease(t,30.2,31))
   K.begin().play('Idle_Loop',s.time).play('Idle_Talking_Loop',s.time,.6*talk).play('Sword_Idle',s.time,ease(t,38.2,39.6)).end(neutral)
   root.position.y*=1-neutral;head.getWorldPosition(v)
   if(s.phase==='film')K.look(new V(0,1.5,9).lerp(new V(-.7,1.35,8.4),ease(t,24,25)*(1-ease(t,37.5,38.5))),neutral*(1-.6*ease(t,3.2,3.9)*(1-ease(t,4.9,5.7))),.7)
  }
  root.updateMatrixWorld(true)
  mask.visible=root.visible&&t<6
  if(mask.visible){
   head.getWorldPosition(mask.position)
   const reach=ease(t,.72,2.12),pull=ease(t,2.17,3.26),down=ease(t,3.19,5.6)
   mask.position.add(v.set(-.12*pull-.11*down,.117-.14*pull-.38*down,.198+.29*pull).applyQuaternion(root.quaternion))
   mask.rotation.set(.43*down,f.yaw-.32*pull,.12*down)
   if(s.phase==='film'){
    // Fingers close on the cheek of the mask before it moves.
    const q=mask.quaternion,grip=new V(-.12,-.2,.05).applyQuaternion(q),open=.2*(1-ease(t,1.4,2.05))
    const goal=mask.position.clone().add(grip).add(new V(-open,-open*.4,open).applyQuaternion(root.quaternion))
    K.hand(1,goal,reach,{pole:new V(-.7,-1,.2).applyQuaternion(root.quaternion),fingers:new V(.35,.93,.05).applyQuaternion(q),palm:new V(.75,-.2,-.6).applyQuaternion(q)}).grip(1,.75*ease(t,1.75,2.17)*reach)
    mask.position.lerp(point(K.arms[1][2]).sub(grip),ease(t,2.1,2.17))
   }
  }
  // Then give me your hand.
  if(s.phase==='film'&&t>28&&t<39){
   const k=ease(t,28.3,29.5)*(1-ease(t,37,38.6)),q=root.quaternion
   K.hand(1,root.localToWorld(v.set(-.3,1.5,1.15)).clone(),k,{pole:new V(-.5,-1,-.1).applyQuaternion(q),fingers:new V(.1,.1,1).applyQuaternion(q),palm:new V(.1,1,0).applyQuaternion(q)}).open(1,.8*k)
  }
  const e=s.echo
  echo(e||hidden,dt,s,camera)
  if(e){
   echo.root.position.x-=1.04*cos(e.yaw)*Math.min(1,e.wind*4)
   ice.opacity=.21+.19*(1-e.wind/.68)
  }
 }
 return Object.assign(draw,{eyes:()=>point(K.head).add(new V(0,.1,0))})
}
