import * as T from 'three'

// One small plume per actor. Time follows the fixed combat clock including pauses.
export function releaseEffect(scene){
 const geo=new T.BufferGeometry(),n=38
 const pos=new T.BufferAttribute(new Float32Array(n*3),3)
 const life=new T.BufferAttribute(new Float32Array(n),1)
 geo.setAttribute('position',pos);geo.setAttribute('life',life)
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`
   attribute float life;
   varying float phase;
   void main(){
    phase=life;
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp((.16+.52*phase)*680./max(.1,-p.z),1.,150.);
   }`,
  fragmentShader:`
   varying float phase;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float r=length(p)+.095*sin(p.x*11.+phase*6.)*sin(p.y*9.-phase*7.);
    float a=(1.-smoothstep(.13,1.,r))*smoothstep(0.,.09,phase)*(1.-smoothstep(.36,1.,phase));
    gl_FragColor=vec4(mix(vec3(.024,.018,.033),vec3(.12,.094,.14),phase),a*.76);
   }`
 })
 const plume=new T.Points(geo,material)
 plume.frustumCulled=false;plume.visible=false;scene.add(plume)
 const gauge=new T.Group()
 for(const [w,h,color,z] of [[.82,.058,0x180f23,0],[.78,.031,0xdca5ff,.005]]){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color}))
  mesh.position.z=z;gauge.add(mesh)
 }
 scene.add(gauge);gauge.visible=false
 return (f,camera,visible)=>{
  const t=f.fall||0
  gauge.visible=visible&&f.hp>0&&f.hp<f.max
  if(gauge.visible){
   gauge.position.set(f.x,1.96,f.z);gauge.quaternion.copy(camera.quaternion)
   const bar=gauge.children[1]
   bar.scale.x=f.hp/f.max;bar.position.x=.39*(bar.scale.x-1)
  }
  plume.visible=visible&&f.freed&&t<1.96
  if(!plume.visible)return
  plume.position.set(f.x,0,f.z)
  for(let i=0;i<n;i++){
   const start=i*.018,u=T.MathUtils.clamp((t-start)/(1.03+.04*(i%7)),0,1)
   const angle=i*2.4+u*3.8,spread=.07+.04*(i%4)+u*u*.46
   pos.setXYZ(i,spread*Math.cos(angle)+u*.21,1.18-start*.65+u*(1.65+i%5*.16),spread*Math.sin(angle))
   life.setX(i,u)
  }
  life.needsUpdate=pos.needsUpdate=true
 }
}
