// Packs rigged villagers: small textures, no loose data. node people.mjs <in.glb:out.glb:size[:relief]>...
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const need=createRequire(process.env.PACK_DEPS||import.meta.url),load=n=>import(pathToFileURL(need.resolve(n)))
const {NodeIO}=await load('@gltf-transform/core'),F=await load('@gltf-transform/functions'),{ALL_EXTENSIONS}=await load('@gltf-transform/extensions'),sharp=(await load('sharp')).default
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS)
for(const a of process.argv.slice(2)){
 const [from,to,size,relief]=a.split(':'),d=await io.read(from),r=d.getRoot()
 for(const m of r.listMaterials()){
  if(!relief)m.setNormalTexture(null)
  m.setOcclusionTexture(null).setMetallicRoughnessTexture(null).setMetallicFactor(0).setRoughnessFactor(.88)
  for(const i of [m.getBaseColorTextureInfo(),m.getNormalTextureInfo()])if(i&&i.getTexCoord()!==0)i.setTexCoord(0)
  if(m.getAlphaMode()==='BLEND')m.setAlphaMode('MASK').setAlphaCutoff(.4)
 }
 for(const m of r.listMeshes())for(const p of m.listPrimitives())for(const n of ['TANGENT','COLOR_0','TEXCOORD_1','JOINTS_1','WEIGHTS_1'])p.setAttribute(n,null)
 for(const t of r.listTextures()){const n=/normal/.test(F.listTextureSlots(t).join()),s=n?+relief:+size;t.setImage(await sharp(Buffer.from(t.getImage())).resize(s,s,{fit:'inside',withoutEnlargement:true}).webp({quality:n?70:82,alphaQuality:70}).toBuffer()).setMimeType('image/webp').setURI('')}
 await d.transform(F.prune(),F.dedup(),F.weld(),F.quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12,quantizeWeight:8}))
 await io.write(to,d);console.log(to,fs.statSync(to).size)
}
