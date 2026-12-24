import * as T from 'three'
import {cells,height} from './journey-map.mjs'
import {pines} from './pines.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Share the six bends' grid with 5C. Art is bounded to the mountain and the forest landing.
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
 for(const {x,s,id} of cells.values()){
  if(id!==.5&&id!==1)continue
  const u=Math.min(1,(s-20)/37)
  tiles.push(paint(new T.PlaneGeometry(5.01,5.01,4,4).rotateX(-Math.PI/2).translate(x,-.004,-s),[.61-u*.35,.64-u*.15,.73-u*.29],4.3))
  for(const [dx,ds] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(cells.has((x+dx*5)+','+(s+ds*5)))continue
   const X=x+dx*4.08,S=s+ds*4.08
   if(id===.5){
    for(let j=-1;j<=1;j++){
     const h=5+rng()*6
     const g=new T.DodecahedronGeometry(1,1).scale(dx?1.95:3,h,ds?1.95:3)
     g.rotateY((rng()-.5)*.24).translate(X+j*ds*1.8,h*.36,-S+j*dx*1.8)
     cliffs.push(paint(g,[.75-u*.3,.7,.76],3.7,dx,ds))
    }
   }
   if(s>=32)trail.push([X-dx*1.45,-S+ds*1.45,.76+.35*rng()])
   for(let i=-2;i<=2;i++){
    const r=.18+rng()*.35
    cliffs.push(paint(new T.DodecahedronGeometry(r).translate(X-2*dx+i*ds,.04,-S+2*ds+i*dx),[.81,.81,.74],1.4,dx,ds))
   }
  }
 }
 for(let i=0;i<28;i++){
  const side=i%2?1:-1
  trail.push([side*(3.25+rng()*8),-59-i*.97,.83+rng()*.86])
 }
 for(let j=-8;j<=8;j++){
  const x=j*2.1,z=74+rng()*5
  trail.push([x,-z,.85+rng()*.82])
  cliffs.push(paint(new T.DodecahedronGeometry(1,1).scale(4.3,4+rng()*8,4).translate(x*1.25,2,-z-6),[.55,.66,.71],3,0,1))
 }
 for(let j=0;j<60;j++){
  const x=(j%2?1:-1)*(2+rng()*4),s=59+rng()*11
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
