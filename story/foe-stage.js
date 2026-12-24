// Dirt, smoke, mirrors, bolts and ground waves for the guest enemies. One pool per chapter.
import * as T from 'three'
const {sin,cos,PI,min,max,random}=Math,{smoothstep:ease}=T.MathUtils
const tones={rise:0x6d5a4a,wake:0x57604a,statue:0x8c8c90,erupt:0xff7a22,run:0x8a7c70}
export function foeStage(scene){
 const count=72,chips=new T.InstancedMesh(new T.DodecahedronGeometry(.09),new T.MeshLambertMaterial({color:0xffffff}),count)
 chips.frustumCulled=false;chips.visible=false;scene.add(chips)
 const pool=Array.from({length:count},()=>({life:0,p:new T.Vector3(),v:new T.Vector3(),size:1,color:new T.Color(),spin:0}))
 const puffs=60,geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(puffs*3),3),life=new T.BufferAttribute(new Float32Array(puffs),1),tint=new T.BufferAttribute(new Float32Array(puffs*3),3)
 geo.setAttribute('position',pos);geo.setAttribute('life',life);geo.setAttribute('tint',tint)
 const smoke=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:`attribute float life;attribute vec3 tint;varying float a;varying vec3 c;
   void main(){a=life;c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
   gl_PointSize=life>0.?clamp((.55+1.5*(1.-life))*620./max(.1,-p.z),1.,240.):0.;}`,
  fragmentShader:`varying float a;varying vec3 c;
   void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p)+.12*sin(p.x*9.+a*7.)*sin(p.y*8.-a*5.);
   gl_FragColor=vec4(c,(1.-smoothstep(.1,1.,r))*smoothstep(0.,.45,a)*(1.-smoothstep(.82,1.,a))*.5);}`}))
 smoke.frustumCulled=false;smoke.visible=false;scene.add(smoke)
 const cloud=Array.from({length:puffs},()=>({life:0,span:1,p:new T.Vector3(),v:new T.Vector3(),c:new T.Color()}))
 // The mirror hangs behind its guest and closes once they are through.
 const glass=new T.Mesh(new T.CircleGeometry(1.25,40),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},open:{value:0},hue:{value:new T.Color(0x67f3e0)}},
  vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float t,open;uniform vec3 hue;varying vec2 q;
   void main(){float r=length(q),a=atan(q.y,q.x);float w=sin(r*15.-t*7.+sin(a*3.+t)*1.4)*.5+.5;
   float ring=smoothstep(.1,0.,abs(r-.9-.03*sin(a*9.+t*4.)));
   vec3 c=mix(vec3(.01,.025,.05),hue*.5,w*w*.55*(1.-r))+hue*ring*1.8;
   gl_FragColor=vec4(c,open*(1.-smoothstep(.93,1.,r)));}`}))
 glass.visible=false;scene.add(glass)
 const bolts=[0,1,2,3].map(()=>{
  const g=new T.Group(),shaft=new T.Mesh(new T.CylinderGeometry(.018,.018,.72,6).rotateX(PI/2),new T.MeshBasicMaterial({color:0xffdca0}))
  const glow=new T.Mesh(new T.ConeGeometry(.055,.95,7).rotateX(-PI/2).translate(0,0,-.55),new T.MeshBasicMaterial({color:0xff9b3d,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}))
  g.add(shaft,glow);g.visible=false;scene.add(g);return g
 })
 const crest=new T.InstancedMesh(new T.ConeGeometry(.16,1,5).translate(0,.5,0),new T.MeshStandardMaterial({color:0x6b4a2c,roughness:.9,emissive:0x1b8fa0,emissiveIntensity:.55}),30)
 crest.frustumCulled=false;crest.visible=false;scene.add(crest)
 const o=new T.Object3D();let ci=0,pi=0,time=0
 const seen=new WeakMap()
 function chip(x,y,z,color,power=1,size=1){
  const c=pool[ci++%count],a=random()*PI*2
  c.life=.55+random()*.6;c.p.set(x+sin(a)*.4,y,z+cos(a)*.4);c.v.set(sin(a)*(1+random()*2)*power,(2+random()*3.4)*power,cos(a)*(1+random()*2)*power)
  c.size=(.5+random()*1.5)*size;c.spin=random()*9;c.color.setHex(color).multiplyScalar(.7+random()*.5)
 }
 function puff(x,y,z,color,span=1,rise=.6,wide=.5){
  const c=cloud[pi++%puffs],a=random()*PI*2,r=random()*wide
  c.life=c.span=span*(.75+random()*.5);c.p.set(x+sin(a)*r,y,z+cos(a)*r);c.v.set(sin(a)*.5,rise*(.6+random()*.8),cos(a)*.5);c.c.setHex(color)
 }
 return function stage(s,dt,camera){
  time+=dt;glass.visible=false
  for(const f of new Set([...Object.values(s.guests||{}),...s.foes.filter(f=>f.arrive)])){
   const a=f.arrive,k=f.breed
   if(!seen.has(f))seen.set(f,{beat:0})
   const m=seen.get(f)
   if(a){
    const t=a.t/a.span,every=(n,fn)=>{while(m.beat<a.t*n){m.beat++;fn()}}
    if(a.type==='rise')every(34,()=>{if(t<.8){chip(f.x,.05,f.z,tones.rise,.85);if(random()<.4)puff(f.x,.1,f.z,0x4a4038,.9,.5,.8)}})
    else if(a.type==='wake')every(12,()=>{chip(f.x,.4,f.z,k==='golem'?0x3f5a2c:tones.wake,.5,.8);if(random()<.4)puff(f.x,.1,f.z,0x4c4a40,1,.3,1.1)})
    else if(a.type==='statue')every(26,()=>{if(t>.1&&t<.9)chip(f.x+random()*.6-.3,.4+random()*1.8,f.z+.2,tones.statue,.55,.7)})
    else if(a.type==='stand')every(12,()=>puff(f.x,.1+random(),f.z,0x4a4550,.9,.2,.6))
    else if(a.type==='mist')every(30,()=>puff(f.x,random()*1.7,f.z,0x17131d,1.2,.5,.75))
    else if(a.type==='erupt')every(60,()=>{if(t<.6)chip(a.to.x,.05,a.to.z,random()<.6?0xff8a2a:0x352622,1.15);if(random()<.3)puff(a.to.x,.1,a.to.z,0x5a2412,.7,1.2,.6)})
    else if(a.type==='run'&&a.span>.7)every(13,()=>puff(f.x,.12,f.z,0x5b5048,.55,.35,.3))
    else if(a.type==='mirror'||a.type==='glide'){
     const back=a.type==='glide'?1.6:0
     glass.visible=true;glass.position.set(a.from.x-sin(f.yaw)*.05,a.type==='glide'?4.6:1.3,a.from.z-cos(f.yaw)*.05-back*0)
     glass.lookAt(s.p.x,glass.position.y,s.p.z)
     const open=ease(t,0,.18)*(1-ease(t,.78,1));glass.scale.set(open*(a.type==='glide'?1.5:1),(.25+.75*open)*(a.type==='glide'?1.5:1.08),1)
     glass.material.uniforms.t.value=time;glass.material.uniforms.open.value=open;glass.material.uniforms.hue.value.setHex(a.type==='glide'?0xff3350:0x67f3e0)
    }
   }
   if(f.y>.05&&f.move?.slam)m.air=true
   const slam=f.move?.slam&&f.swing>.27
   if(slam&&!m.slam)for(let i=0;i<16;i++){const r=.9;chip(f.x+sin(f.yaw)*r,.05,f.z+cos(f.yaw)*r,0x776a5c,.85,.8);if(i%3===0)puff(f.x+sin(f.yaw)*r,.1,f.z+cos(f.yaw)*r,0x544b42,.7,.4,.9)}
   m.slam=slam
   if(f.move?.blink&&f.wind&&random()<dt*40)puff(f.x,random()*1.8,f.z,0x1c0a12,.7,.4,.5)
   if(k==='hound'&&f.hp>0&&!f.hidden&&random()<dt*9)puff(f.x,.5,f.z,0x3a1a10,.6,.8,.3)
  }
  let k=0
  for(const c of pool){
   if((c.life-=dt)<=0)continue
   c.v.y-=12*dt;c.p.addScaledVector(c.v,dt)
   if(c.p.y<.04&&c.v.y<0){c.p.y=.04;c.v.set(c.v.x*.4,-c.v.y*.28,c.v.z*.4)}
   o.position.copy(c.p);o.rotation.set(c.spin+c.life*6,c.spin*2,c.life*4);o.scale.setScalar(c.size*min(1,c.life*4));o.updateMatrix()
   chips.setMatrixAt(k,o.matrix);chips.setColorAt(k++,c.color)
  }
  chips.count=k;chips.visible=!!k
  if(k)chips.instanceMatrix.needsUpdate=chips.instanceColor.needsUpdate=true
  let any=false
  cloud.forEach((c,i)=>{
   c.life=max(0,c.life-dt);life.setX(i,c.life/c.span);if(!c.life)return
   any=true;c.p.addScaledVector(c.v,dt);pos.setXYZ(i,c.p.x,c.p.y,c.p.z);tint.setXYZ(i,c.c.r,c.c.g,c.c.b)
  })
  smoke.visible=any;pos.needsUpdate=life.needsUpdate=tint.needsUpdate=true
  const list=s.bolts||[];let n=0,w=0
  for(const b of list){
   if(!b.wave){const g=bolts[n++];if(g){g.visible=true;g.position.set(b.x,1.18,b.z);g.rotation.y=b.yaw}continue}
   for(let i=0;i<9&&w<30;i++){
    const back=i*.3,h=(i<4?1:1-(i-3)/6)*min(1,b.life*3),j=i%2?1:-1
    o.position.set(b.x-sin(b.yaw)*back+cos(b.yaw)*j*.24,-.05,b.z-cos(b.yaw)*back-sin(b.yaw)*j*.24)
    o.rotation.set(.3*sin(i*7),i,j*.35);o.scale.set(1,max(.01,(.62+.3*sin(i*5))*h),1);o.updateMatrix();crest.setMatrixAt(w++,o.matrix)
   }
  }
  for(;n<bolts.length;n++)bolts[n].visible=false
  crest.count=w;crest.visible=!!w;if(w)crest.instanceMatrix.needsUpdate=true
 }
}
