import * as T from 'three'

// Ribbons of aerated spray share a scrolling turbulence field.
export function cataracts(scene,shade){
 const timer={value:0},sheets=[]
 const mat=new T.ShaderMaterial({
  uniforms:{timer},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 p;
   void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p; uniform float timer;
   float hash(vec2 a){return fract(sin(dot(a,vec2(37.73,88.61)))*3642.71);}
   float noise(vec2 a){
    vec2 i=floor(a),w=fract(a);w=w*w*(3.-2.*w);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),w.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),w.x),w.y);
   }
   void main(){
    float v=p.y+timer*.85;
    float x=p.x+.027*sin(11.*v+13.*p.x)+.006*sin(34.*v);
    float w=noise(vec2(x*24.,v*4.))+noise(vec2(x*61.,v*12.))*.46;
    float a=smoothstep(0.,.28,p.x)*smoothstep(0.,.28,1.-p.x);
    gl_FragColor=vec4(mix(vec3(.39,.71,.79),vec3(.94,1.,1.),w*.73),a*(.32+.63*w));
   }`
 })
 for(const [x,z,r] of [[19.44,-52,-.68],[.6,-82,.12],[3.75,-71,-1.13]]){
  const group=new T.Group()
  group.position.set(x,0,z);group.rotation.y=r;scene.add(group);sheets.push(group)
  for(let i=0;i<3;i++){
   const m=new T.Mesh(new T.PlaneGeometry(5.2-i,15),mat)
   m.position.set(i*.23,7,.19*i);m.rotation.x=-.054
   group.add(m)
  }
  const mist=new T.SpriteMaterial({map:shade,depthWrite:false,opacity:.48,color:0xbbeaff})
  for(let i=0;i<9;i++){
   const puff=new T.Sprite(mist)
   puff.scale.set(4,2.6,1);puff.position.set(Math.sin(i*2.4)*2,.6,1+i*.17);group.add(puff)
  }
 }
 return (p,t)=>{
  timer.value=t
  for(const group of sheets){
   group.visible=Math.abs(p.z-group.position.z)<29
   if(group.visible)for(let i=3;i<12;i++)group.children[i].position.y=.78+.58*Math.sin(t*1.27+i*1.32)
  }
 }
}
