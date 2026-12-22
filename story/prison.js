import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {bytesOf} from './bytes.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const V=T.Vector3,pi=Math.PI,smooth=T.MathUtils.smoothstep
export async function readLyra(pack){
 const gltf=await new GLTFLoader().parseAsync(bytesOf(pack.lyra).buffer,'')
 pack.actor=gltf.scene
 delete pack.lyra
}
export function makePrison(scene,world){
 const floor=world.ground
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 const court=group(scene),ally=group(scene),deck=group(court),bars=group(court),chalk=group(court)
 const warden=group(court),roots=group(court),cable=group(court)
 const lever=group(court,-16.15,8.56,-12.86),wheel=group(court,1.94,9.14,-11.47)
 const stone=0x77747e,iron=0x283047,brass=0xc48438,oak=0x693c2c,teal=0x175166
 const solid=new T.MeshLambertMaterial({vertexColors:true})
 const rock=new T.MeshLambertMaterial({vertexColors:true,map:world.ashlar,color:new T.Color(2.3,2.45,2.8)})
 const lit=new T.MeshBasicMaterial({vertexColors:true})
 let pieces=[]
 function add(g,c,x,y,z,r=0,a=0){
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  g.rotateZ(r).rotateY(a).translate(x,y,z)
  const color=new T.Color(c),v=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<v.length;i+=3)color.toArray(v,i)
  g.setAttribute('color',new T.BufferAttribute(v,3));pieces.push(g)
 }
 function box(c,x,y,z,w,h,d,r=0,a=0){add(new T.BoxGeometry(w,h,d),c,x,y,z,r,a)}
 function ring(c,x,y,z,r,w,a=0){add(new T.TorusGeometry(r,w,6,32),c,x,y,z,0,a)}
 function batch(parent,mat=solid){
  if(!pieces.length)return
  if(mat===rock)for(const g of pieces){
   const {position:p,normal:n,uv}=g.attributes
   for(let i=0;i<p.count;i++){
    const u=Math.abs(n.getX(i))>.7?p.getZ(i):p.getX(i)
    const v=Math.abs(n.getY(i))>.7?p.getZ(i):p.getY(i)
    uv.setXY(i,u*.41,v*.41)
   }
  }
  const mesh=new T.Mesh(mergeGeometries(pieces),mat);pieces=[];parent.add(mesh);return mesh
 }
 function pillar(x,y,z,h){
  box(stone,x,y+h/2,z,.94,h,.94)
  for(const t of [.18,.52,h-.52,h-.16])box(0xada097,x,y+t,z,1.18,.28,1.18)
 }
 function arch(x,y,z,r){
  for(let j=0;j<17;j++){
   const a=pi*(j+.5)/17
   box(j===8?0xd7b577:stone,x+r*Math.cos(a),y+r*Math.sin(a),z,j===8?.94:.68,pi*r/16,.86,a)
  }
 }
 // West gallery and gatehouse. The opening between the jambs faces the arrival bank.
 for(let k=0;k<=6;k++){
  const x=-19.6+4*k
  pillar(x,5,-16.8,7)
  if(k<6)arch(x+2,11.62,-16.8,2)
 }
 for(const z of [-15.1,-10.92])pillar(-21.91,6.96,z,4.9)
 box(stone,-21.91,10.58,-13,.94,2.85,3.4)
 for(const x of [-13.96,-10.15])pillar(x,7.8,-11.54,4.8)
 arch(-12.055,12,-11.54,1.91)
 box(stone,-12,9.7,-15.02,4.8,4.4,.65)
 for(const x of [-14.52,-9.66])box(stone,x,9.7,-13.3,.6,4.35,3.72)
 for(const x of [-4,4])pillar(x,5,-13.76,9)
 arch(0,13.55,-13.76,4)
 // Cut a real void below the timber span. Upper surfaces follow the collision ramp.
 for(let j=0;j<31;j++){
  const x=-17.25+j*.5
  if(x>-7.5)continue
  for(let k=0;k<12;k++){
   const z=-13.75+k*.5
   box((j+k)%3?stone:0x908a87,x,floor(x,z)-.155,z,.499,.35,.499)
  }
 }
 box(stone,0,6.98,-10.6,5.7,1.98,6.7)
 for(const x of [-8.25,-2,2])box(stone,x,1,-9,1.66,13.85,3.4)
 batch(court,rock)
 for(let i=-4;i<=4;i++){
  const x=-12+i*.37
  box(iron,x,9.86,-11.57,.089,3.96,.089)
  for(const y of [8.39,10.5,11.62])box(brass,x,y,-11.57,.138,.15,.14)
 }
 for(const y of [8.25,10.64,11.74])box(iron,-12,y,-11.57,3.53,.13,.13)
 batch(bars)
 box(iron,-16.15,8.52,-13.16,.74,1.72,.54)
 ring(brass,-16.15,8.56,-12.87,.31,.061)
 batch(court)
 box(brass,0,.35,0,.09,.82,.12)
 box(0xffcb54,0,.75,0,.37,.18,.2)
 batch(lever)
 for(let i=0;i<14;i++){
  const x=-7.52+i*.35
  box(i%2?oak:0x90563a,x,floor(x,-9)-.09,-9,.33,.19,2.8)
  for(const s of [-1,1]){
   box(brass,x,8.01,-9+s*1.14,.067,.036,.067)
   box(0xcb9355,x,8.72-.24*Math.sin(i*pi/13),-9+s*1.33,.38,.07,.07,-.17*Math.cos(i*pi/13))
  }
 }
 batch(deck)
 for(const x of [-7.56,-2.94])for(const z of [-10.33,-7.67]){
  box(oak,x,8.32,z,.17,1.45,.17)
  for(const y of [8.56,8.78,8.94])box(brass,x,y,z,.211,.072,.211)
 }
 // Bronze windlass and the suspended target lashing.
 for(const s of [-1,1])box(iron,1.94+s*.49,8.65,-11.94,.22,1.6,.68)
 add(new T.CylinderGeometry(.42,.42,1.44,16),oak,1.94,9.14,-11.94,pi/2)
 batch(court)
 for(let j=0;j<8;j++){
  const a=j*pi/4
  box(brass,.48*Math.cos(a),.48*Math.sin(a),0,.96,.073,.1,a)
 }
 for(const r of [.17,.72])ring(brass,0,0,0,r,.075)
 batch(wheel)
 const knot=new V(-.45,9.58,-11.92)
 box(oak,knot.x,8.96,knot.z,.32,2.1,.32)
 batch(court)
 for(let i=-3;i<=3;i++)add(new T.TorusGeometry(.255,.044,6,14).rotateX(pi/2),i%2?0xffbc4a:0xffdc77,knot.x,knot.y+i*.077,knot.z,.12)
 for(const s of [-1,1])box(0xffefd5,knot.x,knot.y,-11.64,.072,.6,.059,s*.72)
 box(0xe29640,.57,9.49,-11.94,2.01,.087,.09,-.13)
 ring(0xffef92,knot.x,knot.y,-11.64,.44,.017)
 batch(cable,lit)
 for(let i=0;i<11;i++){
  const x=-12+i*.82
  for(const a of [-1,1])box(0x71edff,x,floor(x,-9)+.073,-9+a*.11,.36,.022,.067,0,.68*a)
 }
 batch(chalk,lit)
 for(const s of [-1,1]){
  const z=-9+s*.62
  add(new T.CylinderGeometry(.23,.38,1.18,8),0x622339,0,8.91,z)
  add(new T.IcosahedronGeometry(.32,1),iron,0,9.62,z)
  box(0xe1c8a2,.27,9.6,z,.13,.4,.32)
  box(iron,.34,9.65,z,.03,.09,.32)
  for(const a of [-1,1]){
   box(iron,0,8.22,z+a*.14,.16,.56,.17)
   box(iron,.15,9.1,z+a*.32,.58,.18,.17,.48)
   box(brass,.44,9.41,z+a*.32,.062,1.38,.062)
  }
 }
 batch(warden)
 for(let k=0;k<6;k++)add(new T.TorusGeometry(.99-k*.026,.044,5,20).rotateX(pi/2),0x65ffb1,0,8.2+k*.18,-9)
 batch(roots,lit)

 // Continuous undercroft below the walkways, with arched bays on both sides.
 for(const z of [-6.43,-12.54]){
  for(let i=0;i<6;i++){
   const x=-17.8+i*4.3
   if(z<-10&&x< -9)continue
   pillar(x,-10,z,18)
   if(i<5)arch(x+2.15,4.82,z,2.15)
   if(z>-10){
    box(stone,x,7.43,z,.74,2,.74)
    box(0xb6a593,x,8.45,z,.93,.13,.93)
    if(i<5)box(stone,x+2.15,7.55,z,4.26,1.42,.64)
   }
  }
 }
 for(const [x,z,w,d] of [[-12.6,-10.7,9.99,5.48],[0,-10.7,5.65,6.62],[-20,-13,6,4.2]]){
  box(stone,x,-1.77,z,w,17.33,d)
 }
 for(let i=0;i<14;i++){
  const x=-30+i*3.8,h=11+Math.sin(i*5.4)*2
  for(const z of [2.7,-22]){
   box(stone,x,h-10,z,3.82,20,2.64)
   for(const s of [-1,0,1])box(stone,x+s*1.21,h+.32,z,.67,.75,2.59)
  }
 }
 for(let i=0;i<9;i++){
  const z=-24+i*3.2
  pillar(7,-8,z,22)
  box(stone,7.68,5,z,1.3,18,3.24)
 }
 for(const x of [-7.84,-5.46,-2.94,3.55]){
  pillar(x,6.8,-12.96,7.7)
  for(const y of [8.16,8.54,12.87,13.4])box(0xc4ac91,x,y,-12.96,1.18,.18,1.18)
 }
 for(const x of [-15.45,-13.92,-12.38,-10.84,-9.3,-7.95,-2.27,-.73,.81,2.35]){
  box(stone,x,7.41,-7.61,1.52,1.06,.44)
 }
 batch(court,rock)
 const haze=new T.Mesh(new T.PlaneGeometry(105,90),new T.MeshBasicMaterial({color:0x242032}))
 haze.rotation.x=-pi/2;haze.position.set(-7,-5,-11);court.add(haze)
 const lamps=[[-13.95,10.64,-10.85],[-10.15,10.64,-10.85],[-16.12,10.16,-13.22],[-7.84,10.55,-12.18],[-2.94,10,-12.18],[3.55,10,-12.18],[-21.37,9.45,-11.03]]
 for(const [x,y,z] of lamps){
  for(const s of [-1,1]){
   box(iron,x,y+s*.4,z,.55,.124,.52)
   box(brass,x,y+s*.326,z,.54,.048,.51)
   box(iron,x+s*.2,y,z+.2,.054,.72,.055)
  }
  box(iron,x,y-.44,z-.26,.14,.14,.94)
  add(new T.ConeGeometry(.43,.32,4),brass,x,y+.6,z,0,.785)
  ring(brass,x,y+.82,z,.104,.029)
 }
 for(const x of [-13.95,-10.15,-7.84,-2.94,3.55]){
  const z=x<-9?-11.01:-12.43
  box(teal,x,10.62,z,.63,4.86,.08)
  for(const s of [-1,1])box(brass,x+s*.315,10.62,z+.04,.04,4.89,.05)
  for(const y of [8.81,11.58,12.21])box(brass,x,y,z+.066,.23,.23,.056,pi/4)
 }
 for(let i=0;i<8;i++){
  const x=-16.87+i*1.24
  for(const y of [8.08,8.28])box(brass,x,y,-7.44,1.22,.042,.045)
  box(iron,x,8.12,-7.44,.088,.59,.085)
 }
 batch(court)
 const glowMat=new T.SpriteMaterial({map:world.shade,color:0xff862c,opacity:.47,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 for(const [x,y,z] of lamps){
  box(0xffdf89,x,y,z,.42,.65,.41)
  const glow=new T.Sprite(glowMat);glow.position.set(x,y,z+.25);glow.scale.set(2.86,2.86,1);court.add(glow)
 }
 batch(court,lit)
 for(const [x,y,z] of [[-12.31,10.5,-10.22],[1.3,10.3,-10.4]]){
  const l=new T.PointLight(0xffac60,11,6);l.position.set(x,y,z);court.add(l)
 }
 // Fluted pilasters, back wall and a ring of iron keys around the wheel.
 for(let j=0;j<7;j++){
  const z=-17.6+j*2.7
  pillar(5.84,2,z,12+(j%2))
  for(let k=0;k<3;k++)box(stone,5.28,8.4+k*1.4,z,.42,.22,1.24)
 }
 for(let j=0;j<10;j++)pillar(-24.95,1,-9+j*2.6,13+j%2)
 for(const [x,z,w,d] of [[-16.5,-8.63,2.45,1.68],[-12,-13.46,4.1,.32],[0,-7.72,5.56,1.1]]){
  box(stone,x,7.87,z,w,.22,d)
 }
 box(stone,-12,9.96,-13.48,4.1,4.16,.28)
 for(const x of [-3.14,3.14]){
  box(stone,x,.46,-10.21,.55,14.84,6.71)
  for(let i=0;i<4;i++)box(stone,x,7.94,-12.66+1.45*i,.58,.17,1.42)
 }
 batch(court,rock)
 for(const x of [-13.6,-10.4]){
  box(iron,x,9.9,-13.29,.13,3.9,.12)
  for(const y of [8.3,10,11.6])box(brass,x,y,-13.25,.25,.14,.12)
 }
 for(let i=0;i<23;i++){
  const u=i/22
  add(new T.TorusGeometry(.089,.019,5,10),i%3?iron:brass,-13.6+3.2*u,11.72-1.09*Math.sin(pi*u),-13.16,0,i%2?1.14:0)
 }
 for(const s of [-1,1]){
  const x=s*2.55
  for(let i=0;i<7;i++){
   box(iron,x,8.003,-12.89+.77*i,.25,.028,.746)
   box(brass,x,8.023,-12.89+.77*i,.11,.026,.11,0,pi/4)
  }
  if(s===-1)for(let i=0;i<16;i++){
   const a=i*pi/8
   box(i%2?brass:iron,1.94+.52*Math.cos(a),9.14+.52*Math.sin(a),-11.79,.14,.145,.22,a)
  }
  if(s===-1)for(const x of [-.45,1.45,2.43]){
   for(const y of [8.08,8.22,9.1])box(brass,x,y,-11.92,.45,.058,.45)
   box(iron,x,8.096,-11.92,.59,.18,.59)
  }
  for(let i=0;i<5;i++){
   const x=-16.8+i*1.93
   box(iron,x,8.02,-8.96+s*.92,1.91,.05,.12)
   box(brass,x,8.046,-8.96+s*.92,.13,.042,.13,0,.785)
  }
 }
 for(let j=0;j<8;j++){
  const z=-16+j*2.72
  box(teal,5.2,10.8,z,.12,4.72,1.14)
  for(const s of [-1,1])box(brass,5.13,10.78,z+s*.48,.056,4.74,.044)
  ring(brass,5.08,10.03,z,.29,.034,pi/2)
 }
 batch(court)
 for(let i=0;i<24;i++){
  const a=i*pi/12
  add(new T.IcosahedronGeometry(.048,0),0xffdb84,.72*Math.cos(a),.72*Math.sin(a),.076)
  if(i%3===0)box(iron,.87*Math.cos(a),.87*Math.sin(a),0,.13,.103,.116,a)
 }
 ring(iron,0,0,0,.599,.04)
 add(new T.CylinderGeometry(.12,.12,.28,12).rotateX(pi/2),0xf6bd55,0,0,.127)
 batch(wheel)
 // Pauldrons, segmented faceplates and split coats for the prison guard.
 for(const s of [-1,1]){
  const z=-9+s*.62
  for(const side of [-1,1]){
   add(new T.IcosahedronGeometry(.205,0),iron,.065,9.33,z+.314*side)
   box(brass,.34,9.49,z+.098*side,.077,.097,.18,0,.29*side)
   box(0x4b2939,.259,8.67,z+.126*side,.087,.68,.245,-.19)
   box(brass,.315,8.61,z+.21*side,.055,.55,.038,-.19)
   box(0x37202a,.028,8.08,z+.14*side,.33,.18,.207)
  }
  box(brass,.32,9.79,z,.12,.057,.45)
  box(iron,.36,9.57,z,.075,.29,.048)
  for(let i=0;i<4;i++)box(brass,.27,9.27-.097*i,z,.054,.042,.34)
 }
 batch(warden)
 const pendant=group(ally),mark=group(ally)
 add(new T.TorusGeometry(.04,.01,6,24,4.6),0xffdb65,0,0,0,-.72)
 add(new T.OctahedronGeometry(.017),0x71ffdc,.011,0,0);batch(pendant,lit)
 ring(0xd97bff,0,0,0,.024,.004)
 for(let i=0;i<8;i++){const a=i*pi/4;box(0xa45aff,.033*Math.cos(a),.033*Math.sin(a),0,.013,.003,.003,a)}
 add(new T.CircleGeometry(.021,24),0x311649,0,0,0)
 batch(mark,lit)
 // A dark, riveted backing separates the breakable binding from the gold gate relief.
 box(iron,-.45,9.49,-12.23,1.09,1.58,.19)
 for(const side of [-1,1]){
  box(brass,-.45+.53*side,9.49,-12.11,.052,1.62,.072)
  for(const dy of [-.65,.65])add(new T.IcosahedronGeometry(.062,0),brass,-.45+.42*side,9.49+dy,-12.08)
  box(iron,-.45+.36*side,8.59,-12.1,.124,1.32,.16,.48*side)
  box(brass,-16.15+.342*side,8.52,-12.867,.046,1.76,.069)
  for(const dy of [-.74,-.42,.42,.74]){
   add(new T.IcosahedronGeometry(.057,0),brass,-16.15+.259*side,8.52+dy,-12.835)
  }
  box(brass,-16.15,8.52+side*.85,-13.15,.83,.08,.69)
  for(let i=0;i<12;i++)add(new T.TorusGeometry(.074,.017,5,10),brass,-16.15+side*.28,9.41+i*.116,-13.14,0,i%2?1.12:0)
 }
 add(new T.CylinderGeometry(.13,.13,.16,12).rotateX(pi/2),brass,-16.15,8.56,-12.78)
 for(let i=0;i<18;i++){
  const a=i*pi/9
  box(0xe2a950,-16.15+.24*Math.cos(a),8.56+.24*Math.sin(a),-12.85,.064,.019,.051,a)
 }
 box(iron,-16.15,7.44,-13.16,.94,.62,.82)
 box(iron,-16.15,10.83,-13.13,1.08,.23,.88)
 // Buttresses tie the service passage to the high wall.
 for(let j=0;j<7;j++){
  const z=-17.6+j*2.7
  for(const h of [8.38,11.8,13.42])box(brass,5.28,h,z,.22,.088,1.23)
  for(const s of [-1,1])box(iron,5.19,10.11,z+s*.61,.15,4.1,.11)
 }
 batch(court)
 for(const s of [-1,1])box(iron,.178*s,.75,0,.046,.209,.25)
 batch(lever)
 // A fine chain runs from the collar to the crescent.
 for(const s of [-1,1])box(0xd3aa65,.031*s,.069,-.017,.006,.11,.007,-s*.51)
 batch(pendant)
 const shade=new T.Mesh(new T.PlaneGeometry(1.64,1.09),new T.MeshBasicMaterial({map:world.shade,color:0x141125,transparent:true,opacity:.78,depthWrite:false}))
 shade.rotation.x=-pi/2;ally.add(shade);shade.position.y=.075
 let actor,bones={},escort=0,wind=0,threat=0,signalled=false
 const anchors={hall:[1,-18],altar:[1,-45],escape:[1,23],arch:[1,33],safe:[1,49],ridge:[1,51]}
 function pose(x,z,yaw,t,walk=0,reach=0){
  ally.position.set(x,floor(x,z)+.045,z);ally.rotation.y=yaw
  const model=window.zafuPacks.prison?.actor
  if(!actor&&model){
   actor=model;actor.scale.setScalar(1.55);ally.add(actor)
   actor.traverse(o=>{if(o.isBone)bones[o.name]=o})
   bones.ElbowL.add(mark);mark.position.set(-.021,-.055,.021);mark.rotation.x=1.14
  }
  if(!actor)return
  const stride=walk*Math.sin(t*10)
  bones.Head.rotation.set(.035*Math.sin(t*2),.09*Math.sin(t),-.055)
  bones.Spine.rotation.x=.03*Math.sin(t*3)+.15*walk
  for(const [id,s] of [['L',-1],['R',1]]){
   bones['Thigh'+id].rotation.x=.49*s*stride
   bones['Knee'+id].rotation.x=.52*Math.max(0,-stride*s)
   bones['Arm'+id].rotation.set(-.1-.35*s*stride-(s<0?reach*1.23:0),0,-s*.19)
   bones['Elbow'+id].rotation.x=-.19-.25*reach
  }
  pendant.position.set(0,1.082,.125)
  mark.scale.setScalar(.68+.09*Math.sin(t*6))
 }
 function update(run,p,t,dt,signal,retry){
  const has=k=>run.flags.includes(k),here=run.id==='prison'
  court.visible=here
  ally.visible=here||!!anchors[run.ally]
  pendant.visible=has('gift');mark.visible=false
  if(!dt){wind=escort=threat=0;signalled=false;deck.rotation.x=0;deck.position.z=0}
  if(!here&&run.id!=='mirror')deck.position.y=0
  if(!here){
   if(run.id==='guardian'){pose(3.8,-42.6,-.22,t,0,1);mark.visible=true}
   else if(run.id==='mirror'&&run.flags.includes('CS09'))pose(2.86,-24.31,-1.2,t,0,.81)
   else if(ally.visible)pose(...anchors[run.ally],0,t)
   if(court.visible){deck.position.y=-9;warden.visible=roots.visible=cable.visible=chalk.visible=false;bars.position.y=4}
   return
  }
  const free=has('CS06'),moving=has('CS07'),bound=has('bind')
  if(moving)escort=Math.min(1,escort+dt/1.7)
  if(bound)wind=Math.min(1,wind+dt/4.8)
  else if(moving&&p.x>-10)threat+=dt
  deck.position.y=0
  lever.rotation.z=free?2.36:.69
  bars.position.y=free?3.92:0
  chalk.visible=moving
  warden.visible=moving;roots.visible=bound
  warden.position.x=roots.position.x=bound?-7.86:Math.min(-7.86,-11.6+threat*.78)
  wheel.rotation.z=12*smooth(wind,.58,.84)
  cable.visible=true
  const travel=smooth(wind,0,.62),cover=smooth(wind,.84,1)
  if(!free)pose(-12,-12.25,0,t)
  else if(!bound)pose(-11.7+4.87*escort,-8.65-.61*escort,escort?pi/2:-pi/2,t,+(escort>0&&escort<1))
  else pose(-6.83+8.64*travel+.92*cover,-9.64-.97*travel-.35*cover,travel<1?pi/2:cover?-pi/2:pi,t,+(travel<1),travel===1&&cover===0?1:0)
  if(wind===1&&!signalled){signalled=true;signal()}
  if(!bound&&threat>8)retry()
 }
 function film(id,t,cam,rig,motion){
  const u=motion?t:0
  rig.visible=id==='CS06'
  if(id==='CS06'){
   lever.rotation.z=.69+1.67*smooth(t,0,1)
   bars.position.y=3.92*smooth(t,13,16)
   const leave=smooth(t,15.6,19.8)
   pose(-12,-12.04+2.4*leave,0,u,+(leave>0&&leave<1),smooth(t,1,4)*(1-smooth(t,11,14)))
   rig.position.set(-12.6,8,-10.17);rig.rotation.y=pi
   if(t<5)cam.position.set(-10.84,9.6,-8.4-.12*u)
   else if(t<10)cam.position.set(-12.24,9.49,-11.37)
   else if(t<14.6)cam.position.set(-12.18,9.415,-11.33)
   else cam.position.set(-10.2,9.42,-7.76)
   cam.lookAt(t>=5&&t<10?-12.6:-12,t>=5&&t<10?9.39:9.371,t>=5&&t<10?-10.17:-12.04+leave*2.4)
  }else{
   pose(-11.7,-9.64,0,u,0,1)
   mark.visible=t>2&&t<7.5
   if(t<2||t>7.5){cam.position.set(-12.14,9.32,-8.44);cam.lookAt(-11.7,9.2,-9.64)}
   else{const at=mark.getWorldPosition(new V());cam.position.copy(at).add(new V(-.17,.13,.29));cam.lookAt(at)}
  }
 }
 function collapse(t,cam,motion){
  cable.visible=chalk.visible=false
  const u=smooth(t,0,1.28)
  deck.position.y=-9*u;deck.rotation.x=-.38*u
  // Rotate about the rope span rather than the world origin.
  deck.position.y+=9*Math.sin(deck.rotation.x);deck.position.z=9*(Math.cos(deck.rotation.x)-1)
  if(motion){
   cam.position.set(.02,10.64,-5.13)
   cam.lookAt(-4.89,7.92-1.7*u,-9)
  }
 }
 return {update,film,knot,collapse,ally,pose,wristPosition(out){if(actor)mark.getWorldPosition(out)},ignite(t){mark.visible=t>3.5;mark.scale.setScalar(.76+.13*Math.sin(6*t))},get ready(){return signalled},
  aimed(cam){return new T.Ray(cam.position,cam.getWorldDirection(new V())).distanceToPoint(knot)<.73},
  limit(p,oldX,oldZ,run,spirit){
   if(run.id!=='prison')return
   if(!run.flags.includes('gap'))p.x=Math.min(p.x,spirit?-20.4:-22.55)
   if(!run.flags.includes('CS06')&&p.x>-14.7)p.x=oldX
   if(!run.flags.includes('bind'))p.x=Math.min(p.x,-7.12)
   if(p.x>-14.7&&p.z<-10.86){if(oldX<=-14.7)p.x=oldX;else p.z=oldZ}
   p.z=Math.min(p.z,-7.94)
   if(p.x>-7.75&&p.x<-2.85)p.z=T.MathUtils.clamp(p.z,-10.06,-8)
   p.x=Math.min(p.x,2.58)
  }}
}
