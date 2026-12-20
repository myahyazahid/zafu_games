import * as T from 'three'
import {chapters,memory} from './chapters.js'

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
 const well=site(0,46)
 mesh(well,new T.CylinderGeometry(1,1.2,.8,12),stone,0,.34,0)
 mesh(well,new T.CylinderGeometry(.82,.82,.05,12),jade,0,.76,0)
 const mill=site(-4,39)
 mesh(mill,new T.CylinderGeometry(.75,1.5,4,8),stone,0,1.95,0)
 mesh(mill,new T.ConeGeometry(1.5,1.6,8),jade,0,4.75,0)
 const sails=new T.Group()
 sails.position.set(0,3,1.3);mill.add(sails)
 for(let i=0;i<4;i++){
  const arm=new T.Group()
  arm.rotation.z=Math.PI*i/2+.45;sails.add(arm)
  mesh(arm,box,wood,0,1.15,0,.13,2.3,.15)
  mesh(arm,box,gold,.26,1.55,0,.4,1.5,.08)
 }
 for(const side of [-1,1]){
  const pillar=site(3.25*side,-20)
  mesh(pillar,box,stone,0,2.6,0,1,5.5,1)
  mesh(pillar,box,gold,0,4.7,0,1.1,.22,1.1)
 }
 mesh(site(0,-20),box,jade,0,5.5,0,7.7,.8,1.4)
 const marks=new Map()
 const ring=new T.TorusGeometry(1.15,.045,6,36)
 for(const [, ,steps] of Object.values(chapters)){
  for(const p of steps.flat()){
   if(p.key!=='F')continue
   if(p.z===29||p.z===22){
    mesh(site(p.x,p.z),new T.CylinderGeometry(1.6,1.8,.3,10),jade,0,.08,0)
   }
   mark(p,gold)
  }
 }
 mark(memory,new T.MeshBasicMaterial({color:0x9bffed}))
 function mark(p,mat){
  const group=site(p.x,p.z)
  group.visible=false
  mesh(group,ring,mat,0,.24,0).rotation.x=Math.PI/2
  const gem=mesh(group,crystal,mat,0,2.1,0,1,1.65,1)
  marks.set(p,{group,gem})
 }
 return (points,time,flow)=>{
  sails.rotation.z=flow?time*.65:0
  for(const [p,{group,gem}] of marks){
   group.visible=points.includes(p)
   if(group.visible){
    gem.position.y=2.15+.18*Math.sin(3*time)
    gem.rotation.y=time*1.7
   }
  }
 }
}
