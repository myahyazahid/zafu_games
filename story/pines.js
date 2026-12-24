import * as T from 'three'

// One reusable, faceted cedar. Each tier has overlapping, drooping sprays,
// with shaded undersides and lighter tips. No transparent billboard layers.
export function pines(parent,ground,blockers,shade,trail=null){
 let seed=706
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const V=T.Vector3,polar=(a,r,h)=>new V(r*Math.cos(a),h,r*Math.sin(a))
 const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 let points=[],tints=[]
 function triangle(a,b,c,color,light=1){
  points.push(...a.toArray(),...b.toArray(),...c.toArray())
  const tint=new T.Color(color).multiplyScalar(light)
  for(const f of [.47,.8,1.18])tints.push(tint.r*f,tint.g*f,tint.b*f)
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  g.computeVertexNormals();points=[];tints=[]
  return g
 }
 const transform=new T.Object3D()
 function plant(g,list){
  const m=new T.InstancedMesh(g,material,list.length)
  list.forEach(([x,y,z,w,h,tint,rot],i)=>{
   transform.position.set(x,y,z);transform.scale.set(w,h,w);transform.rotation.y=rot
   transform.updateMatrix();m.setMatrixAt(i,transform.matrix);m.setColorAt(i,new T.Color(tint))
  })
  m.receiveShadow=true;parent.add(m)
 }
 for(let i=0;i<11;i++){
  const a=i*6.283/11,b=a+.572
  const foot=polar(a,.34,-.38),other=polar(b,.34,-.38),peak=polar(a,.05,9),tip=polar(b,.05,9)
  triangle(foot,other,peak,i%2?0x745145:0xa17c59);triangle(other,tip,peak,0x84634e)
  triangle(polar(a,1.24,-.14),other,polar(a,.24,1.7),0x74534a)
 }
 for(let i=0;i<57;i++){
  const a=2.4*i,h=3.62+i*.105,r=(9.96-h)*(.28+.155*rand())
  const base=polar(a,.02,h+.4),tip=polar(a,r,h-.46)
  const hue=[0x226358,0x3c7456,0x2a6661,0x537944][i%4]
  for(const s of [-1,1]){
   const edge=polar(a+s*.26,r*.72,h-.37)
   triangle(base,edge,tip,hue)
   for(let j=0;j<4;j++){
    const u=.24+j*.18
    triangle(base.clone().lerp(tip,u),polar(a+s*.25,r*u,h-u),polar(a+s*.27,r*(u+.32),h-.71*rand()-.32),hue,1.27)
   }
  }
 }
 const trees=[],plants=[]
 function tree(x,z,k){
  trees.push([x,ground(x,z)-.16,z,k*(.83+rand()*.4),k,[0xe2f9f7,0xafcde7,0xb7ddd3][trees.length%3],rand()*6])
 }
 if(trail){for(const [x,z,k] of trail)tree(x,z,k)}else{
 for(let j=0;j<51;j++){
  const a=j*2.4,r=16+rand()*4,x=-50+r*Math.cos(a),z=6+r*Math.sin(a)
  if(x>-41&&z>10||z<0&&x>-55)continue
  tree(x,z,.86+rand()*.93)
 }
 for(const s of [-1,1]){
  for(let j=0;j<11;j++)tree(-14-j*2,16+s*(4.18+rand()*.75),.8+rand()*.82)
  for(let j=0;j<13;j++)tree(s*(5.7+rand()*5),13-j*1.84,.88+rand()*.72)
  tree(3.96*s,18.75,1.24)
 }
 }
 plant(geometry(),trees)
 for(let k=0;k<10;k++){
  const a=k*2.4,h=.3+rand()*.58
  const foot=new V(),top=polar(a,.88,h)
  for(const s of [-1,1]){
   triangle(foot,polar(a+s*.12,.53,h*.89),top,0x8d9d37)
   for(let j=1;j<6;j++){
    const t=j*.137,p=polar(a,t*.88,h*t+.092)
    triangle(p,polar(a,t*.88+.13,p.y+.05),polar(a+s*(.61-.38*t),t*.88+.19,p.y+.16),k%2?0x92a438:0x4e9474)
   }
  }
 }
 function fern(x,z,size){
  if(x<-34&&z>14&&z<18)size*=.32
  plants.push([x,ground(x,z)-.045,z,size,size*(.7+rand()*.6),rand()<.22?0xfd913c:0xd4f4cd,rand()*6])
 }
 if(trail){
  for(const [x,z] of trail)for(let j=0;j<6;j++)fern(x+Math.sin(j)*1.04,z+Math.cos(j)*1.04,.36+rand()*.72)
 }else{
 for(const {x,z,r} of blockers)for(let j=0;j<26;j++)fern(x+Math.sin(j)*r*.98,z+Math.cos(j)*r*.98,.34+rand()*.84)
 for(let j=0;j<225;j++){
  const a=rand()*6.28,r=10+rand()*5
  fern(-50+Math.cos(a)*r,6+Math.sin(a)*r,.5+rand()*.82)
 }
 for(const s of [-1,1])for(let j=0;j<83;j++){
  fern(s*(1.72+rand()*2.8),21-rand()*16,.43+rand()*.6)
  fern(-3-rand()*32,16+s*(1.58+rand()*2.4),.24+rand()*.83)
 }
 }
 plant(geometry(),plants)
 // Copper leaves and weathered votives flank the roots outside the dodge lane.
 const litter=[]
 triangle(new V(-.52,0,0),new V(.24,.15,-.29),new V(.7,0,.04),0xffaf39)
 triangle(new V(-.52,0,0),new V(.7,0,.04),new V(.03,.21,.38),0xff8022)
 for(let i=0;i<950;i++){
  const x=i<320?rand()*5-2.5:-60+rand()*24,z=i<320?rand()*12+9:rand()*21-2
  const r=.048+rand()*.115
  const [a,b]=trail?trail[i%trail.length]:[x,z]
  const u=trail?a+(rand()-.5)*5:a,v=trail?b+(rand()-.5)*5:b
  litter.push([u,ground(u,v)+.035,v,r,r,rand()<.4?0x97605b:0xffe9a3,rand()*6])
 }
 plant(geometry(),litter)
 // Contact shading beneath the trees and outcrops.
 const pools=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:shade,opacity:.46,color:0x091926}),trees.length+blockers.length)
 ;[...trees,...blockers.map(o=>[o.x,5,o.z,o.r])].forEach(([x,y,z,r],i)=>{
  transform.position.set(x,ground(x,z)+.042,z);transform.rotation.set(-Math.PI/2,0,0)
  transform.scale.set(5*r,4*r,1);transform.updateMatrix();pools.setMatrixAt(i,transform.matrix)
 })
 parent.add(pools)
}
