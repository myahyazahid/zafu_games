import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {inflateSync} from 'three/addons/libs/fflate.module.js'
import {bytesOf} from './bytes.js'
import {breathe} from './pace.js'
import models from '../assets/environment/whispering-forest/forest-v01.glb'
import pathMap from '../assets/environment/whispering-forest/path-v01.webp'
import pathRelief from '../assets/environment/whispering-forest/path-nor-v01.webp'
import mossMap from '../assets/environment/whispering-forest/moss-v01.webp'
import mossRelief from '../assets/environment/whispering-forest/moss-nor-v01.webp'
import stoneMap from '../assets/environment/whispering-forest/stone-v01.webp'
import stoneRelief from '../assets/environment/whispering-forest/stone-nor-v01.webp'
// Real models of the forest. Sources, authors and licences: assets/environment/README.md.
export const span=24   // metres of forest in one group
const V=T.Vector3,put=new T.Object3D()
export async function forestKit(scene){
 const loader=new T.TextureLoader()
 const load=async(url,colour)=>{const t=await loader.loadAsync(url);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(colour)t.colorSpace=T.SRGBColorSpace;return t}
 const [gltf,path,pathN,moss,mossN,stone,stoneN]=await Promise.all([new GLTFLoader().parseAsync(inflateSync(bytesOf(models)).buffer,''),load(pathMap,1),load(pathRelief),load(mossMap,1),load(mossRelief),load(stoneMap,1),load(stoneRelief)])
 await breathe()
 const all=new Map(gltf.scene.children.map(o=>[o.name,o])),bare=new Map()
 // Colours of the sources meet here, so everything belongs to one forest.
 const tone={trunk:0xb9c2ae,fir:0x9fb2a0,fern:0xb7c79a,flower:0xdfe6ff,shrub:0x9fae88,rock:0xaebbb2,cliff:0x8fa39a,log:0xb0a898,stump:0xa9a690,branch:0xa9a59a,altar:0xb9c4b8,pillar:0xc2ccc0,maiden:0xa3b1a4,bridge:0x9c8f80,cage:0x6b625c,chest:0x9b8d80,table:0x8d7c6c,planks:0xa99d90,poles:0xa99d90,ladder:0xa0917f}
 for(const o of all.values())o.traverse(m=>{
  if(!m.isMesh)return
  const a=m.material,key=a.name.replace(/^tent-/,'')
  if(tone[key])a.color.setHex(tone[key])
  if(a.map)a.map.anisotropy=4
  if(a.name==='glass'){a.color.setHex(0x2b4f8f);a.roughness=.2;a.transparent=false}
  if(/Tent/.test(a.name))a.color.setHex(0x4b4458)
  a.envMapIntensity=0
 })
 // The parts of a model with their place in it, ready for one instanced draw each.
 function parts(name){
  if(!bare.has(name)){
   const o=all.get(name);if(!o)throw Error('No forest model '+name)
   o.updateMatrixWorld(true);const list=[];o.traverse(m=>{if(m.isMesh)list.push({g:m.geometry,m:m.material,at:m.matrixWorld.clone()})});bare.set(name,list)
  }
  return bare.get(name)
 }
 function one(name,x,y,z,yaw=0,s=1,parent=scene){
  const o=all.get(name).clone(),g=new T.Group();g.add(o);g.position.set(x,y,z);g.rotation.y=yaw;s.isVector3?g.scale.copy(s):g.scale.setScalar(s)
  g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});parent.add(g);return g
 }
 // Instances are collected first and grouped by their place on the walk. Far groups are not drawn.
 const plots=new Map(),groups=[]
 const matrix=(x,y,z,yaw,s,tilt=0,roll=0)=>{put.position.set(x,y,z);put.rotation.set(tilt,yaw,roll,'YXZ');s.isVector3?put.scale.copy(s):put.scale.setScalar(s);put.updateMatrix();return put.matrix.clone()}
 function add(name,x,y,z,yaw=0,s=1,{tilt=0,roll=0,color=0xffffff,shadow=true,reach=48}={}){
  const cell=Math.floor(z/span),id=cell+'|'+name+'|'+reach
  if(!plots.has(id))plots.set(id,{cell,name,shadow,reach,list:[]})
  plots.get(id).list.push([matrix(x,y,z,yaw,s,tilt,roll),color])
 }
 // All models that share a material become one draw for each part of the walk.
 const plain=new Map()
 function solid({g,at}){
  if(!plain.has(g)){
   const o=new T.BufferGeometry()
   for(const [k,n] of [['position',3],['normal',3],['uv',2]]){const a=g.attributes[k],v=new Float32Array(a.count*n);for(let i=0;i<a.count;i++)for(let j=0;j<n;j++)v[i*n+j]=a.getComponent(i,j);o.setAttribute(k,new T.BufferAttribute(v,n))}
   o.setIndex([...g.index.array]);o.applyMatrix4(at);plain.set(g,o)
  }
  return plain.get(g)
 }
 async function plant(){
  const c=new T.Color(),beds=new Map();let n=0
  for(const {cell,name,shadow,reach,list} of plots.values())for(const part of parts(name)){
   const id=[cell,part.m.uuid,shadow,reach].join('|')
   if(!beds.has(id))beds.set(id,{cell,shadow,reach,m:part.m,models:new Map()})
   const {models}=beds.get(id),g=solid(part);models.set(g,[...models.get(g)||[],...list])
  }
  for(const {cell,shadow,reach,m,models} of beds.values()){
   let count=0,points=0,index=0;for(const [g,l] of models){count+=l.length;points+=g.attributes.position.count;index+=g.index.count}
   const o=new T.BatchedMesh(count,points,index,m);o.sortObjects=false
   for(const [g,l] of models){const id=o.addGeometry(g);for(const [q,k] of l){const i=o.addInstance(id);o.setMatrixAt(i,q);o.setColorAt(i,c.setHex(k))}}
   o.castShadow=shadow;o.receiveShadow=true;o.computeBoundingSphere();o.computeBoundingBox();scene.add(o);groups.push({o,z0:cell*span,z1:(cell+1)*span,reach})
   if(++n%8===0)await breathe()
  }
  plots.clear()
 }
 const cull=z=>{for(const g of groups)g.o.visible=z>g.z0-g.reach&&z<g.z1+g.reach*.62}
 const stoneWork=(scale=1,color=0xffffff)=>{const a=stone.clone(),b=stoneN.clone();a.repeat.setScalar(scale);b.repeat.setScalar(scale);return new T.MeshStandardMaterial({map:a,normalMap:b,roughness:.86,color})}
 return {add,one,plant,cull,parts,groups,maps:{path,pathN,moss,mossN,stone,stoneN},stoneWork,V}
}
// Deterministic numbers, so the forest is the same on every visit.
export function dice(seed){return (a=0,b=1)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647}
