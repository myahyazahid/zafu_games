// Draws the guest enemies. All bodies share one small skeleton, see scripts/foe-cast/prepare.py.
import * as T from 'three'
import {unpack,motions} from './village-cast.js'
import {wolfMotion} from './wolf-motion.js'
import {edge} from './village-effects.js'
import {foeStage} from './foe-stage.js'
import {foeBars} from './foe-bars.js'

const V=T.Vector3,Q=T.Quaternion,{sin,cos,PI,min,max,atan2,exp,hypot}=Math
const {smoothstep:ease,clamp,lerp}=T.MathUtils
const stride=69
const takes={
 slash:['Great Sword Slash',6,26,37],combo:['Sword_Regular_Combo',0,8,16],cross:['Sword_Regular_Combo',14,22,33],
 heavy:['Sword_Heavy_Combo',0,15,26],leap:['Great Sword Jump Attack',13,34,44],thrust:['Sword_Attack',0,14,25],
 claw:['Zombie_Scratch',3,19,33],punch:['Punch_Cross',0,10,26],rush:['Sword_Attack',0,4,8],aim:['Sword_Idle',0,2,4]
}
// grip: where the weapon points in the resting pose. tool: its far end from the right palm.
// lie: how far the hips sink when the body is down.
const looks={
 orc:{grip:[0,0,1],tool:[0,.05,1.45],lie:.74,trail:0xff7a1c},
 troll:{lie:.68,trail:0xb18cff,slouch:.3,claw:.6},
 archer:{grip:[.08,1,-.06],lie:.86,trail:0xffd9a0,mute:true},
 golem:{lie:.62,trail:0x58e8ff,claw:.9},
 stelae:{grip:[-.02,-1,-.02],tool:[-.02,-1.35,0],lie:.9,trail:0xd3264c},
 dragonkin:{grip:[1.2,.25,-.25],left:[-.75,1.1,-.25],tool:[1.05,.22,-.2],lie:.8,trail:0xffc23a},
 sentinel:{grip:[.2,-.92,.3],tool:[.24,-1.1,.24],lie:.55,trail:0xff5038},
 minotaur:{lie:.8,trail:0xff9a55,claw:.4},
 bronze:{grip:[0,0,1],tool:[0,0,1.35],lie:.86,trail:0x5cffd9,cape:1},
 reaper:{grip:[-.07,1,.08],tool:[-.35,1,.12],lie:.86,trail:0xff2f4e,wings:true}
}

const at=o=>new V().setFromMatrixPosition(o.matrixWorld)
const turn=o=>new Q().setFromRotationMatrix(new T.Matrix4().extractRotation(o.matrixWorld))
const basis=(x,z)=>{
 const a=x.clone().normalize(),c=z.clone().addScaledVector(a,-z.dot(a)).normalize()
 return new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(a,c.clone().cross(a),c))
}
// One patched material covers the stone skin, the dissolve and the light on the seam.
function skin(material){
 const u={gone:{value:0},stone:{value:0},seam:{value:new T.Color(0xff7a2a)}}
 material.customProgramCacheKey=()=>'foe'
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,u)
  s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;')
  s.fragmentShader=`varying vec3 vRest;uniform float gone,stone;uniform vec3 seam;
   float cell(vec3 p){return fract(sin(dot(floor(p),vec3(12.9898,78.233,37.719)))*43758.5453);}
   float grain(vec3 p){vec3 f=fract(p);f=f*f*(3.-2.*f);vec3 e=vec3(0.,1.,0.);
    return mix(mix(mix(cell(p),cell(p+e.yxx),f.x),mix(cell(p+e.xyx),cell(p+e.yyx),f.x),f.y),mix(mix(cell(p+e.xxy),cell(p+e.yxy),f.x),mix(cell(p+e.xyy),cell(p+vec3(1.)),f.x),f.y),f.z);}
  `+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float veil=0.;
   if(gone>0.){veil=grain(vRest*7.)*.7+grain(vRest*17.)*.3-gone*1.08+.04;if(veil<0.)discard;}
   if(stone>0.){float g=dot(diffuseColor.rgb,vec3(.3,.59,.11));float n=grain(vRest*9.);
    float crack=smoothstep(.0,.035,abs(n-.5+(.5-stone)*.0)-.004);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.36,.38)*(.35+g*.9+n*.35)*mix(.45,1.,crack),step(grain(vRest*5.+3.),stone*1.02));}
  `).replace('#include <opaque_fragment>',`if(gone>0.)outgoingLight+=seam*2.6*(1.-smoothstep(0.,.075,veil));
   #include <opaque_fragment>`)
 }
 return u
}
function dress(g){
 const root=new T.Group();root.add(g.scene)
 const bones={};let mesh
 root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isSkinnedMesh)mesh=o})
 mesh.frustumCulled=false
 const m=mesh.material;m.envMapIntensity=0
 return {root,bones,mesh,m,u:skin(m)}
}

