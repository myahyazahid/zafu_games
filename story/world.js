import {pines} from './pines.js'
import {landscape} from './landscape.js'
import {makeGrass} from './grass.js'
import {makeGate} from './gate.js'
import {makeBridge} from './bridge.js'
import {scenery} from './scenery.js'
import {makeVillage} from './village.js'
import {villageAssets} from './village-assets.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export async function makeWorld(scene) {
 const assets=villageAssets()
 let seed=5823
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rand=(a,b)=>a+(b-a)*rng(),pick=a=>a[Math.floor(rng()*a.length)]
 const tau=Math.PI*2,V=T.Vector3,C=T.Color
 const low=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
 const solids=[], obstacles=[], trees=[]
 function add(geo,col,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0) {
  const g=geo.index?geo.toNonIndexed():geo.clone()
  g.deleteAttribute('uv');g.deleteAttribute('normal')
  g.scale(sx,sy,sz).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  const co=new C(col),colors=[]
  for(let i=0;i<g.attributes.position.count;i+=3){
   const fac=rand(.91,1.07)
   for(let j=0;j<3;j++)colors.push(co.r*fac,co.g*fac,co.b*fac)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));solids.push(g)
  return g
 }
 function flush(){
  if(!solids.length)return
  const g=mergeGeometries(solids);g.computeVertexNormals()
  const mesh=new T.Mesh(g,low);mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh);solids.length=0
  return mesh
 }
 const ico=new T.IcosahedronGeometry(1,0),ball=new T.IcosahedronGeometry(1,1),box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,8),cone=new T.CylinderGeometry(1,.16,1,8)
 function branch(a,b,thickness,color,ratio=.62){
  const v=b.clone().sub(a),mid=a.clone().addScaledVector(v,.5)
  const q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.clone().normalize())
  const g=new T.CylinderGeometry(thickness*ratio,thickness,v.length(),7).applyQuaternion(q)
  add(g,color,...mid.toArray(),1,1,1)
 }
 function bare(x,y,z,s,grand=false){
  const bark=grand?0x684251:0x604751
  function limb(start,angle,len,r,depth){
   const end=start.clone().add(new V(Math.sin(angle)*len,Math.cos(angle)*len,rand(-.34,.34)*len))
   branch(start,end,r,bark,.61)
   if(!depth)return
   const d=rand(.22,.72)
   limb(end,angle+d,len*rand(.6,.85),r*.62,depth-1)
   limb(end,angle-d,len*rand(.58,.86),r*.64,depth-1)
  }
  const base=new V(x,y-.3,z)
  for(let j=0;j<8;j++){
   const a=tau*j/8
   branch(new V(x,y+s,z),new V(x+Math.sin(a)*s*1.7,y-.2,z+Math.cos(a)*s*1.7),s*.36,bark,.1)
  }
  const fork=new V(x+.1*s,y+1.7*s,z)
  branch(base,fork,.55*s,bark,.52)
  for(const a of [-1.2,-.6,.16,.87,1.3])limb(fork,a,s*rand(1.1,1.6),s*.23,grand?5:2)
 }
 const stones=[0x768e84,0x849e91,0x8fa491,0x59817a]
 scene.background=new C(0xbbe9ee)
 scene.fog=new T.FogExp2(0xc8e0ed,.0125)
 const sky=new T.Mesh(new T.SphereGeometry(174,40,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{t:{value:0},dawn:{value:0}},
  vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 ray; uniform float t,dawn;
  float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 v=normalize(ray);float h=max(0.,v.y);
   vec3 c=mix(vec3(.78,.904,1.),vec3(.165,.435,.795),smoothstep(0.,.49,h));
   vec2 p=v.xz*2.4/(h+.04)+t*.012;
   float f=noise(p)*.55+.26*noise(p*2.2)+.13*noise(p*5.)+.06*noise(p*11.);
   c=mix(c,vec3(1.,.975,.9),smoothstep(.49,.69,f)*smoothstep(.01,.14,h)*.94);
   float l=max(dot(v,normalize(vec3(-.48,.38,-1.))),0.);
   c+=vec3(1.,.75,.38)*(.48*pow(l,12.)+1.3*pow(l,92.)+3.*pow(l,1100.));
   c=mix(c,mix(vec3(1.,.52,.29),vec3(.20,.22,.39),smoothstep(0.,.32,h))+.12*f,dawn*.78);
   float breakLight=max(0.,dot(v,normalize(vec3(.21,.14,-1.))));
   c+=dawn*vec3(1.,.51,.19)*(.76*pow(breakLight,44.)+2.4*pow(breakLight,490.));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }))
 sky.renderOrder=1000;scene.add(sky)
 const sun=new T.DirectionalLight(0xffefce,2.62)
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-23,right:23,bottom:-23,top:23,near:.5,far:95})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.034;sun.shadow.bias=-.00032;sun.shadow.radius=2
 scene.add(sun.target)
 // Village structures share a fixed shadow map. Invalidate only for moving architecture.
 let villageShadow=''
 function sunlight(player,intact){
  const inTown=player.z>22&&Math.abs(player.x)<16
  const woods=!inTown&&player.z>=-8&&player.z<=22&&wave.value<0
  sun.shadow.autoUpdate=!inTown&&!woods
  if(woods){
   const x=player.x<-32?-49:player.x<-12?-23:0
   const stamp=['woods',x,sun.shadow.mapSize.x,village.open].join('/')
   if(stamp!==villageShadow||!sun.shadow.map)sun.shadow.needsUpdate=true
   villageShadow=stamp
   sun.target.position.set(x,5,10);sun.position.set(x-24,41,-6)
   return
  }
  if(inTown){
   const stamp=[intact,village.open,village.roll,sun.shadow.mapSize.x].join('/')
   if(stamp!==villageShadow||!sun.shadow.map)sun.shadow.needsUpdate=true
   villageShadow=stamp
   sun.target.position.set(0,6,39);sun.position.set(-24,42,23)
   return
  }
  villageShadow=''
  const x=Math.round(player.x*2)/2,z=Math.round(player.z*2)/2
  sun.target.position.set(x,6,z);sun.position.set(x-24,42,z-16)
 }
 const fill=new T.HemisphereLight(0xd1eaff,0xacc5bf,1.52)
 scene.add(sun,fill)
 const rim=new T.DirectionalLight(0xfff3d0,.82);rim.position.set(3,6,-9);scene.add(rim)
 // Floating mesas, the World Tree and the distant mountain chain
 function island(x,y,z,r,variant=0){
  const basalt=variant===1
  add(cone,basalt?0x484662:0x785057,x,y-r*.95,z,r,1.86*r,r,0,rand(0,2))
  add(cyl,0x978765,x,y-.16*r,z,r*1.05,.33*r,r*1.05)
  add(cyl,0x749a45,x,y,z,r*1.06,r*.09,r*1.06)
  if(variant===2)island(x+r*.61,y+r*.32,z-r*.22,r*.62)
  for(let j=0;j<10;j++){
   const a=j*tau/10,d=r*rand(.63,.92)
   const u=x+Math.sin(a)*d,v=z+Math.cos(a)*d
   add(basalt?cyl:ico,basalt?0x53516a:pick(stones),u,y-r*.56,v,r*.39,r*rand(.52,basalt?2.5:.83),r*.4,0,a)
   if(!basalt&&j%2===0)branch(new V(u,y-.2*r,v),new V(u+.6,y-r*(.9+.6*Math.sin(a)**2),v),r*.047,0x633e34,.08)
  }
 }
 // Leave the full 16 m arena clear beneath the World Tree.
 island(0,20,-69,8)
 bare(0,20,-69,6.5,true)
 // Braided roots and amber seams on the distant World Tree.
 for(let j=0;j<8;j++){
  const point=t=>new V((2.1+5*Math.exp(-t*.58))*Math.sin(j*.785+t*.24),20+t,-69+(2.1+5*Math.exp(-t*.58))*Math.cos(j*.785+t*.24))
  for(let i=0;i<14;i++)branch(point(i),point(i+1),j%2?1.15:.72,j%2?0xb08b63:0xf5bd5f,.97)
 }
 for(let i=0;i<28;i++){
  const a=i*2.4,r=4+i*.52
  add(ball,i<7?0xebbc44:i%3?0x579942:0x92be52,Math.cos(a)*r,50-r*.72+2*Math.sin(a),-69+Math.sin(a)*r,7,4,6)
 }
 for(let j=0;j<30;j++){
  const a=tau*j/30,d=rand(55,98),x=Math.sin(a)*d,z=20+Math.cos(a)*d
  if((x<-22&&z<38&&z>-25)||Math.abs(x)<28&&z<0)continue
  const r=rand(3,12),y=rand(-13,19)
  island(x,y,z,r,j%3)
  if(j%3===0)bare(x,y,z,r*.22)
  else for(let k=-1;k<=1;k++)add(box,0xb6a18d,x+k*r*.46,y+1,z,r*.24,rand(3,14),r*.25)
 }
 const islands=flush()
 const smooth=T.MathUtils.smoothstep
 const ground=(x,z)=>{
  if(z<-18)return 8+smooth(-z,18,26)
  const plain=4+2*smooth(z,16,53)+4*smooth(16-z,0,28)+1.65*smooth(z,46,54)
  if(z<-8&&x<-12)return T.MathUtils.lerp(plain,x<-28?5+2*smooth(-z,8,11):7,smooth(-x,12,20))
  return T.MathUtils.lerp(plain,5,smooth(-x,15,33))
 }
 const path=(x,z)=>Math.min(Math.abs(x-1.05*Math.sin((z-16)*.17)),x<0?Math.abs(z-16):Infinity)
 const plane=new T.PlaneGeometry(88,126,176,252);plane.rotateX(-Math.PI/2);plane.translate(-26,0,1)
 const color=[],pos=plane.attributes.position
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j),z=pos.getZ(j)
  const drop=Math.max(0,Math.min(
   Math.max(Math.abs(x)-4,-28-z,z+16),
   Math.hypot(x,z+42)-16,
   Math.max(Math.abs(x)-15,z-59,-18-z),
   Math.max(Math.abs(z-16)-5,-x-38,x+12),
   Math.max(Math.abs(x+50)-17,Math.abs(z-6)-17)
  ))
  pos.setY(j,ground(x,z)-drop*5)
  const q=new C(0x265c42).lerp(new C(0x87a84c),.5+.24*Math.sin(x*.81+z*.3)+.18*Math.sin(z*1.3-x*.2))
  if(z<-17)q.lerp(new C(0xb29976),.85)
  q.lerp(new C(0xad805e),smooth(2.4-path(x,z)+rand(-.3,.3),0,1.6))
  if(x<-16)q.lerp(new C(0x554457),smooth(-x,16,37)*(.88+.1*Math.cos(z+x)))
  if(z>21){
   const soot=.5+.26*Math.cos(2*x+z)+.17*Math.sin(3.8*z-x*.42)
   q.lerp(new C(path(x,z)<2.2?0x87614a:0x655051),smooth(z,21,26)*.92)
   q.multiplyScalar(1-soot*.5*smooth(z,21,26))
  }
  q.lerp(new C(0x60505a),Math.min(1,drop))
  q.multiplyScalar(rand(.87,1.04));color.push(q.r,q.g,q.b)
 }
 plane.setAttribute('color',new T.Float32BufferAttribute(color,3));plane.computeVertexNormals()
