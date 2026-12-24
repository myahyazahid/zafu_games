import * as T from 'three'

// The strip follows actual blade endpoints. Each side uses a different hue.
export function edge(scene,color){
 const geo=new T.BufferGeometry(),n=12
 const pos=new T.BufferAttribute(new Float32Array(n*6),3)
 const rgb=new T.BufferAttribute(new Float32Array(n*6),3)
 const tris=[]
 for(let i=2;i<n*2;i++)tris.push(i-2,i-1,i)
 geo.setIndex(tris);geo.setAttribute('position',pos);geo.setAttribute('color',rgb)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,depthWrite:false,vertexColors:true,transparent:true,blending:T.AdditiveBlending}))
 mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
 let count=0
 const ages=new Float32Array(n),tint=new T.Color()
 return function update(dt,base,tip,power){
  if(dt<0){count=0;mesh.visible=false;return}
  for(let i=0;i<count;i++)ages[i]+=dt
  while(count&&ages[count-1]>.155)count--
  if(base){
   count=Math.min(count+1,n)
   ages.copyWithin(1,0,n-1);ages[0]=0
   pos.array.copyWithin(6,0,n*6-6)
   base.toArray(pos.array);tip.toArray(pos.array,3)
  }
  mesh.visible=count>1
  if(!mesh.visible)return
  tint.setHex(power?0xffaa38:color)
  for(let i=0;i<count;i++){
   const f=(1-ages[i]/.155)**1.4*(1-i/count)**.68*(color===0x2fe7ff?.43:.8)
   rgb.setXYZ(i*2,tint.r*f*.12,tint.g*f*.12,tint.b*f*.12)
   rgb.setXYZ(i*2+1,tint.r*f*1.6,tint.g*f*1.6,tint.b*f*1.6)
  }
  geo.setDrawRange(0,(count-1)*6);pos.needsUpdate=rgb.needsUpdate=true
 }
}
export function sparks(scene){
 const max=64,mesh=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false}),max)
 mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
 const pool=Array.from({length:max},()=>({life:0,p:new T.Vector3(),v:new T.Vector3(),color:new T.Color()}))
 const dir=new T.Vector3(),o=new T.Object3D(),up=new T.Vector3(0,1,0)
 let cursor=0
 function burst(name,obj,p){
  const block=name==='parry'||name==='perfect'
  if(!block&&!['hit','break','hurt','bind'].includes(name))return
  for(let i=0;i<(block?28:16);i++){
   const s=pool[cursor++%max],a=i*2.4
   s.life=.16+Math.random()*.18
   s.p.set(obj.x,1.16+(obj.y||0),obj.z).lerp(new T.Vector3(p.x,1.26+p.y,p.z),.29)
   s.v.set(Math.sin(a)*4,Math.random()*7-2,Math.cos(a)*4).multiplyScalar(.4+Math.random())
   s.color.setHex(i%4===0?0xfffadd:block?0x63fff8:name==='hurt'?0xff371d:0xffa32f)
  }
 }
 function draw(dt){
  let k=0
  for(const s of pool){
   if((s.life-=dt)<=0)continue
   s.v.y-=dt*14;s.p.addScaledVector(s.v,dt)
   o.position.copy(s.p);o.scale.set(.018,s.life*.5,.018)
   o.quaternion.setFromUnitVectors(up,dir.copy(s.v).normalize());o.updateMatrix()
   mesh.setMatrixAt(k,o.matrix);mesh.setColorAt(k++,s.color)
  }
  mesh.visible=!!k;mesh.count=k
  if(k)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
 return {burst,draw}
}
