import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function districtKit(scene,rand){
 const V=T.Vector3,C=T.Color
 const low=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
 const solids=[]
 function add(geo,col,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0) {
  const g=geo.index?geo.toNonIndexed():geo.clone()
  g.deleteAttribute('uv');g.deleteAttribute('normal')
  g.scale(sx,sy,sz).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  const co=new C(col),colors=[]
  for(let i=0;i<g.attributes.position.count;i+=3){
   const fac=rand(.91,1.07)
   for(let j=0;j<3;j++)colors.push(co.r*fac,co.g*fac,co.b*fac)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));solids.push(g)
  return g
 }
 function flush(){
  if(!solids.length)return
  const g=mergeGeometries(solids);g.computeVertexNormals()
  const mesh=new T.Mesh(g,low);mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh);solids.length=0
  return mesh
 }
 const ico=new T.IcosahedronGeometry(1,0),box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,8)
 function branch(a,b,thickness,color,ratio=.62){
  const v=b.clone().sub(a),mid=a.clone().addScaledVector(v,.5)
  const q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.clone().normalize())
  const g=new T.CylinderGeometry(thickness*ratio,thickness,v.length(),7).applyQuaternion(q)
  add(g,color,...mid.toArray(),1,1,1)
 }
 return {add,branch,flush,box,ico,cyl}
}
