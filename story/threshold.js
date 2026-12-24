import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ends,starts,length,wall} from './threshold-route.mjs'
import {room,rooms,near as inner,back} from './passage-rooms.js'
import blocks from '../assets/environment/village/medieval_blocks_05-Diffuse.webp'
import cobbles from '../assets/environment/village/grassy_cobblestone-Diffuse.webp'
import forest from '../assets/environment/passages/forest.webp'
import ruins from '../assets/environment/passages/ruins.webp'
import prison from '../assets/environment/passages/prison.webp'
import mirror from '../assets/environment/passages/mirror.webp'
import sanctuary from '../assets/environment/passages/sanctuary.webp'
import escape from '../assets/environment/passages/escape.webp'
const {PI,sin,cos,abs,min,max,hypot}=Math

const views=[forest,ruins,prison,mirror,sanctuary,escape]
const spring=2.35,rise=2.2          // the arch starts at this height and climbs this much
export const top=spring+rise
// Stone of both doorways and of the rooms in passage-rooms.js. Light is baked, so a room looks
// the same in either place.
const glows=[[0x9fd4cb,0xb9d4b0],[0xa6dcec,0xb7c4d8],[0xffb98a,0x9dbcf0],[0x9cc4f4,0xa9c8f4],[0xa3c2f0,0xe8b8a4],[0xf0b89c,0xf6c094]]
// The wall around each opening: half width, height, depth below the floor and colour.
const fronts={
 end:[{w:15,up:11,tint:0x9aa9a4},{w:9,up:13,tint:0x8d99a0},{w:5,up:8.3,down:1.5,tint:0x8b8494},{w:4.4,up:7.9},{w:4.6,up:8},{w:4,up:8,tint:0x79758a}],
 start:[{w:10,up:9,tint:0x8f867e},{w:11,up:11,tint:0x9a97a0},{w:6.7,up:8},{w:7.6,up:11.6},{w:3.2,up:10.8,tint:0x79758a},{w:6.6,up:10,down:3,tint:0x8b7f8c}]
}
const hash=(a,b)=>{const n=sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}
// Points of the arch from the left foot over the crown to the right foot.
function profile(grow=0,n=20){
 const w=wall+grow,out=[[-w,0],[-w,spring*.33],[-w,spring*.67]]
 for(let i=0;i<=n;i++){const a=PI*(1-i/n);out.push([w*cos(a),spring+(rise+grow)*sin(a)])}
 out.push([w,spring*.67],[w,spring*.33],[w,0])
 return out
}
const doorway=grow=>{
 const s=new T.Path();profile(grow).forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s
}
function paint(g,bake){
 const flat=g.index?g.toNonIndexed():g
 for(const k of Object.keys(flat.attributes))if(!['position','uv'].includes(k))flat.deleteAttribute(k)
 flat.computeVertexNormals()
 const p=flat.attributes.position,n=flat.attributes.normal,c=[]
 for(let i=0;i<p.count;i++)c.push(...bake(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)))
 flat.setAttribute('color',new T.Float32BufferAttribute(c,3))
 return flat
}
// side 'end' shows the next place through the far opening. side 'start' opens onto it.
export async function threshold(scene,i,side,shade){
 const q=(side==='end'?ends:starts)[i],look=rooms[i],loader=new T.TextureLoader()
 const [stone,road,view]=await Promise.all([blocks,cobbles,...side==='end'?[views[i]]:[]].map(s=>loader.loadAsync(s)))
 for(const t of [stone,road,view])if(t){t.colorSpace=T.SRGBColorSpace;t.anisotropy=4}
 for(const t of [stone,road])t.wrapS=t.wrapT=T.RepeatWrapping
 const g=new T.Group();g.name='passage';g.position.set(q.x,q.y,q.z);g.rotation.y=-q.yaw;scene.add(g)
 const near=new T.Color(glows[i][0]),far=new T.Color(glows[i][1]),base=new T.Color(look.stone)
 const lights=look.lights.map(([x,y,z,c,k])=>({x,y,z,k,c:new T.Color(c)}))
 function bake(x,y,z,nx,ny,nz){
  const up=.55+.45*ny,lit=look.ambient.map(v=>v*up)
  const facing=(dx,dy,dz)=>{const d=hypot(dx,dy,dz)||1;return .25+.75*max(0,(nx*dx+ny*dy+nz*dz)/d)}
  const glow=(c,k)=>{lit[0]+=c.r*k;lit[1]+=c.g*k;lit[2]+=c.b*k}
  glow(far,.8*facing(-x,1.8-y,-1.4-z)/(1+(hypot(max(0,z),x*.6)/2.4)**2))
  glow(near,.45*facing(-x,1.8-y,length+1.4-z)/(1+(hypot(max(0,length-z),x*.6)/2.4)**2))
  for(const o of lights){const d=hypot(o.x-x,o.y-y,o.z-z);glow(o.c,o.k*.8*facing(o.x-x,o.y-y,o.z-z)/(1+d*d*.55))}
  // Stone darkens where it meets the floor.
  const k=y<0?.62:.62+.38*min(1,y/.7+(abs(ny)>.7&&y<.2?1:0))
  return [lit[0]*base.r*k*1.9,lit[1]*base.g*k*1.9,lit[2]*base.b*k*1.9]
 }
 const plain=(map)=>{
  const m=new T.MeshBasicMaterial({map,vertexColors:true,toneMapped:false,side:T.DoubleSide})
  m.onBeforeCompile=clearAir;return m
 }
 const walls=[],floors=[],bits=[]
 const solid=(geo,x,y,z,tint=1)=>{
  geo.translate(x,y,z)
  const p=geo.attributes.position,t=geo.attributes.uv
  for(let k=0;k<p.count;k++)t.setXY(k,(p.getX(k)+p.getZ(k))/2.4,p.getY(k)/2.4)
  walls.push(paint(geo,(...a)=>bake(...a).map(v=>v*tint)))
 }
 // Two short archways hold the room between them.
 const ring=profile(0,22),run=[0],pos=[],uv=[]
 for(let j=1;j<ring.length;j++)run[j]=run[j-1]+hypot(ring[j][0]-ring[j-1][0],ring[j][1]-ring[j-1][1])
 for(const z of [0,length-inner])for(let k=0;k<3;k++)for(let j=0;j<ring.length-1;j++)
  for(const [a,b] of [[j,k],[j+1,k],[j,k+1],[j+1,k],[j+1,k+1],[j,k+1]]){pos.push(...ring[a],z+inner*b/3);uv.push((z+inner*b/3)/3.1,run[a]/3.1)}
 const tube=new T.BufferGeometry()
 tube.setAttribute('position',new T.Float32BufferAttribute(pos,3));tube.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 walls.push(paint(tube,bake))
 const paved=(geo,tint=[1,1,1])=>{
  const p=geo.attributes.position,t=geo.attributes.uv
  for(let k=0;k<p.count;k++)t.setXY(k,p.getX(k)/4.1,p.getZ(k)/4.1)
  floors.push(paint(geo,(...a)=>bake(...a).map((v,k)=>v*2.1*tint[k])))
 }
 for(const z of [inner/2,length-inner/2])paved(new T.PlaneGeometry(2*wall,inner,14,3).rotateX(-PI/2).translate(0,.022,z))
 room(i,{group:g,profile,doorway,road:paved,stone:(geo,tint)=>solid(geo,0,0,0,tint),
  // Plain colours for wood, leaves, gold and fire. `bright` ones shine by themselves.
  flat(geo,color,bright=false){
   const of=typeof color==='function'?color:()=>color
   bits.push(paint(geo,(...a)=>{
    const c=of(...a);if(bright)return c
    const l=bake(...a);return c.map((v,k)=>v*min(1.15,l[k]/([base.r,base.g,base.b][k])*.6+.05))
   }))
  }},shade)
 // A stone lip and a doorstep at both ends cover the joint between the passage and the map.
 for(const z of [0,length]){
  const lip=new T.Shape(profile(.34).map(([x,y])=>new T.Vector2(x,y)))
  lip.holes.push(doorway(-.03))
  solid(new T.ExtrudeGeometry(lip,{depth:.2,bevelEnabled:false,curveSegments:1}),0,.001,z-.1,1.25)
  const step=new T.BoxGeometry(2*wall-.06,.06,.56,8,1,1).translate(0,.016,z),p=step.attributes.position
  for(let k=0;k<p.count;k++)step.attributes.uv.setXY(k,p.getX(k)/2.6,(p.getZ(k)+p.getY(k))/2.6+.31)
  walls.push(paint(step,(...a)=>bake(...a).map(v=>v*1.3)))
 }
 const tubeMesh=new T.Mesh(mergeGeometries(walls),plain(stone)),floorMesh=new T.Mesh(mergeGeometries(floors),plain(road))
 g.add(tubeMesh,floorMesh)
 const small=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide});small.onBeforeCompile=clearAir
 g.add(new T.Mesh(mergeGeometries(bits),small))
 if(side==='end'){
  // The first view of the next place, taken from where the camera stands at the hand-over.
  const shape=new T.Shape(profile(.02).map(([x,y])=>new T.Vector2(x,y))),geo=new T.ShapeGeometry(shape,1)
  const p=geo.attributes.position,t=geo.attributes.uv
  for(let k=0;k<p.count;k++)t.setXY(k,(p.getX(k)+wall)/(2*wall),p.getY(k)/top)
  const m=new T.MeshBasicMaterial({map:view,toneMapped:false});m.onBeforeCompile=clearAir
  const picture=new T.Mesh(geo,m);picture.position.z=.01;picture.name='view';g.add(picture)
 }else{
  // The way back is closed by a rock fall, always behind the camera at the hand-over.
  const seal=new T.ShapeGeometry(new T.Shape(profile(1.2).map(([x,y])=>new T.Vector2(x,y))),1).rotateY(PI).translate(0,-.05,length+.5)
  const heap=[seal]
  for(let k=0;k<46;k++){
   const y=top*hash(k,1),w=wall*(y>spring?1-.72*(y-spring)/rise:1),r=.62+.5*hash(k,2)
   heap.push(new T.DodecahedronGeometry(r,0).rotateY(k*2).translate((hash(k,5)*2-1)*w,y,length+.25+.5*hash(k,7)))
  }
  const o=new T.Mesh(mergeGeometries(heap.map(h=>{
   const p=h.attributes.position,t=h.attributes.uv
   for(let k=0;k<p.count;k++)t.setXY(k,(p.getX(k)+p.getZ(k))/2.4,p.getY(k)/2.4)
   return paint(h,(...a)=>bake(...a).map(v=>v*.8))
  })),plain(stone));g.add(o)
 }
 g.add(face(fronts[side][i],look,side,stone))
 return g
}
// Fog would tint the passage with the air of whichever place holds it. Keep the first metres clear.
function clearAir(shader){
 shader.vertexShader=shader.vertexShader.replace('#include <fog_vertex>',`#ifdef USE_FOG
  vFogDepth=max(0.,-mvPosition.z-13.);
 #endif`)
}
// The outside of an opening belongs to its own place, so it takes that place's light.
function face({w,up,down=.5,tint=0x8b8794},look,side,stone){
 const z=side==='end'?length:0,out=side==='end'?1:-1,group=new T.Group(),parts=[]
 const mat=new T.MeshLambertMaterial({map:stone,color:tint})
 const place=(geo,x,y,zz)=>{
  const f=geo.index?geo.toNonIndexed():geo;f.translate(x,y,zz)
  const p=f.attributes.position,t=f.attributes.uv
  for(let k=0;k<p.count;k++)t.setXY(k,(p.getX(k)+p.getZ(k)*.7)/3,p.getY(k)/3)
  parts.push(f)
 }
 const sheet=(depth,back=0)=>{
  const shape=new T.Shape([[-w,-down],[w,-down],[w,up],[-w,up]].map(a=>new T.Vector2(...a)))
  shape.holes.push(doorway(.12))
  place(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:1}),0,0,(out>0?z-depth:z)-out*back)
 }
 if(look.rough){
  sheet(.5,.3)
  // Boulders packed around the arch. Every one stays clear of the opening.
  const add=(x,y,r,d,n)=>place(new T.DodecahedronGeometry(1,1).scale(r*(.9+.3*hash(n,1)),r*(1+.35*hash(n,2)),.5+.1*hash(n,3)).rotateZ(hash(n,4)*3),x,y,z-out*(.2+.16*hash(n,5)))
  let n=0
  for(const grow of [1.1,2.7,4.7,7,9.6,12.4])for(const [x,y] of profile(grow,Math.round(12+grow*1.3))){
   n++
   if(abs(x)>w||y>up)continue
   add(x*(1+.03*hash(n,6)),y,grow<2?.8:1.45+.4*hash(n,8),grow*.16+hash(n,9)*.4,n)
  }
 }else{
  sheet(.6)
  const n=17
  for(let k=0;k<n;k++){
   const a=PI*(k+.5)/n,r=wall+.5
   place(new T.BoxGeometry(.72,.6,.34).rotateZ(a),r*cos(a),spring+(rise+.5)*sin(a),z+out*.12)
  }
  for(const s of [-1,1])for(let k=0;k<4;k++)place(new T.BoxGeometry(k%2?.66:.84,.57,.36),s*(wall+.56),.29+k*.59,z+out*.12)
 }
 const merged=mergeGeometries(parts);merged.computeVertexNormals()
 const o=new T.Mesh(merged,mat);o.receiveShadow=true;group.add(o)
 return group
}
