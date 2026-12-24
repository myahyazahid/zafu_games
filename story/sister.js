import * as T from 'three'
import {person} from './people.js'
import {wear} from './film-kit.js'
const V=T.Vector3,ease=T.MathUtils.smoothstep,{PI,min,max}=Math
// Lyra as the chapters and films move her. Her steps follow the ground she really covers.
export function sister(actor,scene,shadow,get){
 actor.scale.setScalar(.9326);scene.add(actor)
 actor.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true}})
 const L=person(actor,'zafu'),foot=shadow(),moon=pendant(L,get)
 let last,phase=0,speed=0
 L.foot=foot;L.moon=moon
 L.stand=(x,y,z,yaw,ground=y)=>{actor.position.set(x,y,z);actor.rotation.set(0,yaw,0);foot.position.set(x,ground+.018,z);foot.scale.setScalar(1.45);foot.visible=actor.visible;return L}
 // Idle, walk or run, from the way covered since the last frame. Call `end` when the pose is complete.
 L.follow=(p,time,dt,y=p.floor||0)=>{
  const d=last&&dt?Math.hypot(p.x-last.x,p.z-last.z):0;last={x:p.x,z:p.z}
  if(dt&&d<1)speed+=(d/dt-speed)*min(1,dt*10)
  const run=ease(speed,2,3.8),walk=ease(speed,.12,.8),length=L.stride('Walk_Loop')*(1-run)+L.stride('Jog_Fwd_Loop')*run
  if(d<1)phase+=d/length
  L.stand(p.x,y,p.z,p.yaw)
  return L.begin().play('Idle_Loop',time).play('Walk_Loop',phase*L.length('Walk_Loop'),walk).play('Jog_Fwd_Loop',phase*L.length('Jog_Fwd_Loop'),run)
 }
 return L
}
// The crescent, closed at the collar.
export function pendant(who,get){const m=get('crescent');m.scale.setScalar(.1/who.root.getWorldScale(new V()).y*who.root.scale.y);return wear(who,who.chest,m,.1)}
// Links hang from one point to another and turn a quarter each time.
export function chain(scene,get,count,size=.12){
 let mesh;get('link').traverse(o=>{if(o.isMesh)mesh=o})
 const bank=new T.InstancedMesh(mesh.geometry,mesh.material,count),o=new T.Object3D(),up=new V(0,1,0),d=new V(),a=new V(),b=new V()
 bank.frustumCulled=false;bank.castShadow=true;scene.add(bank)
 const at=(from,to,u,sag,out)=>{out.lerpVectors(from,to,u);out.y=max(.03,out.y-4*sag*u*(1-u));return out}
 bank.hang=(from,to,sag=.2)=>{
  // Even spacing along the curve. Spare links stay hidden.
  const pts=[],far=[0];for(let i=0;i<=40;i++){pts.push(at(from,to,i/40,sag,new V()));if(i)far.push(far[i-1]+pts[i].distanceTo(pts[i-1]))}
  const n=min(count,Math.round(far[40]/(size*.74)));bank.count=n
  for(let i=0,j=0;i<n;i++){
   const want=(i+.5)/n*far[40];while(j<39&&far[j+1]<want)j++
   const u=(want-far[j])/(far[j+1]-far[j]||1);a.copy(pts[j]);b.copy(pts[j+1]);d.subVectors(b,a).normalize()
   o.position.lerpVectors(a,b,u);o.quaternion.setFromUnitVectors(up,d);o.rotateY(i%2?PI/2:0).rotateX(-PI/2);o.scale.setScalar(size);o.updateMatrix();bank.setMatrixAt(i,o.matrix)
  }
  bank.instanceMatrix.needsUpdate=true
 }
 return bank
}
