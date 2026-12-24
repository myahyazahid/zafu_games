import * as T from 'three'
import {unzlibSync} from 'three/addons/libs/fflate.module.js'
// Acting for Zafu, Lyra and the Captain. Recorded clips move the whole body. Gaze and hands are aimed on top.
// Clips: Universal Animation Library 1 and 2 (Quaternius, CC0) and the CMU motion capture database.
const V=T.Vector3,Q=T.Quaternion,{min,max,PI}=Math
const clean=T.PropertyBinding.sanitizeNodeName
const at=o=>o.getWorldPosition(new V()),turn=o=>o.getWorldQuaternion(new Q())
export const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
let library
function clips(who){
 if(!library){
  const raw=unzlibSync(bytes(filmArt.motion)),size=new DataView(raw.buffer,raw.byteOffset).getUint32(0,true)
  const meta=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+size))),data=raw.slice(4+size).buffer
  for(const p of Object.values(meta.people))for(const c of Object.values(p.clips)){
   c.q=new Int16Array(data,c.q,c.n*c.move.length*4);c.s=new Int16Array(data,c.s,c.still.length*4);c.h=new Float32Array(data,c.h,c.n*3)
   c.time=(c.n-1)/meta.fps;c.fps=meta.fps
  }
  library=meta.people
 }
 return library[who]
}
// Metres walked in one cycle of the walk clip, for a model at its own size.
const stride={zafu:{Walk_Loop:1.138,Jog_Fwd_Loop:4.53},king:{Walk_Formal_Loop:1.38}}
// `rest` reads the rest pose from the joints as they are now. Otherwise it comes from the skin.
export function person(root,who,{rest=false}={}){
 const lib=clips(who),king=who==='king',forward=new V(0,0,king?-1:1)
 let skin;root.traverse(o=>{if(o.isSkinnedMesh&&!skin)skin=o})
 root.updateMatrixWorld(true)
 const find=n=>root.getObjectByName(clean(n)),bones=lib.bones.map(find),index=new Map(bones.map((b,i)=>[b,i]))
 const home=root.matrixWorld.clone().invert(),world=bones.map(b=>{
  const j=skin.skeleton.bones.indexOf(b)
  return rest||j<0?home.clone().multiply(b.matrixWorld):skin.skeleton.boneInverses[j].clone().invert()
 })
 const parts=bones.map((bone,i)=>{
  const p=index.get(bone.parent),above=p===undefined?home.clone().multiply(bone.parent.matrixWorld):world[p],local=above.clone().invert().multiply(world[i])
  const a=new V(),q=new Q(),s=new V();local.decompose(a,q,s)
  const w=new Q().setFromRotationMatrix(new T.Matrix4().extractRotation(world[i]))
  return {bone,p,rest:q,pos:a,axes:w,back:w.clone().invert(),above,upper:false}
 })
 const name=(a,b)=>king?b:a
 const chest=find(name('Spine.001','spine_03_000'))
 for(const o of parts){let b=o.bone;while(b&&b!==chest)b=b.parent;o.upper=!!b}
 const hip=parts[bones.indexOf(find(name('Hips','pelvis')))]
 const side=king?['l','r']:['L','R']
 const arms=side.map(s=>(king?['upperarm_','lowerarm_','hand_']:['UpperArm','Forearm','Hand']).map(n=>find(n+s)))
 const digits=side.map(s=>(king?['middle_01_']:['Index1','Index2','Index3','Middle1','Middle2','Middle3','Ring1','Ring2','Ring3','Little1','Little2','Little3']).map(n=>find(n+s)))
 const thumbs=side.map(s=>king?[]:['Thumb2','Thumb3'].map(n=>find(n+s)))
 const origin=i=>new V().setFromMatrixPosition(world[index.get(i)])
 // Where the fingers and the palm point while the model rests.
 const palms=arms.map((a,i)=>{
  const hand=origin(a[2]),f=origin(digits[i][king?0:3]).sub(hand).normalize()
  let thumb=king?forward.clone():origin(find('Thumb1'+side[i])).sub(hand);thumb.addScaledVector(f,-thumb.dot(f)).normalize()
  // the king faces the other way, so his left is on the other side of the axes, but the cross product stays the same
  const n=f.clone().cross(thumb).multiplyScalar(i?-1:1)
  return {f,n}
 })
 const now=parts.map(()=>new Q()),shift=new V(),next=new Q(),other=new Q(),move=new V()
 let first=true
 const api={
  root,bones:n=>find(n),head:find(name('Head','head')),chest:find(name('Chest','spine_03_000')),hips:hip.bone,arms,
  length:n=>lib.clips[n].time,
  stride:clip=>stride[who][clip]*scale(),
  // Seconds into the walk clip after this many metres.
  gait:(d,clip=king?'Walk_Formal_Loop':'Walk_Loop')=>d/stride[who][clip]/scale()*lib.clips[clip].time,
  begin(){first=true;return api},
  // Add a clip on top of what is already there. `upper` keeps the legs of the clip below.
  play(clip,time,k=1,upper=false){
   const c=lib.clips[clip];if(k<=0&&!first)return api
   const loop=clip.endsWith('_Loop'),x=(loop?((time%c.time)+c.time)%c.time:min(c.time,max(0,time)))*c.fps,i=min(c.n-1,Math.floor(x)),j=min(c.n-1,i+1),u=x-i,n=c.move.length
   const put=(b,q)=>{const o=parts[b];if(first)now[b].copy(q);else if(!upper||o.upper)now[b].slerp(q,k)}
   for(let m=0;m<c.still.length;m++)put(c.still[m],next.fromArray(c.s,m*4).normalize())
   for(let m=0;m<n;m++){
    next.fromArray(c.q,(i*n+m)*4);other.fromArray(c.q,(j*n+m)*4)
    next.set(next.x+(other.x-next.x)*u,next.y+(other.y-next.y)*u,next.z+(other.z-next.z)*u,next.w+(other.w-next.w)*u).normalize();put(c.move[m],next)
   }
   move.set(...[0,1,2].map(a=>c.h[i*3+a]+(c.h[j*3+a]-c.h[i*3+a])*u))
   if(first)shift.copy(move);else if(!upper)shift.lerp(move,k)
   first=false;return api
  },
  // Write the pose to the joints. A part of 1 keeps what another system wrote there.
  end(k=1){
   parts.forEach((o,i)=>{
    const q=next.copy(o.rest).multiply(o.back).multiply(now[i]).multiply(o.axes)
    if(k>=1)o.bone.quaternion.copy(q);else o.bone.quaternion.slerp(q,k)
    if(o!==hip){if(k>=1)o.bone.position.copy(o.pos)}
    else{move.setFromMatrixPosition(world[i]).add(shift).applyMatrix4(other4.copy(o.above).invert());if(k>=1)o.bone.position.copy(move);else o.bone.position.lerp(move,k)}
   })
   root.updateMatrixWorld(true);return api
  },
  // Turn one joint by an angle around an axis of the whole model.
  bend(bone,x=0,y=0,z=0){
   const o=parts[index.get(typeof bone==='string'?find(bone):bone)]
   next.setFromEuler(new T.Euler(x,y,z,'YXZ'));o.bone.quaternion.multiply(other.copy(o.back).multiply(next).multiply(o.axes));o.bone.updateMatrixWorld(true);return api
  },
  facing(bone=api.head){return forward.clone().applyQuaternion(turn(bone).multiply(parts[index.get(bone)].back))},
  // Chest, neck and head share a look at a point.
  look(goal,k=1,limit=1.15){
   if(k<=0)return api
   const neck=find(name('Neck','_Neck_16'))
   for(const [b,w] of [[api.chest,.16],[neck,.42],[api.head,1]]){
    const eye=at(api.head),to=goal.clone().sub(eye).normalize(),from=api.facing(),angle=from.angleTo(to)
    if(angle<.002)continue
    const t=new Q().slerpQuaternions(new Q(),new Q().setFromUnitVectors(from,to),min(1,limit/angle)*w*k)
    const up=turn(b.parent);b.quaternion.premultiply(up.clone().invert().multiply(t).multiply(up));b.updateMatrixWorld(true)
   }
   return api
  },
  // Bring a hand to a point. The pole says where the elbow goes, `fingers` and `palm` how the hand is held.
  hand(i,goal,k=1,{pole=new V(0,-1,0),fingers,palm}={}){
   if(k<=0)return api
   const [upper,elbow,hand]=arms[i],a=at(upper),v=goal.clone().sub(a),l=at(elbow).distanceTo(a),m=at(hand).distanceTo(at(elbow))
   const d=min(max(.02,v.length()),(l+m)*.995),dir=v.normalize(),u=min(l,(l*l-m*m+d*d)/(2*d))
   const out=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize()
   const joint=a.clone().addScaledVector(dir,u).addScaledVector(out,Math.sqrt(max(0,l*l-u*u))),end=a.clone().addScaledVector(dir,d)
   aim(upper,elbow,joint,k);aim(elbow,hand,end,k)
   if(fingers||palm){
    const o=parts[index.get(hand)],w=turn(hand).multiply(o.back),f=palms[i].f.clone().applyQuaternion(w),n=palms[i].n.clone().applyQuaternion(w)
    const basis=(f,n)=>{f=f.clone().normalize();n=n.clone().addScaledVector(f,-n.dot(f)).normalize();return new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(f,n,f.clone().cross(n)))}
    const t=basis(fingers||f,palm||n).multiply(basis(f,n).invert()),r=turn(hand.parent)
    hand.quaternion.slerp(r.clone().invert().multiply(t).multiply(turn(hand)),k);hand.updateMatrixWorld(true)
   }
   return api
  },
  // Point one limb bone at a place, so its end lies in that direction. For legs around a saddle.
  point(bone,end,goal,k=1){aim(find(bone),find(end),goal,k);return api},
  // Stretch the fingers flat, or only the first one.
  open(i,k=1,one=false){for(const b of one?digits[i].slice(0,3):[...digits[i],...thumbs[i]])b.quaternion.slerp(parts[index.get(b)].rest,k);arms[i][2].updateMatrixWorld(true);return api},
  // Close the fingers into the palm.
  grip(i,k=1){
   const {f,n}=palms[i],axis=f.clone().cross(n).normalize()
   for(const [list,a] of [[digits[i],.98],[thumbs[i],.5]])for(const b of list){
    const o=parts[index.get(b)];b.quaternion.multiply(next.setFromAxisAngle(axis.clone().applyQuaternion(o.back),a*k))
   }
   arms[i][2].updateMatrixWorld(true);return api
  },
  // Two fingers at the lips, for the whistle the two of them know.
  whistle(i,k){
   const f=api.facing().setY(0).normalize(),s=new V(f.z,0,-f.x).multiplyScalar(i?-1:1)
   const lips=at(api.head).addScaledVector(f,.125).add(new V(0,.035,0)),fingers=s.clone().negate().add(new V(0,.75,0)).addScaledVector(f,-.25).normalize()
   return api.hand(i,lips.addScaledVector(fingers,-.155).addScaledVector(f,.03),k,{pole:s.clone().add(new V(0,-1,0)),fingers,palm:f.clone().negate()}).grip(i,.25*k)
  },
  // Where a point of the rest pose is now, if it moves with this joint.
  carried(bone,p){const o=parts[index.get(bone)];return at(bone).add(p.clone().sub(new V().setFromMatrixPosition(world[index.get(bone)])).multiplyScalar(scale()).applyQuaternion(turn(bone).multiply(o.back)))},
  palm(i,depth=.02,along=.075){
   const h=arms[i][2],w=turn(h).multiply(parts[index.get(h)].back),s=scale()
   return at(h).addScaledVector(palms[i].f.clone().applyQuaternion(w),along*s).addScaledVector(palms[i].n.clone().applyQuaternion(w),depth*s)
  },
  // Directions of the hand in the world, for things that lie in it.
  held(i){const h=arms[i][2],w=turn(h).multiply(parts[index.get(h)].back);return {fingers:palms[i].f.clone().applyQuaternion(w),palm:palms[i].n.clone().applyQuaternion(w)}},
  probe(clip){const L=api.length(clip),N=60,p=[];for(let i=0;i<=N;i++){api.begin().play(clip,L*i/N*.9999).end();const w=root.matrixWorld.clone().invert();p.push(['ToeL','ToeR'].map(n=>at(find(n)).applyMatrix4(w)))}let v=[],lo=Math.min(...p.flat().map(q=>q.y));for(let i=0;i<N;i++)for(const f of [0,1])if(p[i][f].y<lo+.02&&p[i+1][f].y<lo+.02)v.push((p[i][f].z-p[i+1][f].z)/L*N);v.sort((a,b)=>a-b);return [clip,L,v.length,v[v.length>>1]*L]},rest:{world:b=>world[index.get(b)],palms},skin
 }
 const other4=new T.Matrix4(),scale=()=>root.getWorldScale(new V()).y
 function aim(bone,end,goal,k){
  const pos=at(bone),from=at(end).sub(pos).normalize(),to=goal.clone().sub(pos).normalize(),up=turn(bone.parent)
  const t=new Q().setFromUnitVectors(from,to);bone.quaternion.slerp(up.clone().invert().multiply(t).multiply(up).multiply(bone.quaternion),k);bone.updateMatrixWorld(true)
 }
 return api
}
