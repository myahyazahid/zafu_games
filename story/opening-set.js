import * as T from 'three'
import {districtKit} from './district-kit.js'
import {masonry} from './village-assets.js'
import {matrix,skyDome} from './film-kit.js'
import {stalls} from './stall.js'
import evening from '../assets/films/sky-evening-v01.webp'
import grass from '../assets/environment/duskhollow/withered_grass-diff-v01.webp'
import mud from '../assets/environment/duskhollow/muddy_tracks-diff-v01.webp'
import mudRelief from '../assets/environment/duskhollow/muddy_tracks-nor-v01.webp'
// The places of the opening film. Models and makers: assets/films/README.md and assets/environment/duskhollow/README.md.
const {PI,sin,cos,max,min,abs}=Math,V=T.Vector3,ease=T.MathUtils.smoothstep
const picture=(url,color=true)=>{const t=new T.TextureLoader().load(url);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(color)t.colorSpace=T.SRGBColorSpace;return t}
const random=seed=>(a=0,b=1)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647
const dress=(g,work)=>{g.children.forEach(m=>{m.castShadow=false;m.material=m.material.clone();work(m.material)});return g}
const lights=(shade,list,size,color=0xff9a45,opacity=.5)=>{const o=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shade,color,transparent:true,opacity,depthWrite:false,fog:false,blending:T.AdditiveBlending}),list.length);list.forEach(([x,y,z,k=1,a=0],i)=>o.setMatrixAt(i,matrix(x,y,z,a,size*k)));o.renderOrder=3;return o}

// Rain or drizzle in a box around the camera.
export function rainfall(count=520){
 const g=new T.BufferGeometry(),p=new Float32Array(count*6),rand=random(77),drops=Array.from({length:count},()=>[rand(-9,9),rand(0,8),rand(-9,9),rand(7,10)])
 g.setAttribute('position',new T.BufferAttribute(p,3))
 const o=new T.LineSegments(g,new T.LineBasicMaterial({color:0xaebfe0,transparent:true,opacity:.3,depthWrite:false,fog:false}));o.frustumCulled=false
 return {mesh:o,fall(t,x,y,z,k=1){
  drops.forEach(([a,b,c,v],i)=>{
   const h=y-3+(((b-t*v)%8)+8)%8,X=x+a+.1*h,Z=z+c;p.set([X,h,Z,X+.035,h+.34,Z],i*6)
  });g.attributes.position.needsUpdate=true;o.material.opacity=.3*k;o.visible=k>.01
 }}
}

