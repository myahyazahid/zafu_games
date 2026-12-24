import {unpack} from './village-cast.js'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {precinct} from './ruin-precinct.js'
import {cover} from './mirror-route.mjs'
const {PI,sin,cos,abs}=Math
export async function hall(scene,shade){
 const draw=await precinct(scene,shade,kit=>{
  const {add,block,bar,deck,arch,column,torch,sigil,ring,drum,stone,cube,pane,thorn,rock,paint,fire,trim,bone,dusk,gold,iron,rng}=kit
  const brass=0xc6914e,blue=0x8fdcff
  for(let z=-18;z<=72;z+=6){
   const w=z<0?4:z<26?8.35:7
   for(let j=-2;j<2;j++)deck((j+.5)*w/2,0,z,w/2,6)
   block(0,12,z,w*2+2,1,6.1,dusk)
   if(z>0)arch(0,0,z-3,w,3.58)
   for(const s of [-1,1]){
    if(s>0&&z===-18)continue
    const x=s*w
    block(x+s*.61,5.65,z,1,12,6.05,dusk)
    for(const h of [.16,5.36,5.68,8.4])block(x,h,z,1.1,.29,6.03,bone)
    bar(x-s*.12,2.81,z,.26,4.8,4.2,0x161832)
    for(const r of [1.55,1.76])add(ring,paint,brass,x-s*.36,2.8,z,r,2.23,.65,0,PI/2)
    for(let j=-2;j<=2;j++)add(thorn,fire,blue,x-s*.46,2.84,z+j*.54,.07,1.86-.36*abs(j),.087)
    for(const a of [-1,1])column(x-s*.46,0,z+a*2.3,.28,5.28)
    if(z%12===6||z===-6)torch(x-s*1.71,0,z)
    for(const d of [1,1.3])bar(s*(w-d),.012,z,.056,.019,6,brass)
    for(let i=0;i<11;i++)add(stone,rock,dusk,x-s*(.36+rng()*.71),.05,z+5*rng()-2.5,.115,.083,.164,rng())
   }
  }
  for(const [x,z,r] of cover)column(x,0,z,r,11.6)
  for(const z of [26,0]){
   arch(0,0,z,3.17,3.47)
   for(const s of [-1,1]){
    block(s*5.65,5.47,z,6,11.8,1,dusk)
    for(let i=-5;i<6;i++){
     const h=4.5-abs(i)*.31
     bar(s*4.57+i*.16,6.2-h/2,z+.62,.165,h,.12,abs(i)===5?brass:0x701631)
    }
    sigil(s*4.57,4.35,z+.79,.72)
    torch(s*3.78,0,z+1.54)
   }
   block(0,9,z,6.3,5.48,1,dusk)
  }
  for(let i=0;i<48;i++){
   const a=i*PI/24;if(cos(a)<-.62)continue
   add(thorn,paint,brass,3.09*sin(a),3.23+3.09*cos(a),1.06,.107,i%4?.31:.63,.11,-a)
  }
  for(const r of [2.79,2.96,3.36])add(new T.TorusGeometry(1,.041,6,44,PI*1.44),paint,brass,0,3.23,.91,r,r,1,-PI*.22)
  for(const s of [-1,1]){
   column(s*2.52,0,1.02,.32,1.61)
   for(const h of [.3,1.36,1.57])add(drum,paint,brass,s*2.52,h,1.03,.86,.083,.86)
   for(let z=6;z<=68;z+=12){
    const x=s*(z<26?7.15:5.92)
    for(let i=-4;i<=4;i++){
     const h=3.57-.32*abs(i)
     bar(x,6.05-h*.5,z+2.81+i*.167,.086,h,.172,abs(i)===4?brass:0x681034)
    }
    add(thorn,paint,brass,x-s*.13,4.28,z+2.81,.11,.74,.33)
   }
  }
  for(let i=0;i<72;i++){
   const a=PI*i/36
   for(const r of [4.15,4.46])bar(r*sin(a),.017,13+r*cos(a),r*.089,.021,.052,brass,0,a)
   if(i%3===0)add(thorn,paint,brass,4.27*sin(a),.018,13+4.27*cos(a),.079,.019,i%9?.28:.71,0,a)
  }
  block(0,5,74,16,11,1,dusk)
  block(5,4,-21.45,20,8,1)
  block(9,4,-12.48,10,8,1)
  deck(9,0,-17,10,8);block(14,4,-17,1,8,9,dusk)
  sigil(13.38,2,-17,1)
  for(const z of [-19.6,-14.4])torch(11,0,z)
 })
 const ornament=(await unpack(relics.frame)).scene
 const sideMirrors=new T.Group()
 scene.add(sideMirrors)
 for(const s of [-1,1]){
  const panel=ornament.clone()
  panel.position.set(s*4.57,3.26,1.09);panel.scale.setScalar(5.3)
  panel.traverse(o=>{if(o.isMesh){o.material.side=T.DoubleSide;o.material.roughness=.38}})
  sideMirrors.add(panel)
 }
 const mirror=new Reflector(new T.CircleGeometry(2.84,64),{textureWidth:448,textureHeight:252,multisample:0,color:0x9db8f8,clipBias:.002})
 mirror.position.set(0,3.23,.86);scene.add(mirror)
 // Both side insets sample the same planar pass as the main mirror.
 const glass=new T.MeshBasicMaterial({transparent:true,depthWrite:false})
 glass.onBeforeCompile=shader=>{
  shader.uniforms.reflected=mirror.material.uniforms.tDiffuse
  shader.uniforms.projectMirror=mirror.material.uniforms.textureMatrix
  shader.vertexShader='uniform mat4 projectMirror;varying vec4 projected;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec4 w=modelMatrix*vec4(position,1.);
   projected=projectMirror*vec4(w.x,w.y-3.23,0.,1.);`)
  shader.fragmentShader='uniform sampler2D reflected;varying vec4 projected;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=vec3(.019,.033,.092)+texture2DProj(reflected,projected).rgb*vec3(.35,.52,.77);
   diffuseColor.a=.85;
   #include <opaque_fragment>`)
 }
 const surface=new T.Shape()
 surface.moveTo(-1.11,0);surface.lineTo(1.11,0);surface.lineTo(1.11,2.42)
 surface.absarc(0,2.42,1.11,0,Math.PI,false);surface.closePath()
 const insets=new T.Group();scene.add(insets)
 for(const s of [-1,1]){
  const insert=new T.Mesh(new T.ShapeGeometry(surface,20),glass)
  insert.position.set(s*4.57,1.21,1.246);insets.add(insert)
 }
 const reflect=mirror.onBeforeRender
 mirror.onBeforeRender=function(...args){
  insets.visible=false
  try{reflect.apply(this,args)}finally{insets.visible=true}
 }
 const gate=new T.Group(),cracks=new T.Group();scene.add(gate,cracks)
 const slab=new T.MeshStandardMaterial({color:0x101637,metalness:.45,roughness:.32})
 const line=new T.MeshBasicMaterial({color:0xdceaff})
 for(const s of [-1,1]){
  const leaf=new T.Group();gate.add(leaf);leaf.position.set(s*2.57,0,0)
  const door=new T.Mesh(new T.BoxGeometry(2.59,6.8,.35),slab)
  door.position.set(-s*1.28,3.4,0);leaf.add(door)
  const rim=new T.MeshStandardMaterial({color:0xe4af54,metalness:.55,roughness:.35})
  for(const h of [.41,2.75,5.85]){
   const band=new T.Mesh(new T.BoxGeometry(2.52,.09,.15),rim)
   band.position.set(-s*1.28,h,.21);leaf.add(band)
  }
  for(const w of [.26,2.32]){
   const band=new T.Mesh(new T.BoxGeometry(.07,6.3,.12),rim)
   band.position.set(-s*w,3.24,.22);leaf.add(band)
  }
 }
 const stamp=new T.Object3D()
 const fracture=new T.InstancedMesh(new T.BoxGeometry(),line,55);cracks.add(fracture)
 for(let i=0;i<11;i++){
  let x=0,y=3.23
  for(let j=0;j<5;j++){
   const a=i*2.4+sin(i*9+j*53)*.45,dx=.55*sin(a),dy=.55*cos(a)
   stamp.scale.set(.02-.002*j,.57,.02)
   stamp.position.set(x+dx/2,y+dy/2,.91);stamp.rotation.z=-a;stamp.updateMatrix()
   fracture.setMatrixAt(i*5+j,stamp.matrix);x+=dx;y+=dy
  }
 }
 const shaft=new T.MeshBasicMaterial({map:shade,transparent:true,opacity:.22,color:0x88beff,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false})
 const lightPlanes=new T.InstancedMesh(new T.PlaneGeometry(),shaft,36);scene.add(lightPlanes)
 let count=0
 for(const z of [7,19,34,46,58,69]){
  const s=z%2?-1:1
  for(const d of [0,.63,1.36]){
   stamp.scale.set(1.06,15,1);stamp.position.set(s*4.6,3.47,z+d);stamp.rotation.set(.25,1.18,-s*.38)
   stamp.updateMatrix();lightPlanes.setMatrixAt(count++,stamp.matrix)
   stamp.scale.set(.73,7.86,1);stamp.position.set(s*3.66,.032,z+d-1);stamp.rotation.set(-PI/2,0,1.13)
   stamp.updateMatrix();lightPlanes.setMatrixAt(count++,stamp.matrix)
  }
 }
 const cold=new T.PointLight(0x8bcaff,67,13),warm=new T.PointLight(0xff922e,24,9)
 cold.position.set(0,4,2);scene.add(cold,warm)
 return (s,sun)=>{
  draw(s,sun)
  sideMirrors.visible=s.p.z<32&&s.p.z> -5
  const memory=s.phase==='film'&&s.film>=6&&s.film<23
  mirror.visible=s.p.z<31&&s.stage<3&&!memory
  insets.visible=mirror.visible
  cracks.visible=s.film>=41&&s.stage<3
  gate.visible=!memory
  cracks.scale.setScalar(s.stage<2?T.MathUtils.smoothstep(s.film,41,41.33):1)
  cracks.position.set(0,3.23*(1-cracks.scale.x),.91*(1-cracks.scale.x))
  gate.children.forEach((leaf,i)=>leaf.rotation.y=(i?1:-1)*-1.61*T.MathUtils.smoothstep(s.gate,0,2.3))
  const commander=s.stage===1?s.captain:s.stage===2?s.cast[2]:null
  if(commander&&!commander.hidden&&!memory){
   warm.position.set(commander.x+1.55,3.45,commander.z+1.82)
   warm.intensity=32
  }else {warm.position.set(3.7,2,s.p.z-2);warm.intensity=24}
 }
}
