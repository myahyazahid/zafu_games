import {bytesOf} from './bytes.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import wood from '../assets/environment/village/medieval_wood-Diffuse.webp'
import stone from '../assets/environment/village/medieval_blocks_05-Diffuse.webp'
import road from '../assets/environment/village/grassy_cobblestone-Diffuse.webp'
import roadNormal from '../assets/environment/village/grassy_cobblestone-nor_gl.webp'
import roof from '../assets/environment/village/roof_tiles-Diffuse.webp'
import plaster from '../assets/environment/village/plaster_stone_wall_02-Diffuse.webp'
import door from '../assets/environment/village/large_castle_door.glb'
import table from '../assets/environment/village/WoodenTable_01.glb'
import barrel from '../assets/environment/village/wine_barrel_01.glb'
import lantern from '../assets/environment/village/wooden_lantern_01.glb'
import bucket from '../assets/environment/village/wooden_bucket_01.glb'
import crate from '../assets/environment/village/wooden_crate_01.glb'
import pot from '../assets/environment/village/ceramic_pot.glb'
import vase from '../assets/environment/village/ceramic_vase_04.glb'

export async function villageAssets(){
 const loader=new T.TextureLoader(),models={},materials={}
 async function surface(name,url,norm){
  const [map,normalMap]=await Promise.all([url,norm].map(u=>u&&loader.loadAsync(u)))
  for(const tex of [map,normalMap]){
   if(!tex)continue
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.anisotropy=2
  }
  map.colorSpace=T.SRGBColorSpace
  materials[name]=name!=='road'?new T.MeshLambertMaterial({map,vertexColors:true}):new T.MeshStandardMaterial({map,normalMap,vertexColors:true,roughness:.86,normalScale:new T.Vector2(.8,.8)})
 }
 async function model([name,data]){
  const buf=bytesOf(data)
  const {scene}=await new GLTFLoader().parseAsync(buf.buffer,'')
  scene.traverse(m=>{
   if(!m.isMesh)return
   m.castShadow=m.receiveShadow=true
   if(m.material.name.endsWith('_glass')){
    m.material=new T.MeshBasicMaterial({color:0xffb34c,transparent:true,opacity:.86})
   }
  })
  // Keep the original table silhouette. Small tableware is hidden by the front
  // wall on approach, and never casts into the street beyond the kitchen.
  models[name]=scene
 }
 await Promise.all([
  surface('wood',wood),
  surface('stone',stone),
  surface('road',road,roadNormal),
  surface('roof',roof),
  surface('plaster',plaster),
  ...Object.entries({door,table,barrel,lantern,bucket,crate,pot,vase}).map(model)
 ])
 // Reflect the sky opening and fixed lantern rows on broken wet stone.
 // No extra camera or screen buffers. The normal map breaks up the streaks.
 materials.road.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 street;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n street=position;')
  shader.fragmentShader='varying vec3 street;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eye=normalize(cameraPosition-street);
   vec3 n=inverseTransformDirection(normal,viewMatrix);
   float joint=smoothstep(.018,.145,diffuseColor.r);
   float wet=(.15+.78*joint)*smoothstep(.86,.995,n.y)*(1.-smoothstep(2.,6.,abs(street.x)));
   float tilt=abs(eye.y);
   float fresnel=1.-smoothstep(.05,.76,tilt);
   float mirrorX=street.x-eye.x*2.18/max(.12,tilt)+n.x*2.4;
   float mirrorZ=street.z-eye.z*2.18/max(.12,tilt)+n.z*3.5;
   float distZ=min(abs(mirrorZ-50.1),min(abs(mirrorZ-30.),abs(mirrorZ-25.9)));
   vec2 delta=vec2((abs(mirrorX)-3.54)*1.85,distZ*.26);
   float lamps=1./(1.+dot(delta,delta)*3.);
   float openSky=1.-smoothstep(.1,2.9,abs(mirrorX));
   vec3 blue=vec3(.102,.215,.39)*(.19+openSky);
   outgoingLight=mix(outgoingLight,outgoingLight*vec3(.42,.51,.62)
    +fresnel*(blue+vec3(2.08,.72,.13)*lamps),wet);
   #include <opaque_fragment>`)
 }
 function place(parent,name,x,y,z,height,heading=0){
  const obj=models[name].clone()
  const bounds=new T.Box3().setFromObject(obj)
  const scale=height/(bounds.max.y-bounds.min.y)
  obj.scale.setScalar(scale);obj.rotation.y=heading
  obj.position.set(x,y-bounds.min.y*scale,z)
  parent.add(obj)
  return obj
 }
 return {materials,place}
}

// Local face coordinates preserve grain when boards rotate. Merge per material
// and moving part so the hundreds of timbers don't need separate draw calls.
export function masonry(materials){
 const groups=new Map()
 function block(kind,tint,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const rubble=kind==='rubble'
  const g=rubble?new T.IcosahedronGeometry(1,1).scale(w,h,d):new T.BoxGeometry(w,h,d)
  if(rubble){
   kind='stone'
   g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  }
  const {uv,position:p,normal:n}=g.attributes
  const color=new T.Color(tint),rgb=[]
  const span=kind==='wood'?2.7:kind==='roof'?4.5:3.6
  for(let i=0;i<p.count;i++){
   const side=Math.abs(n.getX(i))>.5,top=Math.abs(n.getY(i))>.5
   let u=side?p.getZ(i):p.getX(i),v=top?p.getZ(i):p.getY(i)
   if(rubble){u=4*p.getX(i)+p.getY(i);v=4*p.getZ(i)-2*p.getY(i)}
   if((kind==='wood'&&(side?d:w)>(top?d:h))||(kind==='roof'&&top))[u,v]=[v,-u]
   uv.setXY(i,(u+x*.57+z*.8)/span,(v+y)/span)
   rgb.push(color.r,color.g,color.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  if(!groups.has(kind))groups.set(kind,[])
  groups.get(kind).push(g)
 }
 function finish(group){
  for(const [kind,pieces] of groups){
   const mesh=new T.Mesh(mergeGeometries(pieces),materials[kind])
   mesh.castShadow=mesh.receiveShadow=true
   group.add(mesh)
  }
  groups.clear()
 }
 return {block,finish}
}
