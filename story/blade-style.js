import * as T from 'three'
import {player} from './blade-clips.js'
const {min,max,atan2,sin,cos,PI}=Math,V=T.Vector3
const {smoothstep:ease,lerp}=T.MathUtils
const regular='Sword_Regular_Combo'
// Independent contact points in the 30 Hz source take. Send the next attack
// directly into its anticipation. Only an unchained attack needs recovery.
const cuts=[
 [regular,1,7.55,13],[regular,13,21.68,28],[regular,28,37,41],
 [regular,3,7.56,11],[regular,41,47.6,60],
 ['Sword_Dash',0,5,16],[regular,27,37,42]
]
export function style(rig,blade,scene){
 const play=player(rig,heroClips)
 const hand=rig.getObjectByName('HandR'),hips=rig.getObjectByName('Hips')
 const saved=[]
 rig.traverse(o=>{if(o.isBone)saved.push([o,o.quaternion.clone()])})
 const origin=hips.position.clone()
 const ribbon=makeRibbon(scene)
 hand.add(blade)
 blade.position.set(0,.068,.01);blade.rotation.set(PI/2,0,0)
 const hem=['L','R'].map(s=>rig.getObjectByName('FrontHem'+s))
 const thighs=['L','R'].map(s=>rig.getObjectByName('Thigh'+s))
 const knees=['L','R'].map(s=>rig.getObjectByName('Shin'+s))
 let actor,facing=0,previous=0,rec=0,sequence=-1
 function restore(){
  hips.position.copy(origin)
  for(const [b,q] of saved)b.quaternion.copy(q)
 }
 function pose(p,dt,time){
  for(const [b,q] of saved)q.copy(b.quaternion)
  origin.copy(hips.position)
  if(actor!==p){actor=p;facing=p.yaw;rec=previous=0;sequence=-1;ribbon.reset()}
  const a=p.attack,diff=p.yaw-facing
  facing+=atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*(a?43:20)))
  rig.position.set(p.x,p.y+(p.floor||0),p.z);rig.rotation.y=facing
  if(a){
   const [clip,first,hit,end]=cuts[a.i]
   const phase=a.t/a.contact
   const follow=(a.t-a.contact)/(a.length-a.contact)
   // Spread the fastest source frames across more display frames at contact.
   const frame=phase<1?lerp(first,hit,phase*(1.51-.51*phase)):
    lerp(hit,end,follow*(.66+.34*follow))
   play(a.id,clip,frame,dt,a.i===4?.075:.05,false,p)
   previous=a.i;rec=0;sequence=a.id
  }else if(p.evade){
   play('roll',null,0,dt,.048,false,p);sequence=-1
  }else if(p.stun){
   play('hit','Hit_Chest',(.2-p.stun)*40,dt,.045,false,p);sequence=-1
  }else if(p.guard){
   play('block','Sword_Block',(.15-p.guard)*67,dt,.066,false,p);sequence=-1
  }else if(p.y){
   play('jump','NinjaJump_Idle_Loop',time*30%15,dt,.105,false,p)
  }else if(!p.run&&sequence>0&&previous<2&&rec<.29){
   rec+=dt
   play('recover',previous?'Sword_Regular_B_Rec':'Sword_Regular_A_Rec',rec*84,dt,.065,false,p)
  }else{
   sequence=-1
   play(p.run?'moving':'ready','Sword_Idle',time*30%50,dt,.145,!!p.run,p)
  }
  const lift=ease(p.y,0,.79)
  if(lift&&a){
   thighs[1].rotateX(-.76*lift);knees[1].rotateX(.9*lift)
   thighs[0].rotateX(.34*lift)
  }
  for(let i=0;i<2;i++)hem[i].rotateX(-.19-.32*lift)
  blade.visible=!p.evade
  ribbon.update(a,blade,time,p.power>0)
 }
 return {pose,restore}
}
// Short strip sampled from the real grip and tip instead of an independent ring.
function makeRibbon(scene){
 const count=14,points=Array.from({length:count},()=>({a:new V(),b:new V(),t:0}))
 const samples=count*3,geo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(samples*6),3)
 const colors=new T.BufferAttribute(new Float32Array(samples*6),3),indices=[]
 for(let i=2;i<samples*2;i++)indices.push(i-2,i-1,i)
 geo.setIndex(indices);geo.setAttribute('position',positions);geo.setAttribute('color',colors)
 const ribbon=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))
 ribbon.frustumCulled=false;scene.add(ribbon)
 const r=new V(),u=new V(),v=new V()
 function curve(k,f,key){
  const a=points[k][key],b=points[k+1][key]
  u.subVectors(b,points[max(0,k-1)][key])
  v.subVectors(points[min(size-1,k+2)][key],a)
  return r.copy(a).lerp(b,f*f*(3-2*f)).addScaledVector(u,.5*f*(1-f)**2).addScaledVector(v,-.5*f*f*(1-f))
 }
 let size=0,last=-1
 function update(a,blade,time,power){
  if(a&&last!==a.id){size=0;last=a.id}
  if(a&&a.t>=a.contact*.4&&a.t<=a.contact*1.52&&(!size||time-points[0].t>.006)){
   const v=points.pop();points.unshift(v)
   blade.localToWorld(v.a.set(0,.82,0));blade.localToWorld(v.b.set(0,1.66,0))
   v.t=time;size=min(count,size+1)
  }
  while(size&&time-points[size-1].t>.084)size--
  ribbon.visible=size>1
  if(!ribbon.visible)return
  const n=(size-1)*3
  for(let i=0;i<=n;i++){
   const k=min(size-2,Math.floor(i/3)),f=i/3-k
   const fade=(1-ease(time-lerp(points[k].t,points[k+1].t,f),0,.084))*(1-i/n)**.65
   const a=curve(k,f,'a')
   positions.setXYZ(i*2,a.x,a.y,a.z)
   const b=curve(k,f,'b')
   positions.setXYZ(i*2+1,b.x,b.y,b.z)
   colors.setXYZ(i*2,0,0,0);colors.setXYZ(i*2+1,fade,fade,fade)
  }
  ribbon.material.color.setHex(power?0xff8e1a:0x47ffec)
  geo.setDrawRange(0,n*6)
  positions.needsUpdate=colors.needsUpdate=true
 }
 return {update,reset(){size=0;last=-1}}
}
