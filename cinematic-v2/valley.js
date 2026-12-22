import {architecture} from './architecture.js'
import {grove} from './grove.js'
import {river} from './optics.js'
import {surfaces} from './relief.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const V=T.Vector3, PI=Math.PI
export async function valley(scene,crown){
 let seed=82469
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rand=(a,b)=>a+rnd()*(b-a),pick=a=>a[Math.floor(rnd()*a.length)]
 const clock={value:0}
 const bytes=Uint8Array.from({length:65536},()=>rnd()*255)
 const grain=new T.DataTexture(bytes,256,256,T.RedFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true
 const solid=new T.MeshLambertMaterial({flatShading:true}),leaves=solid.clone()
 function surface(m,wind){
  m.customProgramCacheKey=()=>wind?'wind':'rock'
  m.onBeforeCompile=s=>{
   s.uniforms.t=clock;s.uniforms.grain={value:grain}
   s.vertexShader='uniform float t; varying vec3 loc;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    loc=(instanceMatrix*vec4(position,1.)).xyz;
    ${wind?'transformed.x+=.09*sin(t*1.6+loc.z*.8+loc.x)*max(0.,position.y+.4);':''}
   `)
   s.fragmentShader='uniform sampler2D grain; varying vec3 loc;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 v=loc.xz+loc.y*vec2(.54,1.35);
    float a=texture2D(grain,v*.057).r;
    float n=texture2D(grain,v*.34).r;
    diffuseColor.rgb*=.69+.39*a+.24*n;
   `)
  }
 }
 surface(solid,false);surface(leaves,true)
 const cube=new T.BoxGeometry(),block=new RoundedBoxGeometry(1,1,1,1,.07)
 const rock=new T.IcosahedronGeometry(1,0),round=new T.IcosahedronGeometry(1,1)
 const log=new T.CylinderGeometry(.75,1,1,7),peak=new T.ConeGeometry(1,1,7)
 const sprig=new T.ConeGeometry(.09,1,3),canopy=new T.IcosahedronGeometry(1,0)
 // Each tuft is a small spray of leaves drawn once and reused around the crown.
 const sheet=document.createElement('canvas');sheet.width=sheet.height=128
 const pen=sheet.getContext('2d')
 let leafSeed=783
 const noise=()=>((leafSeed=Math.imul(leafSeed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<125;i++){
  const a=6.28*noise(),r=Math.sqrt(noise())*55
  pen.fillStyle=['#fff','#bbb','#ddd'][i%3]
  pen.beginPath();pen.ellipse(64+Math.cos(a)*r,64+Math.sin(a)*r,2.5+noise()*2,4+noise()*3,noise()*PI,0,2*PI);pen.fill()
 }
 const spray=new T.PlaneGeometry(),foliage=new T.MeshLambertMaterial({map:new T.CanvasTexture(sheet),side:T.DoubleSide,alphaTest:.42})
 surface(foliage,true)
 const ashlar=cube.clone(),plaster=cube.clone(),tiles=cube.clone(),boards=cube.clone()
 const finishes=await surfaces()
 const lit=new T.MeshBasicMaterial({color:new T.Color(3.36,1.82,.92)}),pane=new T.BoxGeometry()
 const groups=new Map(),dummy=new T.Object3D(),yAxis=new V(0,1,0)
 function put(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(g===cube&&c===timber)g=boards
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
  if(rx?.isQuaternion)dummy.quaternion.copy(rx)
  else dummy.rotation.set(rx,ry,rz,'YXZ')
  dummy.updateMatrix()
  if(!groups.has(g))groups.set(g,[])
  groups.get(g).push([dummy.matrix.clone(),new T.Color(c).multiplyScalar(rand(.83,1.09))])
 }
 function beam(a,b,r,c,g=log){
  const A=new V(...a),B=new V(...b),p=A.clone().lerp(B,.5),v=B.sub(A)
  put(g,c,...p.toArray(),r,v.length(),r,new T.Quaternion().setFromUnitVectors(yAxis,v.normalize()))
 }
 const glowMap=(()=>{
  const c=document.createElement('canvas');c.width=c.height=96
  const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48)
  for(const [p,a] of [[0,1],[.13,.72],[.34,.23],[1,0]])grad.addColorStop(p,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);return new T.CanvasTexture(c)
 })()
 function glow(x,y,z,size,opacity=.48){
  const g=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:0xff922d,transparent:true,blending:T.AdditiveBlending,opacity,depthWrite:false}))
  g.position.set(x,y,z);g.scale.setScalar(size);scene.add(g)
 }
 const stone=[0x958273,0x786a65,0x998377,0x756d6a,0x736663],timber=0x4a2c25,metal=0x313340,brass=0xd19b50
 const tile=[0x624049,0x743834,0x86463b,0x415061,0x344853]
 const craft=architecture({put,beam,cube,block,boards,ashlar,pane,rock,round,glow,timber,metal,brass,tiles})
 function tower(x,z){
  craft.sanctuary(x,z)
  put(ashlar,0xb4a590,x,4,z,4.18,8,4.18)
  for(const h of [1,5.2,7.8])put(block,0xb5a087,x,h,z,4.45,.32,4.45)
  for(const i of [-1,1]){
   put(block,0xc4ae94,x+i*1.95,3.93,z+2,.48,8.1,.58)
   put(cube,metal,x+i*.68,6.46,z+2.12,.57,1.77,.1)
   for(const j of [-1,1])put(pane,0xff9a39,x+i*.68+j*.11,6.43,z+2.19,.16,1.43,.04)
  }
  // Inset sanctuary door, radiating tracery and paired village standards.
  const front=z+2.24
  for(let i=0;i<13;i++){
   const a=(i-6)*.153,h=2.51+Math.sqrt(Math.max(0,1-a*a))
   put(boards,0x523528,x+a,h*.5,front,.148,h,.19)
  }
  for(let i=0;i<23;i++){
   const a=i*PI/22
   put(block,i===11?0xe7b75d:0xb6a58a,x+1.16*Math.cos(a),2.51+1.16*Math.sin(a),front,.32,.15,.53,0,0,a)
  }
  for(const side of [-1,1]){
   const l=x+side*1.2
   for(let j=0;j<7;j++)put(block,0xa29480,l,.18+j*.359,front,.36,.348,.49)
   for(const h of [.52,1.95]){
    put(cube,metal,x+side*.58,h,front+.12,.83,.11,.08)
    put(rock,brass,x+side*.21,h,front+.18,.073,.078,.042)
   }
   put(block,0x19404a,x+side*1.58,4.15,front+.22,.54,2.36,.13)
   put(cube,brass,x+side*1.58,2.99,front+.31,.58,.079,.079)
   put(rock,brass,x+side*1.58,3.68,front+.33,.21,.41,.056)
   for(const sign of [-1,1])put(cube,brass,x+side*1.58+sign*.24,4.14,front+.3,.027,2.28,.08)
  }

  for(let j=0;j<4;j++)put(block,0x9e8a7a,x,.15-.047*j,front+.34+j*.28,3.34+j*.31,.26,.48)
  for(let i=0;i<12;i++){
   const y0=5.62+i*.17
   put(boards,timber,x,y0,z+2.23,3.11,.033,.07)
  }
  glow(x,2.52,front+.32,2.4,.44)
  crown.position.set(x,8,z);crown.rotation.y=.39;scene.add(crown)
  crown.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.material.metalness=.18}})
  glow(x,10.15,z+1.45,5)
 }
 function home(x,y,z,w,h,d){
  if(y===0&&z>-24)shop(x,z,w,h,d)
  if(y>0)put(ashlar,0x66504a,x,y/2-.1,z,w+.21,y+.34,d+.21)
  const roof=pick(tile),mortar=pick([0xdab68a,0xc69a73,0xe8ce9d,0xc6b09b]),a=Math.atan2(2.1,w/2)
  put(plaster,mortar,x,y+h/2,z,w,h,d)
  for(let j=0;j<11;j++)put(plaster,mortar,x,y+h+.1+j*.185,z,w*(1-j/11),.22,d)
  for(let s of [-1,1]){
   const u=x+s*w/2
   for(const k of [-1,1])put(cube,timber,u,y+h/2,z+k*d/2,.2,h+.28,.2)
   for(const H of [.37,2.57,h]){
    put(cube,timber,u,y+H,z,.21,.21,d+.3)
    put(cube,timber,x,y+H,z+s*d/2,w+.25,.21,.22)
   }
   for(const j of [-1,1]){
    beam([u,y+2.63,z],[u,y+h,z+j*d*.48],.15,timber,cube)
    for(const level of [1.53,h-.94]){
     if(level>h-1.2&&h<4.7)continue
     const v=z+j*d*.25
     put(cube,timber,u+s*.09,y+level,v,.22,1.42,1.08)
     for(let k of [-1,1])for(let t of [-1,1])put(pane,0xff943a,u+s*.215,y+level+k*.29,v+t*.207,.05,.51,.34)
     put(block,timber,u+s*.18,y+level-.73,v,.52,.14,1.47)
     put(cube,timber,x+j*w*.25,y+level,z+s*(d*.5+.07),1,1.34,.18)
     for(const k of [-1,1])put(pane,0xffad55,x+j*w*.25+k*.19,y+level,z+s*(d*.5+.18),.31,1,.06)
     if(s*x<0&&level<2)glow(u+s*.32,y+level,v,2,.31)
    }
   }
   beam([x,y+h+2.1,z+d*.5+.1],[u,y+h,z+d*.5+.1],.22,timber,cube)
   for(let j=0;j<9;j++){
    const f=(j+.5)/8
    put(tiles,roof,x+s*f*w*.5,y+h+2.23-f*2.1,z,Math.hypot(w/2,2.1)/8+.16,.145,d+.94,0,0,-s*(a-.08))
   }
   for(let j=0;j<8;j++)put(cube,timber,u,y+h-.19,z-d/2+j*d/7,.81,.16,.14)
  }
  put(cube,timber,x,y+h+.92,z+d*.5+.03,.17,2.2,.2)
  put(block,metal,x,y+h+2.32,z,.29,.25,d+1.22)
  put(block,0x715853,x-.74,y+h+1.6,z-.88,.69,3.6,.8)
  put(block,0x473633,x-.74,y+h+3.41,z-.88,.87,.25,1)
 }
 tower(2.8,-19)
 for(const s of [-1,1]){
  for(let j=0;j<6;j++)home(s*(6.7+rand(0,2)),0,-3.9-j*6.4,rand(4.6,5.6),rand(4.5,6.2),5.4)
  for(let j=0;j<10;j++)home(s*(14+j*3.2),j*.73,-5-rand(0,11),6,rand(4,8),6)
 }
 put(cube,0x6e6739,0,-2.42,-29,118,4.78,58)
 put(cube,0x777348,0,-2.44,36,120,4.8,38)
 // Arched crossing, granite voussoirs and individually laid cobbles.
 put(cube,0x514442,0,-.53,8.5,5.4,.93,17.3)
 for(let j=0;j<120;j++)for(let k=0;k<8;k++)
  put(block,pick(stone),-2.23+k*.61+.27*(j%2),-.103+rand(-.018,.013),20-j*.44,.59,.21,.418,0,rand(-.042,.042))
 function lamp(x,z){
  grille(x,z)
  put(block,metal,x,1.53,z,.17,1.66,.17)
  for(const y of [1.18,2.22,3.07])put(block,brass,x,y,z,.47,.1,.47)
  put(pane,0xffc662,x,2.65,z,.42,.78,.42)
  for(const a of [-1,1])for(const b of [-1,1])put(cube,metal,x+.216*a,2.65,z+.216*b,.047,.86,.047)
  put(peak,metal,x,3.31,z,.53,.46,.53)
  put(round,brass,x,3.6,z,.09,.16,.09)
  glow(x,2.66,z,3.2,.75)
 }
 for(let s of [-1,1]){
  for(let i=0;i<3;i++)for(let j=0;j<21;j++)
   put(block,pick(stone),s*2.52,.14+i*.255,.38+j*.82,.5,.242,.798)
  for(let j=0;j<18;j++)put(block,0x9c8876,s*2.52,.812,.48+j*.94,.68,.15,.923)
  for(let j=0;j<4;j++){
   const z=j*5.5+.3
   put(block,0x594b49,2.52*s,.49,z,.82,1.38,.82)
   put(block,0xb99e7d,2.52*s,1.15,z,1,.16,1)
   lamp(s*2.52,z)
  }

 }

 // Span the full river with a barrel vault. Each cross section follows the same ellipse.
 function arch(){
  const curve=t=>-3.94+2.89*Math.sqrt(Math.max(0,1-((t-8.5)/6.5)**2))
  for(let j=0;j<85;j++){
   const z=.1+j*.2,y=curve(z)
   put(ashlar,0x584d48,0,(y-.32)/2,z,5.28,-.32-y,.207)
  }
  for(const s of [-1,1]){
   const X=s*2.72
   for(let j=0;j<29;j++){
    const z=.29+j*.59
    put(block,pick(stone),X,-.36,z,.4,.49,.58)
    for(let i=0;i<8;i++){
     const u=z+(i%2)*.28,h=-.78-i*.37
     if(h>curve(u)+.15)put(block,pick(stone),X,h,u,.23,.355,.574)
    }
   }
   for(let i=0;i<37;i++){
    const q=(i+.5)*PI/37,z=8.5+6.55*Math.cos(q),y=-3.94+3.02*Math.sin(q)
    const dz=-6.55*Math.sin(q),dy=3.02*Math.cos(q)
    put(block,i===18?0xd2b383:pick(stone),X+s*.11,y,z,.56,i===18?1.04:.66,.086*Math.hypot(dy,dz),Math.atan2(-dy,dz))
   }
   for(const z of [1.2,15.8]){
    put(block,0x464744,X,-2.26,z,.94,4.72,1.57)
    for(let k=0;k<9;k++)put(block,pick(stone),X+s*.31,-.33-k*.45,z,.79,.44,1.6)
    for(const y of [-.53,-3.03])put(block,0x93836e,X+s*.3,y,z,1.13,.23,1.92)
   }
   for(let i=0;i<52;i++){
    const z=rand(.1,16.86),length=rand(.25,1.1)*(Math.abs(z-8.5)>4?1.9:.68)
    for(let j=0;j<length*6;j++)put(spray,pick([0x45622d,0x829532,0x5b6429]),s*3,-.08-j*.148,z+.078*Math.sin(j),.46,.5,1,0,s*1.58,rnd())
   }
  }
 }
 arch()
 // Copper collars and a pierced lozenge grille on each face of the lamp.
 function grille(x,z){
  for(const [h,w] of [[1.37,.29],[2.04,.23],[2.14,.36],[2.3,.53],[3.01,.53],[3.14,.63]]){
   put(cube,h===2.3||h===3.01?metal:brass,x,h,z,w,.056,w)
  }
  for(const s of [-1,1])for(const j of [-1,1]){
   for(const k of [-1,1]){
    beam([x+s*.223,2.65,z+j*.21],[x+s*.223,2.65+k*.335,z],.015,metal,cube)
    beam([x+j*.21,2.65,z+s*.223],[x,2.65+k*.335,z+s*.223],.015,metal,cube)
   }
   beam([x+s*.06,1.77,z+j*.06],[x+s*.23,2.15,z+j*.23],.031,brass)
   beam([x+s*.298,3.14,z+j*.298],[x,3.61,z],.026,brass)
  }
 }
 // Street-facing shops with a projecting upper floor, mullions, awnings and carved doors.
 function shop(x,z,w,h,d){
  craft.shop(x,z,w,h,d)
  const s=-Math.sign(x),u=x+s*w/2,F=z+d/2
  for(let i=0;i<7;i++){
   put(block,pick(stone),x+(i-3)*w/7,.24,F+.12,w/7-.015,.49,.37)
   put(block,pick(stone),u+s*.12,.24,z+(i-3)*d/7,.37,.49,d/7-.013)
  }
  for(const j of [-1,1]){
   for(const level of [1.53,h-.94]){
    const X=x+j*w*.25,Z=z+j*d*.25
    for(const k of [-1,1]){
     put(boards,0x325056,X+k*.685,level,F+.19,.32,1.42,.12)
     for(const t of [-1,1])put(cube,brass,X+k*.685,level+.44*t,F+.263,.305,.039,.032)
     put(boards,0x314f4e,u+s*.18,level,Z+k*.745,.14,1.41,.34)
     put(cube,timber,X+k*.196,level,F+.24,.046,1.08,.05)
    }
    for(const t of [-1,1])put(cube,timber,X,level+t*.19,F+.245,.86,.046,.06)
    put(block,timber,X,level-.73,F+.23,1.76,.15,.52)
    put(block,timber,X,level+.76,F+.22,1.84,.16,.5)
    if(level>2){
     put(boards,0x784828,X,level-.59,F+.43,1.24,.25,.24)
     for(let n=0;n<7;n++){
      put(spray,0x539034,X+rand(-.61,.61),level-.45,F+.56,.48,.49,1,0,0,rnd())
      put(rock,pick([0xcd2731,0xffb13a,0xffefd4]),X+rand(-.55,.55),level-.4,F+.59,.083,.064,.061)
     }
    }
   }
   for(let i=0;i<5;i++){
    put(block,pick(stone),u+s*.21,.25+i*.45,z+j*.74,.41,.425,.24)
   }
   beam([u+s*.21,1.51,z+j*.85],[u+s*1.19,2.18,z+j*.85],.11,timber,cube)
   beam([x+j*.12,h+1.33,F+.13],[x+j*w*.28,h,F+.13],.16,timber,cube)
   for(let i=0;i<6;i++)put(boards,timber,x+j*(.15+.28*i),h+.53,F+.042,.215,1.15-.13*i,.084)
  }
  put(boards,timber,u+s*.71,2.19,z,1.39,.073,2.23,0,0,-s*.31)
  for(let i=0;i<9;i++)put(boards,0x946040,u+s*.133,1,z-.56+i*.14,.185,2,.132)
  for(const y of [.36,1.63])put(cube,metal,u+s*.238,y,z,.04,.11,1.28)
  put(round,brass,u+s*.27,1,z+.4,.071,.071,.071)
  for(let k=0;k<3;k++)put(block,pick(stone),u+s*(.28+k*.28),.135-.062*k,z,.6,.19,1.74)
  for(let i=0;i<8;i++){
   const length=2+Math.floor(noise()*9)
   for(let j=0;j<length;j++)put(spray,noise()>.5?0x496325:0x7b8834,x-s*(w*.48-i*.18),h-.14*j,F+.43+.06*Math.sin(j),.63,.53,1,0,.23*s,noise())
  }
  put(boards,timber,u+s*.65,2.92,z+2,1.68,.115,.12)
  put(boards,0x25505a,u+s*1.19,2.36,z+2,.77,.71,.11)
  for(const q of [-1,1]){
   put(cube,brass,u+s*1.19,2.36+q*.32,z+2.07,.77,.045,.03)
   put(cube,brass,u+s*1.19+q*.23,2.8,z+2,.028,.28,.04)
   put(rock,brass,u+s*1.19+q*.081,2.34,z+2.095,.075,.2,.04,0,0,-q*.53)
  }
 }
 // Alpine slopes, silver birches and the old amber trees.
 const needles=new T.ConeGeometry(1,1,32,4)
 const verts=needles.attributes.position
 for(let i=0;i<verts.count;i++){
  const x=verts.getX(i),z=verts.getZ(i),y=verts.getY(i)
  const a=Math.atan2(z,x),r=.77+.17*Math.cos(a*13)+.11*Math.sin(a*7)
  verts.setXYZ(i,x*r,y-Math.hypot(x,z)*.16*Math.cos(a*9),z*r)
 }
 needles.computeVertexNormals()
 // Staggered, pendulous sprays, with no intersecting cone shells in the near forest.
 const firPoints=[]
 for(let row=0;row<13;row++){
  const y=.18+row*.061,reach=(1-y)*.224
  for(let i=0;i<10;i++){
   const a=i*PI/5+row*1.49+noise()*.23,r=reach*(.77+.47*noise())
   const at=(s,h,b)=>[Math.cos(a+b)*r*s,y+h,Math.sin(a+b)*r*s]
   const center=at(.04,.126,0),tip=at(1.05,-.024*noise(),0)
   for(const side of [-1,1]){
    const edge=at(.71,.019,side*.41)
    firPoints.push(...center,...tip,...edge)
    for(let k=1;k<=3;k++){
     const p=k*.18
     firPoints.push(...at(p,.12*(1-p),0),...at(p+.39,.016-p*.046,side*.39),...at(p+.29,.12*(.69-p),0))
    }
   }
  }
 }
 const fir=new T.BufferGeometry()
 fir.setAttribute('position',new T.Float32BufferAttribute(firPoints,3));fir.computeVertexNormals()
 const needlesMat=new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true})
 surface(needlesMat,false)
 const tree=await grove(scene,clock)
 for(const s of [-1,1]){
  for(let i=0;i<90;i++){
   const x=s*rand(.4,40),z=rand(22,48),h=rand(5,17)
   put(log,timber,x,h*.33,z,h*.018,h*.66,h*.018)
   if(z<35&&Math.abs(x)<22)put(fir,pick([0x194037,0x274934,0x234341]),x,0,z,h,h,h,0,i)
   else for(let j=0;j<5;j++)put(needles,pick([0x234240,0x233e43,0x294d43]),x,h*(.32+.128*j),z,h*(.214-.032*j),h*.36,h*(.214-.032*j),0,i+j)
  }
  for(let i=0;i<130;i++){
   const x=s*rand(10,53),z=rand(-41,-13)
   const h=rand(6,19),y=Math.max(0,(Math.abs(x)-14)*.22)
   for(let j=0;j<5;j++)put(needles,pick([0x193c40,0x1d4a45,0x244e4c]),x,y+h*(.29+.135*j),z,h*(.198-.027*j),h*.43,h*(.198-.027*j))
  }
  for(let i=0;i<120;i++){
   const x=s*rand(3.8,48),z=pick([rand(-4,.5),rand(17,23)])
   put(round,pick(stone),x+1.35*s,-1.9,x>0&&x<34?(z<8?Math.min(z,-2.25):Math.max(z,19.3)):z,rand(1,3.1),rand(1.75,2.69),rand(1.1,3.5),rnd(),rnd(),rnd())
  }
  for(const [x,z,h] of [[5,.4,8],[13,1,12],[8,20,10],[16,18,14],[6.5,-11,7.15],[11,-8,12]])tree(s*x,0,z,h*rand(.81,1.13))
  for(let i=0;i<2400;i++){
   const x=s*rand(2.55,11),z=rand(-8,.2),h=rand(.07,.68)
   put(sprig,pick([0x606928,0x99a038,0xb3923d]),x,h*.32,z,.36,h*.78,.36,.15,rnd()*6,rand(-.55,.55))
  }
 }
 home(-3,0,-33,7,6,6)
 craft.guildhall(-3,-30)
 for(const s of [-1,1]){
  for(let j=0;j<70;j++){
   const z=rand(18,27),x=s*rand(1.9,20),h=rand(.45,1.7)
   put(round,pick(stone),x,.23,z,h,h*.57,h)
   for(let k=0;k<7;k++)put(spray,pick([0x567028,0x999134,0x8d4e28]),x+Math.cos(k)*.6,h*.59,z+Math.sin(k)*.6,1.36,1.15,1,0,k,rand(-1,1))
  }
  for(let i=0;i<230;i++){
   const bank=pick([rand(-.1,2.33),rand(15.4,17.3)]),x=s*rand(3,29),z=s<0?bank:bank<8?Math.min(bank,1.01):Math.max(bank,15.99)
   put(spray,pick([0x355321,0x5f6b2c,0x7a7d26]),x,rand(-.65,.57),z,1.7,1.54,1,0,rand(-1,1),rnd())
   put(sprig,0x857b34,x,-3.07,z+Math.sign(8-z)*1.36,.54,rand(.4,2.4),.54,.24,0,.16)
  }
 }
 for(let i=0;i<52;i++){
  const a=i*PI/26,x=76*Math.cos(a),z=76*Math.sin(a),h=rand(20,46)
  put(round,0x4a5464,x,h*.38,z,18,h*.54,22,0,a,.08)
  put(round,0xffe5d4,x-h*.04,h*.86,z,6.2,h*.12,7,0,a,.08)
 }
 for(let i=0;i<1500;i++){
  const x=pick([-1,1])*rand(2.61,4.41),z=rand(-23,-.26)
  if(i%3===0)put(round,pick(stone),x,.018,z,.24,.072,.19,0,x*z)
  else put(sprig,pick([0x61802e,0xb4a458,0x50662f]),x,.07,z,.41,rand(.15,.43),.31,.19,rnd()*6,rand(-.5,.5))
 }
 for(let i=0;i<430;i++){
  const x=rand(-2.2,2.2),z=rand(-6,17)
  put(rock,pick([0xffcb26,0xce5219,0xe39a20]),x,.032,z,.054,.012,.113,0,rand(0,6),.17)
 }
 // Quays flank the crossing and hide the vertical cut in each bank.
 for(const side of [-1,1]){
  for(let j=0;j<10;j++){
   const x=4.25+j*3.1,z=8.5+side*7.45
   put(ashlar,0x938879,x,-1.97,z,3.12,4,.68)
   put(block,0xa59270,x,.08,z,3.15,.27,1.04)
   put(ashlar,0x776b60,x-1.46,-2,z-side*.35,.46,4.23,.72)
   for(let k=0;k<7;k++){
    const length=2+Math.floor(noise()*8)
    for(let n=0;n<length;n++)put(spray,0x415c26,x-1.3+k*.42,-.17*n,z-side*.69,.78,.63,1,0,.25*Math.sin(n),noise())
   }
  }
 }
 // Market goods are assembled from reusable staves, hoops, slats and fruit.
 function barrel(x,z,h){
  const r=h*.35
  for(let j=0;j<14;j++){
   const a=2*PI*j/14
   for(const dy of [-1,1]){
    const radius=r*.94
    put(boards,j%2?0x8e5f39:0x6f482b,x+Math.sin(a)*radius,h*(.5+dy*.25),z+Math.cos(a)*radius,r*.429,h*.507,.046,-dy*.105,a)
   }
  }
  for(const dy of [-.39,-.2,.2,.39])for(let j=0;j<14;j++){
   const a=2*PI*j/14,radius=r*(1.05-Math.abs(dy)*.31)
   put(cube,metal,x+Math.sin(a)*radius,h*(.5+dy),z+Math.cos(a)*radius,r*.46,.052,.043,0,a)
  }
  put(log,timber,x,h*.49,z,r*.93,h*.95,r*.93)
  for(let j=-3;j<=3;j++)put(boards,0x906140,x+j*r*.219,h*.978,z,r*.206,.041,2*r*Math.sqrt(.72-(j*.219)**2))
 }
 function basket(x,z,y){
  for(const s of [-1,1])for(let j=0;j<3;j++){
   put(boards,0xab794c,x+s*.493,y+.08+.151*j,z,.06,.136,.81)
   put(boards,0x9b6840,x,y+.08+.151*j,z+s*.39,1.02,.136,.065)
  }
  for(const s of [-1,1])for(const a of [-1,1])put(boards,timber,x+s*.43,y+.25,z+a*.33,.09,.5,.09)
  for(let i=0;i<24;i++){
   put(round,i%4===1?0xd79a22:0xa43118,x+rand(-.39,.39),y+rand(.37,.53),z+rand(-.3,.3),.099,.09,.099)
  }
 }
 for(const s of [-1,1]){
  barrel(3.39*s,-1.46,1.07)
  barrel(3.07*s,-2.21,.84)
  barrel(3.55*s,-8.1,1.16)
  basket(3.18*s,-6.8,.04)
  basket(3.45*s,-12.13,.03)
  basket(3.45*s,-12.13,.56)
  for(let j=0;j<130;j++){
   const z=rand(-14,0),x=s*rand(2.45,3.88),h=rand(.14,.4)
   put(spray,pick([0x314d1c,0x7c913d,0x516327]),x,h*.51,z,h*2.35,h*1.9,1,0,rand(-1,1),rnd())
   if(j%3===0)put(rock,pick([0xffba25,0xf5ce9c,0xcc5636]),x,h,z,.054,.051,.058)
  }
 }
 for(const [geo,list] of groups){
  const m=new T.InstancedMesh(geo,geo===block||geo===round?finishes[0]:geo===boards||geo===log?finishes[1]:geo===plaster?finishes[2]:geo===tiles?finishes[3]:geo===pane?lit:geo===spray?foliage:geo===canopy||geo===sprig?leaves:solid,list.length)
  list.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,col)})
  m.receiveShadow=true;m.castShadow=geo!==pane&&geo!==sprig&&geo!==spray
  scene.add(m)
 }
 const reflection=river(clock,grain)
 scene.add(reflection)
 const firelight=[-1,1].map(s=>{
  const light=new T.PointLight(0xff8427,4.2,5.7,1.7)
  light.position.x=s*2.07;scene.add(light);return light
 })
 const falling=new T.InstancedMesh(rock,solid,85)
 falling.frustumCulled=false
 const drift=Array.from({length:85},(_,i)=>{
  falling.setColorAt(i,new T.Color(pick([0xffc025,0xd86a15,0xb74122])))
  return [rand(-6,6),rand(-11,19),rand(0,9),rand(.52,1.24)]
 })
 scene.add(falling)
 const sky=new T.Mesh(new T.SphereGeometry(132,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
  uniforms:{grain:{value:grain}},vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(d,1.);}`,
  fragmentShader:`varying vec3 d;uniform sampler2D grain;
  void main(){
   vec3 v=normalize(d);
   float a=max(0.,dot(v,normalize(vec3(-.34,.31,-1.))));
   vec3 c=mix(vec3(1.,.52,.27),vec3(.045,.15,.33),smoothstep(.06,.65,v.y));
   vec2 q=v.xz/(.06+max(0.,v.y));
   float cloud=texture2D(grain,q*.021).r+.29*texture2D(grain,q*.062).r+.13*texture2D(grain,q*.13).r+.07*texture2D(grain,q*.31).r;
   c=mix(c,vec3(1.,.71,.56),.31*smoothstep(.5,.98,cloud));
   c+=vec3(1.,.65,.28)*(1.04*pow(a,16.)+2.8*pow(a,180.)+6.*smoothstep(.9994,.9997,a));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }))
 scene.add(sky)
 scene.fog=new T.FogExp2(0xe2b492,.016)
 const sun=new T.DirectionalLight(0xffd193,3.68)
 sun.position.set(-19,26,-13);sun.target.position.z=4;sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.025;sun.shadow.bias=-.00027
 Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.5,far:84});sun.shadow.camera.updateProjectionMatrix()
 scene.add(sun,sun.target,new T.HemisphereLight(0xd4e2ff,0x957269,1.27))
 const motes=new T.BufferGeometry()
 motes.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:275},()=>[rand(-8,8),rand(.1,8),rand(-11,17)]).flat(),3))
 const dust=new T.Points(motes,new T.PointsMaterial({map:glowMap,color:0xffdb79,transparent:true,depthWrite:false,size:.115,blending:T.AdditiveBlending}))
 scene.add(dust)
 return (t,player,showRiver,eye)=>{
  reflection.visible=showRiver
  for(const [i,light] of firelight.entries()){
   const phase=(player.z-.3)/5.5
   light.position.z=.3+5.5*Math.round(phase)
   light.position.y=2.36
   light.intensity=(4.6+.27*Math.sin(t*6+i))*Math.max(0,1-Math.abs(light.position.z-player.z)/2.75)
  }
  drift.forEach(([x,z,phase,v],i)=>{
   const h=9-((t*v+phase)%9)
   dummy.position.set(x+1.3*Math.sin(t*v+i),h,z+.78*Math.cos(t+i))
   dummy.rotation.set(t*v*2,i+t,Math.sin(i+t)*1.2)
   dummy.scale.set(.051,.008,.094).multiplyScalar(Math.min(1,h*3)*T.MathUtils.smoothstep(dummy.position.distanceTo(eye),.85,2.65))
   dummy.updateMatrix();falling.setMatrixAt(i,dummy.matrix)
  })
  falling.instanceMatrix.needsUpdate=true
  clock.value=t;dust.position.set(Math.sin(t*.6),Math.sin(t*.45)*.6,Math.cos(t*.45))}
}
