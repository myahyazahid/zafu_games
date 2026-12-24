import * as T from 'three'
import {person} from './people.js'
import {sister,pendant,chain} from './sister.js'
import {ink} from './film-kit.js'
const {sin,PI}=Math,{smoothstep:ease}=T.MathUtils,V=T.Vector3,Q=T.Quaternion
const point=o=>o.getWorldPosition(new V()),bump=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
// CS02 · Reunion, and Lyra in the prison before and after it.
export function rescue(scene,rig,actor,blade,shadow,get){
 const Z=person(rig,'zafu'),L=sister(actor,scene,shadow,get),mark=ink(L,0),his=pendant(Z,get)
 const loose=get('crescent'),cuff=get('cuff');loose.scale.setScalar(.1);cuff.scale.setScalar(.15);scene.add(loose,cuff)
 // Its shadow is too small to see, but would compile one more shader in the middle of the scene.
 cuff.traverse(o=>{o.castShadow=false})
 const links=chain(scene,get,40,.11),tip=new T.Object3D();tip.position.set(0,1,0);blade.add(tip)
 const bladeRest=blade.quaternion.clone(),hook=new V(1.55,1.72,7.43),fallen=new V(.95,.05,7.95),view=new T.PerspectiveCamera(),q=new Q()
 const down=new V(0,-1,0),shafts=scene.getObjectsByProperty('name','Light shaft')
 function swing(goal,k){
  const from=point(tip).sub(point(blade)).normalize(),to=goal.clone().sub(point(blade)).normalize(),up=blade.parent.getWorldQuaternion(new Q())
  blade.quaternion.slerp(up.clone().invert().multiply(new Q().setFromUnitVectors(from,to)).multiply(up).multiply(blade.quaternion),k);blade.updateMatrixWorld(true)
 }
 return (s,camera,dt)=>{
  const {lyra:l,p,time}=s,t=s.action,f=s.film,active=s.phase!=='play',film=s.phase==='film'
  const rise=s.free?ease(t,1.75,2.8):0,contact=bump(t,.35,.89,2.3,2.8)
  blade.quaternion.copy(bladeRest);blade.visible=!(film||p.evade||active&&t>2.24)
  s.placeCrescent=j=>{j.visible=false}
  if(!active){
   L.follow(l,time,dt)
   if(!s.free)L.play('Crouch_Idle_Loop',time)
   L.end()
  }else{
   const turn=film?-.93+3.6*ease(f,23.4,25):l.yaw+(-.93-l.yaw)*ease(t,1.6,2.8)
   // She takes one step closer before she touches his face.
   const near=film?ease(f,4.9,6)*(1-.45*ease(f,8.7,9.6))*(1-.5*ease(f,23.2,24.6)):0
   L.stand(l.x-.24*near,0,l.z+.18*near,turn).begin().play('Crouch_Idle_Loop',time).play('Idle_Loop',time,rise)
   if(film)L.play('Walk_Loop',.45+1.3*(f-4.9),.8*bump(f,4.9,5.2,5.6,6))
   if(film)L.play('Idle_Talking_Loop',f+1,.7*Math.max(bump(f,.8,1.1,1.8,2.4),bump(f,20.8,21.3,22.8,23.4)))
   L.end()
  }
  if(!s.free){
   // The iron holds her wrist up and out.
   L.hand(0,point(L.chest).add(new V(.24,.02,.2)),1-.4*contact,{pole:new V(.4,-1,.5),fingers:new V(-.4,.8,.3),palm:new V(-1,-.3,0)}).look(new V(p.x,1.5,p.z),ease(6-Math.hypot(p.x-l.x,p.z-l.z),0,3),.9)
  }
  const wrist=()=>point(L.arms[0][2]).lerp(point(L.arms[0][1]),.14)
  if(active){
   // Zafu puts his weapon stance down and moves like a brother.
   const own=film?1-ease(f,24.4,25):ease(t,.05,.5)
   Z.begin().play('Idle_Loop',time+.9)
   if(film)Z.play('Idle_Talking_Loop',f,.6*bump(f,2.9,3.3,4.7,5.3))
   else Z.play('Crouch_Idle_Loop',time,.75*bump(t,.14,.61,1.9,2.74))
   Z.end(own)
   if(!film){
    const bow=bump(t,.14,.61,1.9,2.74);Z.bend(Z.chest,.3*bow).look(wrist(),bow,1)
    const key=wrist();Z.hand(0,key.clone().add(new V(-.03,-.07,.05)),contact,{pole:new V(-.6,-1,.2),fingers:new V(.7,.3,-.5),palm:new V(.2,1,.2)}).grip(0,.5*contact)
    const drive=bump(t,.58,1.16,1.73,2.25);Z.hand(1,new V(-.3,.98,8.86),drive,{pole:new V(-.4,-1,.6)})
    swing(key.clone().add(new V(.02,-.1+.2*ease(t,1.16,1.59),.12)),drive)
    L.look(t<1.2?key:point(Z.head),1-.4*rise,.9)
   }
  }
  // A shaft of light would cut across his face in the two close shots.
  const close=film&&(f>=2.9&&f<5.4||f>=19.4&&f<20.6);for(const o of shafts)o.visible=!close
  let free=0
  if(film){
   const eyes=w=>point(w.head).add(new V(0,.08,0)),zf=Z.facing(Z.chest),lf=L.facing(L.chest)
   // Eyes find each other, drop to the crescent, then to the wrist.
   const gem=bump(f,8.7,9.5,12.5,13.4),hurt=bump(f,14.4,15.2,19.2,20.4)
   const between=point(Z.chest).lerp(point(L.chest),.5).add(new V(0,-.06,.1))
   Z.look(eyes(L).lerp(between,gem).lerp(wrist(),hurt*.5),(1-ease(f,24.2,24.8))*(1-.35*gem),.85)
   L.look(eyes(Z).lerp(between,gem*.9).lerp(wrist(),hurt*.75),(1-.8*ease(f,22.9,23.8))*(1-.35*gem-.2*hurt),1)
   L.bend(L.head,.03*sin(f*1.5),0,.07*bump(f,5.4,6,7.8,8.6))
   // "I know your eyes." Her hand comes up to his cheek.
   const touch=bump(f,5.5,6.5,8.1,8.9),cheek=point(Z.head).add(new V(.1,-.03,-.1))
   L.hand(1,cheek,touch,{pole:new V(-.2,-1,-.7),fingers:new V(-.55,.8,.25),palm:new V(-.8,-.1,.6)}).open(1,.85*touch)
   // He unfastens the crescent, lays it in her palm, and she closes it at her collar.
   const own=his.getWorldPosition(new V()),place=L.moon.getWorldPosition(new V())
   const take=bump(f,8.9,9.6,11.4,12.1),lift=ease(f,9.7,10.6)
   Z.hand(0,own.clone().addScaledVector(zf,.07).add(new V(0,-.09,0)).lerp(between.clone().addScaledVector(zf,-.12).add(new V(0,.03,0)),lift),take,{pole:new V(-.5,-1,.6),fingers:new V(.45,.75,-.35).lerp(new V(.8,.15,-.55),lift),palm:zf.clone().negate().lerp(down,lift)}).grip(0,.35*take)
   const hold=bump(f,9.8,10.6,13,13.9),wear=ease(f,11.5,12.4)
   const bowl=between.clone().addScaledVector(lf,-.1).add(new V(0,-.05,0)),collar=place.clone().addScaledVector(lf,.07).add(new V(0,-.08,0))
   L.hand(0,bowl.lerp(collar,wear),hold,{pole:new V(.6,-1,.3),fingers:lf.clone().lerp(new V(-.35,.85,-.2),wear),palm:new V(0,1,0).lerp(lf.clone().negate(),wear)}).open(0,.9*hold*(1-wear)).grip(0,.3*hold*wear)
   free=f>9.55&&f<12.5?1:0
   if(free){
    const a=Z.palm(0,.03,.1),b=L.palm(0,.025,.08);loose.position.copy(own).lerp(a,ease(f,9.55,9.75)).lerp(b,ease(f,10.7,11.1)).lerp(place,ease(f,12.1,12.5))
    loose.rotation.set(-.9*bump(f,10.3,10.7,11.5,12.2),actor.rotation.y+PI*(1-ease(f,10.7,11.6)),0)
   }
   // The mark burns up her forearm. She holds it with the other hand.
   const raise=bump(f,14.3,15.4,19.6,20.8),arm=point(L.chest).addScaledVector(lf,.27).add(new V(.05,-.03,.1))
   L.hand(0,arm.add(new V(0,.004*hurt*sin(f*39),0)),raise,{pole:new V(.6,-1,.4),fingers:new V(-.5,.62,.25),palm:new V(-.5,-.1,-.8)}).grip(0,.45*raise)
   const hold2=bump(f,15.2,16,19.8,20.7);L.bend(L.chest,.12*hurt)
   L.hand(1,point(L.arms[0][1]).lerp(point(L.arms[0][2]),.42).add(new V(-.05,-.05,-.03)),hold2,{pole:new V(-.4,-1,-.5),fingers:new V(.7,.25,.55),palm:new V(.2,.3,.9)}).grip(1,.7*hold2)
   // "Don't look in the mirror." She takes his arm.
   const plead=bump(f,20.6,21.5,23,23.8);L.hand(1,point(Z.arms[0][1]).add(new V(.05,.03,-.03)),plead,{pole:new V(-.2,-1,-.6),fingers:new V(-.8,.2,.5),palm:new V(0,-.7,.6)}).open(1,plead).grip(1,.45*plead)
  }
  his.visible=film?f<9.55:!s.free;L.moon.visible=film?f>=12.5:s.free;loose.visible=!!free
  mark(film?.02+.98*ease(f,14,18.8):s.mark?1:0,film?bump(f,14.2,15.6,18.6,21):0)
  if(film&&f<14)mark(0)
  // The cuff opens and drops with its chain.
  const drop=ease(t,1.56,2.05),w=wrist(),along=point(L.arms[0][2]).sub(point(L.arms[0][1])).normalize()
  cuff.position.copy(s.free?fallen:w);if(s.free&&active&&!film){cuff.position.copy(w).lerp(fallen,drop);cuff.position.y=Math.max(.05,w.y-9.8*Math.max(0,t-1.56)**2/2)}
  cuff.quaternion.setFromUnitVectors(new V(0,0,1),along).slerp(q.setFromEuler(new T.Euler(PI/2,0,.6)),s.free?drop:0)
  links.visible=cuff.visible=s.stage!==4||l.z>0
  if(links.visible)links.hang(hook,cuff.position,s.free?.1+.75*drop:.26+.05*sin(t*14)*contact)
  if(!active)return
  const u=ease(t,0,.62),eye=new V(.58,1.33,10.12),focus=new V(.045,1.02,8.31)
  if(film){
   // All angles stay on one side of the two of them.
   const shot=(from,to,a,b,c=a,d=b)=>{const u=ease(f,from,to);eye.set(...a).lerp(new V(...c),u);focus.set(...b).lerp(new V(...d),u)}
   const W=point(L.arms[0][2]).lerp(point(L.arms[0][1]),.3)
   if(f<2.9)shot(0,2.9,[.42,1.5,9.73],[.06,1.29,8.29],[.38,1.5,9.62])
   else if(f<5.4)shot(2.9,5.4,[.8,1.5,8.34],[-.27,1.44,8.46],[.72,1.5,8.34])
   else if(f<8.9)shot(5.4,8.9,[-.06,1.54,9.26],[.3,1.44,8],[-.03,1.53,9.12])
   else if(f<13.7)shot(8.9,13.7,[.5,1.52,9.36],[.04,1.2,8.24],[.36,1.45,9.02],[.1,1.24,8.18])
   else if(f<17.1)shot(13.7,17.1,[-.5,1.62,9.72],[.36,1.24,8],[-.36,1.55,9.4])
   else if(f<19.4){eye.set(W.x+.05,W.y+.16,W.z+.5);focus.copy(W)}
   else if(f<20.6)shot(19.4,20.6,[.74,1.5,8.34],[-.27,1.44,8.46],[.68,1.5,8.34])
   else if(f<23)shot(20.6,23,[-.05,1.54,9.2],[.38,1.46,8],[-.02,1.53,9.02])
   else shot(23,25,[-1.1,1.8,10.9],[.2,1.2,8.29],[-1.4,1.9,11.35],[.06,1.2,8.29])
  }
  camera.position.lerp(eye,u);view.position.copy(camera.position);view.lookAt(focus);camera.quaternion.slerp(view.quaternion,u)
 }
}
