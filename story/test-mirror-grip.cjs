const fs=require('fs'), path=require('path'),esbuild=require('../prototype/node_modules/esbuild')
process.chdir(__dirname)
const glb=f=>require('node:zlib').deflateSync(fs.readFileSync(f)).toString('base64')
global.self=global;global.createImageBitmap=async()=>({width:1,height:1})
global.relics={king:glb('../assets/characters/captain/runtime/king-v03.glb'),mask:glb('../assets/environment/mirror-hall/mask-v03.glb')}
global.guardData=['blade','shield-small-a'].map(id=>glb('../assets/characters/ash-guard/runtime/'+id+'-v01.glb'))
global.castData=['eclipse-soldier','eclipse-elite'].map(id=>glb('../assets/characters/village-cast/runtime/'+id+'-v01.glb'))
global.motionData=fs.readFileSync('../assets/characters/village-cast/animations/village-motion-v01.bin').toString('base64')
const lib={exports:{}}
new Function('exports','module',esbuild.buildSync({stdin:{contents:"export * from './mirror-cast.js';export * from './mirror-route.mjs';export * from 'three'",resolveDir:__dirname},nodePaths:[path.resolve('../prototype/node_modules')],platform:'node',bundle:true,write:false,format:'cjs'}).outputFiles[0].text)(lib.exports,lib)
const api=lib.exports
;(async()=>{
 const T=api,V=T.Vector3,scene=new T.Scene(),pose=await T.mirrorCast(scene,()=>new T.Group()),s=T.journey(()=>{},'Mirror Hall')
 s.p.z=9;s.tick(1/120)
 const camera=new T.PerspectiveCamera()
 pose(s,.016,camera);scene.updateMatrixWorld(true)
 const mask=scene.getObjectByName('mesh_node')
 let body
 scene.traverseVisible(o=>{if(o.material?.name==='body'&&o.isSkinnedMesh)body=o})
 // Evaluate the deformed right arm in the moving mask's local coordinates.
 const local=mask.parent.parent
 const verts=(m,xf)=>Array.from({length:m.geometry.attributes.position.count},(_,i)=>m.getVertexPosition(i,new V()).applyMatrix4(xf))
 const tris=(g,points)=>{let out=[]
 for(let i=0;i<(g.index?.count||points.length);i+=3)out.push([0,1,2].map(k=>points[g.index?g.index.getX(i+k):i+k]))
 return out}
 const inv=new T.Matrix4().copy(local.matrixWorld).invert()
 const maskTris=tris(mask.geometry,verts(mask,inv.clone().multiply(mask.matrixWorld)))
 const box=new T.Box3(),ray=new T.Ray(),p=new V()
 function build(faces){
  const bounds=new T.Box3()
  for(const tri of faces)for(const v of tri)bounds.expandByPoint(v)
  if(faces.length<12)return {bounds,faces}
  const size=bounds.getSize(new V()),k=size.x>size.y&&size.x>size.z?'x':size.y>size.z?'y':'z'
  faces.sort((a,b)=>a[0][k]-b[0][k]);const half=faces.length>>1
  return {bounds,a:build(faces.slice(0,half)),b:build(faces.slice(half))}
 }
 const tree=build(maskTris)
 function cross(a,b,[x,y,z]){
  ray.origin.copy(a);ray.direction.subVectors(b,a)
  return !!ray.intersectTriangle(x,y,z,false,p)&&p.distanceToSquared(a)<=a.distanceToSquared(b)
 }
 function intersects(node,t){
  if(!node.bounds.intersectsBox(box))return false
  if(!node.faces)return intersects(node.a,t)||intersects(node.b,t)
  for(const f of node.faces)for(let j=0;j<3;j++)if(cross(t[j],t[(j+1)%3],f)||cross(f[j],f[(j+1)%3],t))return true
  return false
 }
 const skin=body.geometry.attributes.skinIndex,indices=Array.from({length:skin.count},(_,i)=>i)
 const arm=tris(body.geometry,indices).filter(t=>t.some(i=>[0,1,2,3].some(k=>/hand_r|middle_01_r|lowerarm_r|Finger01_10/.test(body.skeleton.bones[skin.getComponent(i,k)].name))))
 const points=indices.map(()=>new V()),used=new Set(arm.flat())
 const triangle=new T.Triangle(),closest=new V()
 function nearest(node,v,d){
  if(node.bounds.distanceToPoint(v)>d)return d
  if(!node.faces)return nearest(node.a,v,nearest(node.b,v,d))
  for(const f of node.faces)d=Math.min(d,triangle.set(...f).closestPointToPoint(v,closest).distanceTo(v))
  return d
 }
 let minGap=Infinity,maxGap=0
 let bad=0,first=null,last=null,worst=0
 for(let i=0;i<360;i++){
  const t=s.film=i/60;s.time=t
  pose(s,1/60,camera);scene.updateMatrixWorld(true)
  inv.copy(local.matrixWorld).invert().multiply(body.matrixWorld)
  for(const j of used)body.getVertexPosition(j,points[j]).applyMatrix4(inv)
  let count=0
  for(const tri of arm){
   const vv=tri.map(j=>points[j]);box.setFromPoints(vv)
   if(intersects(tree,vv))count++
  }
  if(t>=2.17&&i%3===0){let gap=.05;for(const j of used)gap=nearest(tree,points[j],gap);minGap=Math.min(minGap,gap);maxGap=Math.max(maxGap,gap)}
  if(count){bad++;first??=t;last=t;worst=Math.max(count,worst)}
  if(process.env.DETAIL&&i%15===0)console.log(t,count)
 }
 console.log({bad,first,last,worst,minGap,maxGap,arm:arm.length})
 if(bad||!arm.length||maxGap>.003||!Number.isFinite(minGap))process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1})
