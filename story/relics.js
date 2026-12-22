import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// One draw per moving part. Keep the wear pattern fixed to the cast metal.
export function relics(){
 const gold=0xffbc50,bronze=0x935536,iron=0x48404a,dark=0x211824,jade=0x22f4bc
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.48})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 castPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncastPos=position;')
  s.fragmentShader=`varying vec3 castPos;
  float tarnish(vec3 p){
    vec3 f=fract(p);f=f*f*(3.-2.*f);
    float n=dot(floor(p),vec3(1.,57.,113.));
    vec4 a=vec4(0.,57.,113.,170.)+n;
    vec4 b=mix(fract(sin(a)*13452.33),fract(sin(a+1.)*13452.33),f.x);
    return mix(mix(b.x,b.y,f.y),mix(b.z,b.w,f.y),f.z);
  }
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 ray=reflect(-normalize(vViewPosition),normal);
    float patina=tarnish(castPos*12.)*.73+tarnish(castPos*56.)*.27;
    float grain=tarnish(castPos*vec3(96.,330.,96.));
    float streak=pow(max(0.,dot(ray,normalize(vec3(-.55,.75,.42)))),12.);
    float band=smoothstep(.73,.99,cos(ray.x*9.+ray.y*2.+grain*.29));
    vec3 alloy=diffuseColor.rgb;
    float inlay=step(alloy.r*2.,alloy.g);
    outgoingLight+=alloy*(.26+.35*max(ray.y,0.)+1.75*streak+band*.56+inlay*1.35);
    outgoingLight*=.72+grain*.39+patina*.19;
    outgoingLight=mix(outgoingLight,vec3(.026,.13,.11),smoothstep(.63,.86,patina)*.72*smoothstep(.04,.15,alloy.r)*(1.-inlay));
    #include <opaque_fragment>`)
 }
 let pieces=[]
 function part(g,c,x,y,z,rx=0,ry=0,rz=0){
  const geo=g.index?g.toNonIndexed():g
  geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz))).translate(x,y,z)
  const tint=new T.Color(c),colors=new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3)
  for(let i=0;i<colors.count;i++)colors.setXYZ(i,tint.r,tint.g,tint.b)
  geo.setAttribute('color',colors);pieces.push(geo)
 }
 function finish(name){
  const mesh=new T.Mesh(mergeGeometries(pieces),mat)
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;pieces=[]
  return mesh
 }
 const bar=(c,x,y,z,w,h,d,a=0,b=0)=>part(new RoundedBoxGeometry(w,h,d,1,Math.min(w,h,d)*.2),c,x,y,z,0,b,a)
 const ring=(c,x,y,z,r,w,a=0)=>part(new T.TorusGeometry(r,w,8,32),c,x,y,z,a)
 const turn=(c,x,y,z,points)=>part(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),40),c,x,y,z)
 const gem=(c,x,y,z,r)=>part(new T.IcosahedronGeometry(r,1),c,x,y,z)
 function key(){
  turn(gold,0,0,0,[[0,-.46],[.036,-.46],[.045,-.44],[.039,-.41],[.032,-.4],[.032,-.09],[.054,-.072],[.055,-.046],[.039,-.03],[.035,0],[0,0]])
  for(const y of [-.25,-.218,-.108])ring(bronze,0,y,0,.034,.008,1.571)
  bar(gold,.092,-.33,0,.15,.058,.061)
  for(const [x,y,h] of [[.072,-.37,.095],[.15,-.38,.125],[.15,-.29,.072]])bar(gold,x,y,0,.041,h,.065)
  ring(gold,0,.16,0,.155,.026)
  ring(bronze,0,.16,0,.123,.01)
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2,x=Math.cos(a),y=Math.sin(a)
   ring(gold,.074*x,.16+.074*y,0,.046,.012)
   gem(gold,.159*x,.16+.159*y,0,.034)
  }
  bar(bronze,0,.16,0,.113,.113,.063,.785)
  gem(jade,0,.16,.041,.052);gem(jade,0,.16,-.041,.052)
  return finish('Gate key')
 }
 function bell(){
  // Continuous outer wall, rolled lip and hollow sound chamber.
  turn(bronze,0,0,0,[[0,-.09],[.14,-.09],[.25,-.14],[.29,-.19],[.32,-.29],[.34,-.49],[.38,-.66],[.46,-.8],[.56,-.88],[.57,-.92],[.54,-.956],[.484,-.95],[.39,-.82],[.316,-.68],[.268,-.48],[.23,-.24],[0,-.19]])
  for(const [r,h,w] of [[.29,.2,.022],[.319,.27,.014],[.38,.665,.019],[.412,.73,.012],[.56,.914,.023]])ring(gold,0,-h,0,r,w,1.571)
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8,x=Math.sin(a),z=Math.cos(a)
   bar(gold,x*.34,-.48,z*.34,.033,j%2?.14:.28,.023,0,a)
   gem(j%2?bronze:gold,x*.354,-.48,z*.354,.047)
  }
  ring(iron,0,-.047,0,.103,.037)
  const body=finish('Village bell')
  bar(iron,0,-.59,0,.06,.82,.06)
  gem(iron,0,-.99,0,.115)
  const clapper=finish('Clapper');body.add(clapper)
  return {body,clapper}
 }
 function lock(){
  bar(iron,0,0,0,.39,.59,.085)
  bar(bronze,0,0,.043,.336,.54,.047)
  for(const s of [-1,1]){
   bar(gold,s*.177,0,.06,.019,.54,.023)
   for(const v of [-1,1])gem(gold,s*.129,v*.211,.079,.027)
  }
  ring(gold,0,.055,.077,.112,.019)
  part(new T.CylinderGeometry(.057,.057,.026,24),dark,0,.055,.082,1.571)
  bar(dark,0,-.055,.084,.06,.16,.026)
  gem(jade,0,.218,.078,.032)
  return finish('Gate escutcheon')
 }
 function hinge(){
  bar(iron,-.12,0,0,.39,.192,.055)
  for(const a of [-1,1]){
   bar(bronze,-.14,a*.078,.031,.32,.014,.012)
   for(const x of [-.252,-.055])gem(gold,x,a*.042,.037,.023)
  }
  bar(bronze,.13,-.046,.176,.432,.14,.041,-.22,-1.05)
  for(const y of [-.112,.112])ring(gold,.24,-.092,.365,.055,.014,1.571)
  turn(iron,.24,-.092,.365,[[0,-.16],[.056,-.16],[.06,-.139],[.049,-.12],[.049,.12],[.062,.14],[.056,.16],[0,.16]])
  for(const y of [-.035,.035])ring(bronze,.24,-.092,.365,.049,.008,1.571)
  return finish('Torn hinge')
 }
 function binding(){
  const hemp=new T.MeshStandardMaterial({roughness:.94,vertexColors:true})
  part(new T.TorusKnotGeometry(.159,.056,112,10,2,3),0xc85b27,0,0,0,.14,.3,.22)
  // Two intertwined strands lash the knot to the red pull cord.
  for(const sign of [-1,1]){
   const path=[]
   for(let i=0;i<=108;i++){
    const a=i*Math.PI/9
    path.push(new T.Vector3(.074*Math.cos(a),.12+i*.00134,.074*Math.sin(a)+sign*.009))
   }
   part(new T.TubeGeometry(new T.CatmullRomCurve3(path),126,.014,6,false),sign===1?0xffcb79:0xb87838,0,0,0)
   const tail=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(.045*sign,-.21,.09),new T.Vector3(.08*sign,-.33,.1),new T.Vector3(.05*sign,-.4+.06*sign,.08)])
   part(new T.TubeGeometry(tail,16,.035,7,false),0xb42718,0,0,0)
  }
  const knot=finish('Cart binding')
  knot.material=hemp
  return knot
 }
 return {key,bell,lock,hinge,binding}
}
