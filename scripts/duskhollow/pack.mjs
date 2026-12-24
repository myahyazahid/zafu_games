// Reduces downloaded models and packs them into one GLB with one named node per prop.
// node pack.mjs <list.json> <out.glb>   Needs @gltf-transform/{core,functions,extensions}, meshoptimizer and sharp.
// list: [{file,name,pick?:[node names],tris?,size?,relief?,height?,length?,turn?,skin?,below?,jag?}]   below: break off everything above this height, jag: how rough the break is
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const need=createRequire(process.env.PACK_DEPS||import.meta.url),load=n=>import(pathToFileURL(need.resolve(n)))
const {NodeIO,Document,getBounds}=await load('@gltf-transform/core'),F=await load('@gltf-transform/functions'),{ALL_EXTENSIONS}=await load('@gltf-transform/extensions')
const {MeshoptSimplifier}=await load('meshoptimizer'),sharp=(await load('sharp')).default
const [list,out]=process.argv.slice(2),io=new NodeIO().registerExtensions(ALL_EXTENSIONS)
await MeshoptSimplifier.ready
const all=new Document(),scene=all.createScene()
for(const e of JSON.parse(fs.readFileSync(list))){
 const d=await io.read(e.file),r=d.getRoot(),s=r.getDefaultScene()||r.listScenes()[0]
 for(const a of r.listAnimations())a.dispose()
 for(const k of r.listSkins())k.dispose()
 if(e.pick)for(const n of r.listNodes())if(n.getMesh()&&!e.pick.some(p=>n.getName().startsWith(p)))n.setMesh(null)
 for(const m of r.listMaterials()){
  if(!e.relief)m.setNormalTexture(null)
  m.setOcclusionTexture(null).setMetallicRoughnessTexture(null).setMetallicFactor(0).setRoughnessFactor(e.rough??.88)
  for(const i of [m.getBaseColorTextureInfo(),m.getNormalTextureInfo()])if(i&&i.getTexCoord()!==0)i.setTexCoord(0)
  if(m.getAlphaMode()==='BLEND')m.setAlphaMode('MASK').setAlphaCutoff(.3)
  for(const x of m.listExtensions())x.dispose()
 }
 for(const m of r.listMeshes())for(const p of m.listPrimitives()){for(const n of ['TANGENT','COLOR_0','TEXCOORD_1','TEXCOORD_2','JOINTS_0','WEIGHTS_0'])p.setAttribute(n,null);if(p.getMode()!==4)p.dispose()}
 await d.transform(F.prune({keepLeaves:false}),F.dequantize(),F.weld())
 if(e.below!==undefined)for(const node of r.listNodes()){
  const w=node.getWorldMatrix();for(const p of node.getMesh()?.listPrimitives()||[]){
   const pos=p.getAttribute('POSITION'),old=p.getIndices().getArray(),keep=[],v=[]
   for(let i=0;i<old.length;i+=3){let high=0;for(let k=0;k<3;k++){pos.getElement(old[i+k],v);const x=w[0]*v[0]+w[4]*v[1]+w[8]*v[2],y=w[1]*v[0]+w[5]*v[1]+w[9]*v[2]+w[13],z=w[2]*v[0]+w[6]*v[1]+w[10]*v[2];if(y>e.below+(e.jag||0)*(Math.sin(x*97)+Math.cos(z*131)))high++}if(!high)keep.push(old[i],old[i+1],old[i+2])}
   p.setIndices(d.createAccessor().setType('SCALAR').setArray(new Uint32Array(keep)).setBuffer(r.listBuffers()[0]))
  }
 }
 let n=0;for(const m of r.listMeshes())for(const p of m.listPrimitives())n+=p.getIndices().getCount()/3
 if(e.tris&&n>e.tris)await d.transform(F.simplify({simplifier:MeshoptSimplifier,ratio:e.tris/n,error:e.error??.02,lockBorder:false}))
 await d.transform(F.flatten(),F.join({keepNamed:false}),F.prune())
 let after=0;for(const m of r.listMeshes())for(const p of m.listPrimitives())after+=p.getIndices().getCount()/3
 for(const t of r.listTextures()){
  const slot=F.listTextureSlots(t).join(),size=/normal/.test(slot)?(e.relief||256):e.size||512
  t.setImage(await sharp(Buffer.from(t.getImage())).resize(size,size,{fit:'inside',withoutEnlargement:true}).webp({quality:/normal/.test(slot)?72:78}).toBuffer()).setMimeType('image/webp').setURI('')
 }
 // Feet at y = 0, centred, optionally scaled to a height or a length.
 const b=getBounds(s),top=d.createNode(e.name),size=b.max.map((v,i)=>v-b.min[i]),k=e.height?e.height/size[1]:e.length?e.length/Math.max(size[0],size[2]):1
 for(const c of [...s.listChildren()]){s.removeChild(c);top.addChild(c)}
 const a=(e.turn||0)*Math.PI/180,cx=(b.max[0]+b.min[0])/2,cz=(b.max[2]+b.min[2])/2
 const inner=d.createNode();for(const c of [...top.listChildren()]){top.removeChild(c);inner.addChild(c)}
 inner.setTranslation([-cx*k,-(e.sink??0)-b.min[1]*k,-cz*k]).setScale([k,k,k])
 const spin=d.createNode().setRotation([0,Math.sin(a/2),0,Math.cos(a/2)]).addChild(inner);top.addChild(spin);s.addChild(top)
 // Bake every transform, so a node's own matrix is only its place in the world.
 for(const node of r.listNodes())if(node.getMesh()){const m=node.getWorldMatrix();for(const p of node.getMesh().listPrimitives())F.transformPrimitive(p,m)}
 for(const node of r.listNodes())node.setTranslation([0,0,0]).setRotation([0,0,0,1]).setScale([1,1,1])
 console.log(e.name,Math.round(n),'->',Math.round(after),size.map(v=>+(v*k).toFixed(2)).join(' x '))
 const map=F.mergeDocuments(all,d);scene.addChild(map.get(top));map.get(s).dispose()
}
const buf=all.getRoot().listBuffers();for(const a of all.getRoot().listAccessors())a.setBuffer(buf[0]);buf.slice(1).forEach(b=>b.dispose())
await all.transform(F.dedup(),F.prune({keepLeaves:true}),F.quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12}))
all.getRoot().setDefaultScene(scene)
await io.write(out,all);console.log(out,fs.statSync(out).size)
