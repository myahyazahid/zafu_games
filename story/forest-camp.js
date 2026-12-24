import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {flames} from './film-kit.js'
import {blueCloth} from './cloth.js'
import scarMap from '../assets/films/scar-v01.webp'
import {tents,places,river,stream,ridgeTop,ridge} from './forest-route.mjs'
import {height} from './forest-ground.mjs'
import {surface} from './forest-water.js'
// Eclipse Camp, its watchtower, the claw marks at the pass and Hunter's Crossing with its arrow and bow.
const {PI,sin,cos,min,max,hypot,atan2}=Math,ease=T.MathUtils.smoothstep,V=T.Vector3
// A gold crescent on dark cloth, a little worn.
function crest(cloth='#1d1a2c',alpha=false){
 const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');x.scale(2,2);let s=9;const r=()=>((s=s*16807%2147483647)/2147483647)
 if(!alpha){x.beginPath();x.moveTo(3,0);x.lineTo(125,0);x.lineTo(124,214);for(let i=0;i<=12;i++)x.lineTo(124-i*10,(i%2?212:248)-r()*16);x.closePath();x.clip();x.fillStyle=cloth;x.fillRect(0,0,128,256);for(let i=0;i<260;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'120,110,150'},${r()*.09})`;x.fillRect(0,i,128,1);x.fillRect(i,0,1,256)}x.strokeStyle='#a97f35';x.lineWidth=4;x.strokeRect(8,-8,112,210)}
 x.fillStyle='#d9a441';x.beginPath();x.arc(60,100,36,0,7);x.fill();x.globalCompositeOperation=alpha?'destination-out':'source-over';x.fillStyle=cloth||'#000';x.beginPath();x.arc(74,96,31,0,7);x.fill()
 x.globalCompositeOperation='destination-out';for(let i=0;i<70;i++){x.globalAlpha=r()*.4;x.fillRect(r()*128,60+r()*80,1+r()*5,1+r()*2)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function eclipseCamp(scene,shade,kit,timer){
 const {one}=kit,y0=height
 // ---- Tents, dark cloth with a gold crescent
 const mark=new T.MeshLambertMaterial({map:crest('',true),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide})
 for(const t of tents){
  const g=one('tent',t.x,-.03,t.z,t.yaw+PI/2,new V(1,1,1).multiplyScalar(t.s*1.12))
  for(const side of [-1,1]){const m=new T.Mesh(new T.PlaneGeometry(1.1,2.2),mark);m.position.set(-.2,1.42,side*.92);m.rotation.set(-side*.62,side<0?PI:0,0,'YXZ');g.add(m)}
 }
 // ---- Fire
 const [fx,fz]=places.fire,fire=flames(3);one('fire-pit',fx,.02,fz,.4,1.15)
 fire.at(0,fx,.12,fz,.95,1.5);fire.at(1,fx+.22,.1,fz+.1,.6,.95);fire.at(2,fx-.24,.1,fz-.08,.55,.85);scene.add(fire.mesh)
 for(let i=0;i<4;i++)one('branch-a',fx+.16*cos(i*1.6),.12,fz+.16*sin(i*1.6),i*1.6,.75)
 const warm=new T.PointLight(0xff8a3c,0,11,1.6);warm.position.set(fx,1.2,fz);scene.add(warm)
 const glow=new T.Sprite(new T.SpriteMaterial({map:shade,color:0xff8433,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.3}));glow.position.set(fx,.9,fz);glow.scale.setScalar(4.6);scene.add(glow)
 // ---- The cage. Something inside pushed the bars out.
 {const [x,z]=places.cage,g=new T.Group();g.position.set(x,0,z);g.rotation.set(.03,.55,.05);scene.add(g)
  one('cage-base',0,0,0,0,1.15,g);const bars=one('cage-bars',0,0,0,0,1.15,g)
  bars.traverse(m=>{
   if(!m.isMesh)return
   const g=m.geometry=m.geometry.clone(),p=g.attributes.position,q=new V(),inv=m.matrix.clone().invert(),out=new Float32Array(p.count*3)
   for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).applyMatrix4(m.matrix);if(q.z>.35){const u=q.x/.6,v=(q.y-.95)/.62,k=Math.exp(-u*u*1.2-v*v*1.3);q.z+=.62*k;q.x+=.34*Math.sign(q.x||1)*k*(1-Math.abs(u)*.5);q.y+=.1*k*sin(q.x*9)}q.applyMatrix4(inv).toArray(out,i*3)}
   g.setAttribute('position',new T.BufferAttribute(out,3));g.computeVertexNormals();g.computeBoundingSphere()
  })}
 // ---- Medicine table: bottles and Lyra's blue paper with the gold leaf
 {const [x,z]=places.table;one('table',x,0,z,.5,1.05)
  const cloth=new T.MeshLambertMaterial({map:blueCloth(false),side:T.DoubleSide}),top=.97
  const wrap=(a,b,yaw,s)=>{const m=new T.Mesh(new T.SphereGeometry(.13,18,12),cloth);m.position.set(x+a,top+.07*s,z+b);m.scale.set(s,s*.62,s*.86);m.rotation.y=yaw;m.castShadow=true;scene.add(m);const n=new T.Mesh(new T.ConeGeometry(.05,.1,10,1,true),cloth);n.position.set(x+a,top+.17*s,z+b);n.rotation.set(PI,yaw,0);scene.add(n)}
  wrap(-.28,.1,.4,1.15);wrap(.02,.2,1.4,1)
  const sheet=new T.Mesh(new T.PlaneGeometry(.42,.6),cloth);sheet.rotation.set(-PI/2,0,.5);sheet.position.set(x+.26,top+.006,z-.02);scene.add(sheet)
  for(const [a,b,k] of [[-.36,-.2,'a'],[-.2,-.24,'b'],[.12,-.2,'a'],[.46,.14,'b']])one('bottle-'+k,x+a,top-.02,z+b,a*9,1.35)
  one('flower-a',x+.32,top-.1,z-.02,1,.8)}
 for(const [x,z,yaw,s] of [[2,41.4,1.7,1.35],[3.05,41.15,1.35,1.3],[9.8,43.2,.3,1.2],[-8.9,48.6,.2,1.2]])one('chest',x,0,z,yaw,s)
 one('chest',2.5,.6,41.3,1.5,1.1);one('log',places.log[0],-.06,places.log[1],.1,1.05)
 // ---- Crescent banners
 const cloths=[],flag=new T.MeshStandardMaterial({map:crest(),side:T.DoubleSide,alphaTest:.4,roughness:1})
 for(const [x,z,yaw,h] of [[-6.6,53.6,.4,3.3],[4.2,50.6,-.5,3.3],[-8.6,39.6,.25,3.1],[12.4,42.6,-.9,3.2]]){
  const y=y0(x,z)
  const pole=new T.Mesh(new T.CylinderGeometry(.05,.065,h+.4,8),kit.parts('poles')[0].m);pole.position.set(x,y+h/2,z);pole.castShadow=true;scene.add(pole)
  const bar=new T.Mesh(new T.CylinderGeometry(.03,.03,1.15,6),pole.material);bar.position.set(x,y+h,z);bar.rotation.set(0,yaw,PI/2,'YXZ');scene.add(bar)
  const g=new T.PlaneGeometry(1,1.9,8,12);g.translate(0,-.95,0);const m=new T.Mesh(g,flag);m.position.set(x,y+h-.02,z);m.rotation.y=yaw;m.castShadow=true;scene.add(m);cloths.push([m,g.attributes.position.array.slice()])
 }
 // ---- Watchtower on the upper trail
 {const [x,z]=places.tower,y=y0(x,z);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const m=new T.Mesh(new T.CylinderGeometry(.11,.14,5.4,8),kit.parts('poles')[0].m);m.position.set(x+a*1.05,y+2.2,z+b*1.05);m.rotation.set(-b*.05,0,a*.05);m.castShadow=true;scene.add(m)}
  one('planks',x,y+3.5,z,.02,new V(1.05,1.4,1.2));one('planks',x,y+5.05,z+.1,PI/2,new V(1.2,1.2,1.15)).rotation.z=.16
  const l=one('ladder',x+1.75,y-.1,z,PI/2,new V(1.2,2.3,.9));l.rotation.z=.1;const b=new T.Mesh(new T.PlaneGeometry(1,1.7),flag);b.position.set(x+1.18,y+2.9,z+.2);b.rotation.y=PI/2;scene.add(b)}
 // ---- Claw marks, higher than Zafu's shoulder
 {const [x,z]=places.claws,t=new T.TextureLoader().load(scarMap);t.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.CylinderGeometry(.9,1.02,1.5,18,1,true,.6,1.7),new T.MeshLambertMaterial({map:t,color:0x4a3a30,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));m.position.set(x-.9,2.15,z);m.renderOrder=2;scene.add(m)}
 // ---- The ridge where the gray shape passes
 for(const list of Object.values(ridge)){const [[a,b],[c,d]]=list;for(let i=0;i<=4;i++){const k=i/4,x=a+(c-a)*k,z=b+(d-b)*k;one(i%2?'rock-c':'rock-a',x+Math.sign(a)*.4,ridgeTop-(i%2?1.55:2.95),z,i*2.1,new V(2.1,i%2?2.6:2.6,2.1))}}
 // ---- River and bridge
 const flow=[];{
  const xs=[];for(let x=-46;x<=50;x+=2)xs.push(x)
  const g=new T.BufferGeometry(),p=[],s=[],ix=[],w=river.w+.6;xs.forEach((x,i)=>{for(let k=0;k<=6;k++){p.push(x,river.y+(x>15?.0:0),stream(x)+(k/3-1)*w);s.push(Math.abs(k/3-1))}if(i)for(let k=0;k<6;k++){const a=(i-1)*7+k,b=i*7+k;ix.push(a,a+1,b,a+1,b+1,b)}})
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('shore',new T.Float32BufferAttribute(s,1));g.setIndex(ix)
  const m=new T.Mesh(g,surface(timer,{flow:[-1.5,.3],scale:.55}));m.renderOrder=1;scene.add(m);flow.push(m)
  for(let i=0;i<9;i++){const x=-13+i*3.4+(i%2),z=stream(x)+((i*7)%5-2)*1.3;one('rock-'+'abcd'[i%4],x,river.y-.75,z,i*2,.9+.2*(i%3))}
 }
 // The scanned beams carry the deck. Boards, posts and ropes stand on them at the size of a person.
 {const g=one('bridge',0,-6.6,19,0,new V(.98,1,.66));g.updateMatrixWorld(true)
  g.traverse(m=>{if(!m.isMesh)return;const a=m.geometry,p=a.attributes.position,ix=a.index,keep=[],q=new V();const y=i=>q.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).y
   for(let i=0;i<ix.count;i+=3)if([0,1,2].every(k=>y(ix.getX(i+k))<-.12))keep.push(ix.getX(i),ix.getX(i+1),ix.getX(i+2));m.geometry=a.clone();m.geometry.setIndex(keep)})
  const boards=[],posts=[],o=new T.Object3D(),deck=kit.parts('planks')[0],wood=deck.m.clone();wood.roughness=.4;wood.color.setHex(0xb0a294)
  for(let i=0;i<8;i++)for(const k of [-1,1]){o.position.set(k*1.06,-.07+.006*(i%3),12.1+i*1.98);o.rotation.set(0,k>0?PI:0,.008*(i%2?1:-1));o.scale.set(.86,1,.92);o.updateMatrix();boards.push(o.matrix.clone().multiply(deck.at))}
  const d=new T.InstancedMesh(deck.g,wood,boards.length);boards.forEach((m,i)=>d.setMatrixAt(i,m));d.receiveShadow=true;scene.add(d)
  const rope=[];for(const k of [-1,1]){for(let i=0;i<8;i++){o.position.set(k*2.16,.25,11.4+i*2.17);o.rotation.set(.03*(i%3-1),i,.03*k*(i%2));o.scale.set(1,1,1);o.updateMatrix();posts.push(o.matrix.clone())
    if(i<7)for(const h of [.98,.55]){const z=11.4+i*2.17;rope.push(new T.TubeGeometry(new T.QuadraticBezierCurve3(new V(k*2.16,h,z),new V(k*2.16,h-.24,z+1.085),new V(k*2.16,h,z+2.17)),8,.028,5))}}}
  const post=new T.InstancedMesh(new T.CylinderGeometry(.085,.105,1.75,9),kit.parts('poles')[0].m,posts.length);posts.forEach((m,i)=>post.setMatrixAt(i,m));post.castShadow=true;scene.add(post)
  const lines=new T.Mesh(mergeGeometries(rope),new T.MeshLambertMaterial({color:0x8a7452}));lines.castShadow=true;scene.add(lines)}
 // ---- What the marksman shoots and drops
 const arrow=new T.Group();{const wood=new T.MeshLambertMaterial({color:0x7a5a3a}),iron=new T.MeshStandardMaterial({color:0x9aa2ad,roughness:.4,metalness:.6}),a=new T.Mesh(new T.CylinderGeometry(.012,.012,.62,6).rotateX(PI/2),wood),b=new T.Mesh(new T.ConeGeometry(.026,.09,6).rotateX(PI/2).translate(0,0,.35),iron),c=new T.Mesh(new T.PlaneGeometry(.1,.13).rotateX(PI/2).translate(0,0,-.25),new T.MeshLambertMaterial({color:0xb7a6d8,side:T.DoubleSide}));const d=c.clone();d.rotation.z=PI/2;arrow.add(a,b,c,d);arrow.visible=false;scene.add(arrow)}
 const bow=new T.Group();{const wood=new T.MeshLambertMaterial({color:0x4a3424}),stock=new T.Mesh(new T.BoxGeometry(.07,.09,.72),wood),limb=new T.Mesh(new T.TorusGeometry(.42,.026,6,18,2.1).rotateX(PI/2),wood);limb.rotation.y=-2.62;limb.position.z=-.02;bow.add(stock,limb);bow.visible=false;scene.add(bow)}
 const sight=new T.Mesh(new T.CylinderGeometry(.012,.012,1,5,1,true).rotateX(PI/2).translate(0,0,.5),new T.MeshBasicMaterial({color:0xff4a3a,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}));sight.visible=false;scene.add(sight)
 const splash=new T.Sprite(new T.SpriteMaterial({map:shade,color:0xdff3f7,transparent:true,depthWrite:false,opacity:0}));scene.add(splash)
 // ---- The shape that glides over the canvas before the first attack
 const dark=new T.Sprite(new T.SpriteMaterial({map:shade,color:0x05040a,transparent:true,opacity:0,depthWrite:false}));scene.add(dark)
 const from=new V(),to=new V()
 return (s,t)=>{
  const {p}=s,near=Math.abs(p.z-47)<34
  fire.mesh.visible=glow.visible=near;fire.tick(t);warm.intensity=near?17+3*sin(t*11)+2*sin(t*17.3):0;glow.material.opacity=.26+.05*sin(t*9)
  if(near)for(const [m,base] of cloths){const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++){const v=-base[i*3+1]/1.9;a.setZ(i,v*v*(.16*sin(t*1.9+base[i*3]*3+m.position.x)+.07*sin(t*3.7-v*4)))}a.needsUpdate=true}
  const u=s.shade?s.shade/1.6:0;dark.visible=u>0
  if(u){const q=tents[0];dark.position.set(q.x-3+u*6,1.5+.25*sin(u*9),q.z-1.75);dark.scale.set(1.5,2.3,1);dark.material.opacity=.78*sin(PI*u)}
  const m=s.marksman;sight.visible=!!m&&m.wind>0
  if(sight.visible){from.set(m.x,m.floor+1.42,m.z);to.set(p.x,p.y+(p.floor||0)+1.2,p.z);sight.position.copy(from);sight.lookAt(to);sight.scale.z=from.distanceTo(to);sight.material.opacity=.25+.5*(1-m.wind/.8)}
  const a=s.arrow;arrow.visible=!!a&&Math.abs(p.z-19)<40
  if(a){const k=min(1,a.t/.24);from.set(a.from.x,a.from.y,a.from.z);to.set(a.to.x,a.to.y,a.to.z);arrow.position.lerpVectors(from,to,k);arrow.lookAt(to.sub(from).add(arrow.position));if(k>=1)arrow.rotation.z=.12*sin(a.t*60)*Math.exp(-a.t*6)}
  const b=s.bow;bow.visible=!!b&&b.t<1.12
  if(b){bow.position.set(b.x-1.2*b.t,b.y+1.2*b.t-6.6*b.t*b.t,b.z+4.6*b.t);bow.rotation.set(b.t*7,b.t*3,b.t*5);const w=b.t-1.1;splash.position.set(b.x-1.3,river.y+.3,b.z+5);splash.scale.setScalar(.4+max(0,w)*3.4);splash.material.opacity=w>0?.75*(1-min(1,w/.85)):0}else splash.material.opacity=0
  for(const m of flow)m.visible=Math.abs(p.z-19)<52
 }
}
