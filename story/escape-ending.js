import * as T from 'three'
import motion from '../assets/characters/lyra/runtime/lyra-ual-v03.json'
import {edge} from './escape-route.mjs'
const V=T.Vector3,{PI,sin,cos,min,max}=Math,{smoothstep:ease,lerp}=T.MathUtils
const point=o=>o.getWorldPosition(new V())
function turnToward(bone,child,goal,weight){
 const origin=point(bone),q=bone.parent.getWorldQuaternion(new T.Quaternion())
 const d=new T.Quaternion().setFromUnitVectors(point(child).sub(origin).normalize(),goal.clone().sub(origin).normalize())
 d.premultiply(q.clone().invert()).multiply(q)
 bone.quaternion.slerp(d.multiply(bone.quaternion),weight)
}
function seat(root,upper,knee,amount){
 for(const side of ['L','R']){
  root.getObjectByName(upper+side).rotateX(-1.51*amount)
  root.getObjectByName(knee+side).rotateX(1.49*amount)
 }
}
export function epilogue(scene,shadow,player,ly,blade){
 const B=n=>ly.getObjectByName(n),P=n=>player.getObjectByName(n)
 const foot=shadow(),ls=B('ArmL'),le=B('ElbowL'),hand=new T.Object3D()
 hand.position.set(-.035,-.133,0);le.add(hand)
 const grip=new T.Object3D();grip.position.y=.069;P('HandR').add(grip)
 scene.add(ly);ly.scale.setScalar(1.55)
 ly.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.material.side=T.DoubleSide}})
 const iris={value:0}
 // Paint the brief eclipse in rest-mesh coordinates so it follows skinning.
 ly.traverse(o=>{
  if(!o.isMesh)return
  o.material.onBeforeCompile=shader=>{
   shader.uniforms.blink=iris
   shader.vertexShader='varying vec3 restLy;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n restLy=position;')
   shader.fragmentShader='uniform float blink;varying vec3 restLy;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float r=length((restLy.xy-vec2(.019,.914))*vec2(1.,1.06));
    float ring=1.-smoothstep(.001,.0025,abs(r-.0044));
    vec3 eye=vec3(.013,.002,.028)+vec3(.68,.11,1.48)*ring;
    outgoingLight=mix(outgoingLight,eye,blink*(1.-smoothstep(.0057,.008,r))*step(.03,restLy.z));
    #include <opaque_fragment>`)
  }
 })
 const bell=new T.Group();scene.add(bell);bell.position.set(.42,.158,2.77);bell.rotation.set(.56,-.57,-.91)
 const brass=new T.MeshStandardMaterial({color:0xc49042,roughness:.37,metalness:.61})
 const profile=[[.18,0],[.184,.022],[.156,.036],[.115,.1],[.091,.214],[.067,.243],[.04,.259],[.015,.26],[.015,.23],[.073,.2],[.104,.076],[.156,.004],[.18,0]]
 const cup=new T.Mesh(new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),42,.45,5.69),brass)
 brass.side=T.DoubleSide;bell.add(cup)
 for(const y of [.052,.182,.2,.286]){
  const rim=new T.Mesh(new T.TorusGeometry(y>.27?.036:y<.09?.146:.105,.007,7,40,y>.27?6.28:5.62),brass)
  if(y<.27)rim.rotation.set(PI/2,0,1.16)
  rim.position.y=y;bell.add(rim)
 }
 const clapper=new T.Mesh(new T.SphereGeometry(.038,12,10),brass)
 bell.add(clapper)
 const step=new T.Mesh(new T.BoxGeometry(4.15,.52,.9),new T.MeshStandardMaterial({color:0x66545a,roughness:.76}))
 step.position.set(0,.24,4.03);scene.add(step)
 const cap=new T.Mesh(new T.BoxGeometry(4.26,.082,.972),new T.MeshStandardMaterial({color:0x8f6852,roughness:.71}))
 cap.position.y=.22;step.add(cap)
 for(const x of [-1.92,-1.32,-.73,0,.73,1.32,1.92]){
  const panel=new T.Mesh(new T.BoxGeometry(.528,.28,.94),new T.MeshStandardMaterial({color:0x3a323c}))
  panel.position.set(x,.02,0);step.add(panel)
  const diamond=new T.Mesh(new T.OctahedronGeometry(.112),brass)
  diamond.position.set(x,.01,.476);step.add(diamond)
 }


 return (s,camera,dt)=>{
  const {phase,p,wolf:w,lyra:l,film:t,clock:c}=s
  const slip=phase==='slip',pull=phase==='pull',film=phase==='film'
  const hold=slip||pull
  const at=(x,y,z,X,Y,Z)=>{camera.position.set(x,y,z);camera.lookAt(X,Y,Z)}
  const walk=film?.55*(1-ease(t,9,13)):hold?0:ease(l.speed,.18,5)
  const frames=motion.Jog_Fwd_Loop,idx=((film?t*.62:l.stride*.48)%1)*frames.length
  const j=Math.floor(idx)
  const sample=i=>lerp(frames[j][i],frames[(j+1)%frames.length][i],idx-j)*walk
  ly.position.set(l.x,l.floor,l.z);ly.rotation.y=l.yaw
  for(const [side,i] of [['L',1],['R',5]]){
   B('Thigh'+side).rotation.x=sample(i)*.86
   B('Knee'+side).rotation.x=sample(i+1)*.87
   B('Arm'+side).rotation.set(sample(i+2)*.8-.04,0,side==='L'?.15:-.15)
   B('Elbow'+side).rotation.x=sample(i+3)*.74-.12
  }
  B('Spine').rotation.x=0
  B('Head').rotation.set(.05*sin(s.time*2),0,0)
  s.placeCrescent=o=>o.position.copy(point(B('Spine'))).add(new V(.125*sin(ly.rotation.y),.21,.125*cos(ly.rotation.y)))
  iris.value=film?ease(t,35.29,35.36)*(1-ease(t,35.64,35.72)):0
  bell.visible=step.visible=p.z<36
  const bladeOff=hold||film
  if(bladeOff)blade.visible=false
  if(hold){
   const reach=pull?ease(c,.08,1.01):0,rise=pull?ease(c,1.24,2.82):0
   const lean=reach*(1-ease(c,2.03,3.17)),grab=slip?ease(c,0,.66):1
   player.rotation.y=p.yaw
   player.position.y-=.39*lean
   seat(player,'Thigh','Shin',lean*.47)
   P('Spine').rotateX(.73*lean)
   P('Head').rotateX(-.34*lean)
   const dest=new V(-.41,.22+rise*1.13,edge+.39-rise*1.29)
   const a=P('UpperArmR'),b=P('ForearmR'),h=P('HandR')
   for(let k=0;k<6;k++){
    turnToward(a,grip,dest,reach*.86)
    turnToward(b,grip,dest,reach*.66)
   }
   for(const digit of ['Index','Middle','Ring','Little']){
    const joint=P(digit+'2R')
    joint.rotateX(-.68*ease(c,.99,1.31)*lean)
   }
   ly.rotation.y=PI
   const armGoal=new V(.82,1.81,-.11)
   ly.position.set(0,0,0)
   turnToward(ls,le,armGoal,1);turnToward(le,hand,armGoal,1)
   const bind=point(hand),contact=pull?ease(c,.76,1.04)*(1-ease(c,2.47,3.08)):0
   const where=dest.clone().lerp(point(grip),contact)
   ly.position.copy(where.sub(bind))
   if(slip){
    ly.position.lerp(new V(s.ledge.x,0,s.ledge.z),1-grab)
    ly.position.y+=sin(grab*PI)*.47
   }else{
    ly.position.lerp(new V(-1,0,edge-.64),ease(c,2.47,3.23))
    if(c>1&&c<2.48)s.contact=point(grip).distanceTo(point(hand))
    if(c>.72&&c<1.61){
     const v=point(grip).lerp(point(hand),.5)
     at(v.x+.89,v.y+.113,v.z+.24,v.x,v.y,v.z)
    }else at(2.07,1.2,edge+2.32,0,.49+rise*.38,edge-.45)
   }
  }
  if(film){
   const end=s.end,arrive=ease(t,0,10),join=ease(t,2,13),sit=ease(t,9.6,12.1),other=ease(t,13,15.8)
   player.position.set(lerp(end.x,-.59,arrive),-.31*sit,lerp(end.z,3.62,arrive))
   player.rotation.y=PI-.31*ease(t,21,25)+.83*ease(t,31,34)
   seat(player,'Thigh','Shin',sit)
   ly.position.set(lerp(end.lyra.x,.63,join),-.155*other,lerp(end.lyra.z,3.65,join))
   ly.rotation.y=PI+.29*ease(t,22,27)
   seat(ly,'Thigh','Knee',other)
   B('Spine').rotation.x=.16*other;B('ArmL').rotation.x-=.74*other;B('ArmR').rotation.x-=.74*other
   B('Head').rotation.y=.19*ease(t,24,28)-.22*ease(t,31,34)
   const settle=ease(t,3,15)
   w.x=lerp(end.wolf.x,1.98,settle);w.z=lerp(end.wolf.z,3.19,settle)
   w.yaw=PI+.92*ease(t,12,16);w.recover=ease(t,14,16)
   if(t<9)at(-2.1+arrive,2.17+arrive*1.28,player.position.z+5.08,0,1.15,player.position.z-3.4)
   else if(t<22)at(-3.58+ease(t,9,22)*5.4,2.61,7.04,0,1.11,2.76)
   else if(t<26)at(.98,.41,2.06,.45,.22,2.81)
   else if(t<32)at(.18,1.17,1.56,0,1.02,3.86)
   else {
    const eye=B('Head').localToWorld(new V(.019,.149,.051)),u=ease(t,32,35.22)
    at(eye.x-.13,eye.y+.032,eye.z-1.08+.69*u,eye.x,eye.y,eye.z)
   }
  }
  foot.position.set(ly.position.x,.025,ly.position.z)
  foot.visible=!hold;foot.scale.setScalar(1.6)
 }
}
