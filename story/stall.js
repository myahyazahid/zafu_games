import * as T from 'three'
import {masonry} from './village-assets.js'
// Market stalls: a wooden frame, a counter and a sagging canvas. Duskhollow and the market of Eldermere use them.
const {PI,sin,abs}=Math
const sag=(w,d,drop=.16)=>{const g=new T.PlaneGeometry(w,d,8,5).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/w+.5,v=p.getZ(i)/d+.5;p.setY(i,-drop*sin(PI*u)*sin(PI*v)-v*.55-(v>.95?.13*(.6+.4*abs(sin(u*22))):0))}g.computeVertexNormals();return g}
export function stalls(kit,get){
 const {block,finish}=masonry(kit.materials),canvas=[0xb4552f,0xc7a25c,0x59708a].map(color=>new T.MeshLambertMaterial({color,side:T.DoubleSide,map:kit.materials.plaster.map}))
 function stall(x,z,y,yaw,w=3,d=2,color=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=yaw
  for(const [a,b,h] of [[-1,-1,2.55],[1,-1,2.55],[-1,1,2.05],[1,1,2.05]])block('wood',0x9a7a5c,a*w/2,h/2,b*d/2,.09,h,.09)
  block('wood',0x8b6c50,0,2.56,-d/2,w+.16,.07,.07);block('wood',0x8b6c50,0,2.04,d/2,w+.16,.07,.07)
  for(let i=0;i<5;i++)block('wood',i%2?0xa98a66:0x96785a,0,.9,.2+i*.2,w,.045,.19)
  for(const a of [-1,1])for(const b of [.28,.92])block('wood',0x7d6148,a*(w/2-.2),.44,b,.08,.88,.08)
  finish(g)
  const top=new T.Mesh(sag(w+.5,d+.7),canvas[color]);top.position.set(0,2.74,.05);top.castShadow=top.receiveShadow=true;g.add(top)
  return g
 }
 // Wares on the counter: [model, x, y, z, turn, size].
 const goods=(g,list)=>{for(const [n,x,y,z,yaw=0,s=1] of list){const o=get(n);o.position.set(x,y,z);o.rotation.y=yaw;o.scale.setScalar(s);g.add(o)}}
 return {stall,goods}
}
