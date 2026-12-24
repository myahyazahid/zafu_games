import {breathe} from './pace.js'
import {releaseEffect} from './village-release.js'
import {edge} from './village-effects.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {unzlibSync} from 'three/addons/libs/fflate.module.js'
import {bytesOf} from './bytes.js'

const V=T.Vector3,Q=T.Quaternion,{sin,cos,PI}=Math
// Models are packed text. The browser unpacks them beside the game, not in the middle of a frame.
export async function unpack(input){
 await breathe()
 const packed=new Blob([bytesOf(input)]).stream().pipeThrough(new DecompressionStream('deflate'))
 const data=await new Response(packed).arrayBuffer()
 await breathe()
 return new GLTFLoader().parseAsync(data,'')
}
const stride=69
export function motions(){
 const data=unzlibSync(bytesOf(motionData))
 const size=new DataView(data.buffer,data.byteOffset).getUint32(0,true)
 const meta=JSON.parse(new TextDecoder().decode(data.subarray(4,4+size)))
 let at=data.byteOffset+4+size
 for(const [k,n] of Object.entries(meta)){
  meta[k]=new Int16Array(data.buffer,at,n);at+=2*n
 }
 return meta
}
const takes={
 drop:['Great Sword Jump Attack',13,34,41],
 sweep:['Sword_Regular_Combo',0,8,16],
 bash:['Sword_Attack',0,14,23],
 cleave:['Sword_Regular_Combo',14,22,31],
 chop:['Great Sword Slash',6,26,36],
 crush:['Sword_Heavy_Combo',0,15,24],
 punch:['Punch_Cross',0,10,27],scratch:['Zombie_Scratch',3,19,31]
}
function point(o){return new V().setFromMatrixPosition(o.matrixWorld)}
function rotation(o){return new Q().setFromRotationMatrix(new T.Matrix4().extractRotation(o.matrixWorld))}
export function create(g,index,bank,clips,scene,shadow,executioner=false){
 const body=g.scene,root=new T.Group(),floor=shadow(),materials=new Set()
 root.name='District actor '+index
 const trail=edge(scene,0xff5b18),base=new V(),tip=new V()
 const elite=index===1,villager=index>=2
 const box=new T.Box3().setFromObject(body,true)
 const scale=(executioner?2.58:[1.95,2.15,1.76,1.68][index])/(box.max.y-box.min.y)
 body.scale.multiplyScalar(scale)
 body.position.y=-box.min.y*scale
 if(elite)body.position.z=-.19
 root.add(body);scene.add(root);root.updateMatrixWorld(true)
 const bones={}
 body.traverse(o=>{
  if(o.isBone)bones[o.name.replace(/_0\d+$/,'')]=o
  if(o.isMesh){
   o.frustumCulled=false
   const m=o.material
   materials.add(m)
   m.transparent=false;m.alphaTest=.27;m.side=T.FrontSide
   if(m.name==='material'&&index===0){m.emissive.setHex(0x962400);m.color.setHex(executioner?0x10172c:0x361007);m.emissiveIntensity=.68}
  }
 })
 const lookup=(...ids)=>{const b=bones[ids[index]];if(!b)throw Error('Missing '+ids[index]);return b}
 const hip=lookup('pelvis','Hips','CC_Base_Hip','Hips')
 const chest=lookup('spine_03','Chest','CC_Base_Spine02','Spine2')
 const head=lookup('head','Head','CC_Base_Head','Head')
 const limbs=['L','R'].map(side=>{
  const k=side.toLowerCase(),base='CC_Base_'+side+'_',long=side==='L'?'Left':'Right'
  return [
   lookup('upperarm_'+k,'Arm'+side,base+'Upperarm',long+'Arm'),
   lookup('lowerarm_'+k,'Elbow'+side,base+'Forearm',long+'ForeArm'),
   lookup('hand_'+k,'Hand'+side,base+'Hand',long+'Hand'),
   lookup('thigh_'+k,'Thigh'+side,base+'Thigh',long+'UpLeg'),
   lookup('calf_'+k,'Knee'+side,base+'Calf',long+'Leg'),
   lookup('foot_'+k,'Foot'+side,base+'Foot',long+'Foot')]
 })
 const release=villager?releaseEffect(scene):null
 const hipHeight=point(hip).y
 const pairs=[],feet=[],gear=[]
 const link=(bone,id,end,axis)=>{
  const offset=rotation(bone)
  if(axis){
   const from=end?point(end).sub(point(bone)).normalize():new V(0,-1,0)
   offset.premultiply(new Q().setFromUnitVectors(from,axis))
  }
  pairs.push({bone,id,offset})
 }
 link(hip,0);link(chest,1);link(head,2)
 limbs.forEach(([arm,elbow,hand,thigh,knee,foot],i)=>{
  const j=3+i*7,side=i?-1:1
  if(!elite)link(lookup(i?'clavicle_r':'clavicle_l','',i?'CC_Base_R_Clavicle':'CC_Base_L_Clavicle',i?'RightShoulder':'LeftShoulder'),j+6)
  link(arm,j,elbow,new V(side,0,0));link(elbow,j+1,hand,new V(side,0,0))
  link(hand,j+2,null,elite&&i?new V(0,0,1):null)
  link(thigh,j+3,knee,new V(0,-1,0));link(knee,j+4,foot,new V(0,-1,0));link(foot,j+5)
  feet.push([foot,point(foot).y])
  if(!index){
   const mount=new T.Group()
   mount.add(bank[i?0:1].scene.children[0].clone());root.add(mount);mount.scale.setScalar(executioner?(i?1.42:.01):.82)
   if(executioner&&i)mount.children[0].traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.emissive.setHex(0x581911)}})
   gear.push({mount,hand,id:j+2,offset:new Q().setFromEuler(new T.Euler(i?PI/2:0,i?0:PI/2,0))})
  }
 })
 // A single instanced burst for each landing, independent of frame rate.
 const chips=villager?null:new T.InstancedMesh(new T.TetrahedronGeometry(.035),new T.MeshBasicMaterial({color:0xffb45a}),18)
 const chip=new T.Object3D()
 if(chips){scene.add(chips);chips.visible=false;chips.frustumCulled=false}
 let strideAngle=0
 const legTurn=new Q(),up=new V(0,1,0)
 let owner,x,z,yaw,phase=0,hit=0,ground=0,lateral=0,previous,blend=0,walking=0,stunned=0
 const q=new Q(),b=new Q(),inv=new Q(),v=new V()
 function read(q,data,k){return q.set(data[k],data[k+1],data[k+2],data[k+3]).normalize()}
 return Object.assign(pose,{root,gear,head,limbs})
 function pose(f,dt,state,camera){
  if(chips)chips.visible=false
  const dead=f.dead||0
  root.visible=floor.visible=!f.hidden&&dead<.92&&(state.chapter?.forest||state.chapter?.gallery||state.p.z>4)
  release?.(f,camera,root.visible)
  if(!root.visible){owner=null;trail(-1);return}
  const reset=f!==owner
  if(reset){x=f.x;z=f.z;owner=f;yaw=f.yaw;strideAngle=phase=hit=ground=lateral=walking=stunned=0}
  const dx=f.x-x,dz=f.z-z,travel=Math.hypot(dx,dz)
  x=f.x;z=f.z
  yaw+=Math.atan2(sin(f.yaw-yaw),cos(f.yaw-yaw))*(1-Math.exp(-dt*17))
  if(f.flash)hit=.28
  hit=Math.max(0,hit-dt)
  stunned=f.stun?stunned+dt:0
  const progress=f.wind?1-f.wind/(villager?.56:f.duration):1-f.swing/(villager?.39:.32)
  let key,frame,angle=0
  if(f.clip){key=f.clip;frame=f.frame;walking=0}
  else if(f.freed){key='Death01';frame=Math.min(55,f.fall*30)}
  else if(dead){key='Death01';frame=dead*57}
  else if(stunned||hit&&!f.wind&&!f.swing){key='Hit_Chest';frame=stunned?Math.min(9,stunned*34)+1.7*sin(stunned*8):(.28-hit)*49}
  else if(f.entering||f.wind||f.swing){
   const [name,start,contact,end]=takes[villager?(index===2?'punch':'scratch'):f.action]||takes.sweep
   key=name
   frame=f.entering?start+(contact-start)*f.entering.t/.73:
    f.wind?start+(contact-start)*progress:contact+(end-contact)*progress
   walking=0
  }else{
   walking=travel>.0002?.07:Math.max(0,walking-dt)
   if(walking){
    const fast=!villager&&travel>dt*4.4
    key=fast?'Sprint_Loop':'Jog_Fwd_Loop'
    const side=dx*cos(f.yaw)-dz*sin(f.yaw),along=dx*sin(f.yaw)+dz*cos(f.yaw)
    const strafe=Math.abs(side)>Math.abs(along)
    angle=Math.atan2(side,Math.abs(along))* (strafe?.85:.7)
    phase=(phase+1+(along<0&&!strafe?-1:1)*travel/(fast?3.58:2.37))%1
    frame=phase*(clips[key].length/stride-1)
   }else{
    key=villager?'Zombie_Idle_Loop':'Sword_Idle'
    frame=(state.time*30+index*11)%(clips[key].length/stride-1)
   }
  }
  strideAngle+=(angle-strideAngle)*(1-Math.exp(-dt*16))
  legTurn.setFromAxisAngle(up,strideAngle)
  const data=clips[key],last=data.length/stride-1
  frame=Math.max(0,Math.min(frame,last))
  const start=Math.floor(frame)*stride,next=Math.min(last*stride,start+stride),alpha=frame%1
  function sample(id){
   const k=id*4+1
   return read(q,data,start+k).slerp(read(b,data,next+k),alpha)
  }
  if(previous!==key){previous=key;blend=0}
  blend+=dt
  const weight=reset?1:Math.min(1,dt/Math.max(dt,(f.wind||dead?.105:.16)-blend+dt,.00001))
  lateral+=(((1-alpha)*data[start]+alpha*data[next])*.65/32767-lateral)*weight
  const ease=T.MathUtils.smoothstep
  const fall=f.fall||0
  // Transfer the backwards weight shift lost when stripping root motion.
  const shift=.085*ease(fall,0,.18)+.37*ease(fall,.56,.98)
  root.position.set(x+lateral*cos(yaw)-shift*sin(yaw),0,z-lateral*sin(yaw)-shift*cos(yaw));root.rotation.y=yaw
  root.updateMatrixWorld(true)
  for(const {bone,id,offset} of pairs){
   bone.parent.updateWorldMatrix(true,false)
   inv.copy(rotation(bone.parent)).invert()
   sample(id).multiply(offset)
   if(id>=6&&id<=8||id>=13&&id<=15)q.premultiply(legTurn)
   q.premultiply(root.quaternion).premultiply(inv)
   bone.quaternion.slerp(q,weight)
  }
  if(f.freed&&fall>1.45)chest.rotation.x+=.017*Math.sin(fall*3)*ease(fall,1.45,2)
  if(elite&&!dead){
   chest.updateWorldMatrix(true,false)
   const drift=.12+.04*sin(state.time*4)+Math.min(.33,travel*2)+(f.y||0)*.09
   q.setFromAxisAngle(new V(1,0,0),drift).premultiply(root.quaternion).premultiply(rotation(chest).invert())
   bones.Cape.quaternion.slerp(q.slerp(b.identity(),.32),reset?1:1-Math.exp(-dt*14))
  }
  root.updateMatrixWorld(true)
  const plant=Math.max(...feet.map(([o,h])=>h-v.setFromMatrixPosition(o.matrixWorld).y))
  ground+=((dead?-.82*Math.min(1,dead/.68):Math.max(f.clip?-1:-.52,Math.min(.12,plant)))-ground)*(reset?1:1-Math.exp(-dt*58))
  if(f.freed){
   const rest=.126-hipHeight
   ground=T.MathUtils.lerp(ground,rest+.033*Math.sin((fall-1)*21)*Math.exp(-Math.max(0,fall-1)*6),ease(fall,.75,1))
  }
  for(const {mount,hand,id,offset} of gear){
   mount.position.copy(root.worldToLocal(v.setFromMatrixPosition(hand.matrixWorld)))
   mount.quaternion.slerp(sample(id).multiply(offset),weight)
   if(id===5)mount.position.add(v.set(0,0,.18).applyQuaternion(mount.quaternion))
  }
  if(chips&&f.action==='drop'&&f.swing){
   const t=1-f.swing/.32
   chips.visible=true
   for(let i=0;i<chips.count;i++){
    const r=.18+t*(1+i%5*.32),a=i*2.4
    chip.position.set(x+r*sin(a),.035+(1+i%4*.6)*t*(1-t),z+r*cos(a))
    chip.rotation.set(i,t*8,a);chip.scale.set(1-t,.6,2*(1-t));chip.updateMatrix()
    chips.setMatrixAt(i,chip.matrix)
   }
   chips.instanceMatrix.needsUpdate=true
  }
  root.position.y=ground+(f.y||0)+(f.floor||0)
  floor.position.set(f.entering?.x??x,.025+(f.floor||0),f.entering?.z??z);floor.scale.setScalar(2.15+(f.y||0)*.25)
  if(reset)trail(-1)
  if(f.freed){
   floor.position.set(root.position.x,.021,root.position.z)
   floor.rotation.order='YXZ';floor.rotation.y=yaw
   floor.scale.set(1.52,2.15+ease(fall,.5,1.1)*1.1,1)
  }else floor.rotation.y=0
  const swipe=f.entering?.t>.54||f.wind>0&&f.wind<.125||f.swing>.17
  if(swipe&&!dead){
   const tool=index===0?gear[1].mount:limbs[1][2]
   tool.localToWorld(base.set(0,0,0))
   tool.localToWorld(tip.set(0,index===0?1.14:-1,0))
   tip.sub(base).setLength(executioner?1.64:villager?.27:elite?1.28:1).add(base)
   trail(dt,base,tip)
  }else trail(dt)
  for(const {mount} of gear)mount.visible=dead<.7
  for(const m of materials){
   m.transparent=dead>.55
   m.depthWrite=!m.transparent
   m.opacity=1-T.MathUtils.smoothstep(dead,.55,.92)
   if(m.name==='material'&&!index)continue
   if(villager&&m.name==='Wolf3D_Eye'){m.emissive.setHex(0x951148);m.emissiveIntensity=f.freed?0:f.wind?.98:.38;continue}
   m.emissive.setHex(villager?0x922461:0xff7032)
   m.emissiveIntensity=f.flash?f.flash*1.3:f.wind?.055*progress:.009
  }
 }
}
export async function villageCast(scene,shadow){
 const all=await Promise.all([...guardData,...castData].map(unpack))
 await breathe()
 const clips=motions()
 const units=all.slice(2).map((g,i)=>create(g,i,all,clips,scene,shadow))
 return (s,dt,camera)=>units.forEach((draw,i)=>draw(s.cast?s.cast[i]:i<2?s.foes[i]:s.locals[i-2],dt,s,camera))
}


export async function prisonCast(scene,shadow){
 const [sword,shield,body,elite,second]=await Promise.all([...guardData,...castData,castData[0]].map(unpack))
 await breathe()
 const clips=motions(),bank=[sword,shield]
 const draw=[create(body,0,bank,clips,scene,shadow),create(elite,1,bank,clips,scene,shadow),create(second,0,bank,clips,scene,shadow)]
 return (s,dt,camera)=>draw.forEach((pose,i)=>pose(s.cast[i],dt,s,camera))
}
