import * as T from 'three'
import {route} from './chapters.js'

export function landmarks(scene,ground){
 const stone=new T.MeshStandardMaterial({color:0x968777})
 const gold=new T.MeshBasicMaterial({color:0xffdd77})
 const jade=new T.MeshStandardMaterial({color:0x398575})
 const wood=new T.MeshStandardMaterial({color:0x754c39})
 const box=new T.BoxGeometry(),crystal=new T.OctahedronGeometry(.36)
 function mesh(group,geo,mat,x,y,z,w=1,h=1,d=1){
  const m=new T.Mesh(geo,mat)
  m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m)
  return m
 }
 function site(x,z){
  const g=new T.Group()
  g.position.set(x,ground(x,z),z);scene.add(g)
  return g
 }
 const oldGate=new T.Group();scene.add(oldGate)
 for(const side of [-1,1]){
  const pillar=site(3.25*side,-20)
  oldGate.add(pillar)
  mesh(pillar,box,stone,0,2.6,0,1,5.5,1)
  mesh(pillar,box,gold,0,4.7,0,1.1,.22,1.1)
 }
 const lintel=site(0,-20);oldGate.add(lintel)
 mesh(lintel,box,jade,0,5.5,0,7.7,.8,1.4)
 const marks=new Map()
 const ring=new T.TorusGeometry(1.15,.045,6,36)
 for(const p of Object.values(route).flat())if(p.key&&p.key!=='Fight'&&p.key!=='Space')mark(p,gold)
 function mark(p,mat){
  const group=site(p.x,p.z)
  group.visible=false
  mesh(group,ring,mat,0,.24,0).rotation.x=Math.PI/2
  const gem=mesh(group,crystal,mat,0,2.1,0,1,1.65,1)
  marks.set(p,{group,gem})
 }
 return (point,time,anchor,player,mirror=false)=>{
  oldGate.visible=!mirror
  for(const [p,{group,gem}] of marks){
   group.visible=point===p&&!route.village.includes(p)&&!route.forest.includes(p)&&!route.ruins.includes(p)&&!route.prison.includes(p)&&!route.mirror.includes(p)&&!route.guardian.includes(p)
   if(group.visible){
    gem.position.y=2.15+.18*Math.sin(3*time)
    gem.rotation.y=time*1.7
   }
  }
 }
}
