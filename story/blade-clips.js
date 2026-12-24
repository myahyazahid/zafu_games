import * as T from 'three'
import {bytesOf} from './bytes.js'
const cache=new Map()
function library(data){
 if(cache.has(data))return cache.get(data)
 const bytes=bytesOf(data)
 let offset=4+new DataView(bytes.buffer).getUint32(0,true)
 const {names,clips}=JSON.parse(new TextDecoder().decode(bytes.subarray(4,offset)))
 const stride=2+4*names.length
 for(const name in clips){
  const length=clips[name]
  const src=new Int16Array(bytes.buffer,offset,length/2)
  clips[name]=Float32Array.from(src,v=>v/32767)
  if(clips[name].length%stride)throw Error('Broken clip '+name)
  offset+=length
 }
 const lib={names,clips,stride}
 cache.set(data,lib);return lib
}

// Transition from the last evaluated pose, even when a recovery is interrupted.
export function player(root,data){
 const {names,clips,stride}=library(data)
 const bones=names.map(name=>root.getObjectByName(name))
 const pelvis=bones[0],origin=pelvis.position.clone(),start=origin.clone(),end=origin.clone()
 const from=bones.map(b=>b.quaternion.clone()),out=from.map(q=>q.clone())
 const qa=new T.Quaternion(),qb=new T.Quaternion()
 let previous,age=0
 function play(key,name,frame,dt,fade,legs,owner){
  if(owner!==play.owner){previous=undefined;play.owner=owner}
  if(previous!==key){
   age=previous===undefined?1:0;previous=key
   for(let i=0;i<out.length;i++)from[i].copy(out[i])
   start.copy(end)
  }
  age+=dt
  const alpha=T.MathUtils.smoothstep(age,0,fade)
  const track=clips[name]
  const last=track?track.length/stride-1:0
  const pos=T.MathUtils.clamp(frame,0,last),a=Math.floor(pos)*stride,b=Math.min(last*stride,a+stride),t=pos%1
  if(track&&!legs){
   end.copy(origin)
   end.y+=T.MathUtils.lerp(track[a],track[b],t)
   const dx=T.MathUtils.lerp(track[a+1],track[b+1],t)
   if(names[0]==='Hips')end.x+=dx
   else end.z-=dx
  }else end.copy(pelvis.position)
  end.lerp(start,1-alpha);pelvis.position.copy(end)
  for(let i=0;i<bones.length;i++){
   const bone=bones[i],k=2+i*4
   if(track){
    qa.fromArray(track,a+k).normalize()
    qb.fromArray(track,b+k).normalize()
    qa.slerp(qb,t)
    if(legs&&(i===0||/^(Thigh|Shin|Foot|Toe)/.test(names[i])))qa.slerp(bone.quaternion,.87)
    else if(legs)qa.slerp(bone.quaternion,.13)
   }else qa.copy(bone.quaternion)
   out[i].copy(from[i]).slerp(qa,alpha)
   bone.quaternion.copy(out[i])
  }
 }
 return play
}
