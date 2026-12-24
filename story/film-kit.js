import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {bytes} from './people.js'
import scarMap from '../assets/films/scar-v01.webp'
import scarGlow from '../assets/films/scar-glow-v01.webp'
import inkMap from '../assets/films/ink-v01.webp'
import flameMap from '../assets/films/flame-v01.webp'
// Models and textures for the films. Sources and licences: assets/films/README.md.
const V=T.Vector3
const picture=(url,repeat)=>{const t=new T.TextureLoader().load(url);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(repeat)t.wrapS=T.RepeatWrapping;return t}
export async function filmKit(...names){
 const all=new Map()
 await Promise.all(names.map(async n=>{
  const g=await new GLTFLoader().parseAsync(bytes(filmArt[n]).buffer,'')
  for(const o of [...g.scene.children])all.set(o.name,o)
 }))
 const get=n=>{
  const o=all.get(n)?.clone();if(!o)throw Error('No film model '+n)
  o.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;if(m.material.transparent){m.material.transparent=false;m.material.alphaTest=.25}m.material.side=T.DoubleSide});return o
 }
 // Many copies in one draw call per material. `list` holds matrices.
 get.many=(n,list)=>{
  const g=new T.Group(),src=get(n);src.updateMatrixWorld(true)
  src.traverse(m=>{
   if(!m.isMesh)return
   const o=new T.InstancedMesh(m.geometry,m.material,list.length);list.forEach((x,i)=>o.setMatrixAt(i,x.clone().multiply(m.matrixWorld)))
   o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();g.add(o)
  });return g
 }
 get.dispose=()=>{const seen=new Set();for(const o of all.values())o.traverse(m=>{if(!m.isMesh)return;for(const r of [m.geometry,...[m.material].flat().flatMap(x=>[x,...Object.values(x).filter(v=>v?.isTexture)])])if(!seen.has(r)){seen.add(r);r.dispose()}})}
 return get
}
export const matrix=(x,y,z,yaw=0,s=1,tilt=0)=>new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(tilt,yaw,0)),s.isVector3?s:new V(s,s,s))
// A photographed sky. The side away from the sun keeps some light, so faces stay readable against it.
export function skyDome(url,radius,warm='vec3(1.12,1.,.98)'){
 const o=new T.Mesh(new T.SphereGeometry(radius,48,24,0,Math.PI*2,0,Math.PI*.56),new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false,map:picture(url)}))
 o.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  float light=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=mix(pow(diffuseColor.rgb,vec3(.68))*${warm},diffuseColor.rgb,smoothstep(.15,.6,light));`)}
 o.renderOrder=-10;return o
}
// A picture laid on the skin itself. It bends with the joints, because it is cut from the same mesh.
export function skinPatch(skin,pick,material){
 const g=skin.geometry,idx=g.index,pos=g.attributes.position,nor=g.attributes.normal,P=[],N=[],U=[],I=[],W=[],a=new V(),n=new V()
 const count=idx?idx.count:pos.count
 for(let i=0;i<count;i+=3){
  const tri=[0,1,2].map(k=>idx?idx.getX(i+k):i+k),uv=pick(tri.map(j=>new V().fromBufferAttribute(pos,j)),tri.map(j=>new V().fromBufferAttribute(nor,j)))
  if(!uv)continue
  tri.forEach((j,k)=>{
   a.fromBufferAttribute(pos,j);n.fromBufferAttribute(nor,j);a.addScaledVector(n,.0012);P.push(a.x,a.y,a.z);N.push(n.x,n.y,n.z);U.push(...uv[k])
   for(let c=0;c<4;c++){I.push(g.attributes.skinIndex.getComponent(j,c));W.push(g.attributes.skinWeight.getComponent(j,c))}
  })
 }
 const out=new T.BufferGeometry(),set=(k,v,s)=>out.setAttribute(k,new T.Float32BufferAttribute(v,s))
 set('position',P,3);set('normal',N,3);set('uv',U,2);set('skinWeight',W,4);out.setAttribute('skinIndex',new T.Uint16BufferAttribute(I,4))
 const m=new T.SkinnedMesh(out,material);m.bind(skin.skeleton,skin.bindMatrix);m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=2;skin.parent.add(m);return m
}
export const over={transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide}
// The three claw cuts in a palm. `level` lights them from a healed scar to an open burn.
export function scar(who,i=0){
 const {f,n}=who.rest.palms[i];return cuts(who.skin,new V().setFromMatrixPosition(who.rest.world(who.arms[i][2])).addScaledVector(f,.062),f,n,.1)
}
// The same cuts on any skin. `o`, `f` and `n` are the middle, the up direction and the outward direction in its rest pose.
export function cuts(skin,o,f,n,size){
 const across=n.clone().cross(f).normalize()
 const glow=new T.MeshBasicMaterial({map:picture(scarGlow),blending:T.AdditiveBlending,...over}),skinMat=new T.MeshStandardMaterial({map:picture(scarMap),roughness:.7,...over})
 const pick=(p,nn)=>{
  if(p.some(q=>q.distanceTo(o)>size*.85)||nn.some(q=>q.dot(n)<.12))return
  return p.map(q=>{const d=q.clone().sub(o);return [.5+d.dot(across)/size,.5+d.dot(f)/size]})
 }
 const a=skinPatch(skin,pick,skinMat),b=skinPatch(skin,pick,glow);b.renderOrder=3
 a.visible=b.visible=false
 const set=(level,heat=0xff5a2a)=>{a.visible=level>0;b.visible=level>.3;glow.color.setHex(heat).multiplyScalar(max0((level-.3)*2.2))}
 set.remove=()=>{for(const m of [a,b]){m.removeFromParent();m.geometry.dispose();m.material.map.dispose();m.material.dispose()}}
 return set
}
const max0=x=>Math.max(0,x)
// Ink that grows around a wrist and over the back of the hand. `grow` goes from 0 to 1.
export function ink(who,i=0){
 const [,elbow,hand]=who.arms[i],a=new V().setFromMatrixPosition(who.rest.world(elbow)),b=new V().setFromMatrixPosition(who.rest.world(hand)),ax=b.clone().sub(a),len=ax.length();ax.normalize()
 const e1=new V(0,0,1).addScaledVector(ax,-ax.z).normalize(),e2=ax.clone().cross(e1),grow={value:0},heat={value:0}
 const m=new T.MeshStandardMaterial({map:picture(inkMap,true),roughness:.5,...over})
 m.onBeforeCompile=s=>{
  s.uniforms.grow=grow;s.uniforms.heat=heat
  s.fragmentShader='uniform float grow,heat;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float front=grow*1.25-(1.-vMapUv.y)-.1*sin(vMapUv.x*31.);
   diffuseColor.a*=smoothstep(0.,.12,front);
   float edge=diffuseColor.a*(1.-smoothstep(.05,.3,front));`)
   .replace('#include <opaque_fragment>','outgoingLight+=vec3(2.6,.32,.1)*(edge+.25*diffuseColor.a)*heat;\n#include <opaque_fragment>')
 }
 const patch=skinPatch(who.skin,p=>{
  const uv=p.map(q=>{const d=q.clone().sub(a),t=d.dot(ax);d.addScaledVector(ax,-t);return [Math.atan2(d.dot(e2),d.dot(e1))/(2*Math.PI)+.5,(t/len-.62)/.78,d.length()]})
  if(uv.some(q=>q[1]<0||q[1]>1||q[2]>.065+.035*q[1]))return
  const u=uv.map(q=>q[0]);if(Math.max(...u)-Math.min(...u)>.5)uv.forEach(q=>{if(q[0]<.5)q[0]++})
  return uv.map(q=>[q[0],q[1]])
 },m)
 patch.visible=false
 return (g,h=0)=>{patch.visible=g>0;grow.value=g;heat.value=h}
}
// Filmed fire, 60 pictures in a loop. Each flame turns to the camera around its own upright axis.
export function flames(count,tint=0xffffff){
 const map=picture(flameMap);map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const u={map:{value:map},time:{value:0},power:{value:1},tint:{value:new T.Color(tint)}}
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`varying vec2 vUv;varying vec2 cell;varying vec2 cell2;varying float mixer;uniform float time;attribute float seed;
  void main(){
   vec4 c=modelMatrix*instanceMatrix*vec4(0,0,0,1);float w=length(instanceMatrix[0].xyz)*length(modelMatrix[0].xyz),h=length(instanceMatrix[1].xyz)*length(modelMatrix[1].xyz);
   vec3 side=normalize(cross(vec3(0,1,0),cameraPosition-c.xyz));
   c.xyz+=side*position.x*w*(fract(seed*7.3)>.5?1.:-1.)+vec3(0,1,0)*(position.y+.5)*h;gl_Position=projectionMatrix*viewMatrix*c;
   float f=mod(time*26.+seed*60.,60.);mixer=fract(f);f=floor(f);float g=mod(f+1.,60.);
   cell=vec2(mod(f,15.),floor(f/15.));cell2=vec2(mod(g,15.),floor(g/15.));vUv=uv;
  }`,
  fragmentShader:`uniform sampler2D map;uniform float power;uniform vec3 tint;varying vec2 vUv;varying vec2 cell;varying vec2 cell2;varying float mixer;
  vec3 frame(vec2 c){vec2 p=vec2(vUv.x*.96+.02,(1.-vUv.y)*.98+.01);return texture2D(map,vec2((c.x+p.x)/15.,1.-(c.y+p.y)/4.)).rgb;}
  void main(){vec2 e=smoothstep(vec2(0.),vec2(.08,.05),vUv)*smoothstep(vec2(0.),vec2(.08,.05),1.-vUv);vec3 c=mix(frame(cell),frame(cell2),mixer);c=c*c*tint*2.4*power*e.x*e.y;gl_FragColor=vec4(c,min(.6,max(c.r,c.g)*.5));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 const g=new T.PlaneGeometry(1,1);g.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:count},(_,i)=>(i*.618)%1),1))
 const o=new T.InstancedMesh(g,m,count);o.frustumCulled=false;o.renderOrder=4
 return {mesh:o,at(i,x,y,z,w,h){o.setMatrixAt(i,new T.Matrix4().compose(new V(x,y,z),new T.Quaternion(),new V(w,h,1)))},tick(t,power=1){u.time.value=t;u.power.value=power}}
}
// Fasten a thing to the front of the clothes. It is placed once in the rest pose and then follows the joint.
const ray=new T.Raycaster()
export function wear(who,bone,thing,up=0,out=.004,side=0){
 who.root.updateMatrixWorld(true)
 const f=who.facing(who.chest).setY(0).normalize(),o=bone.getWorldPosition(new V()).add(new V(0,up,0)).addScaledVector(new V(f.z,0,-f.x),side).addScaledVector(f,1.5),meshes=[]
 who.root.traverse(m=>{if(m.isMesh&&m.visible)meshes.push(m)})
 ray.set(o,f.clone().negate());ray.near=0;ray.far=3
 const hit=ray.intersectObjects(meshes,false)[0]
 thing.position.copy(hit?hit.point:o.addScaledVector(f,-1.35)).addScaledVector(f,out);thing.rotation.set(0,Math.atan2(f.x,f.z),0)
 thing.updateMatrixWorld(true);bone.attach(thing);return thing
}
