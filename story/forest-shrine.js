import * as T from 'three'
import {basin,places,trails} from './forest-route.mjs'
import {height} from './forest-ground.mjs'
import {surface} from './forest-water.js'
import {makeWolf} from './wolf.js'
// Forgotten Shrine, Moon Basin and the thin stream of Misty Canyon.
const {PI,sin,cos,hypot,atan2,min,max}=Math,V=T.Vector3
// A wolf of stone: the game's own wolf, posed once and frozen.
function statue(model,pose,material){
 const hold=new T.Scene(),w=makeWolf(hold,model);w.pose(0,0,pose==='low'?.7:0,0,0,0);const bone=n=>w.root.getObjectByName(n)
 if(pose==='howl'){bone('Neck').rotation.x=-.72;bone('Head').rotation.x=-.5;bone('Tail').rotation.x=-.1}
 hold.updateMatrixWorld(true)
 let skin;w.root.traverse(o=>{if(o.isSkinnedMesh)skin=o})
 const g=new T.BufferGeometry(),n=skin.geometry.attributes.position.count,p=new Float32Array(n*3),uv=new Float32Array(n*2),q=new V()
 for(let i=0;i<n;i++){skin.getVertexPosition(i,q).applyMatrix4(skin.matrixWorld).toArray(p,i*3);uv[i*2]=q.x*.6+q.z*.6;uv[i*2+1]=q.y*.6}
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));if(skin.geometry.index)g.setIndex(skin.geometry.index.clone());g.computeVertexNormals()
 return new T.Mesh(g,material)
}
export function moonBasin(scene,shade,kit,timer,wolf){
 const {one,stoneWork}=kit,cut=stoneWork(.5,0xb9c6c0),old=stoneWork(.7,0x9fb0a6)
 const solid=(g,m,x,y,z,yaw=0,s=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=yaw;o.scale.setScalar(s);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
 // A block with worn edges and texture laid by size, so no stone looks stretched.
 function block(w,h,d){const g=new T.BoxGeometry(w,h,d,max(1,Math.round(w*2)),1,max(1,Math.round(d*2))),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.018*(sin(x*7.1+z*3.3)+cos(z*6.7-y*5.1));u.setXY(i,Math.abs(n.getX(i))>.5?z:x,Math.abs(n.getY(i))>.5?z:y);p.setXYZ(i,x+k*(y>0?1:.3),y+(y>0?k*1.1:0),z+k)}
  g.computeVertexNormals();return g}
 const howl=statue(wolf,'howl',cut),stand=statue(wolf,'low',old),still=statue(wolf,'',old)
 // ---- Shrine: steps, an altar under two pillars, the kneeling queen and cracked wolves by the trail
 {const [x,z]=places.altar,yaw=PI/2
  for(let i=0;i<3;i++)solid(block(4.6-i*.8,.26,5.4-i*.9),cut,x-i*.35,.1+i*.24,z)
  one('altar',x-.5,.72,z,yaw,.92);one('maiden',x-2.3,.6,z,yaw,1.25);one('flower-b',x-.35,1.32,z+.4,.4,1.1);one('flower-a',x-.55,1.32,z-.5,2.2,1)
  one('pillar-a',x-1.7,.3,z-2.6,.4,1.02);one('pillar-b',x-1.7,.3,z+2.6,1.6,.98);const beam=solid(block(.62,.52,6.4),old,x-1.7,5.22,z);beam.rotation.x=.02}
 for(const [X,Z,yaw,g,s] of [[-10.7,3.9,1.9,still,1.15],[-11.4,-3,1.25,stand,1.15],[-3.6,-6.8,-1.8,stand,1.08],[-9.4,-10.2,2.4,still,1.1]]){
  solid(block(.95,.62,1.7),old,X,.28,Z,yaw);const m=g.clone();m.position.set(X,.58,Z);m.rotation.y=yaw;m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;scene.add(m)}
 one('pillar-c',-4.9,-.1,6.3,.7,1);one('pillar-c',-13.2,-5.4,.1,2,.95);const lie=one('pillar-b',-1.9,.28,-1.2,.5,.85);lie.rotation.set(PI/2-.04,.6,0,'YXZ')
 for(const [x,z,s] of [[-13.4,-7.2,1.3],[-12.4,-9.2,1]])one('rock-d',x,-.2,z,x,s)
 // ---- Basin: shallow water inside a carved rim, broken at both ways through
 const {x:bx,z:bz,r}=basin,gate=[atan2(-2.4-bx,-17.6-bz),atan2(6.6-bx,-38.8-bz)]
 {const n=44;for(let i=0;i<n;i++){const a=i/n*2*PI,open=gate.some(g=>Math.abs(Math.atan2(sin(a-g),cos(a-g)))<.27);if(open)continue
   const tall=i%4===0;solid(block(1.72,tall?.62:.44,.62),tall?old:cut,bx+(r+.52)*sin(a),tall?.2:.12,bz+(r+.52)*cos(a),a).rotation.z=.02*sin(i*9)}}
 const pool=new T.CircleGeometry(r+.3,72).rotateX(-PI/2);{const p=pool.attributes.position,s=[];for(let i=0;i<p.count;i++)s.push(hypot(p.getX(i),p.getZ(i))/(r+.3));pool.setAttribute('shore',new T.Float32BufferAttribute(s,1))}
 const film=surface(timer,{clearness:1,flow:[.12,.08],scale:.9,tint:0x33595e,sky:0xcfe6ea,foam:0}),water=new T.Mesh(pool,film);water.position.set(bx,.045,bz);water.renderOrder=1;scene.add(water)
 // The guardian of the basin howls from a pillar at the far side, in front of the falls.
 {const a=PI-.22,x=bx+(r+4)*sin(a),z=bz+(r+4)*cos(a),yaw=a+PI;for(let i=0;i<3;i++)solid(block(4.6-i*1.1,.5,4.2-i*1),cut,x,.2+i*.46,z,yaw)
  solid(new T.CylinderGeometry(.72,.86,2.1,20),old,x,2.3,z);solid(block(1.7,.32,2.5),cut,x,3.45,z,yaw);const m=howl.clone();m.position.set(x,3.6,z);m.rotation.y=yaw;m.scale.setScalar(1.7);m.castShadow=true;scene.add(m)}
 for(const a of [.55,1.35,2.15,3.95,4.75,5.5]){const x=bx+(r+2.1)*sin(a),z=bz+(r+2.1)*cos(a);one(a%1>.5?'pillar-a':'pillar-c',x,height(x,z)-.35,z,a*3,1.05)}
 // ---- A thin stream along the floor of the canyon
 {const l=trails.canyon.filter(q=>q.z>-82),g=new T.BufferGeometry(),p=[],s=[],ix=[];l.forEach((q,i)=>{const b=l[min(l.length-1,i+1)],a=l[max(0,i-1)],k=hypot(b.x-a.x,b.z-a.z)||1,nx=(b.z-a.z)/k,nz=-(b.x-a.x)/k,w=1+.3*sin(i*.21),off=q.w*.55
   for(let j=0;j<=4;j++){const v=j/2-1;p.push(q.x+nx*(off+v*w),.03,q.z+nz*(off+v*w));s.push(Math.abs(v))}if(i)for(let j=0;j<4;j++){const A=(i-1)*5+j,B=i*5+j;ix.push(A,A+1,B,A+1,B+1,B)}})
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('shore',new T.Float32BufferAttribute(s,1));g.setIndex(ix);const m=surface(timer,{clearness:.85,flow:[.4,1.1],scale:1.1,tint:0x3a5a5c,sky:0x9dbcc2,foam:.28});m.side=T.DoubleSide;const o=new T.Mesh(g,m);o.renderOrder=1;scene.add(o)}
 // ---- Black smoke in both ways while the wolf fights
 const dark=new T.SpriteMaterial({map:shade,color:0x07060d,transparent:true,depthWrite:false,opacity:0}),violet=new T.SpriteMaterial({map:shade,color:0x6a3fb0,transparent:true,depthWrite:false,opacity:0,blending:T.AdditiveBlending}),clouds=[]
 for(const a of gate)for(let i=0;i<13;i++){const o=new T.Sprite(i%5===4?violet:dark),k=(i%5-2)*.085;o.position.set(bx+(r+.7)*sin(a+k),.5+(i%4)*.75,bz+(r+.7)*cos(a+k));o.scale.setScalar(i%5===4?1.5:2.3);o.userData=[o.position.y,i];o.renderOrder=4;scene.add(o);clouds.push(o)}
 let shut=0
 return (s,t,dt)=>{
  const {p}=s;shut+=((s.sealed?1:0)-shut)*(1-Math.exp(-dt*3));dark.opacity=.8*shut;violet.opacity=.3*shut
  for(const o of clouds){o.visible=shut>.01;if(o.visible)o.position.y=o.userData[0]+.22*sin(t*1.3+o.userData[1]*2)}
  water.visible=Math.abs(p.z-bz)<46
  const w=s.foes.find(f=>f.role==='wolf'&&f.hp)||s.wolf,q=film.uniforms.hit.value;if(p.run||p.evade)q.set(p.x,0,p.z,(t*1.7)%.55);else if(w&&(w.rush||w.speed))q.set(w.x,0,w.z,(t*1.7)%.55)
 }
}
