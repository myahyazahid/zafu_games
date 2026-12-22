import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import en from './en.json'
const V=T.Vector3,pi=Math.PI,tau=2*pi,smooth=T.MathUtils.smoothstep
const oak=0x633b31,gold=0xcf944b,bright=0xffdb89,iron=0x252439,steel=0x525274,ink=0x151427,blue=0x254264,red=0x78233e
export function mirrorHall(scene,world){
 const floor=world.ground
 function group(parent,x=0,y=0,z=0){
  const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o
 }
 const hall=group(scene),altar=group(hall),scent=group(hall),seal=group(hall)
 hall.visible=false
 const solid=new T.MeshStandardMaterial({vertexColors:true,metalness:.25,roughness:.48})
 const rock=new T.MeshLambertMaterial({map:world.ashlar,vertexColors:true,color:new T.Color(2.6,2.68,3)})
 const lit=new T.MeshBasicMaterial({vertexColors:true})
 const ghost=new T.MeshBasicMaterial({color:0xa874ef,transparent:true,opacity:.31,depthWrite:false})
 let parts=[]
 function add(g,c,x,y,z,rz=0,ry=0){
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  g.rotateZ(rz).rotateY(ry).translate(x,y,z)
  const a=new Float32Array(g.attributes.position.count*3),col=new T.Color(c)
  for(let j=0;j<a.length;j+=3)col.toArray(a,j)
  g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g)
 }
 function box(c,x,y,z,w,h,d,rz=0,ry=0){add(new T.BoxGeometry(w,h,d),c,x,y,z,rz,ry)}
 function ball(c,x,y,z,w,h,d){add(new T.IcosahedronGeometry(1,1).scale(w,h,d),c,x,y,z)}
 function tube(c,x,y,z,r,b,h,n=12){add(new T.CylinderGeometry(r,b,h,n),c,x,y,z)}
 function ring(c,x,y,z,r,w,sy=1){add(new T.TorusGeometry(r,w,6,48).scale(1,sy,1),c,x,y,z)}
 function twig(c,a,b,r,t){
  const v=new V(...b).sub(new V(...a)),mid=new V(...a).addScaledVector(v,.5)
  add(new T.CylinderGeometry(t,r,v.length(),7).applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize())),c,...mid.toArray())
 }
 function batch(parent,mat=solid){
  if(mat===rock)for(const g of parts){
   const {position:p,normal:n,uv}=g.attributes
   for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.7?p.getZ(i):p.getX(i))*.36,(Math.abs(n.getY(i))>.7?p.getZ(i):p.getY(i))*.36)
  }
  const m=new T.Mesh(mergeGeometries(parts),mat);parent.add(m);parts=[];return m
 }
 // Segmented floor follows the existing collision ramp toward the Guardian.
 for(let i=0;i<46;i++){
  const z=-8.25-i*.5
  for(let j=-4;j<=4;j++)box((j+i)%2?0x83798b:0x746d83,j*1.24,floor(0,z)-.13,z,1.233,.23,.496)
 }
 for(const s of [-1,1]){
  box(0x625974,s*5.75,12,-19,.65,13,24)
  for(let i=0;i<7;i++){
   const z=-10.6-3*i
   box(0x746b82,s*4.97,12,z,.96,10,1.16)
   for(const y of [8.31,8.72,12.76,13.11,16])box(0x978997,s*4.97,y,z,1.34,.28,1.48)
  }
 }
 box(0x514962,0,12,-30,12,14,1)
 box(0x554e68,0,12,-7.12,12,14,1)
 box(0x403957,0,17.3,-19,12,.8,24)
 batch(hall,rock)
 for(const s of [-1,1]){
  for(let i=0;i<21;i++){
   const z=-9-i
   for(const x of [2.36,2.58])for(const dz of [-.25,.25])box(gold,s*x,floor(0,z+dz)+.009,z+dz,.036,.06,.498)
   box(gold,2.47*s,floor(0,z)+.036,z,.127,.045,.127,0,pi/4)
  }
  for(let i=0;i<7;i++){
   const z=-10.6-3*i
   tube(blue,4.24*s,10.45,z,.36,.44,6.42)
   tube(iron,4.24*s,floor(0,z)+.11,z,.54,.565,.39)
   for(const h of [8.51,8.86,12.92,13.42])tube(gold,4.24*s,h,z,.51,.51,.13)
   for(let j=0;j<13;j++){
    const a=(j+.5)*pi/26
    box(j===12?gold:steel,4.25*s*Math.cos(a),13.46+3.31*Math.sin(a),z,.49,.52,.51,s*a)
   }
  }
 }
 batch(hall)
 function lamp(x,y,z){
  box(iron,x,y-.53,z,.45,.22,.47)
  tube(gold,x,y-.32,z,.34,.19,.25)
  for(let k=0;k<6;k++)tube(gold,x+.27*Math.cos(k*pi/3),y-.16,z+.27*Math.sin(k*pi/3),0,.068,.41,6)
 }
 const lights=[]
 for(const s of [-1,1])for(let i=0;i<6;i++)lights.push([s*3.76,10.56,-13.6-i*3])
 for(const l of lights)lamp(...l)
 batch(hall)
 const halo=new T.SpriteMaterial({map:world.shade,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xff7c29,opacity:.58})
 for(const [x,y,z] of lights){
  ball(0xffe18a,x,y,z,.165,.36,.165)
  const sprite=new T.Sprite(halo);sprite.position.set(x,y,z);sprite.scale.setScalar(3.2);hall.add(sprite)
 }
 batch(hall,lit)
 for(const [x,z] of [[-2.7,-18],[2.5,-22],[0,-25.7]]){
  const lamp=new T.PointLight(z===-25.7?0xb280ff:0xffaa62,18,8)
  lamp.position.set(x,11.2,z);hall.add(lamp)
 }
 // Painted silver, fissures and an eclipse. No render target or second scene pass.
 function glass(main){
  const tile=document.createElement('canvas');tile.width=512;tile.height=768
  const ctx=tile.getContext('2d'),g=ctx.createRadialGradient(256,260,28,256,300,475)
  g.addColorStop(0,main?'#efbcff':'#87e3ff');g.addColorStop(.42,main?'#713897':'#31658c');g.addColorStop(1,'#10132e')
  ctx.fillStyle=g;ctx.fillRect(0,0,512,768)
  for(let i=0;i<90;i++){
   ctx.fillStyle='rgba(200,226,255,'+(.018+.02*Math.sin(i))+')'
   ctx.beginPath();const x=i*14-510
   ctx.moveTo(x,0);ctx.lineTo(x+61,0);ctx.lineTo(x+490,768);ctx.lineTo(x+412,768);ctx.fill()
  }
  if(!main){
   for(let i=0;i<4;i++){
    ctx.lineWidth=i===0?19:3;ctx.strokeStyle=i===0?'#111e4677':'#cdfbff88'
    ctx.beginPath();ctx.ellipse(256,384,235-11*i,354-16*i,0,0,tau);ctx.stroke()
   }
   for(let i=0;i<9;i++){
    ctx.strokeStyle='#b8e0ff33';ctx.lineWidth=i%3?3:16
    ctx.beginPath();ctx.moveTo(i*115-440,0);ctx.lineTo(i*115+50,768);ctx.stroke()
   }
   ctx.strokeStyle='#b5f3fb73';ctx.lineWidth=3
   for(const d of [-1,1]){
    ctx.beginPath();ctx.moveTo(256,79);ctx.bezierCurveTo(249+d*180,245,249+d*175,60,256,321);ctx.stroke()
    ctx.beginPath();ctx.moveTo(256,697);ctx.bezierCurveTo(249+d*180,498,249+d*175,709,256,450);ctx.stroke()
   }
  }
  if(main){
   ctx.fillStyle='#240e35';ctx.strokeStyle='#fff5ec';ctx.lineWidth=4;ctx.shadowBlur=23;ctx.shadowColor='#ff8fff'
   ctx.beginPath();ctx.arc(256,235,87,0,tau);ctx.fill();ctx.stroke()
   for(let i=0;i<13;i++){
    ctx.beginPath()
    for(let j=0;j<9;j++){const a=i*2.4+.05*Math.sin(j*8+i);ctx.lineTo(256+(90+j*50)*Math.cos(a),235+(90+j*50)*Math.sin(a))}
    ctx.lineWidth=i%2?.8:2;ctx.stroke()
   }
  }
  // Silver flecks and imperfect silvering live in the texture, not draw calls.
  for(let i=0;i<17000;i++){
   const a=Math.sin(i*91.143)*43841,b=Math.sin(i*128.218)*15937
   ctx.fillStyle=i%2?'#f9f9ff32':'#100a2e30'
   ctx.fillRect((a-Math.floor(a))*512,(b-Math.floor(b))*768,1.3,.9)
  }
  const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace
  return new T.MeshBasicMaterial({map})
 }
 const pane=glass(false)
 const shimmer={value:0}
 pane.onBeforeCompile=shader=>{
  shader.uniforms.glassTime=shimmer
  shader.fragmentShader='uniform float glassTime;\n'+shader.fragmentShader.replace('#include <map_fragment>',String.raw`#include <map_fragment>
   float band = vMapUv.x-.37*vMapUv.y+.19*sin(glassTime*.86);
   diffuseColor.rgb+=vec3(.19,.25,.31)*pow(max(0.,1.-abs(band-.32)*5.),4.);`)
 }
 function mirror(x,y,z,a,r,main=false){
  const mount=group(main?altar:hall,x,y,z);mount.rotation.y=a
  const m=new T.Mesh(new T.CircleGeometry(r,64).scale(1,1.53,1),main?glass(true):pane)
  mount.add(m)
  for(const [d,w,c] of [[.16,.14,iron],[.04,.048,gold],[.29,.04,gold]])ring(c,0,0,.012,r+d,w,1.53)
  for(let j=0;j<32;j++){
   const angle=j*pi/16
   box(j%4?gold:bright,(r+.16)*Math.cos(angle),(r+.16)*1.53*Math.sin(angle),.152,j%4?.074:.3,.071,.075,angle)
  }
  for(const side of [-1,1])box(iron,side*r*.72,-r*1.21,-.13,.24,r*1.24,.42)
  for(let i=0;i<16;i++){
   const a=i*pi/8
   box(gold,(r+.159)*Math.cos(a),(r+.158)*1.53*Math.sin(a),.164,.119,.12,.049,a+pi/4)
  }
  batch(mount)
  return mount
 }
 mirror(0,12.55,-28.9,0,2.27,true)
 const trueMirror=mirror(-3.48,10.12,-19,pi/2,.91)
 mirror(3.48,10.12,-19,-pi/2,.91)
 mirror(-3.48,10.44,-22,pi/2,.91)
 mirror(3.48,10.44,-22,-pi/2,.91)
 add(new T.TorusGeometry(.208,.033,7,26,4.69),0xffdd73,0,.885,.064,-.76)
 add(new T.OctahedronGeometry(.098),0x9bfffb,.018,.901,.066)
 batch(seal,lit);trueMirror.add(seal)
 for(let i=0;i<45;i++){
  const u=i/44
  ball(0xffda64,-3.31*u*u,8.48+1.5*u**3+.13*Math.sin(i*3),-15.2-3.77*u,.042,.042,.042)
 }
 batch(scent,lit)
 // Evidence reliefs in front of the glass.
 for(let i=0;i<3;i++){
  const z=-19.36+i*.25
  twig(0x241428,[-3.32,10.59,z],[-3.32,9.55,z+.31],.067,.009)
  twig(0xff6761,[-3.26,10.59,z],[-3.26,9.55,z+.31],.027,.004)
 }
 for(let i=0;i<8;i++)box(i%2?0xe42b3c:0xa91731,-3.22,10.37-i*.044,-19.28-i*.065,.027,.129,.114,.14,.19)
 batch(hall,lit)
 box(steel,3.15,9.22,-22,.65,1.42,.81)
 for(const h of [8.65,9.97,10.47])box(gold,3.15,h,-22,.82,.11,.94)
 for(const s of [-1,1])box(iron,3.15,10.17,-22+s*.36,.21,.63,.13)
 tube(gold,3.15,10.17,-22,.128,.209,.31)
 add(new T.ConeGeometry(.65,.82,4),red,3.2,10.93,-22,.14,.785)
 batch(hall)
 // Braced mirror backs, capitals, and enamel pilasters.
 for(const s of [-1,1]){
  for(let i=0;i<7;i++){
   const z=-10.6-3*i
   for(let j=0;j<9;j++){
    const a=j*tau/9
    tube(steel,s*4.24+.403*Math.sin(a),11,z+.403*Math.cos(a),.043,.057,4.12,6)
   }
   for(const y of [8.61,8.74,9.07,12.72,13.06]){
    tube(iron,4.24*s,y,z,.485,.499,.083)
    tube(gold,4.24*s,y+.053,z,.49,.5,.026)
   }
   box(iron,s*3.91,10.09,z,.78,.153,.23)
   twig(gold,[4.14*s,9.39,z],[3.66*s,10.1,z],.063,.038)
   for(let j=0;j<8;j++){
    const a=(j+.5)*pi/16
    box(gold,4.03*s*Math.cos(a),13.46+3.08*Math.sin(a),z+.29,.057,.816,.069,a*s)
   }
  }
  for(const z of [-19,-22]){
   const y=floor(0,z)
   for(const h of [.11,.31,.44])box(h===.31?gold:iron,s*3.52,y+h,z,.77,.17,2.33)
   for(const sign of [-1,1]){
    const d=z+sign*1.32
    tube(iron,3.52*s,y+1.8,d,.087,.124,3.67)
    for(const h of [.42,1.21,1.48,2.73,3.38,3.57])tube(gold,3.52*s,y+h,d,.156,.156,.069)
    add(new T.OctahedronGeometry(.165).scale(.8,1.72,.8),gold,3.52*s,y+3.84,d)
   }
  }
  for(let i=0;i<6;i++){
   const x=s*(2.32+i*.19)
   tube(i%2?gold:iron,x,10.06,-27.58,.106,.14,2.38+i*.27)
   add(new T.ConeGeometry(.13,.56,7),bright,x,11.52+i*.135,-27.58)
  }
 }
 // Pinned bell, timber frame and a fractured roof.
 for(const s of [-1,1]){
  box(oak,3.15,10.19,-22+s*.361,.27,.69,.111)
  for(const h of [8.69,9.43,9.88])box(iron,3.15,h,-22,.75,.088,.916)
  box(gold,3.15,9.2,-22+s*.329,.716,1.19,.052)
  for(let i=0;i<3;i++)box(iron,2.807,9.115+i*.208,-22+.16*s,.033,.129,.15)
 }
 box(iron,3.15,10.54,-22,.59,.12,.944)
 tube(iron,3.15,10.39,-22,.042,.042,.23)
 ball(bright,3.15,9.977,-22,.061,.068,.061)
 for(const s of [-1,1]){
  box(iron,3.15,10.765,-22+s*.28,.84,.638,.088,s*.21,.95)
  box(red,3.15,10.913,-22+s*.238,.836,.55,.11,s*.42,1.57)
 }
 batch(hall)
 // The village sunbursts remain visible under the stag's mantle.
 const captain=group(hall,0,8.99,-25.45),arm=group(captain,-.46,1.74,.02),blade=group(arm,0,-.81,.14)
 const brand=group(blade,0,-.32,0),bindings=group(arm)
 for(const s of [-1,1]){
  const x=s*.224
  box(ink,x,.108,.056,.264,.216,.46)
  tube(steel,x,.478,0,.148,.104,.674)
  tube(iron,x,.948,0,.185,.141,.49)
  for(const y of [.21,.66,.79])tube(gold,x,y,0,.153,.15,.049)
  ball(iron,x,.766,.098,.146,.184,.117)
  for(let k=0;k<3;k++){
   const y=1.09-k*.14
   box(steel,s*(.251+.033*k),y,.125,.206,.251,.25,s*.34)
   box(gold,s*(.251+.033*k),y-.116,.125,.21,.022,.259,s*.34)
  }
  // Diverging crown tines.
  let p=[s*.14,2.28,.126]
  for(const [i,[x,y]] of [[.34,2.42],[.49,2.66],[.77,2.85],[.81,3.1]].entries()){
   const q=[s*x,y,.095-i*.022]
   twig(gold,p,q,.078-.014*i,i===3?.003:.057-i*.012)
   if(i<3)twig(bright,q,[s*(x-.078),y+.272,.154],.044,.003)
   p=q
  }
  for(let j=0;j<6;j++)twig(iron,[s*.25,1.76,.02],[s*(.43+j*.065),2.04-j*.04,-.14],.132,.008)
  for(let j=0;j<3;j++){
   const x=s*(.44+j*.052),y=1.812-j*.095
   ball(j%2?steel:iron,x,y,.02,.254,.154,.314)
   ball(gold,x,y-.062,.036,.242,.097,.317)
  }
  for(let j=0;j<8;j++){
   const a=j*pi/4
   box(bright,s*.43+.092*Math.cos(a),1.811+.092*Math.sin(a),.34,.072,.019,.018,a)
  }
  ball(gold,s*.43,1.811,.338,.049,.049,.023)
  // Fluted split cloak.
  for(let j=0;j<6;j++){
   const a=j*.24
   twig(j%2?0x451730:red,[s*.287,1.74,-.21],[s*.68*Math.sin(a),.128+.08*Math.cos(j*3),-.8+.49*Math.sin(a)],.085,.162)
  }
 }
 tube(iron,0,1.354,0,.37,.298,.84,10)
 for(let j=0;j<4;j++){
  tube(j%2?steel:iron,0,1.266+j*.137,0,.341+j*.028,.298+j*.028,.144)
  tube(gold,0,1.206+j*.137,0,.323+j*.028,.312+j*.028,.025)
 }
 tube(ink,0,1.114,0,.363,.386,.139)
 box(gold,0,1.114,.37,.167,.167,.048,pi/4)
 ball(ink,0,2.121,0,.264,.308,.246)
 ball(gold,0,2.157,.171,.246,.241,.131)
 twig(bright,[0,2.249,.284],[0,1.97,.402],.105,.011)
 for(const s of [-1,1]){
  box(ink,s*.112,2.155,.294,.147,.066,.03,s*.32)
  box(bright,s*.13,2.263,.261,.24,.038,.045,s*.49)
  twig(gold,[s*.16,2.21,.129],[s*.331,2.34,.06],.093,.009)
 }
 box(gold,0,2.342,.214,.143,.143,.054,pi/4)
 twig(iron,[.48,1.68,0],[.612,1.04,.124],.15,.099)
 ball(ink,.618,.948,.135,.109,.152,.117)
 batch(captain)
 for(const s of [-1,1])box(0xff94fa,s*.11,2.151,.312,.092,.02,.022,s*.32)
 batch(captain,lit)
 tube(steel,0,-.42,.056,.151,.115,.64)
 for(let j=0;j<4;j++)tube(gold,0,-.38-j*.11,.063,.145,.14,.044)
 ball(ink,0,-.81,.14,.148,.134,.146)
 batch(arm)
 tube(gold,0,-.076,0,.047,.047,.76)
 for(const s of [-1,1]){
  twig(bright,[0,-.32,0],[s*.39,-.17,0],.073,.019)
  box(s<0?0xd9e7fd:0x9695be,s*.062,-.919,0,.124,1.08,.08)
 }
 twig(0xd9e7fd,[0,-1.447,0],[0,-1.79,0],.13,.001)
 box(gold,0,-.904,.054,.026,1.04,.026)
 batch(blade)
 ring(0xffb0ff,0,0,.096,.147,.034)
 ball(0x712891,0,0,.095,.116,.116,.045)
 batch(brand,lit)
 for(let j=0;j<5;j++)add(new T.TorusGeometry(.22,.031,6,24).rotateX(pi/2),0x80ffbe,0,-.226-j*.116,.065,.18*Math.sin(j*4))
 batch(bindings,lit)
 // Engraved stag visor, gorget, feather mantle, layered vambrace and split skirt.
 for(const s of [-1,1]){
  for(let j=0;j<5;j++){
   const x=s*(.075+.046*j)
   twig(j%2?0x414255:0x303042,[x,2.235,.038],[x*1.36,1.92+.026*j,-.096],.057,.008)
   twig(j%2?0x343545:ink,[s*.24,1.867,-.084],[s*(.54+j*.083),2.126-j*.073,-.072],.094,.003)
   twig(j%2?0x222235:0x323142,[s*.24,1.894,-.12],[s*(.576+j*.083),2.088-j*.089,-.269],.096,.008)
  }
  twig(gold,[s*.065,2.105,.304],[s*.219,2.135,.225],.018,.039)
  twig(bright,[s*.065,2.173,.299],[s*.235,2.286,.226],.015,.008)
  twig(gold,[s*.179,2.149,.205],[s*.083,1.999,.26],.043,.007)
  for(let j=0;j<4;j++)ball(bright,s*(.065+j*.036),2.278+j*.021,.279-j*.015,.009,.009,.009)
  for(let j=0;j<4;j++){
   twig(j%2?iron:steel,[s*.06,1.065,-.08],[s*(.135+.109*j),.308+.096*j,-.078],.109,.074)
   twig(gold,[s*.016,1.47+j*.082,.377+j*.018],[s*.327,1.57+j*.082,.227],.021,.011)
   twig(iron,[s*.172,1.188,.312],[s*(.12+.1*j),.551-j*.087,.263-.062*j],.08,.061)
  }
  twig(gold,[s*.105,1.09,.39],[s*.109,.55,.327],.026,.015)
  twig(gold,[s*.109,.55,.327],[s*.422,.29,.132],.017,.013)
  twig(iron,[s*.07,1.9,.245],[s*.32,1.95,.111],.077,.072)
  twig(gold,[s*.07,1.93,.291],[s*.32,1.99,.135],.012,.016)
  ring(gold,s*.43,1.811,.335,.145,.013)
  for(let i=0;i<6;i++){
   const a=tau*i/6
   ball(bright,s*.43+.148*Math.sin(a),1.811+.148*Math.cos(a),.344,.012,.012,.012)
  }
 }
 tube(iron,0,1.914,0,.2,.274,.215)
 box(gold,0,1.77,.449,.192,.192,.04,pi/4)
 box(ink,0,1.77,.475,.136,.136,.038,pi/4)
 add(new T.OctahedronGeometry(.063),0xbc7ef2,0,1.77,.5)
 batch(captain)
 for(let j=0;j<4;j++){
  ball(steel,-.045+j*.031,-.829,.23,.023,.057,.033)
  tube(iron,0,-.407-j*.071,.061,.15,.129,.054)
 }
 batch(arm)
 for(const s of [-1,1]){
  for(let i=0;i<5;i++){
   const x=s*(.15+.048*i)
   box(gold,x,-.263+i*.02,.032,.09,.085,.093,s*.49)
  }
  twig(iron,[s*.17,-.312,.062],[s*.321,-.483,.059],.05,.007)
  twig(bright,[s*.17,-.312,.086],[s*.321,-.483,.08],.022,.003)
 }
 ring(gold,0,-.32,.079,.19,.044)
 batch(blade)
 // Hammered edging, voussoirs and suspended votives keep the portal legible in profile.
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const z=-13.6-3*i
   for(let k=0;k<7;k++){
    const a=k*pi/3.5
    ball(bright,s*3.76+.24*Math.sin(a),10.166,z+.24*Math.cos(a),.032,.032,.032)
   }
   tube(iron,s*3.76,9.973,z,.21,.143,.117)
   tube(gold,s*3.76,9.869,z,.143,.018,.141)
   for(const h of [9.47,9.68,10.23,10.45,11.43,11.65])tube(gold,s*4.24,h,z,.466,.466,.026)
  }
  for(let i=0;i<11;i++){
   const z=-16.5-i
   const height=floor(0,z)
   for(let j=0;j<4;j++){
    const dz=z-.375+j*.25
    box(iron,s*2.45,floor(0,dz)+.014,dz,.15,.034,.244)
   }
   box(bright,s*2.45,height+.066,z,.088,.017,.088,0,pi/4)
  }
  for(let i=0;i<14;i++){
   const y=9.36+i*.425
   box(i%2?blue:iron,3.68*s,y,-28.61,1.25,.419,.624)
   box(gold,3.68*s,y-.164,-28.28,1.27,.028,.063)
  }
  for(let i=0;i<9;i++){
   const a=(i+.5)*pi/18
   const x=s*2.81*Math.cos(a),y=12.48+4.22*Math.sin(a)
   box(i%2?iron:steel,x,y,-28.92,.49,.68,.42,s*a)
   box(gold,x,y,-28.678,.24,.24,.056,.785+s*a)
  }
 }
 batch(hall)
 // A blue-black stone plinth and alternating cuts support the broken bell.
 for(let j=0;j<7;j++)for(const sign of [-1,1]){
  const y=8.76+j*.152
  box(j%2?steel:blue,2.812,y,-22+sign*.2,.079,.14,.38)
  box(gold,2.771,y-.06,-22+sign*.2,.022,.013,.38)
 }
 for(const h of [8.58,8.72,9.86])box(h===8.72?gold:iron,3.126,h,-22,.89,.09,1)
 for(const sign of [-1,1]){
  for(let j=0;j<4;j++){
   box(j%2?0x8a3842:0x612432,3.11,10.6+j*.127,-22+sign*(.41-.107*j),.81,.061,.222,sign*.23)
  }
  box(gold,2.742,9.16,-22+sign*.33,.028,.962,.044)
  twig(gold,[2.72,9.51,-22+.22*sign],[2.72,9.73,-22],.024,.024)
 }
 box(ink,2.734,9.31,-22,.042,.45,.359)
 for(let i=-1;i<=1;i++)box(bright,2.7,9.31,-22+i*.09,.022,.435,.025)
 batch(hall)
 for(const side of [-1,1]){
  for(let i=0;i<12;i++){
   const u=i/12
   const x=side*(.14+.413*u),y=.54-.24*u,z=.336-.268*u
   box(gold,x,y,z,.028,.075,.018,side*.62)
   ball(bright,x,y+.033,z+.016,.012,.012,.01)
  }
  for(let i=0;i<5;i++){
   const x=side*(.37+.034*i)
   twig(gold,[x,1.5,-.211],[side*(.51+.041*i),.32,-.29],.011,.008)
  }
 }
 batch(captain)
 const echoes=[-1,0,1].map(s=>{
  const echo=captain.clone();echo.traverse(o=>{if(o.isMesh)o.material=ghost})
  echo.position.set(s*2.1,s?8.86:10,-26.84);echo.scale.setScalar(s?.92:1.14)
  hall.add(echo);return echo
 })
 const strip=new T.PlaneGeometry(1,9.1,1,40).rotateX(-pi/2)
 const verts=strip.attributes.position
 for(let i=0;i<verts.count;i++)verts.setY(i,floor(0,verts.getZ(i)-20.51)+.115)
 const lane=new T.Mesh(strip,new T.MeshBasicMaterial({color:0xff214c,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide}))
 hall.add(lane)
 const shade=new T.Mesh(new T.PlaneGeometry(2.5,1.4).rotateX(-pi/2),new T.MeshBasicMaterial({map:world.shade,color:0x10091a,opacity:.86,transparent:true,depthWrite:false}))
 shade.position.set(0,9.052,-25.56);hall.add(shade)
 const hilt=new V(),light=new T.PointLight(0xc261ff,0,3);hall.add(light)
 let phase='idle',age=0,target=0,evaded=false,inspect=0
 function enter(next){phase=next;age=0}
 function update(run,code,p,t,dt,forest,task,audio,message){
  hall.visible=run.id==='mirror'
  if(!hall.visible)return
  shimmer.value=t
  if(!dt){altar.position.y=0;enter('idle');inspect=0;evaded=false}
  const fight=code==='captain',bound=code==='hilt',before=!run.flags.includes('CS09')
  if(bound&&phase!=='bound')enter('bound')
  age+=dt;inspect=Math.max(0,inspect-dt)
  if(phase==='idle'&&p.z< -16&&before&&code!=='CS08')enter('echo')
  if(fight&&phase!=='bound'&&phase!=='wind'&&phase!=='stuck'&&phase!=='recover')enter('idle')
  if(dt&&fight&&p.z<=-20.7&&(phase==='idle'||phase==='recover'&&age>1.35)){
   enter('wind');target=p.x;evaded=false;audio.play('gather',.44)
  }
  if(phase==='echo'&&age>3.6&&!inspect){target=p.x;enter('flash')}
  if((phase==='wind'||phase==='flash')&&task?.n==='DodgeRoll')evaded=true
  if(phase==='wind'&&age>1.66||phase==='flash'&&age>1.16){
   const heavy=phase==='wind'
   if(!evaded&&Math.abs(p.x-target)<(heavy?1.03:.66)&&p.z< -16){
    forest.hp=Math.max(0,forest.hp-(heavy?25:10));audio.play('hit');message(en.hurt,1.2)
   }else evaded=true
   if(heavy){enter(evaded?'stuck':'recover');audio.play('land',.8)}
   else enter('echo')
  }
  if(phase==='stuck'&&age>3.65){message(en.events.retryBlade,2);enter('recover')}
  const stuck=phase==='stuck'||bound
  blade.visible=true;bindings.visible=bound;altar.position.y=0
  arm.rotation.z=phase==='wind'?-.71:0
  arm.rotation.x=stuck?-1.12:phase==='wind'?-2.63*smooth(age,0,.89):-.24+.069*Math.sin(t*2)
  blade.rotation.x=stuck?.89:phase==='wind'?.14:.19
  captain.rotation.y=stuck?0:.08*Math.sin(t*1.24)
  captain.rotation.x=stuck?.23:phase==='wind'?-.13*smooth(age,0,.83):0
  captain.position.y=8.99+.016*Math.sin(t*2)
  for(const [i,o] of echoes.entries()){
   o.visible=i!==1&&!bound
   o.position.y=8.9+.09*Math.sin(t*2+i)
   o.rotation.y=.43*Math.sin(t+i)
  }
  lane.visible=(phase==='wind'||phase==='flash')&&!inspect
  lane.position.set(target,0,-20.51)
  lane.scale.set(phase==='wind'?2.04:1.26,1,1)
  lane.material.opacity=.42+.21*Math.sin(t*12)
  scent.visible=forest.shape&&before;seal.visible=forest.shape||run.flags.includes('glass')
  scent.position.y=.072*Math.sin(t*3)
  brand.getWorldPosition(hilt)
  brand.scale.setScalar(stuck?1.04+.085*Math.sin(7*t):.88)
  light.position.copy(hilt);light.position.z+=.24;light.intensity=stuck?3:0
 }
 function film(t,cam,rig,motion){
  const a=motion?t:0
  rig.visible=t<5||t>20
  rig.position.set(-.95,8,-17.16);rig.rotation.y=pi
  echoes[1].visible=true
  for(const i of [0,2])echoes[i].visible=false
  echoes[1].children[0].rotation.x=-.4-1.38*smooth(a,1,3)
  captain.rotation.y=t<9?-.21:.13*Math.sin(a*.29)
  arm.rotation.x=-.25-1.34*smooth(a,3.1,5)
  if(t<5){cam.position.set(.62,10.17,-12.9-.56*a);cam.lookAt(0,10.67,-25)}
  else if(t<9){cam.position.set(1.06,10.99,-24.23);cam.lookAt(.36,10.79,-25.14)}
  else if(t<14){cam.position.set(.58,11.09,-23.05);cam.lookAt(0,11.13,-25.45)}
  else if(t<20){cam.position.set(1.51,9.39,-16.42);cam.lookAt(1,9.12,-18)}
  else{cam.position.set(-2.72,10.16,-16.1);cam.lookAt(.24,10,-22)}
 }
 return {update,film,hilt,get inspecting(){return inspect>0},get phase(){return phase},
  ending(t,cam,motion){
   blade.visible=bindings.visible=false
   altar.position.y=-7*smooth(t,5,7.5)
   captain.rotation.x=.25+.37*smooth(t,0,1.4)
   light.position.set(2.24,10.41,-23.59);light.intensity=.46+.61*smooth(t,2,6)
   if(motion){
    cam.position.set(t<4.7?1.29:1.86,10.44,t<4.7?-21.19-.086*t:-22.55)
    cam.lookAt(t<4.7?0:2.85,t<4.7?10.69:10.17,t<4.7?-25.13:-24.31)
   }
  },
  bind(){if(phase!=='stuck')return false;enter('bound');return true},
  aimed(cam){return new T.Ray(cam.position,cam.getWorldDirection(new V())).distanceToPoint(hilt)<.91},
  glance(){inspect=1.74},
  camera(cam){
   if(inspect>0){cam.position.set(-1.24,10.55,-18.85);cam.lookAt(-3.4,10.34,-19)}
   else if(Math.abs(cam.position.x)>2.92){
    const f=cam.getWorldDirection(new V())
    if(Math.abs(f.x)>.09)cam.position.addScaledVector(f,(Math.sign(cam.position.x)*2.92-cam.position.x)/f.x)
   }
  }}
}
