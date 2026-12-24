import * as T from 'three'
import {precinct} from './ruin-precinct.js'
const {sin,cos,PI}=Math
const ease=T.MathUtils.smoothstep
export async function sanctuary(scene,shade){
 const hall=await precinct(scene,shade,k=>{
  const {add,block,bar,deck,arch,column,torch,ring,drum,stone,cube,thorn,rock,paint,fire,trim,bone,dusk,gold,iron,rng}=k
  const copper=0xb98152,onyx=0x51455a,slate=0x79758a
  const inlay=new T.TorusGeometry(1,.009,4,128).rotateX(-PI/2)
  const band=new T.TorusGeometry(1,.038,5,56)
  for(let j=-3;j<3;j++)for(let i=-3;i<3;i++)deck(5*i+2.5,0,5*j+2.5,5,5)
  for(const r of [1.04,1.4,4.8,4.97,8.3,8.68,11.42,11.54])add(inlay,paint,copper,0,.013,0,r,1.45,r)
  for(let i=0;i<96;i++){
   const a=i*PI/48
   for(const r of [4.87,8.49,11.46]){
    bar(r*sin(a),.018,r*cos(a),i%4?.038:.106,.015,i%4?.17:.5,i%4?trim:copper,0,a)
   }
   if(i%6===0){
    for(const d of [-1,1])bar(6.61*sin(a+d*.066),.016,6.61*cos(a+d*.066),.052,.017,3.44,copper,0,a+d*.32)
    add(thorn,paint,trim,sin(a)*8.5,.032,cos(a)*8.5,.3,.04,.64,0,a)
   }
  }
  // Recessed ambulatory, freestanding buttresses, paired copper lancets.
  for(let i=0;i<16;i++){
   const a=i*PI/8,X=sin(a),Z=cos(a)
   if(i===8)continue
   // The passage from the mirror hall opens here.
   const door=i===0
   const at=(r,y,u=0)=>[X*r+u*Z,y,Z*r-u*X]
   const h=8+(i%2?0:3)
   if(!door){
    block(...at(13.96,1.4),5.86,2.84,.76,onyx,0,a)
    block(...at(13.95,6.8),5.86,8,.68,slate,0,a)
    for(const y of [.44,2.52,2.92,9.56,10.6])block(...at(13.53,y),5.52,.25,.68,bone,0,a)
    for(const u of [-1.13,1.13]){
     for(let n=0;n<9;n++){
      const t=n*PI/8
      block(...at(13.25,7.46+.9*sin(t),u+.9*cos(t)),.26,.36,.37,n%2?dusk:bone,t,a)
     }
     bar(...at(13.54,5.45,u),1.96,4.67,.21,0x211629,0,a)
     for(const d of [-1,1]){
      bar(...at(13.33,5.26,u+d*.82),.074,4.5,.12,trim,0,a)
      bar(...at(13.31,8.12,u+d*.43),.11,1.94,.12,copper,d*.48,a)
     }
     for(let j=-1;j<2;j++)add(thorn,fire,j?0xbb5439:0xffb756,...at(13.29,5.55,u+j*.36),.062,j?1.24:1.96,.08,0,a)
     add(ring,paint,copper,...at(13.23,7.46,u),.56,.56,.74,0,a)
    }
   }
   // Two pillars step aside to frame that passage.
   const x=i===0?3.62:i===15?-3.62:12.99*sin(a+.19),z=i===0||i===15?12.5:12.99*cos(a+.19)
   column(x,0,z,.76,h,i%5===3)
   for(const y of [1,1.31,6.77,7.12,h-.25])add(drum,paint,copper,x,y,z,1.66,.18,1.66)
   if(!door)for(const d of [-1,1])block(...at(13.4,10,d*1.29),.62,5.4,.94,slate,d*.55,a)
   add(thorn,rock,bone,x,h+1.22,z,.8,2.2,.8)
   for(let j=0;j<16;j++){
    const q=.05+rng()*.29
    const spot=[12.02+rng(),q*.34,rng()*4-2],turn=rng()
    if(!door)add(stone,rock,j%3?slate:onyx,...at(...spot),q,q*.8,q*1.36,turn,a)
   }
   if(i%2)torch(...at(11.91,0))
  }
  arch(0,0,-13,3.36,5.36)
  for(const side of [-1,1]){
   for(let i=0;i<5;i++){
    const h=12-i*1.36
    block(side*(3.76+i*.76),h/2,-14,.85,h,2,slate)
    add(thorn,paint,trim,side*(3.76+i*.76),h,-14,.32,1.86,.32)
   }
   torch(side*3.32,0,-11.73)
   for(let z=-16;z>=-28;z-=4){
    block(side*3.77,3.8,z,1.4,8,4.04,dusk)
    column(side*3.42,0,z,.47,7)
    bar(side*2.72,.019,z,.095,.022,4,copper)
   }
  }
  for(let i=0;i<4;i++){deck(0,0,-17-4*i,6.8,4);block(0,8,-17-4*i,8,.5,4,dusk)}
  arch(0,0,-21,3.26,4.24)
  for(const x of [-2.68,2.68])torch(x,0,-19.15)
  // Eclipsed oculus: dark glass, worn outer bezel and a broken solar crown.
  const disc=new T.CircleGeometry(1,80)
  add(disc,paint,0x0d0a19,0,9.55,-12.64,3.24,3.24,1)
  for(const r of [3.22,3.39,3.63,4.25])add(band,r===3.22?fire:paint,r===3.22?0xffb255:copper,0,9.55,-12.49,r,r,.7)
  for(let j=0;j<72;j++){
   const a=j*PI/36
   if(j===7||j===8||j===9)continue
   add(thorn,j%3?paint:fire,j%3?trim:gold,3.98*sin(a),9.55+3.98*cos(a),-12.51,.116,j%6?.42:1.12,.17,-a)
  }
 })
 const falls=new T.Group();scene.add(falls)
 const rock=new T.MeshStandardMaterial({color:0x392e40,roughness:.77})
 const leaf=new T.BoxGeometry(1,1,1)
 for(let i=0;i<14;i++){
  const o=new T.Mesh(leaf,rock);o.scale.set(.49,6.52+.83*cos(i*1.52),.54)
  falls.add(o)
  const strip=new T.Mesh(leaf,new T.MeshBasicMaterial({color:i%3?0xbc7e44:0xf9bb65}))
  strip.scale.set(.058,.8,.15);strip.position.z=.52;o.add(strip)
 }
 const haze=new T.Sprite(new T.SpriteMaterial({map:shade,color:0xff6330,blending:T.AdditiveBlending,transparent:true,opacity:.36,depthWrite:false}))
 haze.scale.set(15,13,1);haze.position.set(0,9.55,-12.08);scene.add(haze)
 const fog=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({side:T.DoubleSide,map:shade,color:0xb6a1a0,transparent:true,opacity:.36,depthWrite:false}),60)
 scene.add(fog);fog.frustumCulled=false
 const o=new T.Object3D()
 return (s,sun)=>{
  hall(s,sun)
  falls.children.forEach((slab,i)=>{
   const k=ease(s.gate,i%4*.09,.58+i%4*.09)
   slab.position.set((i-6.5)*.493,3.12-8*k,-12.94-k*2.8)
   slab.rotation.x=-k*1.1
  })
  const film=s.phase==='film',dust=film?ease(s.film,12,13)*(1-ease(s.film,16,19)):s.gate*(1-ease(s.clock,2.2,4))
  fog.visible=dust>0
  if(fog.visible){
   for(let j=0;j<60;j++){
    const a=j*2.4,r=(s.film-12)*1.5+j%4
    o.position.set(film?sin(a)*r:sin(a)*3,.14+(j%7)*.12*dust,film?cos(a)*r-3.5:-13+cos(a)*2)
    o.rotation.y=a;o.scale.set(1.44*dust,.53*dust,.86*dust);o.updateMatrix();fog.setMatrixAt(j,o.matrix)
   }
   fog.instanceMatrix.needsUpdate=true
  }
 }
}
