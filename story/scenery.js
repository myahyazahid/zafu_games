import {bytesOf} from './bytes.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import models from 'environment-assets'

// Normalize once, batch repeated props, and keep the palette in the offline bundle.
const colors={leafsFall:0xefa832,leafsDark:0x186858,leafsGreen:0x599e42,grass:0x75a83a,
 dirt:0x687473,stoneDark:0x81715d,stone:0xd4b88e,woodBirch:0xc59871,woodBark:0x734433,
 woodBarkDark:0x593636,colorPurple:0xfffbee,colorYellow:0xffbc22,colorRed:0xce3733}
async function load(name,{data,palette}){
 const manager=new T.LoadingManager()
 if(palette)manager.setURLModifier(url=>url.endsWith('colormap.png')?'data:image/png;base64,'+palette:url)
 const {scene}=await new GLTFLoader(manager).parseAsync(bytesOf(data).buffer,'')
 scene.updateMatrixWorld(true)
 const parts=[]
 scene.traverse(m=>{
  if(!m.isMesh)return
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.applyMatrix4(m.matrixWorld)
  const c=new T.Color(colors[m.material.name]??0xffefcf)
  const rgb=[]
  for(let i=0;i<g.attributes.position.count;i++){
   const light=.84+.16*g.attributes.normal.getY(i)
   rgb.push(c.r*light,c.g*light,c.b*light)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  parts.push(g)
 })
 const geometry=mergeGeometries(parts)
 geometry.computeBoundingBox()
 const box=geometry.boundingBox,center=box.getCenter(new T.Vector3()),h=box.max.y-box.min.y
 geometry.translate(-center.x,-box.min.y,-center.z).scale(1/h,1/h,1/h)
 geometry.computeBoundingBox()
 return [name,geometry,scene.getObjectByProperty('isMesh',true).material.map]
}

export async function scenery(scene,ground,shade,trees,stone){
 const sets=new Map(),shadows=[]
 let seed=2468
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const stamp=new T.Object3D()
 function place(name,x,z,h,angle=random()*6.28,tint=0xffffff,y=ground(x,z)){
  stamp.position.set(x,y-.035,z);stamp.scale.setScalar(h);stamp.rotation.set(0,angle,0);stamp.updateMatrix()
  if(!sets.has(name))sets.set(name,[])
  sets.get(name).push([stamp.matrix.clone(),tint])
  if(h>.5&&y<15&&z>-18){
   const size=Math.min(6,h*1.8)
   stamp.position.set(x,y+.055,z)
   stamp.scale.set(size,1,size*.72)
   stamp.rotation.set(Math.atan((ground(x,z-1)-ground(x,z+1))/2),0,0)
   stamp.updateMatrix();shadows.push(stamp.matrix.clone())
  }
 }

 trees.forEach(({x,z},i)=>{
  if(x<-20){
   if(i%3===0)place(i%2?'pine-fall-crooked':'pine-fall',x,z,6+random()*3,random()*6,0x687285)
   return
  }

  for(let j=0;j<3;j++)place('plant_bushDetailed',x+Math.cos(j*2)*1.35,z+Math.sin(j*2)*1.35,.6+random()*.5)
 })
 const rocks=['rock_largeA','rock_tallB','rock_largeC','rock_largeF']
 for(const side of [-1,1]){
  for(let i=0;i<24;i++){
   const z=i*2.6-5
   if(side<0&&Math.abs(z-16)<6)continue
   place(rocks[i%4],side*(13.8+random()),z,.8+random()*1.65)
  }
  for(let i=0;i<95;i++){
   const z=random()*59-4,x=side*(2.8+random()*9)
   if(Math.abs(z-16)<2||z>22)continue
   place(['grass_large','flower_yellowB','flower_purpleA','mushroom_redGroup'][i%4],x,z,.18+random()*.28)
  }
  for(let i=0;i<4;i++){
   if(side>0||i<3){
    place('stone-wall-damaged',side*(6+i*2.5),-12.7,1.5,0,0xe7be93)
    place('wall-pillar',side*(6+i*2.5),-13,2,0,0xe7be93)
   }
   place('statue_columnDamaged',side*14,-38-i*2.6,2+random()*2)
  }
 }
 const geometries=await Promise.all([...sets.keys()].map(name=>load(name,models[name])))

 for(const [name,geometry,map] of geometries){
  const instances=sets.get(name)
  const masonry=name==='wall-pillar'||name==='stone-wall-damaged'
  const mesh=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({vertexColors:true,map:masonry?null:map,color:masonry?0xa3afa8:0xffffff,flatShading:true}),instances.length)
  mesh.name=name
  instances.forEach(([matrix,tint],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(tint))})
  scene.add(mesh)
  if(name.startsWith('rock_'))mesh.material=stone
  mesh.castShadow=mesh.receiveShadow=!/grass|flower|mushroom/.test(name)
 }
 const patch=new T.PlaneGeometry().rotateX(-Math.PI/2)
 const contact=new T.InstancedMesh(patch,new T.MeshBasicMaterial({map:shade,color:0x153335,transparent:true,opacity:.52,depthWrite:false}),shadows.length)
 shadows.forEach((matrix,i)=>contact.setMatrixAt(i,matrix));scene.add(contact)
}
