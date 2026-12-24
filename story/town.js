import {bytesOf} from './bytes.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {grove} from '../cinematic-v2/grove.js'
import {architecture} from '../cinematic-v2/architecture.js'
import {inflateSync} from 'three/addons/libs/fflate.module.js'
import crownData from '../cinematic-v2/crown.glb'

export async function town(root,ground,shade,materials,wall,yard=false){
 const clock={value:0},trunks=new T.Group(),safe=new T.Group(),ruin=new T.Group(),front=new T.Group()
 root.add(trunks,safe,ruin,front)
 const [tree,{scene:crown}]=await Promise.all([grove(trunks,clock),new GLTFLoader().parseAsync(inflateSync(bytesOf(crownData)).buffer,'')])
 const tx=5.35,tz=25,ty=ground(tx,tz)
 const steeple=new T.Group();root.add(steeple);steeple.add(crown)
 steeple.position.set(tx,ty+7.82,tz);crown.rotation.y=.39;crown.scale.setScalar(.87)
 crown.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material.metalness=.13}})
 const V=T.Vector3,pi=Math.PI,stamp=new T.Object3D(),cube=new T.BoxGeometry(),block=new RoundedBoxGeometry(1,1,1,1,.07)
 const boards=cube.clone(),ashlar=cube.clone(),tiles=cube.clone(),pane=cube.clone(),round=new T.IcosahedronGeometry(1,1),rock=new T.IcosahedronGeometry(1,0)
 const metal=0x302936,timber=0x603b2c,brass=0xdfa85b
 const finish=new Map([[block,materials.stone],[boards,materials.wood],[ashlar,materials.stone],[tiles,materials.roof]])
 // Only the original village meshes have per-vertex paint. These use instance tint.
 for(const [g,source] of finish){
  const mat=source.clone();mat.vertexColors=false;finish.set(g,mat)
 }
 const palettes=[]
 let lastIntact
 const plain=new T.MeshLambertMaterial()
 const glass=new T.MeshBasicMaterial({color:new T.Color(3.1,1.66,.8)})
 let groups=new Map(),parent=root,height=0,seed=27559
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function put(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(g===cube&&c===timber)g=boards
  stamp.position.set(x,y+height,z);stamp.scale.set(w,h,d)
  if(rx?.isQuaternion)stamp.quaternion.copy(rx)
  else stamp.rotation.set(rx,ry,rz,'YXZ')
  stamp.updateMatrix()
  const tint=new T.Color(c)
  if(finish.has(g))tint.multiplyScalar(g===boards?3.5:1.8)
  if(!groups.has(g))groups.set(g,[])
  groups.get(g).push([stamp.matrix.clone(),tint])
 }
 function batch(next){
  for(const [g,list] of groups){
   const m=new T.InstancedMesh(g,g===pane?glass:finish.get(g)||plain,list.length)
   list.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
   if(parent===root||parent===front){
    const warm=m.instanceColor.array.slice(),scorched=warm.slice()
    list.forEach(([matrix],i)=>{
     const [x,y,z]=matrix.elements.slice(12,15)
     const burn=Math.max(0,1-Math.abs(z-(x<0?36:49))/8)
     const shade=g===pane?(y>ground(x,z)+3?.14:.76):.76-.46*burn
     scorched[i*3]*=shade;scorched[i*3+1]*=shade*.88;scorched[i*3+2]*=shade*.79
    })
    palettes.push({m,warm,scorched})
   }
   m.receiveShadow=true;m.castShadow=g!==pane;parent.add(m)
  }
  groups=new Map();parent=next;height=0
 }
 function beam(a,b,r,c,g=cube){
  const p=new V(...a),q=new V(...b),v=q.clone().sub(p)
  put(g,c,...p.lerp(q,.5).toArray(),r,v.length(),r,new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()))
 }
 function glow(x,y,z,size,opacity){
  const halo=new T.Sprite(new T.SpriteMaterial({map:shade,color:0xff8d32,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  halo.position.set(x,y+height,z);halo.scale.setScalar(size);parent.add(halo)
 }
 const craft=architecture({put,beam,cube,block,boards,ashlar,pane,rock,round,glow,timber,metal,brass,tiles})
 height=ty;craft.sanctuary(tx,tz)
 height=0
 for(const s of [-1,1]){
  for(const [x,z,h] of [[4.78,51.5,8.1],[5.37,37.85,7.3],[5.35,31.42,5.9],[9.8,23.9,10.2],[12.3,46,11.2]]){
   const trunk=yard&&s<0&&z===31.42?-10.52:x*s
   tree(trunk,ground(trunk,z)-.08,z,h*(1+.08*s));wall(trunk,z,.68,.73)
  }
  for(const [i,z] of [28,35,42,49].entries()){
   const x=s*(yard&&s<0&&i<2?13:i===2?10:8.8),u=x-s*2.9
   height=ground(x,z)
   const h=4.95+.27*Math.cos(z)
   if(i!==2)craft.shop(x,z,5.8,h,5.4)
   put(ashlar,0xbb9a77,u,3.95,z,.21,2.64,5.36)
   for(const y of [2.68,5.06])put(boards,timber,u, y,z,.4,.21,5.9)
   for(const a of [-1,1]){
    put(boards,timber,u,3.89,z+a*2.56,.4,2.48,.2)
    put(boards,timber,u-s*.16,3.95,z+a*1.36,.16,1.45,1.18)
    for(const b of [-1,1]){
     put(pane,0xff8929,u-s*.27,3.98,z+a*1.36+b*.23,.061,1.16,.37)
     put(boards,timber,u-s*.32,3.99,z+a*1.36+b*.64,.095,1.29,.17)
    }
    beam([u-s*.14,2.69,z],[u-s*.14,5.1,z+a*2.49],.14,timber)
    put(ashlar,0xa68873,x,3.87,z+a*2.59,5.84,2.48,.23)
    for(let j=0;j<10;j++)put(boards,0x895435,x,5.16+.202*j,z+a*2.6,5.78-.548*j,.207,.19)
    beam([x,7.37,z+a*2.75],[u,5.12,z+a*2.75],.21,timber)
   }
  }
  height=0
  for(const z of [25.9,30,38.6,44.7,50.1]){
   const x=s*(z>37&&z<46?5.73:3.54),y=ground(x,z)
   if(z>37&&z<46||yard&&s===-1&&z===30)continue
   wall(x,z,.34,.34)
   put(block,0x907660,x,y+.29,z,.48,.67,.48)
   put(cube,metal,x,y+1.46,z,.129,2.1,.129)
   for(const h of [1.9,2.47])put(cube,brass,x,y+h,z,.4,.067,.4)
   put(pane,0xffb54a,x,y+2.18,z,.31,.52,.31)
   for(const a of [-1,1])for(const b of [-1,1])put(cube,metal,x+a*.16,y+2.18,z+b*.16,.042,.55,.042)
   for(let j=0;j<4;j++){
    const a=j*pi/2,dx=Math.sin(a),dz=Math.cos(a)
    for(const sign of [-1,1]){
     beam([x+dx*.17,y+1.94,z+dz*.17],[x+dx*.17+sign*.15*dz,y+2.18,z+dz*.17-sign*.15*dx],.018,metal)
     beam([x+dx*.17,y+2.42,z+dz*.17],[x+dx*.17+sign*.15*dz,y+2.18,z+dz*.17-sign*.15*dx],.018,metal)
    }
    beam([x+dx*.24,y+2.52,z+dz*.24],[x,y+2.81,z],.036,brass)
   }
   for(let j=0;j<5;j++)put(cube,j===0?metal:0x58413c,x,y+2.52+j*.052,z,.45-.084*j,.069,.45-.084*j)
   put(rock,brass,x,y+2.84,z,.063,.145,.063)
   for(const [h,w] of [[.66,.24],[.76,.17],[1.64,.18],[1.79,.25],[1.86,.34]])put(cube,brass,x,y+h,z,w,.042,w)
   put(pane,0xfffcac,x,y+2.18,z,.087,.38,.317)
   glow(x,y+2.18,z,2.12,.33)
  }
 }
 // Collapse the central leaf fold into a quad for the gameplay camera.
 const simplified=new Map()
 for(const m of trunks.children){
  if(!m.isInstancedMesh)continue
  if(!simplified.has(m.geometry)){
   const g=m.geometry.clone(),idx=[]
   for(let i=0;i<g.attributes.position.count;i+=10)idx.push(i,i+1,i+3,i,i+3,i+4)
   g.setIndex(idx);simplified.set(m.geometry,g)
  }
  m.geometry=simplified.get(m.geometry)
  // Preserve the spread across the crown by taking alternating sprays.
  for(let j=0;j<Math.floor(m.count/2);j++){
   m.instanceMatrix.copyAt(j,m.instanceMatrix,j*2)
   m.instanceColor.copyAt(j,m.instanceColor,j*2)
  }
  m.count=Math.floor(m.count/2)
 }
 // Vary the paving with chipped, displaced margins and autumn litter.
 for(let i=0;i<70;i++){
  const z=23+i*.48
  if(z>37.5&&z<49)continue
  for(const s of [-1,1]){
   const x=s*(2.37+Math.sin(z*.55)*.23)
   put(block,0x978777,x,ground(x,z),z,.37,.19+.084*rnd(),.454,-.064,rnd()*.07)
  }
 }
 for(let j=0;j<830;j++){
  const x=(rnd()-.5)*11.2,z=23+rnd()*32
  put(rock,[0xda7712,0x9e3513,0xffc346,0x643b24][j%4],x,ground(x,z)+.034,z,.056,.012,.109,-.09,6*rnd())
 }
 // Folded leaves in one batch, clustered along the stone margins.
 const leaves=[],paint=[]
 let state=345
 const sample=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 function spray(x,y,z,r){
  for(let k=0;k<14;k++){
   const theta=k*2.4,l=r*(.38+sample()*.8),h=r*(.18+.91*sample())
   const d=new V(Math.sin(theta),0,Math.cos(theta)),w=new V(d.z,0,-d.x)
   const root=new V(x,y,z),tip=root.clone().addScaledVector(d,l);tip.y+=h
   const mid=root.clone().lerp(tip,.55);mid.y+=l*.24
   const color=new T.Color([0x718248,0x385452,0x85853d,0xb7712a,0x405f43][k%5])
   for(const side of [-1,1]){
    const edge=mid.clone().addScaledVector(w,side*l*.135);edge.y-=l*.066
    for(const v of [root,edge,mid,mid,edge,tip]){
     leaves.push(...v.toArray())
     paint.push(...color.clone().multiplyScalar(v===root?.15:v===tip?1.62:side===1?.92:.59).toArray())
    }
   }
  }
 }
 for(const side of [-1,1]){
  for(let j=0;j<134;j++){
   const z=24+sample()*31,x=side*(2.87+sample()*2.46)
   if(z>38&&z<45.5||z>46&&z<49)continue
   spray(x,ground(x,z)-.044,z,.16+.58*sample())
  }
  for(let i=0;i<9;i++)for(let j=0;j<6+i%5;j++)
   spray(side*(5.29-i*.24+.09*Math.sin(j)),3.24+ground(0,46)-j*(.07+.08*sample()),46.64,.11+sample()*.13)
 }
 // Broad basal fans are interleaved with fine, warm seed stems.
 for(const side of [-1,1])for(let j=0;j<170;j++){
  const z=24+sample()*31,x=side*(2.83+sample()*1.65),y=ground(x,z)
  if(z>38&&z<49)continue
  const end=x+.22*sample()-.11,h=y+.19+.49*sample()
  beam([x,y,z],[end,h,z+.04],.009,0x8b7548)
  put(rock,j%3?0xdb9633:0xffcd73,end,h,z+.04,.027,.065,.027,0,0,(x-end)*3)
 }
 const greenery=new T.BufferGeometry()
 greenery.setAttribute('position',new T.Float32BufferAttribute(leaves,3))
 greenery.setAttribute('color',new T.Float32BufferAttribute(paint,3))
 greenery.computeVertexNormals()
 const hedge=new T.Mesh(greenery,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 hedge.receiveShadow=true;root.add(hedge)
 // Keep the lintel, walls and broken beams together from both approaches.
 batch(front)
 const base=ground(0,46)
 put(rock,0xffcb6a,0,base+3.37,46.61,.19,.19,.11)
 glow(0,base+3.37,46.76,.83,.21)
 for(const s of [-1,1]){
  const x=3.84*s
  // Bronze sun dial and paired braces at the entrance.
  if(s===1)for(let j=0;j<16;j++){
   const arc=a=>[.455*Math.cos(a),base+3.37+.455*Math.sin(a),46.57]
   beam(arc(j*pi/8),arc((j+1)*pi/8),.067,brass)
   if(j%2===0)beam([0,base+3.37,46.56],arc(j*pi/8),.03,brass)
  }
  put(rock,brass,x,base+5.38,46.45,.107,.34,.107)
  put(cube,brass,x,base+5.09,46.45,.38,.09,.38)
  beam([0,base+4.34,46.53],[s*1.59,base+3.04,46.53],.135,timber)
  beam([0,base+4.22,46.64],[s*1.45,base+3.04,46.64],.031,brass)
  beam([s*1.46,base+2.38,46.26],[s*.82,base+3.08,46.26],.124,timber)
  for(const a of [-1,1]){
   beam([x,base+5.02,46.57],[x+a*2.31,base+3.03,46.57],.048,brass)
   for(let j=1;j<8;j++){
    const u=x+a*j*.288
    put(rock,brass,u,base+5.13-j*.249,46.59,.054,.061,.044)
    put(boards,0xab6a43,u,base+2.99,46.56,.125,.28,.32)
   }
   for(const b of [-1,1])beam([x+a*.36,base+3.91,46.42],[x,base+3.91+b*.45,46.42],.04,brass)
  }
  glow(x,base+3.91,46.48,1.26,.24)
  for(let j=0;j<11;j++)put(boards,0x906043,x,base+3.21+.17*j,46,4.56-.4*j,.175,.26)
  for(const a of [-1,1]){
   beam([x,base+5.16,46.45],[x+a*2.53,base+3,46.45],.19,timber)
   put(tiles,0x875052,x+a*1.24,base+4.17,45.5,3.36,.15,2.1,0,0,-a*.71)
   beam([x,base+4.86,46.22],[x+a*.98,base+3.12,46.22],.12,timber)
  }
  put(boards,timber,x,base+4.03,46.15,.18,2.1,.25)
  put(cube,metal,x,base+3.91,46.27,.84,.84,.12,0,0,.785)
  for(const a of [-1,1])put(pane,0xff9334,x+a*.147,base+3.91,46.36,.18,.57,.042)
  put(boards,timber,s*1.49,base+1.54,46.1,.21,3.16,.24)
  for(const h of [.29,2.75])put(block,0xb99d75,s*1.51,base+h,46.1,.45,.25,.49)
 }
 batch(safe)
 put(boards,0x91532e,0,base+1.47,46,2.95,2.96,.26)
 for(const h of [.68,2.23])put(cube,metal,0,base+h,46.21,2.81,.13,.1)
 for(const a of [-1,1])put(round,brass,a*.16,base+1.29,46.3,.091,.091,.075)
 for(const s of [-1,1])for(const z of [28,35,42,49]){
  const x=s*(yard&&s<0&&z<37?13:z===42?10:8.8)
  for(const a of [-1,1])put(tiles,0x794139,x+a*1.54,ground(x,z)+6.16,z,4.23,.18,6.12,0,0,-a*.674)
 }
 batch(ruin)
 for(const s of [-1,1]){
  for(let j=0;j<14;j++){
   const x=s*(1.88+3.55*rnd()),z=46.87+rnd()*1.3
   put(boards,0x38261f,x,ground(x,z)+.13,z,.104,.117,.49+rnd()*1.25,.14,rnd()*2.9,.17)
  }
  for(let j=0;j<7;j++)beam([s*(1.58+j*.12),base+3.05,46.49],[s*(1+rnd()*.86),base+2.41+rnd()*.57,46.58],.093,0x312025,boards)
 }
 batch(root)

 const flame=new T.ShaderMaterial({
  uniforms:{t:clock},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 p; varying float seed; void main(){
   p=uv;seed=instanceMatrix[3].x*3.41+instanceMatrix[3].z;
   gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec2 p;varying float seed;uniform float t;
   float hash(vec2 p){return fract(sin(dot(p,vec2(29.7,71.3)))*4721.45);}
   float noise(vec2 p){vec2 f=fract(p);vec2 i=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
   void main(){
    vec2 v=p;float u=t+seed;
    v.x+=v.y*(.11*sin(u*4.+v.y*5.)-.14);
    vec2 q=v*vec2(4.,3.)-vec2(u*.42,u*3.);
    float f=noise(q)+.47*noise(q*2.2)+.23*noise(q*4.5);
    float edge=abs(v.x-.5)*2.+v.y*1.24+.28;
    float a=smoothstep(edge,edge+.29,f*.64+.59)*smoothstep(0.,.11,v.y)*(1.-smoothstep(.68,1.,p.y));
    gl_FragColor=vec4(mix(vec3(2.6,.16,.012),vec3(4.8,1.57,.13),a*(1.-p.y)),a*${yard?'.68':'.89'});
   }`
 })
 const sources=[[-3.48,46.98,0],[4.48,46.99,0],[-4.89,29.3,.02],[4.55,37.42,0],[-6.4,36,5.6],[6.9,50,5.55],[-7.66,49,5.48],[7.5,29,5.74]]
 const fire=new T.InstancedMesh(new T.PlaneGeometry(),flame,sources.length*3)
 const ash=[]
 sources.forEach(([x,z,h],i)=>{
  const y=ground(x,z)+h
  for(let j=0;j<3;j++){
   const size=(h?3.4:1.35)*(.8+.45*rnd())
   stamp.position.set(x+.26*(j-1),y+size*.39,z+.12*j);stamp.rotation.set(0,(j-1)*1.13,0);stamp.scale.set(size*.88,size,1);stamp.updateMatrix()
   fire.setMatrixAt(i*3+j,stamp.matrix)
  }
  for(let k=0;k<38;k++)ash.push([x,y,z,rnd()*7,rnd()*1.44])
 })
 fire.name='Street fire';ruin.add(fire)
 const sparks=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(ash.length*3),3)
 sparks.setAttribute('position',positions)
 const embers=new T.Points(sparks,new T.PointsMaterial({map:shade,color:new T.Color(4,1.02,.056),transparent:true,blending:T.AdditiveBlending,size:.084,depthWrite:false}))
 embers.frustumCulled=false;ruin.add(embers)
 const lights=sources.slice(0,2).map(([x,z])=>{
  const light=new T.PointLight(0xff621c,6,5.6,1.73)
  light.position.set(x,ground(x,z)+.84,z+.42);root.add(light);return light
 })
 function update(t,intact,playerZ=0){
  if(lastIntact!==intact){
   for(const {m,warm,scorched} of palettes){
    m.instanceColor.array.set(intact?warm:scorched)
    m.instanceColor.needsUpdate=true
   }
   lastIntact=intact
  }
  clock.value=t
  for(const tree of trunks.children)tree.visible=playerZ<41||tree.position.z>30||intact
  safe.visible=intact;ruin.visible=!intact
  steeple.rotation.z=intact?0:-.28
  steeple.position.y=ty+(intact?7.82:7.13)
  lights.forEach((l,i)=>l.intensity=intact?1.7:5.8+Math.sin(t*8+i)+.72*Math.cos(t*17))
  if(intact)return
  ash.forEach(([x,y,z,phase,s],i)=>{
   const a=(phase+t*(.9+s*.5))%6
   positions.setXYZ(i,x+.22*a+.4*Math.sin(i+t),y+a,z+.33*Math.cos(i+t*.4))
  })
  positions.needsUpdate=true
 }
 return {update,safe,ruin,front}
}
