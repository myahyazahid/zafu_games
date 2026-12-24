// Makes assets/environment/whispering-forest/forest-v01.glb and the ground textures from the free source models.
// node build.mjs <sketchfab folder> <poly haven models> <poly haven textures>
// Needs @gltf-transform/core, extensions, functions, meshoptimizer and sharp. Sources and licences: assets/environment/README.md.
import {Document,NodeIO,getBounds} from '@gltf-transform/core'
import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions'
import {prune,quantize,simplifyPrimitive,transformPrimitive,unpartition,weldPrimitive} from '@gltf-transform/functions'
import {MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer'
import sharp from 'sharp'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
import {deflateRawSync} from 'node:zlib'
const [sketch,haven,ground]=process.argv.slice(2),out=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../assets/environment/whispering-forest')
await MeshoptDecoder.ready;await MeshoptSimplifier.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder})
const S=f=>path.join(sketch,f+'.glb'),P=f=>path.join(haven,f,f+'.gltf')
// name, source, nodes, triangles, metres (longest side, or [scale]), colour size, relief size (0 = none), options
const list=[
 ['trunk',S('tree_trunk_in_forest_1'),/kmen/,5200,[.36],1024,512,{disc:4.6}],
 ['trunk-far',S('tree_trunk_in_forest_1'),/kmen/,900,[.36],1024,512,{disc:3.6}],
 ...[['fir-a','.005'],['fir-b','.003'],['fir-c','.007'],['fir-d','.002'],['autumn-a','.001'],['autumn-b','.004'],['bush-a','.010'],['bush-b','.012']].map(([n,k])=>[n,S('low_poly_forest_tree_pack'),RegExp('^Background_Tree_Atlas\\'+k),0,[.42],1024,0,{alpha:.4}]),
 ['fern-a',P('fern_02'),/_c$/,700,[1.25],512,0,{mask:path.join(haven,'fern_02','alpha.png'),alpha:.4}],['fern-b',P('fern_02'),/_a$/,420,[1.35],512,0,{mask:path.join(haven,'fern_02','alpha.png'),alpha:.4}],
 ['flower-a',P('periwinkle_plant'),/_06_/,0,[2.1],512,0,{mask:path.join(haven,'periwinkle_plant','alpha.png'),alpha:.4,blue:true}],['flower-b',P('periwinkle_plant'),/_05_/,1900,[1.8],512,0,{mask:path.join(haven,'periwinkle_plant','alpha.png'),alpha:.4,blue:true}],
 ['shrub',P('shrub_04'),/shrub_04/,1500,1.5,512,0,{mask:path.join(haven,'shrub_04','alpha.png'),alpha:.4}],
 ['rock-a',P('rock_moss_set_02'),/rock11/,620,[1],1024,512,{}],['rock-b',P('rock_moss_set_02'),/rock13/,560,[1],1024,512,{}],['rock-c',P('rock_moss_set_02'),/rock10/,420,[1],1024,512,{}],['rock-d',P('rock_moss_set_02'),/rock07/,300,[1],1024,512,{}],
 ['cliff-a',P('rock_face_01'),/rock_face/,1500,[1],1024,512,{}],
 ['log',P('dead_tree_trunk_02'),/dead/,2600,[1],1024,512,{}],
 ['stump',P('tree_stump_01'),/stump/,1100,[1],512,256,{}],
 ['branch-a',P('dry_branches_medium_01'),/_a$/,360,[1],256,0,{}],['branch-b',P('dry_branches_medium_01'),/_b$/,300,[1],256,0,{}],
 ['tent',S('tent'),/Tent|Sticks|Ropes/,5200,[.0125],512,256,{}],
 ['cage-bars',S('small_dungeon_cage'),/Object_4/,3600,[1.1],512,0,{base:/Object_5/}],['cage-base',S('small_dungeon_cage'),/Object_5/,271,[1.1],512,0,{base:/Object_5/}],
 ['altar',S('stone_altar'),/poly/,2200,[.0088],512,512,{}],
 ['pillar-a',S('broken_medieval_column_set'),/pillar low/,1000,[.36],512,256,{}],['pillar-b',S('broken_medieval_column_set'),/pillar 2 low/,1000,[.36],512,256,{}],['pillar-c',S('broken_medieval_column_set'),/pillar3/,844,[.36],512,256,{}],
 ['maiden',P('gothic_statue'),/statue/,5200,[1],512,512,{}],
 ['bridge',S('wooden_bridge'),/path|support|ralling/,0,[.0075],512,0,{}],
 ['fire-pit',P('stone_fire_pit'),/pit/,1500,[1],512,256,{}],
 ['poles',P('modular_wooden_pier'),/pier_poles$/,1400,[1],512,0,{}],['planks',P('modular_wooden_pier'),/pier_planks$/,1200,[1],512,0,{}],
 ['ladder',P('wooden_ladder'),/ladder/,2200,[1.25],256,0,{}],
 ['table',P('wooden_table_02'),/table/,0,[1.15],256,0,{}],
 ['bottle-a',P('wine_bottles_01'),/bordeaux/,700,[.62],0,0,{plain:/glass|_gl/}],['bottle-b',P('wine_bottles_01'),/champagne/,700,[.62],0,0,{plain:/glass|_gl/}],
 ['chest',P('wooden_crate_02'),/crate/,1500,[1],512,0,{}]
]
const doc=new Document();doc.createBuffer();const scene=doc.createScene('forest'),pictures=new Map(),materials=new Map()
doc.createExtension(EXTTextureWebP).setRequired(true)
async function picture(tex,size,o){
 const key=[tex.getURI()||tex.getName(),tex.getImage().length,size,!!o.blue,o.relief].join()
 if(!pictures.has(key)){
  let im=sharp(Buffer.from(tex.getImage())).resize(size,size,{fit:'fill'})
  if(o.blue){
   // The pink petals become the blue flower of Lyra's medicine.
   const {data,info}=await im.ensureAlpha().raw().toBuffer({resolveWithObject:true})
   for(let i=0;i<data.length;i+=4){const [r,g,b]=data.subarray(i,i+3);if(r>g*1.25&&b>g*1.05){data[i]=g*.55+r*.12;data[i+1]=g*.75+r*.22;data[i+2]=Math.min(255,Math.max(r,b)*1.12)}}
   im=sharp(data,{raw:info})
  }
  if(o.mask){
   // Poly Haven keeps the cutout of its leaves in a file of its own.
   const {data,info}=await im.removeAlpha().raw().toBuffer({resolveWithObject:true}),cut=await sharp(o.mask).resize(size,size,{fit:'fill'}).greyscale().raw().toBuffer(),step=cut.length/(size*size)
   const rgba=Buffer.alloc(size*size*4);for(let i=0;i<size*size;i++){rgba[i*4]=data[i*info.channels];rgba[i*4+1]=data[i*info.channels+1];rgba[i*4+2]=data[i*info.channels+2];rgba[i*4+3]=cut[i*step]}
   im=sharp(rgba,{raw:{width:size,height:size,channels:4}})
  }
  const webp=await im.webp({quality:o.relief?72:o.alpha?70:68,alphaQuality:80,effort:6}).toBuffer()
  const t=doc.createTexture(key.split(',')[0].split('/').pop()).setMimeType('image/webp').setImage(webp);pictures.set(key,t)
 }
 return pictures.get(key)
}
for(const [name,file,pick,tris,scale,size,relief,o] of list){
 const src=await io.read(file),prims=[],nodes=src.getRoot().listNodes().filter(n=>n.getMesh()&&pick.test(n.getName()))
 if(!nodes.length)throw Error('Nothing for '+name)
 const lift=o.base?getBounds(src.getRoot().listNodes().find(n=>n.getMesh()&&o.base.test(n.getName()))):null
 let box={min:[1e9,1e9,1e9],max:[-1e9,-1e9,-1e9]}
 for(const n of nodes){const b=getBounds(n);for(let i=0;i<3;i++){box.min[i]=Math.min(box.min[i],b.min[i]);box.max[i]=Math.max(box.max[i],b.max[i])}}
 if(lift)box=lift
 const k=Array.isArray(scale)?scale[0]:scale/Math.max(...box.max.map((v,i)=>v-box.min[i]))
 const move=[k,0,0,0,0,k,0,0,0,0,k,0,-k*(box.min[0]+box.max[0])/2,-k*box.min[1],-k*(box.min[2]+box.max[2])/2,1]
 const total=nodes.reduce((s,n)=>s+n.getMesh().listPrimitives().reduce((a,p)=>a+(p.getIndices()||p.getAttribute('POSITION')).getCount()/3,0),0)
 const mesh=doc.createMesh(name),groups=new Map()
 for(const n of nodes)for(const p0 of n.getMesh().listPrimitives()){
  const m0=p0.getMaterial()
  if(o.plain&&!o.plain.test(m0.getName()))continue
  const p=p0.clone();for(const s of p.listSemantics())if(!['POSITION','NORMAL','TEXCOORD_0'].includes(s))p.setAttribute(s,null);else p.setAttribute(s,p.getAttribute(s).clone())
  if(p.getIndices())p.setIndices(p.getIndices().clone())
  transformPrimitive(p,n.getWorldMatrix());transformPrimitive(p,move)
  if(o.disc){
   // Only the roots stay. The forest brings its own ground.
   const a=p.getAttribute('POSITION').getArray(),ix=p.getIndices().getArray(),keep=[],r=[];for(let i=0;i<ix.length;i+=3){let far=0;for(let j=0;j<3;j++)far=Math.max(far,Math.hypot(a[ix[i+j]*3],a[ix[i+j]*3+2]));if(far<o.disc*.62)keep.push(ix[i],ix[i+1],ix[i+2])}
   p.getIndices().setArray(new Uint32Array(keep))
  }
  weldPrimitive(p)
  const count=p.getIndices().getCount()/3
  if(tris&&total>tris)simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:Math.min(1,tris/(o.disc?count:total)),error:o.alpha?.08:.03,lockBorder:false})
  const color=m0.getBaseColorTexture(),key=size&&color?await picture(color,size,o):null
  const nor=relief&&m0.getNormalTexture()?await picture(m0.getNormalTexture(),relief,{relief:true}):null
  const mk=[key&&[...pictures.values()].indexOf(key),nor&&[...pictures.values()].indexOf(nor),o.alpha,o.plain?'glass':'',o.blue,name.startsWith('tent')?m0.getName():''].join('|')
  if(!materials.has(mk)){
   const m=doc.createMaterial(o.plain?'glass':name.startsWith('tent')?'tent-'+m0.getName():name.replace(/-.$/,'')).setRoughnessFactor(.92).setMetallicFactor(0).setDoubleSided(!!o.alpha||name==='tent')
   if(key)m.setBaseColorTexture(key);if(nor)m.setNormalTexture(nor);if(o.alpha)m.setAlphaMode('MASK').setAlphaCutoff(o.alpha)
   materials.set(mk,m)
  }
  const m=materials.get(mk);if(!groups.has(m))groups.set(m,[]);groups.get(m).push(p)
 }
 let made=0
 for(const [m,ps] of groups){
  const q=doc.createPrimitive().setMaterial(m),index=[];let first=0
  for(const p of ps){for(const i of p.getIndices().getArray())index.push(first+i);first+=p.getAttribute('POSITION').getCount()}
  for(const [s,type] of [['POSITION','VEC3'],['NORMAL','VEC3'],['TEXCOORD_0','VEC2']]){
   const v=[];for(const p of ps){const a=p.getAttribute(s);for(let i=0;i<a.getCount();i++)v.push(...a.getElement(i,[]))}
   q.setAttribute(s,doc.createAccessor().setType(type).setArray(new Float32Array(v)))
  }
  q.setIndices(doc.createAccessor().setType('SCALAR').setArray(first<65536?new Uint16Array(index):new Uint32Array(index)));made+=index.length/3;mesh.addPrimitive(q)
 }
 scene.addChild(doc.createNode(name).setMesh(mesh));const b=getBounds(scene.listChildren().at(-1));console.log(name.padEnd(12),made|0,b.max.map((v,i)=>(v-b.min[i]).toFixed(2)).join(' x '))
}
await doc.transform(prune({keepAttributes:true}),unpartition(),quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12}))
fs.mkdirSync(out,{recursive:true});await io.write(path.join(out,'forest-v01.glb'),doc)
let pics=0;for(const t of doc.getRoot().listTextures()){pics+=t.getImage().length;console.log('  ',t.getName(),t.getSize().join('x'),t.getImage().length>>10,'KB')}
console.log('deflated',deflateRawSync(fs.readFileSync(path.join(out,'forest-v01.glb'))).length>>10);console.log('glb',fs.statSync(path.join(out,'forest-v01.glb')).size>>10,'KB, pictures',pics>>10,'KB')
for(const [id,name,size] of [['mud_forest','path',1024],['forest_leaves_02','moss',768],['mossy_rock','stone',768]])for(const [kind,q] of [['Diffuse',60],['nor_gl',55]])console.log(name,kind,(await sharp(path.join(ground,id+'-'+kind+'.jpg')).resize(kind==='nor_gl'?512:size).webp({quality:q,effort:6}).toFile(path.join(out,name+(kind==='nor_gl'?'-nor':'')+'-v01.webp'))).size>>10,'KB')
