import {bytesOf} from './bytes.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import data from 'wolf-model'

export async function loadWolf(){
 const bytes=bytesOf(data)
 return (await new GLTFLoader().parseAsync(bytes.buffer,'')).scene
}

// Reuse the UV painting for both forms. The mask uses bind space so it follows
// the face, even when the neck is fully lowered.
function coat(mesh,spirit,curse){
 const mat=mesh.material.clone()
 mesh.material=mat
 mat.customProgramCacheKey=()=>spirit?'ivory':'slate'
 mat.onBeforeCompile=s=>{
  if(spirit)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float edge=1.-max(0.,dot(normal,normalize(vViewPosition)));
   outgoingLight+=vec3(.09,.18,.16)*diffuseColor.rgb+vec3(.08,.87,.66)*edge*edge;
   #include <opaque_fragment>`)
  s.uniforms.curse=curse
  s.vertexShader='varying vec3 rest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrest=position;')
  s.fragmentShader='varying vec3 rest; uniform float curse;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 c=diffuseColor.rgb;
   float l=dot(c,vec3(.299,.587,.114));
   float violet=smoothstep(.025,.13,c.b-max(c.g,c.r*.65));
   float face=step(1.23,rest.y)*step(.72,rest.z);
   #ifdef SPIRIT
    float mint=1.-smoothstep(.05,.53,rest.y);
    vec3 fur=mix(vec3(.55,.94,.85),vec3(1.,.945,.81),1.-mint);
    float mask=smoothstep(.006,.037,l);
    if(rest.z>.955)mask=0.;
    diffuseColor.rgb=mix(c,fur*(.46+.66*sqrt(l)),mask);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.44,.025),face*violet);
   #else
    diffuseColor.rgb=mix(c*1.13,vec3(.28,.061,.49)+curse*vec3(.95,.046,1.35),violet);
   #endif
  `)
 }
 if(spirit)mat.defines={...mat.defines,SPIRIT:1}
}

export function makeWolf(scene,model,spirit=false){
 const root=clone(model),bone=name=>root.getObjectByName(name)
 const body=bone('Body'),neck=bone('Neck'),head=bone('Head'),tail=bone('Tail'),tip=bone('TailTip')
 const curse={value:0},mesh=bone('Wolf')
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
 coat(mesh,spirit,curse)
 scene.add(root)
 const legs=['ForeL','ForeR','HindL','HindR'].map((id,i)=>({
  upper:bone(id),lower:bone(id+'Lower'),paw:bone(id+'Paw'),
  sign:i<2?1:-1,phase:i===0||i===3?0:Math.PI
 }))
 const height=body.position.y
 function pose(t,run,crouch,leap,sniff,pulse,gait){
  curse.value=pulse
  const cycle=gait?.cycle??t*(spirit?15:12)
  const bow=Math.max(crouch,sniff*.78)
  const drop=.13*bow+run*(.064-.026*Math.cos(cycle*2))+(gait?.sink||0)
  body.position.y=height+.62*leap-drop
  neck.rotation.x=.031*Math.sin(t*3)+1.27*sniff+.31*crouch+.25*leap
  head.rotation.x=.029*Math.sin(t*2)+.29*sniff-.23*crouch-.12*leap
  tail.rotation.y=.25*Math.sin(t*3.3)
  tail.rotation.x=.17+.44*run+.47*leap
  tip.rotation.y=.23*Math.sin(t*3.3-.7)
  tip.rotation.x=.1*Math.sin(t*4)
  for(const {upper,lower,paw,sign,phase} of legs){
   const stride=cycle+phase+(gait?.gallop||0)*((phase?-.76*Math.PI:0)+(sign<0?2.85:0))
   const swing=Math.sin(stride)*run,lift=Math.max(0,Math.cos(stride))*run
   // Solve the two leg segments to keep each stance paw grounded.
   const a=lower.position,b=paw.position
   const z=a.z+b.z+.28*swing,y=-a.y-b.y-drop-.155*lift-(gait?sign*gait.pitch*.54:0)
   const l1=Math.hypot(a.y,a.z),l2=Math.hypot(b.y,b.z)
   const knee=sign*Math.acos(T.MathUtils.clamp((z*z+y*y-l1*l1-l2*l2)/(2*l1*l2),-1,1))
   const angle=Math.atan2(z,y)-Math.atan2(l2*Math.sin(knee),l1+l2*Math.cos(knee))
   const rest=Math.atan2(a.z,-a.y)
   upper.rotation.x=T.MathUtils.lerp(rest-angle,-.94*sign,leap)
   lower.rotation.x=T.MathUtils.lerp(Math.atan2(b.z,-b.y)-rest-knee,.22*sign,leap)
   paw.rotation.x=-upper.rotation.x-lower.rotation.x+.24*lift-.49*sign*leap
  }
 }
 pose(0,0,0,0,0,0)
 return {root,pose,body}
}
