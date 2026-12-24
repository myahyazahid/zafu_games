import {relics} from './relics.js'
import {town} from './town.js'
import {villager} from './villagers.js'
import * as T from 'three'
import en from './en.json'
import {masonry} from './village-assets.js'

// Village art is batched by moving part. Coordinates match the v3 save anchors.
export async function makeVillage(scene,ground,shade,{add,branch,flush,box,ico,cyl},{materials,place},yard=false,lookout=null){
 const V=T.Vector3,wood=0x75432c,char=0x392931,ash=0x69565a,iron=0x393440,brass=0xe6a441
 const root=new T.Group(),smith=relics()
 const {block,finish}=masonry(materials)
 scene.add(root)
 function batch(parent=root){
  const obj=flush()||new T.Group()
  finish(obj)
  parent.add(obj)
  return obj
 }
 const planks=new Map([[wood,0xe9b586],[char,0x78574f],[0x854f32,0xe5b894],[0x724235,0xe7c49e],[0x945a34,0xf0c29b],[0x4d3130,0x8d6e5e]])
 function plank(color,...args){
  if(planks.has(color))block('wood',planks.get(color),...args)
  else if(color===ash)block('stone',0xbca99e,...args)
  else add(box,color,...args)
 }
 const beam=(a,b,r=.1,c=char)=>branch(new V(...a),new V(...b),r,c,1)
 const walls=[]
 // Camera-only bounds. Sweep both the shoulder offset and the boom so that
 // turning beside a corner cannot put the start of the ray inside a house.
 const solids=[],ray=new T.Ray(),hit=new V(),pivot=new V(),sideRay=new V()
 function solid(x,y,z,w,h,d){
  const box=new T.Box3().setFromCenterAndSize(new V(x,y,z),new V(w,h,d))
  solids.push(box.expandByScalar(.115))
  return box
 }
 function clearance(start,dir,length){
  ray.set(start,dir)
  for(const box of solids){
   if(box===doorBounds&&open>=.85)continue
   if(ray.intersectBox(box,hit))length=Math.min(length,hit.distanceTo(start))
  }
  return length
 }
 function cameraLimit(player,aim,offset,distance){
  if(player.z<14||Math.abs(player.x)>19)return distance
  pivot.set(player.x,aim.y,player.z)
  sideRay.subVectors(aim,pivot)
  const shoulder=sideRay.length()
  if(shoulder>0){
   sideRay.normalize()
   const reach=clearance(pivot,sideRay,shoulder)
   aim.copy(pivot).addScaledVector(sideRay,Math.max(0,reach<shoulder?reach-.02:reach))
  }
  return clearance(aim,offset,distance)
 }
 const contact=[]
 function soot(x,z,w,d){
  const y=ground(x,z)
  const stamp=new T.Object3D()
  stamp.position.set(x,y+.025,z)
  stamp.rotation.x=-Math.PI/2+Math.atan(ground(x,z+.5)-ground(x,z-.5))
  stamp.scale.set(w,d,1);stamp.updateMatrix();contact.push(stamp.matrix)
 }
 function wall(x,z,w,d){walls.push([x-w/2-.29,x+w/2+.29,z-d/2-.29,z+d/2+.29])}
 // Burned timber houses with exposed trusses, shattered windows and chimneys.
 const district=await town(root,ground,shade,materials,wall,yard)
 const fires=[]
 for(const side of [-1,1])for(const [i,z] of [28,35,42,49].entries()){
  const x=side*(yard&&side<0&&i<2?13:i===2?10:8.8),y=ground(x,z),h=4.95+.27*Math.cos(z)
  const w=2.9
  wall(x,z,w*2,5.4)
  solid(x,y+h/2,z,6.07,h+.6,5.61)
  plank(ash,x,y+.12,z,6,1.1,5.6)
  for(const s of [-1,1]){
   const u=x+s*w
   block('plaster',i%2?0xc99476:0xd7bfaa,u,y+h/2,z,.2,h,5.2)
   plank(wood,x,y+.89,z+s*2.6,5.9,1.3,.18)
   for(const j of [-1,0,1]){
    plank(char,u,y+h/2,z+j*2.65,.25,h+.5,.25)
    if(j){
     const center=z+j*1.25
     plank(char,u+s*.13,y+1.8,center,.14,1.35,1.12)
     for(const a of [-1,1]){
      plank((j+i)%2?0xe67f32:0x281f25,u+s*.21,y+1.83,center+a*.22,.04,1,.36)
      plank(wood,u+s*.24,y+1.82+a*.58,center,.33,.12,1.33)
      for(const b of [-1,1])beam([u+s*.245,y+1.35,center+a*.22+b*.17],[u+s*.245,y+2.3,center+a*.22-b*.17],.023,iron)
     }
     plank(char,u+s*.26,y+1.82,center,.08,.064,1.05)
     if((i+j)%2===0)beam([u+s*.32,y+1.16,center-.58],[u+s*.32,y+2.33,center+.55],.085,wood)
    }
    beam([u,y+h,z+j*2.65],[x,y+h+2.35,z+j*2.65],.15)
   }
   for(let j=0;j<8;j++)if((j+i+s)%4!==0)
    block('roof',j%2?0x9b726d:0x805b58,x+1.54*s,y+h+1.1,z-2.6+j*.74,4.1,.19,.72,0,0,-s*.68)
   plank(char,u,y+h,z,.34,.32,5.85)
   for(let j=0;j<8;j++)plank(j%2?char:wood,x-2.5+j*.71,y+1.92,z+s*2.55,.62,2.6+Math.cos(j),.24)
  }
  plank(ash,x+1,y+h+1,z-1,.84,4,.86)
  fires.push([x-side*2.5,y+h,z])
 }
 // Bell tower with a missing corner and a leaning spire.
 const tx=5.35,ty=ground(tx,25)
 wall(tx,25,3.4,3.4)
 solid(tx,ty+3.6,25,3.4,8,3.4)
 plank(ash,tx,ty+3.6,25,3.4,8,3.4)
 batch()
 // Threshold and splintered door thrown out onto the road.
 const base=ground(0,46)
 for(let i=0;i<6;i++)plank(i%2?wood:0x854f32,-.44+i*.27,base+.29,47.38,.26,.12,2.52-i%3*.15,-.206,0,.03)
 for(const z of [46.65,48.03])plank(iron,.23,ground(0,z)+.185,z,1.65,.08,.14)
 batch(district.ruin)
 for(const side of [-1,1]){
  block('plaster',0xd9b69a,side*3.86,base+1.5,46,4.5,3,.19)
  plank(ash,side*3.86,base+.17,46,4.5,.42,.33)
  for(const y of [.48,2.74])plank(char,side*3.86,base+y,46.15,4.5,.16,.17)
  beam([side*4.44,base+.54,46.16],[side*6,base+2.68,46.16],.13,wood)
  for(let j=0;j<6;j++){
   const x=side*(1.7+j*.8)
   if(j===3||side<0&&j===2)continue
   block('roof',0x88594e,x,base+3.34,46.15,.79,.15,1.9,.54)
   plank(char,x,base+3.21,46.15,.12,.16,2.11,.54)
  }
  for(const x of [1.54,4.35,6.1])plank(char,x*side,base+1.52,46,.25,3.4,.35)
  beam([side*1.48,base+3,46],[side*3,base+4.3,46],.14)
  wall(side*3.9,46,4.9,.32)
  solid(side*3.9,base+1.99,46,4.9,4.4,.43)
 }
 plank(char,0,base+3.06,46,12.5,.26,.39)
 solid(3,base+1.31,46.53,2.32,2.66,1.08)
 solid(0,base+3.12,46,3.1,.42,.48)
 const hinge=smith.hinge()
 for(const h of [.56,2.17]){
  const fitting=hinge.clone()
  fitting.position.set(-1.34,base+h,46.31)
  district.front.add(fitting)
 }
 plank(0x992432,-1.29,base+1.85,46.37,.16,.52,.045,0,0,.22)
 for(let i=0;i<5;i++)plank(0x982435,-1.39+i*.03,base+1.58,46.39,.022,.16+.08*Math.cos(i*5),.022,0,0,.18)
 // Recessed lookout and sliding shutter for the neighbor's reaction.
 plank(0x1f1720,3,base+1.72,46.14,1.96,1.66,.08)
 for(const x of [2,4])plank(char,x,base+1.72,46.53,.15,1.86,.9)
 for(const h of [.84,2.6])plank(char,3,base+h,46.53,2.32,.18,1.08)
 plank(wood,3,base+.4,46.84,2,.85,.23)
 for(const h of [1.1,2.35])plank(char,-3.18,base+h,46.24,2.3,.16,.27)
 for(let i=0;i<6;i++)plank(i%2?iron:0x4d3130,-4.1+i*.36,base+1.7,46.21,.33,1.2,.15)
 beam([-4.18,base+1.06,46.39],[-2.15,base+2.45,46.39],.085,wood)
 const facade=batch(district.front)
 place(facade,'lantern',-1.87,base+1.08,46.56,.78,.23)
 plank(wood,-1.88,base+1,46.41,.58,.14,.86);batch(facade)
 const glow=new T.PointLight(0xffa246,3,3.6)
 glow.position.set(-1.87,base+1.45,46.86);facade.add(glow)
 for(let j=0;j<7;j++)plank(j%2?0x724235:wood,2.16+j*.28,base+1.71,46.94,.272,1.68,.1)
 for(const h of [1.22,2.14])plank(char,3,base+h,47.02,2,.11,.07)
 const shutter=batch()
 facade.add(shutter)
 // Open rear of the kitchen leads to the alley.
 for(const x of [-6,6]){
  wall(x,42,.3,7.7)
  block('plaster',0xbb9278,x,base+.74,42,.22,2.65,7.8)
  for(let j=0;j<5;j++)plank(char,x,base+1,38+j*1.97,.35,3.6,.35)
 }
 const kitchen=new T.Group();root.add(kitchen)
 const ky=ground(-4,40)
 wall(-5.01,40,1.16,2.64)
 place(kitchen,'table',-5.01,ky-.08,40,1,Math.PI/2)
 place(kitchen,'lantern',-5.11,ky+.92,39.16,.61,-.4)
 place(kitchen,'bucket',-4.97,ky+.92,40.95,.51,.2)
 place(root,'crate',4.98,ground(5,43),43,.83,.14)
 place(root,'crate',4.95,ground(5,43)+.83,43,.69,-.18)
 place(root,'barrel',4.71,ground(5,41.65),41.65,1.12,.36)
 wall(5,42.5,1.65,2.92)
 for(const [x,z] of [[-4.7,49],[4,30],[-4,25]]){
  place(root,'crate',x,ground(x,z)-.04,z,.84,.27*x)
  place(root,'barrel',x+1,ground(x+1,z)-.03,z,1.21,z)
  wall(x+.5,z,2,1)
 }
 for(const z of [41.93,44.07])for(const x of [-5.87,-5.23])plank(wood,x,ky+1.19,z,.102,2.54,.11)
 for(let j=0;j<3;j++)plank(wood,-5.55,ky+1+j*.68,43,.8,.13,2.3)
 wall(-5.5,43,1,2.3)
 for(const [j,a,h] of [[0,0,.34],[0,1,.43],[0,2,.25],[1,0,.43],[1,2,.32]]){
  place(kitchen,a===1||j?'vase':'pot',-5.5,ky+1.065+j*.68,42.32+a*.66,h,a*1.53)
 }
 const cup=place(kitchen,'pot',-2,ground(-2,43)+.16,43,.28)
 cup.rotation.z=1.53
 soot(-2,43,1,.8);soot(-5,40,3,5);soot(-5.5,43,2.4,4)
 batch()
 // Claw prints run away from the house. Scorch marks, broken rafters and rubble.
 for(let j=0;j<10;j++){
  const z=49+j*.81,x=Math.sin(j*.6)*.55+(j%2?.25:-.25)
  add(ico,0x30232a,x,ground(x,z)+.03,z,.22,.035,.18,-.25)
  for(let a=-1;a<=1;a++)add(ico,0x261d24,x+.13*a,ground(x,z+.22)+.035,z+.22,.045,.04,.12,-.25)
 }
 for(let i=0;i<160;i++){
  const x=(i%2?1:-1)*(2.4+3.4*Math.abs(Math.sin(i*83))),z=24+i*.18
  if(z>37&&z<46)continue
  const h=.08+.22*Math.abs(Math.cos(i))
  block('rubble',i%3?0x9e9189:0x5b5051,x,ground(x,z)-h*.15,z,h*1.6,h,h,.4,i,.34)
  soot(x,z,h*7,h*5)
  if(!(i%9))plank(char,x,ground(x,z)+.18,z,.17,.19,2.2,.13,i)
 }
 batch(district.ruin)
 // Stockade and double gate.
 const gy=ground(0,22.5)
 const doorBounds=solid(0,gy+2,22.5,3.2,4,.68)
 solid(8,gy+1.7,22.5,12.8,3.9,.55)
 if(yard){
  solid(-3.44,gy+1.7,22.5,3.68,3.9,.55)
  solid(-11.5,gy+1.7,22.5,5.8,3.9,.55)
 }else solid(-8,gy+1.7,22.5,12.8,3.9,.55)
 for(const s of [-1,1]){
  for(let i=0;i<28;i++){
   const x=s*(2.2+i*.44)
   if(yard&&Math.abs(x+7)<1.85)continue
   plank(i%2?wood:char,x,gy+1.4,22.5,.42,3.4+Math.sin(i)*.21,.38)
  }
  plank(ash,s*1.98,gy+2,22.5,.75,4.7,.76)
  plank(brass,s*1.98,gy+3.38,22.5,.85,.18,.86)
 }
 for(const s of [-1,1]){
  block('roof',0x805b58,0,gy+5.52,22.5+s*.54,5.7,.19,1.4,s*.62)
  plank(wood,0,gy+5.04,22.5+s*.94,5.9,.23,.29)
  plank(ash,1.98*s,gy+4.57,22.5,.75,1,.76)
  place(root,'lantern',2*s,gy+1.63,23.1,.76)
  plank(wood,2*s,gy+1.56,23,.6,.16,.78)
 }
 batch()
 const door=place(root,'door',.08,gy-.12,22.5,5.36)
 for(const x of [-2,2])soot(x,22.85,3,2.5)
 const stains=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:shade,color:0x211719,transparent:true,depthWrite:false,opacity:.66}),contact.length)
 contact.forEach((m,i)=>stains.setMatrixAt(i,m));root.add(stains)
 const gates=['left','right'].map(side=>door.getObjectByName('large_castle_door_'+side))
 const lock=smith.lock()
 lock.position.set(.28,gy+1.4,22.89)
 root.add(lock)
 // Attach in world space so the ornate plate follows the imported door leaf.
 const right=gates.find(g=>new T.Box3().setFromObject(g).getCenter(new V()).x>0)
 right.attach(lock)
 const bell=smith.bell()
 bell.body.position.set(1.98,gy+3.23,23.91);root.add(bell.body)
 plank(wood,1.98,gy+3.32,23.37,.21,.19,1.84)
 beam([1.98,gy+3.31,23.67],[1.98,gy+4.47,22.62],.103,iron)
 for(const z of [23.1,23.86,24.16])plank(iron,1.98,gy+3.32,z,.236,.22,.081)
 batch()
 // The bolt severs the hanging knot. The cart rolls downhill across the side street.
 const knot=new V(0,ground(0,33)+1.84,33)
 const cart=new T.Group();root.add(cart)
 plank(wood,0,.63,0,1.15,.24,3)
 for(const s of [-1,1]){
  for(let i=0;i<3;i++)plank(i%2?wood:0x945a34,.55*s,.91+i*.23,0,.12,.2,3)
  for(const a of [-1,1])plank(char,.56*s,1.08,1.34*a,.15,.94,.15)
  for(const a of [-1,1])for(let j=0;j<3;j++){
   plank(iron,.65*s,.91+j*.23,1.34*a,.042,.085,.16)
   add(ico,brass,.677*s,.91+j*.23,1.34*a,.016,.023,.023)
  }
  plank(0xb78c53,.56*s,1.489,0,.144,.043,3.05)
  place(cart,s>0?'barrel':'crate',0,.75,s*.66,1.06,.08)
 }
 batch(cart)
 const undercarriage=new T.Mesh(new T.PlaneGeometry(2.94,4.6),new T.MeshBasicMaterial({map:shade,color:0x120e18,transparent:true,depthWrite:false,opacity:.96}))
 undercarriage.rotation.x=-Math.PI/2;undercarriage.position.y=.077;cart.add(undercarriage)
 const wheels=[]
 for(const s of [-1,1])for(const a of [-1,1]){
  add(new T.TorusGeometry(.5,.08,6,16),char,0,0,0,1,1,1,0,1.57)
  for(let j=0;j<4;j++)plank(wood,0,0,0,.1,.94,.075,j*.785)
  add(cyl,brass,0,0,0,.11,.26,.11,0,0,1.57)
  add(new T.TorusGeometry(.49,.019,5,24),0xab7144,.072*s,0,0,1,1,1,0,1.57)
  add(cyl,iron,.142*s,0,0,.073,.042,.073,0,0,1.57)
  for(let n=0;n<8;n++){
   const angle=n*Math.PI/4
   add(ico,brass,.079*s,.49*Math.cos(angle),.49*Math.sin(angle),.024,.024,.024)
  }
  const wheel=batch(cart);wheel.position.set(.73*s,.56,.95*a);wheels.push(wheel)
 }
 beam([2.85,knot.y-2.35,33],[2.85,knot.y+1.3,33],.14)
 for(const s of [-1,1]){
  const x=s>0?2.85:-1.85
  beam([x,knot.y+.45,33],[x-s*.73,knot.y+1.2,33],.092,wood)
  for(const y of [.4,.53,1.19])plank(0xa3784a,x,knot.y+y,33,.168,.046,.168)
 }
 beam([3,knot.y+1.2,33],[-2,knot.y+1.2,33],.12)
 batch(district.ruin).visible=!yard
 beam([-1.85,ground(-1.85,36.7)+1.3,35.3],knot.toArray(),.044,0xd49c58)
 beam(knot.toArray(),[0,knot.y+1.2,33],.05,0xd49c58)
 const rope=batch(),binding=smith.binding()
 binding.position.copy(knot);rope.add(binding)
 const gold=new T.MeshBasicMaterial({color:0xffdc72})
 const halo=new T.Mesh(new T.TorusGeometry(.34,.027,6,32),gold)
 halo.name="Objective ring";root.add(halo)
 const key=smith.key();root.add(key)
 const glint=new T.Sprite(new T.SpriteMaterial({map:shade,color:0xffbb38,transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending}))
 glint.position.set(0,.16,0);glint.scale.setScalar(.85);key.add(glint)
 // Two unarmed villagers. Their charge can shove the player back but never causes damage.
 const neighbor=yard?(lookout||villager(root,0,shade)):null
 if(lookout)root.add(lookout.body)
 let shutterTime=-1
 const people=yard?[]:[0,1].map(i=>villager(root,i,shade))
 const smoke=new T.BufferGeometry(),pts=new T.BufferAttribute(new Float32Array(fires.length*16*3),3)
 smoke.setAttribute('position',pts)
 const plume=new T.Points(smoke,new T.PointsMaterial({map:shade,size:3.6,color:0x453944,opacity:.33,transparent:true,depthWrite:false}))
 plume.frustumCulled=false;district.ruin.add(plume)
 let ringing=4,roll=0,open=0,charge=0,cool=0,warned=false
 function reset(flags){
  ringing=yard?0:4
  if(yard){shutterTime=-1;roll=open=1;return}
  roll=flags.includes('cart')?1:0;open=flags.includes('gate')?1:0
  charge=cool=0;warned=false
 }
 function limit(p,ox,oz,locked){
  // Slide along walls, including during a roll. Leave the central gate corridor clear.
  function block(l,r,n,s){
   if(p.x<=l||p.x>=r||p.z<=n||p.z>=s)return
   if(ox<=l||ox>=r)p.x=ox<=l?l:r
   else if(oz<=n||oz>=s)p.z=oz<=n?n:s
   else p.x=p.x<(l+r)/2?l:r
  }
  for(const rect of walls)block(...rect)
  block(1.7,4.26,45.6,47.32)
  if(!yard)block(-2.92,-.79,cart.position.z-1.78,cart.position.z+1.78)
  if(!yard)block(2.42,3.27,32.56,33.44)
  if(yard&&Math.abs(p.x+7)<1.34)return
  if(locked||open<.85)p.z=Math.max(23.2,p.z)
  else if(Math.abs(p.x)>1.25&&p.z>21.8&&p.z<23.2){
   if(oz>=23.2)p.z=23.2
   else if(oz<=21.8)p.z=21.8
   else p.x=Math.sign(p.x)*1.25
  }
 }
 function inspect(cam,t,motion){
  halo.visible=false
  const {body,pose}=people[0]
  body.visible=true;body.rotation.y=-.32
  body.position.set(3.12,base+.14+.035*Math.sin(t*4),46.33)
  pose(t,false,0,true)
  shutter.position.x=1.95*(1-T.MathUtils.smoothstep(t,7.35,7.68))
  if(t<4.3){
   const u=motion?T.MathUtils.smoothstep(t,0,4.3):.75
   cam.position.set(-.29,base+1.57+.45*u,48.45-.92*u)
   cam.lookAt(-1.35,base+1.72+.28*u,46.32)
  }else{
   cam.position.set(1.61,base+1.45,49.75-(motion?.14*(t-4.3):0))
   cam.lookAt(3,base+1.69,46.6)
  }
 }
 function update(dt,t,p,run,code,rolling,message,audio){
  root.visible=p.z>8&&Math.abs(p.x)<23
  glow.intensity=3+.31*Math.sin(t*11)+.17*Math.sin(t*17)
  if(!root.visible)return
  const village=run.id==='village',cut=run.flags.includes('cart')
  kitchen.visible=p.z>30&&p.z<47.75
  district.update(t,false,p.z)
  shutter.position.x=0
  cart.visible=!yard;rope.visible=!cut&&!yard
  key.visible=code==='key'
  key.position.set(-4.76,ky+1.52+.055*Math.sin(3*t),40)
  key.rotation.set(.08,Math.atan2(p.x+4.76,p.z-40)+.24*Math.sin(2*t),-.35)
  glint.material.opacity=.105+.05*Math.sin(4*t)
  halo.visible=village&&['door','cart','gate'].includes(code)
  if(code==='cart')halo.position.copy(knot)
  else if(code==='door')halo.position.set(-1.29,base+2.05,46.52)
  else halo.position.set(.28,gy+1.4,23.03)
  halo.scale.setScalar(1+.1*Math.sin(t*4))
  if(cut)roll=Math.min(1,roll+dt/1.22)
  if(yard||run.flags.includes('gate')){
   if(!open)ringing=0
   open=Math.min(1,open+dt*1.25)
  }
  ringing=Math.min(4,ringing+dt)
  bell.body.rotation.z=.44*Math.sin(8*ringing)*Math.exp(-1.62*ringing)
  bell.clapper.rotation.z=-.38*Math.sin(12*ringing)*Math.exp(-1.85*ringing)
  const u=T.MathUtils.smoothstep(roll,.38,1),z=36.7-4.1*u
  cart.position.set(-1.85,ground(-1.85,z),z);cart.rotation.x=-.08
  for(const wheel of wheels)wheel.rotation.x=-8.2*u
  gates.forEach((g,i)=>g.rotation.y=(1-2*i)*open*1.57)
  for(let i=0;i<pts.count;i++){
   const [x,y,z]=fires[i%fires.length],a=(t*.13+i*.618)%1
   pts.setXYZ(i,x+a*3+Math.sin(i+t)*.6,y+8*a,z+Math.cos(i)*.54)
  }
  pts.needsUpdate=true
  if(yard){
   if(p.z<50&&shutterTime<0)shutterTime=t
   const elapsed=shutterTime<0?0:t-shutterTime
   const slam=T.MathUtils.smoothstep(elapsed,.25,.53)
   shutter.position.x=1.95*(1-slam)
   neighbor.body.visible=slam<1
   if(neighbor.body.visible){
    neighbor.body.position.set(3.12,base+.14,46.33-.38*slam)
    neighbor.body.rotation.y=-.42-.34*slam
    if(lookout)lookout.react(t,elapsed,slam,p)
    else neighbor.pose(t,false,0,true)
   }
   return
  }
  const danger=code==='cart'&&p.z<38&&p.z>28
  if(danger&&!warned){message(en.alley,3);warned=true}
  charge=danger?(charge+dt)%3.9:0
  cool-=dt
  people.forEach(({body,pose,retreat},i)=>{
   body.visible=village&&(code==='cart'||code==='gate'||i===0&&code==='door')
   if(!body.visible)return
   const phase=charge-i*.57
   const rush=T.MathUtils.smoothstep(phase,.62,1.52)*(1-T.MathUtils.smoothstep(phase,1.92,3.15))
   const flee=code==='door'?T.MathUtils.smoothstep(53-p.z,0,4):0
   const retreating=T.MathUtils.smoothstep(roll,0,.43)
   const x=code==='door'?2.7+3*flee:cut?T.MathUtils.lerp(retreat.x,-3.28-i*.72,retreating):-4.95+.65*i+4.96*rush
   const home=32.1+i*1.46
   const z=code==='door'?48.3+flee*2:cut?T.MathUtils.lerp(retreat.z,home,retreating):home+1.37*rush
   body.position.set(x,ground(x,z)+.033*Math.sin(12*t+i),z)
   if(!cut)retreat.copy(body.position)
   body.rotation.y=code==='door'?-1.1+2.55*T.MathUtils.smoothstep(flee,0,.2):Math.atan2(p.x-x,p.z-z)
   if(flee>=1)body.visible=false
   pose(t,danger||flee>0&&flee<1||cut&&retreating<1,rush)
   if(danger&&rush>.4&&cool<=0&&!rolling&&Math.hypot(p.x-x,p.z-z)<1.12){
    p.z+=1.1;cool=1.3;audio.heartbeat();message(en.dodge,1.6)
   }
  })
 }
 function aim(cam){
  const v=knot.clone().project(cam)
  return v.z<1&&v.z>-1&&Math.hypot(v.x*cam.aspect,v.y)<.41
 }
 function memory(t,intact){
  district.update(t,intact)
  kitchen.visible=true;halo.visible=false
  cart.visible=rope.visible=!intact
  people.forEach(({body})=>body.visible=false)
 }
 return {people,cameraLimit,reset,update,inspect,memory,limit,aim,knot,get open(){return open},get roll(){return roll}}
}
