import * as T from 'three'
import {precinct} from './ruin-precinct.js'
import {center,width,gaps,half,arches} from './escape-route.mjs'
import tiles from '../assets/environment/village/grassy_cobblestone-Diffuse.webp'
import relief from '../assets/environment/village/grassy_cobblestone-nor_gl.webp'
const {PI,abs,sin,cos,min,max}=Math,V=T.Vector3,ease=T.MathUtils.smoothstep
const seam=z=>gaps.some(g=>abs(z-g)<1.5)
export async function causeway(scene,shade){
 const hall=await precinct(scene,shade,kit=>{
  const {add,block,bar,arch,column,torch,ring,drum,thorn,stone,rock,fire,paint,trim,bone,dusk,iron,gold,rng}=kit
  for(let z=36;z<=517;z+=12){
   if(gaps.some(g=>abs(g-z)<5))continue
   const x=center(z),w=width(z)+1.08,high=z>327||z<180
   const gate=arches.some(([,k])=>abs(k-z)<=6)
   const ruined=!gate&&z%48===0
   if(gate||z%24===0)arch(x,0,z,w,4.82,ruined)
   for(const side of [-1,1]){
    const X=x+side*w
    block(X,-4.13,z,2.45,9,2.48,dusk)
    if(!gate&&z%24)column(X,0,z,.67,high?7.5:3.4,!high)
    const h=gate?10:high?8:4
    if(high||gate){
     block(X+side*.82,h/2,z,.82,h,1.55,iron)
     for(let j=0;j<3;j++)block(X+side*.94,h-j*.41,z,1.68-.25*j,.21,1.82,bone)
     add(thorn,rock,dusk,X+side*.94,h+1.74,z,.92,2.42,.9)
     for(const a of [-1,1]){
      const b=X+side*.49+a*.41
      bar(b,3.2,z+1.01,.095,5.5,.11,trim)
      add(thorn,fire,gold,b,4.8,z+1.11,.049,.78,.05)
     }
     for(let j=-2;j<=2;j++){
      const H=(3.6-.5*abs(j))*(ruined?.72:1)
      bar(X+side*(1.58+j*.25),h-H/2-.58,z+.91,.26,H,.052,j===-2||j===2?trim:0x792138)
     }
    }
    if(z%24===0||gate)torch(x+side*(w-.42),.02,z+1.45)
    if(gate||z%24===0){
     for(let j=0;j<9;j++){
      const a=.085+j*.172,r=w-.89
      if(ruined&&side>0&&j>3)continue
      add(thorn,paint,trim,x+side*r*cos(a),4.82+r*sin(a),z+.65,.16,j%3?.38:.72,.19,side*(a-PI/2))
     }
    }
    if(z>443||z>186&&z<277||z<98){
     block(X+side*3.6,3,z,3.3,15,12.1,dusk)
     for(let j=-1;j<=1;j++){
      const a=X+side*1.78
      bar(a,5.12,z+3.74*j,.22,8.38,3.36,0x171327)
      for(const r of [1.23,1.47])add(ring,paint,trim,a-side*.14,6.88,z+3.74*j,r,1.64,.86,0,PI/2)
      for(let b=-2;b<=2;b++)add(thorn,fire,z>300?0xff8942:0x75c6fa,a-side*.2,4.94,z+3.74*j+b*.56,.046,3.22-abs(b)*.84,.076)
     }
    }else{
     for(let j=0;j<4;j++)add(stone,rock,0x6c616e,X+side*(2+rng()*3),-5,z+7*rng()-3,2,4+rng()*8,3,rng()*.3)
    }
   }
   if(gate){
    for(const r of [.89,1.15])add(ring,paint,trim,x,6.4,z+.44,r,r,1)
    add(thorn,fire,gold,x,6.4,z+.42,.15,.76,.12)
    bar(x,8.45,z+.4,.079,2.77,.08,trim)
   }
  }
  for(const z of [492,416,384,348,270,232,201,169,142,96,74]){
   const x=center(z),w=width(z)+.95
   for(const side of [-1,1]){
    const X=x+w*side
    block(X,3.18,z,1.22,6.43,1.33,dusk)
    for(const y of [.54,2.11,3.94,5.3,6.2])block(X,y,z,1.52,.19,1.49,bone)
    block(X-side*1.41,4.84,z,.52,4.5,.66,bone,side*.78)
    for(let n=-2;n<3;n++){
     const b=X+n*.2
     bar(b,4.09,z+.739,.191,3.35,.056,n===-2||n===2?trim:0x78213a)
    }
    for(const h of [2.7,4.44])add(thorn,fire,gold,X,h,z+.82,.12,.37,.09)
    torch(X-side*.97,.01,z+1.6)
   }
   for(const y of [6.12,6.6])block(x,y,z,2*w+.55,.43,1.2,bone)
   for(const r of [.82,1.09])add(ring,paint,trim,x,5.46,z+.86,r,r,1)
   add(thorn,fire,gold,x,5.46,z+.86,.13,.64,.145)
  }
  // Curved buttresses carry an interrupted brass chain over the outer chasm.
  for(let z=54;z<512;z+=18){
   for(const side of [-1,1]){
    const x=center(z),w=width(z)
    for(let j=0;j<10;j++){
     const a=(j+.5)*PI/20
     const X=x+side*(w+5.6-4.2*cos(a)),y=-4.3+4.2*sin(a)
     block(X,y,z,.98,.71,1.46,j%2?dusk:bone,-side*a)
     bar(X,y,z+.761,.42,.71,.08,trim,-side*a)
    }
    const t=x+side*(w+5.64)
    column(t,-9,z,.82,12,true)
    block(t,-24,z,2.58,31,2.56,dusk)
    for(let j=0;j<4;j++){
     add(stone,rock,j%2?dusk:iron,t+.68*sin(j*4),-15-j*3,z+.65*cos(j),1.82+j*.42,5.8+j*.44,1.91+j*.41,.24*sin(j),j)
    }
    for(const h of [-8.65,-9.12]){
     block(t,h,z,3.04,.28,3.02,bone)
     bar(t,h+.18,z,3,.073,3,trim)
    }
    for(const k of [-1,1]){
     bar(t+k*.26,-6.22,z+.94,.11,3.79,.13,trim)
     add(thorn,fire,gold,t+k*.26,-6.52,z+1,.067,.98,.08,PI)
    }
    for(const h of [-3.8,.12,1.94])block(t,h,z,2.31,.31,2.31,dusk)
    for(const a of [-1,1]){
     block(t+a*.39,3.31,z,.33,2.3,.5,bone,a*.34)
     add(thorn,fire,gold,t+a*.26,3.12,z+.42,.045,.74,.064,a*.34)
    }
   }
  }
  for(const z of [479,385,215,135,57]){
   const x=center(z),w=width(z)
   for(const side of [-1,1]){
    for(let i=0;i<12;i++){
     const a=i*PI/24
     const X=x+side*(w+.76)*cos(a),h=1.85+3.84*sin(a)
     block(X,h,z,.74,.82,.93,dusk,side*a)
     bar(X,h,z+.49,.18,.82,.087,trim,side*a)
     if(i%2===0)add(thorn,fire,0xffae54,X,h,z+.57,.076,.17,.046,side*a)
    }
   }
   for(const r of [.49,.72])add(ring,paint,trim,x,5.34,z+.51,r,r,.8)
   add(thorn,fire,gold,x,5.34,z+.51,.12,.37,.081)
  }
  for(const g of gaps){
   for(let i=-1;i<=1;i++)for(const side of [-1,1]){
    const z=g+side*1.61,x=center(z)+i*2.4
    bar(x,.018,z,2.36,.034,.17,trim)
    if(i!==0)add(thorn,fire,gold,x,.05,z,.32,.044,.21)
   }
  }
  for(let j=0;j<320;j++){
   const z=rng()*34,x=(3.72+4*rng())*(j%2?1:-1)
   add(stone,rock,dusk,x,-.25,z,.27+rng(),.33+rng()*.4,.62,.3)
   for(let i=0;i<3;i++)add(thorn,paint,i?0xa26837:0xd69d47,x,.18,z+i*.13,.07,.29+rng()*.32,.042,rng()-.5)
  }
 })
 const [map,normalMap]=await Promise.all([tiles,relief].map(src=>new T.TextureLoader().loadAsync(src)))
 map.colorSpace=T.SRGBColorSpace
 for(const t of [map,normalMap]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4}
 const material=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.56,.56),roughness:.42})
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
  vMapUv=(instanceMatrix*vec4(position,1.)).xz*.255;
  vNormalMapUv=vMapUv;`)
 }
 const box=new T.BoxGeometry(),o=new T.Object3D()
 function pool(geo,m,n,parent=scene){
  const a=new T.InstancedMesh(geo,m,n)
  a.frustumCulled=false;a.count=0;parent.add(a);return a
 }
 const floor=pool(box,material,300),inlay=pool(box,new T.MeshLambertMaterial(),820)
 floor.receiveShadow=true
 const falling=pool(new T.DodecahedronGeometry(),new T.MeshLambertMaterial(),240)
 const strips=pool(new T.OctahedronGeometry(),new T.MeshBasicMaterial(),172)
 const pieces=[floor,inlay,falling,strips]
 const color=new T.Color()
 function put(pool,c,x,y,z,w,h,d,a=0,b=0,r=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(a,b,r);o.updateMatrix()
  pool.setMatrixAt(pool.count,o.matrix);pool.setColorAt(pool.count++,color.setHex(c))
 }
 // A warm break in the sky follows the route until the real ridge comes into view.
 const sky=new T.Mesh(new T.SphereGeometry(82,40,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{day:{value:0}},vertexShader:`varying vec3 ray;
   void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 ray;uniform float day;
   void main(){
    vec3 n=normalize(ray);float h=smoothstep(-.12,.49,n.y);
    float u=distance(n,normalize(vec3(.17,.21,-1.)));
    float bands=.025*sin(86.*n.y+4.*sin(n.x*8.))+.027*sin(n.y*47.-3.*cos(n.x*9.));
    vec3 c=mix(mix(vec3(.59,.185,.086),vec3(1.,.66,.36),day),mix(vec3(.028,.018,.086),vec3(.14,.34,.58),day),clamp(h+bands,0.,1.));
    c+=vec3(1.,.47,.18)*exp(-u*6.)+vec3(1.,.94,.64)*(1.-smoothstep(.048,.052,u));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}))
 scene.add(sky)
 const distant=new T.Group();scene.add(distant)
 // Continuous ridgelines, with a warmer far layer and a dark broken silhouette nearby.
 for(let layer=0;layer<3;layer++){
  const data=[],idx=[],colors=[]
  const rock=new T.Color()
  for(let j=0;j<=320;j++){
   const a=j*PI/160
   const h=1.6+layer*1.54+sin(a*7+layer*12)*2.68+1.83*cos(14*a+layer*8)+cos(29*a)*.84+.42*sin(73*a)
   for(let k=0;k<5;k++){
    const r=31+layer*11-2.6*k+1.85*cos(a*31+k)
    data.push(sin(a)*r,h-2.5*k*k,cos(a)*r)
    rock.setHex([0x3d354d,0x815668,0xb17472][layer]).multiplyScalar((1+.18*sin(a*22+layer))*(1+.07*k))
    colors.push(rock.r,rock.g,rock.b)
    if(k&&j){const i=j*5+k;idx.push(i-6,i-1,i,i-6,i,i-5)}
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx)
  distant.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})))
 }
 const ridge=new T.Group();scene.add(ridge)
 const houses=pool(box,new T.MeshLambertMaterial(),1800,ridge)
 const roofs=pool(new T.ConeGeometry(1,1,4),new T.MeshLambertMaterial(),140,ridge)
 const pine=new T.ConeGeometry(1,1,26,3, true)
 const pos=pine.attributes.position
 for(let i=0;i<pos.count;i++){
  const r=.78+.22*cos(i%27*PI)
  pos.setXYZ(i,pos.getX(i)*r,pos.getY(i)+.09*sin((i%27)*6.1),pos.getZ(i)*r)
 }
 pine.computeVertexNormals()
 const woods=pool(pine,new T.MeshLambertMaterial(),720,ridge)
 const lamps=pool(box,new T.MeshBasicMaterial(),524,ridge)
 for(let j=0;j<95;j++){
  const x=sin(j*37)*21,z=-8-(j*13%31),y=-4.48+.78*cos(j*3.7)
  const h=j===0?9.8:1.7+.81*cos(j)
  put(houses,j%2?0xba8153:0xd6a971,x,y,z,2,h,1.76)
  for(const side of [-1,1]){
   put(houses,0x503237,x+side*.92,y,z+.89,.126,h,.126)
   put(houses,0x523333,x+side*.49,y+h/2-.43,z+.93,.55,.76,.08)
   put(lamps,0xffdaa3,x+side*.49,y+h/2-.43,z+.98,.33,.53,.04)
  }
  put(houses,0x56363a,x,y+h/2,z,2.27,.17,2.05)
  put(houses,0x634347,x+.63,y+h/2+.92,z-.38,.32,1.53,.31)
  if(j===0){
   for(let k=1;k<6;k++){
    put(houses,0x59393a,x,y+h/2-k*1.17,z,2.21,.123,1.98)
    put(lamps,0xffd873,x,y+h/2-k*1.17-.57,z+.92,.25,.66,.09)
   }
   put(houses,0x704237,x,y+h/2+2,z,.09,2.53,.09)
   put(houses,0x9d2824,x+.41,y+h/2+3,z,.77,.47,.1)
  }
  put(roofs,0x713d34,x,y+h/2+.72,z,1.82,1.66,1.6,0,.785)

 }
 put(houses,0x615044,0,-8.16,-24,55,6,42)
 for(let j=0;j<190;j++){
  const x=(5.56+abs(sin(j*8.3))*15)*(j%2?1:-1),z=32-j*13%68
  const h=3.5+2.26*sin(j*42.2),y=z<0?-5.5:0
  put(houses,0x51373a,x,y+h*.32,z,.29,h,.3)
  for(let i=0;i<3;i++)put(woods,[0x30293b,0x374449,0x4c6055][i],x,y+h*(.51+i*.245),z,h*(.37-i*.072),h*.78,h*(.41-i*.07),0,j)
 }
 const light=new T.PointLight(0xff9c51,19,7);scene.add(light)
 return (s,sun)=>{
  hall(s,sun)
  const {p}=s,day=1-ease(p.z,14,105)
  ridge.visible=p.z<72&&s.phase!=='pull'
  sky.position.set(p.x,0,p.z);sky.material.uniforms.day.value=day
  distant.position.z=max(0,p.z-6)
  light.position.set(center(p.z-5)+1,2.4,p.z-5)
  for(const a of pieces)a.count=0
  for(let z=max(1,Math.floor(p.z)-42);z<=min(519,Math.floor(p.z)+17);z++){
   if(seam(z))continue
   const x=center(z),w=width(z),side=half(z)
   const end=s.rescued?77:s.front
   const u=max(0,z-end)*.23
   if(u>1.3)continue
   const drop=u*u*10
   if(z>=36&&z%6===2&&!side&&u<=.02){
    for(const k of [-1,1]){
     for(const r of [.83,1.12])put(inlay,0xa36f3f,x+k*r,.017,z,.052,.022,1.49,0,k*.51)
     put(strips,0xffc76c,x+k*1.46,.055,z,.105,.043,.23)
    }
   }
   for(let j=-2;j<2;j++){
    if(side&&side*(j+.5)>0)continue
    const X=x+(j+.5)*w/2
    put(floor,z<36?0xdec08d:j===-1||j===0?0xa39aa4:0x6d6274,X,-.38-drop,z,w/2+.025,.76,1.012,u*.8,0,u*sin(j))
   }
   if(z<36)continue
   for(const k of [-1,1]){
    if(side===k||u>.12)continue
    const dx=x+k*w
    put(inlay,0x544354,dx,.16,z,.39,.36,1.01)
    put(inlay,0xc58d50,dx-k*.29,.042,z,.07,.04,1.04)
    put(inlay,0xc88b4a,x+k*1.48,.018,z,.056,.02,1.04,0,(center(z+1)-center(z-1))*.5)
    if(z%4===0){
     for(const h of [.39,.84])put(inlay,0xb87947,dx,h,z,.67,.066,.68)
     put(inlay,0x4f3142,dx,1.1,z,.43,.23,.43,0,.785)
     put(strips,0xffaf48,dx,1.34,z,.115,.24,.115)
     put(inlay,0x554051,dx,.47,z,.58,1,.6)
     put(inlay,0xcb8745,dx,.96,z,.67,.14,.7)
     put(strips,0xffe699,dx,1.42,z,.091,.23,.091)
    }
   }
   if(z%5===0){
    const X=x-side*1.96
    for(const k of [-1,1])put(inlay,0xefbb6f,X+k*.26,.023,z,.58,.024,.075,0,-k*.59)
   }
  }
  // Fractured masonry tumbles in place instead of shifting when a chunk changes.
  for(let j=0;j<108;j++){
   const z=p.z-34+((j*17-p.z)%51+51)%51,a=s.time*.65+j*7.19,t=a%1
   const scale=.042+.249*abs(sin(j*2.1))
   if(z<44)continue
   put(falling,j%2?0x695365:0x765b5a,center(z)+(j%2?1:-1)*(width(z)+.82+sin(a)),11-t*t*22,z,scale,scale*1.46,scale*.76,t*6,a)
  }
  for(const a of pieces){
   a.instanceMatrix.needsUpdate=true
   if(a.instanceColor)a.instanceColor.needsUpdate=true
  }
 }
}
