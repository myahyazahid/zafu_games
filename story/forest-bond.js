import * as T from 'three'
// The moment between Zafu and the wolf: his left palm reaches for the brow, and turquoise light runs to the blade.
const {sin,cos,min,max,PI}=Math,ease=T.MathUtils.smoothstep,V=T.Vector3,Q=T.Quaternion
export function bondArt(scene,player,blade,wolf,shade){
 const bone=n=>player.getObjectByName(n),upper=bone('UpperArmL'),fore=bone('ForearmL'),hand=bone('HandL'),brow=wolf.getObjectByName('Head')
 const a=new V(),b=new V(),c=new V(),goal=new V(),q=new Q(),w=new Q(),up=new Q()
 const count=46,seeds=Array.from({length:count},(_,i)=>[(i*.618)%1,sin(i*2.4),cos(i*3.1)])
 const flow=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shade,color:0x5dfbe6,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),count);flow.frustumCulled=false;flow.renderOrder=5;flow.visible=false;scene.add(flow)
 const palm=new T.Sprite(new T.SpriteMaterial({map:shade,color:0x62ffe8,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));palm.renderOrder=5;scene.add(palm)
 const put=new T.Object3D()
 // Turn a joint so that its child points at a place. `k` blends with the pose below.
 function point(o,child,to,k){
  o.getWorldPosition(a);child.getWorldPosition(b);b.sub(a).normalize();c.copy(to).sub(a).normalize();q.setFromUnitVectors(b,c)
  o.getWorldQuaternion(w);o.parent.getWorldQuaternion(up).invert();o.quaternion.slerp(up.multiply(q).multiply(w),k);o.updateWorldMatrix(false,true)
 }
 let reach=0,shine=0
 return (s,dt,camera)=>{
  const {p}=s,k=s.contact,w0=s.wolf,near=!!k&&k.touch>.55&&!!w0&&!p.run&&!p.attack
  reach+=((near?1:0)-reach)*(1-Math.exp(-dt*(near?4.5:8)))
  const lit=k&&(k.touch>1.2||k.part)&&!(k.part>1.6)?1:0;shine+=(lit-shine)*(1-Math.exp(-dt*4))
  if(reach>.01&&w0){
   brow.getWorldPosition(goal);goal.y+=.06;goal.x-=.1*sin(w0.yaw);goal.z-=.1*cos(w0.yaw)
   player.updateMatrixWorld(true)
   // Upper arm a little lower than the straight line, so the elbow stays bent.
   upper.getWorldPosition(a);const mid=b.copy(goal).sub(a).multiplyScalar(.5).add(a).clone();mid.y-=.13
   point(upper,fore,mid,reach);point(fore,hand,goal,reach)
  }
  flow.visible=shine>.02&&!!w0&&reach>.2;palm.material.opacity=.85*shine;palm.visible=shine>.02
  if(!palm.visible)return
  player.updateMatrixWorld(true);hand.getWorldPosition(a);palm.position.copy(a);palm.scale.setScalar(.34+.05*sin(s.time*9))
  if(!flow.visible)return
  const from=a.clone(),to=blade.localToWorld(new V(0,.9,0))
  for(let i=0;i<count;i++){
   const [r,x,y]=seeds[i],u=(r+s.time*.55)%1,arc=sin(PI*u)
   put.position.lerpVectors(from,to,u);put.position.x+=x*.16*arc;put.position.y+=.42*arc+y*.1*arc;put.position.z+=y*.16*arc
   put.quaternion.copy(camera.quaternion);put.scale.setScalar((.05+.07*arc)*shine);put.updateMatrix();flow.setMatrixAt(i,put.matrix)
  }
  flow.instanceMatrix.needsUpdate=true
 }
}
