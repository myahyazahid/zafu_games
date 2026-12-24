import {ashGuard} from './blade-guard.js'
import {wolfArt} from './blade-wolf.js'
import {style} from './blade-style.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {bytesOf} from './bytes.js'
import {makeFighter} from './blade-fighter.js'
import {radius,rollTime} from './blade-combat.mjs'
const {PI,sin,cos,max,min}=Math,V=T.Vector3
function mesh(parent,g,color,lit=false){
 const o=new T.Mesh(g,lit?new T.MeshLambertMaterial({color}):new T.MeshBasicMaterial({color,side:T.DoubleSide}))
 parent.add(o);return o
}
function texture(n,paint){
 const c=document.createElement('canvas');c.width=c.height=n;paint(c.getContext('2d'),n)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
}
// Only illuminate the blade metal. Keep the grip and the original PBR maps.
function enchant(material,axis,start,color){
 const aura={value:new T.Color(color)}
 material.onBeforeCompile=shader=>{
  shader.uniforms.aura=aura
  shader.vertexShader='varying float steel;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   `#include <begin_vertex>
    steel=smoothstep(${start},${start+.08},position.${axis});`)
  shader.fragmentShader='uniform vec3 aura; varying float steel;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
   `#include <emissivemap_fragment>
    float edge=pow(1.0-abs(dot(normal,normalize(vViewPosition))),2.0);
    totalEmissiveRadiance+=aura*steel*(.16+edge+.9*diffuseColor.r);`)
 }
 material.customProgramCacheKey=()=>axis
 return aura.value
}
export function bladePlayer(scene,gltf,crystal,shadow){
 const rig=gltf.scene,mixer=new T.AnimationMixer(rig),foot=shadow()
 scene.add(rig)
 const actions=Object.fromEntries(gltf.animations.map(a=>[a.name,mixer.clipAction(a)]))
 let active=actions.Idle.play()
 // Discard Sketchfab presentation transforms. Bake the seven crystal parts into one draw.
 const pieces=[]
 let crystalMaterial
 crystal.scene.getObjectByName('RootNode').traverse(node=>{
  if(!node.isMesh)return
  crystalMaterial=node.material
  pieces.push(node.geometry.clone().applyMatrix4(node.parent.matrix))
 })
 const blade=new T.Mesh(mergeGeometries(pieces),crystalMaterial)
 blade.name='Crystal Elemental Sword'
 blade.geometry.translate(-15.52,-255,0).rotateZ(PI).scale(.0031,.0031,.0031)
 blade.material.metalness=.42
 blade.material.emissiveMap=blade.material.map
 scene.add(blade)
 const ice=enchant(blade.material,"y",.33,0x3afaff)
 const motion=style(rig,blade,scene)
 const wave=mesh(scene,new T.TorusGeometry(1,.035,5,64),0x94fff1)
 wave.rotation.x=PI/2
 function animate(p,dt,time){
  const a=p.attack,i=a?.i,t=a?a.t/a.length:0
  const next=p.evade?actions.DodgeRoll:p.y&&!a?actions.JumpLand:p.run>5?actions.Sprint:p.run?actions.Run:actions.Idle
  if(active!==next){active.fadeOut(.08);active=next.reset().fadeIn(.08).play()}
  if(p.evade||p.y&&!a){active.paused=true;active.time=active.getClip().duration*(p.evade?1-p.evade/(p.wolfStep?.19:rollTime):.46)}
  else active.paused=false
  motion.restore()
  mixer.update(dt)
  motion.pose(p,dt,time)
  blade.material.emissive.setHex(p.power?0xff9d2c:p.unbound?0xfdaa38:0x39cabb)
  blade.material.emissiveIntensity=p.power?1.5:a?1.3:.72
  ice.setHex(p.power?0xff9c1a:p.unbound?0xffbe48:0x40ffee).multiplyScalar(a?1.36:.38)
  wave.visible=!!a&&i===4&&t>.39
  if(wave.visible){wave.position.set(p.x,.075+(p.floor||0),p.z);wave.scale.setScalar(4*(t-.36))}
  foot.rotation.x=-Math.PI/2+Math.atan(p.slope||0)
  foot.position.set(p.x,.024+(p.floor||0),p.z);foot.scale.setScalar(2-p.y*.43)
 }

 return animate
}

export async function court(scene,hero,enemy){
 let seed=17
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const [gltf,guardian,hook,crystal]=await Promise.all([hero,enemy,hookData,crystalData].map(data=>new GLTFLoader().parseAsync(bytesOf(data).buffer,'')))
 scene.fog=new T.FogExp2(0x513348,.044)
 const sky=mesh(scene,new T.SphereGeometry(80,36,24),0xffffff)
 sky.material.fog=false
 sky.material.map=texture(512,(c,n)=>{
  const gradient=c.createLinearGradient(0,115,0,268)
  for(const [t,v] of [[0,'#06081a'],[.5,'#1b1d3f'],[.75,'#733846'],[.92,'#ff8251'],[1,'#311127']])gradient.addColorStop(t,v)
  c.fillStyle=gradient;c.fillRect(0,0,n,n)
  for(let i=0;i<750;i++){c.fillStyle='#d9eeff99';c.fillRect(rand()*n,rand()*202,.6,.6)}
 })
 const corona=texture(256,c=>{
  const g=c.createRadialGradient(128,128,0,128,128,128)
  for(const [t,v] of [[0,'#120919'],[.267,'#240916'],[.28,'#fffac7'],[.3,'#ff9a42'],[.36,'#f64c1dad'],[1,'#fc361000']])g.addColorStop(t,v)
  c.fillStyle=g;c.fillRect(0,0,256,256)
 })
 const sun=new T.Sprite(new T.SpriteMaterial({map:corona,fog:false,depthWrite:false}))
 sun.scale.setScalar(33);sun.position.set(-10,9,-46);scene.add(sun)
 const stones=[],gold=[],lights=[]
 function block(list,a,r,w,h,d,y){
  list.push(new T.BoxGeometry(w,h,d).translate(0,y+h/2,r).rotateY(a))
 }
 for(let i=0;i<96;i++){
  const a=i*PI/48,r=22+rand()*12,h=4+rand()**3*11
  stones.push(new T.CylinderGeometry(rand()*2,3+rand()*5,h,7).translate(0,h/2-1,r).rotateY(a))
  block(stones,a,11.65,.73,.28,.8,-.12)
  for(let j=0;j<4;j++){
   const h=.35+rand()*4
   block(stones,a+j*.016,19+rand()*5,.68,h,1.3,-.12)
   if(j%2)block(lights,a+j*.016,18.97,.064,.33,1,h*.6)
  }
  if(i%6)continue
  const top=3+rand()*6
  for(const [w,h,y] of [[1.55,.5,0],[1.22,.48,.5],[.91,top,.98],[1.27,.33,top+1],[1.55,.28,top+1.33]])block(stones,a,18,w,h,w,y)
  for(const y of [1.1,top+.8])block(gold,a,18,1.04,.13,1.04,y)
  block(lights,a,17.51,.09,2,.12,1.6)
  for(const s of [-1,1])stones.push(new T.BoxGeometry(.46,3,.5).rotateZ(s*.68).translate(-s*.91,top+1.95,14).rotateY(a))
 }
 mesh(scene,mergeGeometries(stones),0x252335,true)
 mesh(scene,mergeGeometries(gold),0xbc8352,true)
 mesh(scene,mergeGeometries(lights),0xff812c)
 const ground=mesh(scene,new T.CircleGeometry(12,96),0xffffff,true)
 ground.rotation.x=-PI/2
 ground.material.map=texture(1536,(c,n)=>{
  c.fillStyle='#191821';c.fillRect(0,0,n,n)
  c.translate(n/2,n/2)
  for(let r=0;r<12;r++){
   const count=max(1,r*6),step=2*PI/count
   for(let j=0;j<count;j++){
    const a=j*step+r*.38
    c.beginPath();c.arc(0,0,r*64+63,a,a+step);c.arc(0,0,r*64,a+step,a,true);c.closePath()
    c.fillStyle='hsl(239 13% '+(21+rand()*11)+'%)';c.fill();c.strokeStyle='#131425';c.lineWidth=2;c.stroke()
   }
  }
  for(let i=0;i<85000;i++){c.fillStyle=rand()<.5?'#07061028':'#d7a68920';c.fillRect(rand()*n-768,rand()*n-768,rand()*7,1+rand()*2)}
  c.strokeStyle='#b58154'
  for(const r of [120,131,428,454,659,682]){c.beginPath();c.arc(0,0,r,0,PI*2);c.stroke()}
  for(let i=0;i<64;i++){
   c.rotate(PI/32);c.beginPath();c.moveTo(0,428);c.lineTo(16,440);c.lineTo(0,454);c.lineTo(-16,440);c.closePath();c.stroke()
  }
 })
 const dust=new T.BufferGeometry(),coords=[]
 for(let i=0;i<490;i++)coords.push(rand()*30-15,rand()*10,rand()*30-15)
 dust.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 const fissures=[]
 for(let i=0;i<21;i++){
  let a=rand()*PI*2,r=4+rand()*4
  for(let j=0;j<9;j++){
   const q=a+(rand()-.5)*.15
   const x=sin(a)*r,z=cos(a)*r
   r+=.41
   const dx=sin(q)*r-x,dz=cos(q)*r-z
   fissures.push(new T.BoxGeometry(.024+rand()*.046,.012,Math.hypot(dx,dz)+.04).rotateY(Math.atan2(dx,dz)).translate(x+dx*.5,.012,z+dz*.5))
   a=q
  }
 }
 const cracks=mesh(scene,mergeGeometries(fissures),0xff4515)
 const motes=new T.Points(dust,new T.PointsMaterial({size:.036,color:0xffb356}))
 scene.add(motes)
 const key=new T.DirectionalLight(0xffce99,1.36);key.position.set(4,7,2)
 const rim=new T.DirectionalLight(0x91aaff,2.1);rim.position.set(-4,3,-6)
 const glow=new T.PointLight(0xff540a,0,8)
 scene.add(new T.HemisphereLight(0xb7ceff,0x715866,1.07),key,rim,glow)
 const fill=new T.PointLight(0x69ffef,3.5,3.5);scene.add(fill)
 const shade=texture(96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'#080617f0');g.addColorStop(1,'#06051500');c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 function shadow(){
  const m=mesh(scene,new T.PlaneGeometry(1,1),0xffffff)
  Object.assign(m.material,{transparent:true,map:shade,depthWrite:false})
  m.rotation.x=-PI/2;return m
 }
 const hot=hook.scene.getObjectByName('Blade').children[0]
 hot.geometry.translate(0,0,-5500).rotateY(PI).rotateZ(PI/2).scale(.000109,.000109,.000109)
 hot.material.emissiveIntensity=18
 hot.material.metalness=.57
 const animate=bladePlayer(scene,gltf,crystal,shadow)
 const drawHunt=await wolfArt(scene,mesh,shadow)
 const drawGuards=await ashGuard(scene,shadow)
 const actors=[]
 for(let i=0;i<1;i++){
  const group=new T.Group(),base=shadow(),pivot=new T.Group()
  scene.add(group);group.add(pivot)
  const {body,pose}=makeFighter(guardian.scene,group,pivot)
  const weapon=hot.clone()
  weapon.name='Magma-Forged Hook Sword'
  weapon.material=hot.material.clone()
  pivot.add(weapon)
  const fire=enchant(weapon.material,"z",.75,0xff5609)
  const tell=mesh(group,new T.RingGeometry(4.56,4.74,56,1,-1.85,3.7),0xff6025)
  tell.position.y=.045;tell.rotation.set(PI/2,0,PI/2)
  const line=mesh(group,new T.PlaneGeometry(.32,4.8),0xffac40)
  line.position.set(0,.05,2.4);line.rotation.x=-PI/2
  const arc=mesh(group,new T.RingGeometry(3.2,4.85,56,1,-1.85,3.7),0xff6412)
  arc.position.y=.62;arc.rotation.set(PI/2,0,PI/2)
  Object.assign(arc.material,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  actors.push({group,body,base,pivot,tell,line,arc,pose,fire})
 }
 const spark=new T.InstancedMesh(new T.OctahedronGeometry(.05),new T.MeshBasicMaterial({color:0xffce80}),42)
 spark.frustumCulled=false;scene.add(spark)
 const dummy=new T.Object3D(),impact=new V(),crescent=mesh(scene,new T.TorusGeometry(1,.078,6,32,2.46),0x77ffed)
 let burst=0,bolt=0
 function effect(name,obj,i){
  if(['hit','perfect','hurt','parry','break','bind'].includes(name)){
   burst=.31;impact.set(obj.x,1,obj.z)
   if(name==='bind')spark.material.color.setHex(0x69ffbc)
   else spark.material.color.setHex(name==='hurt'?0xff4322:0xffcc68)
  }
  if(name==='reset'){burst=bolt=0;mixer.stopAllAction();active=actions.Idle.reset().play();mixer.update(0)}
  if(name==='cut'&&i===6){
   bolt=.32;crescent.position.set(obj.x,.92,obj.z);crescent.rotation.set(PI/2,0,-obj.yaw+.34)
   crescent.userData.angle=obj.yaw
  }
 }
 function draw(state,dt,lean,reduced,camera){
  const {p,foes,time,pack}=state,doom=!pack&&foes[0].hp<=foes[0].max*.5
  fill.position.set(p.x+.5,p.y+1.6,p.z+.7)
  cracks.visible=doom;motes.visible=!lean
  if(!reduced){motes.rotation.y=time*.041;motes.position.y=sin(time*.71)}
  sky.material.color.setHex(doom?0xff6959:0xffffff)
  scene.fog.color.setHex(doom?0x621d29:0x513348)
  drawHunt(state,dt,camera,lean)
  drawGuards(state,dt,camera)
  glow.intensity=0
  actors.forEach(({group,base,body,pivot,tell,line,arc,pose,fire},id)=>{
   const f=foes[id],k=pack?.56:1
   group.visible=base.visible=!!f&&!pack&&f.dead<.45
   if(!group.visible)return
   const dx=camera.position.x-p.x,dz=camera.position.z-p.z
   const along=((f.x-p.x)*dx+(f.z-p.z)*dz)/(dx*dx+dz*dz)
   const occluding=along>.07&&along<1.2&&Math.hypot(f.x-p.x-along*dx,f.z-p.z-along*dz)<f.r+.43
   body.material.transparent=true
   body.material.opacity=occluding?.18:1
   body.material.depthWrite=!occluding
   const charge=f.wind?1-f.wind/f.duration:0
   group.position.set(f.x,0,f.z);group.rotation.y=f.yaw;group.scale.setScalar(k)
   base.position.set(f.x,.019,f.z);base.scale.setScalar(5*k)
   pose(f,dt,time,charge)
   body.material.emissive.setHex(f.flash?0xffb285:f.wind?0xb63211:doom?0xb93727:0x635991)
   pivot.visible=!occluding
   pivot.children[0].material.emissiveIntensity=22+charge*26+(doom?16:0)
   fire.setHex(0xff5407).multiplyScalar(.19+1.85*charge+f.swing*6+(doom?.45:0))
   tell.visible=!!f.wind&&!f.kind;line.visible=!!f.wind&&!!f.kind
   arc.visible=!state.phase&&!!f.swing&&!f.kind
   arc.material.opacity=f.swing*1.65
   if(f.wind||f.swing){
    glow.position.set(f.x,1.4,f.z)
    if(!lean)glow.intensity=5+charge*21+f.swing*65
   }
  })
  burst=max(0,burst-dt);spark.visible=burst>0&&!lean
  if(spark.visible){
   for(let i=0;i<spark.count;i++){
    const a=i*2.4,r=(.31-burst)*(4+i%7)
    dummy.position.set(impact.x+sin(a)*r,impact.y+r*(i%5)*.38-r*r*.38,impact.z+cos(a)*r)
    dummy.rotation.set(a,a*.5,0);dummy.scale.set(burst*2,burst*11,burst*2);dummy.updateMatrix();spark.setMatrixAt(i,dummy.matrix)
   }
   spark.instanceMatrix.needsUpdate=true
  }
  bolt=max(0,bolt-dt);crescent.visible=bolt>0
  if(bolt){crescent.position.x+=sin(crescent.userData.angle)*dt*31;crescent.position.z+=cos(crescent.userData.angle)*dt*31}
 }
 return {draw,effect,animate}
}
