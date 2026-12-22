import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

export function river(clock,grain){
 const mirror=new Reflector(new T.PlaneGeometry(145,27),{textureWidth:768,textureHeight:432,multisample:0,clipBias:.0002,
  shader:{...Reflector.ReflectorShader,
   vertexShader:`
    uniform mat4 textureMatrix;
    varying vec4 mirrorUV;
    varying vec3 world;
    void main(){
     mirrorUV=textureMatrix*vec4(position,1.);
     world=(modelMatrix*vec4(position,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
   fragmentShader:`
   uniform sampler2D tDiffuse,grain;
   uniform float t;
   varying vec4 mirrorUV;
   varying vec3 world;
   void main(){
    vec3 view=normalize(cameraPosition-world);
    vec2 p=world.xz;
    float a=texture2D(grain,p*vec2(.008,.048)+vec2(.006,-.012)*t).r-.5;
    float b=texture2D(grain,p*vec2(.017,.084)-vec2(.01,.015)*t).r-.5;
    vec2 uv=mirrorUV.xy/mirrorUV.w+vec2(a*.006,(a+.53*b)*.031);
    vec3 ref=texture2D(tDiffuse,clamp(uv,.002,.998)).rgb;
    float fresnel=.42+.55*pow(1.-max(view.y,0.),3.);
    vec3 deep=vec3(.012,.069,.081)*(1.+.31*b);
    vec3 c=mix(deep,ref*vec3(.84,.94,.99),fresnel);
    float glitter=pow(max(dot(reflect(-view,normalize(vec3(a*.24,1.,b*.62))),normalize(vec3(-.8,.28,-.37))),0.),175.);
    c+=vec3(3.,1.65,.55)*glitter;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
  }})
 mirror.material.uniforms.t=clock
 mirror.material.uniforms.grain={value:grain}
 mirror.rotation.x=-Math.PI/2;mirror.position.set(0,-3.62,8.5)
 return mirror
}

// HDR bright-pass pyramid, depth-aware contact shade and filmic shoulder.
export function lens(renderer,scene,camera){
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const type=hdr?T.HalfFloatType:T.UnsignedByteType
 const image=new T.WebGLRenderTarget(1,1,{type,depthTexture:new T.DepthTexture(1,1),samples:hdr?2:0})
 const levels=[2,4,8,16].map(()=>new T.WebGLRenderTarget(1,1,{type,depthBuffer:false}))
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false
 const common={vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',depthTest:false,depthWrite:false}
 const blur=new T.ShaderMaterial({...common,uniforms:{tex:{value:null},pixel:{value:new T.Vector2()},first:{value:false}},
 fragmentShader:`varying vec2 v;uniform sampler2D tex;uniform vec2 pixel;uniform bool first;
 void main(){
  vec3 c=vec3(0.);
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
   vec3 s=texture2D(tex,v+vec2(float(x),float(y))*pixel).rgb;
   if(first)s*=smoothstep(.72,1.65,max(s.r,max(s.g,s.b)));
   c+=s*float((2-abs(x))*(2-abs(y)));
  }
  gl_FragColor=vec4(min(c/16.,vec3(4.)),1.);
 }`})
 const final=new T.ShaderMaterial({...common,uniforms:{frame:{value:image.texture},depth:{value:image.depthTexture},pixel:{value:new T.Vector2()},
  ...Object.fromEntries(levels.map((r,i)=>['b'+i,{value:r.texture}]))},
 fragmentShader:`varying vec2 v;uniform sampler2D frame,depth,b0,b1,b2,b3;uniform vec2 pixel;
 float eye(vec2 p){float z=texture2D(depth,p).r;return .055/(1.-z*(1.-.055/180.));}
 void main(){
  float d=eye(v),shade=0.;
  vec3 c=texture2D(frame,v).rgb;
  if(d<38.){
   for(int i=0;i<12;i++){
    float a=float(i)*2.4;
    vec2 stepUV=vec2(cos(a),sin(a))*pixel*clamp(115./d,3.,25.)*(.18+.072*float(i));
    float dz=d-eye(v+stepUV);
    shade+=smoothstep(.015,.13,dz)*(1.-smoothstep(.16,.94,dz));
   }
  }
  c*=1.-shade*.048;
  vec3 bloom=.12*texture2D(b0,v).rgb+.17*texture2D(b1,v).rgb+.29*texture2D(b2,v).rgb+.42*texture2D(b3,v).rgb;
  c+=bloom*.19;
  c*=1.15-.38*dot(v-.5,v-.5);
  c=c*(1.73*c+.14)/(c*(1.72*c+.68)+.14);
  c=pow(max(c,vec3(0.)),vec3(1.17));
  c=mix(c,c*vec3(.92,1.02,1.15)+vec3(.005,.009,.021),1.-smoothstep(.04,.4,c.g));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`})
 const res=new T.Vector2()
 return ()=>{
  renderer.getDrawingBufferSize(res)
  image.setSize(res.x,res.y)
  renderer.setRenderTarget(image);renderer.render(scene,camera)
  let from=image
  quad.material=blur
  for(const level of levels){
   level.setSize(Math.ceil(from.width/2),Math.ceil(from.height/2))
   blur.uniforms.first.value=from===image;blur.uniforms.tex.value=from.texture
   blur.uniforms.pixel.value.set(1/from.width,1/from.height)
   renderer.setRenderTarget(level);renderer.render(quad,ortho);from=level
  }
  final.uniforms.pixel.value.set(1/res.x,1/res.y)
  quad.material=final
  renderer.setRenderTarget(null);renderer.render(quad,ortho)
 }
}
