import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {ridge} from './set.js'
const $=s=>document.querySelector(s),canvas=$('canvas'),intro=$('#intro'),bar=$('footer'),play=$('#play'),range=$('input')
const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,2.32,.02,210)
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
const V=T.Vector3,Q=T.Quaternion, {sin,PI}=Math
const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
const track=new Audio('data:audio/mpeg;base64,'+TRACK)
const set=ridge(scene)
const target=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:new T.DepthTexture(1,1)})
const post=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
const grade=new T.ShaderMaterial({
 uniforms:{film:{value:target.texture},depth:{value:target.depthTexture},blur:{value:0},fade:{value:1}},
 vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 p;uniform sampler2D film,depth;uniform float blur,fade;
 void main(){
  vec3 c=texture2D(film,p).rgb;
  if(blur>0. && texture2D(depth,p).r>.994){
   float weight=1.;
   for(int i=1;i<=16;i++){
    float a=float(i)*2.4;
    vec2 uv=p+vec2(cos(a)*.431,sin(a))*sqrt(float(i))*.0029*blur;
    float w=step(.994,texture2D(depth,uv).r);
    c+=texture2D(film,uv).rgb*w;weight+=w;
   }
   c/=weight;
  }
  vec2 a=p-.5;
  c*=1.-.92*dot(a,a);
  c=pow(c,vec3(1.06,1.05,1.025))*vec3(1.09,1.02,1.035);
  gl_FragColor=vec4(c*fade,1.);
  #include <colorspace_fragment>
 }`})
post.add(new T.Mesh(new T.PlaneGeometry(2,2),grade))
scene.add(new T.HemisphereLight(0xffe4e2,0x977896,1.35))
function sun(c,k,x,y,z){let l=new T.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l)}
sun(0xffad58,2.4,3,2,-6)
sun(0x9ebcff,1.3,-4,3,3)
sun(0xffcc93,1.5,4,1,1)
const X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1)
let time=0,running=false,start=0,mute=false,idle,rig,head,rest=[],timer
function pose(t){
 for(const [b,q] of rest)b.quaternion.copy(q)
 idle.setTime(t*.72)
 // Bend relative to the world axes so the planted feet stay at ground level.
 function turn(name,axis,angle){
  const b=rig.getObjectByName(name)
  const parent=b.parent.getWorldQuaternion(new Q())
  b.quaternion.premultiply(parent.clone().invert().multiply(new Q().setFromAxisAngle(axis,angle)).multiply(parent))
 }
 const bend=1-ease(2.25,6.65,t),look=ease(3,4.9,t),scan=ease(5.2,7.3,t)-ease(8,11,t)
 turn('ThighL',X,.76*bend);turn('ThighR',X,.76*bend)
 turn('ShinL',X,-1.52*bend);turn('ShinR',X,-1.52*bend)
 turn('FootL',X,.76*bend);turn('FootR',X,.76*bend)
 turn('Spine',X,-.48*bend-.045*sin(t*3))
 turn('Chest',X,-.3*bend);turn('Chest',Y,.14*scan)
 turn('UpperArmL',X,.61*bend);turn('UpperArmR',X,.62*bend)
 turn('ForearmR',X,.32*bend)
 turn('Head',X,-.29*(1-look)+.31*(look-ease(4.85,6.7,t))+.04*sin(t*2)+.065*(ease(9,9.7,t)-ease(10.7,11.7,t)))
 turn('Head',Y,-.18*(1-look)+.42*scan-.12*ease(12,14,t))
 rig.position.y=0
 rig.position.y=rest.foot-rig.getObjectByName('FootL').getWorldPosition(new V()).y
}
function frame(t){
 set(t);pose(t)
 const eye=head.getWorldPosition(new V()).add(new V(0,.12,-.075))
 if(t<2.9){
  cam.position.set(-1.88+t*.42,.35+t*.135,-2.44+t*.084)
  cam.lookAt(-.95+t*.205,.73+t*.055,-.24);cam.fov=34
 }else if(t<7.35){
  const u=(t-2.9)/4.45
  cam.position.copy(eye).add(new V(.98-u*.8,-.115+u*.1,-.84-u*.25))
  cam.lookAt(eye.x-.18,eye.y-.035,eye.z);cam.fov=28
 }else{
  const u=ease(7.35,15.7,t)
  cam.position.set(.48+.32*u,eye.y+.07+u*.74,1.08+u*3.18)
  cam.lookAt(.12-u*.68,eye.y+.035-u*.13,-1.8-u*3.6);cam.fov=32+u*6
 }
 cam.updateProjectionMatrix()
 grade.uniforms.blur.value=t<2.9?.6:t<7.35?1:0
 grade.uniforms.fade.value=ease(0,.75,t)
 renderer.setRenderTarget(target);renderer.render(scene,cam)
 renderer.setRenderTarget(null);renderer.render(post,screenCam)
 $('#sub').textContent=t>=5.18&&t<7.9?'Lyra? Where are you?':''
 range.value=t;$('output').textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:15'
}
function resize(){
 const w=Math.min(1920,Math.round(canvas.clientWidth*devicePixelRatio))
 renderer.setSize(w,Math.round(w/2.32),false)
 target.setSize(canvas.width,canvas.height)
 frame(time)
}
function tick(now){
 if(!running)return
 time=Math.min(15,Math.max(0,(now-start)/1000));frame(time)
 if(time<15)requestAnimationFrame(tick)
 else{running=false;play.textContent='Replay';bar.classList.remove('hide')}
}
function controls(){bar.classList.remove('hide');clearTimeout(timer);timer=setTimeout(()=>{if(running)bar.classList.add('hide')},1600)}
function toggle(){
 if(!rig)return
 intro.hidden=true;bar.hidden=false
 if(time>=15)time=0
 running=!running;play.textContent=running?'Pause':'Play'
 if(running){track.currentTime=time;track.play().catch(()=>{});start=performance.now()-time*1000;requestAnimationFrame(tick)}
 else track.pause()
 controls()
}
intro.onclick=play.onclick=canvas.onclick=toggle
range.oninput=()=>{time=Number(range.value);track.currentTime=time;start=performance.now()-time*1000;frame(time)}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('#mute').onclick=()=>{mute=!mute;track.muted=mute;$('#mute').textContent=mute?'Sound off':'Sound on'}
window.onpointermove=controls
window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle()}}
async function boot(){
 const gltf=await new GLTFLoader().parseAsync(Uint8Array.from(atob(PLAYER),s=>s.charCodeAt(0)).buffer,'')
 rig=gltf.scene;rig.rotation.y=PI;scene.add(rig)
 rig.traverse(b=>{if(b.isBone)rest.push([b,b.quaternion.clone()]);if(b.isSkinnedMesh){b.frustumCulled=false;b.material.emissiveMap=b.material.map;b.material.emissive.setRGB(.13,.12,.16)}})
 head=rig.getObjectByName('Head')
 idle=new T.AnimationMixer(rig);idle.clipAction(gltf.animations.find(a=>a.name==='Idle')).play();idle.setTime(0)
 rest.foot=rig.getObjectByName('FootL').getWorldPosition(new V()).y
 time=14;resize();time=0
 window.onresize=()=>{if(intro.hidden)resize()}
 window.shot=t=>{frame(t);return canvas.toDataURL('image/jpeg',.95)}
 intro.disabled=false;$('span').textContent='▶   PLAY  ·  15 SEC'
}
boot().catch(e=>{$('span').textContent=e.message;console.error(e)})
