import * as T from 'three'
import {breathe} from './pace.js'
import {trails,camp,basin,river,stream,blocks,places} from './forest-route.mjs'
import {height,shape,water} from './forest-ground.mjs'
import {ends,starts,hollow} from './threshold-route.mjs'
import {forestKit,dice,span} from './forest-kit.js'
// Land, trees and light of the forest. Story places are built in forest-camp.js and forest-shrine.js.
const {min,max,sin,cos,PI,abs,hypot,floor,atan2}=Math,ease=T.MathUtils.smoothstep
const taken=(x,z,m)=>hollow(starts[0],x,z,m)||hollow(ends[1],x,z,m)
export async function grove(scene,shade){
 const kit=await forestKit(scene),{add,maps}=kit,rand=dice(723)
 // ---- Ground: mud on the trail, moss and leaves beside it, worked stone in the basin.
 const earth=new T.MeshStandardMaterial({map:maps.moss,normalMap:maps.pathN,normalScale:new T.Vector2(.9,.9),roughness:.93,vertexColors:true})
 earth.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{mud:{value:maps.path},rock:{value:maps.stone}})
  s.vertexShader='attribute vec2 lay;varying vec2 vLay;varying vec3 vSpot;varying float vSteep;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLay=lay;vSpot=position;vSteep=1.-normal.y;')
  s.fragmentShader='uniform sampler2D mud,rock;varying vec2 vLay;varying vec3 vSpot;varying float vSteep;float wetness=0.;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec4 leaf=texture2D(map,vMapUv),soil=texture2D(mud,vMapUv*1.15),stony=texture2D(rock,vMapUv*.8);
   float grain=dot(leaf.rgb,vec3(.5))+.2*sin(vSpot.x*2.1+sin(vSpot.z*1.7));
   float k=smoothstep(.36,.64,vLay.x+(grain-.32)*.55),q=smoothstep(.4,.6,vLay.y+(grain-.32)*.4);
   vec3 ground=mix(leaf.rgb*vec3(.78,1.12,.66),soil.rgb*vec3(1.75,1.62,1.5),k);ground=mix(ground,stony.rgb*vec3(.86,.96,.94),q);
   // Steep banks show the rock below the moss.
   vec3 bare=texture2D(rock,vec2((vSpot.x+vSpot.z)*.3,vSpot.y*.34)).rgb;ground=mix(ground,bare*vec3(.72,.8,.76),smoothstep(.2,.38,vSteep+(grain-.32)*.25)*(1.-q)*(1.-k*.8));
   // Water stands in the lower parts of the trail.
   float low=1.-dot(soil.rgb,vec3(.6)),pool=smoothstep(.62,.86,low+.34*sin(vSpot.x*.9+vSpot.z*.43)*sin(vSpot.z*.61-vSpot.x*.37))*k*(1.-q);
   wetness=max(pool,q*.35);diffuseColor.rgb*=ground*mix(1.,.55,pool);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.24,wetness);')
 }
 const X0=-52,X1=56,step=1.25
 for(let z0=-5*span;z0<6*span;z0+=span){
  const nx=Math.round((X1-X0)/step),nz=Math.round(span/step),g=new T.PlaneGeometry(X1-X0,span,nx,nz).rotateX(-PI/2).translate((X0+X1)/2,0,z0+span/2),p=g.attributes.position,colors=[],lay=[],c=new T.Color()
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),q=shape(x,z),{d}=q;p.setY(i,height(x,z,q)-.012)
   const inCamp=hypot((x-camp.x)/camp.rx,(z-camp.z)/camp.rz)<1,ring=hypot(x-basin.x,z-basin.z)
   lay.push(ease(-d,-.7,1.25)*(inCamp?.95:1),ring<basin.r+1.4?1-ease(ring,basin.r+.4,basin.r+1.4):0)
   const k=.8+.24*sin(x*.37+z*.21)*sin(z*.29-x*.13)-.25*ease(d,1,7);c.setRGB(k,k,k*1.02);colors.push(c.r,c.g,c.b)
   g.attributes.uv.setXY(i,x/3.4,z/3.4)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('lay',new T.Float32BufferAttribute(lay,2));g.computeVertexNormals()
  const m=new T.Mesh(g,earth);m.receiveShadow=true;scene.add(m);kit.groups.push({o:m,z0,z1:z0+span,reach:52});await breathe()
 }
 // ---- Trees. Nothing grows on open ground, in the river or through the passages.
 const wet=(x,z,m=0)=>water(x,z)<river.w+1.4+m,stands=[]
 const canyon=z=>z<-39
 const crowded=(x,z,r)=>stands.some(([a,b,h])=>hypot(a-x,b-z)<h+r)
 const keep=[[places.altar[0],places.altar[1],4.6],[places.tower[0],places.tower[1],3.4],[places.golem[0],places.golem[1],2.4],[places.perch[0],places.perch[1],3.6],[-21.6,62,3.2],[-20.6,57,3.2],[18.4,60.5,3.2],[17.6,56,3.2],[14.4,63.4,1.6],[basin.x-3,basin.z-16,5]]
 const grow=(x,z,near)=>!(shape(x,z).d<near||wet(x,z)||taken(x,z,2.4)||keep.some(([a,b,h])=>hypot(a-x,b-z)<h))
 function giant(x,z,s,near=true){
  if(crowded(x,z,s*1.5))return
  const y=height(x,z),yaw=rand(0,6.3),tint=[0xffffff,0xdfe8d8,0xcfd8d6][floor(rand(0,3))];stands.push([x,z,s*1.5])
  add(near?'trunk':'trunk-far',x,y-.42*s,z,yaw,s,{color:tint})
  // The scan ends at nine metres. A second length continues it into the leaves.
  add('trunk-far',x+.1,y+7.2*s,z,yaw+2,new T.Vector3(s*.57,s*1.05,s*.57),{color:tint,shadow:false})
  for(let i=0;i<3;i++){const a=yaw+i*2.1,l=rand(.15,.5)*s;add(rand()<.3?'autumn-b':rand()<.5?'fir-d':'autumn-a',x+l*cos(a),y+rand(6.4,8.6)*s,z+l*sin(a),a,new T.Vector3(1.35,.72,1.35).multiplyScalar(s*rand(.9,1.2)),{roll:.1*cos(a),tilt:.1*sin(a),color:rand()<.25?0xffd9a0:0xb9cda8,reach:52})}
 }
 // The split cedar: two leaning stems from one foot, between both trails.
 {const y=height(0,75.4);for(const s of [-1,1]){add('trunk',s*.9,y-.5,75.4,s,new T.Vector3(1.45,1.35,1.45),{roll:-s*.2});add('trunk-far',s*3.6,y+10.6,75.4,s+1,new T.Vector3(1,1.2,1),{roll:-s*.24,shadow:false})}stands.push([0,75.4,3.6])}
 // A tree beside the first bend carries the claw marks.
 giant(places.claws[0]-.9,places.claws[1],1.05)
 for(const list of Object.values(trails)){
  if(list[0].id==='bridge')continue
  let side=1
  for(let i=6;i<list.length-3;i+=list[0].id==='canyon'?24:13){
   side*=-1;const a=list[i],b=list[min(list.length-1,i+1)],l=hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l,off=a.w+rand(2,3)
   const x=a.x+side*nx*off,z=a.z+side*nz*off;if(grow(x,z,1.5))giant(x,z,rand(.72,1.08),!canyon(z))
  }
 }
 for(let i=0;i<520;i++){const x=rand(-34,38),z=rand(-92,134),{d}=shape(x,z);if(d>3.4&&d<15&&grow(x,z,3.4)&&!canyon(z))giant(x,z,rand(.55,1.02),false)}
 await breathe()
 for(let i=0;i<1700;i++){
  const x=rand(-50,54),z=rand(-118,142),{d}=shape(x,z);if(d<(canyon(z)?9:7)||!grow(x,z,7)||crowded(x,z,.2))continue
  const n=rand();add(n<.24?'fir-a':n<.5?'fir-b':n<.74?'fir-c':n<.9?'fir-d':n<.95?'autumn-a':'autumn-b',x,height(x,z)-.3,z,rand(0,6.3),rand(1.05,1.9),{shadow:false,reach:52,color:[0xd9e6dc,0xb7c9c4,0x9db4b6][i%3]})
 }
 // ---- Low growth, stones and what fell from the trees.
 const clearOf=(x,z,r)=>!(abs(x)<4&&abs(z-19)<10)&&!blocks.some(([a,b,h])=>hypot(a-x,b-z)<h+r)
 for(let i=0;i<5200;i++){
  const x=rand(-32,34),z=rand(-90,130),q=shape(x,z),{d}=q;if(d<-.55||d>6.5||wet(x,z,.2)||taken(x,z,1)||!clearOf(x,z,.5)||hypot(x-basin.x,z-basin.z)<basin.r+1.6)continue
  if(d>3&&rand()<.5)continue
  const y=height(x,z,q),n=rand(),s=rand(.7,1.35)*(d<.2?.72:1)
  if(n<.56)add(n<.4?'fern-b':'fern-a',x,y-.03,z,rand(0,6.3),s*1.15,{shadow:false,reach:26,color:[0xffffff,0xd9e6b0,0xb8d0b4,0xffe0a0][i%4]})
  else if(n<.68)add('bush-b',x,y-.05,z,rand(0,6.3),s*1.05,{shadow:false,reach:30,color:n<.65?0xb8d0a0:0xffd49a})
  else if(n<.71&&d<2.6)add('branch-'+(n<.695?'a':'b'),x,y+.02,z,rand(0,6.3),s*1.5,{shadow:false,reach:26})
  else if(n<.8&&d>-.2){const k=['a','b','c','d'][floor(rand(0,4))],b=rand(.3,.95)*(d>1?1.25:.55);add('rock-'+k,x,y-.18*b,z,rand(0,6.3),b,{reach:30,color:[0xffffff,0xdbe6da,0xc7d2d0][i%3]})}
 }
 await breathe()
 // Blue flowers, the ones Lyra picks for her medicine, grow where people walk.
 for(const [cx,cz,n] of [[-9.2,102,6],[-4.6,95.6,4],[3.1,88.5,5],[-3.4,84.8,4],[-15.6,75.4,5],[-16.6,66,5],[14,75.4,4],[14.6,65,5],[12.6,52.4,5],[-10.6,48.8,5],[-7.6,34.6,5],[-2.8,28.6,4],[2.6,8.4,4],[-10.6,3,5],[-12.6,-4.2,5],[-8.6,-13.4,4],[9.3,-40,4],[17.4,-53,4],[8.2,-70,4]])
  for(let i=0;i<n;i++){const x=cx+rand(-1.3,1.3),z=cz+rand(-1.3,1.3),q=shape(x,z);if(q.d>-.4&&!wet(x,z,.3)&&clearOf(x,z,.3))add(i%2?'flower-a':'flower-b',x,height(x,z,q)-.02,z,rand(0,6.3),rand(1.15,1.7),{shadow:false,reach:26})}
 for(const [x,z,yaw,s] of [[-11.8,91.6,.5,1],[4.6,99.5,2.2,.95],[-18.4,71,1.2,.9],[9.6,87.4,.3,1],[-9.4,31.6,1.8,1],[7.4,35.4,.8,.9],[-13.4,-12,2.6,.9],[20,-49,1,.9]])add('stump',x,height(x,z)-.12,z,yaw,s*1.25)
 for(const [x,z,yaw,s] of [[-11.8,87.8,.7,1.5],[6.2,92.4,-.5,1.3],[-19,76.2,1.9,1.4],[-9.4,28.4,.3,1.3],[9.4,30.8,1.1,1.5],[18.4,-61,1.4,1.4]])add('log',x,height(x,z)+.1,z,yaw,s)
 // Root arch over the way in, and a fallen giant to walk under on the lower trail.
 arch(-7.1,100.2,.12);arch(11.6,69,-.1)
 function arch(x,z,yaw){
  // One fallen giant leans from the left bank into the trees on the right.
  add('trunk',x-5.6*cos(yaw),height(x-5.6,z)+.35,z+5.6*sin(yaw),yaw,new T.Vector3(.46,1.02,.46),{roll:-PI/2+.36});add('trunk-far',x+2.6*cos(yaw),height(x-5.6,z)+3.45,z-2.6*sin(yaw),yaw,new T.Vector3(.32,.7,.32),{roll:-PI/2+.36})
  for(let i=0;i<5;i++)add(i%2?'fern-a':'bush-b',x-2.6+i*.95,2.15+i*.38,z,i,.9,{shadow:false,reach:30})
 }
 await breathe()
 // Rocks and cliffs: along the canyon, at both banks of the river and around the bend.
 function wall(x,z,yaw,s,y=height(x,z)-.4){add('cliff-a',x,y,z,yaw,s,{color:[0xffffff,0xd8e4dc,0xc2d2cc][floor(rand(0,3))],reach:52})}
 for(const q of trails.canyon.filter((q,i)=>i%7===3&&q.z<-45&&q.z>-80))for(const side of [-1,1]){
  const n=trails.canyon[min(trails.canyon.length-1,q.i+1)],l=hypot(n.x-q.x,n.z-q.z)||1,nx=-(n.z-q.z)/l*side,nz=(n.x-q.x)/l*side
  for(const [off,s,y] of [[2.6,1.5,-.5],[5.4,2.3,1.7]]){const x=q.x+nx*(q.w+off),z=q.z+nz*(q.w+off);if(shape(x,z).d>1.5&&!taken(x,z,2.6))wall(x,z,atan2(-nx,-nz)+rand(-.25,.25),s*rand(.9,1.15),y)}
 }
 for(let x=-30;x<34;x+=5.2)for(const side of [-1,1]){
  const z=stream(x)+side*(river.w+.7);if(abs(x)<3.3&&side)continue
  wall(x,z,side>0?PI:0,new T.Vector3(1.35,1.25,1.1),river.y-1.2)
 }
 for(const [x,z,s] of [[-8.9,38.6,1.3],[-8.7,33.4,1.2],[.9,36.4,1.1],[1.9,32.6,1.1],[-7.6,-20,1.2],[2.6,-13.4,1.2]])add(s>1.15?'rock-b':'rock-a',x,height(x,z)-.5,z,rand(0,6),s*1.55)
 // Rock behind every fall of water.
 for(const [x,z,yaw,y,s] of [[26.6,11,-1.35,-5,3.1],[-28.4,29.6,1.2,-5,2.6],[-2,-51.6,.1,-1,3.1],[-6.6,-50.4,.3,-1,2.5],[3.4,-52,-.2,-1,2.6],[22,-63.6,-1.2,-1,2.6]])for(const up of [0,1])wall(x,z,yaw+up*.2,new T.Vector3(s*1.15,s,s*.7),y+up*s*2.9)
 // The ledge of the marksman.
 {const [x,z]=places.perch;add('rock-c',x,1.25,z,.5,new T.Vector3(1.9,2.55,1.9));add('rock-a',x+2.6,.9,z-2,1.4,new T.Vector3(2.4,2.1,2.2));add('rock-b',x-.4,-1,z+1.4,2.2,new T.Vector3(1.9,2,1.7));add('rock-b',x+3.4,0,z+1.6,.2,2)}
 // ---- Fallen leaves: thin cards, one draw for each part of the walk.
 {const card=new T.CircleGeometry(1,5).rotateX(-PI/2),mat=new T.MeshLambertMaterial({side:T.DoubleSide}),o=new T.Object3D(),c=new T.Color(),beds=new Map()
  for(let i=0;i<4600;i++){const x=rand(-20,20),z=rand(-80,122),q=shape(x,z);if(q.d>2.4||wet(x,z)||taken(x,z,.6)||hypot(x-basin.x,z-basin.z)<basin.r)continue
   const k=floor(z/span);if(!beds.has(k))beds.set(k,[]);beds.get(k).push([x,height(x,z,q)+.012,z])}
  for(const [k,l] of beds){const m=new T.InstancedMesh(card,mat,l.length);l.forEach(([x,y,z],i)=>{const s=rand(.035,.085);o.position.set(x,y,z);o.rotation.set(rand(-.3,.3),rand(0,6),rand(-.3,.3));o.scale.set(s,s,s*.55);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.setHex([0xb8621c,0xd59b38,0x8a4a1c,0xc98a2e,0x6d6a28][i%5]))});m.computeBoundingSphere();scene.add(m);kit.groups.push({o:m,z0:k*span,z1:(k+1)*span,reach:26})}}
 // ---- Boot tracks and paw prints pressed into the mud. They lead on to the basin.
 {const pts=[];const mark=(a,k,paw)=>pts.push([a.x+(paw?.9:-.35)+(k%2?.13:-.13),a.z,paw])
  for(const id of ['pass','bend','shrine'])trails[id].forEach((a,i)=>{if(i%2===0&&a.z<113)mark(a,i/2,false);if(i%3===0&&(id!=='pass'||a.z<104))mark(a,i/3,true)})
  const foot=new T.PlaneGeometry(1,1).rotateX(-PI/2),m=new T.InstancedMesh(foot,new T.MeshBasicMaterial({map:prints(),color:0x0d0a0a,transparent:true,depthWrite:false,opacity:.62}),pts.length),o=new T.Object3D()
  m.geometry.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(pts.map(p=>+p[2])),1))
  m.material.onBeforeCompile=s=>{s.vertexShader='attribute float kind;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv.x=vMapUv.x*.5+.5*kind;')}
  pts.forEach(([x,z,paw],i)=>{o.position.set(x,.018,z);o.rotation.y=.2*sin(i);o.scale.set(paw?.34:.24,1,paw?.36:.42);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;m.renderOrder=1;scene.add(m)}
 // ---- Low sun through the leaves. The shafts stand to the side of the walk.
 const shafts=[],canvas=document.createElement('canvas');canvas.width=128;canvas.height=256
 const ctx=canvas.getContext('2d')
 for(let i=0;i<128;i++){
  const fade=ctx.createLinearGradient(0,0,0,256),alpha=sin(i*PI/128)**3*(.07+.015*cos(i*.8)+.03*sin(i*.24))
  for(const [pos,k] of [[0,0],[.3,1],[.85,.55],[1,0]])fade.addColorStop(pos,'rgba(255,226,164,'+max(0,alpha*k)+')')
  ctx.fillStyle=fade;ctx.fillRect(i,0,1,256)
 }
 const shaft=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}),quad=new T.PlaneGeometry()
 for(const list of Object.values(trails))list.forEach((q,i)=>{
  if(i%19!==9||q.z>112||q.z<-78)return
  for(let k=0;k<2;k++){const o=new T.Mesh(quad,shaft);o.position.set(q.x-1.5+k*2.4,5.4+q.y,q.z-1.6*k);o.rotation.z=-.5;o.scale.set(k?1.6:4.4,15,1);o.renderOrder=3;scene.add(o);shafts.push(o)}
 })
 const points=[];for(let i=0;i<300;i++)points.push(rand(-12,12),rand(0,6),rand(-16,16))
 const motes=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.PointsMaterial({map:shade,color:0xffdf9a,size:.07,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 scene.add(motes)
 // Mist lies between the trees and never covers the trail itself.
 const haze=new T.SpriteMaterial({map:shade,color:0x9fc0cc,transparent:true,opacity:.13,depthWrite:false}),banks=[]
 for(let i=0;i<90;i++){const x=rand(-26,28),z=rand(-88,116),q=shape(x,z);if(q.d<3||taken(x,z,1))continue;const o=new T.Sprite(haze);o.position.set(x,height(x,z,q)+1.1,z);o.scale.set(rand(9,16),rand(2.4,4),1);o.renderOrder=2;scene.add(o);banks.push(o)}
 kit.grown=()=>kit.plant()
 kit.sway=(p,t)=>{
  kit.cull(p.z)
  for(const o of shafts){o.visible=abs(o.position.z-p.z)<34;if(o.visible)o.rotation.z=-.5+.014*sin(o.position.z+t*.46)}
  for(const o of banks){o.visible=abs(o.position.z-p.z)<36}
  motes.position.set(Math.round(p.x/6)*6+sin(t*.32),.4*sin(t),Math.round(p.z/8)*8)
 }
 return kit
}
// Two pictures side by side: a boot and a paw.
function prints(){
 const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';x.filter='blur(1.4px)'
 const dot=(a,b,r,s)=>{x.beginPath();x.ellipse(a,b,r,s,0,0,7);x.fill()}
 dot(32,20,11,16);dot(32,50,9,9);dot(96,42,13,11);for(const [a,b] of [[80,26],[90,16],[102,16],[112,26]])dot(a,b,5.4,8)
 return new T.CanvasTexture(c)
}
