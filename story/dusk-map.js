import * as T from 'three'
import {villageAssets,masonry} from './village-assets.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {bytesOf} from './bytes.js'
import {stalls} from './stall.js'
import {horse} from './horse.js'
import {filmKit,flames,matrix,skyDome} from './film-kit.js'
import {mountain} from './mountain-pass.js'
import {pines} from './pines.js'
import {breathe} from './pace.js'
import {blueCloth} from './cloth.js'
import {floor,open,roadside,road,things,camp,hut,door,window_,spots,cliff} from './dusk-route.mjs'
import grass from '../assets/environment/duskhollow/withered_grass-diff-v01.webp'
import mud from '../assets/environment/duskhollow/muddy_tracks-diff-v01.webp'
import mudRelief from '../assets/environment/duskhollow/muddy_tracks-nor-v01.webp'
import morning from '../assets/films/sky-morning-v01.webp'
// Duskhollow at dawn: one valley floor, a cliff road, a market and a gate in an old fort wall.
const {PI,sin,cos,max,min,abs,hypot}=Math,V=T.Vector3
const ease=T.MathUtils.smoothstep
// Houses: model, x, z, the way its front looks, size.
const S=0,N=PI,E=PI/2,W=-PI/2,BARN=W
export const houses=[
 ['house-a',15,139,N,1.02],
 ['house-c',-13.2,110.4,E,1.15],['house-a',-14.6,119,E,1.05],['house-a',-7.5,102.6,E,1.06],['house-a',7.5,102.4,W,1.06],
 ['house-c',-14.4,102.4,N,1.1],['house-a',14.6,102.6,N,1],
 ['house-c',-17.8,96,E,1.2],['house-a',-18.6,88.8,E,1.1],['house-c',-17.7,82.6,E,1.15],
 ['house-a',-6.5,65.3,S,1.1],['house-a',-13.3,65.3,S,1.02],
 ['house-a',17.6,94.6,W,1.1],['house-c',16.6,88.2,W,1.2],['house-a',17.6,81.4,W,1.12],['house-a',17.5,73.8,W,1.05],
 ['house-a',8.9,58.6,W,1.06],
 ['house-a',-30.2,60,E,1.05],['house-c',-29.6,67.2,E,1.2],['house-a',-30.4,74.6,E,1.08],
 ['house-a',-22.6,52.6,S,1.05],['house-a',-15.4,52.6,S,1],['house-a',-22,84.4,N,1.1],
 ['house-a',-5.9,42.5,S,1.02],['house-c',-11.4,50.4,E,1.15],
 ['house-a',9.7,51.4,W,1.08],['house-a',8.8,43.8,W,1.05],
 ['house-a',-12.8,36.8,E,1.06],['house-c',-11.6,29.8,E,1.1],['house-a',12.8,35.4,W,1.06],['house-c',11.8,28.6,W,1.1]
]
// How far a point lies outside the walkable ground.
function beyond(x,z){
 if(open(x,z))return 0
 for(let d=.5;d<12;d+=d<3?.5:1.5)if(open(x,z,-d))return d
 return 12
}
export async function duskhollow(scene,shade){
 let seed=7411
 const rand=(a=0,b=1)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647
 const [kit,get]=await Promise.all([villageAssets(),filmKit('road','dusk','home','ride','relic')])
 await breathe()
 const root=new T.Group();root.name='Duskhollow';scene.add(root)
 const zones={hill:new T.Group(),village:new T.Group(),north:new T.Group()}
 for(const k in zones){zones[k].name='Zone '+k;root.add(zones[k])}
 const zone=z=>z>128?zones.hill:z>62?zones.village:zones.north
 // Real-time light on many old walls: diffuse shading is enough for all of them.
 const soft=new Map()
 const plain=o=>{o.traverse(m=>{if(!m.isMesh||!m.material.isMeshStandardMaterial)return;let l=soft.get(m.material);if(!l){const s=m.material;l=new T.MeshLambertMaterial({name:s.name,map:s.map,normalMap:s.normalMap,color:s.color,alphaTest:s.alphaTest,side:s.side,vertexColors:s.vertexColors});if(s.normalMap)l.normalScale.copy(s.normalScale);soft.set(s,l)}m.material=l});return o}
 const many=(name,list,to)=>{if(!list.length)return;const o=plain(get.many(name,list));o.name=name;to.add(o);return o}
 const put=(name,x,z,yaw=0,s=1,up=0,to=zone(z))=>{const o=plain(get(name));o.position.set(x,floor(x,z)+up,z);o.rotation.y=yaw;o.scale.setScalar(s);to.add(o);return o}
 // ---- Ground. One surface: withered grass, a rutted track and the cobbles of the village.
 const land=(x,z)=>{
  const off=beyond(x,z)
  let y=floor(x,z)
  const town=ease(z,127,112)
  // Banks beside the road, a drop east and south of the cliff, level ground under the houses.
  y+=ease(off,.4,7)*(1-town)*(1.15+.55*sin(x*.37+z*.19)+.4*sin(z*.13-x*.22))
  y+=ease(abs(x+6),44,70)*13*ease(z,215,150)
  if(z>150)y-=ease(x,17,30)*(8+cliff*.4)*ease(z,150,180)
  // Flat under the barn, and out of the way behind the gate.
  y*=max(ease(abs(x-10.6),5.5,8),ease(abs(z-115.6),5.5,8))
  if(z<24.5&&abs(x)>2.6)y=min(y,-.9)
  if(z>207)y-=ease(z,208,222)*9
  return y
 }
 const loader=new T.TextureLoader(),pic=async(u,c)=>{const t=await loader.loadAsync(u);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(c)t.colorSpace=T.SRGBColorSpace;return t}
 const [grassMap,mudMap,mudNormal]=await Promise.all([pic(grass,1),pic(mud,1),pic(mudRelief)])
 const ground=new T.MeshStandardMaterial({map:kit.materials.road.map,normalMap:kit.materials.road.normalMap,roughness:.8,normalScale:new T.Vector2(.9,.9)})
 ground.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{grassMap:{value:grassMap},mudMap:{value:mudMap},mudNormal:{value:mudNormal}})
  s.vertexShader='attribute vec3 kind;varying vec3 vKind;varying vec3 vGround;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvKind=kind;vGround=position;')
  s.fragmentShader='uniform sampler2D grassMap,mudMap,mudNormal;varying vec3 vKind;varying vec3 vGround;float wet;float cobble;float track;\n'+s.fragmentShader
  .replace('#include <map_fragment>',`
   vec2 g=vGround.xz;
   vec3 stone=texture2D(map,g*.235).rgb,field=texture2D(grassMap,g*.31).rgb,wide=texture2D(grassMap,g*.043+.3).rgb,earth=texture2D(mudMap,g*.42).rgb;
   float rough=dot(field,vec3(.5))+.6*dot(stone,vec3(.33));
   cobble=smoothstep(.25,.75,vKind.x+(rough-.75)*.55);
   track=smoothstep(.25,.8,vKind.y+(rough-.75)*.7)*(1.-cobble);
   // Two old wheel ruts, pressed into the road down from the cliff.
   float rut=smoothstep(.27,.06,abs(abs(vKind.z)-.78))*track;
   vec3 meadow=mix(vec3(.50,.52,.26),vec3(.80,.62,.33),smoothstep(.35,.62,wide.r))*field*1.02;
   vec3 dirt=earth*vec3(3.6,3.9,4.3)*mix(vec3(.62),vec3(1.05),dot(field,vec3(.4)));
   dirt=mix(dirt,earth*vec3(1.5,1.6,1.9),rut*.75);
   vec3 street=mix(stone,vec3(dot(stone,vec3(.3,.6,.1))),.25)*vec3(.98,.95,.98);
   diffuseColor.rgb=mix(mix(meadow,dirt,track),street,cobble);
   wet=max(rut*.7,cobble*.32);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.96,.42,wet);')
  .replace('#include <normal_fragment_maps>',`
   vec3 bump=mix(texture2D(mudNormal,g*.42).xyz*2.-1.,texture2D(normalMap,g*.235).xyz*2.-1.,cobble);
   normal=normalize(normal+(viewMatrix*vec4(bump.x,0.,-bump.y,0.)).xyz*mix(.45,.85,cobble)*max(track,cobble));`)
 }
 const streets=[[-4,4,14,30],[-15,14,70,99],[-3.3,3.3,95,109],[-2.7,5.4,46,72],[-9,6.4,47,61],[-2.5,5.2,38,49],[-9.6,9.6,20,41],[-18.4,-6,56,60.6]]
 const paved=(x,z)=>{let k=0;for(const [a,b,c,d] of streets)k=max(k,1-ease(max(a-x,x-b,c-z,z-d),-.9,.9));return k}
 const lateral=(x,z)=>{let best=99,side=0;for(let i=1;i<road.length;i++){const [ax,az]=road[i-1],[bx,bz]=road[i],vx=bx-ax,vz=bz-az,l=hypot(vx,vz),t=min(1,max(0,((x-ax)*vx+(z-az)*vz)/(l*l))),dx=x-ax-t*vx,dz=z-az-t*vz,d=hypot(dx,dz);if(d<best){best=d;side=(dx*vz-dz*vx)<0?-d:d}}return side}
 const step=1.1
 for(let z0=16;z0<224;z0+=41.8){
  const nx=Math.ceil(116/step),nz=38,pos=[],kind=[],index=[]
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const x=-64+i*step,z=z0+j*step,off=beyond(x,z),k=paved(x,z)
   pos.push(x,land(x,z)-.012,z)
   const l=lateral(x,z),yard=z>103&&z<127||z>127&&z<149||hypot(x-camp.x,z-camp.z)<camp.r||z>190||x<-15&&z<82&&z>54
   kind.push(k,(1-ease(off,-.2,1.4))*(z>54?1:0)*(yard?.72:1)*(1-.3*ease(abs(l),1.4,3)),z>146?l:9)
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;index.push(a,b,a+1,a+1,b,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('kind',new T.Float32BufferAttribute(kind,3));g.setIndex(index)
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.computeVertexNormals()
  const m=new T.Mesh(g,ground);m.receiveShadow=true;m.name='Valley '+z0;zone(z0+20).add(m)
  await breathe()
 }
 // ---- Houses and the gate.
 {const by={}
  for(const [n,x,z,yaw,s] of houses)(by[n+(z>128?'h':z>62?'v':'n')]??=[n,z,[]])[2].push(matrix(x,floor(x,z)-.04,z,yaw,s))
  for(const k in by)many(by[k][0],by[k][2],zone(by[k][1]))}
 many('wall',[[-7.4,22.7],[7.4,22.7],[-14.8,22.7],[14.8,22.7]].map(([x,z])=>matrix(x,-.05,z,PI/2,1)),zones.north)
 put('gate',0,22.7,PI/2,1,-.05,zones.north)
 many('round',[matrix(-20.5,-.4,21.6,0,.74),matrix(20.5,-.4,21.6,1.1,.74)],zones.north)
 put('tower',10.3,66.4,.5,1.06,0,zones.village)
 await breathe()
 // ---- Trees, rocks and dry grass follow the edge of the walkable ground.
 const trees=[],rocks=[[],[],[]],tufts=[[],[],[]],tuftsB=[[],[],[]],fences={h:[],v:[]}
 const housed=(x,z,r)=>houses.some(([,a,b])=>hypot(x-a,z-b)<4.4+r)
 for(let i=0;i<520;i++){
  const x=rand(-58,46),z=rand(24,220),off=beyond(x,z)
  if(z>150&&x>13||z<100&&abs(x+3)<28)continue
  if(off>5.4&&hypot(x-10.6,z-115.6)>8&&!housed(x,z,2.4)&&trees.length<104)trees.push([x,z,rand(.62,1.12)])
 }
 pines(zones.hill,(x,z)=>land(x,z),[],shade,trees.filter(t=>t[1]>126))
 pines(zones.village,(x,z)=>land(x,z),[],shade,trees.filter(t=>t[1]<=126))
 for(let i=0;i<2600;i++){
  const x=rand(-34,32),z=rand(26,212),off=beyond(x,z)
  if(!off||off>5||housed(x,z,0)||z<100&&paved(x,z)>.1)continue
  const list=i%5?tufts:tuftsB,k=z>128?0:z>62?1:2
  if(list[k].length<(list===tuftsB?k===0?44:16:k===0?170:40))list[k].push(matrix(x,land(x,z)-.04,z,rand(0,6),rand(.55,1.15)))
 }
 ;['hill','village','north'].forEach((k,i)=>{many('grass-a',tuftsB[i],zones[k]);many('grass-b',tufts[i],zones[k])})
 for(const [x,z,yaw,s,sink] of [[17.6,201,-1.2,1.5,1.2],[17.8,195,-1.7,1.3,.9],[12.6,207.4,3.1,1.35,.7],[6.6,207,2.8,1.2,.8],[1.4,205.4,2.3,1.4,.6],[.8,199.6,1.5,1.2,.7],[14.4,189.6,-2.2,1.1,.8],[4.6,190.4,1.2,.9,.7],[13.4,184,-1.4,1.3,1],[-1.8,184.4,.9,1.1,.8],[-15.6,164,1.4,1.2,.7],[-14,172.6,2,1,.8],[-1,170,-1.2,.9,.8],[-7.2,158.4,1.6,1.1,.9],[3.6,155.6,-1.4,1,.9],[1,146.4,1.5,1,.8],[9.2,150.2,-2.4,1.1,.9]])
  rocks[rocks.count=((rocks.count??-1)+1)%3].push(new T.Matrix4().compose(new V(x,land(x,z)-sink*.35,z),new T.Quaternion().setFromEuler(new T.Euler(0,yaw,0)),new V(s*1.15,s*rand(1,1.3),s*1.15)))
 ;['rock','rock-long','rock-low'].forEach((n,i)=>many(n,rocks[i],zones.hill))
 const fence=(list,to)=>{for(let i=1;i<list.length;i++){const [ax,az]=list[i-1],[bx,bz]=list[i],l=hypot(bx-ax,bz-az),n=max(1,Math.round(l/2.5));for(let j=0;j<n;j++){const u=(j+.5)/n,x=ax+(bx-ax)*u,z=az+(bz-az)*u;to.push(matrix(x,land(x,z)-.06,z,Math.atan2(bx-ax,bz-az),new V(1,rand(.92,1.08),l/n/2.55)))}}}
 fence([[12.1,147.2],[8.9,147]],fences.h);fence([[1.6,143.6],[1.7,130.6]],fences.h);fence([[12,130.4],[8.4,130.2]],fences.h);fence([[12.1,147],[12.1,143]],fences.h)
 fence([[8.4,130],[8.4,125.8],[6.4,125.6]],fences.v);fence([[1.4,129.4],[-3.4,125.7],[-10.4,125.7],[-10.6,123.4]],fences.v);fence([[-10.4,107],[-10.4,106.4],[-4.2,106.4]],fences.v);fence([[6.2,107],[4.2,106.6]],fences.v)
 fence([[-27.6,80.8],[-25.6,81]],fences.v);fence([[-18.6,81],[-16,80.6]],fences.v)
 many('fence',fences.h,zones.hill);many('fence',fences.v,zones.village)
 await breathe()
 // ---- Joinery of its own: planks for the barn door, awnings, signs, the yard door.
 const {block,finish}=masonry(kit.materials),group=(to,name)=>{const g=new T.Group();g.name=name;finish(g);to.add(g);return g}
 const stand=(name,list,h,to)=>{for(const [x,z,yaw=0,s=1] of list)kit.place(to,name,x,floor(x,z),z,h*s,yaw)}
 const {stall:build,goods}=stalls(kit,n=>plain(get(n))),stall=(x,z,yaw,color,w,d)=>{const g=build(x,z,floor(x,z),yaw,w,d,color);zone(z).add(g);return g}
 const A=stall(things.stallA[0],things.stallA[1],W,0),B=stall(things.stallB[0],things.stallB[1],E,1),C=stall(things.stallC[0],things.stallC[1],E,2)
 goods(A,[['bowl',-1.1,.93,.5],['mug',1.2,.93,.4]]);goods(B,[['loaf',-1,.93,.5,.4,1.6],['loaf',-.6,.93,.7,1.4,1.6],['loaf',-.1,.93,.45,2.2,1.6],['cheese',.6,.93,.6,.5,1.5],['jug',1.1,.93,.5]]);goods(C,[['jug',-.9,.93,.6,.3,1.2],['bowl',-.2,.93,.5,0,1.2],['plate',.5,.93,.6,0,1.3],['jug',1.1,.93,.5,2]])
 stand('barrel',[[5.4,75.2],[6.2,76.1,1.2],[-12.6,73.2,.4],[-8.2,52.2,.3],[3.6,124.4,1]],.95,zones.village)
 stand('barrel',[[-8.4,38.8],[8.4,26.6,2]],.95,zones.north)
 stand('crate',[[-25.2,77.6,.3],[-24.6,78.6,1.1],[12.8,72.6,.4],[-9.2,122.4,.5]],.72,zones.village);stand('crate',[[-7.4,53,.8],[-7.6,37.8,.2],[8.8,27.6,.5],[7.7,27.8,1.2]],.72,zones.north)
 stand('bucket',[[2.7,85.6],[5.4,60.2],[9.7,135.4]],.38,zones.village)
 put('well',things.well[0],things.well[1],.5,1.05)
 // The barn lies open to the yard. The villager's shadow comes late on its boards.
 put('barn',10.6,115.6,BARN,1.02)
 // An awning at the west side, where somebody recovers.
 {const {x,z}=spots.canopy;stall(x-.6,z,E,1,3.4,2.4)}
 // ---- South cliff: the wagon that carried Lyra, one wheel gone, and what the guards left behind.
 {const [x,z]=things.wagon,g=new T.Group();g.name='Wagon';g.position.set(x,floor(x,z),z);g.rotation.y=2.5;zones.hill.add(g)
  // An open cart that carries two cages. The left wheel is off its axle.
  const bed=new T.Group();bed.rotation.set(.27,0,-.04);bed.position.set(0,.34,-.1);g.add(bed);bed.add(plain(get('cart')));bed.children[0].scale.setScalar(1.08)
  for(const [x0,yaw] of [[.62,.4],[-.36,1.9]]){const c=plain(get('cage'));c.position.set(x0,.36,0);c.rotation.y=yaw;c.scale.set(.86,.7,.86);bed.add(c)}
  const fixed=plain(get('wheel'));fixed.scale.setScalar(1.08);fixed.position.set(.42,0,-1.27);g.add(fixed)
  const lost=plain(get('wheel'));lost.scale.setScalar(1.08);lost.position.set(.9,.18,2.2);lost.rotation.set(-PI/2+.12,0,.4);g.add(lost)
 }
 // Lyra's blue cloth, caught in a wheel.
 const ribbon=new T.Mesh(new T.PlaneGeometry(.42,.8,4,8),new T.MeshLambertMaterial({map:blueCloth(),alphaTest:.5,side:T.DoubleSide}));ribbon.name='Blue cloth';ribbon.position.set(things.wagon[0]-1.1,floor(...things.wagon)+.78,things.wagon[1]-1.3);ribbon.rotation.set(.15,2.3,.2);zones.hill.add(ribbon)
 {const [x,z]=things.pit;put('pit',x,z,0,1,-.02);const [a,b]=things.cage;put('cage',a,b,.4,1);put('cage',a+.4,b-2.6,1.2,1).rotation.z=.06;const o=put('cage',-13.4,163,.2,1,.45);o.rotation.set(PI/2-.1,.7,0)}
 put('stump',things.stump[0],things.stump[1],0,.95,-.08)
 {const logs=[],m=kit.materials.wood,[x,z]=things.logs;for(let r=0;r<4;r++)for(let i=0;i<6-r;i++)logs.push(new T.Matrix4().compose(new V(x-1.05+(i+r/2)*.4,floor(x,z)+.2+r*.34,z+rand(-.06,.06)),new T.Quaternion().setFromEuler(new T.Euler(PI/2,rand(0,6),0)),new V(.2,1.75,.2)))
  const o=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,9),new T.MeshLambertMaterial({map:m.map,color:0xb89a7c}),logs.length);logs.forEach((q,i)=>o.setMatrixAt(i,q));o.castShadow=o.receiveShadow=true;zones.hill.add(o)
  // The light on the wood pile shows the way down.
  kit.place(zones.hill,'lantern',x+.2,floor(x,z)+1.36,z,.46,0)}
 // Bakery yard: the cart the guard walks around, sacks and the outdoor oven.
 {const [x,z]=things.cart,g=new T.Group();g.position.set(x,.55,z);g.rotation.y=.5;zones.village.add(g);g.add(plain(get('cart-bed')));for(const [n,s] of [['cart-wheel-a',-1],['cart-wheel-b',1]]){const w=plain(get(n));w.position.set(s*.93,0,0);g.add(w)}}
 {const [x,z]=things.oven,g=new T.Group();g.position.set(x,0,z);g.rotation.y=E;zones.north.add(g)
  for(let r=0;r<6;r++)for(let i=0;i<12;i++){const a=(i+r%2*.5)/12*PI*2,R=1.02*cos(r*.24);if(r<3&&abs(Math.atan2(sin(a),cos(a)))<.42)continue;block('stone',[0xb79a80,0xa5897a,0xc2a78d][(i+r)%3],R*sin(a),.15+r*.27,R*cos(a),.52*max(.4,R),.27,.34,0,a,0)}
  finish(g);const cap=new T.Mesh(new T.SphereGeometry(.62,14,8,0,PI*2,0,PI/2),new T.MeshLambertMaterial({map:kit.materials.stone.map,color:0xa58c7c}));cap.position.y=1.5;g.add(cap)}
 // The yard door, on its hinge. It falls shut behind him.
 const leaf=new T.Group();leaf.position.set(door.x,0,door.z-2.1);zones.north.add(leaf)
 for(const i of [0,1]){const o=kit.place(leaf,'door',0,0,1.05+i*2.1,2.9,PI/2),q=new T.Box3().setFromObject(o).getSize(new V());o.scale.x*=2.06/q.z}
 for(const s of [-1,1])block('stone',0xa49a92,door.x,1.7,door.z+s*2.55,.7,3.4,.7);block('wood',0x5e4839,door.x,3.3,door.z,.3,.3,5.4);group(zones.north,'Yard door frame')
 // ---- The bakery window: shutters, candlelight, bread.
 const shutters=[-1,1].map(s=>{const g=new T.Group();g.position.set(window_.x+s*.72,0,window_.z+.1);for(let i=0;i<3;i++)block('wood',i%2?0x5f7480:0x6c8490,-s*(.12+i*.235),1.75,0,.225,1.3,.05);finish(g);zones.north.add(g);return g})
 {const x=window_.x,z=window_.z
  block('stone',0xb0a69c,x,.55,z-.1,2.4,1.1,.36);block('wood',0x5e4839,x,1.12,z+.12,1.9,.1,.5);block('wood',0x5e4839,x,2.44,z,1.8,.14,.3);for(const s of [-1,1])block('wood',0x5e4839,x+s*.8,1.76,z,.14,1.4,.3)
  block('stone',0xb0a69c,x-1.55,1.4,z-.1,1.5,2.8,.34);block('stone',0xb0a69c,x+1.55,1.4,z-.1,1.5,2.8,.34);block('wood',0x5e4839,x,2.85,z,4.7,.18,.42);for(const s of [-1,1])block('stone',0xa39a92,x+s*2.2,1.4,z-.85,.3,2.8,1.4);block('roof',0xc77a58,x,3.02,z-.5,5,.1,1.9,.26);group(zones.north,'Bakery front')
  const inside=new T.Mesh(new T.PlaneGeometry(4,2.8),new T.MeshBasicMaterial({color:0x3a2012}));inside.position.set(x,1.5,z-1.05);zones.north.add(inside)
  const shelf=new T.Group();shelf.position.set(x,1.17,z+.14);zones.north.add(shelf);goods(shelf,[['loaf',-.6,0,0,.3,1.2],['loaf',-.3,0,.05,1.5,1.2],['candle',.62,0,-.02,0,.8]])}
 const sign=(text,x,y,z,yaw,w=1.9)=>{const c=document.createElement('canvas');c.width=384;c.height=96;const q=c.getContext('2d');q.fillStyle='#3a2416';q.fillRect(0,0,384,96);q.strokeStyle=q.fillStyle='#e8bf78';q.lineWidth=3;q.strokeRect(6,6,372,84);q.font='bold 46px Georgia';q.textAlign='center';q.fillText(text,192,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.BoxGeometry(w,w/4,.07),new T.MeshLambertMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=yaw;zone(z).add(m)}
 sign('BAKERY',window_.x,3.12,window_.z+.24,0);sign('BAKERY YARD',-15.2,3.1,79.8,E,2.4);sign('NORTH GATE',1.4,3.4,70.4,0,2.2)
 // Banners of the sun order at the north gate.
 {const c=document.createElement('canvas');c.width=128;c.height=320;const q=c.getContext('2d');q.fillStyle='#6d1a1e';q.fillRect(0,0,128,320);q.fillStyle='#541217';for(let i=0;i<128;i+=9)q.fillRect(i,0,3,320);q.fillStyle=q.strokeStyle='#d9a441';q.lineWidth=5;q.beginPath();q.arc(64,120,22,0,7);q.fill();for(let i=0;i<12;i++){const a=i*PI/6;q.beginPath();q.moveTo(64+29*cos(a),120+29*sin(a));q.lineTo(64+(i%2?42:52)*cos(a),120+(i%2?42:52)*sin(a));q.stroke()}q.strokeRect(7,-5,114,316)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const g=new T.PlaneGeometry(1.25,3.1,6,8),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.07*sin(p.getX(i)*4)*(1.5-p.getY(i))*.4);g.computeVertexNormals();const o=new T.InstancedMesh(g,new T.MeshLambertMaterial({map:t,side:T.DoubleSide}),4);[-2.75,2.75,-7.4,7.4].forEach((x,i)=>o.setMatrixAt(i,matrix(x,4.55,24.22,0,1,-.07)));o.castShadow=o.receiveShadow=true;zones.north.add(o)}
 // The portcullis hangs half way up. It was never closed again.
 {const iron=new T.MeshLambertMaterial({color:0x3f3b3c}),o=new T.InstancedMesh(new T.BoxGeometry(),iron,14);for(let i=0;i<9;i++)o.setMatrixAt(i,matrix(-1.44+i*.36,4.35,22.6,0,new V(.07,3.1,.07)));for(let i=0;i<5;i++)o.setMatrixAt(9+i,matrix(0,3.1+i*.62,22.6,0,new V(3.2,.07,.09)));o.castShadow=true;zones.north.add(o)}
 // ---- Lights that burn: lanterns, two fires at the gate, the oven and a cold camp.
 const lamps=[[things.logs[0]+.2,2.1,things.logs[1]],[window_.x+.62,1.9,window_.z],[-24.6,.95,things.oven[1]],[-4.4,1.25,26.2],[4.4,1.25,26.2]]
 const fire=flames(7);[[-4.4,.95,26.2,.9,1.2],[4.4,.95,26.2,.9,1.2],[-4.25,.85,26.3,.6,.8],[4.55,.85,26.1,.6,.8],[-24.75,.3,things.oven[1],.55,.6],[-24.75,.32,things.oven[1]+.2,.4,.45],[window_.x+.62,1.5,window_.z+.14,.09,.16]].forEach((a,i)=>fire.at(i,...a));zones.north.add(fire.mesh)
 for(const x of [-4.4,4.4]){for(let i=0;i<8;i++){const a=i*PI/4;block('wood',0x2f2a2a,x+.32*sin(a),.62,26.2+.32*cos(a),.05,.75,.05,-.22*cos(a),0,.22*sin(a))}block('wood',0x2f2a2a,x,.5,26.2,.5,.08,.5);for(const a of [-1,1]){block('wood',0x2f2a2a,x+a*.2,.2,26.2,.06,.55,.06,0,0,a*.4);block('wood',0x2f2a2a,x,.2,26.2+a*.2,.06,.55,.06,-a*.4,0,0)}}
 group(zones.north,'Braziers')
 const glow=lamps.map(([x,y,z],i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:shade,color:0xff9a48,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(x,z>128?floor(x,z)+1.6:y,z);s.scale.setScalar(i===1?1.3:2.1);zone(z).add(s);return s})
 // ---- Loose tiles over the market. They slide when the bell stops.
 const tiles=new T.InstancedMesh(new T.BoxGeometry(.32,.035,.4),new T.MeshLambertMaterial({map:kit.materials.roof.map,color:0xc77a58}),16),tile=new T.Object3D();tiles.frustumCulled=false;tiles.castShadow=true;zones.village.add(tiles)
 // The soldier's shadow crosses the stones before he comes down.
 const crossing=new T.Mesh(new T.PlaneGeometry(1.5,2.6).rotateX(-PI/2),new T.MeshBasicMaterial({map:shade,color:0x0a0812,transparent:true,opacity:0,depthWrite:false}));zones.village.add(crossing)
 const sky=skyDome(morning,190);scene.add(sky)
 const pass=mountain(scene,kit,shade)
 let passage
 await breathe()
 const hang=ribbon.geometry.attributes.position,rest=hang.array.slice()
 function draw(s,time,dt,camera){
  const {p}=s
  sky.position.set(camera.position.x,-14,camera.position.z)
  sky.visible=p.z>8
  zones.hill.visible=p.z>104;zones.village.visible=p.z>44&&p.z<215;zones.north.visible=p.z<112&&p.z>-7
  pass.pass.visible=p.z<46;pass.woods.visible=p.z<17;passage??=scene.getObjectByName('passage');if(passage)passage.visible=p.z<30
  // From the cliff the whole village is in view.
  if(p.z>146)zones.north.visible=true
  for(let i=0;i<glow.length;i++)glow[i].material.opacity=(i===1?.55*(s.witness.open||0):.42)+.07*sin(time*9+i*2.1)+.05*sin(time*23+i)
  fire.tick(time,1)
  for(const [i,g] of shutters.entries())g.rotation.y=(i?1:-1)*2.3*ease(s.witness.open||0,0,1)
  s.latch=(s.latch||0)+((s.shut?1:0)-(s.latch||0))*(1-Math.exp(-dt*9));leaf.rotation.y=(1-s.latch)*-1.5
  if(zones.hill.visible){for(let i=0;i<hang.count;i++){const y=rest[i*3+1],k=.4-y;hang.setZ(i,rest[i*3+2]+.09*k*sin(time*2.6+y*5));hang.setX(i,rest[i*3]+.03*k*sin(time*1.7+y*3))}hang.needsUpdate=true}
  const m=s.market.tiles
  tiles.visible=m>0&&m<14&&zones.village.visible
  if(tiles.visible)for(let i=0;i<tiles.count;i++){
   const t=max(0,m-i*.09),x0=13.2-t*2.3,fall=max(0,t-.5),y=max(.02+i%3*.02,4.9-min(t,.5)*1.4-4.9*fall*fall),down=min(fall,.92)
   tile.position.set(t>.5?12.05-down*(1.1+i%4*.3):x0,y,86+i%8*.62+(i%3)*.12);tile.rotation.set(y>.1?t*5+i:0,i,y>.1?t*4:.05*i);tile.updateMatrix();tiles.setMatrixAt(i,tile.matrix)
  }
  if(m)tiles.instanceMatrix.needsUpdate=true
  const d=s.drop||0;crossing.visible=d>0&&d<1.7
  if(crossing.visible){crossing.position.set(p.x+5-d*4.4,.05,p.z-3.6);crossing.rotation.y=1.2;crossing.material.opacity=.7*ease(d,0,.3)*(1-ease(d,1.3,1.7))}
 }
 // The horse that brought him. It stays and grazes.
 const ride=horse(await new GLTFLoader().parseAsync(bytesOf(duskData.horse).buffer,''),null,get);zones.hill.add(ride.root)
 const waits=(t=0)=>{const [x,z]=things.horse;ride.root.position.set(x,floor(x,z),z);ride.root.rotation.y=2.75;ride.stand(t,ease(sin(t*.21),-.35,.1))};waits()
 return {kit,get,root,zones,draw(s,time,dt,camera){if(s.p.z>150&&!ride.busy)waits(time);draw(s,time,dt,camera)},land,houses,ribbon,horse:ride,
  // Out of sight while the film is somewhere else.
  away(on){root.visible=sky.visible=!on;if(on){ride.root.visible=false;scene.add(ride.root)}else if(ride.root.parent===scene)zones.hill.add(ride.root);if(on){pass.pass.visible=pass.woods.visible=false;passage??=scene.getObjectByName('passage');if(passage)passage.visible=false}}}
}
