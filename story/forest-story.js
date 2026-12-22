import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const V=T.Vector3,pi=Math.PI,smooth=T.MathUtils.smoothstep
export function forestStory(scene,world,forest,audio){
 const root=new T.Group(),gate=new T.Group(),trail=new T.Group()
 scene.add(root);root.add(gate,trail);gate.position.set(-46,5,12.15)
 const gold=0xf3c37a,iron=0x354455,slate=0x75838b
 const stone=new T.MeshLambertMaterial({map:world.ashlar,vertexColors:true,color:new T.Color(2.1,2.28,2.48)})
 const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 let parts=[]
 function piece(g,c,x,y,z,rz=0,ry=0){
  g.rotateZ(rz).rotateY(ry).translate(x,y,z)
  const a=[],color=new T.Color(c)
  for(let i=0;i<g.attributes.position.count;i++)a.push(...color.toArray())
  g.setAttribute('color',new T.Float32BufferAttribute(a,3))
  parts.push(g.index?g.toNonIndexed():g)
 }
 function box(c,x,y,z,w,h,d,a=0){piece(new T.BoxGeometry(w,h,d),c,x,y,z,a)}
 function batch(parent){
  const mesh=new T.Mesh(mergeGeometries(parts),paint)
  mesh.receiveShadow=true;parent.add(mesh);parts=[];return mesh
 }
 function crescent(c,r){
  const path=new T.Shape()
  path.moveTo(.48,.91);path.bezierCurveTo(-1.28,1.32,-1.28,-1.32,.48,-.91)
  path.bezierCurveTo(-.58,-.5,-.58,.5,.48,.91)
  piece(new T.ExtrudeGeometry(path,{depth:.12,bevelThickness:.025,bevelSize:.025,bevelSegments:2}).scale(r,r,r),c,0,0,0)
 }
 // Cast silver pendant with a faceted drop in the open crescent.
 crescent(0xffe6b4,.156)
 piece(new T.TorusGeometry(.031,.009,5,15),gold,.018,.164,0)
 piece(new T.OctahedronGeometry(.05),0x54e9fc,.027,0,0)
 const pendant=batch(root);pendant.name='Lyra crescent'
 pendant.material=new T.MeshStandardMaterial({vertexColors:true,emissive:0x705438,metalness:.32,roughness:.29})
 const shine=new T.Sprite(new T.SpriteMaterial({map:world.shade,color:0x54f8ff,opacity:.43,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 shine.position.set(.027,0,0);shine.scale.setScalar(.36);pendant.add(shine)
 const leaves=[]
 for(const s of [-1,1]){
  for(let j=0;j<9;j++)box(j%2?slate:0x899197,1.62*s,.17+j*.35,0,.55,.336,.83)
  for(const y of [.21,.46,2.65,2.88,3.04])box(y===2.88?gold:iron,s*1.62,y,0,.74,.124,1)
  box(iron,s*1.62,1.56,-.45,.25,2.1,.12)
  box(gold,s*1.62,1.56,-.53,.11,.34,.08,.38)

 }
 for(let j=0;j<19;j++){
  const a=(j+.5)*pi/19
  box(j===9?gold:j%2?slate:0x596772,Math.cos(a)*1.63,3+Math.sin(a)*1.63,0,.64,.26,.86,a)
  box(gold,Math.cos(a)*1.44,3+Math.sin(a)*1.44,-.448,.07,.21,.04,a)
 }
 batch(gate).material=stone
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){
   const x=(i+.5)*.167,h=3+Math.sqrt(1.34**2-x*x)
   box(i%2?0x244445:0x2a5354,s*x,h/2,0,.163,h,.24)
  }
  for(const y of [.26,1.38,2.72]){
   box(iron,s*.67,y,-.14,1.33,.18,.1)
   for(let j=0;j<5;j++)piece(new T.IcosahedronGeometry(.039),gold,s*(.17+j*.24),y,-.205)
  }
  const leaf=batch(gate);leaves.push(leaf)
 }
 for(const r of [.44,.51])piece(new T.TorusGeometry(r,.023,6,36),gold,0,0,.02)
 piece(new T.CylinderGeometry(.47,.47,.12,36).rotateX(pi/2),iron,0,0,.09)
 crescent(gold,.28)
 const seal=batch(gate);seal.position.set(0,1.52,-.38)
 // Dark heel and split sole alongside four separate toe impressions.
 function stamp(x,z,w,d,c){
  piece(new T.CylinderGeometry(1,.94,.027,10).scale(w,1,d),c,x,world.ground(x,z)+.029,z)
 }
 const cloth=new T.MeshLambertMaterial({vertexColors:true,emissive:0x10365c,side:T.DoubleSide})
 const ribbons=[]
 for(let j=0;j<44;j++){
  const x=.84-j*.75,z=16+Math.sin(j*.53)*.27+(j%2?.092:-.092)
  stamp(x,z-.34,.126,.089,0x452c28);stamp(x+.19,z-.34,.059,.078,0x422927)
  stamp(x,z+.38,.105,.116,0x27202b)
  for(let k=0;k<4;k++)stamp(x-.155+.03*Math.abs(k-1.5),z+.38+.077*(k-1.5),.052,.032,0x32212a)
 }
 batch(trail)
 for(const [i,x] of [1.36,-3.1,-9,-16,-23,-30].entries()){
  const z=16+(i%2?1.39:-1.36),y=world.ground(x,z)
  box(0x634439,x,y+.77,z,.105,1.76,.11,.072)
  box(0x966340,x-.23,y+1.45,z,.79,.085,.095,.23)
  for(const dy of [1.33,1.4,1.47])box(gold,x-.05,y+dy,z,.156,.027,.142)
  batch(trail)
  lamp(trail,x-.11,y+1.84,z)
  for(let j=0;j<5;j++){
   const len=.71+Math.sin(j*2.31)*.143
   box(j===4?gold:j%2?0x248afe:0x52cffa,0,-len/2,0,.068,len,.034)
   const ribbon=batch(trail);ribbon.position.set(x-.48+j*.063,y+1.386+j*.015,z)
   ribbon.material=cloth;ribbons.push(ribbon)
  }
 }
 function lamp(parent,x,y,z){
  box(iron,x,y,z,.19,.37,.19)
  for(const s of [-1,1]){
   box(gold,x,y+.289,z,.205,.036,.16,s*.76)
   for(const side of [-1,1])box(iron,x,y,z+side*.126,.018,.282,.018,s*.62)
  }
  piece(new T.OctahedronGeometry(.075),gold,x,y+.4,z)
  for(const dy of [-.21,.21])box(gold,x,y+dy,z,.29,.05,.29)
  for(const s of [-1,1])for(const a of [-1,1])box(iron,x+s*.09,y,z+a*.09,.023,.38,.023)
  batch(parent)
  const glow=new T.Mesh(new T.CylinderGeometry(.122,.119,.32,8),new T.MeshBasicMaterial({color:new T.Color(4,1.73,.29)}))
  glow.position.set(x,y,z);parent.add(glow)
  const bloom=new T.Sprite(new T.SpriteMaterial({map:world.shade,color:0xff8828,blending:T.AdditiveBlending,transparent:true,opacity:.69,depthWrite:false}))
  bloom.position.copy(glow.position);bloom.scale.setScalar(1.47);parent.add(bloom)
 }
 for(const s of [-1,1])lamp(gate,1.62*s,2.13,-.59)
 for(const s of [-1,1]){
  for(let j=0;j<5;j++){
   const x=s*(2.09+j*.48)
   for(let k=0;k<6-j;k++)box((k+j)%3?0x687080:0x918479,x,.204+k*.409,0,.475,.405,.79)
   box(iron,x,(6-j)*.409+.056,0,.5,.12,.96)
  }
 }
 const wings=batch(gate);wings.material=stone;wings.name='Crescent wings'
 const shrines=new T.Group();root.add(shrines)
 for(const [x,z] of [[-42.9,18.13],[-43.1,13.5],[-56.8,10.7],[-52,2.9]]){
  for(const [h,w] of [[.13,.62],[.32,.49],[.54,.36],[.78,.35],[.96,.53]])box(slate,x,5+h,z,w,.22,w)
  box(gold,x,5.85,z,.43,.045,.43)
  batch(shrines).material=stone
  lamp(shrines,x,6.31,z)
 }
 const {wolf,wp}=forest
 let opening=0,call=-1
 function update(t,dt,run,p){
  root.visible=run.id==='forest'||run.id==='ruins'
  if(!root.visible)return
  if(dt===0)call=-1
  shrines.visible=p.x<-20
  trail.visible=run.id==='forest'&&!forest.active&&!forest.free
  gate.visible=forest.free&&!forest.restored
  if(trail.visible){
   ribbons.forEach((m,i)=>{m.rotation.x=.35+.38*Math.sin(t*3+i*.2);m.rotation.z=.25+.2*Math.sin(t*4+i*.18)})
   if(run.flags.includes('CS03')&&p.x>-34){
    const step=Math.floor(-p.x/8)
    if(call!==step){call=step;audio.whistle()}
    const x=Math.max(-40,Math.min(-6,p.x-7)),z=16+.74*Math.sin(t*2.1)
    if(dt===0||wp.x<-42)wp.set(x,world.ground(x,z),z)
    const moving=wp.x>x+.12
    if(moving){wp.x=Math.max(x,wp.x-7.7*dt);wp.z+=Math.min(1,dt*4)*(z-wp.z)}
    wp.y=world.ground(wp.x,wp.z);wolf.root.rotation.y=moving?-pi/2:pi/2
    wolf.pose(t,moving?1:0,0,0,0,.75)
   }
  }
  if(!run.flags.includes('doorway'))opening=0
  else opening=dt===0?1:Math.min(1,opening+dt)
  const gap=smooth(opening,.18,1)
  leaves.forEach((m,i)=>m.position.x=(i?1:-1)*gap*1.44)
  seal.visible=gap<.05
  wings.position.y=-3*gap
  pendant.visible=gate.visible&&(!run.flags.includes('pendant')||opening>0&&opening<.91)
  pendant.rotation.set(0,t,0)
  if(opening>0&&opening<1){
   pendant.position.set(-46,6.53,11.68);pendant.rotation.y=pi
  }else pendant.position.set(-50,6.76+.085*Math.sin(t*2),6.58)
 }
 function film(id,t,cam,rig,hand,motion){
  const u=motion?t:0
  shrines.visible=id==='CS04'
  root.visible=true;trail.visible=id==='CS03';gate.visible=pendant.visible=!trail.visible
  if(trail.visible){
   rig.visible=false
   wp.set(-4.25+.39*u,4,14.55+.34*u);wp.y=world.ground(wp.x,wp.z)
   wolf.root.rotation.y=1.06;wolf.pose(t,motion?1:0,0,0,0,.83)
   ribbons.forEach((m,i)=>{m.rotation.x=.42+.34*Math.sin(u*3+i*.3)})
   if(t<2.45){cam.position.set(2.41-.24*u,4.98,17.11);cam.lookAt(.52-.34*u,4.55,15.67)}
   else {cam.position.set(.59-.18*u,4.69,16.8);cam.lookAt(wp.x,wp.y+.82,wp.z)}
   return
  }
  rig.visible=true;rig.position.set(-50,5,8);rig.rotation.y=-pi/2
  wp.set(-52.6+1.24*smooth(t,0,4),5,8)
  wolf.root.rotation.y=pi/2;wolf.pose(t,t<3.7?1:0,0,0,smooth(t,4.8,6.3)*.56,0)
  // Aim each segment in the parent joint's local space after the idle pose.
  for(const [bone,target] of [[hand.parent.parent,new V(-50.27,6.06,8.23)],[hand.parent,new V(-50.72,6.18,8.27)]]){
   const axis=bone.parent.worldToLocal(target).sub(bone.position).normalize()
   bone.quaternion.slerp(new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis),smooth(t,1.8,3.9))
  }
  const palm=hand.getWorldPosition(new V()).add(new V(-.04,.13,.042))
  const amount=smooth(t,3.7,5.3)
  pendant.position.copy(wp).add(new V(.96,1.14,0)).lerp(palm,amount)
  pendant.position.y+=.19*Math.sin(amount*pi)
  pendant.rotation.set(.1,.15,.12+.18*Math.sin(u))
  if(t<3.7){cam.position.set(-51.1,6.32,11.4-u*.26);cam.lookAt(-51,5.91,8)}
  else if(t<11.7){
   const focus=pendant.position
   cam.position.copy(focus).add(new V(-.33,.34,1.66-.068*(u-3.7)))
   cam.lookAt(focus)
  }else{cam.position.set(-49.5,6.5,6.3+.24*(u-11.7));cam.lookAt(-46,6.94,12)}
 }
 function limit(p,x,z){
  if(!root.visible||!gate.visible||Math.abs(p.x+46)>4.52||Math.abs(p.z-12.15)>.58)return
  if(opening>.82&&(Math.abs(p.x+46)<1.06||Math.abs(p.x+46)>2.34))return
  if(Math.abs(z-12.15)>=.58)p.z=z<12.15?11.57:12.73
  else p.x=x
 }
 function cameraLimit(aim,dir,distance){
  if(!root.visible||!gate.visible||Math.abs(dir.z)<.001)return distance
  const d=(12.15-aim.z)/dir.z
  const dx=Math.abs(aim.x+d*dir.x+46)
  if(d<=0||d>distance+.6||dx>4.52||opening>.82&&(dx<1.06||dx>2.34))return distance
  return Math.min(distance,Math.max(.25,d-.57/Math.abs(dir.z)))
 }
 return {update,film,limit,cameraLimit}
}