// Eldermere at closing time. Wet stones, lit windows and the baker's stall.
export function marketSet(kit,shade,get){
 const root=new T.Group(),rand=random(5511),{block,finish}=masonry(kit.materials),{stall,goods}=stalls(kit,get)
 const sky=skyDome(evening,120);sky.material.color.setHex(0x59618c);sky.rotation.y=.8;root.add(sky)
 const road=kit.materials.road,ground=new T.Mesh(new T.PlaneGeometry(90,90).rotateX(-PI/2),new T.MeshStandardMaterial({map:road.map.clone(),normalMap:road.normalMap.clone(),color:0x7d7788,roughness:.34,metalness:.12,normalScale:new T.Vector2(.9,.9)}))
 for(const t of [ground.material.map,ground.material.normalMap]){t.repeat.set(28,28);t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true}
 ground.receiveShadow=true;root.add(ground)
 const homes={'house-a':[],'house-c':[]},warm=[]
 for(const [n,x,z,turn,s] of [['a',-8.4,-8,1.15,1],['c',-9.6,1.5,1.5,.9],['a',-2.4,-14.5,.12,1.05],['c',4.6,-15.2,-.1,.92],['a',10.4,-9.4,-1,1],['a',11.5,1.6,-1.6,1],['a',-15.5,-17,.7,1.1],['a',17,-19,-.6,1.1],['c',-20,-7,1,1],['a',1.5,-27,0,1.2],['a',-7.5,13.5,2.7,1.05],['c',-.6,15.5,3.3,.95],['a',6.6,13.8,3.5,1.05],['a',14,9.5,-2.2,1],['c',-13.5,8,2,1],['a',1.4,25,3.1,1.2]]){
  homes['house-'+n].push(matrix(x,-.1,z,turn,s));const d=n==='a'?3.5:2.3;for(const k of [-1.2,1.2])warm.push([x+sin(turn)*d*s+cos(turn)*k,2.7*s,z+cos(turn)*d*s-sin(turn)*k,rand(.8,1.2),turn])
 }
 for(const n in homes)root.add(dress(get.many(n,homes[n]),m=>{m.emissive.setHex(0xff9a4a);m.emissiveMap=m.map;m.emissiveIntensity=.1}))
 root.add(lights(shade,warm,1.5));root.children.at(-1).material.side=T.DoubleSide
 for(const x of [-2.9,3.6])block('wood',0x6d4a3a,x,1.05,x<0?9.6:10,.12,2.1,.12)
 const A=stall(0,-3.2,0,0,3.4,2.1,0);root.add(A);goods(A,[['loaf',-1.3,.93,.45,.3,1.6],['loaf',-.95,.93,.7,1.4,1.6],['loaf',-1.05,1.03,.52,.8,1.5],['cheese',1.2,.93,.5,.4,1.4],['pie',.72,.93,.72,0],['pie',.4,.93,.42,1],['jug',1.45,.93,.75,.4]])
 const B=stall(-5.2,-2.4,0,.7,2.8,1.9,2);root.add(B);goods(B,[['bowl',-.7,.93,.5],['jug',.1,.93,.6,1,1.2],['plate',.8,.93,.6]])
 const C=stall(5.4,-4.6,0,-.6,3,2,1);root.add(C);goods(C,[['loaf',.3,.93,.5,2,1.5],['jug',-.8,.93,.5]])
 for(const [n,x,z,s,a] of [['barrel',2.6,-2.6,.95,0],['barrel',3.2,-3.4,.95,1],['crate',-2.6,-2.5,.7,.3],['crate',-3,-6.4,.8,1],['barrel',-7.6,.8,.95,0]])kit.place(root,n,x,0,z,s,a)
 const lamps=[[-1.62,1.9,-2.1],[1.62,1.9,-2.1],[-4.2,1.95,-1.3],[4.5,1.95,-3.4],[-2.9,2.1,9.6],[3.6,2.1,10]];for(const [x,y,z] of lamps)kit.place(root,'lantern',x,y,z,.42,0);root.add(lights(shade,lamps.map(([x,y,z])=>[x,y+.2,z+.1]),1.7))
 // Lamplight on the wet stones.
 root.add(lights(shade,[[0,.02,-.6,1.6],[-4.6,.02,.6],[4.4,.02,-1.6]].map(([x,y,z,k=1])=>[x,y,z,k]),3,0xff8a3a,.32));root.children.at(-1).geometry.rotateX(-PI/2)
 finish(root);return {root}
}

