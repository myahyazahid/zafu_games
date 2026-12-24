import * as T from 'three'
export function ruinFX(scene,player,shade){
 const hand=player.getObjectByName('HandL')
 const mat=new T.MeshBasicMaterial({color:0xffc75a})
 function mark(group,scale){
  const sigil=new T.Group()
  for(const [x,y,l,r] of [[0,0,.82,-.34],[.09,.02,.41,.88],[-.14,-.08,.33,.97]]){
   const m=new T.Mesh(new T.BoxGeometry(.07,l,.046),mat)
   m.rotation.z=r;m.position.set(x,y,0);sigil.add(m)
  }
  group.add(sigil);sigil.scale.setScalar(scale)
  return sigil
 }
 mark(scene,1).position.set(-3.75,1.65,100.55)
 const palm=mark(scene,.21)
 const glow=new T.PointLight(0xff9f38,0,7)
 scene.add(glow)
 const pulse=new T.Sprite(new T.SpriteMaterial({map:shade,color:0x7ee9ff,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
 const bolt=new T.Mesh(new T.CylinderGeometry(.024,.067,1.6,6).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0xb0fbff}))
 scene.add(pulse,bolt)
 const animal=scene.getObjectByName('Wolf')
 const outline=animal.clone()
 outline.skeleton=animal.skeleton
 outline.material=new T.MeshBasicMaterial({color:0x69fff0,side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 outline.material.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normal*.022;')}
 animal.parent.add(outline)
 return (s,camera)=>{
  const f=s.foes.find(a=>a.role==='caster'&&a.hp)
  pulse.visible=!!f?.wind
  if(pulse.visible){
   pulse.position.set(f.x,1.35,f.z)
   pulse.scale.setScalar(.38+1.48*(1-f.wind/f.duration))
  }
  bolt.visible=!!s.shot
  if(s.shot){
   bolt.rotation.y=s.shot.yaw
   bolt.position.set(s.shot.x,1.17,s.shot.z)
  }
  palm.visible=s.scar>0
  if(palm.visible){
   hand.getWorldPosition(palm.position)
   palm.quaternion.copy(camera.quaternion)
  }
  glow.position.set(-3,1.7,101)
  glow.intensity=s.scar*8
  outline.visible=!!s.arc||s.wolf.rush>0
  outline.material.opacity=s.arc?.19+.44*Math.sin(Math.PI*s.arc.t/.59):.62
 }
}
