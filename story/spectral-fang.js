import * as T from 'three'
// Spectral Fang: two curved teeth of light close on the target. The wolf himself is not here.
// With the wolf model at hand, his head follows the blade as a turquoise shape instead.
export function fangArt(scene,wolf=null){
 if(wolf)return headArt(scene,wolf)
 const {PI,sin,cos,min}=Math,ease=T.MathUtils.smoothstep,u={k:{value:0},hot:{value:0}}
 const tooth=(()=>{
  // A long curved fang: a tube that narrows to a point.
  const c=new T.CatmullRomCurve3([[0,.95,-.1],[0,.62,.2],[0,.28,.27],[0,-.12,.1]].map(p=>new T.Vector3(...p))),n=18,g=new T.TubeGeometry(c,n,.12,8),p=g.attributes.position,o=new T.Vector3()
  for(let i=0;i<=n;i++){c.getPointAt(i/n,o);const k=(1-(i/n)**1.5)*(.45+.55*min(1,i/4));for(let j=0;j<=8;j++){const a=i*9+j;p.setXYZ(a,o.x+(p.getX(a)-o.x)*k,o.y+(p.getY(a)-o.y)*k,o.z+(p.getZ(a)-o.z)*k)}}
  g.computeVertexNormals();return g
 })()
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec3 n,e;varying vec2 v;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform float k,hot;varying vec3 n,e;varying vec2 v;void main(){float r=pow(1.-abs(dot(n,e)),1.4);vec3 c=mix(vec3(.12,.85,.95),vec3(.8,1.,.9),hot);gl_FragColor=vec4(c*(.35+1.7*r)*k*smoothstep(0.,.3,v.x),1.);\n#include <colorspace_fragment>\n}'})
 const g=new T.Group(),jaws=[]
 for(const top of [1,-1])for(const s of [-1,1]){const o=new T.Mesh(tooth,m);o.userData={top,s};jaws.push(o);g.add(o)}
 g.visible=false;scene.add(g);let live=null,t=9
 return (s,dt)=>{
  if(s.fang&&s.fang!==live){live=s.fang;t=0}
  t+=dt;g.visible=!!live&&t<.46&&s.phase==='play';if(!g.visible)return
  const f=live.f,bite=ease(t,.02,.2),big=f.boss?1.35:1;g.position.set(f.x,(f.floor||0)+1.15*big,f.z);g.rotation.y=Math.atan2(s.p.x-f.x,s.p.z-f.z);g.scale.setScalar(big)
  for(const o of jaws){const {top,s:k}=o.userData;o.scale.set(1,top,1);o.position.set(k*.2,top*(.75-.62*bite),.42);o.rotation.x=-top*(.5-.75*bite)}
  u.k.value=ease(t,0,.06)*(1-ease(t,.24,.46));u.hot.value=live.sync?1:0
 }
}

// Head and jaw are cut from the wolf's own mesh, so the shape is his. It lives for three quarters of a second.
function headArt(scene,wolf){
 const ease=T.MathUtils.smoothstep,{sin,cos,max}=Math;let skin;wolf.updateMatrixWorld(true);wolf.traverse(o=>{if(o.isSkinnedMesh)skin=o})
 const g=skin.geometry,ix=g.index,pos=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,names=skin.skeleton.bones.map(b=>b.name),n=ix?ix.count:pos.count
 const owner=i=>{let best=0,k=0;for(let c=0;c<4;c++){const v=sw.getComponent(i,c);if(v>best){best=v;k=si.getComponent(i,c)}}return names[k]}
 const cut=(pick,origin)=>{const P=[],q=new T.Vector3();for(let i=0;i<n;i+=3){const t=[0,1,2].map(k=>ix?ix.getX(i+k):i+k);if(!t.every(j=>pick.test(owner(j))))continue;for(const j of t){q.fromBufferAttribute(pos,j).sub(origin);P.push(q.x,q.y,q.z)}}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.computeVertexNormals();return o}
 const bind=name=>{const i=names.indexOf(name);return new T.Vector3().setFromMatrixPosition(skin.skeleton.boneInverses[i].clone().invert())}
 const root=bind('Head'),hinge=bind('Jaw'),u={k:{value:0},hot:{value:0},clock:{value:0}}
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'varying vec3 n,e,r;void main(){r=position;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform float k,hot,clock;varying vec3 n,e,r;void main(){float f=pow(1.-abs(dot(n,e)),1.7),torn=smoothstep(-.34,.02,r.z+.05*sin(r.y*38.+clock*17.)+.04*sin(r.x*51.-clock*11.));vec3 c=mix(vec3(.1,.8,.86),vec3(.75,1.,.92),hot);gl_FragColor=vec4(c*(.16+2.1*f)*k*torn,1.);\n#include <colorspace_fragment>\n}'})
 const head=new T.Mesh(cut(/^(Head|Ear|Neck)/,root),m),jaw=new T.Mesh(cut(/^Jaw/,hinge),m),hold=new T.Group()
 jaw.position.copy(hinge).sub(root);head.add(jaw);hold.add(head);hold.visible=false;hold.traverse(o=>{o.frustumCulled=false;o.renderOrder=5});scene.add(hold)
 let live=null,t=9,from=new T.Vector3(),to=new T.Vector3()
 return (s,dt)=>{
  if(s.fang&&s.fang!==live){live=s.fang;t=0;from.set(s.p.x,(s.p.floor||0)+1.25,s.p.z)}
  t+=dt;hold.visible=!!live&&t<.78&&s.phase==='play';if(!hold.visible)return
  const f=live.f,yaw=Math.atan2(f.x-from.x,f.z-from.z),u0=ease(t,.02,.24),size=(f.boss?2.2:1.8)*(.75+.25*ease(t,0,.2))
  to.set(f.x-sin(yaw)*(f.r+.35),(f.floor||0)+1.3,f.z-cos(yaw)*(f.r+.35));hold.position.lerpVectors(from,to,u0);hold.position.y+=.25*max(0,t-.34);hold.rotation.y=yaw;hold.scale.setScalar(size)
  jaw.rotation.x=.75*ease(t,0,.14)*(1-ease(t,.17,.25));head.rotation.x=-.3*ease(t,0,.14)*(1-ease(t,.17,.27))
  u.k.value=ease(t,0,.07)*(1-ease(t,.4,.78));u.hot.value=live.sync?1:0;u.clock.value=t
 }
}
