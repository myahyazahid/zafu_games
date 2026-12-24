// Run once from the project root after changing the source or bind pose.
const fs=require('node:fs'),{execFileSync}=require('node:child_process')
const b=fs.readFileSync('docs/tripo/corrupted-wolf/DmupGggfW09UP8LjPbiG.glb')
const len=b.readUInt32LE(12),src=JSON.parse(b.toString('utf8',20,20+len))
function view(i){
 const {byteOffset=0,byteLength}=src.bufferViews[i]
 return b.subarray(len+28+byteOffset,len+28+byteOffset+byteLength)
}
const attr=i=>view(src.accessors[i].bufferView)
const floats=i=>new Float32Array(Uint8Array.from(attr(i)).buffer)
const pos=floats(1),norm=floats(3),idx=new Uint32Array(Uint8Array.from(attr(0)).buffer)
const count=pos.length/3
if(count!==14273||src.skins)throw Error('Review landmarks for changed Tripo mesh')
const nodes=[{name:'Wolf',mesh:0,skin:0}],bind=[],joints=[],inverse=[]
const scale=2.05
// Source faces +X. Bake +Z forward and put the foot plane at zero.
const point=(x,y,z)=>[-z*scale,(y-src.accessors[1].min[1])*scale,(x+.015)*scale]
function bone(name,parent,x,y,z=0){
 const p=point(x,y,z),id=bind.length
 const translation=parent==null?p:p.map((v,k)=>v-bind[parent][k])
 if(parent!=null)(nodes[parent+1].children??=[]).push(id+1)
 nodes.push({name,translation});bind.push(p);joints.push(id+1)
 inverse.push(1,0,0,0,0,1,0,0,0,0,1,0,-p[0],-p[1],-p[2],1)
 return id
}
const body=bone('Body',null,0,-.04)
const spine=bone('Spine',body,-.103,.012),chest=bone('Chest',spine,.067,.04)
const neck=bone('Neck',chest,.15,.025),head=bone('Head',neck,.267,.186)
const jaw=bone('Jaw',head,.36,.135)
const tail=bone('Tail',body,-.218,.062),tip=bone('TailTip',tail,-.365,-.133)
const legs=[]
for(const front of [false,true])for(const side of [-1,1]){
 const prefix=(front?'Fore':'Hind')+(side>0?'L':'R')
 const z=side*(front?.07:.11)
 const support=front?bone('Shoulder'+prefix.slice(-1),chest,.15,.066,z):body
 const upper=bone(prefix,support,front?.197:-.166,-.031,z)
 const lower=bone(prefix+'Lower',upper,front?.177:-.135,-.191,z)
 const paw=bone(prefix+'Paw',lower,front?.203:-.241,-.361,z)
 legs.push([upper,lower,paw])
}
const ids=new Uint8Array(4*count),weights=new Float32Array(4*count)
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// Classify in bind space, then diffuse along welded edges, never across empty space.
const groups=new Map(),verts=[]
for(let i=0;i<count;i++){
 const k=3*i,x=pos[k],y=pos[k+1],z=pos[k+2]
 const key=[x,y,z].map(v=>Math.round(v*1e5)).join()
 if(!groups.has(key)){
  const w=new Float32Array(bind.length)
  let remaining=1
  function assign(id,v){w[id]+=v*remaining;remaining*=1-v}
  if(x<-.20){
   const edge=-.254-.25*Math.max(0,-y-.13)
   const t=smooth(.026,-.024,x-edge)*smooth(.127,.055,Math.abs(z)+Math.min(0,x+.24)*.8)
   const end=smooth(-.03,-.23,y)
   w[tip]=t*end;w[tail]=t*(1-end);remaining=1-t
  }
  // The Tripo muzzle is closed. Feather only the underside, protecting the nose.
  if(x>.367&&point(x,y,z)[1]>1.11)assign(jaw,smooth(.367,.439,x)*smooth(1.277,1.214,point(x,y,z)[1]-.53*Math.max(0,x-.452)))
  assign(head,smooth(.157,.25,y+(x-.28)*.41))
  assign(neck,smooth(.016,.151,y+(x-.22)*.45)*smooth(.015,.19,x))
  const [upper,lower,paw]=legs[(x>0?2:0)+(z>0?1:0)]
  const leg=smooth(.015,-.175,y)*smooth(.015,.095,Math.abs(x))*smooth(.002,.044,Math.abs(z)+Math.max(0,-y-.135))
  const ankle=smooth(-.327,-.393,y),knee=smooth(-.135,-.245,y)
  w[paw]=remaining*leg*ankle;w[lower]=remaining*leg*(1-ankle)*knee
  w[upper]=remaining*leg*(1-ankle)*(1-knee)
  remaining*=1-leg
  if(x>0)assign(upper-1,.58*smooth(.084,.185,x)*smooth(.01,.11,Math.abs(z))*smooth(.147,.04,y))
  assign(chest,smooth(-.01,.17,x))
  assign(spine,smooth(-.185,.014,x))
  w[body]=remaining
  groups.set(key,{w,links:new Set()})
 }
 verts.push(groups.get(key))
 pos.set(point(x,y,z),k);norm.set([-norm[k+2],norm[k+1],norm[k]],k)
}
for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){
 const a=verts[idx[i+j]],c=verts[idx[i+(j+1)%3]]
 a.links.add(c);c.links.add(a)
}
for(let step=0;step<4;step++){
 for(const v of groups.values()){
  const next=v.w.slice()
  for(const n of v.links)for(let j=0;j<next.length;j++)next[j]+=(n.w[j]-v.w[j])*.45/v.links.size
  v.next=next
 }
 for(const v of groups.values())v.w=v.next
}
for(let i=0;i<count;i++){
 const w=verts[i].w,top=Array.from(w.keys()).sort((a,b)=>w[b]-w[a]).slice(0,4)
 const sum=top.reduce((s,j)=>s+w[j],0)
 ids.set(top,i*4);weights.set(top.map(j=>w[j]/sum),i*4)
}
const parts=[],bufferViews=[],accessors=[]
let size=0
function chunk(data){
 const bytes=Buffer.from(data.buffer,data.byteOffset,data.byteLength)
 bufferViews.push({buffer:0,byteOffset:size,byteLength:bytes.length})
 const pad=(4-bytes.length%4)%4
 parts.push(bytes,Buffer.alloc(pad));size+=bytes.length+pad
 return bufferViews.length-1
}
function add(data,type,n=count,componentType=5126){
 accessors.push({bufferView:chunk(data),componentType,count:n,type})
 return accessors.length-1
}
const attributes={POSITION:add(pos,'VEC3'),NORMAL:add(norm,'VEC3'),TEXCOORD_0:add(floats(2),'VEC2'),JOINTS_0:add(ids,'VEC4',count,5121),WEIGHTS_0:add(weights,'VEC4')}
for(const op of ['min','max'])accessors[0][op]=[0,1,2].map(k=>Math[op](...pos.filter((_,i)=>i%3===k)))
const indices=add(new Uint16Array(idx),'SCALAR',idx.length,5123)
const inverseBindMatrices=add(new Float32Array(inverse),'MAT4',bind.length)
const jpg=execFileSync('ffmpeg',['-loglevel','error','-i','pipe:0','-vf','scale=1536:-1:flags=lanczos','-q:v','2','-frames:v','1','-f','image2pipe','-vcodec','mjpeg','pipe:1'],{input:view(src.images[0].bufferView),maxBuffer:8e6})
const images=[{bufferView:chunk(jpg),mimeType:'image/jpeg'}]
const gltf={asset:{version:'2.0',generator:'Zafu wolf rig'},scene:0,scenes:[{nodes:[0,1]}],nodes,skins:[{joints,skeleton:1,inverseBindMatrices}],
 meshes:[{primitives:[{attributes,indices,material:0}]}],materials:[{pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:.9}}],
 images,textures:[{source:0}],buffers:[{byteLength:size}],bufferViews,accessors}
const json=Buffer.from(JSON.stringify(gltf)),meta=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)])
const words=(...a)=>Buffer.from(new Uint32Array(a).buffer)
const out=Buffer.concat([words(0x46546c67,2,28+meta.length+size,meta.length,0x4e4f534a),meta,words(size,0x004e4942),...parts])
fs.mkdirSync('assets/characters/wolf/runtime',{recursive:true})
fs.writeFileSync('assets/characters/wolf/runtime/wolf-rig-v02.glb',out)
if(!verts.some(v=>v.w[jaw]>.3))throw Error('Jaw weights missing')
console.log(out.length,'bytes',bind.length,'bones')
