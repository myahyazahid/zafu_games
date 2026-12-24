import * as T from 'three'
import {unpack,motions} from './village-cast.js'
import {person} from './people.js'
import {edge} from './village-effects.js'
import {breathe} from './pace.js'
import {health,intro} from './executioner.mjs'
// The Executioner: the armored knight grown to 2.7 m, in rusted iron, with an axe as tall as Zafu.
const V=T.Vector3,Q=T.Quaternion,{sin,cos,PI,min,max,abs,hypot,exp,floor:down}=Math
const {smoothstep:ease,lerp,clamp}=T.MathUtils
const stride=69,tallness=1.27
const at=o=>new V().setFromMatrixPosition(o.matrixWorld)
const turn=o=>new Q().setFromRotationMatrix(new T.Matrix4().extractRotation(o.matrixWorld))
const basis=(x,z)=>{const a=x.clone().normalize(),c=z.clone().addScaledVector(a,-z.dot(a)).normalize();return new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(a,c.clone().cross(a),c))}
// clip, first frame, contact frame, last frame of the follow-through, frame he rests on afterwards
const guard='Great Sword Slash'
const takes={
 sweep:['Great Sword Slash',6,27,42],guillotine:['Great Sword Jump Attack',18,35.5,37],chain:[guard,0,2,3],yank:['Sword_Attack',2,14,24],
 charge:[guard,0,2,3],one:['Sword_Regular_Combo',0,8,16],two:['Sword_Regular_Combo',16,24,38],three:['Sword_Regular_Combo',39,49,52]
}
// Zafu's recorded walk, read as directions in space so that another skeleton can wear it.
export function bakeWalk(rig,clip='Walk_Loop',frames=33){
 const keep=[];rig.traverse(o=>keep.push([o,o.position.clone(),o.quaternion.clone()]))
 const at0=rig.position.clone(),q0=rig.quaternion.clone();rig.position.set(0,0,0);rig.quaternion.identity()
 const P=person(rig,'zafu'),out=new Float32Array(frames*stride),b=n=>P.bones(n)
 const ids=[[0,P.hips],[1,P.chest],[2,P.head]]
 ;['L','R'].forEach((s,i)=>{const j=3+7*i;ids.push([j,b('UpperArm'+s)],[j+1,b('Forearm'+s)],[j+2,b('Hand'+s)],[j+3,b('Thigh'+s)],[j+4,b('Shin'+s)||b('Calf'+s)],[j+5,b('Foot'+s)])})
 const list=ids.filter(([,o])=>o),q=new Q(),e=new Q()
 for(let f=0;f<frames;f++){
  for(let k=0;k<17;k++)out[f*stride+k*4+4]=32767
  P.begin().play(clip,f/(frames-1)*P.length(clip)*.9999).end()
  for(const [id,o] of list){
   const w=new Q().setFromRotationMatrix(new T.Matrix4().extractRotation(P.rest.world(o)))
   e.copy(turn(o)).multiply(w.invert());q.copy(e)
   const k=f*stride+id*4+1;out[k]=q.x*32767;out[k+1]=q.y*32767;out[k+2]=q.z*32767;out[k+3]=q.w*32767
  }
 }
 for(const [o,p,q] of keep){o.position.copy(p);o.quaternion.copy(q)}
 rig.position.copy(at0);rig.quaternion.copy(q0);rig.updateMatrixWorld(true);return {data:out,missing:ids.filter(([,o])=>!o).map(([i])=>i)}
}
// Shaft along Y, blade toward +X. The right hand holds the origin.
export function greatAxe(mats){
 const g=new T.Group(),add=(geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o}
 const shape=(points)=>{const s=new T.Shape();for(const [k,...p] of points)s[k](...p);return s}
 const blade=shape([['moveTo',.05,1.02],['quadraticCurveTo',.2,1.06,.34,1.34],['quadraticCurveTo',.4,1.44,.5,1.47],['quadraticCurveTo',.66,1.16,.62,.86],['quadraticCurveTo',.58,.6,.4,.38],['quadraticCurveTo',.32,.42,.3,.5],['quadraticCurveTo',.2,.72,.05,.74]])
 const heel=shape([['moveTo',-.05,.99],['quadraticCurveTo',-.18,1,-.27,1.16],['quadraticCurveTo',-.38,.96,-.34,.78],['quadraticCurveTo',-.32,.68,-.25,.61],['quadraticCurveTo',-.2,.76,-.05,.77]])
 const solid=(s,depth,bevel)=>{const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel*1.1,bevelSegments:2,curveSegments:10}).translate(0,0,-depth/2);geo.computeVertexNormals();return geo}
 // The edge is ground thin and bright. The rest carries years of rust.
 const steel=new T.MeshStandardMaterial({map:mats.iron.map,normalMap:mats.iron.normalMap,normalScale:new T.Vector2(.8,.8),metalness:.62,roughness:.42,color:0xb9b4b2})
 steel.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vCut;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCut=position;')
  s.fragmentShader='varying vec3 vCut;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float g=dot(diffuseColor.rgb,vec3(.35,.5,.15));
   float rim=vCut.x>0.?smoothstep(.44,.6,vCut.x+.35*max(0.,.62-vCut.y)*step(vCut.y,.62)-.2*max(0.,vCut.y-1.1)*0.):smoothstep(.24,.34,-vCut.x);
   diffuseColor.rgb=mix(diffuseColor.rgb*.8,vec3(.55,.58,.62)*(.45+g*2.),rim*.8);`)
 }
 for(const s of [blade,heel]){const o=add(solid(s,.035,.03),steel);const uv=o.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.6,uv.getY(i)*1.6)}
 const iron=new T.MeshStandardMaterial({map:mats.iron.map,normalMap:mats.iron.normalMap,metalness:.5,roughness:.5,color:0x8b8583}),wood=new T.MeshStandardMaterial({map:mats.wood.map,normalMap:mats.wood.normalMap,roughness:.85,color:0x8a6a4e}),hide=new T.MeshStandardMaterial({color:0x35211a,roughness:.9})
 add(new T.CylinderGeometry(.036,.042,2.05,10),wood,0,.18)
 add(new T.CylinderGeometry(.075,.085,.42,10),iron,0,.88);add(new T.ConeGeometry(.05,.3,6),iron,0,1.33);add(new T.CylinderGeometry(.06,.075,.1,10),iron,0,1.13)
 for(const y of [-.8,.55])add(new T.CylinderGeometry(.055,.055,.09,10),iron,0,y);add(new T.SphereGeometry(.07,10,8),iron,0,-.88)
 for(let i=0;i<11;i++){const o=add(new T.TorusGeometry(.043,.014,5,10),hide,0,-.42+i*.05);o.rotation.set(PI/2+.24,0,0)}
 for(let i=0;i<3;i++)add(new T.TorusGeometry(.082,.013,5,12).rotateX(PI/2),iron,0,.72+i*.16)
 g.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.material.envMapIntensity=0}})
 return {root:g,steel}
}
export async function executionerArt(scene,shadow,mats,rig){
 const g=await unpack(foeData.sentinel);await breathe()
 const root=new T.Group(),body=new T.Group();body.scale.setScalar(tallness);body.add(g.scene);root.add(body);scene.add(root)
 const bones={};let mesh;root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isSkinnedMesh)mesh=o})
 mesh.frustumCulled=false
 // His old sword was part of the same mesh. Its triangles go, the glove stays.
 {
  const G=mesh.geometry,p=G.attributes.position,idx=G.index,keep=[],m=new T.Matrix4(),v=new V()
  mesh.updateMatrixWorld(true)
  const sword=i=>{v.fromBufferAttribute(p,i);const x=v.x/2.15,y=(v.y-1.075)/2.15,z=v.z/2.15;return x<-.15&&y<.02&&z>.125-.16*y||x<-.3&&y>.17&&z>.05}
  for(let i=0;i<idx.count;i+=3){const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);if(!(sword(a)&&sword(b)&&sword(c)))keep.push(a,b,c)}
  G.setIndex(keep)
 }
 const m=mesh.material;m.envMapIntensity=0;m.emissiveMap=null;m.emissive=new T.Color(0);m.metalness=.55;m.roughness=.44
 const hot={value:0},gone={value:0}
 m.onBeforeCompile=s=>{
  s.uniforms.hot=hot;s.uniforms.gone=gone;s.uniforms.crust={value:mats.iron.map}
  s.vertexShader='varying vec3 vRest;varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;vFace=abs(normal);')
  s.fragmentShader='varying vec3 vRest;varying vec3 vFace;uniform float hot,gone;uniform sampler2D crust;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   // Cold light from the shaft outlines the plates against the dark hall.
   totalEmissiveRadiance+=vec3(.075,.12,.155)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.6)*(.45+.55*max(0.,normal.y));`).replace('#include <map_fragment>',`#include <map_fragment>
   vec2 u=vFace.x>max(vFace.y,vFace.z)?vRest.zy:vFace.y>vFace.z?vRest.xz:vRest.xy;
   vec3 r=texture2D(crust,u*1.5).rgb;float g=dot(diffuseColor.rgb,vec3(.3,.55,.15)),old=smoothstep(.14,.34,r.r-r.b*.35);
   // Polished blue and gold turn to dark iron. Rust sits where plates meet and around the edges.
   float brass=smoothstep(.06,.2,diffuseColor.r-diffuseColor.b);
   vec3 iron=vec3(.2,.205,.22)*(.16+g*2.7);iron=mix(iron,vec3(.42,.27,.12)*(.2+g*1.5),brass*.75);
   float bite=smoothstep(.12,.3,r.r)*(1.-smoothstep(.25,.6,g)*.6);iron=mix(iron,r*vec3(1.05,.8,.62)*(.5+g*1.2),bite*.75);
   diffuseColor.rgb=iron;`)
 }
 root.updateMatrixWorld(true)
 const clips={...motions()},walk=bakeWalk(rig);clips.Walk=walk.data
 const hip=bones.Hips,chest=bones.Chest,head=bones.Head,hipHeight=at(hip).y,pairs=[],feet=[],up=new V(0,1,0),under=new V(0,-1,0)
 const link=(bone,id,offset)=>pairs.push({bone,id,offset})
 link(hip,0,new Q());link(chest,1,new Q());link(head,2,new Q())
 const palm=[]
 ;['L','R'].forEach((s,i)=>{
  const j=3+i*7,side=new V(i?-1:1,0,0),b=n=>bones[n+s]
  const limb=(a,c)=>{const d=at(c).sub(at(a)).normalize();return new Q().setFromUnitVectors(under,side).multiply(new Q().setFromUnitVectors(d,under))}
  link(b('Arm'),j,limb(b('Arm'),b('Elbow')));link(b('Elbow'),j+1,limb(b('Elbow'),b('Hand')))
  const fore=at(b('Hand')).sub(at(b('Elbow'))).normalize(),grip=new V(i?.2:-.2,-.92,.3)
  link(b('Hand'),j+2,basis(side,new V(0,0,1)).multiply(basis(fore,grip).invert()));palm.push({fore,grip})
  for(const [k,a,c] of [[3,'Thigh','Knee'],[4,'Knee','Foot']])link(b(a),j+k,new Q().setFromUnitVectors(at(b(c)).sub(at(b(a))).normalize(),under))
  link(b('Foot'),j+5,new Q());feet.push([b('Foot'),at(b('Foot')).y])
 })
 head.scale.setScalar(.84)
 // The axe hangs from the right glove. Its shaft follows the line the recorded sword had.
 const {root:axe,steel}=greatAxe(mats),mount=new T.Group();mount.add(axe);scene.add(mount)
 const palmAt=new V(-.37,.05,.13).multiplyScalar(2.15).add(new V(0,1.075,0)).applyMatrix4(mesh.matrixWorld)
 const hold=bones.HandR.worldToLocal(palmAt.clone()),holdL=bones.HandL.worldToLocal(palmAt.clone().multiply(new V(-1,1,1)))
 const line=new V(.2,-.92,.3).normalize().applyQuaternion(turn(bones.HandR).invert())
 // Chain and hook on his left arm.
 const links=[],link3=new T.InstancedMesh(new T.TorusGeometry(.5,.13,5,9),new T.MeshStandardMaterial({color:0x9d8f88,metalness:.5,roughness:.5,map:mats.iron.map}),96);link3.frustumCulled=false;scene.add(link3)
 const claw=new T.Group();{const steelM=new T.MeshStandardMaterial({map:mats.iron.map,color:0xc6bab4,metalness:.55,roughness:.42}),c=new T.CatmullRomCurve3([[0,0,-.34],[0,.02,0],[.02,-.06,.24],[.02,-.26,.3],[.02,-.4,.14],[.02,-.36,-.04]].map(p=>new V(...p))),t=new T.TubeGeometry(c,22,.05,7),p=t.attributes.position,o=new V();for(let i=0;i<=22;i++){const k=1-.8*max(0,(i-15)/7);c.getPointAt(i/22,o);for(let j=0;j<=7;j++){const n=i*8+j;p.setXYZ(n,o.x+(p.getX(n)-o.x)*k,o.y+(p.getY(n)-o.y)*k,o.z+(p.getZ(n)-o.z)*k)}}t.computeVertexNormals();claw.add(new T.Mesh(t,steelM),new T.Mesh(new T.TorusGeometry(.09,.03,6,12).translate(0,0,-.4),steelM))}
 scene.add(claw);claw.traverse(o=>{o.frustumCulled=false})
 const foot=shadow(),trail=edge(scene,0x7d4a30),base=new V(),tip=new V()
 // Stone that breaks when iron meets it, and the dust it throws up.
 const bits=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({color:0x6d7480}),72),lives=[],o3=new T.Object3D();bits.frustumCulled=false;scene.add(bits)
 const puffMap=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#ffffff');r.addColorStop(.45,'#ffffff66');r.addColorStop(1,'#ffffff00');x.fillStyle=r;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})()
 const puffs=Array.from({length:14},()=>{const p=new T.Sprite(new T.SpriteMaterial({map:puffMap,color:0x8b949c,transparent:true,opacity:0,depthWrite:false}));p.visible=false;scene.add(p);return {p,t:9,v:new V(),life:1}})
 const cracks=[];{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.translate(128,128);let seed=7;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);x.strokeStyle='#05070a';for(let i=0;i<13;i++){let a=i*PI*2/13+rnd()*.4,r=4;x.beginPath();x.moveTo(0,0);x.lineWidth=5;for(let j=0;j<7;j++){r+=10+rnd()*9;a+=(rnd()-.5)*.5;x.lineTo(r*cos(a),r*sin(a));}x.stroke();x.lineWidth=2;x.beginPath();x.arc(0,0,20+i*6,a,a+.5);x.stroke()}
  const map=new T.CanvasTexture(c);for(let i=0;i<4;i++){const q=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));q.visible=false;scene.add(q);cracks.push({q,t:99})}}
 let turnCrack=0,time0=0
 function shatter(x,z,n,power=1,y=.05){
  for(let i=0;i<n;i++){const a=i*2.4+x,r=.6+((i*.618)%1)*2.6*power;lives.push({x:x+.2*sin(a),y,z:z+.2*cos(a),vx:sin(a)*r,vy:2+((i*.377)%1)*3.6*power,vz:cos(a)*r,s:.03+.1*((i*.733)%1)**2*power,t:0,r:i})}
  while(lives.length>72)lives.shift()
  for(let i=0;i<6;i++){const u=puffs.reduce((a,b)=>b.t/b.life>a.t/a.life?b:a);u.t=0;u.life=.9+.12*i;u.p.position.set(x+.4*sin(i*2.1),y+.25,z+.4*cos(i*2.1));u.v.set(sin(i*2.1)*.9*power,.5+.1*i,cos(i*2.1)*.9*power);u.size=(1+.2*i)*power}
 }
 function crack(x,z,s){const c=cracks[turnCrack++%4];c.t=0;c.q.position.set(x,.022,z);c.q.scale.setScalar(s);c.q.rotation.y=x*7;c.q.visible=true}
 const q=new Q(),b=new Q(),inv=new Q(),v=new V(),w=new V(),legTurn=new Q()
 let owner,x,z,yaw=0,phase=0,ground=0,previous='',blend=0,lean=0,side=0,recoil=0,stunned=0,breath=0,gripL=1,lift=0,hipDrop=0,sunk=0,arm=0
 const read=(q,d,k)=>q.set(d[k],d[k+1],d[k+2],d[k+3]).normalize()
 function reach(i,goal,k){
  // Two-bone reach for the free hand, so it really holds the shaft.
  const s=i?'R':'L',A=bones['Arm'+s],E=bones['Elbow'+s],H=bones['Hand'+s],a=at(A),l=at(E).distanceTo(a),n=at(H).distanceTo(at(E)),d=min(goal.distanceTo(a),(l+n)*.985),dir=goal.clone().sub(a).normalize()
  const u=(l*l-n*n+d*d)/(2*d),elbow=at(E).sub(a),out=elbow.addScaledVector(dir,-elbow.dot(dir)).normalize(),joint=a.clone().addScaledVector(dir,u).addScaledVector(out,Math.sqrt(max(0,l*l-u*u))),end=a.clone().addScaledVector(dir,d)
  for(const [B,c,to] of [[A,E,joint],[E,H,end]]){const p=at(B),t=new Q().setFromUnitVectors(at(c).sub(p).normalize(),to.clone().sub(p).normalize()),r=turn(B.parent);B.quaternion.slerp(r.clone().invert().multiply(t).multiply(r).multiply(B.quaternion),k);B.updateWorldMatrix(false,true)}
 }
 const api=(s,dt,camera)=>{
  const f=s.boss,shown=!!f&&s.foes.includes(f)&&s.phase!=='film'&&(f.dead||0)<6&&s.stage>=2
  // Loose stones and dust live on their own clock.
  bits.count=0;for(let i=lives.length-1;i>=0;i--){const c=lives[i];c.t+=dt;c.vy-=12*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;c.y+=c.vy*dt;if(c.y<c.s*.5){c.y=c.s*.5;c.vy*=-.28;c.vx*=.6;c.vz*=.6}if(c.t>3.2){lives.splice(i,1);continue}o3.position.set(c.x,c.y,c.z);const r=min(c.t,1.1)*7;o3.rotation.set(c.r+r,c.r*2,r*.6);o3.scale.setScalar(c.s*min(1,(3.2-c.t)*2));o3.updateMatrix();if(bits.count<72)bits.setMatrixAt(bits.count++,o3.matrix)}bits.instanceMatrix.needsUpdate=true
  for(const u of puffs){u.t+=dt;const k=u.t/u.life;u.p.visible=k<1;if(k<1){u.p.position.addScaledVector(u.v,dt*(1-k));u.p.scale.setScalar(u.size*(.6+1.7*k));u.p.material.opacity=.3*(1-k)*ease(k,0,.1)}}
  for(const c of cracks){c.t+=dt;c.q.visible=c.t<7;c.q.material.opacity=.85*(1-ease(c.t,4,7))}
  root.visible=mount.visible=foot.visible=shown;claw.visible=shown;link3.visible=shown
  if(!shown){owner=null;trail(-1);return}
  const fresh=f!==owner;if(fresh){owner=f;x=f.x;z=f.z;yaw=f.yaw;phase=ground=lean=side=recoil=stunned=0;previous='';gripL=1}
  const dx=f.x-x,dz=f.z-z,travel=hypot(dx,dz)>2?0:hypot(dx,dz);x=f.x;z=f.z;breath+=dt
  const turned=Math.atan2(sin(f.yaw-yaw),cos(f.yaw-yaw));yaw+=turned*(1-exp(-dt*18))
  if(f.flash>.05)recoil=1;recoil=max(0,recoil-dt*4.5);stunned=f.stun?stunned+dt:0
  const act=f.act,dead=f.hp<=0?(f.dead||0):0
  // ------------------------------------------------------------ which recording, and where in it
  const calm=1.6+1.5*sin(breath*1.7)
  let key=guard,frame=calm,rate=.2,goalLean=.03,drop=.05,throwing=0,two=1,twist=0,stuck=0,angle=0,torso=0
  if(dead){key='Death01';frame=min(66,dead*34);rate=.16;two=0}
  else if(f.intro<intro){
   // He is cutting a pillar down. One blow lands, he wrenches the axe out and only then looks around.
   const t=f.intro;key=guard
   frame=t<1.5?8+13*ease(t,0,1.05)+7*ease(t,1.2,1.5)**2:t<2.5?28+2*ease(t,1.5,1.6):30-15*ease(t,2.5,3.3);stuck=t>1.5&&t<2.45?1:0;rate=.12
   torso=t>1.5&&t<2.5?.05*sin(t*17)*ease(t,1.7,2):0;drop=.1*ease(t,1.35,1.5)*(1-ease(t,2.4,2.8))
   if(t>3.3){frame=calm;rate=.4}
  }else if(stunned){key='Hit_Chest';frame=min(9,stunned*30)+1.3*sin(stunned*5);drop=.2*min(1,stunned*4)*min(1,f.stun*2.5);goalLean=.28*min(1,stunned*4);two=0;rate=.1;twist=.12*sin(stunned*3.1)}
  else if(act){
   const [name,from,hit,end]=takes[act.id],{m}=act;key=name
   if(act.phase==='wind'){
    const u=1-f.wind/m.wind,h=1-m.hold/m.wind
    // Slow gather, a held breath at the top, then everything at once.
    const g=u<h?.72*ease(u/h,0,1):.72+.06*ease((u-h)/(1-h),0,.45)+.22*ease((u-h)/(1-h),.45,1)**1.6
    frame=from+(hit-from)*g;rate=.13
    const load=ease(u/h,0,.9)*(1-ease(u,h+.1*(1-h),1));drop=.13*load;goalLean=-.1*load+.16*ease(u,h,1)
    side=lerp(side,act.id==='sweep'||act.id==='one'?.09*load:act.id==='two'?-.09*load:0,1-exp(-dt*10))
    if(act.id==='charge'){goalLean=.1+.35*load;drop=.24*load}
    if(act.id==='chain'){two=1-ease(u,0,.25);throwing=-ease(u,.1,.75);twist=-.55*ease(u,.1,.8);drop=.14*ease(u,0,.8);goalLean=-.06}
   }else if(act.phase==='swing'){
    const u=1-f.swing/m.swing;frame=hit+(end-hit)*ease(u,0,1);rate=.05;goalLean=.16*(1-.5*u);drop=.1
    if(act.id==='charge'){key='Sprint_Loop';phase=(phase+travel/4.4)%1;frame=phase*20;goalLean=.5;rate=.12;drop=.12}
    if(act.id==='chain'){const back=f.hook?.back;two=0;throwing=back?.25:1;twist=back?-.45:.5;drop=back?.24:.12;goalLean=back?-.12:.26;rate=.1}
    if(m.stuck){drop=.22;stuck=1}
   }else{
    const t=act.t,total=m.recover
    if(m.stuck){
     // The axe is in the floor. He leans on it, wrenches twice, frees it on the third pull.
     const free=total-.52,k=ease(t,free,total-.08);stuck=t<free?1:0
     const pull=[.45,.86].reduce((a,c)=>a+Math.exp(-(((t/free-c)/.09)**2)),0)
     frame=lerp(end,hit-(hit-from)*.45,k);drop=.27*(1-k)-.13*pull;goalLean=.2*(1-k)-.24*pull;torso=.03*sin(t*31)*pull;rate=.1
    }else{
     const k=ease(t,0,total*.8);key=k<.4?name:guard;frame=key===name&&k<.4?end:calm;rate=key===name&&k<.4?.12:.32;goalLean=.14*(1-k);drop=.12*(1-k)
     if(act.id==='chain')two=k
    }
   }
  }else if(travel>dt*.35){
   // A weighty walk. Every step lands with the hips behind it.
   const along=dx*sin(f.yaw)+dz*cos(f.yaw),across=dx*cos(f.yaw)-dz*sin(f.yaw)
   key='Walk';phase=(phase+1+(along<-travel*.3?-1:1)*travel/(1.52*tallness*1.1))%1;frame=phase*32;rate=.24
   angle=Math.atan2(across,abs(along))*.7;goalLean=.08;drop=.045+.03*sin(phase*4*PI)
  }
  if(api.debug){[key,frame]=api.debug;rate=.0001;goalLean=drop=torso=twist=0;side=0;two=api.debug[2]??1}
  if(recoil&&!dead&&!stunned)goalLean-=.13*recoil
  lean+=(goalLean-lean)*(1-exp(-dt*11));if(!act||act.phase!=='wind')side*=exp(-dt*7);hipDrop+=(drop-hipDrop)*(1-exp(-dt*12))
  legTurn.setFromAxisAngle(up,angle)
  // ------------------------------------------------------------ joints
  const data=clips[key],last=data.length/stride-1;frame=clamp(frame,0,last)
  const start=down(frame)*stride,next=min(last*stride,start+stride),alpha=frame%1
  if(previous!==key){previous=key;blend=0}
  blend+=dt;const weight=fresh?1:min(1,dt/max(dt,rate-blend+dt,1e-5))
  root.position.set(x,0,z);root.rotation.set(0,yaw,0);root.updateMatrixWorld(true)
  hip.position.y+=sunk;sunk=0
  for(const {bone,id,offset} of pairs){
   let D=data,S=start,N=next,A=alpha
   // The walk recording moves legs and hips. The arms keep carrying the axe.
   if(key==='Walk'&&(id===1||id===2||id>=3&&id<=5||id>=10&&id<=12)){D=clips[guard];const c=calm;S=down(c)*stride;N=S+stride;A=c%1}
   bone.parent.updateWorldMatrix(true,false);inv.copy(turn(bone.parent)).invert()
   const k=id*4+1;read(q,D,S+k).slerp(read(b,D,N+k),A).multiply(offset)
   if(id>=6&&id<=8||id>=13&&id<=15)q.premultiply(legTurn)
   q.premultiply(root.quaternion).premultiply(inv);bone.quaternion.slerp(q,weight)
  }
  // Weight: hips sink and shift, chest answers a moment later, the head stays on his target.
  if(!dead){
   const spin=(bone,ax,ay,az)=>{const r=turn(bone.parent),t=new Q().setFromEuler(new T.Euler(ax,ay,az,'YXZ')).premultiply(root.quaternion).multiply(root.quaternion.clone().invert());bone.quaternion.premultiply(r.clone().invert().multiply(t).multiply(r));bone.updateWorldMatrix(false,true)}
   spin(chest,lean+.02*sin(breath*2),twist+side*1.4,torso-side*.5);spin(head,-lean*.75,-twist*.7-side,0)
  }
  root.updateMatrixWorld(true)
  // Bend the knees by lowering the hips and putting both feet back where they stood.
  if(!dead&&hipDrop>.004){
   const stand=feet.map(([o])=>({p:at(o),q:turn(o)}));hip.position.y-=hipDrop/tallness;hip.updateWorldMatrix(false,true)
   feet.forEach(([o],i)=>{
    const s=i?'R':'L',A=bones['Thigh'+s],E=bones['Knee'+s],a=at(A),goal=stand[i].p,l=at(E).distanceTo(a),n=at(o).distanceTo(at(E)),dv=goal.clone().sub(a),d=min(dv.length(),(l+n)*.995),dir=dv.normalize(),u=(l*l-n*n+d*d)/(2*d)
    const front=at(E).sub(a);front.addScaledVector(dir,-front.dot(dir));front.addScaledVector(v.set(sin(yaw),0,cos(yaw)),.05);front.addScaledVector(dir,-front.dot(dir)).normalize()
    const joint=a.clone().addScaledVector(dir,u).addScaledVector(front,Math.sqrt(max(0,l*l-u*u))),end=a.clone().addScaledVector(dir,d)
    for(const [B,c,to] of [[A,E,joint],[E,o,end]]){const p=at(B),t=new Q().setFromUnitVectors(at(c).sub(p).normalize(),to.clone().sub(p).normalize()),r=turn(B.parent);B.quaternion.premultiply(r.clone().invert().multiply(t).multiply(r));B.updateWorldMatrix(false,true)}
    o.quaternion.copy(turn(o.parent).invert().multiply(stand[i].q));o.updateWorldMatrix(false,true)
   });sunk=hipDrop/tallness
  }
  const plant=max(...feet.map(([o,h])=>h-at(o).y))
  const prone=key==='Death01'?ease(frame,14,46):0,low=lerp(clamp(plant,-.7,.7),-hipHeight*.62,prone)
  ground+=(low-ground)*(fresh?1:1-exp(-dt*40));root.position.y=ground
  root.updateMatrixWorld(true)
  // ------------------------------------------------------------ axe
  const hand=bones.HandR,place=v.copy(hold);hand.localToWorld(place);const dir=w.copy(line).applyQuaternion(turn(hand)).normalize()
  mount.position.copy(place)
  // The cutting edge leads: it points the way the blade travels, down for the great chops.
  const lead=new V(sin(yaw),0,cos(yaw))
  if(act&&(m_stuck(act.id)||act.id==='chain')||f.intro<3.3||dead)lead.set(sin(yaw)*.7,-1,cos(yaw)*.7)
  else if(act?.id==='two')lead.set(cos(yaw),-.2,-sin(yaw))
  else if(act)lead.set(-cos(yaw),-.2,sin(yaw)).multiplyScalar(act.id==='charge'?0:1).add(new V(sin(yaw),0,cos(yaw)).multiplyScalar(.6))
  lead.addScaledVector(dir,-lead.dot(dir)).normalize()
  const want=new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(lead,dir,lead.clone().cross(dir)));mount.quaternion.slerp(want,fresh?1:1-exp(-dt*22));mount.scale.setScalar(1)
  // Iron never sinks below the floor further than the bite it took out of it.
  mount.updateMatrixWorld(true)
  {const edgeAt=mount.localToWorld(tip.set(.6,.9,0)).y,top=mount.localToWorld(base.set(0,1.3,0)).y,lowest=min(edgeAt,top),bite=stuck?-.16:.04
   if(lowest<bite){const d=dir.clone(),r=1.35,need=clamp((bite-lowest)/r,0,1.2),axis=d.clone().cross(up).normalize();mount.quaternion.premultiply(new Q().setFromAxisAngle(axis,need));mount.updateMatrixWorld(true)}
   else if(stuck){const d=dir.clone(),need=clamp((lowest-bite)/1.35,0,.9),axis=up.clone().cross(d).normalize();mount.quaternion.premultiply(new Q().setFromAxisAngle(axis,need));mount.updateMatrixWorld(true)}}
  // Drawing the hook back past his hip, then the whole left side follows it out.
  arm+=(throwing-arm)*(1-exp(-dt*(throwing>0?26:9)))
  if(abs(arm)>.03){const o=at(bones.ArmL),F=new V(sin(yaw),0,cos(yaw)),S=new V(cos(yaw),0,-sin(yaw));reach(0,arm>0?o.addScaledVector(F,1).addScaledVector(S,-.1).add(new V(0,.02,0)):o.addScaledVector(F,-.62).addScaledVector(S,.42).add(new V(0,-.45,0)),min(1,abs(arm)))}
  // The left hand finds the shaft again whenever it is free.
  gripL+=((two&&!dead?1:0)-gripL)*(1-exp(-dt*9))
  if(gripL>.02){const g=mount.localToWorld(new V(0,-.46,0)),h=bones.HandL.localToWorld(holdL.clone()).sub(at(bones.HandL));reach(0,g.sub(h.multiplyScalar(.8)),gripL)}
  root.updateMatrixWorld(true)
  // ------------------------------------------------------------ hook and chain
  const wrist=bones.HandL.localToWorld(holdL.clone()),h=f.hook
  let from=wrist,to,sag
  if(h){to=new V(h.x,h.got?1.05:1.2+.25*sin(min(1,h.far/9)*PI),h.z);claw.position.copy(to);claw.rotation.set(0,h.yaw,0);sag=h.back?.12:.02}
  else{to=at(bones.ElbowL).lerp(wrist,.35).add(new V(0,-.5,0));claw.position.copy(to);claw.rotation.set(PI/2,yaw,0);sag=0}
  {const L=from.distanceTo(to),size=.13,n=min(96,max(2,down(L/(size*.74))));link3.count=n;const d3=to.clone().sub(from).normalize();for(let i=0;i<n;i++){const u=(i+.5)/n;o3.position.lerpVectors(from,to,u);o3.position.y-=4*sag*u*(1-u);o3.quaternion.setFromUnitVectors(up,d3);o3.rotateY(i%2?PI/2:0);o3.scale.set(size*.62,size,size*.8);o3.updateMatrix();link3.setMatrixAt(i,o3.matrix)}link3.instanceMatrix.needsUpdate=true}
  // ------------------------------------------------------------ light and marks
  foot.position.set(x,.026,z);foot.scale.setScalar(3.4+.6*prone)
  const swinging=act&&act.id!=='chain'&&act.id!=='charge'&&(act.phase==='wind'&&f.wind<.13||act.phase==='swing'&&f.swing>act.m.swing*.45)
  if(swinging&&!fresh){mount.localToWorld(base.set(.12,.75,0));mount.localToWorld(tip.set(.62,1.02,0));trail(dt,base,tip)}else trail(fresh?-1:dt)
  steel.emissive.setRGB(1,.22,.06);steel.emissiveIntensity=act?.phase==='wind'?.025*(1-f.wind/act.m.wind):0
  m.emissive.setRGB(1,.45,.2);m.emissiveIntensity=f.flash&&dead<.12?f.flash*.7:0
  if(act?.id==='charge'&&act.phase==='swing'&&down(breath*14)!==down((breath-dt)*14))shatter(x-.6*sin(yaw),z-.6*cos(yaw),2,.35)
 }
 const m_stuck=id=>id==='guillotine'||id==='three'
 const blade=()=>{mount.updateMatrixWorld(true);return mount.localToWorld(new V(.5,.95,0))}
 api.cue=(name,o)=>{
  if(name==='stuck'){const p=blade();const a=o.yaw,X=lerp(p.x,o.x+2.1*sin(a),.5),Z=lerp(p.z,o.z+2.1*cos(a),.5);shatter(X,Z,18,1);crack(X,Z,2.4)}
  if(name==='pillar'){const p=blade();shatter(p.x,p.z,16,.9,max(.6,p.y))}
  if(name==='crash')shatter(o.x+.8*sin(o.yaw),o.z+.8*cos(o.yaw),24,1.2,1.2)
  if(name==='drop'){shatter(0,0,34,1.6);crack(0,0,5.2)}
 }
 api.bones=bones;api.mount=mount;api.root=root;api.missing=walk.missing;api.clips=clips
 return api
}
