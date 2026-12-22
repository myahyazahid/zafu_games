import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {sin,cos,PI}=Math
export function ridge(scene){
 let seed=719
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const v=T.Vector3
 scene.fog=new T.FogExp2(0xf0a080,.019)
 const sky=new T.Mesh(new T.SphereGeometry(175,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;
 void main(){
 vec3 d=normalize(dir);float h=d.y;
 float s=distance(d,normalize(vec3(.29,.151,-1.)));
 vec3 c=mix(vec3(1.,.46,.22),vec3(.20,.18,.31),smoothstep(.01,.32,h));
 c=mix(c,vec3(.022,.056,.14),smoothstep(.30,.72,h));
 c+=vec3(1.,.48,.11)*exp(-s*5.)+vec3(1.,.95,.63)*(1.-smoothstep(.047,.049,s));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 scene.add(sky)
 const parts=[],cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(),cone=new T.ConeGeometry(1,1,7)
 function put(g,c,x,y,z,w,h,d,a=0,b=0,f=0){
  const m=g.index?g.toNonIndexed():g.clone()
  m.deleteAttribute('uv');m.scale(w,h,d).rotateX(a).rotateZ(f).rotateY(b).translate(x,y,z)
  const color=new T.Color(c).multiplyScalar(.76+.32*r()),data=[]
  for(let i=0;i<m.attributes.position.count;i++)data.push(color.r,color.g,color.b)
  m.setAttribute('color',new T.Float32BufferAttribute(data,3));parts.push(m)
 }
 const box=(...a)=>put(cube,...a)
 function flush(){
  const geo=mergeGeometries(parts);parts.forEach(g=>g.dispose());parts.length=0
  const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}))
  scene.add(m);return m
 }
 // Overlapping silhouettes beyond the valley
 for(let j=0;j<3;j++){
  const p=[],z=-84+j*17
  for(let i=-90;i<=90;i++){
   const y=(8-j*4)+sin(i*.21+j*3)*2+sin(i*.065+2*j)*4+r()*1.5
   p.push(i,-20,z,i,y,z)
  }
  const g=new T.BufferGeometry(),idx=[]
  for(let i=0;i<p.length/3-2;i+=2)idx.push(i,i+1,i+2,i+2,i+1,i+3)
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx)
  const range=new T.Mesh(g,new T.MeshBasicMaterial({color:[0xd88876,0x985e65,0x63495c][j],side:T.DoubleSide,fog:false}))
  scene.add(range)
  const reverse=range.clone();reverse.rotation.y=PI;reverse.scale.y=1.85;scene.add(reverse)
 }
 const dark=0x302934,wood=0x583535
 box(0x514040,0,-7,-24,100,2,60)
 for(let i=0;i<270;i++){
  let x=r()*72-36,z=-11-r()*36
  if(Math.abs(x)<14&&z>-33)continue
  let h=3+r()*8
  box(dark,x,-6+h*.38,z,.22,h*.76,.22)
  for(let j=0;j<3;j++)put(cone,0x18323b,x,-6+h*(.49+j*.18),z,h*(.23-.04*j),h*.54,h*(.23-.04*j))
 }
 function cottage(x,z,a){
  const y=-4.55
  box(0xae7150,x,y,z,3.65,3,3,0,a)
  for(let k of [-1,1]){
   box(dark,x+k*cos(a),y+2,z-k*sin(a),2.85,.26,3.8,0,a,-k*.64)
   box(wood,x+k*1.69*cos(a)+1.53*sin(a),y,z-k*1.69*sin(a)+1.53*cos(a),.16,3,.2,0,a)
   box(0xff9b3c,x+k*.85*cos(a)+1.53*sin(a),y+.1,z-k*.85*sin(a)+1.53*cos(a),.55,.72,.1,0,a)
  }
  box(wood,x+.75,y+2.5,z,.46,2,.54)
 }
 for(let j=0;j<4;j++)for(let i=-3;i<=3;i++)if(i!==0)cottage(i*4.9+r()-.5,-12-j*5-r()*2,r()-.5)
 // Cracked bell tower, an exposed bell and a half collapsed roof
 const tower=parts.length
 box(0x795760,0,-1.3,-23,3.7,9.5,3.6)
 for(let y of [-2,2.8,3.35])box(dark,0,y,-23,4,.26,4)
 for(let x of [-1.55,1.55])for(let z of [-24.5,-21.5])box(wood,x,4.9,z,.42,x<0?4:3.3,.42,0,0,-.046)
 box(dark,0,6.57,-23,4.25,.43,4.15,0,0,-.19)
 put(cone,dark,-.95,7.53,-23,1.95,2.5,2,.12,.1,.48)
 box(wood,1.4,7.05,-23,.18,2.64,.18,0,0,-.68)
 put(new T.CylinderGeometry(.45,.8,1,12),0x9f6030,0,4.92,-23,1,1.37,1,0,0,.18)
 box(wood,0,5.99,-23,.11,1,.14)
 for(let j=0;j<4;j++)box(dark,0,2.45-j*.86,-23,.17,.97,3.7,0,0,j%2?.48:-.43)
 for(const x of [-1.6,1.6]){
  box(wood,x,-.53,-21.2,.26,6.7,.31)
  box(dark,x*.6,1.65,-21.18,.35,1.1,.1)
  box(wood,x*.54,3.98,-21.5,.15,2.3,.16,0,0,-Math.sign(x)*.83)
 }
 for(let j=0;j<9;j++)box(0x574251,1.34*(-1)**j,2.41-j*.57,-21.17,.44,.21,.21)
 parts.slice(tower).forEach(g=>g.scale(.86,.78,1).translate(1.4,-.8,-2))
 box(0x292833,0,-1.1,2,34,2.16,10)
 for(let i=0;i<145;i++){
  const x=r()*20-10,z=r()*9-3
  if(x*x+z*z<1.7)continue
  let s=.08+r()*.53
  put(rock,0x47414a,x,-.12,z,s,s*.68,s*.8,r(),r())
 }
 for(let i=0;i<1200;i++){
  const x=r()*16-8,z=r()*8-3.1
  if(Math.abs(x)<1.15+r()*.7)continue
  const h=.12+r()*.54
  put(new T.ConeGeometry(1,1,3),r()<.23?0xc28543:0x766044,x,h*.4,z,.032,h,.026,.2,0,.12+r()*.55)
 }
 // Dense tree line across the reverse angle
 for(let i=0;i<175;i++){
  const x=r()*85-52,z=9+r()*23,h=2+r()*7+Math.abs(x)*.12
  box(dark,x,h*.35-4,z,.17,h+5,.17)
  for(let k=0;k<4;k++)put(cone,k%2?0x292637:0x342736,x,h*(.48+.15*k)-2,z,h*(.23-k*.036),h*.46,h*(.23-k*.036))
 }
 box(0x442f35,0,-3.55,22,110,5.8,31)
 // Broken cart on the left
 for(let i=0;i<6;i++)box(wood,-2.35,.15+i*.13,-.65,1.65,.12,1.15,.12,.24,.16)
 for(let i=0;i<3;i++)box(wood,-1.8+i*.27,.12,-1.22,.14,.15,2.8,.07,.32+i*.15)
 flush()
 const wheel=new T.Group()
 for(let i=0;i<6;i++)box(wood,0,0,0,1.12,.055,.075,0,0,i*PI/6)
 put(new T.TorusGeometry(.58,.064,6,32),0x3e2e32,0,0,0,1,1,1)
 put(new T.CylinderGeometry(.125,.145,.25,10),wood,0,0,0,1,1,1,PI/2)
 const spokes=flush();wheel.add(spokes);scene.add(wheel);wheel.position.set(-1.52,.67,-.31);wheel.rotation.y=.96
 const map=document.createElement('canvas');map.width=map.height=128
 const ctx=map.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'white');grad.addColorStop(.48,'#ffffff96');grad.addColorStop(1,'#ffffff00')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(map)
 function puff(c,o,bright=false){
  const s=new T.Sprite(new T.SpriteMaterial({map:tex,color:c,opacity:o,transparent:true,depthWrite:false,fog:false,blending:bright?T.AdditiveBlending:T.NormalBlending}))
  scene.add(s);return s
 }
 const smoke=[],fires=[]
 for(const [x,z] of [[-5,-14],[6,-18],[-11,-24],[10,-12],[1,-26]]){
  for(let i=0;i<20;i++)smoke.push({s:puff(i%3?0x392939:0x724748,.4),x,z,i:i/20+r()*.03})
  for(let i=0;i<15;i++)fires.push({s:puff(i%3?0xff590b:0xffaf32,.84,true),x:x+r()*2-1,z:z+r(),i:r()*9})
 }
 for(let i=0;i<36;i++){
  let s=puff(0xfdb67b,.14,true)
  s.position.set(r()*60-36,r()*2,8+r()*11);s.scale.set(12,3,1)
 }
 const ash=Array.from({length:180},()=>({s:puff(r()<.4?0xff8531:0xffdeb1,.79,true),x:r()*16,y:r()*6,z:r()*13-9,v:r()}))
 const shadow=new T.Mesh(new T.PlaneGeometry(2.5,1.45),new T.MeshBasicMaterial({map:tex,color:0x080614,transparent:true,depthWrite:false}))
 shadow.rotation.x=-PI/2;shadow.position.y=.012;scene.add(shadow)
 return t=>{
  spokes.rotation.z=1.7*(1-Math.exp(-t*.52))*3.4
  for(const {s,x,z,i} of smoke){
   let u=(i+t*.076)%1
   s.position.set(x+u*u*6+sin(12*u+i*7)*.52,-2.6+u*13,z)
   s.scale.setScalar(2.2+u*6);s.material.opacity=.52*(1-u)
  }
  for(const {s,x,z,i} of fires){
   let u=(i+t*(.55+i*.04))%1
   s.position.set(x+u*.3,-3+u*2.7,z);s.scale.set(1.7-u,3-u,1);s.material.opacity=.95*(1-u)
  }
  for(const {s,x,y,z,v} of ash){
   s.position.set((x+t*(.36+v*.43))%16-8,(y+t*.16+sin(t+v*15)*.08)%6,z)
   s.scale.setScalar(.012+v*.038);s.material.opacity=.45+.38*sin(x*5+t*2)
  }
 }
}
