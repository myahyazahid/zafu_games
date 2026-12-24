import * as T from 'three'
import {handcart,roadSet,kitchenSet} from './opening-set.js'
import {unpack} from './village-cast.js'
import {person} from './people.js'
import morning from '../assets/films/sky-morning-v01.webp'
import {pendant} from './sister.js'
import {scar,flames,wear,matrix,skyDome} from './film-kit.js'
// CS01 · The road home. Sixty seconds in five places, posed from the film clock alone.
// The last three seconds use the normal game camera, so control returns without a cut.
const point=o=>o.getWorldPosition(new T.Vector3())
const {PI,sin,cos,min,max,abs,exp}=Math,V=T.Vector3,Q=T.Quaternion
const {smoothstep:ease,lerp}=T.MathUtils
export const handoff=57
const ROAD=400,HOME=600
const bump=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
export async function opening(scene,camera,player,blade,kit,shade,shadow,lights,get){
 const {sun,fill,rim,bounce}=lights
 const root=new T.Group();root.name='Opening';root.visible=false;scene.add(root)
 const [lyra,king,wolf]=await Promise.all([unpack(lyraData),unpack(relics.king),unpack(relics.beast)])
 const road=roadSet(kit,shade,get),home=kitchenSet(kit,shade,get,wolf)
 road.root.position.z=ROAD;home.root.position.z=HOME;root.add(road.root,home.root)
 const cart=handcart(get,kit);root.add(cart.root)

 // Zafu. The film moves his joints and gives every one back afterwards.
 const rig=player.scene,joints=[]
 rig.traverse(o=>{if(o.isBone)joints.push([o,o.quaternion.clone(),o.position.clone(),o.scale.clone()])})
 const Z=person(rig,'zafu'),cut=scar(Z)
 const footZ=shadow(),footL=shadow(),footC=shadow(),under=shadow();for(const f of [footZ,footL,footC,under]){f.removeFromParent();root.add(f)}
 const stand=(o,foot,size)=>(x,y,z,yaw)=>{o.position.set(x,y,z);o.rotation.set(0,yaw,0);foot.position.set(x,y+.02,z);foot.scale.setScalar(size);foot.visible=o.visible=true}
 const putZ=stand(rig,footZ,1.5)

 // Lyra uses the same clips on her own skeleton.
 const ly=lyra.scene,L=person(ly,'zafu');ly.scale.setScalar(.9326);root.add(ly)
 ly.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true}})
 const putL=stand(ly,footL,1.35),moon=pendant(L,get)
 // Walk and stand in one call. `d` is the way walked so far.
 function sister(x,y,z,yaw,{walk=0,time=0,distance=0,talk=0,clip='Idle_Loop'}={}){
  putL(x,y,z,yaw);L.begin().play(clip,time+.7).play('Idle_Talking_Loop',time,talk).play('Walk_Loop',L.gait(distance)+.4,walk).end();return L
 }

 // The Captain without helmet or mask. His sun is the one in the mirror hall.
 const captain=new T.Group(),body=king.scene;captain.add(body);root.add(captain)
 const K=person(body,'king',{rest:true})
 body.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material;o.frustumCulled=false;o.castShadow=true;m.transparent=false;m.alphaTest=.27
  if(['helmet','plume'].includes(m.name))o.visible=false
  if(m.name==='material'){m.color.setHex(0x1d2740);m.emissive.setHex(0x962400);m.emissiveIntensity=.22}
 })
 body.rotation.y=PI;body.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(body,true),tall=2.42/(box.max.y-box.min.y)
 body.scale.multiplyScalar(tall);body.position.y=-box.min.y*tall
 const medal=get('sun');medal.scale.setScalar(.19);wear(K,K.chest,medal,.12)
 const lamp=new T.Group();root.add(lamp);const light=kit.place(lamp,'lantern',0,-.52,0,.5,0);light.position.y=-.52
 const band=get('cuff');band.scale.setScalar(.2);band.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.setHex(0x2a2430)}});root.add(band)
 const putK=stand(captain,footC,1.9)
 function commander(x,y,z,yaw,time,{walk=0,distance=0,clip='Idle_Lantern_Loop',talk=0}={}){
  putK(x,y,z,yaw);K.begin().play(clip,time).play('Idle_Talking_Loop',time,talk).play('Walk_Formal_Loop',K.gait(distance),walk).end();return K
 }

 // The village fire again, on ridges, eaves and both sides of the road.
 const spots=[[-3.2,3.05,46.9,1.5],[3.1,3.2,46.9,1.6],[-4.7,2.4,47,1.3],[4.9,2.3,47,1.4],[-1.7,4,46.8,1.1],[1.5,3.9,46.8,1],[-2.9,.05,45.2,1.2],[2.7,.05,44.6,1.1],[-5.6,3.2,42,2.2],[5.6,3.4,41,2.3],[-4.4,.1,38.5,1.5],[4.3,.1,37,1.6],[-5.8,4.2,35,2.6],[5.8,4.4,33,2.6],[-2.6,.1,30.5,1.7],[2.7,.1,28,1.9]]
 const fire=flames(spots.length*2);root.add(fire.mesh)
 spots.forEach(([x,y,z,s],i)=>{for(const j of [0,1])fire.at(i*2+j,x+.5*s*(j-.5),y-.15,z+.2*j,s*(1.5-.4*j),s*(2.9-.8*j))})
 // What lies behind the first step while he wakes up.
 const fence=scene.getObjectByName('Rear fence')
 const ridge=new T.Group(),dawn=skyDome(morning,70);dawn.position.set(0,-3,52);dawn.rotation.y=.6;ridge.add(dawn);root.add(ridge)
 ridge.add(get.many('house-a',[matrix(-5.6,-.2,46,1.08,.9),matrix(-9.5,-.2,58,1.6,1)]),get.many('spruce',[[-.8,59.2,.8],[-3.6,61.5,1],[-6.4,56.5,.9],[-9,53,.8]].map(([x,z,k],i)=>matrix(x,-1,z,i*2,k))),get.many('grass-b',[[1.2,56.6],[.2,57],[2.4,56.4],[-1.1,57.3],[-3.2,48.6],[-2.9,47.2],[-4,50]].map(([x,z],i)=>matrix(x,-.05,z,i*1.7,.9))),get.many('grass-a',[[-3.3,45.6],[-3.7,46.6],[-4.2,47.6],[-4.7,48.5],[-5.2,49.4]].map(([x,z],i)=>matrix(x,-.1,z,i*1.3,2.1))),get.many('fence',[matrix(1.4,-.05,57.5,1.45)]))
 const candle=flames(1);candle.at(0,0,-.012,0,.05,.09);home.flame.add(candle.mesh)
 const mark=k=>cut(k)
 // Splashes, embers and dust share one pool.
 const bits=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false}),70),dot=new T.Object3D()
 bits.frustumCulled=false;root.add(bits)
 const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({color:0x07060f,transparent:true,depthTest:false,depthWrite:false,fog:false}));veil.renderOrder=1000;root.add(veil)

 const kept={lights:[sun,fill,rim,bounce].map(l=>[l,l.intensity,l.color.clone(),l.position.clone(),l.groundColor?.clone(),l.distance]),
  target:sun.target.position.clone(),fov:camera.fov,far:camera.far,grip:blade.quaternion.clone()},neighbor=scene.getObjectByName('Window neighbor')
 function mood(s,a,b,c,[x,y,z],at){
  sun.color.setHex(s[0]);sun.intensity=s[1];fill.color.setHex(a[0]);fill.intensity=a[1];if(a[2]!==undefined)fill.groundColor.setHex(a[2])
  rim.color.setHex(b[0]);rim.intensity=b[1];bounce.color.setHex(c[0]);bounce.intensity=c[1];bounce.distance=c[2]
  sun.position.set(at.x+x,at.y+y,at.z+z);sun.target.position.copy(at);sun.target.updateMatrixWorld()
  sun.shadow.needsUpdate=s[1]>0
 }
 let t0=0
 const air=(color,density)=>{scene.fog.color.setHex(color);scene.background.setHex(color);scene.fog.density=density}
 function look(x,y,z,X,Y,Z,fov=40,roll=0){
  camera.position.set(x,y,z);camera.up.set(sin(roll),cos(roll),0);camera.lookAt(X,Y,Z);camera.up.set(0,1,0)
  const far=t0<32?240:kept.far
  if(camera.fov!==fov||camera.far!==far){camera.fov=fov;camera.far=far;camera.updateProjectionMatrix()}
  camera.updateMatrixWorld()
 }
 const pathX=z=>road.main(z)
 // Way walked at time t: steady speed, then a soft stop between a and b. `pace` is the speed left.
 const way=(t,a,b,v=1.02)=>{const u=min(1,max(0,(t-a)/(b-a)));return v*(min(t,a)+(b-a)*(u-u**3+u**4/2))}
 const pace=(t,a,b)=>1-ease(t,a,b)
 const down=new V(0,-1,0)
 // Both hands stay on the shafts while the cart rolls.
 function pull(x,z,yaw,distance,time,walk=1,free=[0,0]){
  cart.root.visible=true;cart.root.position.set(x,road.lift(x,z-ROAD)+.01,z);cart.root.rotation.set(0,yaw,0)
  cart.bed.rotation.set(.007*sin(distance*3.7)*walk,0,.01*sin(distance*2.9)*walk);cart.bed.position.y=.008*sin(distance*7)*walk;cart.roll(distance)
  cart.root.updateMatrixWorld(true)
  const at=cart.root.localToWorld(new V(0,0,-2.02))
  putZ(at.x,0,at.z,yaw+PI);Z.begin().play('Idle_Loop',time).play('Walk_Loop',Z.gait(distance),walk).end()
  Z.bend(Z.chest,.13*walk).bend('Neck',-.08*walk)
  const back=new V(0,-.2,1).applyAxisAngle(new V(0,1,0),yaw),turn=new T.Quaternion().setFromAxisAngle(new V(0,1,0),yaw)
  for(const [i,s] of [[0,-1],[1,1]]){
   Z.hand(i,cart.bed.localToWorld(new V(s*.35,.8,-1.92)),1-free[i],{pole:back,fingers:new V(0,-1,-.25).applyQuaternion(turn),palm:new V(-s,0,0).applyQuaternion(turn)}).grip(i,.95*(1-free[i]))
  }
  under.visible=true;under.position.set(x,.03,z);under.scale.set(2.6,3.4,1)
 }
 const eyes=who=>point(who.head).add(new V(0,.09,0))
 const shots=[
  // The wheel, the puddle and the whole tower in it.
  {at:0,draw(t){
   const d=t*1.02,z=ROAD+11.1-d,x=.85
   pull(x,z,0,d,t);sister(x+.95,0,z-2.3,PI,{walk:1,time:t,distance:d})
   road.puddle.visible=true;road.puddle.position.set(-.62,.03,7.6)
   look(-2.1-.1*t,.42+.03*t,ROAD+10.9-.42*t,.5,.72,ROAD+4-.35*t,48)
   // Drops leave the rim while it is in the water.
   const wet=bump(t,.5,.9,3.9,4.3);drops(new V(x-.93,.05,z+.1),t,wet)
  }},
  // Side by side. She talks, he listens.
  {at:4.3,draw(t){
   const d=t*1.02,z=ROAD+12.6-d,x=.35,u=ease(t,4.3,9)
   pull(x,z,0,d,t);sister(x-1.02,0,z-2.35,PI,{walk:1,time:t,distance:d})
   const glance=bump(t,4.9,5.7,7.6,8.4),reply=bump(t,5.7,6.5,8,8.7)
   const a=eyes(L),b=eyes(Z);L.look(b,.8*glance,.95);Z.look(a,.75*reply,.85)
   look(x-2.5+.5*u,1.42,z-5.6+.5*u,x-.35+.05*u,1.12,z-2.1,38)
  }},
  // Over the load. Home is lit below.
  {at:8.8,draw(t){
   const d=t*1.02,z=ROAD+5.6-(t-8.8)*1.02,x=pathX(z-ROAD),u=ease(t,8.8,12.2)
   pull(x,z,0,d,t)
   sister(x+1,0,z-2.4,PI,{walk:1,time:t,distance:d}).look(new V(0,3,ROAD-60),.6)
   look(x-.75-.3*u,2.5+.6*u,z+4.2+.4*u,x+.35,1.5+.25*u,z-9,44)
  }},
  // The fork. He takes the left track and she whistles him back.
  {at:12.2,draw(t){
   const on=way(t-12.2,1.3,2.3,.95),back=way(max(0,t-16.7),.9,1.4,.42)*(t>16.7),go=on-back,off=ease(on-back,.1,1.7)
   const walk=max(pace(t-12.2,1.3,2.3),.7*bump(t,16.6,17,17.6,18.1)),z=ROAD-1.4-go,x=road.main(z-ROAD)*.4-.75*off
   pull(x,z,.3*off,go+3,t,walk)
   const come=1.5*(1-ease(t,12.2,13.2)),calls=bump(t,12.7,12.98,13.75,14.2),shows=bump(t,14.2,14.9,16.2,17)
   sister(1.05,0,ROAD-3.8+come*.5,PI-.75*ease(t,12.6,13.3)+.35*ease(t,16.2,17),{walk:1-ease(t,12.7,13.2),time:t,distance:-come*.5})
   const her=eyes(L),him=eyes(Z);Z.look(her,bump(t,13.8,14.6,16.8,17.5),1.1);L.look(him,1-.6*shows,1)
   L.whistle(0,calls)
   L.hand(1,her.clone().add(new V(.75,-.18,-.55)),shows,{pole:new V(.3,-1,.3),fingers:new V(.8,.05,-.6),palm:down})
   const u=ease(t,12.2,17);look(2.5-.35*u,1.62,ROAD-9.3+.3*u,-.05,1.1,ROAD-3.9,40)
  }},
  // "Of course you did, big brother."
  {at:17.9,draw(t){
   const x=1.05,z=ROAD-3.8,say=bump(t,18.3,18.8,20.6,21.4)
   pull(-.9,ROAD-2.9,.1,4,t,0)
   sister(x,0,z,PI+.55,{time:t,talk:.75*say});const him=eyes(Z)
   L.look(him,1-.75*ease(t,20.6,21.7),.75).bend(L.head,.05*sin(t*1.4),0,-.09*bump(t,18.4,19,20.6,21.3))
   Z.look(eyes(L),.9)
   const h=point(L.head),u=ease(t,17.9,22);look(h.x-.42+.14*u,h.y+.05,h.z-1.42,h.x-.08,h.y+.02,h.z,30)
  }},
  // The guard post. A man they know steps out with a lantern.
  {at:22,draw(t){
   const go=way(t-22,1.2,2.2),z=ROAD-22.1-go,x=road.main(-26),walk=pace(t-22,1.2,2.2)
   pull(x,z,0,go,t,walk);sister(x+1,0,z-2.2,PI,{walk,time:t,distance:go})
   const step=way(t-22,1.5,2.4,.8),cx=x-.85,cz=ROAD-30.3+step*.75,on=pace(t-22,1.5,2.4)
   commander(cx,road.lift(road.main(-29),-29),cz,.2,t,{walk:on,distance:step*.75}).look(eyes(Z),.8)
   lantern(1);Z.look(eyes(K),.9);L.look(eyes(K),.9)
   const u=ease(t,22,24.4);look(x-2.7+.3*u,1.6,z-2-.5*u,x-.1,1.42,z-5,46)
  }},
  // "How's the hand?"
  {at:25.4,draw(t){
   const x=road.main(-26),z=ROAD-24,cx=x-.5,cz=ROAD-28.7
   pull(x,z,0,3,t,0);sister(x+1,0,z-2.2,PI,{time:t}).look(eyes(K),.9)
   commander(cx,0,cz,.12,t,{talk:0});const nod=bump(t,26.2,26.7,27.3,27.9)
   K.look(eyes(Z).add(new V(-.3,-.9*nod,0)),1,.8);lantern(1)
   const u=ease(t,25.4,28),h=point(K.head);look(h.x+.86-.12*u,h.y-.1,h.z+1.7-.18*u,h.x+.08,h.y-.09,h.z,36)
  }},
  // The scar. Zafu opens his palm to the light, then closes it.
  {at:28,draw(t){
   const x=road.main(-26),z=ROAD-24,cx=x-.5,cz=ROAD-28.7,open=ease(t,28,28.45),shut=ease(t,29.1,29.65)
   pull(x,z,0,3,t,0,[1,0]);commander(cx,0,cz,.12,t).look(eyes(Z).add(new V(-.2,-.5,0)),1);sister(x+1,0,z-2.2,PI,{time:t})
   const c=new V(rig.position.x-.2,1.12+.05*open,rig.position.z-.36)
   Z.hand(0,c,1,{pole:new V(-.7,-1,.3),fingers:new V(.25,.35,-1),palm:new V(.12,1,-.25)}).open(0,open).grip(0,.9*(1-open)+.8*shut).look(c,.9)
   lantern(1);const h=Z.palm(0);lamp.visible=false;bounce.position.set(h.x+.4,h.y+.6,h.z-.5)
   look(h.x+.12,h.y+.4,h.z-.34,h.x,h.y-.01,h.z+.02,27);mark(.9*(1-shut))
  }},
  // Behind his back an iron ring closes in his hand. The cart rolls on.
  {at:29.7,draw(t){
   const x=road.main(-26),cx=x-1.25,cz=ROAD-28.7,go=(t-29.7)*1.02
   pull(x+.45,ROAD-27.2-go,0,go,t,1);sister(x+1.45,0,ROAD-29.4-go,PI,{walk:1,time:t,distance:go})
   commander(cx,0,cz,PI-.5,t,{clip:'Idle_Loop'}).look(eyes(Z),.8)
   const f=new V(sin(PI-.5),0,cos(PI-.5)),r=new V(-f.z,0,f.x),grip=point(K.hips).addScaledVector(f,-.34).addScaledVector(r,.12).add(new V(0,.1,0))
   K.hand(1,grip,1,{pole:r.clone().addScaledVector(f,-.4),fingers:r.clone().negate().add(new V(0,-.35,0)),palm:f.clone().negate()}).grip(1,.35+.6*ease(t,30.1,30.8))
   band.visible=true;band.position.copy(K.palm(1,.05,.09));band.rotation.set(.5,.35+.4*ease(t,30.1,30.8),0)
   const u=ease(t,29.7,32);bounce.position.copy(grip).addScaledVector(f,-.7).add(new V(.1,.35,0));look(grip.x+.55-.1*u,grip.y+.28,grip.z+1.05-.15*u,grip.x+.1,grip.y+.03,grip.z,36)
  }},
  // Home. A shared supper and a hand that will not obey.
  {at:32,draw(t){
   const jam=bump(t,33.1,33.5,36.2,37),{top}=home,c=cupAt(t)
   seat(t);sit(t,1)
   L.look(eyes(Z).lerp(new V(-.6,.5,HOME),ease(t,33.7,34.15)),.9,.9)
   const goal=new V(-.94-.12*(1-ease(t,32.1,32.8)),top+.09,HOME-.3),grab=ease(t,32.6,33.05)
   // The fingers cramp and shake before the mug goes.
   Z.look(new V(-.7,top,HOME-.25),.9,.9)
   Z.hand(0,goal.add(new V(.006*jam*sin(t*41),.012*jam*sin(t*33),.02*jam)),1,{pole:new V(-.2,-1,-.5),fingers:new V(.9,-.15,.35),palm:new V(-.25,-.1,1)}).grip(0,.3+.25*grab+.45*jam+.05*jam*sin(t*37))
   const u=ease(t,32,35.4)
   if(t<34.15)look(.2-.3*u,top+.5,HOME+1.15-.25*u,-.66,top+.12,HOME-.35,36)
   else look(.15,.36,HOME+1.7,lerp(c.x,-.6,.35),.26,c.z,38)
   mark(t<34.15?.35+.9*jam*(.6+.4*sin(t*9)):0)
  }},
  // The candle throws something on the wall that is not in the room.
  {at:36.2,draw(t){
   const up=ease(t,36.3,37.9)
   cupAt(36.2);seat(t,up);sit(t,1-ease(t,37.3,39),L.length('Sitting_Exit')*ease(t,37.3,39))
   const pain=bump(t,37.7,38.5,41,42),h=eyes(Z)
   for(const [i,s] of [[0,-1],[1,1]])Z.hand(i,h.clone().add(new V(.04,.02,s*.16)),pain,{pole:new V(.5,-1,s*.6),fingers:new V(-.3,1,-s*.15),palm:new V(0,0,-s)})
   Z.bend(Z.chest,.28*pain).bend(Z.head,.25*pain);L.look(eyes(Z).lerp(new V(.6,1.7,HOME-2.7),ease(t,38.3,39)),.95,1.1)
   const pass=ease(t,37.2,40.5);home.beast.visible=true;home.beast.position.x=4.4-5.4*pass;home.beast.scale.set(1.75,1.75+.03*sin(t*3),.01);home.walk((t-37)*.8)
   home.dark.opacity=.94*bump(t,37.1,37.9,41,42)*(1-ease(t,40.55,40.7))
   const u=ease(t,36.2,40.6);look(.15-.2*u,1.42,HOME+2.85-.3*u,-.05,1.4,HOME-1.6,50)
  }},
  // The street they came home to.
  {at:41.6,draw(t){
   const u=ease(t,41.6,46);fire.mesh.visible=true;fire.tick(t,1)
   for(let i=0;i<70;i++){
    const k=(t*.23+i*.137)%1;dot.position.set(6*sin(i*7.1)+k*1.5,.4+5.6*k,49-(i*1.7)%20);dot.rotation.set(i,t*3+i,0);dot.scale.setScalar(.016*(1-k));dot.updateMatrix();bits.setMatrixAt(i,dot.matrix)
   }
   bits.visible=true;bits.material.color.setHex(0xffa040);bits.instanceMatrix.needsUpdate=true
   look(.55-.5*u,.95+1.5*u,53.4-1.9*u,1.2+1.1*u,1.5+1.25*u,30,46,.02*sin(t*9)*(1-u))
  }},
  // The same hand in the dirt, at dawn.
  {at:46,draw(t){
   lying(t);const h=Z.palm(0),u=ease(t,46,49.2)
   look(h.x-.42-.06*u,h.y+.46+.1*u,h.z-.5-.12*u,h.x+.02,h.y,h.z+.03,30)
   mark(.75*(1-.5*ease(t,48,49.2)))
  }},
  {at:49.2,draw(t){
   lying(t);const u=ease(t,49.2,54.2)
   look(2.75-.65*u,.62+.72*u,50.15-.1*u,.3,.55+.62*u,52.3,42)
  }},
  // He calls the way she did. The loose wheel answers.
  {at:54.2,draw(t){
   lying(t);Z.whistle(0,bump(t,54.2,54.55,55.35,55.8))
   const u=ease(t,54.2,57);look(-1.95+.2*u,1.62,55.3+.3*u,.55,1.35,46,46)
  }}
 ]
 function drops(at,t,k){
  bits.visible=k>.01;if(!bits.visible)return
  bits.material.color.setHex(0xffd7b0)
  for(let i=0;i<70;i++){
   const u=(t*1.5+i*.0143*7)%1,a=i*2.4,r=.1+.38*u*(.4+(i%5)*.2)
   dot.position.set(at.x+r*cos(a),at.y+(.5+.09*(i%6))*u-.95*u*u+.02,at.z+.35+r*sin(a));dot.rotation.set(0,0,0);dot.scale.setScalar(.011*k*(1-.6*u));dot.updateMatrix();bits.setMatrixAt(i,dot.matrix)
  }
  bits.instanceMatrix.needsUpdate=true
 }
 // The lantern hangs from the hand that holds it.
 function lantern(i){
  lamp.visible=true;K.grip(i,.8);lamp.position.copy(K.palm(i,.03,.09)).add(new V(0,.02,0));lamp.rotation.set(.03*sin(t0*2.1),0,.04*sin(t0*1.7))
  const f=K.facing(K.chest);bounce.position.copy(lamp.position).addScaledVector(f,.4).add(new V(0,-.15,0))
 }
 // He sits at the left end of the table. `up` runs the recorded way out of the seat.
 function seat(t,up=0){
  bounce.position.copy(point(home.flame)).add(new V(0,.24,.2))
  home.seats[0].position.x=-1.32-.36*ease(up,.1,.6);putZ(-1.32-.05*up,.02,HOME-.42,PI/2);Z.begin().play('Sitting_Idle_Loop',t)
  if(up>0)Z.play('Sitting_Exit',Z.length('Sitting_Exit')*up,ease(up,0,.15)).play('Idle_Loop',t,ease(up,.85,1));Z.end()
 }
 function sit(t,k,out=0){
  home.seats[1].position.x=1.36+.36*(1-k);sisterSeat();L.begin().play('Sitting_Talking_Loop',t).play('Sitting_Idle_Loop',t,ease(t,33.3,33.9));if(out>0)L.play('Sitting_Exit',out,min(1,out*4)).play('Idle_Loop',t,1-min(1,k*6));L.end()
 }
 const sisterSeat=()=>putL(1.36,.02,HOME-.5,-PI/2)
 function cupAt(t){
  const {cup,top}=home,f=t-33.7
  cup.visible=true;cup.rotation.set(0,0,0)
  if(f<0)cup.position.set(-.79,top+.06,-.2)
  else{
   const edge=min(1,f/.16),drop=max(0,f-.16),fall=Math.sqrt(2*(top-.02)/9.8),down=min(drop,fall),roll=max(0,drop-fall)
   const hop=roll<.55?abs(sin(roll*PI/.275))*.12*exp(-roll*5):0,run=1-exp(-roll*1.35)
   cup.position.set(-.79+.05*edge+.12*down+.5*run*sin(run*2.6),(top+.06)-4.9*down*down,-.2+.38*edge+.5*down+.42*run*cos(run*1.8))
   cup.position.y=max(.055+hop,cup.position.y)
   cup.rotation.set(PI/2*min(1,f/.3),0,roll?run*9:f*7)
  }
  return cup.getWorldPosition(new V())
 }
 // Down, awake, up. One recorded take.
 function lying(t){
  const all=Z.length('LayToIdle'),u=max(0,t-48.6)
  putZ(0,0,52,PI);Z.begin().play('LayToIdle',min(all,u*all/5.2)).play('Idle_Loop',t,ease(t,53.2,54.2)).end()
  Z.grip(1,.9*ease(t,49.6,50.4))
  // His left hand lies open beside him.
  const rest=1-ease(t,48.6,49.4);Z.hand(0,new V(-.52,.06,51.92),rest,{pole:new V(-1,.2,.4),fingers:new V(-.45,-.03,-1),palm:new V(.12,1,.05)}).open(0,.75*rest).grip(0,.1+.5*bump(t,47.4,47.9,48.3,48.8))
  Z.look(new V(.8+2.2*sin(t*1.1),1.5,46),.7*bump(t,52.2,52.9,53.8,54.4),1)
  // The sword lies by his hand and rises with him.
  const up=ease(t,50,53.2),to=new V(.75,.01,-.65).lerp(new V(-.12,-.4,-.9),up).normalize()
  const world=new Q().setFromUnitVectors(new V(0,1,0),to).multiply(new Q().setFromAxisAngle(new V(0,1,0),.3+PI/2*(1-up)))
  blade.quaternion.copy(Z.arms[1][2].getWorldQuaternion(new Q()).invert().multiply(world));blade.visible=true
  footZ.position.set(0,.03,52);footZ.scale.set(1.6,1.6,1)
 }
 const dark=[[0,.7,-1],[4.3,0,.12],[22,.3,.28],[32,.3,.35],[41.6,.02,.05],[46,.55,.7]]
 function place(t){
  t0=t;neighbor.visible=!(t>=41.6&&t<46)
  const kitchen=t>=32&&t<41.6,street=t>=41.6&&t<46
  road.root.visible=t<32;home.root.visible=kitchen;ridge.visible=t>=46&&t<54.2;fence.visible=!ridge.visible
  if(t<32){
   air(0xb98288,.0078)
   mood([0xffa766,2.7],[0xc9c0ee,1.75,0xa07c66],[0xffc08a,.75],[0xffb45e,t>=22?7:0,5.5],[-13,10,-17],new V(road.main(-26*+(t>=22)),0,ROAD+(t<12.2?12-t:t<22?-5:-27)))
   rim.position.set(4,5,10);road.sky.position.set(0,-6,-32)
  }else if(kitchen){
   const out=ease(t,40.55,40.7),flick=.86+.09*sin(t*17)+.05*sin(t*31)-.3*bump(t,36.6,36.9,37,37.4)
   air(0x120c18,.02);const moon=bump(t,40.7,40.85,41.1,41.6)
   mood([0x9ab4ff,0],[0x8d86b8,.36+.5*moon,0x4a3026],[0x90a8ff,.34+3*moon],[0xffa550,8.4*flick*(1-out),8],[0,1,0],new V(0,0,HOME))
   rim.position.set(-5,3,2)
   home.flame.visible=home.halo.visible=out<1;candle.tick(t,flick);home.flame.scale.set(1,flick*1.1,1);home.halo.material.opacity=.5*flick
   const shut=ease(t,40.6,40.72);home.shutters.forEach((o,i)=>{o.rotation.y=(i?1:-1)*1.9*(1-shut)});home.night.visible=shut<1
  }else if(street){
   air(0x3d1420,.03);const f=.85+.15*sin(t*13)*sin(t*7.3)
   mood([0xff7a35,1.5*f],[0x7a5f9a,.72,0x7a2c18],[0xff9a50,.8*f],[0xff6a20,30*f,16],[9,9,-7],new V(0,0,37));bounce.position.set(2.5,2.6,42);rim.position.set(2,3,-7)
  }else{
   air(0x95869a,.033);scene.background.setHex(0xfbc9a5)
   for(const [l,k,c,p,g,d] of kept.lights){l.intensity=k;l.color.copy(c);l.position.copy(p);if(g)l.groundColor.copy(g);if(d!==undefined)l.distance=d}
   sun.target.position.copy(kept.target);sun.target.updateMatrixWorld();bounce.position.set(.8,2.3,53.4);sun.shadow.needsUpdate=true
  }
 }
 let ended=false
 // Draw one moment. Returns false once the game's own camera takes over.
 function draw(t,dt){
  if(t>=handoff){release();return false}
  const shot=shots.findLast(s=>t>=s.at)
  root.visible=true;blade.visible=false
  for(const o of [cart.root,fire.mesh,ly,captain,lamp,band,bits,footZ,footL,footC,under,road.puddle,home.beast,home.cup])o.visible=false
  mark(0);place(t);shot.draw(t)
  // Short dips join the places. The house goes black with the slam.
  let k=1-ease(t,0,.8)
  for(const at of [32,46])k=max(k,1-ease(abs(t-at),.06,.38))
  k=max(k,bump(t,40.95,41.05,41.62,42.3),bump(t,56.62,56.95,58,59))
  veil.visible=k>.004;veil.material.opacity=k;veil.quaternion.copy(camera.quaternion);veil.position.copy(camera.position);veil.translateZ(-.12)
  return true
 }
 // Give the lights, camera and skeleton back to the chapter.
 function release(){
  if(ended)return
  ended=true;root.visible=false;fence.visible=true
  for(const [l,k,c,p,g,d] of kept.lights){l.intensity=k;l.color.copy(c);l.position.copy(p);if(g)l.groundColor.copy(g);if(d!==undefined)l.distance=d}
  sun.target.position.copy(kept.target);sun.target.updateMatrixWorld();sun.shadow.needsUpdate=true
  camera.fov=kept.fov;camera.far=kept.far;neighbor.visible=true;blade.quaternion.copy(kept.grip);camera.updateProjectionMatrix();blade.visible=true
  rig.rotation.set(0,PI,0);rig.rotation.order='XYZ'
  for(const [b,q,p,s] of joints){b.quaternion.copy(q);b.position.copy(p);b.scale.copy(s)}
 }
 return {draw,release,rewind(){ended=false},
  dispose(renderer){
   release();cut.remove();root.removeFromParent()
   const seen=new Set(),used=new Set(),list=m=>[m,...Object.values(m).filter(v=>v?.isTexture)]
   scene.traverse(o=>{if(o.geometry)used.add(o.geometry);for(const m of [o.material].flat())if(m)for(const r of list(m))used.add(r)})
   const free=o=>{if(o&&!seen.has(o)&&!used.has(o)){seen.add(o);o.dispose?.()}}
   root.traverse(o=>{free(o.geometry);free(o.skeleton);if(o.isInstancedMesh||o.isReflector)o.dispose();for(const m of [o.material].flat())if(m)list(m).forEach(free)})
   renderer.renderLists.dispose()
  }}
}
