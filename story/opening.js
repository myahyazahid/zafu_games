import * as T from 'three'
import {marketSet,homeSet,roadSet,bridgeSet,rainfall} from './opening-set.js'
import {unpack} from './village-cast.js'
import {person} from './people.js'
import {pendant} from './sister.js'
import {scar,wear,flames,matrix} from './film-kit.js'
import {blueCloth} from './cloth.js'
import {breathe} from './pace.js'
import {floor,things,start as gate} from './dusk-route.mjs'
import noteHand from '../assets/environment/duskhollow/note-hand-v01.webp'
import noteMap from '../assets/environment/duskhollow/note-map-v01.webp'
// CS01 · The empty house. 110 seconds from the market of Eldermere to the cliff above Duskhollow, posed from the
// film clock alone. From `cliff` on the real map is on screen, so control comes without a cut.
const {PI,sin,cos,min,max,abs}=Math,V=T.Vector3,Q=T.Quaternion,{smoothstep:ease,lerp}=T.MathUtils
const at=o=>o.getWorldPosition(new V())
export const cliff=90
const MARKET=400,HOME=600,ROAD=800,BRIDGE=1050
const bump=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
export async function opening(scene,camera,player,blade,kit,shade,shadow,lights,get,map,people){
 const {sun,fill,rim,bounce}=lights,root=new T.Group();root.name='Opening';root.visible=false;scene.add(root)
 const [lyra,king]=await Promise.all([unpack(lyraData),unpack(relics.king)]);await breathe()
 const market=marketSet(kit,shade,get);await breathe()
 const home=homeSet(kit,shade,get);await breathe()
 const road=roadSet(kit,shade,get);await breathe()
 const bridge=bridgeSet(kit,shade,get);await breathe()
 for(const [o,z] of [[market,MARKET],[home,HOME],[road,ROAD],[bridge,BRIDGE]]){o.root.position.z=z;root.add(o.root)}
 const rain=rainfall();root.add(rain.mesh)

 // Zafu. The film moves his joints and gives every one back afterwards.
 const rig=player.scene,joints=[];rig.traverse(o=>{if(o.isBone)joints.push([o,o.quaternion.clone(),o.position.clone(),o.scale.clone()])})
 const Z=person(rig,'zafu'),cut=scar(Z)
 const footZ=shadow(),footL=shadow(),footC=shadow();for(const f of [footZ,footL,footC]){f.removeFromParent();root.add(f)}
 const stand=(o,foot,size)=>(x,y,z,yaw)=>{o.position.set(x,y,z);o.rotation.set(0,yaw,0);foot.position.set(x,y+.02,z);foot.scale.setScalar(size);foot.visible=o.visible=true}
 const putZ=stand(rig,footZ,1.5)
 const ly=lyra.scene,L=person(ly,'zafu');ly.scale.setScalar(.9326);root.add(ly);ly.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true}})
 const putL=stand(ly,footL,1.35);pendant(L,get)

 // The Captain, bareheaded. Half of his sun stays on her floor.
 const captain=new T.Group(),body=king.scene;captain.add(body);root.add(captain)
 const K=person(body,'king',{rest:true})
 body.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material;o.frustumCulled=false;o.castShadow=true;m.transparent=false;m.alphaTest=.27
  if(['helmet','plume'].includes(m.name))o.visible=false
  if(m.name==='material'){m.color.setHex(0x1d2740);m.emissive.setHex(0x962400);m.emissiveIntensity=.22}
 })
 body.rotation.y=PI;body.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(body,true),tall=2.12/(box.max.y-box.min.y);body.scale.multiplyScalar(tall);body.position.y=-box.min.y*tall
 const medal=get('sun');medal.scale.setScalar(.21);wear(K,K.chest,medal,.3)
 const putK=stand(captain,footC,1.8)
 await breathe()
 // The half that breaks off: the same model, cut down the middle.
 const shard=new T.Group();{const o=get('sun');o.scale.setScalar(.17);o.traverse(m=>{if(!m.isMesh)return
  const g=m.geometry=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(),p=g.attributes.position,c=new T.Box3().setFromBufferAttribute(p).getCenter(new V()),keep=[]
  for(let i=0;i<p.count;i+=3){let n=0;for(let k=0;k<3;k++)if(p.getX(i+k)-c.x>.05*sin(p.getY(i+k)*40)*(c.y||1))n++;if(n>1)keep.push(i,i+1,i+2)}
  g.setIndex(keep);m.castShadow=true});shard.add(o);const b=new T.Box3().setFromObject(shard).getCenter(new V());o.position.sub(b);root.add(shard)}
 // Pies, notes, the flower and the cloth.
 const pies=[get('pie'),get('pie')];pies.forEach(o=>{o.scale.setScalar(.86);o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.setHex(0xb98a66)}});root.add(o)})
 const page=url=>{const t=new T.TextureLoader().load(url);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const g=new T.PlaneGeometry(.21,.289,6,8),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.003*sin(p.getY(i)*17)+.006*(p.getX(i)/.105)**2);g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshStandardMaterial({map:t,roughness:.95,alphaTest:.5,side:T.DoubleSide}));o.castShadow=o.receiveShadow=true;root.add(o);return o}
 const hand=page(noteHand),chart=page(noteMap)
 const flower=get('flower');flower.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.setHex(0x17121c)}});root.add(flower)
 const scarf=new T.Mesh(new T.PlaneGeometry(.3,.52,4,8),new T.MeshLambertMaterial({map:blueCloth(),alphaTest:.5,side:T.DoubleSide}));scarf.castShadow=true;root.add(scarf)
 const candle=flames(1);candle.at(0,0,-.012,0,.05,.09);home.flame.add(candle.mesh)
 // The horse belongs to the map. The film borrows it, with reins and a bridle.
 const H=map.horse,strap=new T.MeshLambertMaterial({color:0x24170f}),reins=new T.InstancedMesh(new T.CylinderGeometry(.009,.009,1,5),strap,12);reins.frustumCulled=false;reins.castShadow=true;root.add(reins)
 const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({color:0x07060f,transparent:true,depthTest:false,depthWrite:false,fog:false}));veil.visible=false;veil.renderOrder=1000;scene.add(veil)
 const props=[ly,captain,shard,...pies,hand,chart,flower,scarf,reins,rain.mesh,footZ,footL,footC]

 // Two soldiers of the sun, masked. They move on the clips of the cast.
 const guards=[{role:'stalker',hp:100,max:100},{role:'raider',hp:100,max:100}].map(o=>({x:0,z:0,yaw:0,wind:0,swing:0,stun:0,floor:0,...o}))
 const gone={hidden:true,hp:0,dead:2,x:99,z:99,yaw:0}
 const post=(i,x,z,yaw,state,dt)=>{Object.assign(guards[i],{x,z,yaw,floor:0});people.units[i](guards[i],dt,state,camera)}

 const kept={lights:[sun,fill,rim,bounce].map(l=>[l,l.intensity,l.color.clone(),l.position.clone(),l.groundColor?.clone(),l.distance]),
  target:sun.target.position.clone(),fov:camera.fov,far:camera.far,grip:blade.quaternion.clone()}
 function mood(s,a,b,c,[x,y,z],aim){
  sun.color.setHex(s[0]);sun.intensity=s[1];fill.color.setHex(a[0]);fill.intensity=a[1];fill.groundColor.setHex(a[2])
  rim.color.setHex(b[0]);rim.intensity=b[1];bounce.color.setHex(c[0]);bounce.intensity=c[1];bounce.distance=c[2]
  sun.position.set(aim.x+x,aim.y+y,aim.z+z);sun.target.position.copy(aim);sun.target.updateMatrixWorld();sun.shadow.needsUpdate=s[1]>0
 }
 const air=(color,density)=>{scene.fog.color.setHex(color);scene.background.setHex(color);scene.fog.density=density}
 function look(x,y,z,X,Y,Z,fov=40,roll=0){
  camera.position.set(x,y,z);camera.up.set(sin(roll),cos(roll),0);camera.lookAt(X,Y,Z);camera.up.set(0,1,0)
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  camera.updateMatrixWorld()
 }
 const eyes=who=>at(who.head).add(new V(0,.09,0))
 const way=(t,a,b,v)=>{const u=min(1,max(0,(t-a)/(b-a)));return v*(min(t,a)+(b-a)*(u-u**3+u**4/2))},pace=(t,a,b)=>1-ease(t,a,b)
 const up=new V(0,1,0),down=new V(0,-1,0),turned=(v,yaw)=>v.applyAxisAngle(up,yaw)
 const place=(o,p,x=0,y=0,z=0)=>{o.visible=true;o.position.copy(p);o.rotation.set(x,y,z);return o}
 // A pie on each palm, held out in front.
 function carry(k=1,low=0){
  const yaw=rig.rotation.y,c=at(Z.chest)
  for(const [i,s] of [[0,1],[1,-1]]){
   const p=c.clone().add(turned(new V(s*.2,-.2-.1*low,.36-.04*low),yaw))
   Z.hand(i,p,k,{pole:turned(new V(s*.6,-1,-.2),yaw),fingers:turned(new V(-s*.25,.05,1),yaw),palm:up}).open(i,.6).grip(i,.12)
   place(pies[i],Z.palm(i,.022,.06),0,i*2.1+yaw,0)
  }
 }
 // Zafu in the saddle. The horse moves him; his hands hold the reins.
 const X=new V(),mid=new V(),dot=new T.Object3D()
 function ride(x,y,z,yaw,d,run,t,{lean=.1+.26*run,gaze}={}){
  H.busy=true;H.root.visible=true;H.root.position.set(x,y,z);H.root.rotation.y=yaw;H.go(d,run,{neck:.32*run})
  const saddle=H.seat.localToWorld(new V(0,.16,-.1))
  footZ.visible=false;rig.visible=true;rig.position.set(x,y,z);rig.rotation.set(lean,yaw,0,'YXZ')
  Z.begin().play('Sitting_Idle_Loop',t).end();rig.position.add(saddle.clone().sub(at(Z.hips)));rig.updateMatrixWorld(true)
  for(const [side,s] of [['L',1],['R',-1]]){
   const hip=at(Z.bones('Thigh.'+side)),knee=hip.clone().add(turned(new V(s*.26,-.24,.34),yaw)),foot=knee.clone().add(turned(new V(s*.05,-.44,-.16+.05*run),yaw))
   Z.point('Thigh.'+side,'Shin.'+side,knee).point('Shin.'+side,'Foot.'+side,foot).point('Foot.'+side,'Toe.'+side,foot.clone().add(turned(new V(s*.03,-.05,.2),yaw)))
  }
  const neck=H.withers(),bit=H.mouth(),grips=[]
  for(const [i,s] of [[0,1],[1,-1]]){
   const p=neck.clone().add(turned(new V(s*.09,.2+.02*sin(t*9+i),-.02),yaw));Z.hand(i,p,1,{pole:turned(new V(s*.7,-1,-.4),yaw),fingers:turned(new V(-s*.3,-.2,1),yaw),palm:turned(new V(-s,-.2,0),yaw)}).grip(i,.8);grips.push([Z.palm(i,.02,.07),bit.clone().add(turned(new V(s*.13,0,0),yaw))])
  }
  Z.look(gaze||X.set(x,y+1.9,z).add(turned(new V(0,0,8),yaw)),.8,.9)
  let n=0;reins.visible=true
  for(const [a,b] of grips)for(let j=0;j<6;j++){
   const f=u=>new V().lerpVectors(a,b,u).add(new V(0,-.42*u*(1-u),0)),p=f(j/6),q=f((j+1)/6),l=p.distanceTo(q)
   dot.position.copy(mid.addVectors(p,q).multiplyScalar(.5));dot.quaternion.setFromUnitVectors(up,q.sub(p).normalize());dot.scale.set(1,l*1.03,1);dot.updateMatrix();reins.setMatrixAt(n++,dot.matrix)
  }
  reins.instanceMatrix.needsUpdate=true
 }
 const table=(x,y,z)=>new V(x,home.top+y,HOME+z),shelf=new V(home.shelf.x,home.shelf.y,HOME+home.shelf.z)
 const swing=k=>{home.door.rotation.y=-1.75*k}
 let state,step=0
 const shots=[
  // Eldermere at closing time. Rain on the stones, light in the windows.
  {at:0,draw(t){
   const u=ease(t,0,4.2),walk=way(t,2.4,3.5,1.25),z=MARKET+3.6-walk;buyer(t,.1,z,1-ease(t,2.5,3.5),walk)
   look(3.9-1.5*u,3.3-1.25*u,MARKET+6.4-1.3*u,-.2,1.5-.05*u,MARKET-3.2,46)
  }},
  // The baker hands him two pies.
  {at:4.2,draw(t){
   buyer(t,.1,MARKET+3.6-1.25*2.93,0,0);const u=ease(t,4.2,9.8),h=at(Z.head);carry(ease(t,3.9,4.4))
   look(-1.25+.2*u,1.62,MARKET-2.2+.1*u,h.x+.05,h.y-.12,h.z,34-2*u)
  }},
  // The house. No light, no fire, no answer.
  {at:10,draw(t){
   swing(ease(t,10.9,11.7));const d=way(t-11.2,1.6,2.4,.95)*(t>11.2),walk=pace(t-11.2,1.6,2.4)*ease(t,11.2,11.5),z=HOME+4.4-d
   putZ(1.5,0,z,PI);Z.begin().play('Idle_Loop',t).play('Walk_Loop',Z.gait(d),walk).end();carry(1);Z.look(new V(-.4,1.3,HOME-1.5),.8,.9)
   const u=ease(t,10,14);look(-1.75+.25*u,1.42,HOME-2.1+.2*u,1.45,1.18,HOME+3,42)
  }},
  // Glass, spilled medicine and boots that are not his.
  {at:14,draw(t){
   const d=way(t-14,1.15,1.9,.8),walk=pace(t-14,1.15,1.9);swing(1)
   putZ(1.5-.12*d,0,HOME+2.75-d,PI-.12);Z.begin().play('Idle_Loop',t).play('Walk_Loop',Z.gait(d),walk).end();carry(1,ease(t,15.6,16.6))
   const u=ease(t,14,17.2);look(-.28+.12*u,.2+.05*u,HOME+.12+.06*u,.95,.24+.12*u,HOME+1.7,44)
  }},
  {at:17.2,draw(t){
   swing(1);putZ(1.3,0,HOME+1.3,PI-.2);Z.begin().play('Idle_Loop',t).end();carry(1,1)
   const u=ease(t,17.2,20),h=at(Z.head);Z.look(new V(lerp(.6,-1.4,ease(t,17.3,18.6)),lerp(.3,1.3,ease(t,17.2,17.9)),HOME-1.6),.95,1)
   look(h.x-.55+.05*u,h.y-.02,h.z-1.12+.1*u,h.x+.03,h.y-.07,h.z,33)
  }},
  // Earlier that day. A knock. She knows the man outside.
  {at:20,draw(t){
   const d=way(t-20.7,1.5,2.3,1.05)*(t>20.7),k=min(1,d/1.98),walk=pace(t-20.7,1.5,2.3)*ease(t,20.7,21)
   const x=lerp(.35,1.35,k),z=lerp(.55,2.05,k),yaw=Math.atan2(1,1.5)
   putL(x,0,HOME+z,lerp(-2.4,yaw*(1-ease(t,22,22.8)),ease(t,20.35,21)));L.begin().play('Idle_Loop',t).play('Walk_Loop',L.gait(d)+.3,walk).end()
   const open=ease(t,22.7,23.5);swing(open);if(open>0){L.hand(1,new V(1.35+.35*open,1.05,HOME+2.75-.1*open),1-ease(t,23.3,23.8),{pole:new V(.4,-1,0)});visitors(t,0)}
   const u=ease(t,20,23.8);look(-1.9+.45*u,1.55,HOME-1.75+.35*u,lerp(.7,1.45,u),1.15,HOME+lerp(1.4,3.1,u),43)
  }},
  {at:23.8,draw(t){
   swing(1);visitors(t,0);putL(1.35,0,HOME+2.05,.05);const say=bump(t,23.9,24.3,26.2,26.8);L.begin().play('Idle_Loop',t).play('Idle_Talking_Loop',t,.8*say).end().look(eyes(K),.9)
   const u=ease(t,23.8,26.9);look(.82-.06*u,1.62,HOME+.95+.12*u,1.62,1.62,HOME+4.1,36)
  }},
  // The Captain. A sun on his chest, no warmth in his eyes.
  {at:26.9,draw(t){
   swing(1);visitors(t,0);putL(1.35,0,HOME+2.05,.05);L.begin().play('Idle_Loop',t).end().look(eyes(K),.9)
   const u=ease(t,26.9,29.6),h=at(K.head);look(h.x-.3+.06*u,h.y-.06,h.z-1.28+.16*u,h.x+.02,h.y-.1,h.z,33)
  }},
  {at:29.6,draw(t){
   swing(1);visitors(t,0);const back=.55*ease(t,30.2,31.6);putL(1.35,0,HOME+2.05-back,.05);L.begin().play('Idle_Loop',t).play('Walk_Loop',-L.gait(back)+.4,.8*bump(t,30.2,30.5,31.2,31.6)).end().look(eyes(K).lerp(new V(3,1.5,HOME+1.6),.8*bump(t,30.2,30.6,31.2,31.6)),.9,.9)
   const h=at(L.head);look(h.x+.42,h.y+.02,h.z+1.05,h.x-.03,h.y-.03,h.z,33)
  }},
  // One page goes behind the jars.
  {at:32,draw(t){
   const push=ease(t,32.3,33.3),p=shelf.clone().add(new V(-.02+.24*ease(t,33.2,33.8),.07,.42-.36*push))
   putL(2.2,0,HOME-2.06,PI-.1);L.begin().play('Idle_Loop',t).end();L.hand(1,p.clone().add(new V(.02,-.02,.13)),1-.7*ease(t,33.8,34.3),{pole:new V(.7,-1,.3),fingers:new V(0,.12,-1),palm:new V(0,-1,-.2)}).open(1,.7);L.look(p,.8)
   place(hand,p,-1.35,.2,0);hand.scale.set(.82,.62,1)
   const u=ease(t,32,34.4);look(1.35+.05*u,1.62,HOME-1.72-.1*u,2.24,1.38,HOME-2.62,34)
  }},
  // His hand closes on her arm. She takes something of his with her.
  {at:34.4,draw(t){
   const pull=ease(t,36.2,37),snap=36.35,x=1.55,z=HOME-1.25
   putL(x+.12*pull,0,z+.1*pull,-.35+.5*pull);L.begin().play('Idle_Loop',t).play('Hit_Chest',.12,.5*bump(t,36.1,36.3,36.6,37)).end()
   putK(x-.16+.1*pull,0,z+.74+.12*pull,PI);K.begin().play('Idle_Loop',t).play('Idle_Talking_Loop',t,.5*bump(t,34.7,35,36.9,37.2)).end().look(eyes(L),.95)
   const arm=at(L.arms[0][1]).lerp(at(L.arms[0][2]),.55);K.hand(1,arm,ease(t,34.5,35),{pole:new V(-.6,-1,.2),fingers:new V(.5,-.2,-1),palm:new V(.8,0,-.3)}).grip(1,.8*ease(t,34.7,35.1))
   L.look(eyes(K),.95,1.1);const m=at(K.chest).add(new V(.02,.12,-.24))
   L.hand(1,m,bump(t,35.6,36.2,36.5,36.9),{pole:new V(-.4,-1,-.4),fingers:new V(0,.4,1),palm:new V(0,0,1)}).grip(1,.7*bump(t,36,36.2,36.6,37))
   if(t>snap){const f=t-snap,fall=Math.sqrt(2*(m.y-.03)/9.8),g=max(0,f-fall),hop=g<.3?abs(sin(g*PI/.3))*.1:0;place(shard,new V(m.x-.34*min(1,f/fall)-.2*ease(g,0,.5),max(.02,m.y-4.9*f*f)+hop,m.z-.16*min(1,f/fall)),-PI/2+(g>.5?0:f*11),f<fall?f*7:1.1,0)}
   const u=ease(t,34.4,37.6);look(x-1.75+.2*u,1.5-.25*u,z+.35,x-.02,lerp(1.42,.98,ease(t,36.4,36.9)),z+.42,40)
  }},
  // In the rain behind the window three shapes lead her away.
  {at:37.6,draw(t){
   const d=(t-37.6)*.92,x=-7.3,z0=1.7;swing(1)
   putL(x,0,HOME+z0-.35-d,PI+.12);L.begin().play('Walk_Loop',L.gait(d)).end().look(new V(0,1.5,HOME),bump(t,38,38.5,39.2,39.7),1.3)
   putK(x+.3,0,HOME+z0+.5-d,PI);K.begin().play('Walk_Formal_Loop',K.gait(d)).end();const e=at(L.arms[0][1]);K.hand(0,e,.9,{pole:new V(0,-1,0)}).grip(0,.7)
   for(const [i,a,b] of [[0,-.35,-1.8],[1,.1,2.4]])post(i,x+a,HOME+z0+b-d,PI,state,step)
   const u=ease(t,37.6,40);look(-1.3-.28*u,1.6,HOME+.2,-3.6,1.52,HOME-.12,40)
  }},
  // Dusk again. Half a sun lies between the prints.
  {at:40,draw(t){
   const x=.98,z=HOME-.02,take=ease(t,41.6,42.4),p=new V(x-.44,.03,z+.4),low=bump(t,40.5,41.4,42.4,43.4)
   swing(1);putZ(x,0,z,-1.05);Z.begin().play('Fixing_Kneeling',1.6+.35*sin(t*.8)).end().bend(Z.chest,.5*low);const q=p.clone().lerp(at(Z.chest).add(new V(-.34,-.02,.16)),ease(t,42.6,43.6))
   Z.hand(1,q.clone().add(new V(.02,.07,-.03)),ease(t,40.7,41.6),{pole:new V(.3,.2,1),fingers:new V(-.7,-.75,.35),palm:new V(.3,-.8,-.2)}).grip(1,.25+.45*take).look(q,.95,1.2)
   place(shard,take>.5?Z.palm(1,.03,.09):p,-PI/2+.9*ease(t,42.6,43.6),1.1,0)
   const u=ease(t,40,43.8);look(p.x-.7+.1*u,.3+.4*u,p.z+.86,p.x+.2*u,.2+.55*u,p.z-.14,42)
  }},
  // "Our old hiding place."
  {at:43.8,draw(t){
   const out=ease(t,45.2,46.3),p=shelf.clone().add(new V(-.02,.1,.06+.44*out))
   putZ(2.02,0,HOME-1.92,PI-.12);Z.begin().play('Idle_Loop',t).end().hand(1,p.clone().add(new V(0,-.03,.14)),ease(t,43.9,44.7),{pole:new V(.7,-1,.3),fingers:new V(0,.12,-1),palm:new V(0,-1,-.2)}).grip(1,.3).look(p,.95)
   place(hand,p,-1.25+.5*out,.15,0);hand.scale.set(.9,.8,1);place(flower,p.clone().add(new V(-.05,.03,.02)),-1.3+.5*out,.3,.2);flower.scale.setScalar(.7)
   const u=ease(t,43.8,47.2);look(1.02+.08*u,1.66,HOME-1.72-.06*u,2.2,1.42,HOME-2.56,35)
  }},
  // What she left: iron, ink and a flower that should not be black.
  {at:47.2,draw(t){
   reader(t);const u=ease(t,47.2,51.2)
   place(hand,table(.02,.012,-.2),-PI/2,.12,0);place(chart,table(-.32,.008,-.3),-PI/2,-.35,0);place(flower,table(.25,.02,-.24),-PI/2,.2,.5);flower.scale.setScalar(.95);place(shard,table(.3,.018,-.02),-PI/2,0,.5)
   Z.hand(1,table(.3,.09,.03),1-ease(t,48,48.7),{pole:new V(.6,-1,.4),fingers:new V(-.2,-.5,-1),palm:down}).grip(1,.4)
   look(.62-.14*u,home.top+.62-.1*u,HOME+.42-.1*u,.12,home.top,HOME-.24,36)
  }},
  // Her drawing, and the hand it was made from.
  {at:51.2,draw(t){
   reader(t);const u=ease(t,51.2,57.2),on=ease(t,52.4,53.6)
   place(hand,table(.13,.012,-.2),-PI/2,0,.04);place(chart,table(.44,.006,-.34),-PI/2,0,.5);place(flower,table(.36,.02,-.12),-PI/2,.2,.5);flower.scale.setScalar(.8)
   Z.hand(0,table(-.16,.055,-.06),on,{pole:new V(-1,-.6,.6),fingers:new V(.06,.03,-1),palm:up}).open(0,.9*on).grip(0,.08)
   cut(on*(.55+.25*sin(t*2.1)*sin(t*1.3)));look(-.02,home.top+.56-.09*u,HOME+.1-.02*u,.01,home.top,HOME-.17,37)
  }},
  // The map.
  {at:57.2,draw(t){
   reader(t);const u=ease(t,57.2,61.6),k=ease(t,58,60.8)
   place(hand,table(-.27,.006,-.22),-PI/2,0,.3);place(chart,table(.03,.012,-.2),-PI/2,0,-.03);place(flower,table(.3,.02,-.1),-PI/2,.2,.9);flower.scale.setScalar(.8)
   // His finger follows the road: Eldermere, the bridge, Duskhollow.
   const q=[[-.055,.085],[-.012,.005],[.028,-.085]],i=min(1,Math.floor(k*2)),f=k*2-i,tip=new V(lerp(q[i][0],q[i+1][0],f),0,lerp(q[i][1],q[i+1][1],f))
   Z.hand(1,table(.03+tip.x+.055,.075,-.2+tip.z+.135),1,{pole:new V(.8,-.8,.5),fingers:new V(-.36,-.42,-1),palm:new V(-.15,-1,.3)}).grip(1,.75).open(1,.9,true)
   look(.02,home.top+.5-.04*u,HOME+.06,.03,home.top,HOME-.2+.02-.03*u,38)
  }},
  // Two pies on the table. The door stays open.
  {at:61.6,draw(t){
   swing(1);const d=(t-61.6)*1.25;putZ(1.2+.1*min(1,d/2),0,HOME+1.1+d,.1);Z.begin().play('Walk_Loop',Z.gait(d)).end()
   place(pies[0],table(-.42,.02,-.22),0,.4,0);place(pies[1],table(-.13,.02,-.06),0,2,0)
   const u=ease(t,61.6,65);look(-1.05+.1*u,home.top+.38,HOME-1.02+.06*u,lerp(.1,.5,u),lerp(.86,1.02,u),HOME+.9,40)
  }},
  // Out of the gate at a gallop.
  {at:65,draw(t){
   const d=(t-65)*6.6,z=ROAD+45-d;ride(.15,0,z,PI,d,1,t)
   look(-2.1,.62+.1*ease(t,65,69),ROAD+20.5,.3-.5*ease(t,67.6,69),1.75-.2*ease(t,67,69),max(z-1,ROAD+23.5),lerp(30,48,ease(t,65,68.4)),.01*sin(t*17)*ease(t,67.4,68.6))
  }},
  // Beside him, then past a queen without a head.
  {at:69.2,draw(t){
   const d=(t-69.2)*6.6,z=ROAD+20-d;ride(0,0,z,PI,d+2,1,t)
   look(-3.7,1.5,z-1.5+.4*sin(t*.5),0,1.5,z-.5,40,.008*sin(t*15))
  }},
  {at:72.4,draw(t){
   const d=(t-72.4)*6.6,z=ROAD+17-d;ride(0,0,z,PI,d+1,1,t)
   const u=ease(t,72.4,76.2);look(10.6-.5*u,1.5+.1*u,ROAD+11.6-.3*u,lerp(3.9,1.8,u),lerp(2.9,2.1,u),ROAD+lerp(5.4,2,u),40)
  }},
  // The old bridge on her map.
  {at:76.2,draw(t){
   const d=(t-76.2)*5.6,x=-17+d;ride(x,x<-14.6||x>14.8?.05:.06,BRIDGE,PI/2,d,.95,t)
   const u=ease(t,76.2,82.4);look(-7+7.5*u,-2.1+1.2*u,BRIDGE+20.5-1.4*u,-3.5+6*u,-.4,BRIDGE,44)
  }},
  // First light. Fresh wheel ruts under the hooves.
  {at:82.4,draw(t){
   const v=2.6,d=(t-82.4)*v,z=ROAD-33.4-d;ride(.25,0,z,PI,d*.62+.4,.12,t,{gaze:new V(.2,0,z-3)})
   const u=ease(t,82.4,86);look(-.95-.1*u,.3+.05*u,ROAD-39.4-.5*u,.5,.5+.35*ease(t,83.6,85),max(z+.4,ROAD-38),40)
  }},
  {at:86,draw(t){
   const d=(t-86)*2.2,z=ROAD-42-d;ride(.25,0,z,PI,d*.75,.1,t,{gaze:new V(.2,lerp(0,1.6,ease(t,87,88.4)),z-6)})
   look(-1.15,2.3,z-2.35,.28,1.98,z-.1,34)
  }}
 ]
 function buyer(t,x,z,walk,d){
  putZ(x,0,z,PI);Z.begin().play('Idle_Loop',t).play('Walk_Loop',Z.gait(d),walk).play('Idle_Talking_Loop',t,.5*bump(t,4.7,5.2,8.4,9)).end()
  const give=bump(t,2.6,3.4,4.3,4.9),b={x:.15,z:MARKET-3.55,yaw:0,y:0,look:eyes(Z)}
  Z.look(new V(.15,1.62,MARKET-3.5),.85);people.baker.pose(give>.4?'Interact':'Idle_Talking_Loop',give>.4?.9:t,step,b)
  people.weaver.pose('Walk_Loop',t*.8,step,{x:-6.2+t*.75,z:MARKET-6.4+t*.12,yaw:1.4,y:0,look:null});people.farmer.pose('Idle_FoldArms_Loop',t,step,{x:4.9,z:MARKET-2.2,yaw:2.7,y:0,look:null})
 }
 function visitors(t,k){
  putK(1.62,0,HOME+4.1-k,PI);K.begin().play('Idle_Loop',t).play('Idle_Talking_Loop',t,.5*bump(t,26.9,27.2,28.6,29)).end().look(eyes(L),.95)
  post(0,.92,HOME+5.3,PI,state,step);post(1,2.42,HOME+5.5,PI,state,step)
 }
 // Bent over the table, the candle beside him.
 function reader(t){putZ(0,0,HOME+.2,PI);Z.begin().play('Idle_Loop',t).end().bend(Z.chest,.42).bend('Neck',.1).bend(Z.head,.2)}

 function setting(t){
  const town=t<10,house=t>=10&&t<65,past=t>=20&&t<40,river=t>=76.2&&t<82.4,trail=t>=65&&!river
  market.root.visible=town;home.root.visible=house;road.root.visible=trail;bridge.root.visible=river;home.out.visible=home.front.visible=home.door.visible=house
  swing(0);home.mess.visible=house&&!past;home.stools[1].rotation.z=past?0:1.45;home.stools[1].position.set(past?1.36:1.75,past?0:.2,past?-.5:.55)
  home.flame.visible=home.halo.visible=false
  if(town){
   air(0x3d4263,.026);mood([0x9fb0ff,.5],[0x8e97d0,1.15,0x4a3630],[0xffb070,.55],[0xffa04a,13,8],[-9,14,5],new V(0,0,MARKET-1))
   bounce.position.set(-.5,2.5,MARKET-1.6);rim.position.set(3,4,-8);rain.fall(t,camera.position.x,1.5,MARKET)
  }else if(house&&!past){
   const lit=t>=47.2,dusk=t<20;air(dusk?0x46507a:0x232a48,dusk?.03:.04);const f=.88+.08*sin(t*17)+.05*sin(t*31)
   mood([0x8fa6ff,dusk?1.9:1.2],[0x7d89c4,dusk?.95:lit?.55:1,0x3a2a28],[0x9db4ff,dusk?1:lit?.5:1.1],lit?[0xffa550,(t<61.6?1.9:3.6)*f,7]:[0x9db4ff,t>=40?3.6:1.8,6],[2.5,6,9],new V(.8,0,HOME+.6))
   rim.position.set(-6,3,1.5);if(lit){home.flame.visible=home.halo.visible=true;candle.tick(t,f);home.flame.scale.set(1,f*1.1,1);home.halo.material.opacity=.45*f;bounce.position.set(-.02,home.top+.55,HOME-.5)}else bounce.position.set(t<43.8?-.1:1.4,t<43.8?.9:1.9,HOME+(t<43.8?.9:-1.5))
   if(t<20)rain.fall(t,1.5,1.2,HOME+12.6,.8)
  }else if(past){
   const wet=t>=37.6;air(wet?0x56648a:0xcdbfa8,wet?.035:.018)
   if(wet){mood([0xaebfff,1.1],[0x93a2d6,1.05,0x4a4038],[0xbfd0ff,1.3],[0xffb870,1.2,6],[-9,10,4],new V(-4.5,0,HOME));rim.position.set(-6,5,-3);bounce.position.set(-2,1.4,HOME);rain.fall(t*1.05,-12.4,1.2,HOME,1.1)}
   else{mood([0xffd9a0,2.5],[0xcfc6d8,1.25,0x8a6a50],[0xffe0b8,.7],[0xffc890,3.4,7],[3.4,6,8],new V(1,0,HOME+.8));rim.position.set(-5,4,3);bounce.position.set(t<32?.4:1,2,HOME+(t<32?1.4:-.9))}
  }else if(river){
   const u=ease(t,76.2,82.4);air(0x5f7cae,.0125);mood([0xb6c8ff,1.7],[0x8fa8e0,1.35,0x46506a],[0xffc9a0,.5+.4*u],[0x9dbcff,2,7],[-14,16,12],new V(0,-1,BRIDGE));rim.position.set(8,3,-9);bounce.position.set(0,3,BRIDGE+3)
  }else{
   const dawn=t>=82.4,z=dawn?ROAD-42:ROAD+(t<69.2?30:t<72.4?12:4)
   air(dawn?0x8795b8:0x1d2748,dawn?.026:.019);road.sky.material.color.setHex(dawn?0xb4bcd8:0x3b4a80);road.moon.visible=road.town.visible=!dawn
   if(dawn)mood([0xffd2b0,1.5],[0xa6b6de,1.5,0x5c5450],[0xffc8a0,.8],[0xbfd0ff,2,6],[9,6,-8],new V(0,0,z));else mood([0xa8c0ff,3],[0x6d84c8,1.25,0x2a2a38],[0xb8ccff,1.6],[0xffa860,t<69.2?16:0,11],[11,15,-9],new V(0,0,z))
   rim.position.set(6,5,-7);bounce.position.set(0,3,dawn?z+3:ROAD+42)
  }
 }
 let ended=false,over=false
 const hide=()=>{for(const o of props)o.visible=false;reins.visible=false;cut(0)}
 function draw(t,dt,s){
  ended=false;over=false;state=s;step=dt
  const shot=shots.findLast(q=>t>=q.at)
  root.visible=true;blade.visible=false;hide();H.root.visible=false
  for(const g of [0,1])people.units[g](gone,dt,s,camera);people.units[2](gone,dt,s,camera);for(const k of ['woodcutter','merchant','weaver','farmer','baker','witness'])people[k].show(t<4.2&&['weaver','farmer'].includes(k)||t<10&&k==='baker')
  setting(t);rig.visible=true;const far=t>=65?240:kept.far;if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix()}
  if(t>=20&&t<40)rig.visible=false
  shot.draw(t)
  let k=1-ease(t,0,1);for(const q of [10,20,40,65,90])k=max(k,1-ease(abs(t-q),.08,.5))
  shut(k)
 }
 function shut(k){veil.visible=k>.004;if(!veil.visible)return;veil.material.opacity=k;veil.quaternion.copy(camera.quaternion);veil.position.copy(camera.position);veil.translateZ(-.1)}
 // The last twenty seconds stand on the map itself. The chapter has already drawn it with its own light and camera.
 const eye=new V(),aim=new V(),cloth=map.ribbon,[hx,hz]=things.horse
 function arrive(t,dt){
  release();root.visible=true;hide();for(const o of [market,home,road,bridge])o.root.visible=false
  eye.copy(camera.position);const back=camera.quaternion.clone(),[wx,wz]=things.wagon
  cloth.visible=t<97.4;blade.visible=t>=99.6
  if(t<95){
   const d=way(t-90,3,4.6,1.45),u=min(1,d/5.51),x=lerp(7.3,hx,u),z=lerp(204,hz,u),yaw=lerp(PI+.1,2.75+.35,ease(u,.5,1))
   ride(x,map.land(x,z),z,yaw,d,0,t,{lean:.04,gaze:new V(lerp(x,wx,.7),floor(wx,wz)+1,lerp(z-6,wz,.8))})
   const q=ease(t,90,95);look(3.1-.5*q,floor(8,200)+.95+.5*q,206.2-.9*q,lerp(8.3,7.6,q),floor(8,200)+1.5,lerp(200.5,198,q),44)
  }else if(t<99.6){
   const p=cloth.position,k=ease(t,95.6,96.7),off=ease(t,97.1,98.2),x=p.x-.62,z=p.z+.12,y=floor(x,z),yaw=Math.atan2(p.x-x,p.z-z)
   putZ(x,y,z,yaw);Z.begin().play('Idle_Loop',t).end().bend(Z.chest,.14)
   const g=p.clone().add(new V(-.04,.1,0)).lerp(at(Z.chest).add(new V(.3,.02,.06)),off);Z.hand(1,g,k,{pole:new V(-.2,-1,.5),fingers:new V(1,.1,-.1),palm:new V(0,-.3,-1)}).grip(1,.5*ease(t,96.6,97.1)).look(g,.95,1.2)
   if(t>=97.4){place(scarf,Z.palm(1,.03,.08).add(new V(0,-.2,0)),0,yaw+.6+.1*sin(t*2.2),.06*sin(t*1.7));wave(scarf,t)}
   const h=at(Z.head),q=ease(t,95,99.6);look(h.x-.35+.2*q,h.y-.02,h.z-1.72+.26*q,h.x+.27,h.y-.24,h.z,36)
  }else{
   // Over the wagon to the village, then down behind his shoulder.
   const g=floor(8,200),a=ease(t,99.6,105.4),k=ease(t,105,109.4)
   camera.position.set(lerp(12.4,8.6,a),g+lerp(1.5,4.4,a),lerp(203.6,206.6,a));aim.set(lerp(9,1.6,a),g+lerp(1.4,-2.9,a),lerp(196,168,a));camera.lookAt(aim)
   camera.position.lerp(eye,k);camera.quaternion.slerp(back,k);camera.fov=lerp(44,kept.fov,k);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }
  if(t<99.6){}else{footZ.visible=false}
  shut(max(1-ease(abs(t-90),.08,.6),0))
 }
 const soft=new V(),wave=(o,t)=>{const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const v=.5-p.getY(i)/.52;p.setZ(i,.05*v*sin(t*3.1+v*4+p.getX(i)*5))}p.needsUpdate=true;o.geometry.computeVertexNormals()}
 // Give the lights, camera and skeleton back to the chapter.
 function release(){
  if(over)return
  over=true
  for(const [l,k,c,p,g,d] of kept.lights){l.intensity=k;l.color.copy(c);l.position.copy(p);if(g)l.groundColor.copy(g);if(d!==undefined)l.distance=d}
  sun.target.position.copy(kept.target);sun.target.updateMatrixWorld();sun.shadow.needsUpdate=true
  camera.fov=kept.fov;camera.far=kept.far;blade.quaternion.copy(kept.grip);camera.updateProjectionMatrix();blade.visible=true
 }
 // The skeleton goes back once the film no longer poses it.
 function whole(){
  rig.rotation.set(0,PI,0);rig.rotation.order='XYZ';rig.visible=true
  for(const [b,q,p,s] of joints){b.quaternion.copy(q);b.position.copy(p);b.scale.copy(s)}
 }
 function end(){if(ended)return;ended=true;over=false;release();whole();hide();root.visible=veil.visible=false;H.busy=false;H.root.visible=true;cloth.visible=false}
 return {draw,arrive,release,whole,end,rewind(){ended=false;over=false},cliff,
  dispose(renderer){
   end();cut.remove();root.removeFromParent();veil.removeFromParent()
   const seen=new Set(),used=new Set(),list=m=>[m,...Object.values(m).filter(v=>v?.isTexture)]
   scene.traverse(o=>{if(o.geometry)used.add(o.geometry);for(const m of [o.material].flat())if(m)for(const r of list(m))used.add(r)})
   const free=o=>{if(o&&!seen.has(o)&&!used.has(o)){seen.add(o);o.dispose?.()}}
   root.traverse(o=>{free(o.geometry);free(o.skeleton);if(o.isInstancedMesh)o.dispose();for(const m of [o.material].flat())if(m)list(m).forEach(free)})
   renderer.renderLists.dispose()
  }}
}
