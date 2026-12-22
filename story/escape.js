import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import en from './en.json'

const V=T.Vector3,pi=Math.PI,smooth=T.MathUtils.smoothstep
// The escape deck is a separate render set. It shares the village's ground curve.
export function makeEscape(world,prison){
 const scene=new T.Scene(),ground=z=>world.ground(0,z)
 scene.fog=new T.FogExp2(0xcb9190,.032)
 scene.background=new T.Color(0xf4bd93)
 const sun=new T.DirectionalLight(0xffdfba,2.6)
 sun.position.set(9,10,4)
 scene.add(sun,new T.HemisphereLight(0xffece6,0x8076ae,1.6))
 const ink=0x312b46,brass=0xb67944
 const lit=new T.MeshBasicMaterial({color:0xffcf72})
 const rock=new T.MeshLambertMaterial({color:0x92859c,map:world.ashlar})
 const batches=new Map()
 function add(g,m,x,y,z,a=0,b=0){
  if(!batches.has(m))batches.set(m,[])
  g.rotateX(b).rotateZ(a).translate(x,y,z)
  batches.get(m).push(g);return g
 }
 function box(m,x,y,z,w,h,d,a=0,b=0){return add(new T.BoxGeometry(w,h,d),m,x,y,z,a,b)}
 function shaft(m,x,y,z,r,h,r2=r){add(new T.CylinderGeometry(r,r2,h,10),m,x,y,z)}
 const slope=z=>-Math.atan(ground(z+.5)-ground(z-.5))
 for(const [lo,hi] of [[11,25],[27.2,45]]){
  const count=Math.round(hi-lo),len=(hi-lo)/count
  for(let j=0;j<count;j++){
   const z=lo+(j+.5)*len,y=ground(z),a=slope(z)
   for(let i=-2;i<=2;i++)box(rock,i,y-.31,z,.995,.6,len-.005,0,a)
   for(const s of [-1,1]){
    box(brass,s*2.39,y,z,.21,.12,len,0,a)
    box(lit,s*1.68,y+.012,z,.055,.025,len,0,a)
    if(z<30||z>35)box(ink,s*2.61,y-.56,z,.36,1.22,len,0,a)
   }
  }
 }
 for(const z of [23,23.65,24.3]){
  for(const s of [-1,1])add(new T.BoxGeometry(1,.045,.12).rotateY(s*.47),lit,s*.45,ground(z)+.036,z)
 }
 for(const z of [14,21,30,40]){
  const y=ground(z)
  for(const s of [-1,1]){
   const x=s*3.1
   shaft(ink,x,y-.5,z,.5,9,1)
   for(const h of [0,.65,3.6,4]){
    shaft(brass,x,y+h,z,.72,.28)
    shaft(lit,x,y+h+.17,z,.7,.05)
   }
   shaft(ink,x,y+5,z,.028,2.1,.65)
  }
  for(let i=0;i<21;i++){
   const a=(i+.5)*pi/21
   box(i===10?brass:rock,3.1*Math.cos(a),y+4+3.1*Math.sin(a),z,.61,.51,.87,a)
   box(lit,2.8*Math.cos(a),y+4+2.8*Math.sin(a),z,.07,.423,.89,a)
  }
 }
 // Painted horizon on the inner surface of a single cylinder.
 const canvas=document.createElement('canvas');canvas.width=3072;canvas.height=768
 const ctx=canvas.getContext('2d')
 const gradient=ctx.createLinearGradient(0,0,0,768)
 for(const [stop,c] of [[0,'#282548'],[.27,'#985879'],[.45,'#ffbb82'],[.5,'#ffe3aa'],[.59,'#b77288'],[.87,'#46305c'],[1,'#211633']])gradient.addColorStop(stop,c)
 ctx.fillStyle=gradient;ctx.fillRect(0,0,3072,768)
 let seed=5823
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let j=0;j<260;j++){
  const x=random()*3072,y=random()*230+86
  ctx.fillStyle=j%3?'#ffe2ad33':'#622c5426'
  ctx.beginPath();ctx.ellipse(x,y,14+random()*120,1+random()*5,-.06,0,pi*2);ctx.fill()
 }
 for(const [x,y] of [[1536,337],[0,337],[3072,337]]){
  const g=ctx.createRadialGradient(x,y,18,x,y,153)
  g.addColorStop(0,'#fff9bf');g.addColorStop(1,'#ff915200')
  ctx.fillStyle=g;ctx.fillRect(x-154,y-154,308,308)
  ctx.fillStyle='#ffffda';ctx.beginPath();ctx.arc(x,y,26,0,2*pi);ctx.fill()
 }
 for(let k=0;k<5;k++){
  ctx.fillStyle=['#d4867b88','#aa61779e','#904d70ba','#61355ebe','#37274bdc'][k]
  ctx.beginPath();ctx.moveTo(0,768)
  for(let x=0;x<=3080;x+=8){
   const y=390+38*k+32*Math.sin(x*.016+k)+Math.sin(x*.004+k)*42-23*random()
   ctx.lineTo(x,y)
  }
  ctx.lineTo(3080,768);ctx.fill()
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const horizon=new T.Mesh(new T.CylinderGeometry(55,55,84,64,1,true),new T.MeshBasicMaterial({map,side:T.BackSide,fog:false}))
 horizon.rotation.y=pi;horizon.position.set(0,4,26);scene.add(horizon)
 const violet=new T.MeshBasicMaterial({color:0xe09aff})
 for(const s of [-1,1]){
  for(let j=0;j<20;j++){
   const x=s*(10+random()*19),z=5+2.65*j,y=3+random()*9
   shaft(ink,x,y-17,z,1.6,34,3)
   for(const h of [0,-.74,-3])shaft(0xaf6d57,x,y+h,z,1.98,.22)
   shaft(0x44314e,x,y+2.4,z,.02,5.1,1.67)
   box(violet,x-1.65*s,y-5.6,z,.14,4.1,.14)
  }
  for(const z of [14,21,30,40]){
   const x=s*3.1,y=ground(z)
   shaft(ink,x,y-11,z,1,16,1.8)
   for(const h of [-3.4,-2.7,-1.8,.35,1.05,3.44,4.4])shaft(brass,x,y+h,z,.81,.17,.72)
   for(const a of [0,.785,1.57,2.356,3.14,3.927,4.71,5.5]){
    const u=x+Math.sin(a)*.595,v=z+Math.cos(a)*.595
    shaft(brass,u,y+2.22,v,.052,2.28,.086)
   }
   for(let i=0;i<4;i++)box(ink,s*(2.92-i*.19),y-.3-i*.21,z,1.58-i*.1,.3,1.66+i*.09)
   box(brass,s*2.45,y+2.92,z,.98,.12,.17)
   shaft(ink,2.12*s,y+2.53,z,.032,.8)
   shaft(lit,2.12*s,y+2.03,z,.166,.63,.203)
   for(const h of [1.69,2.36])shaft(brass,2.12*s,y+h,z,.28,.13,.25)
   for(let i=0;i<4;i++)shaft(ink,s*2.12+.18*Math.cos(i*pi/2),y+2.03,z+.18*Math.sin(i*pi/2),.024,.66)
   for(const h of [1.15,2.86,3.34])shaft(lit,x,y+h,z,.72,.032)
  }
  for(let i=0;i<16;i++){
   const x=s*(3.2+random()*2.6),z=13+i*1.86
   const height=.6+random()*3.45
   shaft(0x49385c,x,-6,z,.25,height*2,1.2)
   shaft(violet,x,-6+height,z,.27,.13,.38)
  }
  for(const z of [25,27.2]){
   box(brass,s*1.23,ground(z)-.155,z,2.54,.31,.19)
   box(violet,s*1.23,ground(z)-.124,z,2.56,.047,.22)
  }
 }
 // Last threshold faces the sunrise, with a stylized open solar crown.
 const cy=ground(40)+4
 for(let i=0;i<33;i++){
  const a=i*pi/32
  box(brass,3.78*Math.cos(a),cy+3.78*Math.sin(a),40,i%4?.87:1.6,.15,.25,a)
  box(lit,3.56*Math.cos(a),cy+3.56*Math.sin(a),40,.095,.37,.3,a)
 }
 // Anchor the third arch to a fractured landing. Match the village sunburst.
 for(const s of [-1,1]){
  for(const z of [14,21,30,40]){
   const y=ground(z),x=s*3.1
   for(const sign of [-1,1]){
    const v=z+sign*.66
    box(ink,x,y+2.1,v,.64,1.8,.1)
    box(brass,x,y+2.1,v+sign*.08,.47,.47,.09,pi/4)
    box(lit,x,y+2.1,v+sign*.15,.24,.24,.055,pi/4)
    for(const k of [-1,1]){
     box(brass,x+k*.285,y+2.1,v+sign*.07,.044,1.86,.06)
     box(brass,x+k*.11,y+2.61,v+sign*.08,.045,.51,.05,-k*.31)
     box(brass,x+k*.11,y+1.59,v+sign*.08,.045,.51,.05,k*.31)
    }
   }
   for(let j=0;j<6;j++){
    const a=(j+.5)*pi/12
    box(brass,s*3.12*Math.cos(a),y+4+3.12*Math.sin(a),z-.46,.32,.32,.08,pi/4+s*a)
   }
   // A hanging pennant on a tapered crossbar. Keep the jump lane clear.
   box(brass,4.5*s,y+3.57,z,2.84,.1,.1)
   for(let j=0;j<12;j++){
    const h=3.55-.12*Math.abs(j-5.5)-random()*.22
    box(j===0||j===11?brass:0x7a2144,s*(4.05+.125*j),y+3.52-h/2,z+.105*Math.sin(j*.91),.14,h,.114)
   }
   box(brass,s*4.73,y+2.21,z-.18,.58,.58,.075,pi/4)
   box(ink,s*4.73,y+2.21,z-.22,.41,.41,.065,pi/4)
  }
  for(let i=0;i<56;i++){
   const z=14+random()*26,x=s*(1.89+random()*.45),h=.04+random()*.18
   box(i%3?rock:ink,x,ground(z)+.03,z,h*1.66,h,h*1.34,random(),random())
  }
  for(const z of [21.9,28.32,36,38.2]){
   const y=ground(z)
   for(let j=0;j<8;j++)box(brass,s*(.19+j*.197),y+.022,z+.28*j/8,.154,.03,.086,0,slope(z))
  }
 }
 // A lit threshold makes the exit readable against the pastel horizon.
 for(let j=0;j<2;j++){
  const arch=new T.TorusGeometry(2.45+j*.19,.044,6,52,pi)
  add(arch,lit,0,cy,40.06)
  for(const side of [-1,1])box(lit,side*(2.45+j*.19),cy-2,40.06,.076,4,.08)
 }
 const gate=new T.Mesh(new T.PlaneGeometry(4.85,7.3),new T.MeshBasicMaterial({color:0xffdfa0,map:world.shade,transparent:true,opacity:.86,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))
 gate.position.set(0,cy-1.61,40.5);scene.add(gate)
 const cue=new T.Group();scene.add(cue)
 for(const s of [-1,1]){
  const bar=new T.Mesh(new T.BoxGeometry(.29,.05,.05),lit)
  bar.position.x=s*.107;bar.rotation.z=s*.63;cue.add(bar)
 }
 const lanternGold=new T.MeshBasicMaterial({color:0xffebae})
 for(const s of [-1,1])for(const z of [14,21,30,40]){
  const y=ground(z)
  for(const h of [1.65,2.41]){
   shaft(ink,s*2.12,y+h,z,.225,.058,.244)
   shaft(lanternGold,s*2.12,y+h+.028,z,.24,.026)
  }
  shaft(brass,s*2.12,y+1.54,z,.12,.22,.006)
  shaft(brass,s*2.12,y+2.51,z,.015,.17,.21)
  for(const k of [-1,1]){
   box(ink,s*2.12+k*.076,y+2.07,z-.17,.027,.42,.04,-k*.39)
   box(ink,s*2.12+k*.076,y+1.958,z-.17,.027,.42,.04,k*.39)
  }
  for(const h of [.2,.56,3.93])shaft(ink,3.1*s,y+h,z,.765,.042)
 }
 for(const z of [24.82,27.42]){
  const y=ground(z)
  box(violet,0,y+.034,z,4.91,.044,.085)
  for(let j=0;j<24;j++){
   const x=(j-11.5)*.203
   box(ink,x,y-.11,z,.197,.42,.16,random()*.4)
   box(violet,x,y+.107,z,.148,.026,.067)
  }
 }
 const lights=[]
 for(const z of [14,21,30,40])for(const s of [-1,1]){
  const sprite=new T.Sprite(new T.SpriteMaterial({map:world.shade,color:0xff9436,transparent:true,opacity:.44,depthWrite:false,blending:T.AdditiveBlending}))
  sprite.position.set(2.12*s,ground(z)+2.02,z-.22);sprite.scale.setScalar(2.45)
  scene.add(sprite);lights.push(sprite)
 }
 const trail=new T.BufferGeometry(),seeds=[]
 for(let j=0;j<230;j++)seeds.push(random()*18-9,random()*9+2,random()*30+11)
 trail.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
 const ash=new T.Points(trail,new T.PointsMaterial({size:.065,color:0xffdf97}))
 scene.add(ash)
 const debris=[]
 for(let i=0;i<25;i++){
  const g=new T.BoxGeometry(.85,.61,1.05)
  const o=new T.Mesh(g,rock)
  scene.add(o);debris.push(o)
 }
 for(const [m,parts] of batches){
  const material=typeof m==='number'?new T.MeshLambertMaterial({color:m}):m
  scene.add(new T.Mesh(mergeGeometries(parts),material))
 }
 function animate(t,opening){
  ash.position.y=.63*Math.sin(t);ash.position.x=.5*Math.cos(t*.61)
  lights.forEach((l,i)=>l.material.opacity=.28+.032*Math.sin(i+t*4))
  debris.forEach((o,i)=>{
   const k=opening?t-.4-(i%6)*.28:((t+((i*43)%19)*.46)%6)
   const s=i%2?1:-1
   o.position.set(s*(opening?3.3+Math.floor(i/6)*.88:5+(i*17)%7),ground(25)-(opening?0:-5)-3*Math.max(0,k)**2,22+i%6*1.25)
   o.rotation.set(.34*k+i,k*.83,k*.17);o.scale.setScalar(.19+(i%8)*.08)
   o.visible=k<3
  })
 }
 function render(renderer,cam,rig,shadow){
  const objects=[rig,shadow,prison.ally],parents=objects.map(o=>o.parent)
  scene.add(...objects)
  try{renderer.render(scene,cam)}finally{objects.forEach((o,i)=>parents[i].add(o))}
 }
 function companion(x,z,t,walk,reach=0,lift=0,angle=0){
  prison.pose(x,z,angle,t,walk,reach)
  prison.ally.position.y=ground(z)+.04+lift
  prison.ally.visible=true
 }
 function travel(p,t,walk,saved,pull){
  animate(t,false)
  cue.visible=!saved&&p.z>=29.5&&!pull
  cue.position.set(2.53,ground(33)+.94+.065*Math.sin(4*t),33)
  if(saved)companion(Math.min(1.78,p.x+1.17),p.z-.92,t,walk)
  else if(p.z<25)companion(Math.min(1.8,p.x+1.12),p.z-.8,t,walk)
  else{
   const u=smooth(p.z,25,30),v=smooth(pull,.6,2.05)
   companion(1.18+1.44*u-1.55*v,24+9*u,t,1-u,1.96*u*(1-v),Math.sin(pi*u)*1.2-1.00*u*(1-v)+.47*Math.sin(pi*v),-pi*.5*u)
  }
 }
 function opening(t,cam,rig,shadow,motion){
  animate(t,true);cue.visible=false
  const u=motion?smooth(t,4.5,9.8):1
  rig.position.set(0,ground(16),16);rig.rotation.y=0
  shadow.position.set(0,ground(16)+.04,16)
  companion(1.22,15.65,t,0,.6)
  cam.position.set(13*(1-u)-.49*u,ground(16)+1.95+3*(1-u),24-12.12*u)
  cam.lookAt(-.49*u,ground(16)+1.155,24-8*u)
 }
 function pullView(t,cam,rig){
  const bend=smooth(t,0,.56)*(1-smooth(t,1.3,2.1))
  rig.position.set(1.78-1.46*smooth(t,1,2.19),ground(33)-bend*.36,33)
  rig.rotation.y=pi/2
  rig.getObjectByName('Spine').rotation.x+=bend*.8
  const arm=rig.getObjectByName('UpperArmL')
  const dir=arm.parent.worldToLocal(new V(2.35,ground(33)+.53,32.85)).sub(arm.position).normalize()
  arm.quaternion.slerp(new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir),bend)
  cam.position.set(3.11,ground(33)+1.47,30.99)
  cam.lookAt(1.77,ground(33)+.73,33)
 }
 function ending(t,cam,rig,forest,motion){
  const u=smooth(t,0,1.45),v=motion?smooth(t,0,10):0
  rig.position.set(0,ground(51)-.48*u,51);rig.rotation.y=pi
  for(const s of ['L','R']){
   rig.getObjectByName('Thigh'+s).rotation.x-=1.26*u
   rig.getObjectByName('Shin'+s).rotation.x+=1.19*u
  }
  companion(-1.15,51.1,t,0,0,0,pi)
  const wolf=forest.wolf
  forest.wp.set(1.48,ground(51.3),51.3)
  wolf.root.rotation.y=pi+.48
  wolf.pose(t,0,.68*smooth(t,1.3,3),0,0,0)
  forest.shadow.position.copy(forest.wp);forest.shadow.position.y+=.04
  cam.position.set(-1.84+1.7*v,10.2-.21*v,55.1+v)
  cam.lookAt(.12,ground(51)+1.11,48.7)
 }
 return {render,travel,opening,pullView,ending,companion}
}
