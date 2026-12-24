import * as T from 'three'
import {length,wall,wide as widths} from './threshold-route.mjs'
const {PI,sin,cos,abs,min,max,hypot,sign}=Math
const {smoothstep,lerp}=T.MathUtils
const hash=(a,b)=>{const n=sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}

// The six places between chapters. u is sideways, y is up and z runs from the far opening (0)
// back to the near one (13). Between them the room is as wide as `wide`. Everything nearer to
// the middle than `wall` stays free, because the player and the camera move there.
export const near=1.05,back=length-near           // inner faces of the two end walls
export const rooms=[
 {up:9.4,rough:true,stone:0x8d9c8c,ambient:[.3,.36,.34],lights:[[-3.3,1.9,3.6,0xffa04a,1],[3.3,1.9,9.2,0xffa04a,1],[0,8.5,6.4,0xc4f0e2,9]]},
 {up:6.6,rough:true,stone:0x7f929e,ambient:[.1,.13,.18],lights:[[-4.3,.5,3.7,0x46e2ff,2.2],[4.5,.6,8.3,0x46e2ff,2.2],[4.2,1.1,3,0xb07cff,1.5],[-4.4,1,9.4,0xb07cff,1.5],[0,5.4,6.4,0x9fd8ff,1.2]]},
 {up:9,stone:0x8b8494,ambient:[.15,.14,.2],lights:[[-2.95,1.7,2.2,0xffa766,1.0],[2.95,1.7,2.2,0xffa766,1.0],[-2.95,1.7,6.5,0xffa766,1.0],[2.95,1.7,6.5,0xffa766,1.0],[-2.95,1.7,10.8,0xffa766,1.0],[2.95,1.7,10.8,0xffa766,1.0],[0,8.4,6.5,0x7fa4ff,3]]},
 {up:8,stone:0x8388a0,ambient:[.16,.18,.28],lights:[[-3.4,2.6,3,0x8fdcff,1.6],[3.4,2.6,6.5,0x8fdcff,1.6],[-3.4,2.6,10,0x8fdcff,1.6],[0,7,6.5,0xb9a2ff,3]]},
 {up:8.6,stone:0x8f879c,ambient:[.24,.2,.36],lights:[[-3.1,1.5,3.1,0x8fdcff,1.1],[3.1,1.5,3.1,0x8fdcff,1.1],[-3.1,1.5,9.9,0x8fdcff,1.1],[3.1,1.5,9.9,0x8fdcff,1.1],[-4,8,1.5,0xffb27a,7]]},
 {up:7.6,stone:0x9c9296,ambient:[.34,.29,.38],lights:[[3.2,1.4,3.4,0xffa766,.8],[-3.2,1.4,9.4,0xffa766,.8],[5,6,-1,0xffc49a,13]]}
]
// Every sky is computed from the direction of view, so it never moves against the player.
const skies={
 0:`vec3 c=mix(vec3(.23,.42,.38),vec3(.74,.93,.80),smoothstep(-.1,.9,d.y));
  c+=.10*fbm(d.xz/(d.y+.35)*2.4+time*.02);`,
 3:`vec3 c=mix(vec3(.035,.045,.13),vec3(.10,.08,.27),smoothstep(-.4,.9,d.y));
  c+=vec3(.10,.13,.34)*pow(fbm(d.xz/(abs(d.y)+.3)*1.8+7.),2.);c+=stars(d,46.)*.9;`,
 4:`vec3 e=normalize(vec3(-.68,.17,-.71));float a=acos(clamp(dot(d,e),-1.,1.));
  vec3 c=mix(vec3(.052,.026,.115),vec3(.018,.016,.075),smoothstep(-.35,.7,d.y));
  float n=fbm(vec2(atan(d.x,-d.z)*2.6,d.y*3.4)+vec2(time*.008,0.));
  c+=vec3(.30,.11,.40)*pow(n,3.)*1.5+vec3(.42,.16,.20)*exp(-abs(d.y+.05)*7.)*.35;
  c+=stars(d,60.)*smoothstep(.19,.27,a);
  float ray=.72+.28*sin(atan(d.y-e.y,d.x-e.x)*11.+sin(time*.21)*2.);
  c+=vec3(1.,.62,.36)*(exp(-max(0.,a-.155)*13.)*.95*ray+exp(-abs(a-.158)*150.)*1.8);
  c=mix(vec3(.012,.008,.03),c,smoothstep(.145,.153,a));`,
 5:`float h=d.y,w=atan(d.x,-d.z);vec3 e=normalize(vec3(.64,.13,-.75));float s=max(0.,dot(d,e));
  vec3 c=mix(vec3(.93,.46,.27),vec3(.42,.22,.42),smoothstep(0.,.42,h));c=mix(c,vec3(.13,.10,.27),smoothstep(.3,.95,h));
  float n=fbm(vec2(w*2.2+time*.006,h*9.));
  c=mix(c,vec3(1.,.66,.44),smoothstep(.45,.85,n)*smoothstep(-.02,.1,h)*(1.-smoothstep(.2,.6,h))*.75);
  c+=vec3(1.,.70,.36)*(pow(s,26.)*.75+smoothstep(.9965,.998,s)*1.2);
  float m=.075+.12*fbm(vec2(w*3.1,3.))+.05*fbm(vec2(w*11.,8.)),f=-.03+.13*fbm(vec2(w*4.3+3.,5.));
  c=mix(c,vec3(.44,.24,.36),smoothstep(m+.004,m-.004,h));c=mix(c,vec3(.23,.13,.25),smoothstep(f+.004,f-.004,h));
  c=mix(c,vec3(.52,.28,.33),smoothstep(-.12,-.5,h));`
}
const noise=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
 float fbm(vec2 p){return .55*vn(p)+.3*vn(p*2.1+3.)+.15*vn(p*4.3+9.);}
 float stars(vec3 d,float k){vec3 a=abs(d);vec2 p=(a.y>a.x&&a.y>a.z?d.xz/a.y:a.x>a.z?d.yz/a.x+3.:d.xy/a.z+7.)*k*.5;vec2 i=floor(p);float r=h2(i);
  return r>.93?smoothstep(.2,.0,length(fract(p)-.5)-.04*r)*(.55+.45*sin(time*1.7+r*400.)):0.;}`
const live=(material)=>o=>{o.onBeforeRender=()=>{material.uniforms.time.value=performance.now()/1000%4096};return o}
function shader(vertex,fragment,more={}){
 return new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:'uniform float time;'+vertex,fragmentShader:'uniform float time;'+noise+fragment.replace(/}$/,'\n#include <colorspace_fragment>\n}'),...more})
}

// `kit` comes from threshold.js: stone(), road() and flat() take a geometry and bake its light.
export function room(i,kit,shade){
 const {stone,road,flat,profile,doorway,group}=kit,{up}=rooms[i],wide=widths[i],mid=length/2,deep=back-near
 const add=(geo,mat,run=true)=>{const o=new T.Mesh(geo,mat);if(run)live(mat)(o);group.add(o);return o}
 const halo=(x,y,z,color,size,opacity=.36)=>{
  const s=new T.Sprite(new T.SpriteMaterial({map:shade,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity,fog:false,color}))
  s.position.set(x,y,z);s.scale.setScalar(size);group.add(s)
 }
 const both=f=>{for(const s of [-1,1])f(s)}
 // Panels with enough points to carry the baked light. fn moves each point.
 function sheet(a,b,na,nb,fn){
  const p=[],t=[]
  for(let k=0;k<na;k++)for(let n=0;n<nb;n++)for(const [e,f] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){
   const x=lerp(a[0],a[1],(k+e)/na),y=lerp(b[0],b[1],(n+f)/nb);p.push(...fn(x,y));t.push(x/3.1,y/3.1)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));return g
 }
 const flame=(x,y,z,color,size=1)=>{
  const c=new T.Color(color)
  flat(new T.OctahedronGeometry(1,1).scale(.11*size,.3*size,.11*size).translate(x,y,z),[c.r*.6+.6,c.g*.6+.45,c.b*.6+.3],true)
  halo(x,y,z,color,2*size)
 }
 const brazier=(x,z,color=0xff8c34,h=1.24)=>{
  stone(new T.CylinderGeometry(.2,.3,h,8).translate(x,h/2,z),.9)
  flat(new T.CylinderGeometry(.36,.2,.26,10).translate(x,h+.13,z),[.1,.075,.08])
  flame(x,h+.5,z,color,1.25)
 }
 const rock=(x,y,z,r,n,tint=1,flatten=1)=>stone(new T.DodecahedronGeometry(1,1).scale(r*(.8+.5*hash(n,1)),r*flatten*(.7+.5*hash(n,2)),r*(.8+.5*hash(n,3))).rotateY(n*1.7).translate(x,y,z),tint)
 function sky(top=up,down=-1){
  const m=shader('varying vec3 at;void main(){at=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   'varying vec3 at;uniform vec3 eye;void main(){vec3 d=normalize(at-eye);'+skies[i]+'gl_FragColor=vec4(c,1.);}',{side:T.BackSide})
  m.uniforms.eye={value:new T.Vector3()}
  const parts=[new T.BoxGeometry(2*wide,top-down,deep+.64,1,1,1).translate(0,(top+down)/2,mid)]
  // Leave out both ends of the box. Each gets a wall with a doorway instead.
  const g=parts[0],index=[...g.index.array];g.setIndex(index.slice(0,24))
  const o=new T.Mesh(g,m);o.renderOrder=-1
  const ends=[near-.32,back+.32].map((z,k)=>{
   const s=new T.Shape([[-wide,down],[wide,down],[wide,top],[-wide,top]].map(a=>new T.Vector2(...a)))
   s.holes.push(doorway(.02))
   const e=new T.Mesh(new T.ShapeGeometry(s,1).translate(0,0,z),k?m:Object.assign(m.clone(),{side:T.FrontSide}));e.renderOrder=-1;return e
  })
  for(const q of [o,...ends]){
   group.add(q)
   q.onBeforeRender=(_,__,camera)=>{q.material.uniforms.time.value=performance.now()/1000%4096;q.worldToLocal(q.material.uniforms.eye.value.setFromMatrixPosition(camera.matrixWorld));q.material.uniformsNeedUpdate=true}
  }
 }
 // The two end walls. A ragged top lets the sky show above them.
 function gables(height,ragged=0,half=wide,tint=1,foot=-1){
  for(const z of [near,back]){
   const pts=[[-half,foot],[half,foot]],n=ragged?14:1
   for(let k=0;k<=n;k++){const x=half-2*half*k/n;pts.push([x,height-ragged*hash(k,z)-(ragged?max(0,abs(x)-3.4)*ragged*.75:0)])}
   const s=new T.Shape(pts.map(a=>new T.Vector2(...a)));s.holes.push(doorway(-.01))
   stone(new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false,curveSegments:1}).translate(0,0,z===near?z-.3:z),tint,2)
  }
 }
 const shaft=(x,y,z,w,h,lean,color,power)=>{
  const g=new T.PlaneGeometry(w,h,1,6).translate(0,h/2,0),p=g.attributes.position,c=[]
  for(let k=0;k<p.count;k++){const u=p.getY(k)/h,f=power*u*(1-.25*u);p.setX(k,p.getX(k)*(1.35-.6*u)+lean*(u-.5));c.push(color[0]*f,color[1]*f,color[2]*f)}
  g.translate(x,y,z);g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  const m=new T.MeshBasicMaterial({vertexColors:true,map:shade,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false})
  add(g,m,false)
 }
 // Small lights in the air: fireflies, dust, embers.
 function motes(count,color,size,rise,box){
  const p=[],r=[]
  for(let k=0;k<count;k++){p.push(lerp(-box[0],box[0],hash(k,1)),lerp(box[1],box[2],hash(k,2)),lerp(near+.3,back-.3,hash(k,3)));r.push(hash(k,4))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('r',new T.Float32BufferAttribute(r,1))
  const m=shader(`attribute float r;varying float a;void main(){vec3 q=position;float h=${(box[2]-box[1]).toFixed(2)};
   float u=fract((q.y-(${box[1].toFixed(2)}))/h+time*${rise.toFixed(3)}*(.6+r));q.y=${box[1].toFixed(2)}+u*h;q.x+=sin(time*(.4+r)+r*40.)*.35;q.z+=cos(time*(.3+r)+r*70.)*.3;
   a=smoothstep(0.,.12,u)*smoothstep(1.,.8,u)*(.55+.45*sin(time*(1.4+r*2.)+r*90.));vec4 v=modelViewMatrix*vec4(q,1.);gl_PointSize=${(size*560).toFixed(1)}*(.6+r*.8)/max(.4,-v.z);gl_Position=projectionMatrix*v;}`,
   `varying float a;void main(){float k=smoothstep(.5,.0,length(gl_PointCoord-.5));gl_FragColor=vec4(vec3(${color.join(',')})*k*k*a,1.);}`,
   {transparent:true,blending:T.AdditiveBlending,depthWrite:false})
  const o=new T.Points(g,m);o.frustumCulled=false;group.add(live(m)(o))
 }
 const makers=[
 // Under the great roots. A narrow ravine, open above, between the pass and the forest.
 ()=>{
  sky(14,-1)
  road(sheet([-wall-.5,wall+.5],[near-.1,back+.1],22,40,(x,z)=>[x,.022,z]))
  const lean=y=>3+.30*y-.012*y*y
  both(s=>{
   stone(sheet([near-.1,back+.1],[-.4,12],26,22,(z,y)=>{
    const u=lean(max(0,y))+.85*(hash(Math.round(z*2.4),Math.round(y*1.8))-.25)*smoothstep(y,.2,1.6)+.4*sin(z*1.1+s)
    return [s*max(wall+.14,u),y,z]
   }),1.1)
   // Moss and earth where the wall meets the path.
   for(let k=0;k<26;k++){const z=near+.3+k*.4;rock(s*(wall+.2+.25*hash(k,s+4)),.02,z,.2+.26*hash(k,s+8),k,.9,.7)}
   for(let k=0;k<34;k++){
    const z=near+.3+deep*hash(k,s+21),y=k<18?.05:1.4+6*hash(k,s+22),x=s*(k<18?wall+.25+.35*hash(k,3):lean(y)-.05)
    for(let j=0;j<7;j++){
     const a=j*.9+k,r=.34+.3*hash(k,j),g=new T.PlaneGeometry(.13,r,1,2).translate(0,r/2,0),p=g.attributes.position
     for(let n=0;n<p.count;n++){const u=p.getY(n)/r;p.setX(n,p.getX(n)*(1.1-u));p.setZ(n,u*u*.2)}
     g.rotateX(.75).rotateY(a).translate(x,y,z);flat(g,[.22+.1*hash(k,j),.46+.16*hash(j,k),.2])
    }
   }
  })
  // Giant roots cross overhead and run down both sides.
  for(let k=0;k<7;k++){
   const z=near+.9+k*1.5,s=k%2?1:-1,h=5+1.8*hash(k,6),r=.24+.22*hash(k,7)
   const path=new T.CatmullRomCurve3([[-s*(lean(h+2)+.3),h+2.2,z-.8],[-s*2.2,h+.5,z-.2],[0,h-.25+.4*hash(k,8),z],[s*2.3,h-1.2,z+.5],[s*(wall+.35),2.1,z+.8],[s*(wall+.45),-.3,z+1.1+.5*hash(k,9)]].map(a=>new T.Vector3(...a)))
   const g=new T.TubeGeometry(path,26,r,8),p=g.attributes.position,c=new T.Vector3()
   for(let n=0;n<p.count;n++){path.getPointAt(min(1,Math.floor(n/9)/26),c);const f=.72+.5*hash(n%9%8,k)+.25*sin(n/9);p.setXYZ(n,c.x+(p.getX(n)-c.x)*f,c.y+(p.getY(n)-c.y)*f,c.z+(p.getZ(n)-c.z)*f)}
   flat(g,(x,y,Z,nx,ny)=>{const m=smoothstep(ny,.25,.8);const f=.55+.95*hash(Math.round(x*11),Math.round(Z*11));return [(.15-.06*m)*f,(.095+.085*m)*f,.055*f]})
   // Vines hang from each root.
   for(let j=0;j<5;j++){
    const at=path.getPointAt(.12+.11*j),l=.7+1.5*hash(k,j+30),low=max(3.05,at.y-l)
    if(low>at.y-.4)continue
    flat(new T.PlaneGeometry(.035,at.y-low,1,4).translate(at.x,(at.y+low)/2,at.z),[.2,.36,.18])
    for(let n=0;n<6;n++){const y=lerp(low,at.y,n/6);flat(new T.PlaneGeometry(.17,.22).rotateZ(n*2).rotateY(n*1.3+k).translate(at.x+.06*(n%2?1:-1),y,at.z),[.26,.5+.1*hash(n,k),.2])}
   }
  }
  for(const [x,z] of [[-3.05,3.6],[3.05,9.2]]){
   flat(new T.CylinderGeometry(.05,.07,1.9,6).translate(x,.95,z),[.2,.13,.09]);flat(new T.BoxGeometry(.26,.34,.26).translate(x,1.98,z),[1,.62,.24],true);flat(new T.ConeGeometry(.25,.18,4).rotateY(PI/4).translate(x,2.24,z),[.14,.09,.07]);halo(x,1.98,z,0xffa04a,2)
  }
  // Pale mushrooms light the darker corners.
  for(let k=0;k<16;k++){const s=k%2?1:-1,z=near+.6+k*.64,x=s*(wall+.16+.2*hash(k,41)),h=.12+.16*hash(k,42)
   flat(new T.CylinderGeometry(.018,.03,h,5).translate(x,.1+h/2,z),[.5,.62,.58]);flat(new T.SphereGeometry(.07+.05*hash(k,43),7,4,0,PI*2,0,PI/2).translate(x,.1+h,z),[.42,.95,.86],true)}
  for(let k=0;k<4;k++)shaft(-1.4+k*.9,.2,2.6+k*2.4,1.5,8.5,1.8,[.62,.86,.7],.3)
  gables(11.5,2.4,6.4,1.05);motes(46,[.75,1,.5],.05,.02,[2.9,.3,4.6])
 },
 // Behind the waterfall. A flooded cave lit by crystals.
 ()=>{
  road(sheet([-wall-.12,wall+.12],[near-.1,back+.1],20,40,(x,z)=>[x,.022,z]))
  stone(sheet([0,PI],[near-.1,back+.1],34,26,(a,z)=>{
   const b=.9*(hash(Math.round(a*9),Math.round(z*2))-.4)*sin(a)+.3*sin(a*5+z)
   return [(wide-.3+b*.6)*cos(a),-1.1+(up+.7-b)*max(0,sin(a))**.8,z]
  }),1.1)
  both(s=>{
   for(let k=0;k<30;k++){const z=near+.2+k*.36;rock(s*(wall+.24+.14*hash(k,s+3)),-.18,z,.32+.12*hash(k,s+9),k,1.05,.8)}
   for(let k=0;k<9;k++){const z=near+.7+k*1.12,x=s*(4.2+1.5*hash(k,s+12)),h=.6+1.7*hash(k,s+13);stone(new T.ConeGeometry(.2+.2*hash(k,14),h,7,3).translate(x,-.6+h/2,z),1.1)}
  })
  for(let k=0;k<44;k++){
   const x=lerp(-4.6,4.6,hash(k,51)),z=lerp(near+.3,back-.3,hash(k,52)),ceil=-1.1+(up+.2)*sin(Math.acos(min(1,abs(x)/(wide-.3))))**.8,h=min(ceil-(abs(x)<3?4.1:2),.5+1.7*hash(k,53))
   if(h>.25)stone(new T.ConeGeometry(.09+.13*h,h,6,3).rotateX(PI).translate(x,ceil-h/2+.1,z),1.1)
  }
  const gems=[[-4.3,-.45,3.7,0x46e2ff],[4.5,-.45,8.3,0x46e2ff],[4.2,-.4,3,0xb07cff],[-4.4,-.4,9.4,0xb07cff],[-5,2.7,6.2,0x46e2ff],[5,3,5.6,0xb07cff]]
  gems.forEach(([x,y,z,color],n)=>{
   const c=new T.Color(color)
   for(let j=0;j<8;j++){
    const h=.5+1.15*hash(n,j),r=.08+.09*hash(j,n),a=j*2.4,g=new T.CylinderGeometry(r*.75,r,h,5,1).translate(0,h/2,0)
    const tip=new T.ConeGeometry(r*.75,r*2.2,5).translate(0,h+r*1.1,0)
    for(const q of [g,tip])flat(q.rotateX(.28+.5*hash(j,n+5)*(j?1:0)).rotateY(a).rotateZ(y>1?sign(x)*1.1:0).translate(x,y,z),(X,Y,Z,nx,ny)=>{const f=.5+.5*max(0,ny)+.35*abs(nx);return [c.r*f+.12,c.g*f+.12,c.b*f+.12]},true)
   }
   halo(x,y+.6,z,color,3.4,.42)
  })
  // Still water on both sides, with light moving over it, and thin falls along the walls.
  const m=shader('varying vec3 at;varying vec3 v;void main(){at=position;vec4 w=modelViewMatrix*vec4(position,1.);v=-w.xyz;gl_Position=projectionMatrix*w;}',
   `varying vec3 at;varying vec3 v;void main(){vec2 p=at.xz*1.15;float a=vn(p*1.7+vec2(time*.35,time*.2)),b=vn(p*1.7-vec2(time*.26,-time*.31)+5.);
    float line=pow(1.-abs(a-b),9.);float edge=smoothstep(3.6,2.95,abs(at.x));vec3 c=mix(vec3(.012,.085,.125),vec3(.05,.33,.42),a*b+.25*edge);
    c+=vec3(.30,.80,.90)*line*.42+vec3(.5,.9,1.)*edge*smoothstep(.55,.8,b)*.4;gl_FragColor=vec4(c,1.);}`)
  add(new T.PlaneGeometry(2*wide,deep).rotateX(-PI/2).translate(0,-.42,mid),m)
  const fall=shader('varying vec2 t;void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   `varying vec2 t;void main(){float n=vn(vec2(t.x*13.,t.y*3.4+time*2.3))*.6+vn(vec2(t.x*31.,t.y*7.+time*3.4))*.4;float k=smoothstep(0.,.24,t.x)*smoothstep(1.,.76,t.x)*smoothstep(1.,.85,t.y);
    gl_FragColor=vec4(vec3(.46,.86,.98)*(.25+n*n*1.3)*k,1.);}`,{transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
  const falls=[]
  for(const [x,z,w] of [[-4.9,6.3,1.6],[4.9,5.6,1.3],[4.7,10.4,1]])add(new T.PlaneGeometry(w,5.4,1,1).rotateY(-sign(x)*PI/2).translate(x,2.1,z),fall)
  gables(up+1,0,wide,1,-1.3);motes(40,[.45,.95,1],.035,.012,[4.4,.2,4.4])
 },
 // The hall of the old kings. Pillars, stone guards and fire on the way down to the prison.
 ()=>{
  road(sheet([-wide,wide],[near-.1,back+.1],26,40,(x,z)=>[x,.022,z]))
  both(s=>stone(sheet([near-.1,back+.1],[-.1,6.4],30,18,(z,y)=>[s*wide,y,z]),.95))
  stone(sheet([0,PI],[near-.1,back+.1],18,24,(a,z)=>[wide*cos(a),6.3+2.6*sin(a),z]),.95)
  for(let k=0;k<4;k++){
   const z=near+.95+k*2.98
   both(s=>{
    const x=s*3.42
    stone(new T.BoxGeometry(.98,.5,.98,3,2,3).translate(x,.25,z),1.2);stone(new T.CylinderGeometry(.36,.42,5.1,10,9).translate(x,3.05,z),1.15)
    for(let j=0;j<8;j++){const a=j*PI/4;stone(new T.BoxGeometry(.09,5,.09,1,8,1).translate(x+.4*cos(a),3.05,z+.4*sin(a)),1.3)}
    stone(new T.BoxGeometry(1.02,.34,1.02,2,1,2).translate(x,5.75,z),1.3);flat(new T.CylinderGeometry(.47,.47,.1,12).translate(x,5.5,z),[.62,.42,.17])
   })
   const rib=new T.Shape();for(let j=0;j<=16;j++){const a=PI*j/16;rib[j?'lineTo':'moveTo'](3.9*cos(a),5.9+2.9*sin(a))}
   for(let j=16;j>=0;j--){const a=PI*j/16;rib.lineTo(3.4*cos(a),5.9+2.4*sin(a))}
   stone(new T.ExtrudeGeometry(rib,{depth:.5,bevelEnabled:false,curveSegments:1}).translate(0,0,z-.25),1.3)
  }
  for(let k=0;k<3;k++)both(s=>{
   // A hooded guard of stone rests both hands on a long sword.
   const z=near+2.44+k*2.98,x=s*3.5,fold=[[.52,0],[.47,.5],[.38,1.15],[.36,1.62],[.42,2],[.3,2.24],[.13,2.36]]
   const robe=new T.LatheGeometry(fold.map(a=>new T.Vector2(...a)),20),p=robe.attributes.position
   for(let n=0;n<p.count;n++){const a=Math.atan2(p.getZ(n),p.getX(n)),f=1+.1*sin(a*9)*(1-p.getY(n)/2.6);p.setX(n,p.getX(n)*f*.8);p.setZ(n,p.getZ(n)*f)}
   const turn=g=>g.rotateY(0).translate(x,.55,z),tint=1.35
   stone(new T.BoxGeometry(.88,.56,1.2,2,2,3).translate(x,.28,z),1.2);stone(turn(robe),tint)
   stone(turn(new T.SphereGeometry(.23,10,8).scale(.92,1.22,1).translate(0,2.5,0)),tint);flat(turn(new T.SphereGeometry(.17,8,6).scale(.7,1.1,.9).translate(-s*.1,2.48,0)),[.012,.01,.018])
   both(t=>{stone(turn(new T.SphereGeometry(.2,8,6).translate(0,2.02,t*.4)),tint);stone(turn(new T.CylinderGeometry(.11,.15,.95,8).rotateX(t*.45).rotateZ(-s*.42).translate(-s*.2,1.62,t*.26)),tint)})
   stone(turn(new T.BoxGeometry(.05,1.36,.15,1,5,1).translate(-s*.5,.68,0)),1.7);flat(turn(new T.BoxGeometry(.08,.07,.5).translate(-s*.5,1.38,0)),[.55,.37,.15]);flat(turn(new T.BoxGeometry(.07,.32,.07).translate(-s*.5,1.55,0)),[.3,.2,.1])
   // High windows between the ribs.
   flat(new T.PlaneGeometry(.55,1.9).rotateY(-s*PI/2).translate(s*(wide-.03),5.3,z),[.34,.48,.86],true);shaft(s*2.2,.3,z,.8,5.6,s*2.6,[.35,.48,.9],.22)
  })
  both(s=>{for(const z of [2.2,6.5,10.8].map(z=>min(back-.35,max(near+.35,z-.02))))if(abs(z-6.5)<1)halo(s*3,1.9,z,0xff8c34,.01)})
  for(let k=0;k<4;k++)both(s=>{const z=near+.95+k*2.98;flat(new T.CylinderGeometry(.2,.09,.2,8).translate(s*2.92,1.75,z),[.09,.07,.07]);flat(new T.BoxGeometry(.3,.06,.06).translate(s*3.02,1.66,z),[.09,.07,.07]);flame(s*2.92,2.02,z,0xff8c34)})
  // A worn carpet leads the way.
  road(sheet([-.95,.95],[near+.2,back-.2],4,30,(x,z)=>[x,.034,z]),[.95,.3,.3]);both(s=>flat(sheet([.95,1.03],[near+.2,back-.2],1,1,(x,z)=>[s>0?x:-x,.036,z]),[.5,.34,.13]))
  gables(9.2,0,wide,1);motes(30,[1,.72,.4],.022,.02,[2.8,.3,5.5])
 },
 // Between the mirrors. Tall panes of crystal, open to a cold sky.
 ()=>{
  sky(12,-1)
  road(sheet([-wide,wide],[near-.1,back+.1],26,40,(x,z)=>[x,.022,z]),[.72,.8,1.1])
  const glass=shader('varying vec3 at;varying vec3 n;varying vec3 w;varying vec2 t;void main(){at=position;t=uv;n=normal;w=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   `varying vec3 at;varying vec3 n;varying vec3 w;varying vec2 t;void main(){vec3 v=normalize(w),m=normalize(n);if(dot(v,m)<0.)m=-m;vec3 r=reflect(-v,m);float f=pow(1.-max(0.,dot(v,m)),2.4);
    vec3 c=mix(vec3(.012,.026,.085),vec3(.085,.17,.38),smoothstep(-.35,.9,r.y));
    float s=fbm(vec2(r.z*4.+at.y*.35,r.y*3.+at.z*.5));c+=vec3(.42,.66,1.)*smoothstep(.56,.74,s)*.22;
    // The lamps and the path return in the glass.
    for(int k=0;k<4;k++){vec3 q=vec3(-sign(at.x)*3.15,2.5,2.3+float(k)*2.8)-at;float d=length(cross(q,r));c+=vec3(.55,.86,1.)*(.012/(.012+d*d))*step(0.,dot(q,r));}
    c+=vec3(.36,.30,.70)*f*.4;float b=min(min(t.x,1.-t.x)*5.,min(t.y,1.-t.y)*16.);c+=vec3(.45,.7,1.)*smoothstep(.16,.0,b)*.6;gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide})
  for(let k=0;k<6;k++)both(s=>{
   const z=near+.95+k*1.8,x=s*(3.35+.25*(k%2)),h=5.2+1.9*hash(k,s+60),a=s*(k%2?.24:-.18)
   const shape=new T.Shape([[-.74,.25],[.74,.25],[.8,h-.7],[.15*s,h],[-.8,h-1.1]].map(q=>new T.Vector2(...q)))
   const pane=new T.ShapeGeometry(shape),t=pane.attributes.uv;for(let n=0;n<t.count;n++)t.setXY(n,(t.getX(n)+.8)/1.6,t.getY(n)/h)
   const face=g=>g.rotateY(-s*PI/2+a).translate(x,0,z)
   pane.computeVertexNormals();add(face(pane),glass)
   const frame=new T.Shape([[-.86,.1],[.86,.1],[.93,h-.62],[.17*s,h+.18],[-.93,h-1.02]].map(q=>new T.Vector2(...q)));frame.holes.push(new T.Path(shape.getPoints()))
   flat(face(new T.ExtrudeGeometry(frame,{depth:.12,bevelEnabled:false}).translate(0,0,-.06)),(X,Y,Z,nx,ny)=>{const g=.5+.4*max(0,ny)+.3*abs(nx);return [.62*g,.38*g,.12*g]})
   stone(new T.BoxGeometry(.55,.3,1.72,1,1,3).translate(x,.15,z),1.3)
  })
  both(s=>stone(sheet([near-.1,back+.1],[-.1,3.6],24,8,(z,y)=>[s*(wide-.1),y-.7*hash(Math.round(z),3)*smoothstep(y,2,3.6),z]),.8))
  for(let k=0;k<4;k++)both(s=>{const z=2.3+k*2.8,x=s*3.12;flat(new T.CylinderGeometry(.025,.04,2.2,6).translate(x,1.1,z),[.4,.3,.16]);flame(x,2.5,z,0x8fdcff,1.1)})
  // Gold lines in the floor and shards that turn in the air.
  for(const r of [1.5,2.2])flat(new T.RingGeometry(r,r+.055,6).rotateX(-PI/2).translate(0,.034,mid),[.52,.31,.09]);both(s=>flat(new T.PlaneGeometry(.055,deep-.4).rotateX(-PI/2).translate(s*2.45,.034,mid),[.52,.31,.09]))
  const pos=[],nor=[],piv=[],tuv=[]
  for(let k=0;k<34;k++){
   const c=[lerp(-4,4,hash(k,71)),4.7+3.4*hash(k,72),lerp(near+.4,back-.4,hash(k,73))]
   const g=new T.OctahedronGeometry(1,0).scale(.07+.1*hash(k,74),.24+.5*hash(k,75),.05+.05*hash(k,76)).rotateZ(hash(k,77)*2)
   g.computeVertexNormals();pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);tuv.push(...g.attributes.uv.array);for(let n=0;n<g.attributes.position.count;n++)piv.push(...c)
  }
  const shards=new T.BufferGeometry();shards.setAttribute('position',new T.Float32BufferAttribute(pos,3));shards.setAttribute('normal',new T.Float32BufferAttribute(nor,3));shards.setAttribute('pivot',new T.Float32BufferAttribute(piv,3))
  const ice=shader('attribute vec3 pivot;varying vec3 n;varying vec3 w;void main(){float a=time*(.25+fract(pivot.x*7.)*.5)+pivot.z*3.;mat3 q=mat3(cos(a),0.,sin(a),0.,1.,0.,-sin(a),0.,cos(a));vec3 p=q*position+pivot;p.y+=.16*sin(time*.7+pivot.z*5.);n=q*normal;w=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
   'varying vec3 n;varying vec3 w;void main(){vec3 v=normalize(w),m=normalize(n);float f=pow(1.-abs(dot(v,m)),2.);vec3 r=reflect(-v,m);gl_FragColor=vec4(mix(vec3(.10,.19,.42),vec3(.62,.88,1.),smoothstep(-.2,.9,r.y))+vec3(.4,.35,.7)*f,1.);}')
  add(shards,ice).frustumCulled=false
  gables(8.4,1.3,wide,1);motes(34,[.6,.85,1],.026,-.01,[3.2,.3,5.5])
 },
 // The bridge under the eclipse. Nothing but stars on either side.
 ()=>{
  sky(11,-9)
  const low=-9
  road(sheet([-wall-.3,wall+.3],[near-.1,back+.1],20,40,(x,z)=>[x,.022,z]))
  stone(new T.BoxGeometry(2*wall+.6,.7,deep,8,2,18).translate(0,-.34,mid),1)
  // Landings close the ends, where the floor of each place begins.
  for(const z of [near+.72,back-.72])stone(new T.BoxGeometry(2*wide-.2,5,1.5,14,6,2).translate(0,-2.51,z),.8)
  // Arches carry the bridge.
  for(let k=0;k<3;k++)both(s=>{const z=mid-2.7+k*2.7;stone(new T.CylinderGeometry(.34,.5,7,8,6).translate(s*2.4,-4.1,z),.7)})
  both(s=>{
   stone(new T.BoxGeometry(.3,.16,deep,1,1,26).translate(s*(wall+.2),.72,mid),1.5)
   for(let k=0;k<17;k++){const z=near+.35+k*.64;stone(new T.CylinderGeometry(.08,.11,.66,7,3).translate(s*(wall+.2),.34,z),1.4)}
   for(const z of [3.1,9.9]){stone(new T.BoxGeometry(.52,1.2,.52,2,4,2).translate(s*(wall+.3),.58,z),1.4);flat(new T.CylinderGeometry(.26,.14,.18,8).translate(s*(wall+.3),1.27,z),[.1,.08,.12]);flame(s*(wall+.3),1.56,z,0x8fdcff,1.1)}
  })
  // Three broken rings stand over the path.
  for(let k=0;k<3;k++){
   const z=2.9+k*3.6,r=3.75
   for(let j=0;j<30;j++){
    const a=-.42+(PI+.84)*j/29;if((j*7+k*11)%13===0&&j>5&&j<25)continue
    stone(new T.BoxGeometry(.5,.88,.62,2,2,2).rotateZ(a).translate((r+.05)*cos(a),1.35+(r+.05)*sin(a),z),1.25)
    if(j%2)flat(new T.BoxGeometry(.05,.3,.1).rotateZ(a).translate((r-.22)*cos(a),1.35+(r-.22)*sin(a),z),[.62,.36,.17],true)
   }
  }
  for(let k=0;k<16;k++){
   const s=k%2?1:-1,x=s*(5+2.9*hash(k,81)),y=-3+8*hash(k,82),z=lerp(near+1.8,back-1.8,hash(k,83)),r=.3+.8*hash(k,84)
   rock(x,y,z,r,k,.9,.65);stone(new T.ConeGeometry(r*.75,r*1.9,7,3).rotateX(PI).translate(x,y-r*.95,z),.7)
  }
  gables(6.1,.9,5.6,1.1,-4);motes(70,[.7,.55,1],.03,.012,[7.5,-3,7])
 },
 // The sunset terrace. What is left of the colonnade before the causeway falls.
 ()=>{
  sky(11,-9)
  road(sheet([-wall-1.5,wall+1.5],[near-.1,back+.1],24,40,(x,z)=>[x,.022,z]))
  stone(new T.BoxGeometry(2*wall+3,1.4,deep,10,3,18).translate(0,-.69,mid),1)
  for(const z of [near+.72,back-.72])stone(new T.BoxGeometry(2*wide-.2,5,1.5,14,6,2).translate(0,-2.51,z),.8)
  both(s=>{
   for(let k=0;k<5;k++){
    const z=near+1.05+k*2.2,x=s*3.55,h=[5.2,2.3,5.2,1.2,5.2][s>0?k:(k+3)%5]
    stone(new T.BoxGeometry(1.02,.36,1.02,3,1,3).translate(x,.18,z),1.15);stone(new T.CylinderGeometry(.35,.4,h,12,8).translate(x,.36+h/2,z),1.1)
    for(let j=0;j<10;j++){const a=j*PI/5;stone(new T.BoxGeometry(.07,h-.1,.07,1,7,1).translate(x+.38*cos(a),.36+h/2,z+.38*sin(a)),1.25)}
    if(h>5){stone(new T.CylinderGeometry(.56,.38,.3,12).translate(x,h+.5,z),1.3);stone(new T.BoxGeometry(1.1,.22,1.1).translate(x,h+.75,z),1.3)}
    else{rock(x,h+.36,z,.3,k+s,1.2,.5)}
   }
   // The beam over the pillars has fallen in the middle.
   for(const [z,l,a] of s>0?[[2.6,2.6,.02],[10.2,3,-.03]]:[[3.4,1.8,.05],[8.3,4,.02]])stone(new T.BoxGeometry(.82,.62,l,2,2,6).rotateX(a).translate(s*3.55,6.55,z),1.15)
   for(let k=0;k<13;k++){const z=near+.5+k*.84;if((k*5+(s>0?3:0))%7===0)continue;stone(new T.CylinderGeometry(.075,.1,.6,7,2).translate(s*4.12,.32,z),1.3);stone(new T.BoxGeometry(.26,.13,.86,1,1,2).translate(s*4.12,.68,z),1.35)}
   for(let k=0;k<12;k++)rock(s*(3.15+.75*hash(k,s+91)),.08,near+.6+deep*.9*hash(k,s+92),.1+.17*hash(k,93),k,1.2,.8)
   // Torn banners between the pillars that still stand.
   const z0=s>0?6.55:4.2
   flat(sheet([z0-.55,z0+.55],[2.9,5.5],8,10,(z,y)=>[s*3.55+.14*sin(z*4+y),y+(y<3.1?.5*hash(Math.round(z*7),2):0),z]),(x,y)=>y>5.3?[.5,.34,.14]:[.42,.075,.11])
  })
  // Drums of a broken pillar lie past the rail, close to the edge.
  for(const [x,z,a] of [[-5.6,4.4,.4],[5.7,8.8,1.1]])stone(new T.CylinderGeometry(.42,.42,1.5,12,3).rotateZ(PI/2).rotateY(a).translate(x,-.7,z),1.1)
  for(let k=0;k<12;k++){const s=k%2?1:-1,x=s*(6+2*hash(k,95)),y=-4+4.6*hash(k,96),z=lerp(near+1.8,back-1.8,hash(k,97)),r=.35+.7*hash(k,98);rock(x,y,z,r,k,.9,.7);stone(new T.ConeGeometry(r*.75,r*1.8,7,3).rotateX(PI).translate(x,y-r*.9,z),.7)}
  for(const [x,z] of [[3.15,3.4],[-3.15,9.4]])brazier(x,z,0xff8c34,.86)
  gables(5.9,.8,5.4,1,-4);motes(80,[1,.5,.18],.034,.05,[5,-1,7])
 }]
 makers[i]()
}
