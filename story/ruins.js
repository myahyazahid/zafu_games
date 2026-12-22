import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const V=T.Vector3,pi=Math.PI,tau=2*pi,ease=T.MathUtils.smoothstep
export const order=['moon','claw','eye']
export function sanctuary(scene,world,forest){
 const lab=new T.Group(),span=new T.Group(),vision=new T.Group()
 scene.add(lab,span,vision)
 const metal=0x263644,gold=0xe1a759,rock=0x817877,green=0x245552
 const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const stone=new T.MeshLambertMaterial({map:world.ashlar,color:new T.Color(2.7,2.8,3),vertexColors:true})
 const fire=new T.MeshBasicMaterial({color:new T.Color(3,1.35,.29)})
 const mint=new T.MeshBasicMaterial({color:new T.Color(.42,2.3,1.52)})
 let parts=[]
 function put(g,c,x,y,z,a=0,b=0){
  g.rotateZ(a).rotateY(b).translate(x,y,z)
  const rgb=[],tint=new T.Color(c)
  for(let j=0;j<g.attributes.position.count;j++)rgb.push(...tint.toArray())
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  parts.push(g.index?g.toNonIndexed():g)
 }
 function box(c,x,y,z,w,h,d,a,b){put(new T.BoxGeometry(w,h,d),c,x,y,z,a,b)}
 function batch(group,mat=solid){
  const m=new T.Mesh(mergeGeometries(parts),mat);parts=[]
  m.receiveShadow=true;group.add(m);return m
 }
 function loop(r,t,c,x,y,z){put(new T.TorusGeometry(r,t,6,48),c,x,y,z)}
 function lamp(group,x,y,z){
  for(const dy of [-.22,.22])box(gold,x,y+dy,z,.33,.055,.33)
  for(const a of [-1,1])for(const b of [-1,1])box(metal,x+a*.13,y,z+b*.13,.035,.42,.035)
  put(new T.OctahedronGeometry(.16),gold,x,y+.29,z)
  batch(group)
  box(gold,x,y,z,.225,.42,.225);batch(group,fire)
  const glow=new T.Sprite(new T.SpriteMaterial({map:world.shade,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xff8a29,opacity:.66}))
  glow.scale.setScalar(1.7);glow.position.set(x,y,z);group.add(glow)
 }
 function glyph(i,c){
  if(!i)put(new T.TorusGeometry(.36,.089,8,40,4.57),c,.07,0,0,.856)
  if(i===1)for(let j=-1;j<=1;j++)box(c,j*.23,0,0,.074,.83-Math.abs(j)*.18,.076,-.3)
  if(i===2){
   for(let s of [-1,1])put(new T.TorusGeometry(.57,.042,6,24,2.06),c,0,-s*.31,0,s>0?.54:pi+.54)
   put(new T.OctahedronGeometry(.155),c,0,0,0)
  }
 }
 // Anchor the dial beyond its floor pad so the player can stand on the pad.
 const rings=[]
 for(const [i,[x,z,a]] of [[-47,17.28,pi],[-51.36,13,pi/2],[-50,6.18,0]].entries()){
  const stand=new T.Group();lab.add(stand);stand.position.set(x,5,z);stand.rotation.y=a
  for(let j=0;j<18;j++){
   const angle=tau*j/18
   box(j%2?rock:0x9a9686,1.13*Math.cos(angle),1.65+1.13*Math.sin(angle),0,.37,.379,.42,angle)
  }
  for(const s of [-1,1]){
   for(let j=0;j<5;j++)box(rock,s*1.23,.21+j*.415,0,.42,.41,.65)
   box(rock,s*1.23,.13,0,.72,.26,.92)
  }
  batch(stand,stone)
  for(const r of [.86,.96,1.285])loop(r,.028,gold,0,1.65,.22)
  for(const s of [-1,1]){
   for(const y of [.35,1.84,2.09])box(gold,s*1.23,y,0,.57,.068,.76)
   lamp(stand,s*1.23,2.37,0)
  }
  for(const s of [-1,1])box(gold,0,2.93,.23,.15,.32,.13,s*.62)
  batch(stand)
  const dial=new T.Group();dial.position.set(0,1.65,.17);stand.add(dial)
  put(new T.CylinderGeometry(.89,.89,.18,40).rotateX(pi/2),green,0,0,0)
  for(let j=0;j<32;j++){
   const q=j*tau/32
   box(j%4?gold:0xffe1a8,.738*Math.sin(q),.738*Math.cos(q),.11,.036,j%4?.064:.142,.034,-q)
  }
  for(const r of [.59,.82])loop(r,.027,gold,0,0,.121)
  batch(dial)
  glyph(i,gold);const mark=batch(dial,fire);mark.position.z=.15
  for(let k=0;k<12;k++){
   const b=k*pi/6
   put(new T.OctahedronGeometry(.069),gold,1.119*Math.sin(b),1.65+1.119*Math.cos(b),.257)
  }
  for(const s of [-1,1]){
   box(green,s*1.23,1.08,.341,.17,1.4,.033)
   for(const y of [.6,1.54])box(gold,s*1.23,y,.37,.107,.107,.036,.785)
  }
  batch(stand)
  rings.push({stand,dial,mark})
 }
 // Broken specimen pen and observation desk. Its chart faces down the entry lane.
 const cage=new T.Group();lab.add(cage);cage.position.set(-43.82,5,17.34);cage.rotation.y=pi
 for(const y of [.14,2.83])box(rock,0,y,0,3.42,.26,1.73)
 batch(cage,stone)
 for(const s of [-1,1])for(let j=0;j<=12;j++){
  if(s>0&&j>3&&j<9)continue
  box(metal,-1.5+j*.25,1.48,s*.73,.065,2.62,.064)
 }
 for(const h of [.32,2.61])box(gold,0,h,.74,3.2,.063,.09)
 for(let j=0;j<5;j++){
  const x=.48-j*.217
  box(metal,x,2.12,.77+.12*j,.054,1.15,.056,-.15)
  box(metal,x-.23,1,.77+.12*j,.053,1.17,.053,-.26)
 }
 box(0x764529,-1.25,.88,1.3,1.48,.14,.85)
 for(const s of [-1,1])for(const a of [-1,1])box(metal,-1.25+s*.61,.43,1.3+a*.34,.11,.9,.11)
 batch(cage);lamp(cage,-.43,1.2,1.29)
 const paper=document.createElement('canvas');paper.width=512;paper.height=384
 const ctx=paper.getContext('2d')
 ctx.fillStyle='#cfad75';ctx.fillRect(0,0,512,384)
 ctx.strokeStyle=ctx.fillStyle='#402d29';ctx.lineWidth=7
 for(let j=0;j<2100;j++){
  ctx.fillStyle=j%2?'#70461a17':'#ffeac834'
  ctx.fillRect(j*37.123%512,(j*j*17.291)%384,1+j%7,1+j%2)
 }
 ctx.fillStyle=ctx.strokeStyle
 ctx.strokeRect(10,10,492,364)
 ctx.font='bold 29px Georgia';ctx.fillText('SUBJECT',36,57)
 for(let i=0;i<3;i++)ctx.fillRect(197,31+i*11,218,9)
 ctx.stroke(new Path2D('M135 191 L132 95 L187 131 Q239 105 292 131 L354 94 L345 191 L244 265 Z M166 160 L218 177 L187 183 Z M322 160 L271 177 L302 183 Z M226 222 L263 222 L245 237 Z M135 300 A30 30 0 1 0 135 348 Q96 326 135 300 M223 300 l-15 48 M244 300 l-15 48 M265 300 l-15 48 M332 323 Q378 278 426 323 Q378 366 332 323'))
 ctx.beginPath();ctx.arc(379,323,13,0,tau);ctx.fill()
 ctx.strokeStyle='#ac3020';ctx.lineWidth=10;ctx.stroke(new Path2D('M323 115 L286 158 L310 151 L269 216'))
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace
 box(0x442917,-1.25,1.46,1.32,1.246,.954,.064)
 for(const x of [-1.8,-.7])for(const y of [1.06,1.86])put(new T.IcosahedronGeometry(.03,1),gold,x,y,1.383)
 batch(cage)
 const sketch=new T.Mesh(new T.PlaneGeometry(1.18,.885),new T.MeshBasicMaterial({map}))
 sketch.position.set(-1.25,1.46,1.37);cage.add(sketch)
 // Weathered arcades at the rim of the sanctuary and across the ravine.
 for(const [group,x,y,z,n] of [[lab,-58,5,19.5,6],[span,-45,-3,-21,9]]){
  for(let j=0;j<n;j++){
   const cx=x+j*4.2
   if(group===span){
    box(rock,cx,-17,z,1.42,28,1.63)
    for(let k=0;k<3;k++)box(rock,cx,-4-k*3,z,1.84,.45,2.1)
   }
   for(let k=0;k<12;k++)box(rock,cx,y+.42+k*.85,z,1.07,.846,1.42)
   for(const h of [1.2,7.5,10.1])box(rock,cx,y+h,z,1.46,.31,1.78)
   if(j===n-1)continue
   for(let k=0;k<13;k++){
    const a=(k+.5)*pi/13
    box(rock,cx+2.1+2.1*Math.cos(a),y+10.18+2.1*Math.sin(a),z,.71,.496,1.32,a)
   }
  }
  batch(group,stone)
 }
 for(const [edge,s] of [[-31,-1],[-25,1]]){
  for(let j=0;j<8;j++){
   const x=edge+s*(j+.5)
   box(rock,x,6.99,-13,.986,.078,4.18)
   for(const a of [-1,1])box(rock,x,6.46,-13+a*2.19,.97,.84,.49)
  }
  batch(span,stone)
  for(const a of [-1,1]){
   const x=edge+s*.41,z=-13+a*2.14
   box(metal,x,7.49,z,.54,1.07,.55)
   for(const y of [7.25,7.95,8.06])box(gold,x,y,z,.61,.078,.6)
   lamp(span,x,8.29,z)
   for(let j=0;j<7;j++){
    box(gold,edge+s*(j+.5),7.037,z-a*.45,.99,.024,.045)
    box(gold,edge+s*(j+.5),7.043,z-a*.58,.125,.032,.125,0,.785)
   }
   batch(span)
  }
 }
 // A lower tier carries the arcade down through the clouds.
 for(let j=0;j<9;j++){
  const x=-45+4.2*j
  for(const h of [5.92,7.02]){
   box(gold,x,h,-20.18,1.26,.092,.19)
   box(green,x,h-.22,-20.18,1.17,.28,.17)
  }
  box(metal,x,5.41,-20.21,.65,2.53,.13)
  box(gold,x,5.15,-20.32,.31,.31,.14,.785)
  for(let k=0;k<3;k++)box(green,x-.21+k*.21,3.69+k*.17,-20.24,.19,.95,.071)
 }
 batch(span)
 for(const [edge,s] of [[-31,-1],[-25,1]]){
  for(const z of [-15.21,-10.79]){
   for(let j=0;j<4;j++)box(rock,edge+s*(1.11+j*.36),5.94-j*.53,z,1.85,.57,.66)
   for(let j=0;j<11;j++)put(new T.TorusGeometry(.127,.035,5,12),gold,edge+s*.7,6.1-j*.22,z+.21,0,j%2?1.22:0)
  }
  box(rock,edge+s*2.47,-2,-13,2.31,15.7,4.77)
 }
 batch(span,stone)
 const mist=new T.Mesh(new T.PlaneGeometry(180,180),new T.MeshBasicMaterial({color:0x223d56}))
 for(let j=0;j<18;j++){
  const x=-48+j*2.1,y=3+3*Math.sin(j*2.34)
  put(new T.CylinderGeometry(1.21,2.63,16,7),0x354452,x,y-6,-30-j%3)
  put(new T.ConeGeometry(1.23,3+j%3,7),0x233c43,x,y+3.5,-30-j%3)
 }
 batch(span)
 mist.rotation.x=-pi/2;mist.position.set(-29,-16,-18);span.add(mist)
 const motes=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(132*3),3)
 motes.setAttribute('position',positions)
 const scent=new T.Points(motes,new T.PointsMaterial({map:world.shade,color:new T.Color(3,1.65,.24),transparent:true,depthWrite:false,blending:T.AdditiveBlending,size:.261}))
 scent.frustumCulled=false;scene.add(scent)
 const beams=[]
 for(let j=0;j<3;j++){
  const shaft=new T.Mesh(new T.CylinderGeometry(.28,.81,10,24,1,true),new T.MeshBasicMaterial({color:0x82ffe7,transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending}))
  vision.add(shaft);beams.push(shaft)
  loop(1.86,.036,gold,0,0,0)
  const ring=batch(vision,mint);ring.rotation.x=pi/2;ring.position.set(-50,5.4+j,8);shaft.userData.ring=ring
 }
 let inspect=0
 function update(run,p,t,dt){
  lab.visible=run.id==='ruins'&&run.flags.includes('doorway')
  span.visible=forest.restored&&p.x<-10
  vision.visible=false
  scent.visible=span.visible&&forest.shape&&run.id==='ruins'
  if(!dt||!lab.visible||forest.restored)inspect=0
  inspect=Math.max(0,inspect-dt)
  if(lab.visible)rings.forEach(({stand,dial,mark},i)=>{
   stand.position.y=forest.restored?1.46:5
   const done=run.flags.includes(order[i])
   dial.rotation.z=dt?T.MathUtils.damp(dial.rotation.z,done?0:2.1,6,dt):done?0:2.1
   mark.material=done?mint:fire
  })
  if(scent.visible){
   for(let i=0;i<positions.count;i++){
    const d=(i*.272+t*2.75)%36
    const x=-50+Math.max(0,d-21)+1.76*Math.exp(-((d-2)**2)*.175),z=Math.max(-13,8-d)
    positions.setXYZ(i,x+.24*Math.sin(i+t*2),world.ground(x,z)+.64+.22*Math.cos(i+t*3),z+.23*Math.cos(i+t))
   }
   positions.needsUpdate=true
  }
 }
 function inspectCamera(cam,motion){
  if(!inspect)return
  const u=motion?ease(3-inspect,.36,1.55):1
  const local=(x,y,z)=>cage.localToWorld(new V(x,y,z))
  cam.position.copy(local(-.24-1.01*u,1.62,3.69-.68*u))
  cam.lookAt(local(-1.25*u,1.43,1.37))
 }
 function transform(t,cam,rig,shadow,motion){
  const u=motion?t:0,form=t>=6.4
  vision.visible=true;shadow.visible=false;rig.visible=!form
  rings.forEach(({stand,dial,mark},i)=>{
   dial.rotation.z=2.1*(1-ease(t,0,1.2))*(i===2?1:0)
   mark.material=i===2&&t<1.2?fire:mint
   stand.position.y=5-3.54*ease(t,8.6,11.8)
  })
  rig.position.set(-50,5,8);rig.rotation.y=0
  const spirit=forest.spirit
  spirit.root.visible=form;spirit.root.position.set(-50,5,8);spirit.root.rotation.y=.3
  spirit.pose(t,0,0,0,1-ease(t,6.4,8.5),0)
  beams.forEach((b,j)=>{
   const a=j*tau/3+u*.47,r=(1-ease(t,3,6.4))*1.25
   b.position.set(-50+r*Math.sin(a),10,8+r*Math.cos(a))
   b.material.opacity=(.068+.54*ease(t,5.6,6.36))*(1-ease(t,6.44,8.6))
   const ring=b.userData.ring
   ring.position.y=5.12+ease(t,j,5)*(.1+j*.66)
   ring.scale.setScalar((.91-.16*j)*(1-ease(t,6.2,8)))
  })
  if(t<4.5)cam.position.set(-50+Math.sin(u*.4)*1.8,13-u*.46,9.5+u*.55)
  else cam.position.set(-48.76+.12*(u-5),6.46,10.95+.086*(u-5))
  cam.lookAt(-50,form?5.91:6.1,8)
 }
 function limit(p,oldX,oldZ){
  if(!lab.visible)return
  if(!forest.restored)for(const {stand} of rings){
   const {x,z}=stand.position,side=x===-51.36
   const w=side?.57:1.62,d=side?1.62:.57
   if(Math.abs(p.x-x)>=w||Math.abs(p.z-z)>=d)continue
   if(Math.abs(oldX-x)>=w)p.x=oldX
   else p.z=oldZ
  }
  if(Math.abs(p.x+43.82)<1.89&&Math.abs(p.z-17.34)<1.09){
   if(Math.abs(oldX+43.82)>=1.89)p.x=oldX
   else p.z=oldZ
  }
 }
 return {limit,update,transform,inspectCamera,read(){inspect=3},get inspecting(){return inspect>0},end(){vision.visible=false}}
}
