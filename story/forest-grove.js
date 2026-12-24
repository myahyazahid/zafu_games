import {cataracts} from './forest-water.js'
import * as T from 'three'
import {center,width,pillars} from './forest-route.mjs'
import {ends,starts,hollow,local,length} from './threshold-route.mjs'
import rockMap from '../assets/environment/village/grassy_cobblestone-Diffuse.webp'
import normalMap from '../assets/environment/village/grassy_cobblestone-nor_gl.webp'
import barkMap from '../assets/environment/village/medieval_wood-Diffuse.webp'
const {min,max,sin,cos,PI,abs}=Math
const V=T.Vector3,C=T.Color
// Nothing may grow through the two passages at the ends of the forest.
const taken=(x,z,margin)=>hollow(starts[0],x,z,margin)||hollow(ends[1],x,z,margin)
// The ground drops away below the rooms of both passages. They bring their own floor.
const under=(x,z)=>[starts[0],ends[1]].some(q=>{const {u,v}=local(q,x,z);return abs(u)<q.wide+.4&&v>.55&&v<length-.55})?1.7:0
export async function grove(scene,shade){
 let seed=723
 const falls=cataracts(scene,shade)
 const rand=(a=0,b=1)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647
 const loader=new T.TextureLoader()
 const [stone,norm,bark]=await Promise.all([rockMap,normalMap,barkMap].map(x=>loader.loadAsync(x)))
 for(const tex of [stone,norm,bark]){
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
  if(tex!==norm)tex.colorSpace=T.SRGBColorSpace
 }
 const floor=new T.MeshStandardMaterial({map:stone,normalMap:norm,normalScale:new T.Vector2(.6,.6),roughness:.49,vertexColors:true})
 const wood=new T.MeshLambertMaterial({map:bark})
 const leaf=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const plain=new T.MeshLambertMaterial()
 const granite=new T.MeshLambertMaterial({map:stone})
 const marks=new T.MeshBasicMaterial({color:0x141220,transparent:true,depthWrite:false,opacity:.85})
 const light=new T.MeshBasicMaterial(),halo=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.42})
 const log=new T.CylinderGeometry(.68,1,1,9),rock=new T.DodecahedronGeometry(1,0)
 const vine=new T.CylinderGeometry(.89,.18,1,5),slab=new T.DodecahedronGeometry(1,1)
 const cap=new T.IcosahedronGeometry(1,0),lamp=new T.CylinderGeometry(.8,1,1,6)
 const quad=new T.PlaneGeometry(),disc=new T.CircleGeometry(1,8).rotateX(-PI/2)
 function spray(fern){
  const pts=[],cols=[]
  for(let i=0;i<(fern?12:65);i++){
   const a=i*2.4,r=rand(.5,1),y=fern?rand(.36,1):rand(-.36,.34)
   const point=(d,h,w)=>[r*cos(a)*d+w*sin(a),h,r*sin(a)*d-w*cos(a)]
   const b=point(0,fern?0:y+.26,0),l=point(.63,y,fern?.08:.16),m=point(.66,y+.065,0),u=point(.63,y,fern?-.08:-.16),t=point(1,y-rand(.09,.38),0)
   const tint=rand(.47,1)
   for(const o of [b,l,m,b,m,u,m,l,t,m,t,u]){
    pts.push(...o)
    const k=tint*(o===b?.21:o===t?1.26:o===m?1:.68)
    cols.push(k,k,k)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  g.computeVertexNormals();return g
 }
 const fern=spray(true),bough=spray(false),dummy=new T.Object3D()
 const shootMaterial=leaf.clone();shootMaterial.color.setHex(0x507332)
 const groups=[],canopies=[]
 // Forks over the two attack lanes carry a few hanging shoots.
 for(const z of [101,62]){
  const joint=new T.Group()
  joint.position.set(center(z)-width(z)-.2,3.65,z);scene.add(joint)
  canopies.push(joint)
  const r=width(z)+.65
  const arm=new T.Mesh(log,wood)
  arm.position.set(r/2,.65,0);arm.rotation.z=-1.4;arm.scale.set(.39,r+.55,.38)
  joint.add(arm)
  for(let i=0;i<6;i++){
   const shoot=new T.Mesh(bough,shootMaterial)
   shoot.position.set(r*.19+i*r*.16,.65+i*.14,.4*cos(i*3))
   shoot.rotation.set(.21*i,i,-.28);shoot.scale.set(2.2,1.1,1.84)
   joint.add(shoot)
  }
 }
 for(let z0=-96;z0<144;z0+=16){
  const group=new T.Group(),list=new Map()
  scene.add(group);groups.push({group,z:z0+8})
  function add(g,m,c,x,y,z,w,h,d,rot=0,tilt=0,quat){
   if(taken(x,z,1.25+Math.min(2,Math.max(w,d))))return
   const key=g.id+'-'+m.id
   if(!list.has(key))list.set(key,{g,m,items:[]})
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
   if(quat)dummy.quaternion.copy(quat)
   else dummy.rotation.set(0,rot,tilt,'YXZ')
   dummy.updateMatrix()
   list.get(key).items.push([dummy.matrix.clone(),new C(c)])
  }
  function limb(a,b,r,color){
   if([0,.5,1].some(k=>taken(a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k,1.2)))return
   const v=b.clone().sub(a),l=v.length()
   const q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize())
   add(log,wood,color,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,l*1.11,r,0,0,q)
  }
  const road=new T.PlaneGeometry(58,16,116,32).rotateX(-PI/2).translate(8,-.012,z0+8)
  const p=road.attributes.position,colors=[]
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),d=abs(x-center(z))
   const pool=.5+.5*sin(z*.56+x*.82+sin(x*.8))*cos(z*.46-x*.34)
   const k=max(0,min(1,(d+pool*1.8-1.6)*.35))
   const c=new C(0xd6bba2).lerp(new C(0x577947),k).multiplyScalar((.31+.61*pool)*(1-.64*k))
   colors.push(...c.toArray());road.attributes.uv.setXY(i,x/6,z/6)
   p.setY(i,-.012+max(0,d-width(z))*.22-under(x,z))
  }
  road.computeVertexNormals();road.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const path=new T.Mesh(road,floor);path.receiveShadow=true;group.add(path)
  function tree(x,z,r,h,near){
   const tint=rand()<.5?0x988278:0x7c736b
   const dx=rand(-1.7,1.7)
   const knee=new V(x+dx*.19,h*.41,z)
   limb(new V(x,-.45,z),knee,r,tint)
   limb(knee,new V(x+dx,h,z+.45),r*.71,tint)
   if(near)for(let i=0;i<7;i++){
    const a=i*.9+.2*sin(i*z)
    const knee=new V(x+r*1.29*cos(a),r*(.32+.23*cos(5*i)),z+r*1.29*sin(a))
    limb(new V(x,r*(1.5+.54*sin(i)),z),knee,r*.41,tint)
    limb(knee,new V(x+r*(2+.38*sin(i))*cos(a+.12),-.12,z+r*2.35*sin(a+.12)),r*.24,tint)
    if(i%2)add(fern,leaf,0x7e9442,knee.x,.04,knee.z,.44,.51,.48,a)
   }
   for(let i=0;i<(near?7:3);i++){
    const a=i*2.39+z,L=rand(1.9,3.8),y=4.3+(h-4)*i/8+rand(0,1)
    const tx=x+L*cos(a),tz=z+L*sin(a)
    const tip=new V(tx,y+.85,tz)
    if(near){
     limb(new V(x+dx*.16,y,z),tip,r*.29,tint)
     limb(tip,new V(tx+.8*cos(a),y+2,tz+.8*sin(a)),r*.17,tint)
    }
    if(near&&i<3){
     const fork=new V(tx+cos(a+.88),y+.35,tz+sin(a+.88))
     limb(tip,fork,r*.17,tint)
     add(bough,leaf,0x789445,fork.x,fork.y,fork.z,2.6,1.1,2.3,a)
     for(let j=0;j<6;j++){
      const drape=.37+.37*(1+sin(j*4+z))
      add(vine,plain,j%2?0x435d31:0x728342,tx+j*.14*cos(a+.88),tip.y-.12-drape*.5,tz+j*.14*sin(a+.88),.041,drape,.037,a,sin(j)*.06)
     }
    }
    const c=rand()<.18?0xa89439:rand()<.5?0x38634b:0x628342
    add(cap,plain,0x193d30,tx,y+1.4,tz,2.24,.97,2,a)
    if(near)add(bough,leaf,c,tx,y+1.1,tz,3.7,2,3.4,a,.15)
   }
  }
  for(const [x,z,r] of pillars)if(z>=z0&&z<z0+16)tree(x,z,r,11,true)
  for(const side of [-1,1]){
   for(let i=0;i<21;i++){
    const z=z0+rand(0,16),x=center(z)+side*(width(z)+rand(1.4,12))
    tree(x,z,rand(.44,1.12),rand(9,17),i<3)
   }
   for(let i=0;i<13;i++){
    const z=z0+i*1.28,x=center(z)+side*(width(z)+1.55)
    const h=z< -13?rand(5,13):rand(.97,3.7)
    if(z< -50&&z> -56&&side===1)continue
    for(let k=0;k<(z< -13?5:2);k++){
     const r=.45+abs(sin(z*17+k))
     const X=x-side*(1+.36*cos(k+z)),Y=h*(.28+k*.16)
     add(slab,granite,0x8f867e,X,Y,z,.91,h*.32,r,0,sin(z+k)*.21)
     add(fern,leaf,0x77953e,X-side*.7,Y+h*.22,z,.64,.78,.64,z)
    }
    add(rock,granite,0x626879,x,h*.24,z,2.15,h,2.6,rand(0,6),rand(-.16,.16))
    add(rock,plain,0x344a2d,x,h*.94,z,1.89,h*.34,2.46,rand(0,6))
   }
   for(let i=0;i<164;i++){
    const z=z0+rand(0,16),w=width(z),d=rand(.6,1)*w,x=center(z)+side*d
    const size=rand(.16,.89)*d/w
    if(i%4===0)add(rock,granite,0x858483,x,0,z,size,size*.6,size*.8,z)
    else add(fern,leaf,i%7?i%2?0x87a642:0x34724e:0xd4a347,x,0,z,size,size*.86,size,x)
   }
  }
  for(let i=0;i<510;i++){
   const z=z0+rand(0,16),x=center(z)+rand(-1,1)*width(z)
   const size=rand(.032,.12)
   add(cap,plain,[0x855224,0xd59b38,0x6d7728,0x38462a][i%4],x,.005,z,size,.013,size*.51,rand(0,6),.08)
  }
  for(let i=0;i<12;i++){
   const z=z0+i*1.333,x=center(z)+.38*sin(z*.62)+(i%2?.27:-.27)
   if(z<14||z>112)continue
   add(disc,marks,0xffffff,x,.017,z,.149,1,.124)
   add(quad,halo,0x65d69c,x,.013,z,.71,.74,1,0,0,new T.Quaternion().setFromAxisAngle(new V(1,0,0),-PI/2))
   for(let j=-1;j<=1;j++)add(disc,marks,0xffffff,x+j*.112,.018,z-.19+abs(j)*.034,.051,1,.082)
  }
  for(const side of [-1,1]){
   const z=z0+8+side*3,x=center(z)+side*(width(z)-.77)
   add(log,wood,0xdfac89,x,1,z,.117,2,.117)
   add(lamp,light,0xffcb68,x,1.84,z,.159,.41,.159)
   for(const y of [1.6,2.08])add(lamp,plain,0x392427,x,y,z,.25,.09,.25)
   for(let i=0;i<4;i++)add(log,plain,0x382725,x+.14*cos(i*1.57),1.84,z+.14*sin(i*1.57),.021,.51,.021)
   add(log,plain,0x654132,x,2.23,z,.174,.22,.174)
   add(quad,halo,0xff8b25,x,1.84,z+.12,3.4,3.4,1)
   add(quad,halo,0xff9d31,x,.021,z,4,4,1,0,0,new T.Quaternion().setFromAxisAngle(new V(1,0,0),-PI/2))
  }
  for(const {g,m,items} of list.values()){
   const mesh=new T.InstancedMesh(g,m,items.length)
   items.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)})
   mesh.castShadow=g===log||g===rock||g===cap&&m===plain&&items.length<300
   mesh.receiveShadow=m!==halo&&m!==light
   group.add(mesh)
  }
 }
 // Use soft shafts between canopy breaks. Their bases never cross the central duel.
 const shafts=[]
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256
 const ctx=canvas.getContext('2d')
 for(let i=0;i<128;i++){
  const fade=ctx.createLinearGradient(0,0,0,256)
  const alpha=Math.sin(i*PI/128)**3*(.074+.015*cos(i*.8)+.026*sin(i*.24))
  for(const [pos,k] of [[0,0],[.39,1],[.88,.6],[1,0]])fade.addColorStop(pos,'rgba(255,238,171,'+alpha*k+')')
  ctx.fillStyle=fade;ctx.fillRect(i,0,1,256)
 }
 const shaft=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:true})
 for(let z=-9;z<115;z+=11){
  const x=center(z)+3*sin(z)
  for(let i=0;i<3;i++){
   const o=new T.Mesh(quad,shaft);o.position.set(x+i*1.6-2.7,5.3,z+i)
   o.rotation.z=.42;o.scale.set(i===0?4.8:i===1?.83:1.9,14,1)
   scene.add(o);shafts.push(o)
  }
 }
 const points=[]
 for(let i=0;i<360;i++)points.push(rand(-12,12),rand(0,7),rand(-18,18))
 const motes=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.PointsMaterial({map:shade,color:0xffe69a,size:.084,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 scene.add(motes)
 return (p,t,sun,drop)=>{
  for(const o of canopies){
   o.visible=abs(p.z-o.position.z)<29
   o.rotation.z=.009*sin(t*.82)+(drop>0&&abs(p.z-o.position.z)<14?.046*sin(21*drop)*sin(PI*drop/1.5):0)
  }
  falls(p,t)
  for(const ray of shafts){
   ray.visible=abs(ray.position.z-p.z)<35
   ray.rotation.z=.42+.016*sin(ray.position.z+t*.46)
  }
  const cell=Math.round(p.z/16)*16
  for(const {group,z} of groups)group.visible=abs(z-p.z)<45
  if(sun.target.position.z!==cell){
   const x=center(cell)
   sun.position.set(x-13,27,cell-14);sun.target.position.set(x,0,cell);sun.shadow.needsUpdate=true
  }
  motes.position.set(center(p.z)+sin(t*.32),.4*sin(t),Math.round(p.z/20)*20)
 }
}
