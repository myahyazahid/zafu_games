import * as T from 'three'
export function magic(scene,world){
 const V=T.Vector3,tau=Math.PI*2,random=Math.random
 const green=0x5effc9, gold=0xffb53e
 const sprites=[],flashes=[],missiles=[],shards=[]
 const particleGeo=new T.BufferGeometry(),positions=new Float32Array(800*3),colors=new Float32Array(800*3)
 particleGeo.setAttribute('position',new T.BufferAttribute(positions,3));particleGeo.setAttribute('color',new T.BufferAttribute(colors,3))
 const points=new T.Points(particleGeo,new T.PointsMaterial({map:world.shade,size:.145,vertexColors:true,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
 points.frustumCulled=false;scene.add(points)
 const flash=new T.PointLight(0xffffff,0,6,1.5);scene.add(flash)
 const spike=new T.OctahedronGeometry(1)
 const hoop=new T.TorusGeometry(1,.018,5,48)
 const bulb=new T.IcosahedronGeometry(1,1)
 const stem=new T.CylinderGeometry(.045,.17,1,6)
 const materials=new Map()
 function mat(color){
  if(!materials.has(color))materials.set(color,new T.MeshBasicMaterial({color,side:T.DoubleSide}))
  return materials.get(color)
 }
 function mesh(parent,geo,m,x=0,y=0,z=0){
  const o=new T.Mesh(geo,m);parent.add(o);o.position.set(x,y,z);return o
 }
 function halo(parent,color,size){
  const o=new T.Sprite(new T.SpriteMaterial({map:world.shade,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  o.scale.setScalar(size);parent.add(o);return o
 }
 function remove(o){
  o.removeFromParent();o.traverse(m=>{if(m.isSprite)m.material.dispose()})
 }
 function scatter(p,col,count,strength=3){
  for(let i=0;i<count&&sprites.length<795;i++){
   const v=new V().randomDirection().multiplyScalar((.15+.85*random())*strength)
   v.y+=strength*.4
   sprites.push({p:p.clone(),v,c:new T.Color(i%4===0?0xfff5d5:col),age:0,life:.27+random()*.56})
  }
 }
 function shock(p,col,max,flat=false){
  const m=mesh(scene,hoop,mat(col));m.position.copy(p)
  if(flat)m.rotation.x=Math.PI/2
  m.scale.setScalar(.01)
  flashes.push({m,age:0,max,life:.35})
 }
 function orb(col){
  const o=new T.Group();scene.add(o)
  mesh(o,bulb,mat(0xfffed4)).scale.setScalar(.105)
  halo(o,col,.92)
  for(let i=0;i<3;i++){
   const r=mesh(o,hoop,mat(col));r.scale.set(.23,.125,.23);r.rotation.z=i*Math.PI/3
  }
  return o
 }
 const focus=orb(gold);focus.visible=false
 const seal=new T.Group();scene.add(seal);seal.visible=false
 const trace=mat(0xffd56b)
 for(let i=0;i<2;i++){const r=mesh(seal,hoop,trace);r.scale.setScalar(1+i*.16);r.rotation.x=Math.PI*.5}
 for(let i=0;i<12;i++){
  const th=i*tau/12,r=mesh(seal,spike,mat(0xffedaa),Math.sin(th)*1.08,0,Math.cos(th)*1.08)
  r.scale.set(.046,.026,.126);r.rotation.y=th
 }

 function charge(p,power,t,base){
  seal.visible=power>0; if(seal.visible){seal.position.copy(base);seal.position.y=base.y+.07;seal.rotation.y=t*1.4;seal.scale.setScalar(.38+.74*power)}
  focus.visible=power>0
  if(!focus.visible)return
  focus.position.copy(p);focus.rotation.set(t*2,t*3,t*4);focus.scale.setScalar(.25+power*1.2)
  flash.position.copy(p);flash.color.setHex(gold);flash.intensity=power*1.6
  if(random()<.6)scatter(p,gold,1,.9)
 }
 function launch(src,dest,solar,damage,lock,impact){
  const d=dest.clone().sub(src).normalize(),col=solar?gold:green
  const o=orb(col);o.position.copy(src);o.scale.setScalar(solar?1.7:damage===45?1.3:1);o.lookAt(dest)
  if(solar){
   mesh(o,stem,mat(0xffe79d),0,0,-1.1).rotation.x=Math.PI/2
   o.children.at(-1).scale.set(1,2.45,1)
  }
  missiles.push({o,d,col,solar,damage,lock,impact,age:0})
  flash.color.setHex(col);flash.position.copy(src);flash.intensity=solar?6:3
  shock(src,col,solar?.68:.36);scatter(src,col,solar?26:12)
 }
 const petals=new T.InstancedMesh(spike,mat(0xfff7d8),225)
 const seeds=new T.InstancedMesh(bulb,mat(0xffb32f),45)
 petals.count=seeds.count=0;petals.frustumCulled=seeds.frustumCulled=false;scene.add(petals,seeds)
 const stamp=new T.Object3D()
 function bloom(){
  for(let j=0;j<shards.length;j++){
   const {p,age}=shards[j],size=T.MathUtils.smoothstep(age,0,.45)
   for(let i=0;i<5;i++){
    const a=i*tau/5
    stamp.position.set(p.x+.097*size*Math.sin(a),p.y+.085*size,p.z+.097*size*Math.cos(a))
    stamp.rotation.set(-.23,a,0,'YXZ');stamp.scale.set(.077*size,.042*size,.137*size)
    stamp.updateMatrix();petals.setMatrixAt(j*5+i,stamp.matrix)
   }
   stamp.position.copy(p);stamp.position.y+=.118*size;stamp.scale.setScalar(.06*size);stamp.updateMatrix()
   seeds.setMatrixAt(j,stamp.matrix)
  }
  seeds.count=shards.length;petals.count=shards.length*5;seeds.instanceMatrix.needsUpdate=petals.instanceMatrix.needsUpdate=true
 }
 function flower(p){
  if(shards.length>=45)shards.shift()
  shards.push({p:p.clone(),age:0})
 }
 const targets=[]
 for(const [x,z] of [[-42,5],[-58,6],[-50,16]]){
  const group=new T.Group();scene.add(group);group.position.set(x,5,z)
  const stone=new T.MeshLambertMaterial({color:0x65587b,flatShading:true})
  const holder=mesh(group,new T.CylinderGeometry(.7,.92,.32,8),stone,0,.16)
  world.shadow(x,z,2.85,.58).position.y=5.035
  const core=new T.Group();group.add(core)
  const crystal=new T.MeshPhongMaterial({color:0x8834e6,emissive:0x5a11a6,flatShading:true,shininess:72,specular:0xffcefc})
  mesh(core,spike,crystal).scale.set(.5,1.05,.5)
  mesh(core,spike,mat(0xe2b3ff)).scale.set(.2,1.09,.21)
  halo(core,0xb350ff,2.25)
  for(let k=0;k<5;k++){
   const q=tau*k/5,s=mesh(core,spike,crystal,.58*Math.cos(q),-.24+.15*Math.sin(q*2),.58*Math.sin(q))
   s.scale.set(.105,.33,.105);s.rotation.z=.29
  }
  const ring=mesh(group,hoop,mat(0xd9aaff).clone(),0,.35);ring.rotation.x=-Math.PI/2;ring.scale.setScalar(.64)
  const el=document.createElement('div');el.className='target';el.innerHTML='<i></i>';document.querySelector('#targets').appendChild(el)
  targets.push({group,core,el,crystal,ring,holder,hp:60,hit:0})
 }
 const spot=t=>t.core.getWorldPosition(new V())
 function update(dt,time,forest){
  for(const [i,t] of targets.entries()){
   t.core.position.y=1.58+.14*Math.sin(time*2.1+i);t.core.rotation.y=time*.86+i
   t.hit=Math.max(0,t.hit-dt*4)
   t.crystal.emissive.set(0x531095).lerp(new T.Color(0xffe7ff),t.hit)
   t.core.scale.setScalar(1+.13*t.hit)
  }
  for(let j=missiles.length-1;j>=0;j--){
   const m=missiles[j],p=m.o.position
   m.age+=dt
   if(m.lock?.hp>0)m.d.copy(spot(m.lock)).sub(p).normalize()
   const step=(m.solar?40:26)*dt,segment=new T.Line3(p.clone(),p.clone().addScaledVector(m.d,step))
   p.copy(segment.end);m.o.rotation.z+=dt*7
   scatter(p,m.col,m.solar?5:2,.64)
   if(m.impact?.(segment)||!forest.canSee(segment.start,p)||forest.shot(segment,m)){
    remove(m.o);missiles.splice(j,1);continue
   }
   const target=forest.active&&targets.find(t=>t.hp>0&&segment.closestPointToPoint(spot(t),true,new V()).distanceTo(spot(t))<.87)
   if(target||m.age>1.65||p.y<world.ground(p.x,p.z)||p.z< -13.8&&!m.impact){
    remove(m.o);missiles.splice(j,1)
    if(target){
     const c=spot(target);target.hit=1
     target.hp=Math.max(0,target.hp-m.damage);target.el.firstChild.style.width=(target.hp/60*100)+'%'
     scatter(c,m.col,43);shock(c,m.col,1.4)
     if(!target.hp){
      target.core.visible=false;target.el.hidden=true;target.ring.material.color.setHex(green)
      scatter(c,0xbe73ff,138,5);shock(target.group.position.clone().setY(5.19),green,3.3,true)
     }
     forest.hit(target)
    }
   }
  }
  for(let j=flashes.length-1;j>=0;j--){
   const f=flashes[j];f.age+=dt;f.m.scale.setScalar(f.max*f.age/f.life)
   if(f.age>=f.life){remove(f.m);flashes.splice(j,1)}
  }
  if(shards.length&&shards.at(-1).age<.5){for(const s of shards)s.age+=dt;bloom()}
  for(let j=sprites.length-1;j>=0;j--){
   const o=sprites[j];o.age+=dt
   if(o.age>o.life){sprites.splice(j,1);continue}
   o.v.y-=4*dt;o.p.addScaledVector(o.v,dt)
  }
  sprites.forEach((o,j)=>{o.p.toArray(positions,j*3);const k=1-o.age/o.life;colors.set([o.c.r*k,o.c.g*k,o.c.b*k],j*3)})
  particleGeo.setDrawRange(0,sprites.length);particleGeo.attributes.position.needsUpdate=true;particleGeo.attributes.color.needsUpdate=true
  flash.intensity*=Math.exp(-8*dt)
 }
 function reset(){
  for(const t of targets){t.hit=0;t.crystal.emissiveIntensity=1}
  for(const m of missiles)remove(m.o)
  seeds.count=petals.count=0
  for(const f of flashes)remove(f.m)
  missiles.length=shards.length=flashes.length=sprites.length=0;focus.visible=seal.visible=false
 }
 return {flower,charge,launch,update,reset,targets,spot,scatter,shock}
}

