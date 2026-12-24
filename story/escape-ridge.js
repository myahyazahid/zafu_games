import * as T from 'three'
import {matrix,skyDome} from './film-kit.js'
import morning from '../assets/films/sky-morning-v01.webp'
const {sin,cos,max}=Math,ease=T.MathUtils.smoothstep
// Home, seen from the end of the bridge: a real sky, snow peaks, the village and the wood around the ledge.
export function homecoming(scene,get){
 let seed=3301
 const rand=(a=0,b=1)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647
 const ridge=scene.getObjectByName('Escape ridge'),sky=scene.getObjectByName('Escape sky'),distant=scene.getObjectByName('Escape distance')
 const dome=skyDome(morning,79);dome.material.transparent=true;dome.renderOrder=-9;scene.add(dome)
 // The valley floor falls away under the ledge and rises again toward the peaks.
 const lift=(x,z)=>-5.4+1.1*sin(x*.13+z*.09)+.6*sin(x*.31-z*.17)+5*ease(-z,34,62)+4.4*ease(Math.abs(x),16,40)
 const g=new T.PlaneGeometry(130,76,100,60).rotateX(-Math.PI/2).translate(0,0,-34),p=g.attributes.position,rgb=[],c=new T.Color(),grass=new T.Color(0x66743f),dry=new T.Color(0xa58d4e)
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,lift(x,z));c.copy(grass).lerp(dry,.5+.5*sin(x*.5+z*.3)*sin(z*.23)).multiplyScalar(rand(.85,1.1));rgb.push(c.r,c.g,c.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
 const land=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));ridge.add(land)
 const homes={'house-a':[],'house-c':[]},spots=[[-9,-21,.5],[-3.5,-26,-.3],[3.5,-22,.9],[9.5,-27,-.7],[-14,-30,1.1],[15,-20,-1.2],[-6.5,-34,.2],[5.5,-34,-.2],[12,-37,.4],[-12,-41,-.5],[1,-42,.1],[-19,-22,1.5],[20,-31,-.9],[-1.5,-17,2.2]]
 spots.forEach(([x,z,a],i)=>homes[i%4===1?'house-c':'house-a'].push(matrix(x,lift(x,z)-.2,z,a,rand(.6,.72))))
 for(const n in homes)ridge.add(get.many(n,homes[n]))
 const tower=get('tower');tower.position.set(-1,lift(-1,-30)-.2,-30);tower.scale.setScalar(.72);ridge.add(tower)
 const wood=[]
 for(let i=0;i<150;i++){
  const x=rand(-46,46),z=rand(-58,-9);if(Math.abs(x)<19&&z>-45&&z<-13)continue
  wood.push(matrix(x,lift(x,z)-.9,z,i,rand(.6,1.05)))
 }
 for(let i=0;i<46;i++){const s=i%2?1:-1,z=rand(5,34);wood.push(matrix(s*rand(6.2,17),-1.1,z,i*2,rand(.75,1.1)))}
 ridge.add(get.many('spruce',wood))
 // Grass and an old fence at the ledge.
 const tufts={'grass-a':[],'grass-b':[]}
 for(let i=0;i<150;i++){const s=i%2?1:-1,z=rand(.8,33),x=s*(3.9+rand()**1.6*5);tufts[i%6?'grass-b':'grass-a'].push(matrix(x,-.06,z,rand(0,6),rand(.6,1.05)))}
 for(let i=0;i<22;i++){const x=rand(-4,4);tufts['grass-b'].push(matrix(x,-.12,rand(.35,.75),rand(0,6),rand(.35,.6)))}
 for(const n in tufts)ridge.add(get.many(n,tufts[n]))
 ridge.add(get.many('fence',[-1,1].flatMap(s=>[0,1,2,3].map(i=>matrix(s*(3.7+.1*i),0,2.2+i*2.55,.04*s)))))
 for(const o of ridge.children)o.traverse(m=>{m.castShadow=false})
 const peaks=get.many('mountain',[[-46,-52,.6,.9],[-14,-66,2.3,1.05],[24,-64,4,1],[52,-46,5.4,.9]].map(([x,z,a,s])=>matrix(x,-8,z,a,new T.Vector3(s*.8,s*1.35,s*.8))))
 peaks.children.forEach(m=>{m.castShadow=m.receiveShadow=false;m.material=m.material.clone();m.material.fog=false;m.material.transparent=true;m.material.color.setHex(0xd2c6dc);m.material.emissive.setHex(0x584a5e)});scene.add(peaks)
 return (s,camera)=>{
  // The new morning grows over the old sky on the last stretch of the bridge.
  const k=1-ease(s.p.z,46,70),film=s.phase==='film'
  dome.visible=peaks.visible=k>0&&s.phase!=='pull';dome.material.opacity=k;dome.position.set(camera.position.x,-7,camera.position.z);dome.rotation.y=1.1
  for(const m of peaks.children)m.material.opacity=k
  distant.visible=sky.visible=k<1
 }
}