// The house of Zafu and Lyra. The front wall with the door is drawn only when the camera looks at it.
export function homeSet(kit,shade,get){
 const rand=random(411),root=new T.Group(),{add,flush,cyl,ico}=districtKit(root,rand),{block,finish}=masonry(kit.materials)
 for(let i=0;i<14;i++)block('wood',i%3?0xa97a61:0x95684f,-3.4+i*.52,-.05,0,.51,.1,6.2)
 for(let i=0;i<5;i++)block('plaster',0xd9b99c,-3+i*1.5,1.6,-3,1.5,3.3,.2)
 // Left wall with the window.
 block('plaster',0xc9a88d,3.5,1.6,0,.2,3.3,6.2)
 for(const [z,w] of [[-1.86,2.48],[1.86,2.48]])block('plaster',0xc9a88d,-3.5,1.6,z,.2,3.3,w)
 block('plaster',0xc9a88d,-3.5,.52,0,.2,1.14,1.3);block('plaster',0xc9a88d,-3.5,2.85,0,.2,.84,1.3)
 for(const x of [-3.4,-1.35,1.35,3.4])block('wood',0x7a5145,x,1.6,-2.88,.2,3.3,.14)
 for(const y of [.12,3.1])block('wood',0x7a5145,0,y,-2.88,7,.2,.14)
 for(let i=0;i<5;i++)block('wood',0x6d483d,0,3.25,-2.6+i*1.3,7,.2,.22)
 for(const s of [-1,1])block('wood',0x7a5145,-3.36,1.75,s*.62,.16,1.4,.1)
 for(const y of [1.08,2.42])block('wood',0x7a5145,-3.36,y,0,.16,.1,1.34)
 block('wood',0x7a5145,-3.4,1.75,0,.05,1.3,.045);block('wood',0x7a5145,-3.4,1.75,0,.05,.045,1.24)
 // The shelf with the medicine jars. The notes are hidden behind them.
 block('wood',0xa97a61,2.2,1.3,-2.68,1.7,.07,.4);block('wood',0xa97a61,2.2,1.95,-2.68,1.7,.07,.36);block('wood',0x8a5f4a,1.4,1.62,-2.7,.06,.7,.34);block('wood',0x8a5f4a,3,1.62,-2.7,.06,.7,.34)
 for(const [i,x] of [1.62,1.98,2.62].entries())kit.place(root,i%2?'vase':'pot',x,1.335,-2.62,.26+.04*(i%3),i)
 for(let i=0;i<3;i++)kit.place(root,i%2?'pot':'vase',1.8+i*.38,1.985,-2.66,.25,i*2)
 for(let i=0;i<4;i++){add(cyl,0x6d4a34,-2.5+i*.34,2.88,-2.6,.012,.35,.012);for(let j=0;j<5;j++)add(ico,i%2?0x6d7f4c:0x9a7c9c,-2.5+i*.34+.06*sin(j*2),2.62-j*.05,-2.6+.05*cos(j*3),.06,.09,.05)}
 const put=(n,x,y,z,yaw=0,s=1)=>{const o=get(n);o.position.set(x,y,z);o.rotation.y=yaw;o.scale.setScalar(s);root.add(o);return o}
 const table=put('table',0,0,-.55,PI/2),top=.745;table.scale.set(.92,.98,.98)
 const stools=[put('stool',-1.32,0,-.42,PI/2-.13),put('stool',1.36,0,-.5,PI/2+.13)]
 put('jug',.28,top,-.92,1.2,.85);put('mug',-.62,top,-.78,1);put('bowl',.62,top,-.5,.5)
 const candle=put('candle',-.02,top,-.62),g=flush();finish(g);root.add(g)
 const wick=new V(-.02,top+.315,-.62),flame=new T.Group();flame.position.copy(wick);root.add(flame)
 const halo=new T.Sprite(new T.SpriteMaterial({map:shade,color:0xff9a3f,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}));halo.position.copy(wick);halo.scale.setScalar(.6);root.add(halo)
 // Front wall, door and what lies outside.
 const front=new T.Group();root.add(front)
 {const m=masonry(kit.materials),X=1.5
  m.block('plaster',0xd2b196,-1.55,1.6,3.1,4.9,3.3,.2);m.block('plaster',0xd2b196,2.85,1.6,3.1,1.5,3.3,.2);m.block('plaster',0xd2b196,X,2.75,3.1,1.25,1,.2)
  for(const s of [-1,1])m.block('wood',0x7a5145,X+s*.62,1.12,3.08,.13,2.26,.28);m.block('wood',0x7a5145,X,2.27,3.08,1.38,.13,.28);for(const x of [-3.4,-1.2])m.block('wood',0x7a5145,x,1.6,2.98,.2,3.3,.14);m.block('wood',0x7a5145,0,3.1,2.98,7,.2,.14)
  m.finish(front)}
 const door=new T.Group();door.position.set(.94,0,3.1);root.add(door)
 {const o=kit.place(door,'door',.55,0,0,2.2),b=new T.Box3().setFromObject(o).getSize(new V());o.scale.x*=1.12/b.x}
 const out=new T.Group();root.add(out)
 {const land=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-PI/2).translate(0,-.08,0),new T.MeshLambertMaterial({map:picture(grass),color:0xb4a995}));land.material.map.repeat.set(20,20);land.receiveShadow=true;out.add(land)
  const step=masonry(kit.materials);step.block('stone',0xa99c92,1.5,-.03,3.75,1.7,.12,1.1);step.block('stone',0xa99c92,1.5,-.06,5.2,1.3,.08,1.2,0,.1);step.block('stone',0xa99c92,1.3,-.06,6.8,1.3,.08,1.2,0,-.15);step.finish(out)
  out.add(get.many('fence',[[-4,9.4],[-1.4,9.6],[5,9.4],[7.6,9]].map(([x,z],i)=>matrix(x,-.1,z,PI/2+.05*i))),get.many('spruce',[[-6,13,.8],[-2,15,.95],[5.4,14,.8],[9,12,1],[1.6,17,1.05],[-11,2,.9],[-12.5,-4,1],[-10.5,7,.8],[-14,1,1.1]].map(([x,z,s],i)=>matrix(x,-.9*s,z,i*2,s*1.2))),get.many('house-a',[matrix(-3,-.2,24,PI,1),matrix(10,-.2,26,PI-.4,1)]),get.many('grass-b',Array.from({length:26},(_,i)=>matrix(i%2?rand(-9,.2):rand(3,10),-.1,rand(4.4,9.2),rand(0,6),rand(.6,1)))))}
 // The blue bottle on the floor, and the wet boots of strangers.
 const glass=new T.MeshStandardMaterial({color:0x2b3f63,roughness:.12,metalness:.3,transparent:true,opacity:.72}),mess=new T.Group();root.add(mess)
 {const b=get('bottle');b.traverse(o=>{if(o.isMesh)o.material=glass});b.scale.setScalar(1.25);b.position.set(.62,.05,1.12);b.rotation.set(0,.7,PI/2);mess.add(b)
  const shards=new T.InstancedMesh(new T.TetrahedronGeometry(1),glass,22),r=random(91);for(let i=0;i<22;i++)shards.setMatrixAt(i,matrix(.86+r(-.26,.34),.008,1.1+r(-.28,.3),r(0,6),new V(r(.012,.036),.005,r(.01,.03)),r(-.2,.2)));shards.castShadow=true;mess.add(shards)
  const spill=new T.Mesh(new T.CircleGeometry(.36,24).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x26364e,roughness:.08,metalness:.2,transparent:true,opacity:.6,depthWrite:false}));spill.scale.z=.7;spill.position.set(.82,.004,1.06);mess.add(spill)}
 const prints=(()=>{
  const c=document.createElement('canvas');c.width=48;c.height=128;const q=c.getContext('2d');q.fillStyle='#fff';q.beginPath();q.ellipse(24,40,16,34,0,0,7);q.fill();q.beginPath();q.ellipse(24,104,13,18,0,0,7);q.fill();q.globalCompositeOperation='destination-out';for(let i=0;i<8;i++)q.fillRect(6,12+i*9,36,2.4);for(let i=0;i<3;i++)q.fillRect(8,94+i*9,32,2.4)
  const steps=[];for(const [ax,az,bx,bz,o] of [[1.3,2.8,.9,.4,0],[1.75,2.7,2.1,-1.6,.2],[.9,.4,2.4,.6,.1]]){const n=Math.round(Math.hypot(bx-ax,bz-az)/.42),a=Math.atan2(bx-ax,bz-az);for(let i=0;i<n;i++){const u=(i+o)/n,s=i%2?1:-1;steps.push(matrix(ax+(bx-ax)*u+cos(a)*s*.11,.006,az+(bz-az)*u-sin(a)*s*.11,a+s*.12,new V(.13,1,.32)))}}
  const o=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x231711,alphaMap:new T.CanvasTexture(c),transparent:true,opacity:.62,roughness:.1,metalness:.1,depthWrite:false}),steps.length);steps.forEach((m,i)=>o.setMatrixAt(i,m));o.receiveShadow=true;o.renderOrder=1;return o})();mess.add(prints)
 return {root,top,stools,flame,halo,candle,front,door,out,mess,wick,shelf:new V(2.3,1.335,-2.74)}
}

