import * as T from 'three'
// Zafu's horse. The steps are angles measured on a second horse, so any speed and any mix can be posed from a clock.
// Models and makers: assets/environment/duskhollow/README.md.
const V=T.Vector3,Q=T.Quaternion,{min,PI}=Math,X=new V(1,0,0)
const parts=['Bone_R001','Bone_R002','Bone_L001','Bone_L002','Bone_L003','Bone_L004','Bone_L005','Bone_R003','Bone_R004','Bone_R005']
// Metres covered in one cycle for a horse 1.6 m high at the back.
export const stride={Walk:1.52,Gallop:3.25}
export function horse(file,shadow,get,tall=1.6){
 const root=new T.Group(),lift=new T.Group(),inner=file.scene;root.name='Horse';root.add(lift);lift.add(inner)
 const steps=file.userData.steps||file.scene.userData.steps,skins=[]
 inner.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;skins.push(o);const m=o.material;o.material=new T.MeshLambertMaterial({map:m.map,normalMap:m.normalMap,alphaTest:m.alphaTest,side:m.side})}})
 inner.updateMatrixWorld(true)
 const bone=n=>inner.getObjectByName(n),rest=new Map(),turn=o=>o.getWorldQuaternion(new Q()),at=o=>o.getWorldPosition(new V())
 inner.traverse(o=>{if(o.isBone)rest.set(o,{world:turn(o),local:o.quaternion.clone(),pos:at(o)})})
 // Hoofs: the lowest points of the skin under each leg.
 const p=new V(),low=[[9,9,9],[9,9,9],[9,9,9],[9,9,9]],legs=['Bone_R002','Bone_L002','Bone_L005','Bone_R005'].map(bone),soles=legs.map(()=>null)
 const g=skins.find(o=>o.name.includes('_1')||o===skins[0]),a=g.geometry.attributes.position;let back=-99
 for(let i=0;i<a.count;i++){
  g.getVertexPosition(i,p).applyMatrix4(g.matrixWorld)
  const k=p.z>0?p.x>-.11?0:1:p.x>-.11?2:3
  if(p.y<low[k][1]){low[k]=[p.x,p.y,p.z];soles[k]=p.clone()}
  if(Math.abs(p.z)<.8)back=Math.max(back,p.y)
 }
 const ground=min(...soles.map(v=>v.y)),scale=tall/(back-ground)
 inner.scale.setScalar(scale);inner.position.set(.11*scale,-ground*scale,1.2*scale)
 legs.forEach((b,i)=>soles[i].sub(rest.get(b).pos).applyQuaternion(rest.get(b).world.clone().invert()))
 // The saddle lies on the back and moves with the trunk.
 const spine=bone('Bone')
 const seat=new T.Group();if(get){const s=get('saddle'),b=new T.Box3().setFromObject(s),k=.62/(b.max.x-b.min.x);s.scale.set(k*1.04,k,k*.92);s.rotation.y=0;s.position.y=-.3;seat.add(s)}
 lift.add(seat);seat.position.set(0,tall+.02,.02)
 const foot=shadow?.();if(foot){foot.removeFromParent();root.add(foot);foot.position.y=.03;foot.scale.set(1.5,3.1,1)}
 const world=new Q(),q=new Q(),rows=new Array(15)
 function lean(o,angle){const r=rest.get(o);turnBack(o.parent);o.quaternion.copy(q.invert()).multiply(world.setFromAxisAngle(X,-angle).multiply(r.world));o.updateMatrixWorld(true)}
 function turnBack(o){o.getWorldQuaternion(q);q.premultiply(root.getWorldQuaternion(new Q()).invert())}
 // clips: [[name, seconds, share], ...]
 function pose(clips,{neck=0,pitch=0}={}){
  rows.fill(0)
  for(const [name,time,share] of clips){
   const c=steps[name],n=c.rows.length,f=(((time/c.time)%1+1)%1)*n,i=Math.floor(f),u=f-i,A=c.rows[i],B=c.rows[(i+1)%n]
   for(let k=0;k<15;k++)rows[k]+=(A[k]+(B[k]-A[k])*u)/1000*share
  }
  const body=rows[11]*.8+pitch;inner.rotation.x=-body;lift.position.y=0;root.updateMatrixWorld(true)
  for(const s of ['L','R']){const o=bone('Bone_'+s);if(o)lean(o,body+(rows[s==='R'?0:2]-body)*.3)}
  parts.forEach((n,i)=>lean(bone(n),rows[i]))
  lean(bone('Bone001'),body+rows[10]*.62+neck);lean(bone('Bone002'),body+rows[10]*.35+neck*.3)
  lean(bone('Bone003'),body+rows[12]*.8);lean(bone('Bone004'),body+rows[13]*.55)
  let y=99;legs.forEach((b,i)=>{y=min(y,p.copy(soles[i]).applyMatrix4(b.matrixWorld).y)})
  lift.position.y=root.position.y-y+rows[14]*tall*.62
  seat.rotation.x=-body;root.updateMatrixWorld(true)
 }
 return {root,pose,seat,steps,lift,bone,at,
  // Steps from the way covered. `run` mixes from a walk to a gallop.
  go(d,run=1,o){pose([['Walk',d/stride.Walk*steps.Walk.time,1-run],['Gallop',d/stride.Gallop*steps.Gallop.time,run]],o)},
  stand(t,eat=0){pose([['Idle',t,1-eat],['Eating',t,eat]])},
  // Where the reins start.
  mouth:()=>bone('Bone002').localToWorld(new V(0,2.2,.1)),
  withers:()=>seat.localToWorld(new V(0,.02,.42))}
}
