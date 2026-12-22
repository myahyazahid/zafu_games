import * as T from 'three'

// Seamless value noise at several scales, baked once for stone and foliage.
function noiseTile(random){
 const n=256,values=new Float32Array(n*n)
 for(let grid=4;grid<=256;grid*=2){
  const lattice=Float32Array.from({length:grid*grid},random)
  const at=(x,y)=>lattice[(x%grid)+grid*(y%grid)]
  for(let i=0;i<n*n;i++){
   const u=(i%n)*grid/n,v=Math.floor(i/n)*grid/n,x=Math.floor(u),y=Math.floor(v)
   const a=T.MathUtils.smoothstep(u-x,0,1),b=T.MathUtils.smoothstep(v-y,0,1)
   values[i]+=T.MathUtils.lerp(T.MathUtils.lerp(at(x,y),at(x+1,y),a),T.MathUtils.lerp(at(x,y+1),at(x+1,y+1),a),b)/Math.sqrt(grid)
  }
 }
 const tex=new T.DataTexture(Uint8Array.from(values,v=>T.MathUtils.clamp(v*220-28,0,255)),n,n,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true
 return tex
}

function surface(noise,kind,wave){
 const mat=new T.MeshLambertMaterial({flatShading:kind==='stone'})
 mat.customProgramCacheKey=()=>kind
 mat.onBeforeCompile=s=>{
  s.uniforms.detail={value:noise};s.uniforms.wave=wave
  s.vertexShader='varying vec3 surfacePoint;varying float slope;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec4 pt=vec4(position,1.);
   #ifdef USE_INSTANCING
    pt=instanceMatrix*pt;
   #endif
   surfacePoint=(modelMatrix*pt).xyz;
   slope=normal.y;
  `)
  s.fragmentShader='varying vec3 surfacePoint;varying float slope;uniform sampler2D detail;uniform float wave;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 p=surfacePoint;
   vec2 uv=p.xz+vec2(.45,1.24)*p.y;
   float grain=texture2D(detail,uv*.32).r;
   float speck=texture2D(detail,uv*1.73).r;
   `+(kind==='stone'?`
    float alive=p.x < -32.?smoothstep(0.,2.,wave-length(p.xz-vec2(-50.,6.))):1.;
    float up=normalize(cross(dFdx(p),dFdy(p))).y;
    float plane=fract(p.y*1.24+p.x*.29+p.z*.22+grain*.48+speck*.12);
    float seam=smoothstep(.0,.055,plane)*smoothstep(0.,.22,1.-plane);
    vec3 slate=mix(vec3(.125,.18,.255),vec3(.43,.51,.56),grain*.58+speck*.23+seam*.19);
    float moss=smoothstep(.62,.82,up*.65+grain*.54+speck*.24);
    vec3 green=mix(vec3(.044,.132,.066),vec3(.34,.51,.092),smoothstep(.1,.88,grain*.55+speck*.45));
    vec3 stone=mix(slate,green,moss);
    vec3 shale=mix(slate*vec3(.24,.26,.4),green*.64,moss*.74);
    diffuseColor.rgb=mix(shale,stone,alive)*(.35+.75*seam+.55*speck);
    diffuseColor.rgb+=vec3(.21,.14,.085)*smoothstep(.9,.99,plane)*grain;
   `:`
    float light=smoothstep(-.85,.95,slope+.54*(grain-.5));
    diffuseColor.rgb*=mix(vec3(.29,.42,.51),vec3(1.24,1.15,.91),light)*(.62+grain*.54+speck*.32);
   `))
 }
 return mat
}

