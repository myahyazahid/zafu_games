import * as T from 'three'
import {cells,height} from './journey-map.mjs'
import {edge,face,offset} from './pass-route.mjs'
import {pines} from './pines.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The trail follows pass-route.mjs. Only the forest landing still uses the 5C grid.
export function mountain(scene,kit,shade){
 const pass=new T.Group()
 pass.position.z=37.5
 const cliffs=[],tiles=[],trail=[]
 let seed=83
 function rng(){seed=seed*16807%2147483647;return seed/2147483647}
 function paint(g,tint,scale,dx=0,ds=0){
  const p=g.attributes.position,c=[],uv=[]
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),s=-p.getZ(j),y=p.getY(j)
   p.setY(j,y+height(s))
   uv.push((dx?s+x*.13:x+s*.13)/scale,(dx||ds?y:s)/scale)
   c.push(...tint)
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.computeVertexNormals()
  return g
 }
 const tone=s=>{const u=Math.min(1,Math.max(0,(s-20)/37));return [.61-u*.35,.64-u*.15,.73-u*.29]}
 for(const {x,s,id} of cells.values())if(id===1)
  tiles.push(paint(new T.PlaneGeometry(5.01,5.01,4,4).rotateX(-Math.PI/2).translate(x,-.004,-s),tone(s),4.3))
 for(let s=18.75;s<57.5;s+=2.5)for(let x=-6.25;x<28;x+=2.5){
  if(offset(x,s)>face+2.5&&!(s<25&&Math.abs(x)<5))continue
  tiles.push(paint(new T.PlaneGeometry(2.505,2.505,2,2).rotateX(-Math.PI/2).translate(x,-.004,-s),tone(s),4.3))
 }
 const deep=1.95,long=3
 function cliff(x,s,dx,ds,wide){
  const h=5+rng()*6,u=Math.min(1,Math.max(0,(s-20)/37))
  const g=new T.DodecahedronGeometry(1,1).scale(dx?deep:wide,h,ds?deep:wide)
  g.rotateY((rng()-.5)*.24).translate(x,h*.36,-s)
  cliffs.push(paint(g,[.75-u*.3,.7,.76],3.7,dx,ds))
 }
 const back=face+deep+.03
 for(const [x,s,dx,ds] of edge(back,1.8)){
  // Long slabs would reach around an inner bend. Use a compact rock there.
  const round=[-1,1].some(i=>offset(x+i*ds*long,s+i*dx*long)<back-.01)||s<25&&Math.abs(x)<2.75+long
  cliff(x,s,dx,ds,round?deep:long)
 }
 // A small boulder squares off each inner bend, so the walk limit has rock behind it.
 for(const [x,s,dx,ds] of [[20,25,-1,1],[20,50,-1,-1],[0,50,1,1]]){
  const r=1.35,d=face+r
  cliffs.push(paint(new T.DodecahedronGeometry(1,1).scale(r,5.5,r).translate(x+dx*d,1.6,-s-ds*d),[.6,.7,.74],3.7,dx,0))
 }
 for(const side of [-1,1])cliff(side*(2.75+deep),19.3,side,0,deep)
 for(const [x,s] of edge(3.45,1))
  cliffs.push(paint(new T.DodecahedronGeometry(.18+rng()*.17).translate(x,.04,-s),[.81,.81,.74],1.4,1,0))
 for(const [x,s] of edge(4.4,3.7))if(s>=32)trail.push([x,-s,.76+.35*rng()])
 for(let i=0;i<28;i++){
  const side=i%2?1:-1
  const tree=[side*(3.8+rng()*8),-59-i*.97,.83+rng()*.86]
  // The rock face around the passage to the forest stands here, with a cliff on both sides.
  if(tree[1]>-63?Math.abs(tree[0])>8:Math.abs(tree[0])>15)trail.push(tree)
 }
 for(let j=-8;j<=8;j++){
  const x=j*2.1,z=74+rng()*5,size=.85+rng()*.82,h=4+rng()*8
  if(Math.abs(j)<4)continue
  cliffs.push(paint(new T.DodecahedronGeometry(1,1).scale(4.3,h,4).translate(x*1.25,2,-z-6),[.55,.66,.71],3,0,1))
 }
 for(let j=0;j<60;j++){
  const x=(j%2?1:-1)*(3.7+rng()*4),s=59+rng()*11
  cliffs.push(paint(new T.DodecahedronGeometry(rng()*.47+.08).translate(x,.03,-s),[.6,.74,.57],1,0,1))
 }
 for(const [parts,mat] of [[tiles,kit.materials.road],[cliffs,kit.materials.stone]]){
  const o=new T.Mesh(mergeGeometries(parts),mat)
  o.receiveShadow=true;pass.add(o)
 }
 const woods=new T.Group();pass.add(woods)
 pines(woods,(_,z)=>height(-z),[],shade,trail)
 scene.add(pass)
 return {pass,woods}
}
