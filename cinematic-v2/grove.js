import * as T from 'three'
import bark from './bark.webp'

const V=T.Vector3, tau=2*Math.PI
// Grow a continuous cambium surface along curved branch axes. Local section
// frames keep the grain parallel to the branch even as it bends back on itself.
export async function grove(scene,clock){
 const map=await new T.TextureLoader().loadAsync(bark)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 const barkMat=new T.MeshStandardMaterial({roughness:.94,vertexColors:true})
 barkMat.onBeforeCompile=s=>{
  s.uniforms.bark={value:map}
  s.vertexShader='varying vec2 vBark;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vBark=uv;')
  s.fragmentShader='varying vec2 vBark; uniform sampler2D bark;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 relief=texture2D(bark,vBark).rgb;
   diffuseColor.rgb*=max(.11,relief.b*1.53);`).replace('#include <normal_fragment_maps>',`
   vec3 dx=cross(dFdy(-vViewPosition),normal),dy=cross(normal,dFdx(-vViewPosition));
   vec2 u=dFdx(vBark),v=dFdy(vBark);
   vec3 du=dx*u.x+dy*v.x,dv=dx*u.y+dy*v.y;
   float inv=inversesqrt(max(1.e-13,max(dot(du,du),dot(dv,dv))));
   normal=normalize(normal+inv*(du*(relief.r-.5)+dv*(relief.g-.5)));`)
 }
 let seed=157
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const polar=(a,r,h)=>new V(Math.sin(a)*r,h,Math.cos(a)*r)
 const cluster=new T.BufferGeometry(),xyz=[],tints=[],strength=[],idx=[]
 // Folded, pointed leaves with an asymmetric midrib. One mesh per spray.
 for(let i=0;i<58;i++){
  const a=rand()*tau,r=Math.sqrt(rand()),mid=polar(a,r*.69,.37*(1-r*r)+.31*rand())
  const dir=polar(a+Math.sin(i*8)*1.27,.093+.104*rand(),rand()*.27-.13),side=polar(a+1.57,.048+rand()*.046,.035)
  const base=xyz.length/3
  for(const [along,across,up] of [[-1,0,0],[-.19,1,0],[0,0,.047],[1,0,-.045],[-.19,-1,0]]){
   const p=mid.clone().addScaledVector(dir,along).addScaledVector(side,across);p.y+=up
   xyz.push(...p.toArray());strength.push(r*(along+1)*.5)
   const f=.59+.47*p.y+.15*rand();tints.push(f,f,f)
  }
  for(const n of [0,1,2,1,3,2,3,4,2,4,0,2])idx.push(base+n)
 }
 cluster.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 cluster.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 cluster.setAttribute('flex',new T.Float32BufferAttribute(strength,1))
 cluster.setIndex(idx);cluster.computeVertexNormals()
 const gold=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 gold.onBeforeCompile=s=>{
  s.uniforms.season=clock
  s.vertexShader='uniform float season;attribute float flex;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
   transformed.y+=.084*flex*sin(2.55*season+p.z+p.x*2.);
   transformed.x+=.055*sin(1.73*season+p.z*.6+p.y*.3);
  `)
 }
 return function grow(x,y,z,h){
  const near=Math.abs(x)<9&&z>-6
  const points=[],rgb=[],uv=[],tri=[],sprays=[]
  const origin=new V(x,y,z)
  function limb(nodes,r0,r1,edges,segments){
   const spline=new T.CatmullRomCurve3(nodes),frames=spline.computeFrenetFrames(segments,false)
   const phase=rand()*tau,start=points.length/3,len=spline.getLength()
   for(let i=0;i<=segments;i++){
    const t=i/segments,p=spline.getPointAt(t)
    const radius=T.MathUtils.lerp(r0,r1,t**.75)
    for(let j=0;j<=edges;j++){
     const a=tau*j/edges
     const r=radius*(1+.096*Math.sin(a*5+t*3+phase)+.063*Math.sin(a*8-t*2))
     const v=p.clone().addScaledVector(frames.normals[i],Math.cos(a)*r).addScaledVector(frames.binormals[i],Math.sin(a)*r)
     points.push(...v.toArray());uv.push(j/edges,phase+t*len/3)
     const f=(.61+.33*T.MathUtils.smoothstep(v.y,0,2))*(.9+.14*Math.cos(a*5+phase))
     rgb.push(.199*f,.089*f,.047*f)
     if(i&&j){
      const b=start+i*(edges+1)+j
      tri.push(b-edges-2,b-edges-1,b,b-edges-2,b,b-1)
     }
    }
   }
  }
  const bend=rand()*tau
  const trunk=[new V(0,-.14,0),polar(bend,.25,1.15),polar(bend+.71,.47,h*.31),polar(bend+1.8,.64,h*.53),polar(bend+2.5,.88,h*.77)]
  limb(trunk,h*.077,.089,near?24:12,18)
  for(let j=0;j<10;j++){
   const a=j*2.4,r=h*(.109+.087*rand())
   limb([trunk[1].clone().multiplyScalar(.87),polar(a,.42,.46),polar(a+.17,r*.67,.14),polar(a+.33,r,-.12)],.288,.035,9,8)
  }
  const trunkCurve=new T.CatmullRomCurve3(trunk)
  const c=new T.Color([0xe58b19,0xc84214,0xffb526,0xc76118][Math.floor(rand()*4)])
  for(let i=0;i<12;i++){
   const a=i*2.4+bend,base=trunkCurve.getPoint(.31+i*.045)
   const inward=Math.max(0,-Math.sign(x)*Math.sin(a))
   const r=h*(.24+.145*rand())*(1-i*.031)*(1-inward*.24)
   const end=polar(a,r,h*(.49+i*.037+.09*rand()))
   const p=base.clone().lerp(end,.35).add(polar(a-.7,.57,-.21))
   const q=base.clone().lerp(end,.77).add(polar(a+.58,.46,-.41))
   limb([base,p,q,end],h*(.031-.0013*i),.049,near?12:7,10)
   for(let j=0;j<5;j++){
    const tip=end.clone().add(polar(a+j*2.4,.64+rand()*.82,(rand()-.36)*1.48))
    const joint=q.clone().lerp(tip,.58).add(polar(a+.8,.31,.13))
    limb([q,joint,tip],.083,.012,6,5)
    const tint=c.clone().lerp(new T.Color(i<5?0xb6380d:0xffca29),rand()*.82)
    for(let k=0;k<(near?6:3);k++){
     const pos=tip.clone().add(polar(k*2.4,rand()*.78,rand()*.84-.37))
     const scale=.63+rand()*.55
     const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(rand()*1.51-.78,k*2.39,rand()*1.54-.82))
     mat.scale(new V(scale,scale,scale));mat.setPosition(pos)
     sprays.push([mat,tint.clone().multiplyScalar(.68+rand()*.58)])
    }
   }
  }
  const geo=new T.BufferGeometry()
  for(const [name,data,size] of [['position',points,3],['color',rgb,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(data,size))
  geo.setIndex(tri);geo.computeVertexNormals()
  const trunkMesh=new T.Mesh(geo,barkMat),top=new T.InstancedMesh(cluster,gold,sprays.length)
  sprays.forEach(([m,c],i)=>{top.setMatrixAt(i,m);top.setColorAt(i,c)})
  for(const m of [trunkMesh,top]){
   m.castShadow=near||m===trunkMesh;m.receiveShadow=true;m.position.copy(origin);scene.add(m)
  }
 }
}
