import * as T from 'three'
import {person} from './people.js'
import {sister} from './sister.js'
import {ink} from './film-kit.js'
import {edge} from './escape-route.mjs'
const V=T.Vector3,{PI,sin,cos,min,max}=Math,{smoothstep:ease,lerp}=T.MathUtils
const point=o=>o.getWorldPosition(new V()),bump=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
// Both walk around their own end of the ledge before they sit.
let trip,ways
export function homeward(s,t){
 if(trip!==s.end){
  trip=s.end
  const way=pts=>new T.CatmullRomCurve3(pts.map(([x,z])=>new V(x,0,z)),false,'centripetal')
  const {x,z,lyra:l}=trip
  ways=[way([[x,z],[x*.4-1.3,z*.55+3],[-2.72,4.7],[-2.5,3.2],[-.75,2.85]]),way([[l.x,l.z],[max(l.x,.4),l.z*.55+3.4],[2.74,4.8],[2.5,3.25],[.75,2.85]])]
 }
 return [[ways[0],0,9.6],[ways[1],1.2,12.9]].map(([w,a,b])=>{
  const v=min(1,max(0,(t-a)/(b-a))),u=v+.16*sin(2*PI*v)*-.5*(1-v),k=min(1,max(0,u)),p=w.getPointAt(k),d=w.getTangentAt(k),turn=ease(t,b-.7,b+.5)
  const yaw=Math.atan2(d.x,d.z),back=PI*(yaw<0?-1:1)
  return {x:p.x,z:p.z,yaw:yaw+(back-yaw)*turn,far:k*w.getLength(),gait:ease(t,a+.1,a+.7)*(1-ease(t,b-.7,b)),done:ease(t,b,b+1.5)}
 })
}
// CS05 · Ending, and Lyra on the bridge before it.
export function epilogue(scene,shadow,player,ly,blade,get,home){
 const Z=person(player,'zafu'),L=sister(ly,scene,shadow,get),mark=ink(L,0),foot=L.foot,down=new V(0,-1,0)
 const iris={value:0}
 // Paint the brief eclipse in rest-mesh coordinates so it follows skinning.
 ly.traverse(o=>{
  if(!o.isMesh)return
  o.material.onBeforeCompile=shader=>{
   shader.uniforms.blink=iris
   shader.vertexShader='varying vec3 restLy;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n restLy=position;')
   shader.fragmentShader='uniform float blink;varying vec3 restLy;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float r=length((restLy.xy-vec2(.0316,1.519))*vec2(1.,1.06));
    float ring=1.-smoothstep(.0013,.0032,abs(r-.0055));
    vec3 eye=vec3(.013,.002,.028)+vec3(.68,.11,1.48)*ring;
    outgoingLight=mix(outgoingLight,eye,blink*(1.-smoothstep(.0072,.01,r))*step(.05,restLy.z));
    #include <opaque_fragment>`)
  }
 })
 const bell=get('bell'),bench=get('slab');scene.add(bell,bench)
 bell.scale.setScalar(.72);bell.position.set(.78,.15,2.75);bell.rotation.set(1.86,.2,-.55)
 bench.position.set(0,-.24,3.7);bench.scale.set(.86,1,.62)
 return (s,camera,dt)=>{
  const {phase,p,wolf:w,lyra:l,film:t,clock:c}=s
  const slip=phase==='slip',pull=phase==='pull',film=phase==='film'
  const hold=slip||pull
  const at=(x,y,z,X,Y,Z)=>{camera.position.set(x,y,z);camera.lookAt(X,Y,Z)}
  home(s,camera);mark(1);s.placeCrescent=o=>{o.visible=false}
  if(!hold&&!film)L.follow(l,s.time,dt).end()
  iris.value=film?ease(t,35.29,35.36)*(1-ease(t,35.64,35.72)):0
  bell.visible=bench.visible=p.z<36
  const bladeOff=hold||film
  if(bladeOff)blade.visible=false
  if(hold){
   const reach=pull?ease(c,.08,1.01):0,rise=pull?ease(c,1.24,2.82):0
   const lean=reach*(1-ease(c,2.03,3.17)),grab=slip?ease(c,0,.66):1
   const dest=new V(-.41,.22+rise*1.13,edge+.39-rise*1.29)
   if(pull){
    // Down on one knee, a hand over the edge, then up with her.
    Z.begin().play('Idle_Loop',s.time).play('Fixing_Kneeling',2.6,lean).end(ease(c,0,.35)*(1-ease(c,3.1,3.4)))
    Z.bend(Z.chest,.62*lean).look(dest,.8*reach,1)
    Z.hand(1,dest.clone().add(new V(0,.06,.03)),reach*(1-ease(c,2.6,3.2)),{pole:new V(1,.2,.3),fingers:new V(-.1,-.9,-.45),palm:new V(-.2,.45,-.85)}).grip(1,.75*ease(c,.95,1.3)*lean)
   }
   // She hangs from one arm. The hand leads and the body follows.
   const hang=1-ease(c,2.45,3.2)*(pull?1:0)
   L.stand(0,0,0,PI).begin().play('Idle_Loop',s.time).end()
   L.bend('ThighL',(-.35+.12*sin(s.time*2.6))*hang).bend('ThighR',(.12+.12*sin(s.time*2.6+1))*hang).bend('ShinR',.5*hang)
   L.hand(0,new V(-.3,1.86,-.12),hang,{pole:new V(-1,-.2,.3),fingers:new V(-.05,1,-.1),palm:new V(0,.1,-1)}).grip(0,.6*hang)
   L.hand(1,new V(.3,1.72,-.24),.85*hang*(slip?grab:1),{pole:new V(1,-.2,.3),fingers:new V(0,1,-.3),palm:new V(0,.1,-1)}).look(new V(-.3,2.6,-1),hang,.9)
   const bind=L.palm(0),contact=pull?ease(c,.76,1.04)*(1-ease(c,2.47,3.08)):0
   ly.position.copy(dest.clone().lerp(Z.palm(1),contact).sub(bind))
   if(slip){ly.position.lerp(new V(s.ledge.x,0,s.ledge.z),1-grab);ly.position.y+=sin(grab*PI)*.47}
   else ly.position.lerp(new V(-1,0,edge-.64),ease(c,2.47,3.23))
   ly.updateMatrixWorld(true)
   if(pull){
    if(c>1&&c<2.48)s.contact=Z.palm(1).distanceTo(L.palm(0))
    if(c>.72&&c<1.61){const v=Z.palm(1).lerp(L.palm(0),.5);at(v.x+.89,v.y+.113,v.z+.24,v.x,v.y,v.z)}
    else at(2.07,1.2,edge+2.32,0,.49+rise*.38,edge-.45)
   }
  }
  if(film){
   const end=s.end,[me,her]=homeward(s,t),eyes=w=>point(w.head).add(new V(0,.08,0)),far=new V(-1,-1,-30)
   // They walk to the old bench and sit down one after the other.
   const act=(who,way,x,from,name)=>{
    const u=min(1,max(0,(t-from)/1.35)),seat=ease(u,0,.8)
    who.root.position.set(lerp(way.x,x,seat),0,lerp(way.z,3.5,seat));who.root.rotation.set(0,way.yaw,0)
    who.begin().play('Idle_Loop',s.time+x).play('Walk_Loop',who.gait(way.far),way.gait)
    if(u>0)who.play('Sitting_Enter',u*who.length('Sitting_Enter'),ease(u,0,.2)).play(name,t,ease(u,.8,1))
    return seat
   }
   const zs=act(Z,me,-.31,9.5,'Sitting_Idle_Loop');Z.play('Sitting_Talking_Loop',t,.7*bump(t,22.4,22.9,25,26)).end()
   const ls=act(L,her,.31,12.8,'Sitting_Idle_Loop');L.play('Sitting_Talking_Loop',t+1,.6*bump(t,26.5,27,28.4,29.2)).end()
   foot.position.set(ly.position.x,.025,ly.position.z)
   // The whistle from the road, answered at last.
   Z.look(far.clone().lerp(eyes(L),bump(t,16.6,17.2,18.7,20.6)).lerp(new V(.3,0,2.3),bump(t,21.6,22.6,26,27)).lerp(eyes(L),bump(t,26.6,27.5,31,32.4)),.9*zs,.95)
   L.look(far.clone().lerp(eyes(Z),max(bump(t,17.9,18.6,20.4,21.6),bump(t,23,24,30.2,31.6))).lerp(new V(.05,1.25,-8),ease(t,31.6,32.6)),.9*ls,.95)
   Z.whistle(1,bump(t,17,17.5,18.9,19.5))
   L.bend(L.head,0,0,-.08*bump(t,26.4,27.2,30,31.5));Z.bend(Z.chest,.09*bump(t,21.8,23,26.2,27.4))
   // "We'll tell them together." Her hand closes over his.
   const lap=point(Z.arms[1][0]).lerp(point(L.arms[0][0]),.5).add(new V(0,-.38,-.34)),both=bump(t,27.2,28.3,38,39)
   Z.hand(1,lap,both,{pole:new V(.4,-1,.4),fingers:new V(.35,-.1,-1),palm:new V(0,1,.1)}).open(1,.4*both)
   L.hand(0,lap.clone().add(new V(.03,.055,.01)),both,{pole:new V(-.4,-1,.4),fingers:new V(-.4,-.15,-1),palm:down}).grip(0,.35*both)
   const settle=ease(t,3,15)
   w.x=lerp(end.wolf.x,2.75,ease(t,3,9))-.77*ease(t,11,15);w.z=lerp(end.wolf.z,3.19,settle)
   w.yaw=PI+.92*ease(t,12,16);w.recover=ease(t,14,16)
   const arrive=ease(t,0,10)
   if(t<9)at(-2.1+arrive,2.17+arrive*1.28,player.position.z+5.08,0,1.15,player.position.z-3.4)
   else if(t<22)at(-3.58+ease(t,9,22)*5.4,2.61,7.04,0,1.11,2.76)
   else if(t<26)at(1.05-.1*ease(t,22,26),.52,1.55,.2,.62,3.1)
   else if(t<32)at(.12,1.18,1.75-.14*ease(t,26,32),.02,.98,3.7)
   else {
    const eye=L.carried(L.head,new V(.0316,1.519,.085)),u=ease(t,32,35.22)
    at(eye.x-.13,eye.y+.032,eye.z-1.08+.69*u,eye.x,eye.y,eye.z)
   }
  }
  foot.visible=!hold
 }
}
