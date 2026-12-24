import {unpack} from './village-cast.js'
import * as T from 'three'
import {villageAssets} from './village-assets.js'
import {makeVillage} from './village.js'
import {districtKit} from './district-kit.js'
import {mountain} from './mountain-pass.js'
import {height,clamp} from './journey-map.mjs'
import {open} from './pass-route.mjs'
import {battle,bearing,distance,delta} from './blade-combat.mjs'
import {company,turns,living,cap} from './foes.mjs'

export const elevation=z=>height(37.5-z)
export async function district(scene,shade){
 const town=new T.Group()
 scene.add(town)
 let seed=5823
 const rand=(a,b)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647
 const kit=await villageAssets(),tools=districtKit(town,rand)
 const {scene:body}=await unpack(neighborData)
 const face=body.getObjectByName('Lookout')
 body.name='Window neighbor'
 body.scale.setScalar(1.19)
 body.traverse(o=>{
  if(o.isMesh){
   o.material.emissiveMap=o.material.map
   o.material.emissive.setHex(0xffc692);o.material.emissiveIntensity=.32
  }
 })
 const lookout={body,react(t,elapsed,slam,p){
  const recoil=T.MathUtils.smoothstep(elapsed,0,.22)
  body.position.set(3.03+.17*slam,-.15+.009*Math.sin(t*3)-.14*recoil,46.56-.19*recoil)
  body.rotation.set(.045-.13*recoil,-.36-.38*slam,.04*recoil)
  face.rotation.set(.06-.22*recoil,clamp(Math.atan2(p.x-3,p.z-46.55)+.36,-.59,.6),-.04+.08*recoil)
 }}
 const village=await makeVillage(town,()=>0,shade,tools,kit,true,lookout)
 const {add,box,flush}=tools
 const plane=new T.PlaneGeometry(38,42,76,84).rotateX(-Math.PI/2).translate(0,0,41)
 const pos=plane.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  const lane=Math.max(.26,1-Math.abs(x)*.093)
  plane.attributes.uv.setXY(i,x/4.3,z/4.3)
  const k=lane*rand(.68,.93)
  colors.push(k*.74,k*.81,k)
 }
 plane.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const road=new T.Mesh(plane,kit.materials.road);town.add(road);road.receiveShadow=true
 for(const side of [-1,1]){
  for(let n=0;n<10;n++){
   add(box,0x463243,side*(10+n*.58),2,20.45,.65,5,.6)
  }
  add(box,0x402332,-7+side*1.83,1.9,22.5,.32,4,.6)
 }
 add(box,0x502a1b,-7,3.68,22.5,4.45,.29,.7)
 flush()
 // Closes the street behind the player. The opening looks past it for one shot.
 for(const side of [-1,1])for(let n=0;n<10;n++)add(box,0x392529,side*(n*.72),1.55,61,.75,3.4,.38)
 flush().name='Rear fence'
 for(let j=-8;j<=8;j++){
  // This ridge closes the view from the village. Keep it behind the trail's own cliffs.
  add(tools.ico,0x594451,j*3-(j<=0?6.3:-3.4),1.4,17.6,3.45,5+rand(-1,2),1.1)
 }
 flush()
 // A warm trail turns east immediately beyond the bakery. Keep the return wall
 // inside the unloaded sightline and carry the same masonry across the bend.
 const retaining=kit.materials.stone.clone()
 retaining.vertexColors=false;retaining.color.setHex(0xb9a290)
 const wall=new T.Mesh(new T.BoxGeometry(10,5.6,.42),retaining)
 wall.position.set(-7.6,2.45,19.25);town.add(wall)
 for(const side of [-1,1]){
  add(box,0x573423,-7+side*.92,3.23,22.72,.065,.87,.08)
  add(box,0xcc843b,-7+side*.92,2.89,22.81,.085,.085,.04)
  add(box,0x462725,-7+side*1.7,1.96,19.65,.19,4.3,.2)
  add(box,0x96501e,-7+side*1.18,3.51,22.8,.17,1.42,.21,0,0,-side*.84)
 }
 add(box,0x341f19,-7,1.6,19.69,3.32,.7,.14)
 add(box,0x341f19,-7,3.9,19.69,10,.35,.29)
 const marker=new T.MeshBasicMaterial({color:0xffd288})
 for(const side of [-1,1])for(let j=0;j<3;j++){
  const stroke=new T.Mesh(new T.BoxGeometry(.48,.088,.06),marker)
  stroke.position.set(-7.65+j*.57,1.6+side*.121,19.79)
  stroke.rotation.z=-side*.59;town.add(stroke)
 }
 const crest=new T.Mesh(new T.TorusGeometry(.426,.044,8,32),new T.MeshStandardMaterial({color:0xde9634,metalness:.44,roughness:.43}))
 crest.position.set(0,3.37,46.59);town.add(crest)
 for(let j=0;j<4;j++)add(box,0xe4a04d,0,3.37,46.6,.043,.84,.045,0,0,j*Math.PI/4)
 add(tools.ico,0xffac43,0,3.37,46.64,.18,.18,.1)
 flush()
 for(const s of [-1,1]){
  kit.place(town,'lantern',-7+s*1.82,1.4,22.96,.73)
  add(box,0x573123,-7+s*1.81,1.33,22.97,.46,.15,.7)
 }
 flush()
 for(const [i,x] of [-8.95,-9.27,-8.74].entries()){
  kit.place(town,i===1?'barrel':'crate',x,0,26+i*1.36,.91,.25*i)
 }
 const sign=new T.Mesh(new T.BoxGeometry(2.6,.65,.16),new T.MeshStandardMaterial({color:0x382326}))
 sign.position.set(-7,2.74,22.7);town.add(sign)
 const c=document.createElement('canvas');c.width=512;c.height=128
 const ctx=c.getContext('2d')
 ctx.fillStyle='#432517';ctx.fillRect(0,0,512,128);ctx.strokeStyle=ctx.fillStyle='#ffca75'
 ctx.strokeRect(5,5,502,118);ctx.font='bold 56px Georgia';ctx.textAlign='center';ctx.fillText('BAKERY YARD',256,83)
 sign.material.map=new T.CanvasTexture(c);sign.material.map.colorSpace=T.SRGBColorSpace
 sign.material.emissiveMap=sign.material.map;sign.material.emissive.setHex(0xe1c596)

 let pass
 function prepare(){
  if(pass)return
  pass=mountain(scene,kit,shade)
 }
 function bounds(a,angle,d){
  const ox=a.x-Math.sin(angle)*d,oz=a.z-Math.cos(angle)*d
  if(a.z<20||oz<20){
   const valid=(x,z)=>z>=20?Math.abs(x)<2.12:open(x,37.5-z)
   if(!valid(a.x,oz))a.x=ox
   if(!valid(a.x,a.z))a.z=oz
   return
  }
  a.z=Math.min(55.3,a.z)
  a.x=clamp(a.x,a.z>38?-5.5:a.z>25&&a.z<30?-8:-9.5,5.45)
  village.limit(a,ox,oz,false)
  if(a.z<23.2&&a.z>21.8&&Math.abs(a.x)>1.25&&Math.abs(a.x+7)>1.34){a.x=ox;a.z=oz}
  if(a!==state.p)a.z=Math.max(23.3,a.z)
 }
 function visible(a,b){
  if(a.hidden||b.hidden||a.entering||b.entering||b.arrive)return false
  const angle=bearing(a,b),probe={x:a.x,z:a.z}
  for(let n=.22;n<distance(a,b);n+=.22){
   const x=a.x+Math.sin(angle)*n,z=a.z+Math.cos(angle)*n
   probe.x=x;probe.z=z;bounds(probe,angle,.22)
   if(Math.abs(probe.x-x)+Math.abs(probe.z-z)>.015)return false
  }
  return true
 }
 let state,locals,exit,guests,queue
 function clear(x,z,r=0){
  if(z<24||z>54)return false
  for(const [a,b] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]]){
   const q={x:x+a,z:z+b}
   village.limit(q,q.x,q.z,false)
   if(q.x!==x+a||q.z!==z+b||q.x<(q.z>38?-5.5:q.z>25&&q.z<30?-8:-9.5)||q.x>5.45)return false
  }
  return true
 }
 // Commit the landing before takeoff. Sidesteps, jumps, parries and retreats
 // all use the same contact rules as a grounded sweep.
 function entrance(f,dt,resolve,emit){
  const p=state.p
  if(guests.act(f,dt,resolve))return true
  if(f.hidden){
   f.hidden=false
   const side=p.x< -3?-1:1
   const elite=f.role==='raider'
   const x=clamp(p.x+side*.8,-7,2.4),z=Math.max(24,p.z-3.95)
   f.entering={t:0,x,z,from:elite?x:side*4.4,height:elite?3.32:3.18}
   f.action='drop';f.yaw=Math.atan2(p.x-x,2)
   emit('fall',f)
  }
  const e=f.entering
  if(!e)return false
  e.t+=dt
  const t=clamp((e.t-.11)/.62,0,1)
  f.x=e.from+(e.x-e.from)*t
  f.z=e.z-1.7*(1-t)
  f.y=e.height*(1-t*t)
  if(t>=1){
   f.entering=null;f.y=0;f.swing=.32;f.recover=.24;f.cd=.16
   f.reach=2.28;f.kind=0
   state.impact=.16;emit('slam',f)
   resolve(f)
  }
  return true
 }
 function start(emit){
  village.reset([])
  prepare()
  exit=''
  state=battle(true,emit,{constrain:bounds,visible,entrance,units:[],advance,awake(f,p){return !f.hidden&&p.z>21}})
  Object.assign(state.p,{x:0,z:52,hp:250,maxHp:250})
  locals=state.locals=[0,1].map(i=>({hp:42,max:42,r:.45,freed:false,fall:0,hidden:true,trigger:i?36:49,x:i?-4.6:-2.45,z:i?32:44,yaw:0,wait:.4,wind:0,swing:0,stun:0}))
  const hidden={hidden:true,hp:0,dead:2}
  state.cast=[hidden,hidden,...locals]
  guests=company(state,emit,{constrain:bounds,clear})
  guests.rest('troll',2.9,30.2,-2.2,'wake')
  // One after another down the street. The villagers count towards the same limit.
  queue=turns([
   {role:'stalker',hp:150,at:43},
   {breed:'orc',type:'run',at:39.5,d:4.2,far:9,pace:7.2},
   {breed:'troll',type:'wake',at:33.5},
   {role:'raider',hp:175,type:'mist',at:29.5,d:3.6}
  ])
  return state
 }
 function advance(dt,spawn){
  const p=state.p
  guests.tick(dt)
  if(p.z<22.5)return
  queue.tick(dt,state,e=>{
   if(e.breed)return guests.bring(e)
   const make=q=>{
    const f=Object.assign(spawn(e.role,q.x,q.z,e.hp,.1),{constrain:bounds})
    state.cast[+(e.role==='raider')]=f
    return f
   }
   return e.type?guests.bring(e,make):Object.assign(make({x:.65,z:40}),{hidden:true})
  })
 }
 function tick(dt,emit){
  const p=state.p
  if(p.z<21.8&&!exit)exit=p.x< -3?'Bakery Yard':'Bell Gate'
  if(p.z>=23.2)exit=''
  if(p.z<=20||state.p.lock&&!visible(p,state.p.lock))state.p.lock=null
  state.impact=Math.max(0,(state.impact||0)-dt)
  for(const f of locals){
   if(f.freed){f.fall+=dt;continue}
   if(f.hidden){
    if(p.z>f.trigger||p.z<22||living(state)>=cap)continue
    f.hidden=false;f.yaw=bearing(f,p)
   }
   const d=distance(f,p),a=p.attack
   if(a&&a.id!==f.last&&a.t>=a.contact&&a.t<a.contact+.07&&d<a.reach+.45&&(a.i===2||a.i===4||Math.abs(delta(bearing(p,f)-p.yaw))<(a.i===6?.24:1.5))&&visible(p,f)){
    f.last=a.id;f.wind=f.swing=0
    f.hp=Math.max(0,f.hp-Math.round(a.damage*(p.power?1.65:1)))
    f.freed=f.hp===0
    f.stun=f.freed?0:.7
    emit('break',f)
    if(f.freed){
     f.walk=false
     emit('freed',f)
     continue
    }
   }
   f.stun=Math.max(0,f.stun-dt);f.wait=Math.max(0,f.wait-dt)
   f.swing=Math.max(0,f.swing-dt)
   f.walk=false
   if(d>8.8||p.z<22.5){f.wind=0;continue}
   if(f.stun||f.swing)continue
   if(f.wind){
    if(f.wind<.21&&d>.93){
     const step=Math.min(d-.93,dt*3.1*Math.sin(Math.PI*f.wind/.21))
     f.x+=Math.sin(f.yaw)*step;f.z+=Math.cos(f.yaw)*step;bounds(f,f.yaw,step)
    }
    f.wind=Math.max(0,f.wind-dt)
    if(!f.wind){
     f.swing=.39;f.wait=1.15
     if(d<1.68&&Math.cos(bearing(f,p)-f.yaw)>.15&&visible(p,f)){
      if(p.guard||p.evade){f.stun=2;emit(p.guard?'parry':'perfect',f)}
      else if(!p.inv&&p.y<.74){p.hp=Math.max(0,p.hp-9);p.stun=.16;p.inv=.64;emit('hurt',p,undefined,{action:f===locals[0]?'punch':'scratch'})}
     }
    }
   }else{
    f.yaw=bearing(f,p)
    if(d>1.32){
     f.walk=true
     f.x+=Math.sin(f.yaw)*dt*3.68;f.z+=Math.cos(f.yaw)*dt*3.68
     bounds(f,f.yaw,dt*3.68)
    }else if(!f.wait)f.wind=.56
   }
  }
 }
 function draw(dt){
  const {p,time}=state
  if(pass){
   // The cliff at the first right turn hides every cedar until the player reaches the bend.
   pass.woods.visible=p.z<17
  }
  town.visible=p.z> -7
  village.update(dt,time,p,{id:'road',flags:[]},'',false)

 }
 function restore(route){
  prepare()
  exit=route
  Object.assign(state.p,{x:0,z:19,hp:state.p.maxHp})
 }
 return {kit,start,tick,draw,prepare,restore,get exit(){return exit},cameraLimit:village.cameraLimit}
}