function humanoid(g,look,clips,scene,shadow,stage){
 const {root,bones,m,u}=dress(g),floor=shadow(),trail=edge(scene,look.trail)
 scene.add(root);root.updateMatrixWorld(true)
 const glow=m.emissiveMap?1:0
 const hip=bones.Hips,chest=bones.Chest,head=bones.Head
 const hipHeight=at(hip).y,pairs=[],feet=[],up=new V(0,1,0)
 const link=(bone,id,offset)=>pairs.push({bone,id,offset})
 link(hip,0,new Q());link(chest,1,new Q());link(head,2,new Q())
 const down=new V(0,-1,0)
 ;['L','R'].forEach((s,i)=>{
  const j=3+i*7,side=new V(i?-1:1,0,0),b=n=>bones[n+s]
  // Bring a posed limb to hanging first, then out to the side. Going there directly rolls the skin.
  const limb=(a,c)=>{
   const d=at(c).sub(at(a)).normalize()
   return new Q().setFromUnitVectors(down,side).multiply(new Q().setFromUnitVectors(d,down))
  }
  link(b('Arm'),j,limb(b('Arm'),b('Elbow')));link(b('Elbow'),j+1,limb(b('Elbow'),b('Hand')))
  const fore=at(b('Hand')).sub(at(b('Elbow'))).normalize(),grip=i?look.grip:look.left
  link(b('Hand'),j+2,grip?basis(side,new V(0,0,1)).multiply(basis(fore,new V(...grip)).invert()):limb(b('Elbow'),b('Hand')))
  for(const [k,a,c] of [[3,'Thigh','Knee'],[4,'Knee','Foot']])link(b(a),j+k,new Q().setFromUnitVectors(at(b(c)).sub(at(b(a))).normalize(),down))
  link(b('Foot'),j+5,new Q());feet.push([b('Foot'),at(b('Foot')).y])
 })
 const q=new Q(),b=new Q(),inv=new Q(),v=new V(),legTurn=new Q(),base=new V(),tip=new V(),color=new T.Color()
 let owner,x,z,yaw,phase,hit,ground,lateral,previous,blend,walking,stunned,strideAngle,flap=0,lean=0,shake=0
 const read=(q,data,k)=>q.set(data[k],data[k+1],data[k+2],data[k+3]).normalize()
 return function pose(f,dt,s,camera){
  const dead=f?.dead||0,rest=f?.resting
  root.visible=floor.visible=!!f&&dead<1.5
  if(!root.visible){owner=null;trail(-1);return}
  const p=s.p
  if(rest&&hypot(f.x-p.x,f.z-p.z)>34){root.visible=floor.visible=false;owner=null;return}
  const reset=f!==owner&&!(owner?.resting&&f.arrive)
  if(f!==owner){if(reset){yaw=f.yaw;strideAngle=phase=hit=ground=lateral=walking=stunned=0;previous=null}x=f.x;z=f.z;owner=f}
  const dx=f.x-x,dz=f.z-z,travel=hypot(dx,dz)>1.6?0:hypot(dx,dz);x=f.x;z=f.z
  yaw+=atan2(sin(f.yaw-yaw),cos(f.yaw-yaw))*(1-exp(-dt*(f.blink===null?60:15)))
  if(f.flash)hit=.26
  hit=max(0,hit-dt);stunned=f.stun?stunned+dt:0
  const a=f.arrive,t=a?a.t/a.span:1,move=f.move||{take:'slash',wind:.5}
  let key='Sword_Idle',frame=0,angle=0,sink=0,upper=0
  if(dead){key='Death01';frame=dead*52}
  else if(rest==='wake'||a?.type==='wake'){
   // The fall played backwards reads as a sleeper pushing itself up.
   key='Death01';frame=rest?57:57*(1-ease(t,.06,.94))
  }else if(rest||a?.type==='statue'||a?.type==='stand'){key='Sword_Idle';frame=8}
  else if(a&&(a.type==='rise'||a.type==='glide')){key=a.type==='rise'&&t>.62?'Hit_Chest':'Sword_Idle';frame=a.type==='rise'?t>.62?9*(1-ease(t,.62,1)):4:12}
  else if(stunned||hit&&!f.wind&&!f.swing){key='Hit_Chest';frame=stunned?min(9,stunned*34)+1.7*sin(stunned*8):(.26-hit)*42}
  else if(f.wind||f.swing){
   const [name,start,contact,end]=takes[move.take]
   key=name;frame=f.wind?start+(contact-start)*(1-f.wind/f.duration)**1.12:contact+(end-contact)*(1-min(1,f.swing/(f.span||.32)))
   if(move.dash&&f.swing){key='Sprint_Loop';phase=(phase+travel/3.6)%1;frame=phase*(clips[key].length/stride-1)}
   walking=0
  }else{
   walking=travel>.0002?.08:max(0,walking-dt)
   if(walking){
    const fast=travel>dt*5.2,span=(fast?3.58:2.37)*hipHeight/1.02
    key=fast?'Sprint_Loop':'Jog_Fwd_Loop'
    const side=dx*cos(f.yaw)-dz*sin(f.yaw),along=dx*sin(f.yaw)+dz*cos(f.yaw),strafe=Math.abs(side)>Math.abs(along)
    angle=atan2(side,Math.abs(along))*(strafe?.85:.7)
    phase=(phase+1+(along<0&&!strafe?-1:1)*travel/span)%1
    frame=phase*(clips[key].length/stride-1)
   }else{key='Sword_Idle';frame=(s.time*26)%(clips[key].length/stride-1)}
  }
  strideAngle+=(angle-strideAngle)*(1-exp(-dt*16));legTurn.setFromAxisAngle(up,strideAngle)
  const data=clips[key],last=data.length/stride-1
  frame=clamp(frame,0,last)
  const start=Math.floor(frame)*stride,next=min(last*stride,start+stride),alpha=frame%1
  if(previous!==key){previous=key;blend=0}
  blend+=dt
  const weight=reset?1:min(1,dt/max(dt,(f.wind||dead?.11:.17)-blend+dt,.00001))
  lateral+=(((1-alpha)*data[start]+alpha*data[next])*.65/32767-lateral)*weight
  root.position.set(x+lateral*cos(yaw),0,z-lateral*sin(yaw));root.rotation.set(0,yaw,0)
  root.updateMatrixWorld(true)
  for(const {bone,id,offset} of pairs){
   bone.parent.updateWorldMatrix(true,false)
   inv.copy(turn(bone.parent)).invert()
   const k=id*4+1
   read(q,data,start+k).slerp(read(b,data,next+k),alpha).multiply(offset)
   if(id>=6&&id<=8||id>=13&&id<=15)q.premultiply(legTurn)
   q.premultiply(root.quaternion).premultiply(inv)
   bone.quaternion.slerp(q,weight)
  }
  if(!dead){
   // The crossbow needs level arms. Aim over the shared stance.
   const bow=look.mute&&(f.wind||f.swing)?1:0
   if(look.mute){shake+=(bow-shake)*(1-exp(-dt*12));if(shake>.01)aim(shake,f)}
   if(move.dash&&(f.wind||f.swing)){lean+=(.62-lean)*(1-exp(-dt*9))}else lean+=((f.swing?0:0)-lean)*(1-exp(-dt*10))
   if(lean>.01){chest.rotation.x+=lean;head.rotation.x-=lean*.25}
   if(look.slouch&&!a&&!rest)chest.rotation.x-=look.slouch*.25
  }
  const drift=.1+.05*sin(s.time*3.4)+min(.42,travel/max(dt,.001)*.055)
  if(bones.Cape)bones.Cape.rotation.x+=(drift*(dead?0:1)-bones.Cape.rotation.x)*(reset?1:1-exp(-dt*8))
  if(look.wings){
   const open=a?.type==='glide'?1:f.wind||f.blink?.75:.28
   flap+=dt*(a?.type==='glide'?9:3.2)
   for(const [n,k] of [['WingL',1],['WingR',-1]])bones[n].rotation.set(0,k*(.34-.62*open)+k*.1*sin(flap),k*(.16*sin(flap)*(.4+open)-.05))
  }
  root.updateMatrixWorld(true)
  const plant=max(...feet.map(([o,h])=>h-v.setFromMatrixPosition(o.matrixWorld).y))
  const prone=key==='Death01'?ease(frame,14,46):0
  const low=lerp(clamp(plant,-.62,.62),-hipHeight*look.lie,prone)
  ground+=(low-ground)*(reset?1:1-exp(-dt*46))
  if(a?.type==='rise')sink=-(1-ease(t,0,.86))*hipHeight*2.35
  root.position.y=ground+(f.floor||0)+(f.y||0)+sink+(look.wings&&!dead?.1+.05*sin(s.time*2.6):0)
  if(a?.type==='rise')root.rotation.z=.035*sin(a.t*37)*(1-t)
  floor.position.set(x,.022+(f.floor||0),z);floor.scale.setScalar((look.lie<.7?2.9:2.25)*(a?.type==='rise'?ease(t,.2,.8)+.01:1)+(f.y||0)*.2)
  // Weapon light.
  if(reset||rest)trail(-1)
  const swipe=!dead&&!f.recover&&f.move&&!move.shot&&(f.wind>0&&f.wind<.13||f.swing>.13&&!move.dash)
  if(swipe){
   bones.HandR.updateWorldMatrix(true,false)
   if(look.tool){bones.HandR.localToWorld(base.set(...look.tool).multiplyScalar(.28));bones.HandR.localToWorld(tip.set(...look.tool))}
   else{bones.ElbowR.localToWorld(base.set(0,0,0));bones.HandR.localToWorld(tip.set(0,0,0));tip.sub(base).multiplyScalar(1+(look.claw||.3)).add(base);base.lerp(tip,.45)}
   trail(dt,base,tip)
  }else trail(dt)
  // Surface: stone, smoke and light.
  const veil=a&&(a.type==='mist'||a.type==='mirror')?1-ease(t,.05,.86):a?.type==='glide'?1-ease(t,0,.4):f.move?.blink&&f.wind?1-Math.abs(f.wind/f.duration-.5)/.22:0
  u.gone.value=dead>.5?ease(dead,.5,1.45):clamp(veil,0,1)
  u.stone.value=rest==='statue'?1:a?.type==='statue'?1-ease(t,.12,.92):0
  u.seam.value.setHex(look.trail)
  const charge=f.wind?1-f.wind/f.duration:0
  if(glow){m.emissive.setHex(0xffffff);m.emissiveIntensity=u.stone.value>.5?0:1+charge*1.3+(f.flash?f.flash*7:0)}
  else{m.emissive.copy(color.setHex(look.trail));m.emissiveIntensity=f.flash?f.flash*.8:.025*charge+.004}
 }
 function aim(w,f){
  // Solve both arms in root space: the bow hand forward at chin height, the other under the stock.
  root.updateMatrixWorld(true)
  const level=(name,dir,k)=>{
   const bone=bones[name],child=bones[name==='ArmR'?'ElbowR':name==='ArmL'?'ElbowL':name==='ElbowR'?'HandR':'HandL']
   const now=at(child).sub(at(bone)).normalize(),goal=new V(...dir).normalize().applyQuaternion(root.quaternion)
   const world=turn(bone);inv.copy(turn(bone.parent)).invert()
   q.setFromUnitVectors(now,goal).multiply(world).premultiply(inv)
   bone.quaternion.slerp(q,k);bone.updateWorldMatrix(false,true)
  }
  level('ArmR',[-.28,-.32,.9],w);level('ElbowR',[.3,.34,.9],w);level('ArmL',[-.1,-.42,.9],w);level('ElbowL',[-.52,.38,.8],w)
  const hand=bones.HandR,now=new V(...look.grip).normalize().applyQuaternion(turn(hand)),goal=new V(0,.02+.12*(f.swing?f.swing/.32:0),1).normalize().applyQuaternion(root.quaternion)
  inv.copy(turn(hand.parent)).invert()
  q.setFromUnitVectors(now,goal).multiply(turn(hand)).premultiply(inv);hand.quaternion.slerp(q,w)
 }
}

