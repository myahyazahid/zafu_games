import * as T from 'three'
import {precinct} from './ruin-precinct.js'
import {width,cover} from './prison-route.mjs'
const {sin,cos,PI,abs}=Math
export async function prison(scene,shade){
 const link=new T.TorusGeometry(1,.124,4,8)
 const draw=await precinct(scene,shade,kit=>{
  const {add,block,bar,deck,arch,column,torch,sigil,ring,drum,stone,cube,pane,thorn,rock,paint,fire,trim,bone,dusk,gold,iron,rng}=kit
  const steel=0x424659
  const brass=0xc08c46
  function emblem(x,y,z,r){
   for(let i=0;i<2;i++)add(ring,paint,brass,x,y,z,r-i*.12,r-i*.12,.55)
   for(const k of [-1,1])bar(x+k*.094,y,z,.063,.52,.089,brass,k*.48)
   add(thorn,fire,0x91e1ff,x,y-.21,z,.052,.113,.04)
  }
  function chain(x,z,n,start=7.85){
   for(let i=0;i<n;i++)add(link,paint,i%4?steel:trim,x,start-i*.173,z,.079,.118,.49,0,i%2?1.25:0)
   add(drum,paint,trim,x,start-n*.173,z,.21,.12,.21)
  }
  function bars(x,y,z,length,along){
   for(let j=0;j<=length*4;j++){
    const k=j*.25-length*.5
    const X=along?x:x+k,Z=along?z+k:z
    bar(X,y+1.92,Z,.065,3.86,.065,steel)
    for(const h of [.52,2.84])bar(X,y+h,Z,.101,.113,.101,j%3?iron:trim)
    add(thorn,paint,trim,X,y+3.96,Z,.077,.19,.077)
   }
   for(const h of [.15,.52,2.84,3.71])bar(x,y+h,z,along?.11:length,.108,along?length:.11,iron)
  }
  function bay(x,z,w,inside=false){
   for(let j=0;j<4;j++)deck(x+(j-1.5)*w*.5,0,z,w*.5,6)
   block(x,8.3,z,w*2+2,.67,6.03,dusk)
   for(const s of [-1,1]){
    const X=x+s*(w+.2)
    block(X+2*s,3.8,z,1.15,8.5,6.01,inside?0x484967:0x67647c)
    block(X,6.15,z,1.1,4.44,6.02,dusk)
    for(const y of [.1,4.1,4.36])block(X,y,z,1.59,.22,6.06,y<1?dusk:bone)
    if(!inside){
     for(let j=-2;j<3;j++)bar(X+s*1.87,1.54,z+j*1.06,.18,3.3,.16,steel)
     for(const h of [.47,3.57])bar(X-s*.12,h,z,.091,.034,5.93,trim)
     bar(X-s*.15,1.52,z,.19,.56,.36,trim)
     bar(X-s*.27,1.55,z,.09,.24,.15,iron)
     for(let j=0;j<4;j++)add(cube,fire,0x86cafa,X+s*1.36,2.78,z-1.8+j*.39,.08,1.23,.081)
    }
    if(!inside){
     bars(X,0,z,6,true)
     block(X+s*1.2,-.12,z,2.9,.27,6)
     for(let i=-2;i<3;i++)bar(X-s*.6,4.92,z+i*1.1,.061,1.22,.061,steel)
     bar(X-s*.6,5.5,z,.14,.13,6,trim)
     chain(X-s*.94,z+.3,12+Math.floor(18*rng()))
    }else{
     block(X,2,z,.85,4.11,6.01,dusk)
     bar(X-s*.51,2,z,.14,3.44,4.1,0x192545)
     for(const h of [.29,3.72])bar(X-s*.68,h,z,.18,.083,4.34,trim)
     for(const dir of [-1,1]){
      bar(X-s*.62,2,z+dir*1.86,.09,3.28,.082,brass)
      for(let i=0;i<4;i++)bar(X-s*.62,2,z+dir*(1.48-i*.076),.07,2.85-i*.32,.042,i%2?steel:0x529296)
     }
     for(let i=0;i<2;i++)add(ring,paint,i?steel:trim,X-s*.64,2,z,.91+i*.09,1.22+i*.09,.48,0,PI/2)
     add(thorn,paint,brass,X-s*.66,2,z,.053,.73,.23)
    }
    if((z+s*3)%12===0){
     if(!inside){
      for(let i=-4;i<=4;i++){
       const length=2.52-.19*abs(i)
       bar(X-s*.92,5.26-length/2,z+i*.14,.074,length,.145,abs(i)===4?brass:0x83142d)
      }
      for(const h of [3.68,4.33,5.2])bar(X-s*.99,h,z,.072,.056,1.31,trim)
      add(thorn,paint,brass,X-s*1.02,4,z,.075,.5,.235)
     }
     torch(X-s*1.26,0,z)
     block(X-s*1.26,.17,z,.91,.31,.92,dusk)
    }
    for(let j=0;j<22;j++){
     const l=.035+rng()*.2
     add(stone,rock,dusk,X-s*(.4+rng()*.82),.027,z+rng()*6-3,l,.6*l,l*1.25,rng())
    }
    bar(x+s*(w-1.53),.008,z,.062,.016,6,trim)
   }
   arch(x,0,z-3,w-.05,3.61)
  }
  for(let z=111;z>=-45;z-=6)bay(0,z,width(z),z< -10)
  for(let z=-45;z<=-15;z+=6)bay(22,z,4,true)
  for(const [x,z,r] of cover)column(x,0,z,r,7.91)
  for(const z of [84,54,18,-12]){
   const r=width(z+1)
   for(const s of [-1,1]){
    block(s*(r+2.5)*.5,3.1,z,r-2.5,6.2,.67,dusk)
    column(s*2.91,0,z,.46,4.92)
    torch(s*2.67,0,z+1)
    for(let j=-4;j<=4;j++){
     const length=2.18-.15*abs(j)+.1*cos(j*5)
     bar(s*3.98+j*.146,4.44-length*.5,z+.42,.148,length,.055,abs(j)===4?trim:0x811937)
    }
    emblem(s*3.98,3.46,z+.51,.433)
    chain(s*1.75,z+.41,12,6.6)
   }
   block(0,6.54,z,2*r,3.04,.9,dusk)
   for(let i=-6;i<=6;i++)add(thorn,paint,steel,i*.36,4.66,z,.14,.52+.05*abs(i),.12)
   bar(0,4.68,z,4.98,.16,.21,trim)
   bars(0,4.65,z,5,false)
   sigil(0,6.24,z+.51,1.06)
  }
  for(const s of [-1,1]){
   bars(s*3.25,0,12,3.5,false)
   column(s*1.65,0,12,.28,4.12)
   torch(s*2.61,0,10)
   bar(s*1.55,1.68,7.4,.19,3.31,.19,iron)
  }
  for(const side of [-1,1]){
   chain(side*1.55,7.41,16,4.35)
   bar(side*1.55,2.76,7.41,.11,2.3,.11,steel)
  }
  bar(0,4.35,7.41,3.43,.17,.2,trim)
  block(2.92,1.18,7.1,3.27,2.36,.64,dusk)
  for(let j=-1;j<2;j++)bar(2.94+j*.7,1.24,7.46,.36,1.64,.097,iron)
  block(.64,.19,7.31,1.42,.38,.72)
  for(let i=0;i<7;i++){
   const X=-2+i*4
   deck(X,0,-51,4,6)
   block(X,7.4,-51,4,1.08,7)
   block(X,3.5,-54,4,7,.55,dusk)
   if(i>1&&i<5)block(X,3.5,-47,4,7,.55,dusk)
   if(i%2)torch(X,0,-53)
  }
  block(-4.6,3.5,-51,1,7,6,dusk);block(26.4,3.5,-51,1,7,6,dusk)
  for(const s of [-1,1]){
   column(22+s*3.42,0,-11.6,.26,5.2)
   if(s>0)for(const radius of [2.95,2.78])add(ring,paint,brass,22,2.35,-11.62,radius,radius,.9)
   for(let i=0;i<9;i++){
    const a=i*PI/9
    add(thorn,paint,brass,22+3.08*s*cos(a),2.35+3.08*s*sin(a),-11.62,.069,.184,.075,a-PI/2)
   }
  }
  for(const s of [-1,1])torch(22+s*3.3,0,-12.7)
 })
 // A soft pool under each brazier and broken bars of cold light on the flagstones.
 // The great mirror has no glass. A thin sheet of light marks where the reflections begin.
 const sheen=new T.Mesh(new T.CircleGeometry(2.72,48),new T.MeshBasicMaterial({map:shade,color:0x7fc4ff,transparent:true,opacity:.3,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 sheen.position.set(22,2.35,-11.55);scene.add(sheen)
 const lit=new T.Group();scene.add(lit)
 const poolMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xff7525,opacity:.44})
 const shaftMat=poolMat.clone();shaftMat.color.setHex(0x6cc7ff);shaftMat.opacity=.19;shaftMat.side=T.DoubleSide
 const pane=new T.PlaneGeometry()
 for(let z=-45;z<114;z+=6){
  const side=z%12===3||z%12===-9?-1:1
  const pool=new T.Mesh(pane,poolMat)
  pool.rotation.x=-PI/2;pool.scale.set(4.1,3.4,1);pool.position.set(side*(width(z)-1.16),.02,z);lit.add(pool)
  if(z<0||z%12===3)continue
  for(let k=-1;k<2;k++){
   const beam=new T.Mesh(pane,shaftMat)
   beam.name='Light shaft';beam.rotation.z=.65;beam.position.set(-2.1+k*.51,3.45,z-.5)
   beam.scale.set(k===0?1.6:.69,10,1);lit.add(beam)
   const slat=new T.Mesh(pane,shaftMat);slat.name='Light shaft';slat.rotation.order='YXZ'
   slat.rotation.set(-PI*.5,.51,0)
   slat.position.set(.06+k*.63,.02,z-.5);slat.scale.set(.54,5.43,1)
   lit.add(slat)
  }
 }
 const flame=new T.PointLight(0xff8427,10,5),blue=new T.PointLight(0x80dfff,17,8)
 const pool=new T.PointLight(0xffba79,6,4)
 pool.position.set(-.7,2.3,8.85);scene.add(flame,blue,pool)
 return (s,sun)=>{
  draw(s,sun)
  sheen.material.opacity=.3*T.MathUtils.smoothstep(abs(s.p.z+11.55),1,7)
  for(const m of lit.children)m.visible=abs(m.position.z-s.p.z)<28&&s.p.x<12
  const {p,time}=s,c=p.x>14?22:0
  flame.position.set(c+3,1.7,p.z-2);flame.intensity=8+sin(time*11)
  blue.position.set(c-2.4,4,p.z-6)
 }
}