// A small cutout of painted leaves breaks up the silhouette of each crown.
function leafSpray(random){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const c=canvas.getContext('2d')
 for(let i=0;i<66;i++){
  const a=random()*6.28,r=Math.sqrt(random())*49,x=64+r*Math.sin(a),y=64+r*Math.cos(a)
  const gray=Math.round(199+45*random()+12*(1-y/128))
  c.fillStyle='rgb('+gray+','+gray+','+gray+')'
  c.beginPath();c.ellipse(x,y,4+random()*3,8+random()*6,-a+random()-.5,0,6.29);c.fill()
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return map
}

export function landscape(scene,wave){
 let seed=13499
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const noise=noiseTile(random),stone=surface(noise,'stone',wave)
 const crags=[],crowns=[],sprays=[],stamp=new T.Object3D()
 function rock(x,y,z,w,h,d){
  stamp.position.set(x,y,z);stamp.rotation.set(.15*random(),random()*6.28,.34*(random()-.5))
  stamp.scale.set(w,h,d);stamp.updateMatrix();crags.push(stamp.matrix.clone())
 }
 function crown(x,y,z,r,pink,forest){
  const hue=new T.Color(pink?0xf398bc:0x699e32)
  hue.lerp(new T.Color(pink?0xffcade:0x1b7651),random()*.86)
  const center=new T.Vector3(x,y,z)
  const size=new T.Vector3((1.22+random()*.3)*r,r*(.57+random()*.22),r*1.14)
  const group={center,size,hue,forest}
  crowns.push(group)
  for(let i=0;i<24;i++){
   const a=i*2.4,b=(i+.5)/12-1,k=Math.sqrt(1-b*b)
   const offset=new T.Vector3(k*Math.sin(a),b,k*Math.cos(a)).multiply(size).multiplyScalar(1.015)
   const col=hue.clone().multiplyScalar((1.12+b*.64)*(.83+random()*.5))
   sprays.push({group,offset,col,angle:a,tilt:-Math.asin(b)*.75,scale:r*(.66+.47*random())})
  }
 }
 function tree(x,y,z,s,pink,forest,branch){
  const v=(dx,dy,dz)=>new T.Vector3(x+s*dx,y+s*dy,z+s*dz)
  const phase=random()*6.28
  const trunk=v(.16,1.44,0)
  if(!forest){
   branch(v(0,-.2,0),trunk,.36*s,0x674537,.69)
   for(let i=0;i<6;i++)branch(v(0,.4,0),v(Math.sin(i)*.88,0,Math.cos(i)*.88),s*.19,0x624038,.08)
  }
  for(let j=0;j<9;j++){
   const a=phase+j*2.4,rad=j===8?.12:1.6-j*.095,h=2.38+j*.255+random()*.32
   const dx=Math.sin(a)*rad,dz=Math.cos(a)*rad
   const fork=v(dx*.68,h*.71,dz*.68),end=v(dx,h,dz)
   if(!forest){
    branch(trunk,fork,s*.158,0x563938,.68)
    branch(fork,end,s*.113,0x765044,.38)
   }
   crown(end.x,end.y,end.z,s*(.76+.37*random()),pink,forest)
  }
 }
 function finish(layer=scene){
  const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const d=1+.084*Math.sin(5*x+z*3)*Math.cos(y*4-z*2)+.034*Math.sin(x*8-y*6)
   p.setXYZ(i,d*x,d*Math.min(y,.79+x*.12),d*z)
  }
  g.computeVertexNormals()
  const rocks=new T.InstancedMesh(g,stone,crags.length)
  crags.forEach((m,i)=>rocks.setMatrixAt(i,m))
  const crownShape=new T.IcosahedronGeometry(1,2)
  const v=crownShape.attributes.position
  for(let i=0;i<v.count;i++){
   const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
   const d=1+.085*Math.sin(x*6+y*3)*Math.cos(5*z-y)+.044*Math.sin(9*z-x*5)
   v.setXYZ(i,x*d,y*d+.16*x,z*d)
  }
  const leaves=new T.InstancedMesh(crownShape,surface(noise,'leaves',wave),crowns.length)
  const cards=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({map:leafSpray(random),alphaTest:.43,side:T.DoubleSide}),sprays.length)
  for(const mesh of [rocks,leaves,cards]){
   mesh.receiveShadow=true;mesh.castShadow=mesh!==cards
   mesh.frustumCulled=false;layer.add(mesh)
  }
  crowns.forEach((c,i)=>leaves.setColorAt(i,c.hue))
  sprays.forEach((c,i)=>cards.setColorAt(i,c.col))
  function restore(radius){
   crowns.forEach((c,i)=>{
    c.growth=c.forest?T.MathUtils.smoothstep(radius,12+i%6,24):1
    stamp.position.copy(c.center);stamp.scale.copy(c.size).multiplyScalar(c.growth)
    stamp.rotation.set(0,0,0);stamp.updateMatrix();leaves.setMatrixAt(i,stamp.matrix)
   })
   sprays.forEach(({group,offset,angle,tilt,scale},i)=>{
    stamp.position.copy(group.center).addScaledVector(offset,group.growth)
    stamp.scale.setScalar(scale*group.growth)
    stamp.rotation.set(tilt,angle,angle,'YXZ');stamp.updateMatrix();cards.setMatrixAt(i,stamp.matrix)
   })
   leaves.instanceMatrix.needsUpdate=cards.instanceMatrix.needsUpdate=true
  }
  restore(-1)
  return {restore,quality(low){cards.visible=!low}}
 }
 return {stone,tree,rock,finish}
}
