import {lens} from './optics.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {valley} from './valley.js'
const el=id=>document.getElementById(id),V=T.Vector3
async function load(s){
 const stream=new Blob([Uint8Array.from(atob(s),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))
 return new GLTFLoader().parseAsync(await new Response(stream).arrayBuffer(),'')
}
async function start(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.055,180)
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 document.body.prepend(renderer.domElement)
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(1800000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight)
 }
 resize();window.addEventListener('resize',resize)
 const [hero,spire]=await Promise.all(data.map(load))
 const update=await valley(scene,spire.scene),rig=hero.scene
 const present=lens(renderer,scene,camera)
 scene.add(rig);rig.rotation.y=Math.PI
 rig.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;o.material.emissiveMap=o.material.map;o.material.emissive.setRGB(.29,.29,.32)}})
 const mixer=new T.AnimationMixer(rig)
 let active
 function play(name){
  if(active?.getClip().name===name)return
  active?.fadeOut(.21)
  active=mixer.clipAction(T.AnimationClip.findByName(hero.animations,name)).reset().fadeIn(.21).play()
 }
 const veil=new T.Mesh(new T.PlaneGeometry(1.4,.85),new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.06,.02,.03,.65*(1.-smoothstep(.03,.51,length(v-.5))));}'}))
 veil.rotation.x=-Math.PI/2;scene.add(veil)
 let t=0,paused=false,walk=false,yaw=0,pitch=.17,sound,beat=-1
 const keys=new Set()
 function controls(){
  el('title').textContent=walk?'WASD · Drag to look':'The Last Crossing'
  el('walk').textContent=walk?'Watch film':'Explore'
  el('pause').textContent=paused?'Resume':'Pause'
 }
 for(const id of ['walk','pause','sound'])el(id).hidden=false
 el('walk').onclick=()=>{walk=!walk;paused=false;yaw=0;pitch=.17;keys.clear();if(!walk)t=0;controls()}
 el('pause').onclick=()=>{paused=!paused;controls()}
 el('sound').onclick=()=>{
  if(sound){sound.close();sound=null;el('sound').textContent='Sound off';return}
  sound=new AudioContext();el('sound').textContent='Sound on'
 }
 function note(freq,vol,len){
  const osc=sound.createOscillator(),amp=sound.createGain(),a=sound.currentTime
  osc.frequency.value=freq;amp.gain.setValueAtTime(.0001,a);amp.gain.exponentialRampToValueAtTime(vol,a+.035);amp.gain.exponentialRampToValueAtTime(.0001,a+len)
  osc.connect(amp).connect(sound.destination);osc.start();osc.stop(a+len)
 }
 window.addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='KeyH'&&!e.repeat)document.querySelector('footer').hidden=!document.querySelector('footer').hidden})
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear())
 renderer.domElement.onpointermove=e=>{if(walk&&e.buttons){yaw+=e.movementX*.005;pitch=T.MathUtils.clamp(pitch+e.movementY*.004,-.15,.65)}}
 function cinema(u){
  camera.fov=49+19*T.MathUtils.smoothstep(u,10,19);camera.updateProjectionMatrix()
  const z=15.8-Math.min(u,14)*1.12
  rig.position.set(0,0,z);rig.rotation.y=Math.PI;play(u<14?'Walk':'Idle')
  if(u<4){
   camera.fov=61;camera.updateProjectionMatrix()
   camera.position.set(18-u*.82,-1.69+u*.55,12.8-u*.27)
   camera.lookAt(0,.61,7.1-u*.55)
  }else if(u<6){
   camera.position.set(-1.21+u*.15,1.98+u*.15,z+4.4)
   camera.lookAt(.48,1.65,z-4)
  }else if(u<10){
   camera.position.set(.97-(u-6)*.18,1.48,z-1.73)
   camera.lookAt(0,1.38,z)
  }else{
   const k=T.MathUtils.smoothstep(u,10,20)
   camera.position.set(-.76-k*.45,1.41+k*1.24,z+3.5+k*3.6)
   camera.lookAt(.84,2.24+k*3.07,z-6)
  }
 }
 function explore(dt){
  camera.fov=52;camera.updateProjectionMatrix()
  const f=+keys.has('KeyW')-keys.has('KeyS'),s=+keys.has('KeyD')-keys.has('KeyA')
  const v=new V(f*Math.sin(yaw)+s*Math.cos(yaw),0,-f*Math.cos(yaw)+s*Math.sin(yaw)).normalize()
  const p=rig.position
  if(v.lengthSq()){
   p.addScaledVector(v,dt*3.15)
   p.x=T.MathUtils.clamp(p.x,-1.82,1.82);p.z=T.MathUtils.clamp(p.z,-10,17)
   rig.rotation.y=Math.atan2(v.x,v.z)
  }
  play(v.lengthSq()?'Run':'Idle')
  camera.position.copy(p).add(new V(-3.6*Math.sin(yaw),1.24+3.6*Math.sin(pitch),3.6*Math.cos(yaw)))
  camera.lookAt(p.x,1.22,p.z)
 }
 controls()
 const clock=new T.Clock()
 function render(){
  const elapsed=clock.getDelta()
  const dt=paused?0:Math.min(elapsed,walk?.12:.5)
  if(!paused){
   t+=dt
   if(walk)explore(dt);else cinema(t%21)
   if(sound&&Math.floor(t/2)!==beat){
    beat=Math.floor(t/2)
    const f=[196,246.94,293.66,369.99,329.63,293.66,220,246.94][beat%8]
    note(f,.045,3);note(f*2,.017,1.6);note(f/2,.04,3.5)
   }
   mixer.update(dt);update(t,rig.position,walk||t%21<4,camera.position)
   veil.position.copy(rig.position);veil.position.y=.038
  }
  present()
 }
 render();renderer.setAnimationLoop(render)
}
start().catch(e=>{el('title').textContent='Unable to load the valley';console.error(e)})