const floor=new T.MeshLambertMaterial({vertexColors:true})
 const wave={value:-1},land=landscape(scene,wave)
 floor.onBeforeCompile=shader=>{
  shader.uniforms.wave=wave
  shader.vertexShader='uniform float wave;\n'+shader.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   float r=length(position.xz-vec2(-50.,6.));
   if(position.x < -32. && r<wave) vColor=mix(vec3(.018,.105,.055),vec3(.123,.256,.061),.5+.25*sin(position.x)+.25*cos(position.z*1.7));
  `)
 }
 const terrain=new T.Mesh(plane,floor);terrain.renderOrder=-2;terrain.receiveShadow=true;scene.add(terrain)
 function shadow(x,z,size,opacity=.29){
  const m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity,color:0x0c3446}))
  m.rotation.x=-Math.PI/2;m.position.set(x,.012,z);scene.add(m);return m
 }
 const can=document.createElement('canvas');can.width=can.height=96
 const ctx=can.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48)
 grad.addColorStop(0,'white');grad.addColorStop(.5,'#ffffff99');grad.addColorStop(1,'#fff0')
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96)
 const shade=new T.CanvasTexture(can)
 for(const side of [-1,1]){
  for(let i=0;i<75;i++){
   const z=rand(-16,58),x=side*rand(13.9,15.4)
   if(side<0&&(Math.abs(z-16)<5||z<-7))continue
   land.rock(x,ground(x,z)-.48,z,rand(.6,1.8),rand(.5,1.9),1.3)
  }
  for(const z of [-7,3,10,56]){
   const x=side*rand(8,12),y=ground(x,z)
   land.tree(x,y,z,rand(1.36,1.94),z===42||z===10||z===56,false,branch)
   trees.push({x,z});obstacles.push({x,z,r:1.1})
  }
  for(const z of [-14,-5,15]){
   const x=side*(z===-14?4.1:rand(4.8,6.7)),y=ground(x,z),h=z===-14?6.2:rand(1.4,4.7)
   if(side<0&&z===15)continue
   obstacles.push({x,z,r:1.28})
   for(const [dy,width,height,col] of [[0,1.9,.6,0x887669],[.42,1.6,.3,0xe3c591],[h/2,1.22,h,0xc6b398],[h-.17,1.43,.2,0x907043],[h+.2,1.78,.55,0xe6d6b9]]){
    add(box,col,x,y+dy,z,width,height,width)
   }
   add(box,0x22605b,x,y+h/2,z+.62,.78,h-.6,.05)
   for(const sign of [-1,1])add(box,0xc89239,x+.37*sign,y+h/2,z+.66,.06,h-.6,.06)
   for(const k of [-1,0,1])add(ico,0xffce72,x+.21*k,y+h*.56+(k?0:.23),z+.72,.115,.31,.09,0,0,-k*.79)
  }
 }
 for(let i=0;i<180;i++){
  const z=rand(-12,55),x=rand(-2,2)
  if(z<22&&path(x,z)<1.5)add(cyl,pick([0xcab28c,0xc7a780,0xd3b995]),x,ground(x,z),z,.35,.035,.24,0,z)
 }
 const outerPath=flush()
 add(box,0x65525a,0,10.9,-14.9,8,6,1.6)
 add(cyl,0x65525a,0,13.8,-14.9,3.9,1.6,3.9,Math.PI/2)
 for(let i=0;i<48;i++){
  const a=i*tau/48
  add(box,i%4?0x257069:0xd6a34c,3.48*Math.cos(a),11.65+3.48*Math.sin(a),-14.02,.22,.46,.21,0,0,a)
 }
 const door=flush()
 for(let i=0;i<17;i++){
  const a=(i+.5)*Math.PI/17
  add(box,i===8?0xd9ac63:0xc6b395,4.08*Math.cos(a),13.75+4.08*Math.sin(a),-14.3,1,.78,1.7,0,0,a)
  add(box,0x21605a,4.14*Math.cos(a),13.75+4.14*Math.sin(a),-13.43,.4,.75,.1,0,0,a)
  add(box,0xdba346,4.44*Math.cos(a),13.75+4.44*Math.sin(a),-13.4,.11,.84,.12,0,0,a)
 }
 add(box,0x775032,0,17.74,-13.35,1.9,1.8,.5)
 for(const k of [-1,0,1])add(ico,0xffce61,k*.49,17.57+(k?0:.42),-13,.28,.66,.15,0,0,-k*.84)
 for(const side of [-1,1]){
  add(box,0x968372,side*10,10,-14.9,11,5.4,2.3)
  for(let i=0;i<9;i++)add(ico,pick(stones),side*(5+i*1.27),12.6,-14.9,1.45,rand(.7,2),1.3)
 }
 const ramparts=flush()
 // Whispering Forest. Leave a clear entrance on the eastern edge.
 const blockers=[]

 for(let j=0;j<36;j++){
  const a=tau*j/36,x=-50+16*Math.cos(a),z=6+16*Math.sin(a)
  // Keep the northern trail and the side view of the jump clear.
  if((x>-43&&z>9)||(z<1&&x>-55))continue
  const s=rand(1.2,2.4)
  bare(x,5,z,s*.83)
  trees.push({x,z})
  land.tree(x,5,z,s,j%5===0||j%5===1,true,branch)
  for(let k=0;k<6;k++)land.rock(x+rand(-2,2),5,z+rand(-2,2),1.4,rand(.6,2.6),1.4)
 }
 for(const [x,z,r] of [[-42,12,1.7],[-47,3,1.45],[-55,11,1.68],[-56,0,1.4],[-39,3,1.3]]){
  const ob={x,z,r:r+.35,h:3.4}
  obstacles.push(ob);blockers.push(ob)
  land.rock(x,5.84,z,r,2.37,r)
  land.rock(x+r*.62,5.31,z+r*.52,.56*r,.86,.48*r)
 }
 for(const [x,z] of [[-42,5],[-58,6],[-50,16]]){
  for(let j=0;j<9;j++){
   const a=j*tau/9,dx=Math.sin(a),dz=Math.cos(a)
   const knee=new V(x+dx*.9,5+rand(.45,1.45),z+dz*.9)
   branch(new V(x+dx*2,5,z+dz*2),knee,.24,0x341d37)
   const point=new V(x+dx*.62,6.36,z+dz*.62)
   branch(knee,point,.16,0x512754,.08)
   for(let k=0;k<4;k++){
    const bud=knee.clone().lerp(point,k*.22)
    branch(bud,bud.clone().add(new V(dx*.23,.29+.09*k,dz*.23)),.09,0xa25694,.018)
   }
  }
 }
 for(let j=0;j<34;j++){
  const x=-14-j*.63,z=16+Math.sin(j*.3)*.55
  add(ico,0xffcc65,x,ground(x,z)+.14,z,.23,.04,.09,0,j*.4)
 }
 for(let j=0;j<280;j++){
  const a=rng()*tau,r=rand(11,16),x=-50+Math.sin(a)*r,z=6+Math.cos(a)*r
  if((x>-43&&z>10)||(z<0&&Math.abs(x+50)<3))continue
  add(ico,pick([0x58445c,0x342b46,0x70616b]),x,5,z,.54,rand(.24,.76),.5)
 }
 const forestLayer=new T.Group()
 forestLayer.add(flush())
 scene.add(forestLayer)
 const grove=land.finish(forestLayer)
 const woods=new T.Group();forestLayer.add(woods);pines(woods,ground,blockers,shade)
 function restore(radius){
  if(radius===wave.value)return
  wave.value=radius;grove.restore(radius)
 }
 const gate=makeGate(scene,door)
 const bridge=makeBridge(scene,ground,add,branch,flush,box,ico,cyl)
 const flowers=new T.InstancedMesh(ico,new T.MeshBasicMaterial({color:0xfffcf3}),1100)
 const stamp=new T.Object3D()
 flowers.count=0
 for(let i=0;i<210;i++){
  const z=52-i*.305,x=1.05*Math.sin((z-16)*.17)+rand(-.34,.34)
  for(let j=0;j<5;j++){
   const a=j*tau/5
   stamp.position.set(x+.093*Math.sin(a),ground(x,z)+.13,z+.093*Math.cos(a))
   stamp.rotation.set(-.34,a,0,'YXZ');stamp.scale.set(.077,.041,.133)
   stamp.updateMatrix();flowers.setMatrixAt(flowers.count++,stamp.matrix)
  }
 }
 scene.add(flowers)
 const grass=makeGrass(forestLayer,ground,path,wave)
 const [kit]=await Promise.all([assets,scenery(forestLayer,ground,shade,trees,land.stone)])
 // Plane rows run from z=-62 to z=64. Keep the forest restoration shader intact.
 const start=(22+62)*2*176*6
 plane.addGroup(0,start,0);plane.addGroup(start,plane.index.count-start,1)
 for(let i=0;i<pos.count;i++)if(pos.getZ(i)>=22){
  plane.attributes.uv.setXY(i,pos.getX(i)/4.3,pos.getZ(i)/4.3)
  const tint=plane.attributes.color
  tint.setXYZ(i,.43+2.6*tint.getX(i),.39+3.2*tint.getY(i),.36+4*tint.getZ(i))
 }
 terrain.material=[floor,kit.materials.road]
 // World-space ground grain reuses existing village stone. Preserve the restoration wave.
 floor.map=kit.materials.stone.map
 for(let i=0;i<pos.count;i++)if(pos.getZ(i)<22)plane.attributes.uv.setXY(i,pos.getX(i)/5,pos.getZ(i)/5)
 const baseCompile=floor.onBeforeCompile
 floor.onBeforeCompile=shader=>{
  baseCompile(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 forestUV=vMapUv+vec2(sin(vMapUv.y*4.2),cos(vMapUv.x*3.1))*.084;
   vec3 grain=texture2D(map,forestUV).rgb;
   vec3 grit=texture2D(map,forestUV*5.5+vMapUv.yx*1.84).rgb;
   diffuseColor.rgb*=vec3(.46,.53,.64)+grain*1.25+grit*1.73;
  `)
 }
 const village=await makeVillage(scene,ground,shade,{add,branch,flush,box,ico,cyl},kit)
 const dust=new T.BufferGeometry(),dustPos=[]
 for(let i=0;i<280;i++)dustPos.push(rand(-16,16),rand(5,11),rand(-14,58))
 dust.setAttribute('position',new T.Float32BufferAttribute(dustPos,3))
 const sparks=new T.Points(dust,new T.PointsMaterial({map:shade,size:.085,color:0xfff1ad,transparent:true,opacity:.83,depthWrite:false,blending:T.AdditiveBlending}))
 scene.add(sparks)
 function quality(low){
  const size=low?768:1536
  if(sun.shadow.mapSize.x!==size){
   sun.shadow.mapSize.set(size,size)
   sun.shadow.map?.dispose();sun.shadow.map=null
  }
  grove.quality(low);grass.quality(low);dust.setDrawRange(0,low?95:280)
 }
 return {ashlar:kit.materials.stone.map,village,bridge,blockers,restore,flowers,ground,gate,shade,shadow,obstacles,trees,quality,
 update(t,cam,player,intact=false,prison=false,mirror=false){
  islands.visible=!(mirror&&player.z<=-26)
  ramparts.visible=!mirror
  const dawn=smooth(player.z,20,32)
  sky.material.uniforms.dawn.value=dawn
  scene.fog.density=.0125+(intact?.006:.009)*dawn
  sun.color.setHex(0xffefce).lerp(new C(intact?0xffb25d:0xffc496),dawn)
  sun.intensity=2.62+dawn*(intact?1.1:.39)
  fill.intensity=1.52-dawn*(intact?.11:.42);rim.intensity=.82-.39*dawn
  scene.fog.color.setRGB(.58+(intact?.16:-.35)*dawn,.745-(intact?.36:.45)*dawn,.847-(intact?.59:.42)*dawn)
  const dusk=(1-smooth(player.z,17,23))*smooth(player.z,-15,-6)
  woods.visible=dusk>0
  scene.fog.density+=dusk*.023
  scene.fog.color.lerp(new C(0x88adc5),dusk)
  fill.intensity-=.69*dusk
  fill.color.setHex(0xd1eaff).lerp(new C(0x88c4ff),dusk)
  sun.color.lerp(new C(0xffc78b),dusk)
  sun.intensity+=.64*dusk
  if(player.x<-17&&player.z<-6){
   const mist=smooth(-player.z,6,12)*smooth(-player.x,17,24)
   scene.fog.color.lerp(new C(0x7193ac),mist)
   scene.fog.density+=.034*mist
   fill.intensity-=.58*mist
   scene.fog.color.lerp(new C(0x58768b),mist*.59)
   sun.color.lerp(new C(0xffbd79),mist)
  }
  sunlight(player,intact);sky.position.copy(cam.position);sky.material.uniforms.t.value=t
  forestLayer.visible=!prison&&(player.z<26||village.open>0||Math.abs(player.x)>7)
  terrain.visible=outerPath.visible=!prison
  if(prison){scene.fog.color.setHex(0x586786);scene.fog.density=.047}
  if(mirror&&player.z<=-26){scene.fog.color.setHex(0x432d68);scene.fog.density=.016;sun.color.setHex(0xffd2ae);fill.color.setHex(0xafa6ff)}
  plane.setDrawRange(forestLayer.visible?0:start,Infinity)
  if(forestLayer.visible)grass.update(t,cam,player)
  sparks.position.x=Math.sin(t*.3);sparks.position.y=.15*Math.sin(t)
 }}
}
