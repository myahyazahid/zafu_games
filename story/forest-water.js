import * as T from 'three'
// Moving water: falls, the river and thin water over stone. One clock drives all of it.
const noise=`float hash(vec2 a){return fract(sin(dot(a,vec2(37.73,88.61)))*3642.71);}
 float noise(vec2 a){vec2 i=floor(a),w=fract(a);w=w*w*(3.-2.*w);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),w.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),w.x),w.y);}`
const fog=['#include <fog_pars_vertex>','#include <fog_vertex>','#include <fog_pars_fragment>','#include <fog_fragment>']
const uniforms=(timer,extra={})=>({...T.UniformsUtils.clone(T.UniformsLib.fog),timer,...extra})
// Ribbons of aerated spray share a scrolling turbulence field. `list` holds x, z, yaw, width, height and base.
export function cataracts(scene,shade,list,timer){
 const sheets=[],mat=new T.ShaderMaterial({
  uniforms:uniforms(timer),fog:true,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 p;\n${fog[0]}\n
   void main(){p=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;${'\n'+fog[1]+'\n'}}`,
  fragmentShader:`varying vec2 p;uniform float timer;\n${fog[2]}\n
   ${noise}
   void main(){
    float v=p.y+timer*.62,x=p.x+.02*sin(9.*v+13.*p.x)+.006*sin(31.*v);
    float w=noise(vec2(x*26.,v*5.4))*.75+noise(vec2(x*71.,v*17.))*.6,edge=.07+.09*noise(vec2(p.y*7.,3.));
    float a=smoothstep(0.,edge,p.x)*smoothstep(0.,edge,1.-p.x)*smoothstep(1.,.96,p.y);
    gl_FragColor=vec4(mix(vec3(.2,.42,.5),vec3(.78,.9,.94),w*.68),a*(.18+.62*w));
    ${'\n'+fog[3]+'\n'}
   }`})
 for(const [x,z,yaw,w=5,h=13,y=0] of list){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=yaw;scene.add(g);sheets.push(g)
  for(let i=0;i<2;i++){const m=new T.Mesh(new T.PlaneGeometry(w-i*1.1,h,1,1),mat);m.position.set(i*.23,h/2-.2,.3*i);m.rotation.x=-.05;m.renderOrder=2;g.add(m)}
  const mist=new T.SpriteMaterial({map:shade,depthWrite:false,opacity:.2,color:0xbfe2ee})
  for(let i=0;i<5;i++){const q=new T.Sprite(mist);q.scale.set(w*.9,2.6,1);q.position.set(sin(i*2.4)*w*.35,.7,.9+i*.3);g.add(q)}
 }
 return (p,t)=>{for(const g of sheets){g.visible=Math.abs(p.z-g.position.z)<46;if(g.visible)for(let i=2;i<7;i++)g.children[i].position.y=.8+.5*sin(t*1.1+i*1.32)}}
}
// `clearness` 0 is a deep river, 1 is a film of water that shows the stone below.
export function surface(timer,{clearness=0,flow=[1,0],scale=.5,tint=0x2d5963,sky=0x9fc4cf,foam=1}={}){
 return new T.ShaderMaterial({uniforms:uniforms(timer,{flow:{value:new T.Vector2(...flow)},tint:{value:new T.Color(tint)},sky:{value:new T.Color(sky)},k:{value:scale},see:{value:clearness},white:{value:foam},hit:{value:new T.Vector4(0,-99,0,9)}}),fog:true,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 at;varying float rim;attribute float shore;\n${fog[0]}\n
   void main(){at=(modelMatrix*vec4(position,1.)).xyz;rim=shore;vec4 mvPosition=viewMatrix*vec4(at,1.);gl_Position=projectionMatrix*mvPosition;${'\n'+fog[1]+'\n'}}`,
  fragmentShader:`varying vec3 at;varying float rim;uniform float timer,k,see,white;uniform vec2 flow;uniform vec3 tint,sky;uniform vec4 hit;\n${fog[2]}\n
   ${noise}
   float wave(vec2 q){return noise(q)+.5*noise(q*2.3+7.)+.25*noise(q*5.1-3.);}
   void main(){
    vec2 q=at.xz*k-flow*timer*.8;float e=.12,h=wave(q),d=length(at.xz-hit.xz);
    float ring=sin(d*9.-hit.w*14.)*exp(-d*.9)*exp(-hit.w*2.2);
    vec3 n=normalize(vec3((h-wave(q+vec2(e,0.)))*.55+ring*.25,1.,(h-wave(q+vec2(0.,e)))*.55)),v=normalize(cameraPosition-at);
    float f=.04+.96*pow(1.-max(0.,dot(n,v)),4.);
    vec3 c=mix(tint,sky,f);
    float shine=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.6,.5,-.35)))),60.);
    float fleck=noise(q*7.)*.5+noise(q*17.)*.5,w=white*smoothstep(1.02,1.5,h*.62+rim*rim*.55+fleck*.42)*.8;
    c+=vec3(1.,.82,.56)*shine*.8;c=mix(c,vec3(.82,.93,.95),w);
    gl_FragColor=vec4(c,clamp(mix(.94,.16+f*.75+shine,see)+w,0.,1.)*(1.-smoothstep(.96,1.,rim)*see));
    ${'\n'+fog[3]+'\n'}
   }`})
}
const {sin}=Math
