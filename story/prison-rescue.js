import * as T from 'three'
import {person} from './people.js'
import {sister,chain} from './sister.js'
import {cloth,blueCloth,sleeve,handMark} from './cloth.js'
import {bars,cell} from './prison-route.mjs'
const {sin,cos,PI,max,min,hypot}=Math,{smoothstep:ease}=T.MathUtils,V=T.Vector3,Q=T.Quaternion
const point=o=>o.getWorldPosition(new V()),bump=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
// CS02 · Reunion, and Lyra in the prison before and after it.
export function rescue(scene,rig,actor,blade,shadow,get){
 const Z=person(rig,'zafu'),L=sister(actor,scene,shadow,get),veins=handMark(Z,1)
 const cuff=get('cuff');cuff.scale.setScalar(.17);scene.add(cuff);cuff.traverse(o=>{o.castShadow=false})
 const links=chain(scene,get,70,.1),tip=new T.Object3D();tip.position.set(0,1.58,0);blade.add(tip)
 const laid=new T.Mesh(blade.geometry,blade.material);laid.frustumCulled=false;laid.position.set(-1.5,.045,-15.15);laid.rotation.set(PI/2,.02,.5);laid.visible=false;scene.add(laid)
 const bladeRest=blade.quaternion.clone(),wall=new V(1.1,1.55,-16.82),lock=new V(-.2,.05,-14.44),fallen=new V(-.2,.045,-14.5),view=new T.PerspectiveCamera(),q=new Q(),up=new V(0,1,0)
 // Between the two of them: `a` runs from him to her, `b` toward the camera.
 const D=new V(.839,0,-.544),P=new V(.544,0,.839),mid=new V(-.37,0,-14.36),on=(a,b,y)=>mid.clone().addScaledVector(D,a).addScaledVector(P,b).setY(y)
 // The blue piece of her cape. He carries it from the first morning and leaves with it on his arm.
 const wool=blueCloth(),blue=new T.MeshStandardMaterial({map:wool,alphaTest:.5,side:T.DoubleSide,roughness:.88}),rag=cloth(7,12,.13,.34,blue);scene.add(rag.mesh)
 const linen=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#b7a98f';x.fillRect(0,0,128,128);for(let i=0;i<900;i++){x.fillStyle=i%2?'#8d7f6733':'#e0d5bd33';x.fillRect((i*37)%128,(i*53)%128,i%3?1:9,i%3?9:1)}const g=x.createRadialGradient(58,66,3,58,66,26);g.addColorStop(0,'#5a0c10dd');g.addColorStop(.6,'#6a181899');g.addColorStop(1,'#6a181800');x.fillStyle=g;x.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})()
 sleeve(L,0,.64,.92,new T.MeshStandardMaterial({map:linen,roughness:.95,side:T.DoubleSide}),{turns:4,ridge:.0026,lift:.004})
 const plain=new T.MeshStandardMaterial({map:wool.clone(),roughness:.88,side:T.DoubleSide,transparent:false});plain.map.repeat.set(.76,.72);plain.map.offset.set(.12,.14);plain.map.needsUpdate=true
 const turnsShown={value:0};plain.onBeforeCompile=s=>{s.uniforms.shown=turnsShown;s.vertexShader='varying vec2 vRoll;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRoll=uv;');s.fragmentShader='varying vec2 vRoll;uniform float shown;\n'+s.fragmentShader.replace('#include <map_fragment>','if(vRoll.y*4.+vRoll.x>shown*5.05)discard;\n#include <map_fragment>')}
 const wrap=sleeve(Z,1,.52,.86,plain,{turns:4,ridge:.0035,lift:.008,cap:1.3}),knot=new T.Mesh(new T.TorusKnotGeometry(.014,.0075,40,6,2,3),plain.clone());knot.material.onBeforeCompile=()=>{};knot.position.copy(wrap.spot(.72,.6,.06));wrap.elbow.add(knot);knot.frustumCulled=false
 const tails=[cloth(3,7,.035,.13,blue),cloth(3,7,.03,.1,blue)];for(const t of tails)scene.add(t.mesh)
 function swing(goal,k){
  const from=point(tip).sub(point(blade)).normalize(),to=goal.clone().sub(point(blade)).normalize(),w=blade.parent.getWorldQuaternion(new Q())
  blade.quaternion.slerp(w.clone().invert().multiply(new Q().setFromUnitVectors(from,to)).multiply(w).multiply(blade.quaternion),k);blade.updateMatrixWorld(true)
 }
 let wasFilm=false,wasWrap=false
 return (s,camera,dt)=>{
  const {lyra:l,p,time}=s,t=s.action,f=s.film,active=s.phase!=='play',film=s.phase==='film',h=l.floor||0
  if(film!==wasFilm){rag.reset();wasFilm=film}
  blade.quaternion.copy(bladeRest);blade.visible=!(film||p.evade&&!p.wolfStep||active&&t>2.3);laid.visible=film||active&&t>2.3
  const facing=-.995,foot=()=>point(L.bones('FootR')).add(new V(0,.035,0))
  if(!active){
   L.follow(l,time,dt)
   if(s.stage<3){
    // At the bars. Both hands on the iron, then one of them on the cord.
    const pull=s.cord>0?bump(s.cord,0,.12,1.1,1.8):0,down=s.cord>0?ease(s.cord,.1,.5)*(1-ease(s.cord,.9,1.6)):0,busy=s.on==='arena'?1:ease(7-hypot(p.x-l.x,p.z-l.z),0,2)
    L.play('Idle_Talking_Loop',time,s.stage?0:.8*bump(time%6,.2,.8,3,3.8)).end()
    const target=s.boss?.hp?s.boss:p;L.look(new V(target.x,(target.floor||0)+1.4,target.z),.9,1).bend(L.chest,.08+.12*down)
    const grip={fingers:new V(-.2,.75,.65),palm:new V(0,-.2,1)}
    L.hand(1,new V(bars.x-.28,1.2+.02*sin(time),-12.72),1,{...grip,pole:new V(-.5,-1,0)}).grip(1,.75)
    L.hand(0,new V(bars.x+.2,1.28,-12.72).lerp(new V(bars.x+.34,1.5-.34*down,bars.z+.06),pull),1,{...grip,pole:new V(.5,-1,0)}).grip(0,.8)
   }else{L.end();if(s.stage===3)L.look(new V(p.x,1.5,p.z),ease(7-hypot(p.x-l.x,p.z-l.z),0,3),1)}
  }else{
   const turn=film?facing+.695*ease(f,43.2,45):l.yaw+(facing-l.yaw)*ease(t,1.75,2.8),step=film?(.31*ease(f,5.2,6.6)-.2*ease(f,11.4,12.8))*(1-ease(f,42.4,44.6)):0
   L.stand(l.x-D.x*step,0,l.z-D.z*step,turn).begin().play('Idle_Loop',time)
   if(film){
    L.play('Walk_Loop',.4+1.05*(f-5.2),.75*bump(f,5.2,5.5,6.2,6.7)).play('Walk_Loop',1.6-.9*(f-11.4),.6*bump(f,11.4,11.7,12.4,12.9))
    const talk=max(...[[.8,2.2],[7,8.6],[26,28],[33,35.4],[41,42]].map(([a,b])=>bump(f,a,a+.4,b,b+.7)));L.play('Idle_Talking_Loop',f+1,.38*talk)
   }else L.play('Crouch_Idle_Loop',time,.18*bump(t,.3,.8,1.5,2.2))
   L.end()
  }
  if(active){
   const own=film?1-ease(f,44.2,45):ease(t,.02,.45)
   Z.begin().play('Idle_Loop',time+.9)
   if(film){const talk=max(...[[4,5.4],[10,12.4],[22,24.6],[30,32],[38,39.6],[43,44.3]].map(([a,b])=>bump(f,a,a+.4,b,b+.7)));Z.play('Idle_Talking_Loop',f,.34*talk)}
   const low=film?0:bump(t,.1,.75,1.95,2.75);if(low)Z.play('Fixing_Kneeling',1.5+.25*t,low)
   Z.end(own)
   if(!film){
    // The blade goes down through the bolt, not near her.
    Z.look(lock,low,1)
    const raise=bump(t,.35,1.05,1.36,1.54),drive=bump(t,.3,.85,1.85,2.3),goal=lock.clone().add(new V(-.95,.86+.3*raise,.66).multiplyScalar(1+.16*raise))
    const grasp=goal.clone();Z.hand(1,grasp,drive,{pole:new V(-.6,-.5,1)}).hand(0,grasp.clone().lerp(lock,.1).add(new V(-.02,.02,-.05)),drive,{pole:new V(-.6,-.6,-.9)}).grip(0,.8*drive).grip(1,.6*drive)
    swing(lock.clone().add(new V(-.03*raise,.02+.1*raise,.02*raise)),drive)
    L.look(t<1.7?lock.clone().setY(.2):point(Z.head),.75,1)
   }
  }
  const wrist=(w,i,k=.12)=>point(w.arms[i][2]).lerp(point(w.arms[i][1]),k)
  let ragPins=null,wrapped=s.wrap?1:0
  if(film){
   const eye=w=>point(w.head).add(new V(0,.07,0)),live=1-ease(f,43.4,44.6)
   const show=bump(f,.2,1.2,5.4,6.6),hands=bump(f,14.8,16,40.6,42.2),tie=bump(f,33.2,34.2,38.7,39.6),bandage=bump(f,28.6,29.6,32,33)
   // Where their hands meet, a little below the heart.
   const meet=on(-.03,.03,1.07+.006*sin(f*1.4)),scarf=on(-.05,.1,1.17)
   const far=new V(-3,.8,-8)
   const zGoal=eye(L).lerp(scarf,.55*bump(f,1.9,2.4,3.3,3.9)).lerp(meet,.8*bump(f,18.4,19,20.6,21.4)).lerp(meet,.85*bump(f,29.8,30.2,31.4,32)).lerp(meet,.7*bump(f,35.6,36.2,37.4,38)).lerp(far,ease(f,43.5,44.3))
   const lGoal=eye(Z).lerp(scarf,.8*bump(f,.3,.8,2.6,3.4)).lerp(meet,.95*bump(f,15.2,15.8,20.4,21.4)).lerp(meet,.8*bump(f,24.6,25.2,25.9,26.6)).lerp(meet,bump(f,33.6,34.2,38.6,39.3)).lerp(far,ease(f,43.4,44.2))
   Z.look(zGoal,1,.95);L.look(lGoal,1,1)
   L.bend(L.head,.03*sin(f*1.3)+.1*bump(f,26.4,27,29,30),0,.06*bump(f,7.4,8,10,11));Z.bend(Z.head,.05*bump(f,30,30.6,33,34),0,-.05*bump(f,10,10.6,13,14))
   Z.bend(Z.chest,.07*hands);L.bend(L.chest,.05*hands+.04*tie)
   // He holds the torn piece beside the torn edge of her cape.
   Z.hand(0,scarf.clone().addScaledVector(D,-.12),show,{pole:new V(-.4,-1,-.5),fingers:D.clone().add(new V(0,.55,0)),palm:P.clone().negate()}).grip(0,.55*show)
   // Her palm finds his cheek.
   const touch=bump(f,7.6,8.7,10.6,11.6),cheek=point(Z.head).addScaledVector(P,.09).addScaledVector(D,.05).add(new V(0,-.085,0))
   L.hand(0,cheek,touch,{pole:new V(.4,-1,.6),fingers:D.clone().negate().multiplyScalar(.7).add(new V(0,.8,0)),palm:P.clone().negate().addScaledVector(D,-.4)}).open(0,.8*touch)
   // His marked hand lies in both of hers. Her thumb moves over the black lines.
   const lay=meet.clone().addScaledVector(D,-.055).add(new V(0,.012,0));Z.hand(1,lay,hands,{pole:P.clone().multiplyScalar(.35).add(new V(-.3,-1,0)),fingers:D.clone().add(new V(0,-.06,0)),palm:new V(0,-1,0).addScaledVector(P,-.25)}).open(1,.55*hands)
   const under=meet.clone().addScaledVector(D,.1).add(new V(0,-.052,0));L.hand(1,under,hands*(1-tie),{pole:new V(.3,-1,-.5),fingers:D.clone().negate().addScaledVector(P,.35),palm:new V(0,1,0)}).open(1,.45*hands*(1-tie)).grip(1,.18*hands*(1-tie))
   const over=meet.clone().addScaledVector(D,.105).addScaledVector(P,.012+.01*sin(f*2.2)).add(new V(0,.062,0)),cover=hands*(1-tie)*(1-.0*bandage);L.hand(0,over,cover,{pole:P.clone().add(new V(.2,-.8,0)),fingers:D.clone().negate().addScaledVector(P,-.3),palm:new V(0,-1,0)}).open(0,.4*cover).grip(0,.14*cover)
   // His other hand turns her wrist and sees the bandage.
   if(bandage>0)Z.hand(0,wrist(L,0,.42).addScaledVector(D,-.075).add(new V(0,.05,0)),bandage,{pole:new V(-.4,-1,-.6),fingers:D.clone().addScaledVector(P,.6),palm:new V(0,-1,0)}).grip(0,.3*bandage)
   // The knot: twice around, then both ends drawn tight.
   const w=wrist(Z,1,.3),turnA=(f-34.2)*4.4,round=bump(f,34.2,34.6,36.4,36.9),tight=bump(f,36.8,37.4,38.4,39)
   const left=w.clone().addScaledVector(P,.085).add(new V(0,.055,0)).addScaledVector(up,.05*sin(turnA)*round).addScaledVector(P,.05*cos(turnA)*round).addScaledVector(P,.05*tight).addScaledVector(D,.07)
   const right=w.clone().addScaledVector(P,-.075).add(new V(0,.055,0)).addScaledVector(up,-.045*sin(turnA)*round).addScaledVector(P,-.03*cos(turnA)*round).addScaledVector(P,-.05*tight).addScaledVector(D,.07)
   if(tie>0){
    L.hand(0,left,tie,{pole:P.clone().add(new V(.2,-1,0)),fingers:D.clone().negate().add(new V(0,-.35,0)).addScaledVector(P,-.35),palm:P.clone().negate().add(new V(0,-.5,0))}).grip(0,.5*tie)
    L.hand(1,right,tie,{pole:P.clone().negate().add(new V(.2,-1,0)),fingers:D.clone().negate().add(new V(0,-.35,0)).addScaledVector(P,.35),palm:P.clone().add(new V(0,-.5,0))}).grip(1,.5*tie)
   }
   wrapped=ease(f,34.4,37.2)
   const zh=Z.palm(0,.02,.09),la=L.palm(0,.02,.1),lb=L.palm(1,.02,.1)
   if(f<33.4){const a=zh.clone().addScaledVector(D,-.03),b=zh.clone().addScaledVector(D,.05);if(show>.02||f<6.6)ragPins=[[1,0,a],[3,0,zh],[5,0,b]]}
   else if(f<37.2){const a=la.clone().lerp(w.clone().add(new V(0,.05,0)),.55);ragPins=f<34.4?[[1,0,la.clone().addScaledVector(D,-.03)],[5,0,la.clone().addScaledVector(D,.03)]]:[[3,0,la],[3,5,a],[3,11,lb]]}
  }
  // ------------------------------------------------ cloth
  const slim=film?1-.75*ease(f,34.4,36.8):1
  rag.mesh.visible=!!ragPins
  if(ragPins){const chest=point(L.chest),own=point(Z.chest);rag.step(dt||1/60,ragPins,(a,i)=>{for(const c of [chest,own]){const x=a[i]-c.x,z=a[i+2]-c.z,d=hypot(x,z);if(d<.17&&a[i+1]>c.y-.7&&d>1e-4){a[i]=c.x+x/d*.17;a[i+2]=c.z+z/d*.17}}})}
  turnsShown.value=wrapped;wrap.mesh.visible=wrapped>.01;knot.visible=wrapped>.96
  const tied=film?f>37:s.wrap;for(const [i,o] of tails.entries()){o.mesh.visible=tied;if(tied){if(!wasWrap)o.reset();const k=knot.getWorldPosition(new V()),e=point(wrap.elbow).sub(point(Z.arms[1][2])).normalize().multiplyScalar(.014);o.step(dt||1/60,[[0,0,k.clone().add(e)],[2,0,k.clone().sub(e)]],null,.5+.6*i)}}
  wasWrap=tied
  veins(film||s.stage===4?1:.6);L.moon.visible=true
  // ------------------------------------------------ iron
  // The bolt breaks at 1.56 s. The cuff springs open and the chain falls slack.
  const drop=s.free&&!film&&active?ease(t,1.56,1.95):s.free?1:0,ankle=foot()
  cuff.position.copy(ankle).lerp(fallen,drop);if(drop>0&&drop<1)cuff.position.y+=.09*sin(drop*PI)
  cuff.quaternion.setFromUnitVectors(new V(0,0,1),up).slerp(q.setFromEuler(new T.Euler(.1,.4,.5)),drop)
  links.visible=cuff.visible=s.stage!==4||l.z<-9
  if(links.visible){const d=cuff.position.distanceTo(wall);links.hang(wall,cuff.position.clone().add(new V(.05,-.01,-.06)),min(1.1,.2+max(0,4.6-d)*.32)+.05*drop*sin(t*20)*Math.exp(-max(0,t-1.56)*4))}
  if(!active)return
  // ------------------------------------------------ camera
  const u=ease(t,0,.7),eye=on(.0,1.95,1.1),focus=on(.0,-.05,.84)
  if(!film&&t>1.75){const k=ease(t,1.75,2.8);eye.lerp(on(-.05,1.5,1.5),k);focus.lerp(on(0,0,1.33),k)}
  let fov=51
  if(film){
   const zh=point(Z.head).add(new V(0,.05,0)),lh=point(L.head).add(new V(0,.05,0)),hand=on(.02,.04,1.1),tw=wrist(Z,1,.25)
   const shot=(a,b,e0,f0,e1=e0,f1=f0,v0=40,v1=v0)=>{const k=ease(f,a,b);eye.copy(e0).lerp(e1,k);focus.copy(f0).lerp(f1,k);fov=v0+(v1-v0)*k}
   if(f<4)shot(0,4,on(-.05,1.5,1.5),on(0,0,1.33),on(0,1.22,1.46),on(.02,0,1.36),51,44)
   else if(f<7)shot(4,7,on(.72,.42,1.6),zh,on(.68,.36,1.58),zh,36,33)
   else if(f<10)shot(7,10,on(-.72,.44,1.62),lh,on(-.66,.4,1.6),lh,36,33)
   else if(f<13)shot(10,13,on(.5,.52,1.55),zh,on(.42,.5,1.54),zh,34,31)
   else if(f<15.8)shot(13,15.8,on(.05,1.32,1.5),on(0,0,1.36),on(.03,1.12,1.45),on(0,0,1.3),46,42)
   else if(f<21)shot(15.8,21,on(-.1,.62,1.42),hand,on(-.02,.52,1.36),hand,33,29)
   else if(f<25.4)shot(21,25.4,on(.6,.5,1.56),zh,on(.52,.47,1.54),zh,35,32)
   else if(f<29.6)shot(25.4,29.6,on(-.5,.5,1.52),lh,on(-.42,.47,1.5),lh,34,29)
   else if(f<33)shot(29.6,33,on(.32,.66,1.36),wrist(L,0,.4),on(.38,.62,1.46),zh,34,36)
   else if(f<35.4)shot(33,35.4,on(-.62,.52,1.56),lh.clone().lerp(hand,.12),on(-.56,.5,1.52),lh.clone().lerp(hand,.2),38,36)
   else if(f<38.4)shot(35.4,38.4,tw.clone().addScaledVector(P,.44).addScaledVector(D,-.12).add(new V(0,.32,0)),tw,tw.clone().addScaledVector(P,.38).addScaledVector(D,-.04).add(new V(0,.28,0)),tw,36,33)
   else if(f<42.4)shot(38.4,42.4,on(0,1.2,1.52),on(0,0,1.36),on(0,.98,1.5),on(0,0,1.42),44,38)
   else shot(42.4,45,new V(1.9,2.1,-16.3),new V(-1.6,1.25,-12.6),new V(2.3,2.4,-16.35),new V(-5.6,.2,-7),46,51)
  }
  camera.position.lerp(eye,u);view.position.copy(camera.position);view.lookAt(focus);camera.quaternion.slerp(view.quaternion,u)
  const want=51+(fov-51)*u;if(Math.abs(camera.fov-want)>.01){camera.fov=want;camera.updateProjectionMatrix()}
 }
}
