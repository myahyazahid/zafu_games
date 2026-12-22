import * as T from 'three'

// A single linear resolve. Local halos and sparks are drawn in the scene,
// so the village does not need a multi-resolution full-screen blur.
export function lens(renderer,scene,cam){
 const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
 const frame=new T.WebGLRenderTarget(1,1,{type})
 const size=new T.Vector2()
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{source:{value:frame.texture}},
  depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 p;
  uniform sampler2D source;
  void main(){
   vec3 c=texture2D(source,p).rgb;
   c*=1.16-.42*dot(p-.5,p-.5);
   c=c*(1.73*c+.14)/(c*(1.72*c+.68)+.14);
   c=pow(max(c,vec3(0.)),vec3(1.17));
   c=mix(c,c*vec3(.92,1.02,1.15)+vec3(.005,.009,.021),1.-smoothstep(.04,.4,c.g));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }))
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 quad.frustumCulled=false
 return ()=>{
  renderer.getDrawingBufferSize(size)
  frame.setSize(size.x,size.y)
  renderer.setRenderTarget(frame)
  renderer.render(scene,cam)
  renderer.setRenderTarget(null)
  renderer.render(quad,ortho)
 }
}
