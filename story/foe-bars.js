// Health bars above every living enemy. They stand in the scene, so walls and pillars still hide an enemy.
import * as T from 'three'
const {hypot,max,min}=Math,{clamp,smoothstep:ease}=T.MathUtils
// Bar height in metres for each kind of enemy.
const tall={wolf:1.6,stalker:2.25,raider:2.4,caster:2.1,orc:2.6,troll:2.8,archer:2.1,golem:3.3,stelae:2.65,dragonkin:2.5,sentinel:2.45,minotaur:2.85,bronze:2.5,hound:1.65,reaper:2.7,executioner:2.35},far=24
const vertexShader='varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
// Red to orange like the bar at the top, inside a thin gold rim. The pale part shows what the last blow took.
const fragmentShader=`uniform float fill,trail,alpha,aspect;varying vec2 q;
 void main(){vec2 p=(q-.5)*vec2(aspect,1.);
 float r=length(vec2(max(abs(p.x)-aspect*.5+.5,0.),p.y)),edge=1.-smoothstep(.44,.5,r),core=1.-smoothstep(.3,.36,r),rim=smoothstep(.36,.4,r);
 float x=(q.x-.2/aspect)/(1.-.4/aspect);
 vec3 c=mix(vec3(.03,.016,.026),mix(vec3(.58,.035,.075),vec3(1.,.3,.13),x),step(x,fill));
 c=mix(c,vec3(1.,.86,.68),step(fill,x)*step(x,trail));
 gl_FragColor=vec4(mix(mix(vec3(.004),vec3(.62,.44,.24),rim),c,core),edge*alpha*mix(.9,1.,core));
 #include <colorspace_fragment>
 }`
export function foeBars(scene){
 const plane=new T.PlaneGeometry(1,1),aspect=10.5,eye=new T.Vector3(),head=new T.Vector3(),seen=new T.Vector3(),lift=new T.Vector3()
 const bars=Array.from({length:6},()=>{
  const u={fill:{value:1},trail:{value:1},alpha:{value:0},aspect:{value:aspect}}
  const mesh=new T.Mesh(plane,new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader,transparent:true,depthWrite:false}))
  mesh.visible=false;mesh.renderOrder=8;scene.add(mesh)
  return {mesh,u,foe:null,age:0,gone:0}
 })
 return function draw(s,dt,camera){
  const quiet=s.phase==='film'||s.phase==='recognition',villagers=s.locals||[]
  const ready=f=>f.max&&!f.hidden&&!f.freed&&!f.kneel&&!f.entering&&!f.arrive
  const near=f=>hypot(f.x-s.p.x,f.z-s.p.z)<far
  if(!quiet)for(const f of [...s.foes,...villagers])if(f.hp>0&&ready(f)&&near(f)&&!bars.some(b=>b.foe===f)){
   const b=bars.find(b=>!b.foe);if(!b)break
   b.foe=f;b.age=b.gone=0;b.u.trail.value=f.hp/f.max
  }
  camera.getWorldPosition(eye)
  for(const b of bars){
   const f=b.foe;if(!f){b.mesh.visible=false;continue}
   const listed=s.foes.includes(f)||villagers.includes(f)
   b.age+=dt
   // An empty bar stays for a moment, then fades with the body.
   if(quiet||f.hp<=0||!ready(f)||!listed||!near(f))b.gone+=dt;else b.gone=0
   if(quiet||b.gone>.6||f.hidden){b.foe=null;b.mesh.visible=false;continue}
   const fill=clamp(f.hp/f.max,0,1),u=b.u
   u.fill.value=fill;u.trail.value=max(fill,u.trail.value-dt*(u.trail.value-fill>.02?.55:.2))
   const height=(tall[f.breed]||tall[f.role]||2.2)*(f.boss?1.25:1)
   head.set(f.x,height+(f.floor||0)+(f.y||0),f.z)
   const d=head.distanceTo(eye),width=clamp(.5+d*.09,.85,2.1)*(f.boss?1.4:1)
   u.alpha.value=min(ease(b.age,0,.25),1-ease(b.gone,.25,.6))*ease(d,.8,1.6)
   b.mesh.visible=u.alpha.value>.01
   // Close to a tall enemy the bar stays inside the picture instead of leaving it at the top.
   seen.copy(head).project(camera)
   if(seen.z<1&&seen.y>.72)head.addScaledVector(lift.setFromMatrixColumn(camera.matrixWorld,1),-(seen.y-.72)*d*Math.tan(camera.fov*Math.PI/360))
   b.mesh.position.copy(head);b.mesh.quaternion.copy(camera.quaternion);b.mesh.scale.set(width,width/aspect,1)
  }
 }
}
