import * as T from 'three'
import {cover,width,floor} from './ruin-route.mjs'
import ash from '../assets/environment/village/medieval_blocks_05-Diffuse.webp'
import road from '../assets/environment/village/grassy_cobblestone-Diffuse.webp'
import relief from '../assets/environment/village/grassy_cobblestone-nor_gl.webp'
const {PI,cos,sin,abs,min,max}=Math
export async function precinct(scene,shade,custom=null){
 let seed=custom?904:903
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 const loader=new T.TextureLoader()
 const [wall,tile,normal]=await Promise.all([ash,road,relief].map(s=>loader.loadAsync(s)))
 for(const t of [wall,tile,normal]){
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
  if(t!==normal)t.colorSpace=T.SRGBColorSpace
 }
 const rock=new T.MeshLambertMaterial({map:wall})
 const paving=new T.MeshStandardMaterial({map:tile,normalMap:normal,roughness:custom?.34:.52,normalScale:new T.Vector2(.57,.57)})
 const paint=new T.MeshLambertMaterial(),fire=new T.MeshBasicMaterial()
 const halo=new T.SpriteMaterial({map:shade,fog:false,color:0xff8421,transparent:true,opacity:.51,depthWrite:false,blending:T.AdditiveBlending})
 const cube=new T.BoxGeometry(),pillar=new T.CylinderGeometry(.46,.51,1,custom?8:14)
 const drum=new T.CylinderGeometry(.5,.5,1,16),stone=new T.DodecahedronGeometry(1,0)
 const thorn=new T.OctahedronGeometry(1),ring=new T.TorusGeometry(1,.054,custom?4:6,custom?20:48)
 const bone=0xe0cfad,dusk=0x7c7982,trim=0xae753d,gold=0xffda80,iron=0x312838
 const chunks=new Map(),dummy=new T.Object3D(),fires=[]
 function groupAt(x,z){
  const key=Math.floor(z/16)+(x>14?100:0)
  if(!chunks.has(key)){
   const group=new T.Group();scene.add(group)
   chunks.set(key,{group,items:new Map(),z:Math.floor(z/16)*16+8,inside:x>14})
  }
  return chunks.get(key)
 }
 function add(g,m,c,x,y,z,w,h,d,a=0,b=0){
  const {items}=groupAt(x,z),id=g.id+'-'+m.id
  if(!items.has(id))items.set(id,{g,m,list:[]})
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,b,a,'YXZ');dummy.updateMatrix()
  items.get(id).list.push([dummy.matrix.clone(),new T.Color(c)])
 }
 const block=(x,y,z,w,h,d,c=bone,a=0,b=0)=>add(cube,rock,c,x,y,z,w,h,d,a,b)
 const bar=(x,y,z,w,h,d,c=iron,a=0,b=0)=>add(cube,paint,c,x,y,z,w,h,d,a,b)
 const clock={value:0}
 // Preserve world texel density as the lane widens and the landing turns.
 paving.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   vec3 q=(instanceMatrix*vec4(position,1.)).xyz;
   vMapUv=q.xz*.215;
   vNormalMapUv=vMapUv;`)
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float wet=sin(vMapUv.y*5.+sin(vMapUv.x*5.))*.5+.5;
   diffuseColor.rgb*=mix(vec3(.31,.46,.65),vec3(.77,.64,.56),wet);`)
 }
 const flame=new T.ShaderMaterial({
  uniforms:{clock},transparent:true,side:T.DoubleSide,depthWrite:false,
  vertexShader:`varying vec2 v;varying float seed;
   void main(){v=uv;seed=instanceMatrix[3].z;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float clock; varying vec2 v;varying float seed;
   void main(){
    float t=clock*6.+seed;
    float y=v.y*(1.1+.13*sin(t));
    float x=abs(v.x-.5+.14*y*sin(7.*y-t)+.04*sin(y*14.-t*2.));
    float a=1.-smoothstep(.31,.48,x+.43*y+.042*sin(29.*x-4.*t+y*15.));
    ${custom?'a*=1.-smoothstep(8.,23.,1./gl_FragCoord.w);':''}
    gl_FragColor=vec4(mix(vec3(1.,.31,.04),vec3(1.,.94,.53),1.-smoothstep(.04,.38,x+y*.43)),a);
   }`
 })
 const pane=new T.PlaneGeometry()
 function ivy(x,y,z,l){
  for(let i=0;i<l;i++){
   const u=x+.085*sin(i*.8+z)
   bar(u,y-i*.128,z,.028,.17,.035,0x445833,.41*cos(i*.8+z))
   add(thorn,paint,i%3===0?0x829047:i%2?0x3c6739:0x60742d,u+(i%2?.09:-.09),y-i*.126,z+.036,.102,.179,.041,i%2?.88:-.92)
  }
 }
 function drape(x,y,z){
  for(let k=0;k<6;k++)ivy(x+.28*k-.74,y+.06*cos(k),z,5+Math.floor(11*abs(sin(x+k*21))))
 }
 function torch(x,y,z){
  if(custom){
   add(drum,paint,0x856447,x,y+.43,z,.41,.86,.41)
   add(drum,paint,trim,x,y+.13,z,.62,.26,.62)
  }
  add(drum,paint,iron,x,y+.47,z,.26,.94,.26)
  for(const k of [.12,.39,.83])add(drum,paint,trim,x,y+k,z,.36,.08,.36)
  add(pillar,paint,iron,x,y+1,z,.58,.31,.58,PI)
  for(const b of [0,PI/2])add(pane,flame,gold,x,y+1.63,z,.78,.98,1,0,b)
  for(const k of [1.1,1.19])add(drum,paint,trim,x,y+k,z,.61,.043,.61)
  for(let j=0;j<6;j++){
   const t=j*PI/3
   add(thorn,paint,trim,x+.29*cos(t),y+1.16,z+.29*sin(t),.04,.18,.04)
  }
  const lamp=new T.Sprite(halo);lamp.position.set(x,y+1.45,z)
  groupAt(x,z).group.add(lamp);fires.push(lamp)
 }
 function column(x,y,z,r,h,broken=false){
  block(x,y+.25,z,r*2.44,.5,r*2.44,dusk)
  add(pillar,rock,bone,x,y+h/2,z,r*1.73,h,r*1.73)
  for(const k of [.56,.77,h-.48,h-.21]){
   const w=k===.56||k===h-.21?2.17:1.94
   add(drum,rock,0xffdbb0,x,y+k,z,w*r,.19,w*r)
   add(drum,paint,trim,x,y+k+.116,z,w*r,.045,w*r)
  }
  for(let k=0;k<12;k++){
   const t=k*PI/6
   add(pillar,rock,k%2?bone:0xa0988e,x+cos(t)*r*.79,y+h*.51,z+sin(t)*r*.79,r*.19,h-.86,r*.19)
  }
  if(!custom&&z>0&&(!broken||x<0))drape(x,y+h,z+r*1.12)
  if(!broken)block(x,y+h,z,2.46*r,.28,2.46*r)
  else for(let i=0;i<8;i++)add(stone,rock,bone,x+cos(i)*.52,y+h,z+sin(i)*.52,.46,.16+rng()*.49,.49)
 }
 function arch(x,y,z,r,h,ruined=false){
  for(const s of [-1,1])column(x+s*r,y,z,.78,h,ruined&&s>0)
  for(let i=0;i<19;i++){
   if(ruined&&i>=5&&i<=10)continue
   if(!custom&&z>0&&i%4===1)drape(x+r*cos(PI*(i+.5)/19),y+h+r*sin(PI*(i+.5)/19),z+.77)
   const t=PI*(i+.5)/19
   for(const [radius,c,H,D] of [[r,bone,1.05,1.24],[r-.56,0xb8a380,.15,1.4],[r+.54,dusk,.22,1.33]]){
    block(x+radius*cos(t),y+h+radius*sin(t),z,H,radius*.169,D,c,t)
   }
  }
  if(!ruined){
   for(const a of [-1,1])bar(x+a*.42,y+h+r-.09,z+.68,.17,.17,.16,gold,PI/4)
   bar(x,y+h+r-.19,z+.69,.52,.52,.15,trim,PI/4)
   add(thorn,fire,gold,x,y+h+r-.19,z+.83,.13,.22,.1)
  }
 }
 function sigil(x,y,z,r){
  for(const s of [-1,1]){
   bar(x+s*r*.54,y+2.35,z,.066,4.7,.062,iron)
   for(let i=0;i<15;i++)add(ring,paint,trim,x+s*r*.54,y+1.18+i*.193,z,.093,.154,.94,0,i%2*.98)
  }
  for(let i=0;i<3;i++)add(ring,i===1?fire:paint,i===1?gold:trim,x,y,z,r-i*.22,r-i*.22,1)
  for(let i=0;i<16;i++){
   const a=PI*i/8
   add(thorn,paint,trim,x+r*cos(a),y+r*sin(a),z,.14,i%4?.4:.85,.14,a-PI/2)
  }
  add(thorn,fire,gold,x,y,z,.19,.76,.12)
 }
 // Wet tiles stop at the broken lips. Coursed stone supports each surviving edge.
 function deck(x,y,z,w,d){
  add(cube,paving,0xb6b6b7,x,y-.22,z,w,.44,d)
  block(x,y-1.48,z,w-.1,2.54,d,dusk)
 }
 if(custom)custom({add,block,bar,deck,arch,column,torch,sigil,ring,drum,stone,cube,pane,thorn,rock,paint,fire,trim,bone,dusk,gold,iron,rng})
 else {
 for(let z=0;z<114;z+=2){
  const w=width(z+1)
  for(let j=0;j<4;j++)deck((j-1.5)*w/2,0,z+1,w/2,2)
  for(const s of [-1,1]){
   const x=s*(w+.78)
   const H=1.4+2*rng()
   block(x,H*.5,z+1,1.66,H,2.04,dusk)
   block(x,H,z+1,1.86,.22,2.04)
   if(z%6===0)ivy(x-s*.94,H,z+1.03,9)
   for(let i=0;i<19;i++){
    const k=rng(),r=.05+k*k*.41,X=x-s*(.79+rng()*1.5),Z=z+2*rng()
    add(stone,rock,i%2?dusk:bone,X,.035,Z,r,r*.64,r*.84,k,k*9)
    for(let j=0;j<3;j++)add(thorn,paint,i%3?0x456341:0x92933d,X,.17,Z,.052,.12+r*.86,.076,(j-1)*.65,k*8)
   }
   if(z%6===0){
    const X=s*(11+rng()*4)
    column(X,0,z,1,5+rng()*10,true)
    block(X+s*3,4,z,4,10+rng()*6,6,0x768398)
   }
  }
  for(let i=0;i<34;i++){
   const x=(rng()-.5)*w*1.95
   add(thorn,paint,i%2?trim:0x87834a,x,.01,z+rng()*2,.092,.012,.043,0,x*5)
  }
 }
 for(const z of [103,93,78,65,57,40,30,18,6]){
  const r=width(z)+.4
  arch(0,0,z,r,3.8,z%3===0&&z!==18)
  for(const s of [-1,1])torch(s*(r-1.31),0,z+1)
 }
 for(const [x,z,r] of cover.slice(1))column(x,0,z,r*.87,2.4+rng()*1.63,true)
 // Keeper's cage, bent bars and the branching mark on the plate.
 block(-3.75,.26,99,2.9,.52,2.84)
 for(const y of [.59,2.72,2.98])bar(-3.75,y,99,2.72,.13,2.69)
 for(let i=-4;i<=4;i++)for(const s of [-1,1]){
  bar(-3.75+i*.31,1.66,99+s*1.28,.066,2.33,.07,iron,i===1?.13:0)
  bar(-3.75+s*1.28,1.66,99+i*.31,.07,2.33,.066)
 }
 for(const a of [0,PI/2])add(ring,paint,trim,-3.75,2.8,99,1.28,1.06,1,0,a)
 bar(-3.75,1.65,100.37,1.14,1.14,.13,trim,PI/4)
 bar(-3.75,1.65,100.46,1,1,.09,iron,PI/4)
 sigil(0,6.56,65,2.18)
 sigil(0,5.68,18,1.76)
 for(let i=0;i<3;i++){
  const z=[65,18,103][i]
  for(const side of [-1,1]){
   const x=side*(width(z)-1.44)
   bar(x,4.31,z,.12,2.3,.13,trim)
   bar(x+side*.89,5.42,z,3.39,.105,.13,trim)
   bar(x+side*1.25,5.04,z,1.38,.09,.13,trim,-side*.57)
   for(let j=-5;j<=5;j++){
    const l=2.38+rng()*.21-.07*abs(j)
    bar(x+j*.121,5.38-l*.5,z,.123,l,.05,j%5===0?trim:0x722037)
   }
   bar(x,4.23,z+.05,.49,.49,.04,trim,PI/4)
  }
 }
 for(const z of [0,-6.8])for(let i=-5;i<=5;i++){
  const size=.28+rng()*.47
  add(stone,rock,bone,i*.56,-.52,z,.49,.47,size,rng())
 }
 for(const s of [-1,1]){
  for(let j=0;j<12;j++)column(s*(6+rng()*9),-21,6-j*2,1+rng(),15+9*rng(),true)
  for(const z of [1,-8])torch(s*2.68,0,z)
  for(let i=0;i<5;i++)bar(s*(.3+i*.29),.016,1+i*.21,.35,.027,.1,trim,0,-s*.57)
 }
 deck(0,0,-13.4,8.7,13.2)
 arch(0,0,-18,4.43,4.2)
 for(let i=0;i<60;i++){
  const z=-20-(i+.5)*.5
  deck(0,floor(0,z),z,8.73,.5)
  const z2=-46+(i+.5)*.62
  deck(22,floor(22,z2),z2,8,.62)
 }
 deck(11,-4,-50,30,8)
 for(const x of [0,22])for(let i=0;i<9;i++){
  const z=-47+i*4.35,y=floor(x,z)
  if(z> -20&&x===0)continue
  for(const s of [-1,1]){
   const X=x+s*4.79
   if(i!==0||x===0&&s<0||x===22&&s>0)block(X,y+1,z,1.3,9,4.42,dusk)
   if(i%2===0)torch(x+s*3.39,y,z)
  }
  if(i>0&&i%2===0)arch(x,y,z,4.38,3.35)
  if(x||z< -30)block(x,y+7.56,z,10,1.7,4.42,dusk)
 }
 for(let i=0;i<8;i++){
  const x=-2+i*3.8
  block(x,3,-50,3.86,1.1,10,dusk)
  block(x,-1,-54.5,3.86,8,1,dusk)
  if(x>5&&x<18)block(x,-1,-45.5,3.86,8,1,dusk)
  if(i%2)torch(x,-4,-53)
 }
 // Engraved threshold, cage bolts and split parapet.
 for(const s of [-1,1]){
  for(const h of [.62,2.74])for(let j=-3;j<=3;j++)
   add(stone,paint,trim,-3.75+.38*j,h,99+s*1.37,.055,.055,.067)
  for(let z=-12;z<113;z+=2){
   if(z<0&&z> -8)continue
   const x=s*min(2.1,width(z)-.7)
   bar(x,.012,z,.048,.016,1.98,trim)
   if(z%6===0)bar(x,.024,z,.26,.018,.26,trim,0,.785)
  }
  for(let j=0;j<8;j++){
   const z=-9-j*1.4
   block(3.49*s,.37,z,.52,.79,1.35,dusk)
   block(3.49*s,.83,z,.73,.14,1.36,bone)
  }
 }
 // Retaining cliffs conceal the return flight from the open breach.
 for(const side of [-1,1])for(let j=0;j<15;j++){
  const h=5.6+3.45*sin(j*1.8+side)
  add(stone,rock,0x575367,side*(13+1.3*cos(j*3)),-7,-41+j*3.6,4.2,9+h,4.35,.12,j)
 }
 // A repeated crest leads around the dogleg and into the temple.
 for(const [x,y,z,angle] of [[.8,-1.76,-53.78,0],[22,-6.32,-9.72,PI]]){
  for(let j=0;j<3;j++){
   const radius=(angle?.8:1.36)-j*.16
   add(ring,j===1?fire:paint,j===1?gold:trim,x,y,z,radius,radius,1,0,angle)
  }
  for(const side of [-1,1]){
   add(thorn,fire,gold,x+.18*side,y,z,.068,angle?.38:.64,.08,-side*.48)
   // The lower crest hangs over the open doorway, so its pillars stand wider.
   if(angle){column(x+side*3.55,-12,z,.36,5.6);torch(x+side*3.35,-12,z-1.1);continue}
   column(x+side*2.34,y-2.4,z,.41,5.8)
   torch(x+side*1.64,y-2.39,z+1)
  }
 }
 for(const side of [-1,1]){
  for(let j=0;j<7;j++){
   const X=1.22+j*3.47
   bar(X,-3.965,-50+side*2.21,3.48,.025,.084,trim)
   add(thorn,fire,gold,X,-3.935,-50+side*2.21,.22,.026,.112)
  }
 }
 for(const z of [65,18]){
  const radius=z===65?5.9:6.2
  for(const side of [-1,1]){
   bar(side*radius*.52,7.22,z,.094,5.96,.094,trim)
   bar(side*radius*.52,6.76,z,.18,1.02,.18,iron)
   add(thorn,fire,gold,side*radius*.52,6.11,z,.13,.43,.13)
  }
 }
 }
 for(const {group,items} of chunks.values()){
  for(const {g,m,list} of items.values()){
   const o=new T.InstancedMesh(g,m,list.length)
   list.forEach(([mat,c],i)=>{o.setMatrixAt(i,mat);o.setColorAt(i,c)})
   o.castShadow=m===rock||m===paint&&g===cube&&!custom;o.receiveShadow=m!==fire&&m!==flame
   group.add(o)
  }
  items.clear()
 }
 const dots=[]
 for(let i=0;i<520;i++)dots.push(rng()*21-10,rng()*8-1,rng()*39-19)
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(dots,3)),new T.PointsMaterial({map:shade,size:.074,color:0xffce74,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
 scene.add(dust)
 return (s,sun)=>{
  clock.value=s.time
  const {p,time}=s,z=Math.round(p.z/14)*14
  if(sun.target.position.z!==z){sun.target.position.z=z;sun.position.set(-13,26,z-19);sun.shadow.needsUpdate=true}
  for(const c of chunks.values())c.group.visible=abs(c.z-p.z)<(custom?36:55)&&(!c.inside||p.z< -35||p.x>10)
  for(const l of fires)l.scale.setScalar((2.25+.21*sin(time*13+l.position.z))*(custom?1-T.MathUtils.smoothstep(Math.hypot(l.position.x-p.x,l.position.z-p.z),6,19):1))
  dust.position.set(p.x+sin(time*.32),floor(p.x,p.z)+.45*sin(time*.68),z)
 }
}