function hound(g,scene,shadow){
 const {root,m,u}=dress(g),floor=shadow(),animate=wolfMotion(root)
 scene.add(root)
 return function pose(f,dt,s){
  const dead=f?.dead||0
  root.visible=floor.visible=!!f&&dead<1.25
  if(!root.visible)return
  const a=f.arrive,scale=1.2
  const leap=animate(f,dt,s.time,0,scale)
  root.position.set(f.x,.01+(f.y||0)+(f.floor||0)-(a?.type==='erupt'?(1-ease(a.t/a.span,0,.3))*1.5:0),f.z)
  root.rotation.z=ease(dead,0,.4)*1.35;root.rotation.x=a?-.5*(1-a.t/a.span):0;root.scale.setScalar(scale)
  floor.position.set(f.x,.024+(f.floor||0),f.z);floor.scale.setScalar(2.9-leap*.5)
  u.gone.value=ease(dead,.3,1.2);u.seam.value.setHex(0xff6a14)
  m.emissive.setHex(0xffffff);m.emissiveIntensity=(1.25+.3*sin(s.time*5)+(f.wind?1.2*(1-f.wind/f.duration):0)+f.flash*6)*(1-.7*ease(dead,0,.5))
 }
}

export async function foeCast(scene,shadow,data=globalThis.foeData||{}){
 const names=Object.keys(data);if(!names.length)return Object.assign(()=>{},{warm(){}})
 const all=await Promise.all(names.map(n=>unpack(data[n]))),clips=motions(),others=new Set(scene.children)
 const stage=foeStage(scene),bars=foeBars(scene)
 const draw=names.map((n,i)=>[n,n==='hound'?hound(all[i],scene,shadow):humanoid(all[i],looks[n],clips,scene,shadow,stage)])
 return Object.assign((s,dt,camera)=>{
  for(const [n,pose] of draw)pose(s.guests?.[n],dt,s,camera)
  stage(s,dt,camera);bars(s,dt,camera)
 },{
  // Draw every guest and effect once behind the loading screen, shadows included. Shaders, textures and
  // geometry then reach the graphics card before the first fight, not during it. The next draw hides them again.
  warm(renderer,camera){
   const shown=[]
   for(const o of scene.children)if(!others.has(o))o.traverse(o=>{
    shown.push([o,o.visible,o.frustumCulled,o.count]);o.visible=true;o.frustumCulled=false
    if(o.isInstancedMesh)o.count=Math.max(1,o.count)
   })
   renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera)
   for(const [o,visible,culled,count] of shown){o.visible=visible;o.frustumCulled=culled;if(o.isInstancedMesh)o.count=count}
  }
 })
}
