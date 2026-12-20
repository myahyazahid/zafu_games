import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function makeWorld(scene) {
 let seed=5823
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rand=(a,b)=>a+(b-a)*rng(),pick=a=>a[Math.floor(rng()*a.length)]
 const tau=Math.PI*2,V=T.Vector3,C=T.Color
 const low=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
 const solids=[], obstacles=[], trees=[]
 function add(geo,col,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0) {
  const g=geo.index?geo.toNonIndexed():geo.clone()
  g.deleteAttribute('uv');g.deleteAttribute('normal')
  g.scale(sx,sy,sz).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  const co=new C(col),colors=[]
  for(let i=0;i<g.attributes.position.count;i+=3){
   const fac=rand(.91,1.07)
   for(let j=0;j<3;j++)colors.push(co.r*fac,co.g*fac,co.b*fac)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));solids.push(g)
  return g
 }
 function flush(){
  if(!solids.length)return
  const g=mergeGeometries(solids);g.computeVertexNormals()
  const mesh=new T.Mesh(g,low);scene.add(mesh);solids.length=0
 }
 const ico=new T.IcosahedronGeometry(1,0),ball=new T.IcosahedronGeometry(1,1),box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,8),cone=new T.CylinderGeometry(1,.16,1,8)
 function branch(a,b,thickness,color,ratio=.62){
  const v=b.clone().sub(a),mid=a.clone().addScaledVector(v,.5)
  const q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.clone().normalize())
  const g=new T.CylinderGeometry(thickness*ratio,thickness,v.length(),7).applyQuaternion(q)
  add(g,color,...mid.toArray(),1,1,1)
 }
 function tree(x,y,z,s,palette,grand=false){
  const bark=grand?0x7b5647:0x65463d
  const trunk=new V(x,y-.12,z),peak=new V(x+.34*s,y+3.1*s,z+.23*s)
  branch(trunk,peak,.43*s,bark,.49)
  const count=grand?14:7
  for(let j=0;j<count;j++){
   const a=j*2.4,cs=Math.cos(a),sn=Math.sin(a),d=rand(1,2.4)*s
   const root=trunk.clone().lerp(peak,rand(.45,.87))
   const elbow=root.clone().add(new V(cs*d*.56,s*rand(.4,1.1),sn*d*.56))
   const tip=new V(x+cs*d,y+s*(5.3-.52*d/s+rand(-.5,.45)),z+sn*d)
   branch(root,elbow,s*.21,bark);branch(elbow,tip,.144*s,bark,.25)
   if(j<6)branch(new V(x,y+.88*s,z),new V(x+cs*1.36*s,y-.12*s,z+sn*1.36*s),s*.27,bark,.16)
   for(let h=0;h<(grand?10:4);h++){
    const size=s*rand(.64,1.32)
    add(h===0?ball:ico,pick(palette),tip.x+rand(-1,1)*s,tip.y+s*rand(-.46,.7),tip.z+rand(-.83,.83)*s,size*1.24,size*.85,size,0,a+h)
   }
  }
  add(ball,palette[1],x,y+5.1*s,z,1.96*s,1.27*s,1.83*s)
 }
 const greens=[0x549b5d,0x99c65d,0x78b84e,0x399573,0xb6d761]
 const pinks=[0xef8e91,0xffdbb4,0xfaaf9d,0xf8cba8,0xe88c8f]
 const stones=[0x768e84,0x849e91,0x8fa491,0x59817a]
 scene.background=new C(0xbbe9ee)
 scene.fog=new T.FogExp2(0xaddef1,.016)
 const sky=new T.Mesh(new T.SphereGeometry(135,40,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{t:{value:0}},
  vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 ray; uniform float t;
  float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 v=normalize(ray);float h=max(0.,v.y);
   vec3 c=mix(vec3(.73,.91,.93),vec3(.045,.4,.77),smoothstep(0.,.49,h));
   vec2 p=v.xz*2.4/(h+.04)+t*.012;
   float f=noise(p)*.55+.26*noise(p*2.2)+.13*noise(p*5.)+.06*noise(p*11.);
   c=mix(c,vec3(1.,.975,.9),smoothstep(.49,.69,f)*smoothstep(.01,.14,h)*.94);
   float l=max(dot(v,normalize(vec3(-.48,.38,-1.))),0.);
   c+=vec3(1.,.75,.38)*(.48*pow(l,12.)+1.3*pow(l,92.)+3.*pow(l,1100.));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }))
 scene.add(sky)
 const sun=new T.DirectionalLight(0xffedd0,1.89);sun.position.set(-8,12,5)
 scene.add(sun,new T.HemisphereLight(0xfff8e5,0xb0cfdf,1.73))
 const rim=new T.DirectionalLight(0xffe0b2,1.5);rim.position.set(3,6,-9);scene.add(rim)
 // Floating mesas, the World Tree and the distant mountain chain
 function island(x,y,z,r){
  add(cone,0x527773,x,y-r*.95,z,r,1.86*r,r,0,rand(0,2))
  add(cyl,0x77ad65,x,y-.16*r,z,r*1.05,.33*r,r*1.05)
  for(let j=0;j<10;j++){
   const a=j*tau/10,d=r*rand(.63,.92)
   add(ico,pick(stones),x+Math.sin(a)*d,y-r*.38,z+Math.cos(a)*d,r*.43,r*rand(.4,.92),r*.46,0,a)
  }
 }
 island(-4,1,-40,10)
 tree(-4,1,-40,3.5,pinks,true)
 for(let j=0;j<35;j++){
  let a=j*tau/35,d=rand(56,93),h=rand(22,52)
  add(new T.CylinderGeometry(.27,1,1,7),pick([0x507f8c,0x527a89,0x6597a2]),Math.sin(a)*d,-11,Math.cos(a)*d,rand(12,30),h,rand(14,25),0,a,rand(-.32,.32))
 }
 for(let j=0;j<14;j++){
  let a=(j+.5)*tau/14,d=rand(29,52),s=rand(2,5)
  let x=Math.sin(a)*d,z=Math.cos(a)*d,y=rand(-3,7)
  if(Math.abs(x)<11&&z<0)continue
  island(x,y,z,s)
  if(j%3)tree(x,y,z,s*.29,greens)
  else for(let q=-1;q<2;q++)add(box,0xbdb898,x+q*1.5,y+2,z,.8,rand(3,7),.9)
  for(let l=0;l<5;l++)add(ico,pick(stones),x+rand(-1,1)*s,y-rand(2.2,3.8)*s,z+s,rand(.3,1.1),rand(.5,1.9),1)
 }
 flush()
 const path=(x,z)=>Math.min(Math.abs(x-1.6*Math.sin((z-6)*.32)),Math.abs(Math.hypot(x,z)-6.9)*1.6)
 const plane=new T.PlaneGeometry(36,36,92,92);plane.rotateX(-Math.PI/2)
 const color=[],pos=plane.attributes.position
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j),z=pos.getZ(j),r=Math.hypot(x,z)
  pos.setY(j,Math.min(0,(15.6-r)*3)-rand(0,.027))
  const q=new C(0x439664).lerp(new C(0x89bb5b),.5+.29*Math.sin(x*.81+z*.3)+.18*Math.sin(z*2.3-x*.2))
  q.lerp(new C(0xdab784),T.MathUtils.smoothstep(1.95-path(x,z)+rand(-.24,.24),0,1.41)*.94)
  q.multiplyScalar(rand(.85,1.03));color.push(q.r,q.g,q.b)
 }
 plane.setAttribute('color',new T.Float32BufferAttribute(color,3));plane.computeVertexNormals()
 scene.add(new T.Mesh(plane,new T.MeshLambertMaterial({vertexColors:true})))
 add(cone,0x68817a,0,-10,0,17,19,17)
 function shadow(x,z,size,opacity=.29){
  const m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity,color:0x0c3446}))
  m.rotation.x=-Math.PI/2;m.position.set(x,.012,z);scene.add(m);return m
 }
 const can=document.createElement('canvas');can.width=can.height=96
 const ctx=can.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48)
 grad.addColorStop(0,'white');grad.addColorStop(.5,'#ffffff99');grad.addColorStop(1,'#fff0')
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96)
 const shade=new T.CanvasTexture(can)
 for(let i=0;i<135;i++){
  const a=rng()*tau,d=rand(14.3,16.5),s=rand(.4,1.7)
  add(ico,pick(stones),Math.sin(a)*d,rand(-1.5,-.37),Math.cos(a)*d,s,rand(.6,1.8),s*1.3,0,a)
 }
 for(let i=0;i<14;i++){
  const a=(i+.35)*tau/14,x=14.6*Math.sin(a),z=14.6*Math.cos(a)
  if(z<0&&Math.abs(x)<10||z>7&&Math.abs(x)<5)continue
  const s=rand(.78,1.4)
  trees.push({x,z})
  tree(x,0,z,s,i%4?greens:pinks);shadow(x+.6,z,6.8*s,.44)
 }
 function pillar(x,z,h){
  for(const [y,w,t,col] of [[.16,1.5,.32,0x9f9573],[.42,1.22,.26,0xd1bf93],[h/2+.5,.9,h,0xcfc7a2],[h+.3,1,.16,0xb79656],[h+.66,1.36,.35,0xe4d7b6],[h+.88,1.42,.1,0x79a459]]){
   add(box,col,x,y,z,w,t,w,0,.17)
  }
  for(let k=0;k<5;k++)add(ico,pick(greens),x+rand(-.55,.55),h+.88,z+rand(-.51,.51),.41,.26,.4)
  for(let j=0;j<4;j++){
   const a=.17+j*Math.PI/2,cs=Math.cos(a),sn=Math.sin(a)
   add(box,0xa78348,x+.46*sn,h*.5+.45,z+.46*cs,.16,h*.84,.033,0,a)
   add(box,0x388a7a,x+.482*sn,h*.5+.45,z+.482*cs,.112,h*.8,.025,0,a)
   add(ico,0xf7da86,x+.5*sn,h*.5+.45,z+.5*cs,.21,.49,.21,0,a)
  }
  shadow(x,z,3);obstacles.push({x,z,r:.8,h:h+1})
 }
 for(const sign of [-1,1]){
  pillar(sign*4,-10.3,5.6);pillar(sign*7,-10.3,sign===1?2.6:5.6)
  pillar(sign*11.65,3.7,3.7)
  for(let j=0;j<11;j++){
   let a=tau*j/11
   add(ico,pick(stones),sign*(11.7+1.24*Math.sin(a)),.17,3.7+Math.cos(a)*1.2,.52,rand(.27,.86),.63)
  }
 }
 add(box,0xc8bb98,-5.55,6.79,-10.3,4.5,.6,1.3)
 for(let j=0;j<11;j++){
  let a=(j+.5)*Math.PI/11
  if(j===4||j===5)continue
  add(box,j%2?0xd9c99f:0xe8d7ae,4*Math.cos(a),6.43+4*Math.sin(a),-10.3,1,1.06,1.1,0,0,a)
 }
 for(let i=0;i<86;i++){
  let x=rand(-13,13),z=rand(-13,13)
  if(Math.hypot(x,z)>14||path(x,z)>1.19)continue
  add(cyl,pick([0xd2c89f,0xc6ac7d,0xf4d9a4]),x,.005,z,rand(.18,.58),.024,rand(.12,.37),0,rng())
 }
 for(let i=0;i<750;i++){
  const a=rng()*tau,r=rand(12.8,15.3),x=r*Math.sin(a),z=r*Math.cos(a),s=rand(.16,.71)
  if(path(x,z)<1)continue
  add(ico,pick(greens),x,.11,z,s,s*.72,s,0,a)
 }
 flush()
 // A single wind-driven mesh for the meadow, separate low & high draw ranges.
 function meadow(){
  const p=[],c=[],tips=[]
  const vert=(x,y,z,col,w)=>{p.push(x,y,z);c.push(col.r,col.g,col.b);tips.push(w)}
  for(let i=0;i<31500;i++){
   let a=rng()*tau,r=15.3*Math.sqrt(rng()),x=Math.sin(a)*r,z=Math.cos(a)*r
   if(path(x,z)<rand(.6,1.9)&&rng()>.065)continue
   const h=rand(.06,.26)*(.87+.3*Math.sin(x+z)),w=rand(.014,.051)
   const col=new C(pick([0x95c956,0x72b856,0xbed953,0xa2d250,0x559f5a]))
   const dark=col.clone().multiplyScalar(.46),tip=col.clone().lerp(new C(0xf5e988),rng()*.5)
   const angle=rng()*tau,vx=w*Math.cos(angle),vz=w*Math.sin(angle)
   vert(x-vx,-.025,z-vz,dark,0);vert(x+vx,-.025,z+vz,col,0);vert(x+rand(-.12,.12),h,z+.025,tip,1)
   if(rng()<.072){
    const flower=new C(pick([0xfff9e4,0xffffff,0xffeca5,0xffcb70,0xe4c6ff]))
    for(let j=0;j<5;j++){
     let b=tau*j/5
     vert(x,h,z,flower,1);vert(x+.084*Math.cos(b),h+.046,z+.084*Math.sin(b),flower,1);vert(x+.068*Math.cos(b+.99),h+.05,z+.068*Math.sin(b+.99),flower,1)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('tip',new T.Float32BufferAttribute(tips,1))
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
  const wind={value:0}
  mat.onBeforeCompile=s=>{s.uniforms.wind=wind;s.vertexShader='uniform float wind; attribute float tip;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=tip*.054*sin(wind*1.9+position.z*1.7+position.x*.66);')}
  scene.add(new T.Mesh(g,mat))
  return {g,wind}
 }
 const grass=meadow()
 const dust=new T.BufferGeometry(),dustPos=[]
 for(let i=0;i<280;i++)dustPos.push(rand(-16,16),rand(.18,7),rand(-16,16))
 dust.setAttribute('position',new T.Float32BufferAttribute(dustPos,3))
 const sparks=new T.Points(dust,new T.PointsMaterial({map:shade,size:.085,color:0xfff1ad,transparent:true,opacity:.83,depthWrite:false,blending:T.AdditiveBlending}))
 scene.add(sparks)
 return {shade,shadow,obstacles,trees,quality(low){grass.g.setDrawRange(0,3*Math.floor(grass.g.attributes.position.count*(low?.42:1)/3));dust.setDrawRange(0,low?95:280)},
 update(t,cam){sky.position.copy(cam.position);sky.material.uniforms.t.value=t;grass.wind.value=t;sparks.rotation.y=.03*t;sparks.position.y=.15*Math.sin(t)}}
}