// The road north by night: the town gate, old trees and a queen without a head.
export function roadSet(kit,shade,get){
 const root=new T.Group(),rand=random(9127)
 const sky=skyDome(evening,150);sky.material.color.setHex(0x3b4a80);sky.rotation.y=2.4;root.add(sky)
 const lift=(x,z)=>ease(abs(x),2.6,9)*(.6+.5*sin(x*.33+z*.21)+.35*sin(z*.17-x*.12))
 const land=new T.PlaneGeometry(120,170,80,110).rotateX(-PI/2),p=land.attributes.position,uv=land.attributes.uv
 for(let i=0;i<p.count;i++){p.setY(i,lift(p.getX(i),p.getZ(i))-.04);uv.setXY(i,p.getX(i)/3.4,p.getZ(i)/3.4)}land.computeVertexNormals()
 const field=new T.Mesh(land,new T.MeshLambertMaterial({map:picture(grass),color:0xb8ad97}));field.receiveShadow=true;root.add(field)
 // The rutted road, with a soft edge.
 const strip=new T.PlaneGeometry(5,170,10,170).rotateX(-PI/2),q=strip.attributes.position,s=strip.attributes.uv,edge=[]
 for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i);q.setX(i,x+.25*sin(z*.5)*ease(abs(x),1,2.5));q.setY(i,.012);s.setXY(i,x/3.2+.5,z/3.2);edge.push(1,1,1,1-ease(abs(x),1.5,2.45))}
 strip.setAttribute('color',new T.Float32BufferAttribute(edge,4));strip.computeVertexNormals()
 const track=new T.Mesh(strip,new T.MeshStandardMaterial({map:picture(mud),normalMap:picture(mudRelief,false),normalScale:new T.Vector2(1.3,1.3),roughness:.5,vertexColors:true,transparent:true,depthWrite:false}));track.receiveShadow=true;track.renderOrder=-1;root.add(track)
 const trees=[];for(let i=0;i<96;i++){const z=rand(-82,36),x=(i%2?1:-1)*rand(5.4,30);if(z>-3&&z<17&&x>0&&x<14)continue;trees.push([x,z,rand(.6,1.15)])}
 const wood=get.many('spruce',trees.map(([x,z,k],i)=>matrix(x,lift(x,z)-1.1*k,z,i*2.4,k*1.3)));root.add(wood)
 for(const n of ['grass-a','grass-b'])root.add(dress(get.many(n,Array.from({length:n==='grass-a'?26:150},()=>{const z=rand(-80,38);let x=(rand()<.5?-1:1)*(2.2+rand()**1.7*9);if(z>8&&z<14&&x>0)x=-x;return matrix(x,lift(x,z)-.05,z,rand(0,6),rand(.6,1.15))})),m=>m.color.setHex(0xc9bb98)))
 // The gate of Eldermere.
 const town=new T.Group();root.add(town)
 const walls=[];for(const x of [-14.6,-7.3,7.3,14.6])walls.push(matrix(x,-.4,44,PI/2,.9))
 town.add(get.many('gate',[matrix(0,-.4,44,PI/2,.9)]),get.many('wall',walls),get.many('round',[matrix(-23,-.4,44,0,.8),matrix(23,-.4,44,0,.8)]))
 town.add(dress(get.many('house-a',[[-9,54,.2],[2,58,0],[12,55,-.3],[-19,58,.4]].map(([x,z,a])=>matrix(x,1.5,z,a,1.1))),m=>{m.emissive.setHex(0xff9a4a);m.emissiveMap=m.map;m.emissiveIntensity=.16}))
 const lamps=[[-2.2,2.3,42.4],[2.2,2.3,42.4]];for(const [x,y,z] of lamps)kit.place(town,'lantern',x,y,z,.6,0)
 town.add(lights(shade,[[-2.2,2.6,42.2,1,PI],[2.2,2.6,42.2,1,PI],[0,2.2,45,2.2,PI]],3,0xff9a45,.55));town.children.at(-1).material.side=T.DoubleSide
 // The statue.
 {const g=masonry(kit.materials);g.block('stone',0x9a9690,5.2,.42,6,2.1,.9,2.1);g.block('stone',0xa9a49c,5.2,1.02,6,1.7,.34,1.7);g.finish(root);const o=get('statue');o.scale.setScalar(2.5);o.position.set(5.2,1.18,6);o.rotation.y=-1.25;root.add(o)}
 const moon=new T.Sprite(new T.SpriteMaterial({map:shade,color:0xaec4ff,fog:false,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending}));moon.scale.setScalar(15);moon.position.set(50,38,-34);root.add(moon)
 return {root,sky,lift,moon,wood,town}
}

