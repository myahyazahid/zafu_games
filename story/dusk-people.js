import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {create,motions,unpack} from './village-cast.js'
import {bakeWalk} from './executioner-art.js'
import {person as figure} from './people.js'
import {bytesOf} from './bytes.js'
import {breathe} from './pace.js'
import {spots,window_} from './dusk-route.mjs'
// The people of Duskhollow. All of them move with recorded clips, retargeted to their own skeletons.
const V=T.Vector3,Q=T.Quaternion,{sin,cos,PI,min,max,floor}=Math
const stride=69,down=new V(0,-1,0)
const point=o=>new V().setFromMatrixPosition(o.matrixWorld)
const rotation=o=>new Q().setFromRotationMatrix(new T.Matrix4().extractRotation(o.matrixWorld))
const plain=n=>T.PropertyBinding.sanitizeNodeName(n)
const folk={hip:'pelvis',chest:'torso',head:'head',limb:s=>['arm_upper_'+s,'arm_lower_'+s,'palm_'+s,'leg_upper_'+s,'leg_lower_'+s,'foot_'+s,'shoulder_'+s]}
const elder={hip:'hips',chest:'chest-1',head:'head',limb:s=>['upper_arm.'+s,'forearm.'+s,'hand.'+s,'thigh.'+s,'shin.'+s,'foot.'+s,'shoulder.'+s]}
// Clip name, frames, seconds.
const wanted={Idle_Loop:[31,2.5],Idle_Talking_Loop:[41,2.9],Walk_Loop:[33,1.33],Fixing_Kneeling:[53,5.2],Interact:[31,2],Idle_FoldArms_Loop:[31,2.5],Idle_Rail_Loop:[31,2.5],Idle_Rail_Call:[41,2.5],Idle_No_Loop:[36,2.5]}
export async function bake(rig){
 const out={}
 // The recorded clips of the cast count from arms held out and legs straight down. Zafu rests with lowered arms,
 // so his clips get that difference added.
 const at0=rig.position.clone(),q0=rig.quaternion.clone();rig.position.set(0,0,0);rig.quaternion.identity();rig.updateMatrixWorld(true)
 const Z=figure(rig,'zafu'),spot=o=>new V().setFromMatrixPosition(Z.rest.world(o)),turns=[]
 ;['L','R'].forEach((s,i)=>{
  const [arm,elbow,hand]=Z.arms[i],b=n=>Z.bones(n+s),side=new V(i?-1:1,0,0),j=3+i*7,add=(id,from,to,axis)=>turns.push([id,new Q().setFromUnitVectors(axis,spot(to).sub(spot(from)).normalize())])
  add(j,arm,elbow,side);add(j+1,elbow,hand,side);add(j+2,elbow,hand,side)
  const shin=b('Shin')||b('Calf');if(shin){add(j+3,b('Thigh'),shin,down);add(j+4,shin,b('Foot'),down)}
 })
 rig.position.copy(at0);rig.quaternion.copy(q0);rig.updateMatrixWorld(true)
 const q=new Q()
 for(const [k,[n,time]] of Object.entries(wanted)){
  const {data}=bakeWalk(rig,k,n)
  for(let f=0;f<n;f++)for(const [id,t] of turns){const i=f*stride+id*4+1;q.set(data[i],data[i+1],data[i+2],data[i+3]).normalize().multiply(t);data[i]=q.x*32767;data[i+1]=q.y*32767;data[i+2]=q.z*32767;data[i+3]=q.w*32767}
  out[k]={data,time};await breathe()
 }
 return out
}
function actor(body,map,tall,clips,shadow,parent){
 const root=new T.Group(),foot=shadow();root.add(body);parent.add(root)
 body.traverse(o=>{if(o.isMesh){o.frustumCulled=false;const s=o.material;o.material=new T.MeshLambertMaterial({map:s.map,normalMap:s.normalMap,alphaTest:s.alphaTest||0,side:T.FrontSide})}})
 root.updateMatrixWorld(true)
 let low=Infinity,high=-Infinity;const p=new V()
 body.traverse(o=>{if(o.isSkinnedMesh){const a=o.geometry.attributes.position;for(let i=0;i<a.count;i+=3){o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld);low=min(low,p.y);high=max(high,p.y)}}})
 const k=tall/(high-low);body.scale.multiplyScalar(k);body.position.multiplyScalar(k);body.position.y-=low*k;root.updateMatrixWorld(true)
 const bone=n=>{const b=body.getObjectByName(plain(n));if(!b)throw Error('Missing '+n);return b}
 const pairs=[],feet=[],link=(b,id,end,axis)=>{const offset=rotation(b);if(axis)offset.premultiply(new Q().setFromUnitVectors(point(end).sub(point(b)).normalize(),axis));pairs.push({bone:b,id,offset})}
 const hip=bone(map.hip),head=bone(map.head),hands=[]
 link(hip,0);link(bone(map.chest),1);link(head,2)
 ;['L','R'].forEach((s,i)=>{
  const [arm,elbow,hand,thigh,knee,toe,collar]=map.limb(s).map(bone),j=3+i*7,side=new V(i?-1:1,0,0)
  link(collar,j+6);link(arm,j,elbow,side);link(elbow,j+1,hand,side);{const offset=rotation(hand);offset.premultiply(new Q().setFromUnitVectors(point(hand).sub(point(elbow)).normalize(),side));pairs.push({bone:hand,id:j+2,offset})};link(thigh,j+3,knee,down);link(knee,j+4,toe,down);link(toe,j+5)
  feet.push([toe,point(toe).y],[knee,.09]);hands.push(hand)
 })
 // Parents first, whatever order the file has.
 const depth=b=>{let n=0;while(b=b.parent)n++;return n};pairs.sort((a,b)=>depth(a.bone)-depth(b.bone))
 const q=new Q(),b=new Q(),inv=new Q(),v=new V();let last,age=0,fresh=true,gaze=0
 function pose(clip,time,dt,{x,z,yaw,y=0,look=null}){
  root.position.set(x,0,z);root.rotation.y=yaw;foot.position.set(x,y+.025,z);foot.scale.setScalar(1.45);root.updateMatrixWorld(true)
  if(last!==clip){last=clip;age=0}
  age+=dt
  const c=clips[clip],n=c.data.length/stride-1,f=((time/c.time*n)%n+n)%n,a=floor(f)*stride,u=f%1,w=fresh?1:min(1,dt/max(dt,.24-age+dt));fresh=false
  for(const {bone,id,offset} of pairs){
   bone.parent.updateWorldMatrix(true,false);inv.copy(rotation(bone.parent)).invert()
   const i=a+id*4+1,d=c.data
   q.set(d[i],d[i+1],d[i+2],d[i+3]).normalize().slerp(b.set(d[i+stride],d[i+stride+1],d[i+stride+2],d[i+stride+3]).normalize(),u)
   bone.quaternion.slerp(q.multiply(offset).premultiply(root.quaternion).premultiply(inv),w)
  }
  root.updateMatrixWorld(true)
  // His eyes stay on Zafu.
  gaze+=((look?1:0)-gaze)*(1-Math.exp(-dt*4))
  if(look&&gaze>.01){
   point(head).sub(v.set(look.x,look.y,look.z)).negate()
   const to=v.sub(point(head)).normalize(),angle=T.MathUtils.clamp(Math.atan2(sin(Math.atan2(to.x,to.z)-yaw),cos(Math.atan2(to.x,to.z)-yaw)),-.95,.95)
   q.setFromAxisAngle(new V(0,1,0),angle*gaze);inv.copy(rotation(head.parent));head.quaternion.premultiply(inv.clone().invert().multiply(q).multiply(inv));head.updateMatrixWorld(true)
  }
  let lift=-9;for(const [o,h] of feet)lift=max(lift,h-point(o).y)
  root.position.y=y+lift;root.updateMatrixWorld(true)
 }
 return {root,pose,hands,head,show(on){root.visible=foot.visible=on}}
}
const parse=s=>new GLTFLoader().parseAsync(bytesOf(s).buffer,'')
export async function duskPeople(scene,shadow,rig,map){
 const [all,men,women,old]=await Promise.all([Promise.all([...guardData,...castData].map(unpack)),parse(duskData.men),parse(duskData.women),parse(duskData.witness)])
 await breathe()
 const extra=await bake(rig),clips=motions()
 for(const k in extra)clips[k]=extra[k].data
 for(const k of ['Great Sword Slash','Hit_Chest'])extra[k]={data:clips[k],time:(clips[k].length/stride-1)/30}
 const units=all.slice(2,5).map((g,i)=>create(g,i,all,clips,scene,shadow))
 await breathe()
 const person=(file,name,tall)=>{const body=clone(file.scene);const drop=[];body.traverse(o=>{if(o.isSkinnedMesh&&o.name!==name)drop.push(o)});drop.forEach(o=>o.removeFromParent());return actor(body,folk,tall,extra,shadow,scene)}
 const woodcutter=person(men,'woodcutter',1.82),merchant=person(women,'merchant',1.7),weaver=person(women,'weaver',1.68),farmer=person(men,'farmer',1.8),baker=person(men,'baker',1.78)
 const witness=actor(old.scene,elder,1.62,extra,shadow,scene)
 await breathe()
 // The axe: in his hands, in the air, then on the ground.
 const axe=map.get('axe');axe.traverse(o=>{if(o.isMesh)o.castShadow=false});scene.add(axe)
 const hold=new V(),grip=new V(),lay={y:0}
 // The cloth she folds and folds again.
 const sheet=new T.Mesh(new T.PlaneGeometry(.62,.5,8,6),new T.MeshLambertMaterial({color:0xb7472f,side:T.DoubleSide}));sheet.name='Folding cloth';scene.add(sheet)
 const bystanders=[[weaver,-7.85,94.4,PI/2,'Idle_FoldArms_Loop'],[farmer,-14.35,87.1,1.2,'Idle_Loop'],[baker,7.2,72.3,-2.1,'Idle_FoldArms_Loop']]
 let t=0,down=new Q(),ground
 const draw=(s,dt,camera)=>{
  t+=dt
  const {p}=s,eyes={x:p.x,y:p.floor+1.6,z:p.z}
  const l=s.locals[0];l.floor=map.land(l.x,l.z)
  // On his knees until he hears Zafu.
  l.clip=l.kneel?'Fixing_Kneeling':'';l.frame=l.kneel?(l.rise!==undefined?20+(2.7-l.rise)*2:14+3*sin(t*.8)):0
  units.forEach((draw,i)=>draw(s.cast[i],dt,s,camera))
  // The woodcutter.
  const w=s.woodcutter,near=p.z>118;woodcutter.show(near&&!w.hidden);axe.visible=near
  if(near){
   const y=map.land(w.x,w.z)
   if(!w.hidden){
    const clip={chop:'Great Sword Slash',idle:'Idle_Loop',afraid:'Idle_No_Loop',back:'Walk_Loop'}[w.clip]
    woodcutter.pose(clip,w.clip==='back'?-(w.walked||0)/1.15:w.clip==='chop'?w.t*.62:t,dt,{x:w.x,z:w.z,yaw:w.yaw,y,look:w.step?eyes:null})
   }
   const fall=w.dropped
   if(fall===undefined){
    woodcutter.hands[1].getWorldPosition(hold);woodcutter.hands[0].getWorldPosition(grip)
    const fore=point(woodcutter.hands[1]).sub(point(woodcutter.hands[1].parent)).normalize(),swing=w.step?new V(.1,-.9,.35).applyAxisAngle(new V(0,1,0),w.yaw):grip.clone().sub(hold).lengthSq()<.2?hold.clone().sub(grip).normalize():fore
    axe.quaternion.setFromUnitVectors(new V(0,1,0),swing.normalize());axe.position.copy(hold).addScaledVector(swing,-.14);axe.scale.setScalar(1.45);lay.y=axe.position.y;lay.x=axe.position.x;lay.z=axe.position.z;down.copy(axe.quaternion);lay.set=true
   }else{
    if(!lay.set)Object.assign(lay,{x:w.x-.4,z:w.z,y:y+1})
    const u=min(1,fall/.42),k=u*u;ground??=new Q().setFromEuler(new T.Euler(0,.9,PI/2))
    axe.position.set(lay.x,T.MathUtils.lerp(lay.y,y+.05,k)+(fall>.42&&fall<.62?.05*sin((fall-.42)/.2*PI):0),lay.z);axe.quaternion.slerpQuaternions(down,ground,k)
   }
  }
  // The market. She folds without seeing it. When the bell stops, everybody looks at him.
  const market=p.z<118&&p.z>58,stare=s.market.bell>.7&&s.market.bell<9,f=s.folder
  merchant.show(market);sheet.visible=market
  for(const [o] of bystanders)o.show(market)
  if(market){
   merchant.pose(f.clip==='fold'?'Interact':'Idle_Loop',f.clip==='fold'?.35+.5*(1-cos(f.t*1.7)):t,dt,{x:f.x+.4,z:f.z-1.9,yaw:f.clip==='fold'?-PI/2:f.yaw,look:stare?eyes:null})
   const u=f.clip==='fold'?.5-.5*cos(f.t*1.7):0,a=sheet.geometry.attributes.position
   for(let i=0;i<a.count;i++){const c=i%9,r=floor(i/9),X=(c/8-.5)*.62,Z=(r/6-.5)*.5,g=X>0?u*PI*.96:0;a.setXYZ(i,X>0?X*cos(g):X,(X>0?X*sin(g):0)+.012*sin(c*1.9+r*1.3),Z)}
   a.needsUpdate=true;sheet.geometry.computeVertexNormals();sheet.position.set(f.x-.42,.965,f.z-1.9)
   for(const [o,x,z,yaw,clip] of bystanders)o.pose(stare?'Idle_Loop':clip,t+x,dt,{x,z,yaw:stare?yaw+T.MathUtils.clamp(Math.atan2(sin(Math.atan2(p.x-x,p.z-z)-yaw),cos(Math.atan2(p.x-x,p.z-z)-yaw)),-.7,.7)*T.MathUtils.smoothstep(s.market.bell,.7,1.6):yaw,look:stare?eyes:null})
  }
  // The old woman behind the shutters. She points north, where they took Lyra.
  const o=s.witness,seen=p.z<74&&p.z>30&&o.open>.02;witness.show(seen)
  if(seen){const talk=o.step===1&&o.t>(o.quick?.5:5);witness.pose(talk&&o.t<(o.quick?5:9.6)?'Idle_Rail_Call':talk?'Idle_Talking_Loop':'Idle_Loop',t,dt,{x:window_.x-.1,z:window_.z-.42,yaw:.1,y:.42,look:eyes})}
 }
 // The opening film borrows some of them.
 return Object.assign(draw,{units,woodcutter,merchant,weaver,farmer,baker,witness,rest(){axe.visible=sheet.visible=false}})
}
