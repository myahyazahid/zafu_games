import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {bytesOf} from './bytes.js'

const V=T.Vector3,pi=Math.PI,smooth=T.MathUtils.smoothstep
export async function readGuardian(pack){
 const gltf=await new GLTFLoader().parseAsync(bytesOf(pack.model).buffer,'')
 let body
 gltf.scene.traverse(o=>{if(o.isMesh)body=o})
 const geo=body.geometry
 geo.rotateY(-pi/2).scale(18,18,18)
 const p=geo.attributes.position,rest=p.array.slice(),weights=[]
 // Feather the shoulder seam. Vertices shared by UV islands use identical weights.
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i)
  const w=smooth(Math.abs(x),4,6.45)*(1-smooth(y,.1,3.85))
  if(w)weights.push([i*3,x<0?-1:1,w,smooth(-y,4,6)])
 }
 body.frustumCulled=false
 body.material.metalness=.32
 body.material.roughness=.82
 body.material.emissiveMap=body.material.map
 body.material.emissive.setHex(0x584568)
 const state={value:new T.Vector2()}
 const coords=geo.attributes.position.clone()
 geo.setAttribute('rest',coords)
 body.material.onBeforeCompile=shader=>{
  shader.uniforms.broken=state
  shader.vertexShader='attribute vec3 rest; varying vec3 local;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocal=rest;')
  shader.fragmentShader='varying vec3 local; uniform vec2 broken;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   float wrist=step(5.4,abs(local.x))*step(local.y,-2.0);
   float brokenSide=local.x<0.?broken.x:broken.y;
   float violet=smoothstep(.04,.21,diffuseColor.b-diffuseColor.g);
   totalEmissiveRadiance+=vec3(.53,.05,1.2)*violet*(1.-wrist*brokenSide);
   if(wrist*brokenSide*violet>.005){
    diffuseColor.rgb*=.075;
    totalEmissiveRadiance=vec3(0.);
   }`)
 }
 pack.actor=body
 pack.pose=(arms)=>{
  state.value.set(+!arms[-1].hp,+!arms[1].hp)
  for(const [i,s,w,f] of weights){
   const a=arms[s]
   p.array[i+1]=rest[i+1]+w*(a.y+f*a.fold)
   p.array[i+2]=rest[i+2]+w*(a.dz+f*a.fold*.35)
  }
  p.needsUpdate=true
 }
 delete pack.model
}

export function makeGuardian(scene,world,fx,audio,filmVoice,reach,message,wristPosition){
 const root=new T.Group()
 scene.add(root);root.visible=false
 const gold=0xffc36b,amethyst=0xc575ff,navy=0x242141
 const flat=color=>new T.MeshBasicMaterial({color})
 const solid=color=>new T.MeshStandardMaterial({color,metalness:.23,roughness:.52})
 const stone=new T.MeshStandardMaterial({map:world.ashlar,color:0x716c99})
 function mesh(g,m,x=0,y=0,z=0,parent=root){
  const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o
 }
 function hoop(r,w,c,x,y,z,floor=false){
  const o=mesh(new T.TorusGeometry(r,w,6,80),flat(c),x,y,z)
  if(floor)o.rotation.x=pi/2
  return o
 }
 const blocks=new Map()
 function part(g,c,x,y,z,ry=0,rz=0){
  const m=typeof c==='number'?solid(c):c
  if(!blocks.has(c))blocks.set(c,{m,list:[]})
  g.rotateZ(rz).rotateY(ry).translate(x,y,z)
  blocks.get(c).list.push(g)
 }
 const box=(c,x,y,z,w,h,d,a=0,b=0)=>part(new T.BoxGeometry(w,h,d),c,x,y,z,a,b)
 const column=(c,x,y,z,r,h,b=r)=>part(new T.CylinderGeometry(r,b,h,12),c,x,y,z)
 const amber=flat(gold)
 for(let i=-7;i<=7;i++)for(let j=0;j<16;j++){
  box(stone,i*2,8.84,-24-j*2,1.986,.32,1.986)
 }
 for(const side of [-1,1]){
  for(let j=0;j<6;j++){
   const x=side*13,z=-27-5*j,h=9+j*1.5
   column(navy,x,9+h/2,z,.76,h,1.05)
   for(const y of [9.5,10.6,9+h-.6,9+h]){
    column(0xb48144,x,y,z,1.24,.24)
    column(amber,x,y+.15,z,1.22,.045)
   }
   column(navy,x,10.5+h,z,.01,3,1.1)
   for(const s of [-1,1])box(0x93693f,x+s*.5,9+h*.5,z+.72,.12,h,.18)
   box(amber,x,9+h*.5,z+.91,.05,h-.7,.05)
  }
  for(const x of [2.85,3,9.2])box(0xd59752,x*side,9.009,-38,.046,.014,29)
 }
 for(const r of [4,4.15,8.1,8.35,11.8])hoop(r,.026,0xe8b368,0,9.025,-40,true)
 for(let i=0;i<48;i++){
  const a=i*pi/24
  box(0xe4ad59,8.7*Math.sin(a),9.018,-40+8.7*Math.cos(a),.08,.025,i%3?.35:.65,a)
 }
 // The eclipse is repeated in the capitals and half-buried sanctuary tiers.
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){
   const x=s*(1.8+i*2.15),z=-54+Math.sin(i)*1.2,h=3+i*.8+2*Math.cos(i*2)
   box(navy,x,8+h/2,z,2,h,2)
   for(const y of [7+h,8+h])box(0xab7345,x,y,z,2.2,.17,2.2)
   column(0x473456,x,9+h,z,.02,2,.95)
   box(amber,x,7+h/2,z+1.03,.07,h,.05)
  }
  for(let i=0;i<5;i++){
   const x=13*s,z=-27-5*i
   for(let j=0;j<9;j++){
    const a=j*pi/8
    box(0x724761,x,15+Math.sin(a)*3,z-2.5+Math.cos(a)*2.5,1.32,.58,.62,pi/2,pi/2-a)
    box(amber,x-s*.34,15+Math.sin(a)*3,z-2.5+Math.cos(a)*2.5,1.3,.05,.055,pi/2,pi/2-a)
   }
   for(const y of [10,14.5,15]){
    column(0x75415d,x,y,z,1.13,.29,1.29)
    column(0xce9458,x,y+.19,z,1.25,.1)
   }
   box(0xecab65,x-s*.89,12.6,z,1.17,1.17,.44,pi/2,pi/4)
  }
 }
 for(let i=0;i<64;i++){
  const a=i*pi/32,r=4.48+(i%8===0?.36:0)
  box(amber,Math.sin(a)*r,21.4+Math.cos(a)*r,-48,.047,i%8?.27:1.24,.06,0,-a)
 }
 for(const {m,list} of blocks.values())mesh(mergeGeometries(list),m)
 const sky=mesh(new T.SphereGeometry(23,48,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:true,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;
  void main(){
   vec3 p=normalize(v);
   float haze=.5+.5*sin(17.*p.y+sin(p.x*12.)+sin(p.z*25.));
   vec3 c=mix(vec3(.27,.074,.29),vec3(.009,.005,.046),smoothstep(-.12,.53,p.y+.055*haze));
   vec2 q=floor(vec2(atan(p.z,p.x),p.y)*306.);
   float halo=length((p.xy-vec2(0.,.382))*vec2(1.1,1.));
   c+=vec3(.65,.23,.097)*exp(-4.*halo)*step(p.z,0.);
   c+=vec3(.19,.043,.29)*pow(haze,6.)*(1.-smoothstep(.12,.55,p.y));
   c+=step(.997,fract(sin(dot(q,vec2(89.17,26.31)))*43758.5))*.62;
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }),0,10,-40)
 sky.scale.set(1.25,1.4,.86);sky.renderOrder=-100
 const glow=new T.PointLight(0xffce98,95,15)
 root.add(glow);glow.position.set(-2,22,-40)
 const rim=new T.PointLight(0xad60ff,135,19)
 root.add(rim);rim.position.set(4,15,-41)
 const ring=new V(0,21.4,-46),crown=hoop(4.1,.065,gold,...ring.toArray())
 const disc=mesh(new T.CircleGeometry(4,80),flat(0x130d24),0,21.4,-47.9)
 const outer=hoop(4.31,.032,0xffd889,0,21.4,-47.95)
 const beam=mesh(new T.CylinderGeometry(.038,.018,1,6),amber)
 const from=new V(4.09,10.17,-42.29),up=new V(0,1,0)
 const core=mesh(new T.SphereGeometry(.9,24,12),flat(0x150c21),0,17,-44.6)
 const pulse=hoop(1,.055,gold,0,9.06,0,true)
 const eclipseEdge=new V(3.96,20.45,-45.5)
 const arms={}
 for(const s of [-1,1]){
  const x=7.25*s,z=-39
  const gem=mesh(new T.OctahedronGeometry(.49),solid(amethyst))
  gem.scale.y=1.62;gem.material.emissive.setHex(0x8423d3)
  const edge=hoop(.81,.055,gold,0,0,0)
  const tell=hoop(2.85,.09,0xff5142,x,9.07,z,true)
  const shade=mesh(new T.CircleGeometry(2.83,48),new T.MeshBasicMaterial({color:0x210f25,transparent:true,opacity:.54,depthWrite:false}),x,9.04,z)
  shade.rotation.x=-pi/2
  const roots=new T.Group();root.add(roots);roots.position.set(x,9,z)
  for(let i=0;i<5;i++){
   const pts=[]
   for(let j=0;j<=24;j++){
    const a=i*1.257+j*.145,r=2.28-j*.035
    pts.push(new V(r*Math.cos(a),j*(.149-.065*smooth(Math.sin(a),-.25,.65)),r*Math.sin(a)))
   }
   mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.078,6),solid(0x63e6ae),0,0,0,roots)
  }
  arms[s]={x,z,gem,edge,tell,shade,roots,hp:200}
 }
 const wave=new T.Group();root.add(wave)
 for(const side of [-1,1]){
  const m=new T.MeshBasicMaterial({color:0xcf49ff,transparent:true,opacity:.62,depthWrite:false})
  mesh(new T.BoxGeometry(21,1.34,.48),m,side*12.7,9.68,0,wave)
  for(const y of [9.14,10.36])mesh(new T.BoxGeometry(21,.074,.56),flat(0xffc4fc),side*12.7,y,0,wave)
  for(let i=0;i<3;i++){
   const bar=mesh(new T.BoxGeometry(1.14,.14,.13),amber,.45*side,9.16,1+i*1.18,wave)
   bar.rotation.y=-side*.61
  }
  mesh(new T.BoxGeometry(.1,.09,5),amber,side*2.1,9.1,0,wave)
 }
 let phase='',clock=0,side=-1,bound=0,bodyHP=1000,beat=0,previous='',epoch=0
 const left=arms[-1],right=arms[1]
 function reset(run){
  beam.visible=crown.visible=disc.visible=outer.visible=true
  wave.visible=pulse.visible=false
  epoch++;root.visible=run.id==='guardian'
  side=(run.step>=3? -1:1)*(run.wrist||-1)
  left.hp=right.hp=200
  if(run.flags.includes('crystal1'))arms[run.wrist||-1].hp=0
  if(run.flags.includes('crystal2'))left.hp=right.hp=0
  bodyHP=left.hp&&right.hp?1000:left.hp||right.hp?700:0
  bound=beat=clock=0;previous=phase=''
 }
 function pose(t,drop=0){
  const pack=window.zafuPacks.guardian
  if(!pack?.actor)return
  if(pack.actor.parent!==root)root.add(pack.actor)
  pack.actor.position.set(0,17.1-drop+.09*Math.sin(t*1.4),-47)
  for(const s of [-1,1]){
   const a=arms[s],active=side===s,stuck=active&&phase==='stuck'
   const lift=active&&phase==='wind'?smooth(clock,0,1.4)*(1-smooth(clock,1.55,2)):0
   const hit=stuck?1:active&&phase==='wind'?smooth(clock,1.55,2):active&&phase==='recover'?1-smooth(clock,0,1.2):0
   a.y=lift*4.2-hit*2.25+.12*Math.sin(t+s)
   a.dz=hit*6+lift*2
   a.fold=hit*2.06
   a.tell.visible=a.shade.visible=active&&(phase==='wind'||stuck)
   a.tell.material.color.setHex(stuck?bound?0x6effcf:gold:0xff4539)
   a.roots.visible=stuck&&bound>0
   a.gem.visible=a.edge.visible=stuck&&a.hp>0
   a.gem.position.set(a.x,11.5,-39.68)
   a.edge.position.copy(a.gem.position)
   a.edge.material.color.setHex(bound?0x72ffbd:0xf6ae50)
  }
  pack.pose(arms)
  core.position.y=17-drop
  crown.material.color.setHex(phase==='ring'?0xffed9e:0xc796e4)
  wristPosition(from)
  beam.position.lerpVectors(from,eclipseEdge,.5);beam.scale.y=from.distanceTo(eclipseEdge)
  beam.quaternion.setFromUnitVectors(up,eclipseEdge.clone().sub(from).normalize())
 }
 function change(next){phase=next;clock=0}
 function tick(dt,t,run,code,pos,forest,task,held){
  root.visible=run.id==='guardian'
  if(!root.visible)return
  if(phase==='release'){
   clock+=dt
   pose(t,6+clock*1.1)
   if(clock>=2.38)reach('ring')
   return
  }
  if(previous!==code){
   previous=code
   if(code==='first'||code==='second')change('wait')
   if(code==='crystal1'||code==='crystal2'){
    if(!bound){change('wait')}
   }
   if(code==='wave'){side=-run.wrist||1;change('wave')}
   if(code==='ring'||code==='answer'||code?.startsWith('CS'))change(code)
  }
  clock+=dt
  wave.visible=phase==='wave'
  pulse.visible=false
  const roll=task?.n==='DodgeRoll'
  function hurt(d){
   forest.hp=Math.max(0,forest.hp-d)
   fx.scatter(pos,0xff526a,22,2);audio.play('land',.7)
  }
  if(phase==='wait'&&clock>1.45){
   side=left.hp&&right.hp?(pos.x>0?1:-1):left.hp?-1:1
   change('wind')
  }else if(phase==='wind'&&clock>=2){
   change('stuck')
   const a=arms[side],p=new V(a.x,9.1,a.z)
   fx.shock(p,0xff9460,3);fx.scatter(p,0xd6b6a3,50,4);audio.play('land',1)
   if(!roll&&pos.distanceTo(p)<3)hurt(30)
  }else if(phase==='stuck'){
   if(bound>0){
    bound=Math.max(0,bound-dt)
    if(!bound)change('recover')
   }else if(clock>(bodyHP===(left.hp&&right.hp?700:350)?5.6:3.6))change('recover')
  }else if(phase==='recover'&&clock>1.3)change('wait')
  else if(phase==='wave'){
   const z=-45+Math.max(0,clock-3.6)*4
   wave.position.set(side*5.6,0,z)
   if(z>=pos.z-.75){
    if(forest.shape&&roll&&Math.abs(pos.x-wave.position.x)<2.15){
     reach('wave');wave.visible=false;change('wait');message('E · Return to human form',2)
    }else{
     hurt(20);change('wave');message('Dash as a wolf between the gold rails',2)
    }
   }
  }else if(phase==='answer'){
   const old=beat
   beat=held&&!task?beat+dt:0
   for(const start of [.4,1.25])if(old<start&&beat>=start)audio.whistle()
   pulse.visible=beat>.4
   pulse.position.set(pos.x,9.06,pos.z)
   pulse.scale.setScalar(.42+2*((beat-.4+.85)%.85))
   if(beat>=1.65){reach('answer');change('ring')}
  }
  pose(t,phase==='ring'||phase==='answer'?6:0)
 }
 function bind(run,p,forest,code){
  const a=arms[side]
  if(phase!=='stuck'||bound||forest.shape||forest.cooldown||Math.hypot(p.x-a.x,p.z-a.z)>5)return false
  bound=4;forest.cooldown=12;forest.hp=Math.min(100,forest.hp+25)
  if(code==='first'||code==='second'){
   if(code==='first'){run.wrist=side;filmVoice(1);message('Zafu · I can hold it. Get clear!',2.8)}
   reach(code)
  }
  audio.chime();fx.shock(p,0x5ef7ad,2,true)
  return true
 }
 function aim(cam){
  const dir=cam.getWorldDirection(new V()),ray=new T.Ray(cam.position,dir)
  const test=(p,r)=>ray.distanceToPoint(p)<r
  if(phase==='release')return null
  if(phase==='ring')return test(ring,3.65)?ring:null
  if(bound&&test(arms[side].gem.position,1.15))return arms[side].gem.position
  if(['wave','answer','CS10','CS11'].includes(phase))return null
  return test(core.position,4)?core.position:null
 }
 function shot(cam,solar,code){
  const point=aim(cam),id=epoch,s=side
  return {point,impact(segment){
   if(phase==='release'||!point||id!==epoch||!root.visible||segment.closestPointToPoint(point,true,new V()).distanceTo(point)>.76)return false
   fx.scatter(point,0xffd781,34,3)
   if(point===ring&&phase==='ring'&&solar){
    change('release');audio.chime()
    beam.visible=crown.visible=disc.visible=outer.visible=false
    fx.scatter(ring,gold,112,7);filmVoice(3);message('Lyra · Zafu, the floor!',2.25)
   }else if(point===core.position){
    bodyHP=Math.max(left.hp&&right.hp?700:350,bodyHP-(solar?120:25))
   }else if(solar&&bound&&s===side&&point===arms[s].gem.position){
    const a=arms[s];a.hp=Math.max(0,a.hp-120)
    if(!a.hp){
     fx.scatter(point,amethyst,70,4);audio.chime()
     bound=0;change('recover')
     bodyHP=left.hp||right.hp?Math.min(700,bodyHP):0
     reach(code)
    }
   }
   return true
  }}
 }
 function guide(forest,pos){
  const a=arms[side],label=side<0?'Left':'Right'
  let cue='Choose a wrist · Move left or right'
  if(phase==='wind')cue=label+' strike · Shift to evade'
  if(phase==='stuck')cue=forest.shape?'E · Return to human form':bound?'Aim at crystal · Hold J & release · '+bound.toFixed(1)+' s':forest.cooldown?'Roots ready in '+Math.ceil(forest.cooldown)+' s':Math.hypot(pos.x-a.x,pos.z-a.z)>5?'Approach the '+label.toLowerCase()+' wrist':'Q · Bind the '+label.toLowerCase()+' wrist'
  if(phase==='recover'||phase==='wait'&&(!left.hp||!right.hp))cue=forest.shape?'E · Return to human form':'Watch the raised hand'
  if(phase==='wave')cue=(forest.shape?'Shift · Dash':'E · Wolf form')+' through the '+label.toLowerCase()+' gap'
  if(phase==='answer')cue='Hold E through both pulses  '+(beat>=.4?'◆':'◇')+'  '+(beat>=1.25?'◆':'◇')
  if(phase==='release')return ['Ritual broken','Lyra is free']
  if(phase==='ring')cue='Aim at the Eclipse Ring · Hold J & release'
  return [cue,phase==='ring'?'Eclipse Ring ✧':phase==='answer'?'Listen to Lyra':'◈ '+left.hp+'   ·   Guardian '+bodyHP+'   ·   '+right.hp+' ◈']
 }
 function film(id,t,cam,rig,motion){
  const u=motion?smooth(t,0,11):1
  rig.visible=false
  if(id==='CS10'){
   side=t<10?-1:1
   clock=t-(side<0?5:9)
   phase=clock<0?'wait':clock<2?'wind':clock<3?'stuck':'recover'
   pose(t)
   cam.position.set(2.6*(1-u),21-7*u,-37+17*u)
   cam.lookAt(0,20-3.4*u,-46)
  }else{
   pose(t,6*smooth(t,0,4))
   cam.position.set(3.1,10.3,-39.9-u)
   cam.lookAt(3.8,10.25,-42.6)
  }
 }
 return {tick,reset,bind,aim,shot,guide,film,get waveZ(){return wave.position.z},get phase(){return phase},get side(){return side},get bound(){return bound},get beat(){return beat},arms,ring}
}