// The old bridge, long after midnight.
export function bridgeSet(kit,shade,get){
 const root=new T.Group(),rand=random(3313)
 const sky=skyDome(evening,150);sky.material.color.setHex(0x6f8fc4);sky.rotation.y=-.6;root.add(sky)
 const level=6.1
 // The river lies along z and the road along x.
 const lift=(x,z)=>{const a=abs(x+2.4*sin(z*.05));return -.05-(1-ease(a,9,15.5))*7.6+ease(a,18,46)*(2.6+1.6*sin(z*.13+x*.1))*ease(abs(z),2,10)}
 const g=new T.PlaneGeometry(130,130,110,90).rotateX(-PI/2),p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++){p.setY(i,lift(p.getX(i),p.getZ(i)));uv.setXY(i,p.getX(i)/4,p.getZ(i)/4)}g.computeVertexNormals()
 const land=new T.Mesh(g,new T.MeshLambertMaterial({map:picture(grass),color:0xa9a79f}));land.receiveShadow=true;root.add(land)
 const water=new T.Mesh(new T.PlaneGeometry(26,130,1,1).rotateX(-PI/2).translate(0,-5.6,0),new T.MeshStandardMaterial({color:0x3f5d84,roughness:.12,metalness:.35,normalMap:picture(mudRelief,false),normalScale:new T.Vector2(.25,.25)}));water.material.normalMap.repeat.set(6,28);root.add(water)
 // Arches of the old fort stones, side by side, with a road on top.
 root.add(get.many('gate',[-14.5,-7.25,0,7.25,14.5].flatMap(x=>[matrix(x,-7.75,-1.2,-PI/2),matrix(x,-7.75,1.2,PI/2)])))
 {const m=masonry(kit.materials);for(let i=0;i<20;i++)m.block('stone',i%2?0x9f9a94:0xaca59c,-14.2+i*1.5,-.08,0,1.52,.2,3.6);for(const s of [-1])for(let i=0;i<24;i++){m.block('stone',i%3?0x97928c:0xaaa39b,-14.4+i*1.25,.3+rand(-.06,.05),s*1.85,1.2,.62,.4,0,rand(-.05,.05))}m.finish(root)}
 const trees=[];for(let i=0;i<70;i++){const x=(i%2?1:-1)*rand(17,48),z=rand(-52,30);if(abs(z)<5)continue;trees.push(matrix(x,lift(x,z)-1.2,z,i*2.4,rand(.8,1.5)))}root.add(get.many('spruce',trees))
 root.add(dress(get.many('grass-b',Array.from({length:90},()=>{const x=(rand()<.5?-1:1)*rand(14.5,26),z=rand(-14,16);return matrix(x,lift(x,z)-.05,z,rand(0,6),rand(.8,1.4))})),m=>m.color.setHex(0xaeb1b4)))
 const far=dress(get.many('mountain',[[-60,-96,.4,1.5],[-6,-120,2.2,1.9],[56,-100,3.9,1.6]].map(([x,z,a,s])=>matrix(x,-8,z,a,new V(s,s*1.2,s)))),m=>{m.color.setHex(0x7488b4);m.fog=false;m.emissive.setHex(0x22304e)});root.add(far)
 // Mist over the water.
 const mist=lights(shade,Array.from({length:16},(_,i)=>[rand(-13,13),-4.4+rand(0,1.6),-34+i*3.4,rand(.8,1.7)]),13,0x8fa9d6,.1);root.add(mist)
 return {root,level,mist,water}
}
