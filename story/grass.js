import * as T from 'three'

// Each tile shares the same tapered blade. Vary instance counts by distance,
// keeping the same first samples when quality changes.
export function makeGrass(scene,ground,path,wave){
 const tiles=[],clock={value:0},foot={value:new T.Vector3()},width={value:1}
 let seed=137,low=false
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const smooth=T.MathUtils.smoothstep
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,lights:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),clock,wave,foot,width},
  vertexShader:`
   uniform float clock,wave,width;
   uniform vec3 foot;
   attribute vec4 root,traits;
   #include <shadowmap_pars_vertex>
   varying vec3 tint;
   void main(){
    float y=position.y;
    vec2 p=root.xz;
    float d=length(cameraPosition.xz-p);
    float growth=p.x < -30. ? smoothstep(0.,1.6,wave-length(p-vec2(-50.,6.))) : 1.;
    float gust=sin(dot(p,vec2(.87,.46))-clock*1.9+.6*sin(p.y*1.3-clock));
    float ripple=sin(p.x*2.7-p.y*1.7-clock*3.3+traits.w);
    vec2 away=p-foot.xz;
    float press=(1.-smoothstep(.12,.72,length(away)))*(1.-smoothstep(.25,1.,abs(foot.y-root.y)));
    float fade=1.-smoothstep(12.,width>1.1?18.:29.,d);
    float h=root.w*growth*fade;
    vec2 bend=traits.yz+vec2(.19+.19*gust+.056*ripple,.085*gust);
    bend+=away*press*2.4;
    vec3 v=root.xyz;
    vec2 right=vec2(viewMatrix[0][0],viewMatrix[2][0]);
    float taper=smoothstep(.025,.23,root.w);
    v.xz+=bend*h*y*y+right*position.x*width*growth*fade*taper*(.68+traits.w*.34+.42*smoothstep(6.,19.,d));
    v.y+=y*h*(1.-.65*press);
    float sun=clamp(traits.x+.12*gust+.04*ripple,0.,1.);
    vec3 base=mix(vec3(.009,.054,.039),vec3(.053,.155,.042),sun);
    vec3 mid=mix(vec3(.022,.20,.117),vec3(.365,.57,.108),sun);
    vec3 tip=mix(vec3(.122,.411,.204),vec3(.77,.82,.28),sun);
    tint=mix(mix(base,mid,y),tip,y*y*y)*(.77+.42*traits.w);
    tint=mix(tint,vec3(.22,.36,.115),smoothstep(9.,28.,d)*.6);
    tint*=vec3(.78,.84,.92);
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
     vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(v,1.);
    #endif
    gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
   }`,
  fragmentShader:`varying vec3 tint;
   #include <common>
   #include <packing>
   #include <shadowmap_pars_fragment>
   void main(){
    gl_FragColor=vec4(tint,1.);
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
     vec3 sc=vDirectionalShadowCoord[0].xyz;
     float shade=texture2DCompare(directionalShadowMap[0],sc.xy,sc.z-.0006);
     float fade=smoothstep(.40,.49,max(abs(sc.x-.5),abs(sc.y-.5)));
     gl_FragColor.rgb*=mix(vec3(.25,.39,.51),vec3(1.),max(fade,shade));
    #endif
    #include <colorspace_fragment>
   }`
 })
 const blade=new T.Float32BufferAttribute([-.026,0,0,.026,0,0,-.016,.58,0,.016,.58,0,0,1,0],3)
 const indices=new T.Uint16BufferAttribute([0,1,2,2,1,3,2,3,4],1)
 const blooms=[[],[]]
 function tile(cx,cz,size,forest){
  const roots=[],traits=[]
  for(let i=0;i<size*size*145;i++){
   const x=cx+(rnd()-.5)*size,z=cz+(rnd()-.5)*size
   const radius=Math.hypot(x+50,z-6)
   if(forest?(radius>16||z<-8):(z>58||z<-11))continue
   if(z>22&&Math.abs(x)<10)continue
   const edge=forest?Math.min(radius-1.12,z<6?Math.abs(x+50-.75*Math.sin((4-z)*.65))+.32:99):path(x,z)
   const amount=smooth(edge+.16*Math.sin(x*4+z*3),forest?.92:.75,forest?1.85:1.65)
   if(amount<rnd()*.93&&rnd()>.022)continue
   const sun=.48+.26*Math.sin(.82*x+.46*z)+.22*Math.cos(z*1.38-x*.33)+.12*Math.sin(2*x+2.8*z)
   const height=(.21+.29*rnd())*(.15+.85*amount)*(.94+.14*Math.cos(x*2+z))
   const y=ground(x,z)
   roots.push(x,y-.018,z,height)
   traits.push(sun+(rnd()-.5)*.34,(rnd()-.5)*.85,(rnd()-.5)*.76,rnd())
   if(amount>.86&&rnd()<.0016){
    const color=rnd()<.48?0xffcf50:rnd()<.74?0xb68aff:0xfff6dd
    for(let j=0;j<5;j++){
     const u=x+(rnd()-.5)*.84,v=z+(rnd()-.5)*.84
     blooms[+forest].push([u,ground(u,v),v,.41+rnd()*.23,color])
    }
   }
  }
  if(!roots.length)return
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',blade);g.setIndex(indices)
  g.setAttribute('root',new T.InstancedBufferAttribute(new Float32Array(roots),4))
  g.setAttribute('traits',new T.InstancedBufferAttribute(new Float32Array(traits),4))
  g.boundingSphere=new T.Sphere(new T.Vector3(cx,ground(cx,cz),cz),size*.8+1)
  const mesh=new T.Mesh(g,material)
  mesh.receiveShadow=true
  scene.add(mesh);tiles.push({mesh,cx,cz,forest,total:roots.length/4})
 }
 for(let i=-2;i<=2;i++)for(let j=0;j<12;j++)tile(i*6,j*6-9,6,false)
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)tile(-50+i*6.4,6+j*6.4,6.4,true)
 // One instanced flower per stem; the petals use the per-instance tint.
 const points=[],colors=[]
 function triangle(a,b,c,color){
  points.push(...a,...b,...c)
  for(let i=0;i<3;i++)colors.push(...color)
 }
 const stalk=[.08,.42,.06],gold=[1,.65,.12]
 triangle([-.008,0,0],[.008,0,0],stalk,[.06,.32,.07])
 triangle([0,0,-.008],[0,0,.008],stalk,[.06,.32,.07])
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3
  const petal=(t,r,h)=>[.08+Math.cos(a+t)*r,.42+h+Math.sin(a+t)*r*.32,.06+Math.sin(a+t)*r]
  const left=petal(-.42,.062,.024),right=petal(.42,.062,.024)
  triangle(stalk,left,right,[.92,.82,.77])
  triangle(left,petal(0,.087,.047),right,[1,1,1])
  triangle(petal(-.55,.026,.02),petal(.55,.026,.02),petal(0,0,.039),gold)
 }
 const flower=new T.BufferGeometry()
 flower.setAttribute('position',new T.Float32BufferAttribute(points,3))
 flower.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const petals=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 petals.onBeforeCompile=s=>{
  s.uniforms.clock=clock;s.uniforms.wave=wave
  s.vertexShader='uniform float clock,wave;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   vec2 p=instanceMatrix[3].xz;
   float growth=p.x < -30. ? smoothstep(0.,1.6,wave-length(p-vec2(-50.,6.))) : 1.;
   vec3 transformed=position*growth;
   transformed.x+=position.y*position.y*.28*sin(dot(p,vec2(.87,.46))-clock*1.9)*growth;
  `)
 }
 const flowers=blooms.map(list=>{
  const mesh=new T.InstancedMesh(flower,petals,list.length),stamp=new T.Object3D()
  list.forEach(([x,y,z,h,c],i)=>{
   stamp.position.set(x,y,z);stamp.rotation.y=rnd()*6.28;stamp.scale.setScalar(h/.42);stamp.updateMatrix()
   mesh.setMatrixAt(i,stamp.matrix);mesh.setColorAt(i,new T.Color(c))
  })
  scene.add(mesh);return mesh
 })
 return {
  quality(value){low=value;width.value=low?1.32:1},
  update(t,cam,player){
   clock.value=t;foot.value.copy(player)
   flowers[1].visible=wave.value>0
   for(const {mesh,cx,cz,forest,total} of tiles){
    const d=Math.hypot(cx-cam.position.x,cz-cam.position.z)
    mesh.visible=(!forest||wave.value>0)&&d<(low?23:34)
    if(mesh.visible)mesh.geometry.instanceCount=Math.floor(total*(low?.45:.76)*(1-.94*smooth(d,5,low?20:27)))
   }
  }
 }
}
