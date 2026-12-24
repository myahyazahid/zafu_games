// Packs the horse of the opening film: one skinned model with its hair, and the steps of a second horse as angles.
// PACK_DEPS=<package.json with @gltf-transform/*, meshoptimizer, sharp> node horse.mjs <horse.glb> <gaits.glb> <out.glb>
// Horse: ChadM after Lyndon Daniels (CC0). Gaits: Quaternius (CC0). story/horse.js reads both.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const need=createRequire(process.env.PACK_DEPS||import.meta.url),load=n=>import(pathToFileURL(need.resolve(n)))
const {NodeIO}=await load('@gltf-transform/core'),F=await load('@gltf-transform/functions'),{ALL_EXTENSIONS}=await load('@gltf-transform/extensions')
const {MeshoptSimplifier}=await load('meshoptimizer'),sharp=(await load('sharp')).default
const [model,gaits,out]=process.argv.slice(2),io=new NodeIO().registerExtensions(ALL_EXTENSIONS)
await MeshoptSimplifier.ready
const d=await io.read(model),r=d.getRoot(),node=n=>r.listNodes().find(o=>o.getName()===n)
const body=node('Plane'),skin=body.getSkin(),joints=skin.listJoints(),id=n=>joints.findIndex(j=>j.getName()===n)
// Mane, tail and eyes hang from joints by where they are.
const T=(v,a,b)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
const rules={
 BezierCurve:(x,y,z)=>{const u=T(z,4.2,6.4);return [[id('Bone.001'),1-u],[id('Bone.002'),u]]},
 'BezierCurve.005':(x,y,z)=>{const u=T(-y,-1.2,1);return [[id('Bone.003'),1-u],[id('Bone.004'),u]]},
 Sphere:()=>[[id('Bone.002'),1]],'Sphere.002':()=>[[id('Bone.002'),1]]
}
const buf=r.listBuffers()[0],mesh=body.getMesh()
for(const [name,rule] of Object.entries(rules)){
 const o=node(name),m=o.getWorldMatrix()
 for(const p of o.getMesh().listPrimitives()){
  F.transformPrimitive(p,m)
  const pos=p.getAttribute('POSITION'),n=pos.getCount(),J=new Uint8Array(n*4),W=new Float32Array(n*4),v=[]
  for(let i=0;i<n;i++){pos.getElement(i,v);rule(...v).forEach(([j,w],k)=>{J[i*4+k]=j;W[i*4+k]=w})}
  p.setAttribute('JOINTS_0',d.createAccessor().setType('VEC4').setArray(J).setBuffer(buf)).setAttribute('WEIGHTS_0',d.createAccessor().setType('VEC4').setArray(W).setBuffer(buf))
  mesh.addPrimitive(p)
 }
 o.setMesh(null).dispose()
}
// The body vertices live in the space of the bind matrices. Hair and eyes were moved into the world, so bring them there too.
{const m=body.getWorldMatrix();console.log('body matrix',m.map(v=>+v.toFixed(3)).join())}
for(const m of r.listMaterials()){
 m.setMetallicFactor(0).setRoughnessFactor(.8).setOcclusionTexture(null).setMetallicRoughnessTexture(null).setDoubleSided(m.getName()==='hair')
 if(m.getName()==='hair')m.setAlphaMode('MASK').setAlphaCutoff(.35);for(const x of m.listExtensions())x.dispose()
}
for(const p of mesh.listPrimitives())for(const n of ['TANGENT','COLOR_0','TEXCOORD_1'])p.setAttribute(n,null)
for(const a of r.listAnimations())a.dispose()
await d.transform(F.prune({keepLeaves:true}),F.dequantize(),F.weld())
for(const p of mesh.listPrimitives())if(p.getMaterial().getName()==='eye')F.simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:.14,error:.05})
for(const t of r.listTextures()){
 const slot=F.listTextureSlots(t).join(),size=/normal/.test(slot)?512:t.getName().startsWith('eye')?64:t.getName().startsWith('Hair')?512:1024
 t.setImage(await sharp(Buffer.from(t.getImage())).resize(size,size,{fit:'inside'}).webp({quality:76,alphaQuality:80}).toBuffer()).setMimeType('image/webp').setURI('')
}
// Steps: the lean of each bone in the side view, against the same horse standing still.
const g=await io.read(gaits),G=g.getRoot(),by=n=>G.listNodes().find(o=>o.getName()===n)
function put(anim,t){
 for(const c of anim.listChannels()){
  const s=c.getSampler(),I=s.getInput().getArray(),O=s.getOutput(),k=s.getInterpolation()==='CUBICSPLINE',a=[],b=[]
  let i=0;while(i<I.length-1&&I[i+1]<=t)i++
  const j=Math.min(i+1,I.length-1),u=j===i?0:Math.min(1,Math.max(0,(t-I[i])/(I[j]-I[i])))
  O.getElement(k?i*3+1:i,a);O.getElement(k?j*3+1:j,b)
  const side=a.length===4&&a.reduce((q,x,n)=>q+x*b[n],0)<0?-1:1,v=a.map((x,n)=>x+(b[n]*side-x)*u)
  if(a.length===4){const l=Math.hypot(...v);c.getTargetNode().setRotation(v.map(x=>x/l))}else c.getTargetPath()==='translation'?c.getTargetNode().setTranslation(v):c.getTargetNode().setScale(v)
 }
}
const bones=[['FrontUpperLeg.L','FrontLowerLeg.L'],['FrontLowerLeg.L','FrontLowerLeg.L_end'],['FrontUpperLeg.R','FrontLowerLeg.R'],['FrontLowerLeg.R','FrontLowerLeg.R_end'],
 ['BackLeg.L','BackUpperLeg.L'],['BackUpperLeg.L','BackLowerLeg.L'],['BackLowerLeg.L','BackLowerLeg.L_end'],['BackLeg.R','BackUpperLeg.R'],['BackUpperLeg.R','BackLowerLeg.R'],['BackLowerLeg.R','BackLowerLeg.R_end'],
 ['Neck1','Head'],['Back','Neck1'],['Tail1','Tail4'],['Tail4','Tail7_end']],hoofs=['FF.L_end','FF.R_end','FFB.L_end','FFB.R_end']
const lean=()=>bones.map(([a,b])=>{const p=by(a).getWorldTranslation(),q=by(b).getWorldTranslation();return Math.atan2(q[2]-p[2],p[1]-q[1])})
const clip=n=>G.listAnimations().find(a=>a.getName()===n),steps={}
put(clip('Idle'),0);const still=lean(),tall=by('Back').getWorldTranslation()[1]
for(const [n,frames] of [['Idle',12],['Walk',24],['Gallop',20],['Eating',36]]){
 const a=clip(n),time=Math.max(...a.listSamplers().map(s=>s.getInput().getArray().at(-1))),rows=[]
 for(let i=0;i<frames;i++){put(a,time*i/frames);rows.push([...lean().map((v,k)=>{let q=v-still[k];q=Math.atan2(Math.sin(q),Math.cos(q));return Math.round(q*1000)}),Math.round(Math.min(...hoofs.map(h=>by(h).getWorldTranslation()[1]))/tall*1000)])}
 steps[n]={time:+time.toFixed(3),rows}
}
r.listScenes()[0].setExtras({steps})
await d.transform(F.dedup(),F.prune({keepLeaves:true,keepExtras:true}),F.quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12,quantizeWeight:8}))
await io.write(out,d)
let n=0;for(const p of mesh.listPrimitives())n+=p.getIndices().getCount()/3
console.log(out,fs.statSync(out).size,n,'triangles')
