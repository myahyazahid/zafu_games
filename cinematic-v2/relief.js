import ashlar from './ashlar.webp'
import * as T from 'three'
import granite from './granite.webp'
import oak from './oak.webp'
import lime from './lime.webp'
import shingle from './shingle.webp'

export function surfaces(){
 const loader=new T.TextureLoader()
 return Promise.all([granite,oak,lime,shingle,ashlar].map(async (src,i)=>{
  const tex=await loader.loadAsync(src)
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
  const mat=new T.MeshStandardMaterial({roughness:i===0?.58:.86})
  mat.customProgramCacheKey=()=> 'relief'+i
  mat.onBeforeCompile=s=>{
   s.uniforms.surfaceMap={value:tex}
   s.vertexShader='varying vec3 posW; varying vec3 axis;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    posW=(instanceMatrix*vec4(position,1.)).xyz;
    axis=normalize(mat3(instanceMatrix)*normal);
   `)
   s.fragmentShader='uniform sampler2D surfaceMap; varying vec3 posW; varying vec3 axis;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 N=abs(axis);
    vec2 st=N.y>max(N.x,N.z)?posW.xz:(N.x>N.z?posW.zy:posW.xy);
    ${i===3?'st=vec2(posW.z,posW.y*1.47);':''}
    vec3 data=texture2D(surfaceMap,st/${['2.7','2.1','3.3','3.8','3.6'][i]}).rgb;
    diffuseColor.rgb*=max(.16,data.b*1.55)*mix(.6,1.,smoothstep(-.08,.65,posW.y)+.28*N.y);
   `).replace('#include <normal_fragment_maps>',`
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec2 sx=dFdx(st),sy=dFdy(st);
    vec3 a=cross(dy,normal),b=cross(normal,dx);
    vec3 U=a*sx.x+b*sy.x,W=a*sx.y+b*sy.y;
    normal=normalize(normal+((data.r-.5)*U+(data.g-.5)*W)*inversesqrt(max(1e-14,max(dot(U,U),dot(W,W))))*.94);
   `)
  }
  return mat
 }))
}
