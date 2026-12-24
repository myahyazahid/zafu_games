import * as T from 'three'
import {flames} from './film-kit.js'
import {breathe} from './pace.js'
import blocks from '../assets/environment/village/medieval_blocks_05-Diffuse.webp'
import blocksRelief from '../assets/environment/village/medieval_blocks_05-nor_gl.webp'
import cobbles from '../assets/environment/village/grassy_cobblestone-Diffuse.webp'
import cobblesRelief from '../assets/environment/village/grassy_cobblestone-nor_gl.webp'
import planks from '../assets/environment/village/medieval_wood-Diffuse.webp'
import planksRelief from '../assets/environment/village/medieval_wood-nor_gl.webp'
import rust from '../assets/environment/prison/rust-v02.webp'
import rustRelief from '../assets/environment/prison/rust-nor-v02.webp'
import dressed from '../assets/environment/prison/dressed-v02.webp'
import dressedRelief from '../assets/environment/prison/dressed-nor-v02.webp'
// Building parts of the prison: stone, iron and wood that share one light model, and instances grouped by place.
const {sin,cos,PI,hypot,min,max}=Math,rad=PI/180
export const lampCount=8
export async function prisonKit(scene,shade){
 const loader=new T.TextureLoader()
 const load=async(url,colour)=>{const t=await loader.loadAsync(url);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(colour)t.colorSpace=T.SRGBColorSpace;return t}
 const [wallC,wallN,roadC,roadN,woodC,woodN,rustC,rustN,cutC,cutN]=await Promise.all([[blocks,1],[blocksRelief],[cobbles,1],[cobblesRelief],[planks,1],[planksRelief],[rust,1],[rustRelief],[dressed,1],[dressedRelief]].map(a=>load(...a)))
 await breathe()
 // Torches light the stone inside the shader: eight nearest ones, no shadow maps, no change in the number of lights.
 const light={lamps:{value:Array.from({length:lampCount},()=>new T.Vector4(0,-99,0,0))},glow:{value:new T.Color(1,.47,.17)},mist:{value:new T.Vector4(0,0,0,0)}}
 function lit(material,scale,{wet=0,world=true,keep=1}={}){
  material.customProgramCacheKey=()=>'prison'+scale+wet+world+keep
  material.onBeforeCompile=s=>{
   Object.assign(s.uniforms,light)
   s.vertexShader='varying vec3 vAt;attribute float turned;\n'+s.vertexShader.replace('#include <uv_vertex>',world?`#include <uv_vertex>
    #ifdef USE_INSTANCING
     mat4 put=modelMatrix*instanceMatrix;
    #else
     mat4 put=modelMatrix;
    #endif
    vec3 at=(put*vec4(position,1.)).xyz,face=normalize(mat3(put)*(normal/vec3(dot(put[0].xyz,put[0].xyz),dot(put[1].xyz,put[1].xyz),dot(put[2].xyz,put[2].xyz))));
    vec2 side=normalize(at.xz+vec2(1e-4)),mid=normalize((put*vec4(0.,0.,0.,1.)).xz+vec2(1e-4));
    float span=length(at.xz);
    vec2 sheet=abs(face.y)>.7?at.xz:vec2(dot(at.xz,normalize(vec2(face.z,-face.x)+vec2(1e-5))),at.y);
    // Round walls unroll around the well, so stones never repeat at every panel.
    vec2 middle=(put*vec4(0.,0.,0.,1.)).xz,axis=normalize(put[2].xz+vec2(1e-5));
    if(abs(face.y)<=.7&&length(middle)<19.3&&length(middle)>11.&&abs(dot(axis,mid))>.9995&&abs(dot(normalize(face.xz),mid))>.9)sheet.x=span*(atan(mid.x,mid.y)+asin(clamp(side.x*mid.y-side.y*mid.x,-1.,1.)));
    // Turned pieces unroll around their own axis.
    if(turned>.5&&abs(face.y)<=.7)sheet=vec2(uv.x*3.1416*length(put[0].xyz),at.y);
    sheet*=${scale.toFixed(3)};
    #ifdef USE_MAP
     vMapUv=sheet;
    #endif
    #ifdef USE_NORMALMAP
     vNormalMapUv=sheet;
    #endif`:'#include <uv_vertex>').replace('#include <project_vertex>',`#include <project_vertex>
    vec4 spot=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     spot=instanceMatrix*spot;
    #endif
    vAt=(modelMatrix*spot).xyz;`)
   s.fragmentShader=`varying vec3 vAt;uniform vec4 lamps[${lampCount}];uniform vec3 glow;uniform vec4 mist;\n`+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    // Cold wet slate. The warm colour in these rooms comes from fire, not from the stone.
    diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15)))*vec3(.84,.97,1.1),diffuseColor.rgb,${keep.toFixed(2)});`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    vec3 up=inverseTransformDirection(normal,viewMatrix),eye=normalize(cameraPosition-vAt);
    float warm=0.,shine=0.;
    for(int i=0;i<${lampCount};i++){
     vec3 l=lamps[i].xyz-vAt;float d=dot(l,l);l*=inversesqrt(d);
     float a=lamps[i].w/(1.+d*.22)*max(0.,1.-d*.0052);
     warm+=a*max(0.,dot(up,l)*.86+.14);
     ${wet?`vec3 h=normalize(l+eye);shine+=a*pow(max(0.,dot(up,h)),${wet>1?'42.':'26.'});`:''}
    }
    reflectedLight.directDiffuse+=diffuseColor.rgb*glow*warm*1.5;
    ${wet?`reflectedLight.directSpecular+=glow*shine*${wet.toFixed(2)};`:''}`)
    // Cold mist gathers at the bottom of the well.
    .replace('#include <fog_fragment>',`#include <fog_fragment>
    float low=mist.w*exp(-max(0.,vAt.y+.2)*.62)*(1.-exp(-length(cameraPosition-vAt)*.045));
    gl_FragColor.rgb=mix(gl_FragColor.rgb,mist.rgb,low);`)
  }
  return material
 }
 const n=v=>new T.Vector2(v,v)
 const mats={
  wall:lit(new T.MeshLambertMaterial({map:wallC,normalMap:wallN,normalScale:n(1.25)}),.3,{keep:.22}),
  cut:lit(new T.MeshLambertMaterial({map:cutC,normalMap:cutN,normalScale:n(.9)}),.46,{keep:.3}),
  road:lit(new T.MeshStandardMaterial({map:roadC,normalMap:roadN,normalScale:n(.85),roughness:.32}),.24,{wet:1.5,keep:.12}),
  step:lit(new T.MeshStandardMaterial({map:cutC,normalMap:cutN,normalScale:n(.8),roughness:.46}),.46,{wet:.9,keep:.25}),
  iron:lit(new T.MeshStandardMaterial({map:rustC,normalMap:rustN,normalScale:n(.7),metalness:.42,roughness:.52}),1.15,{wet:.6}),
  wood:lit(new T.MeshLambertMaterial({map:woodC,normalMap:woodN,normalScale:n(.8)}),.62),
  cloth:lit(new T.MeshLambertMaterial({side:T.DoubleSide}),1),
  shine:new T.MeshBasicMaterial({toneMapped:false})
 }
 const cube=new T.BoxGeometry()
 const turned=g=>g.setAttribute('turned',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(1),1))
 const lathe=(points,n=10)=>turned(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n))
 const geo={
  cube,
  rod:turned(new T.CylinderGeometry(.5,.5,1,7)),drum:turned(new T.CylinderGeometry(.5,.5,1,18)),
  baluster:lathe([[.17,0],[.17,.09],[.09,.13],[.075,.2],[.145,.41],[.1,.6],[.066,.76],[.12,.87],[.17,.95],[.17,1]],7),
  column:lathe([[.72,0],[.72,.035],[.66,.05],[.67,.075],[.6,.09],[.57,.11],[.5,.125],[.47,.5],[.455,.85],[.5,.865],[.5,.885],[.47,.895],[.52,.925],[.66,.965],[.7,.975],[.7,1]],14),
  chain:new T.TorusGeometry(.5,.13,4,8),ring:new T.TorusGeometry(1,.06,5,28),spike:new T.ConeGeometry(.5,1,4),
  finial:lathe([[.001,0],[.5,0],[.5,.08],[.24,.16],[.3,.24],[.5,.42],[.52,.56],[.42,.74],[.2,.86],[.13,.94],[.001,1]],12),
  rock:new T.DodecahedronGeometry(1,0),leaf:null,pane:new T.PlaneGeometry()
 }
 // An arch is a half ring one metre in radius, a little proud of the wall, with its joints cut in.
 function archGeometry(thick=.2,n=13){
  const list=[],box=new T.BoxGeometry(1,1,1)
  for(let i=0;i<n;i++){
   const a=PI*(i+.5)/n,g=box.clone(),r=1+thick/2,key=i===(n-1)/2
   g.scale(thick*(key?1.35:1),PI*r/n*.965,key?1.16:1).translate(r+(key?thick*.12:0),0,0).rotateZ(a);list.push(g)
  }
  return merge(list)
 }
 function merge(list){
  const flat=list.map(g=>g.index?g.toNonIndexed():g),out=new T.BufferGeometry()
  for(const [k,s] of [['position',3],['normal',3],['uv',2]]){
   const all=new Float32Array(flat.reduce((a,g)=>a+g.attributes[k].array.length,0));let o=0
   for(const g of flat){all.set(g.attributes[k].array,o);o+=g.attributes[k].array.length}
   out.setAttribute(k,new T.BufferAttribute(all,s))
  }
  return out
 }
 geo.arch=archGeometry()
 {const s=new T.Shape();s.moveTo(0,-.5);s.quadraticCurveTo(.42,-.18,.24,.14);s.quadraticCurveTo(.12,.34,0,.5);s.quadraticCurveTo(-.12,.34,-.24,.14);s.quadraticCurveTo(-.42,-.18,0,-.5);const g=new T.ShapeGeometry(s,3),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.55*p.getX(i)**2-.18*p.getY(i)**2);g.computeVertexNormals();geo.leaf=g}
 // A lit window with its bars, painted once. Far walls use it instead of real cells.
 const paint=document.createElement('canvas');paint.width=128;paint.height=192
 {
  const c=paint.getContext('2d');c.beginPath();c.moveTo(6,192);c.lineTo(6,64);c.arc(64,64,58,PI,0);c.lineTo(122,192);c.closePath();c.clip()
  const g=c.createRadialGradient(64,150,6,64,120,120);g.addColorStop(0,'#ffdf9a');g.addColorStop(.35,'#f59a3c');g.addColorStop(.8,'#7a3310');g.addColorStop(1,'#2a1206');c.fillStyle=g;c.fillRect(0,0,128,192)
  c.fillStyle='#0b0807';for(let i=0;i<6;i++)c.fillRect(10+i*20.4,0,5,192);for(let i=0;i<7;i++)c.fillRect(0,12+i*28,128,4)
 }
 const pane=new T.CanvasTexture(paint);pane.colorSpace=T.SRGBColorSpace
 mats.window=new T.MeshBasicMaterial({map:pane,alphaTest:.5})
 const zones=new Map(),lamps=[],fires=[],F=new T.Matrix4(),L=new T.Matrix4(),e=new T.Euler(),q=new T.Quaternion(),a=new T.Vector3(),b=new T.Vector3()
 let zone='well'
 const at=z=>{if(!zones.has(z)){const group=new T.Group();group.name='prison '+z;scene.add(group);zones.set(z,{group,items:new Map()})}return zones.get(z)}
 const kit={
  mats,geo,lathe,merge,archGeometry,light,lamps,
  in(z){zone=z;return kit},
  group:()=>at(zone).group,
  // Everything after this call is measured from a point of the ring: x along the wall, z outward.
  ring(angle,r,y=0){F.makeRotationY(angle*rad).setPosition(r*sin(angle*rad),y,r*cos(angle*rad));return kit},
  from(x=0,y=0,z=0,yaw=0){F.makeRotationY(yaw).setPosition(x,y,z);return kit},
  add(g,m,color,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
   const {items}=at(zone),G=typeof g==='string'?geo[g]:g,M=typeof m==='string'?mats[m]:m,id=G.id+'-'+M.id
   if(!items.has(id))items.set(id,{G,M,list:[]})
   L.compose(a.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),b.set(sx,sy,sz)).premultiply(F)
   items.get(id).list.push([L.clone(),color])
  },
  box:(m,c,x,y,z,w,h,d,rz=0,ry=0,rx=0)=>kit.add(cube,m,c,x,y,z,w,h,d,rx,ry,rz),
  mesh(g,m,shadow=true){const o=new T.Mesh(g,typeof m==='string'?mats[m]:m);o.castShadow=shadow;o.receiveShadow=true;o.applyMatrix4(F);at(zone).group.add(o);return o},
  place(o,x,y,z,yaw=0,s=1){o.scale.setScalar(s);o.position.set(x,y,z);o.rotation.y=yaw;o.updateMatrix();o.applyMatrix4(F);at(zone).group.add(o);return o},
  many(get,name,list){const g=get.many(name,list.map(([x,y,z,yaw=0,s=1,tilt=0,roll=0])=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(tilt,yaw,roll,'YXZ')),new T.Vector3(s,s,s)).premultiply(F)));g.traverse(o=>{o.castShadow=false});at(zone).group.add(g);return g},
  // Light only, for windows and embers, or a whole torch.
  lamp(x,y,z,k=1){a.set(x,y,z).applyMatrix4(F);lamps.push({x:a.x,y:a.y,z:a.z,k,zone})},
  flame(x,y,z,s=1,k=1){a.set(x,y,z).applyMatrix4(F);fires.push([a.x,a.y,a.z,s,zone]);if(k)kit.lamp(x,y+.35*s,z,k)},
  chain(x0,y0,z0,x1,y1,z1,size=.15,color=0xd8cbc4){
   const n=max(1,Math.round(hypot(x1-x0,y1-y0,z1-z0)/(size*.74))),d=new T.Vector3(x1-x0,y1-y0,z1-z0).normalize(),turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),s=new T.Euler()
   for(let i=0;i<n;i++){const u=(i+.5)/n;s.setFromQuaternion(turn.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),i%2?PI/2:0)),'YXZ');kit.add('chain','iron',color,x0+(x1-x0)*u,y0+(y1-y0)*u,z0+(z1-z0)*u,size*.62,size,size*.8,s.x,s.y,s.z)}
  },
  async finish(){
   for(const [name,{group,items}] of zones){
    for(const {G,M,list} of items.values()){
     const o=new T.InstancedMesh(G,M,list.length),c=new T.Color()
     list.forEach(([m,k],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c.set(k))})
     o.castShadow=name==='well'&&(M===mats.wall||M===mats.cut||M===mats.iron||M===mats.wood);o.receiveShadow=M!==mats.shine&&M!==mats.window
     o.computeBoundingSphere();group.add(o)
    }
    items.clear();await breathe()
   }
   const halo=new T.PointsMaterial({map:shade,color:0xff8a35,size:2.3,transparent:true,opacity:.36,depthWrite:false,blending:T.AdditiveBlending}),sets=[]
   for(const name of zones.keys()){
    const own=fires.filter(f=>f[4]===name);if(!own.length)continue
    const set=flames(own.length);own.forEach(([x,y,z,s],i)=>set.at(i,x,y,z,.62*s,1.05*s))
    const glow=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(own.flatMap(([x,y,z,s])=>[x,y+.45*s,z]),3)),halo)
    zones.get(name).group.add(set.mesh,glow);sets.push(set)
   }
   return {zones,tick(time){sets.forEach(s=>s.tick(time));halo.size=2.2+.12*sin(time*11)+.08*sin(time*23)}}
  }
 }
 return kit
}
