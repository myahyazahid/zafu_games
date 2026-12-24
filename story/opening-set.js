import * as T from 'three'
import {districtKit} from './district-kit.js'
import {masonry} from './village-assets.js'
import {matrix,skyDome} from './film-kit.js'
import evening from '../assets/films/sky-evening-v01.webp'
import {Reflector} from 'three/addons/objects/Reflector.js'
const {PI,sin,cos,max,min}=Math,V=T.Vector3

// The medicine cart. Two wheels and shafts for one person. Hands go to (+-.32, .77, -1.85).
export function handcart(get,kit){
 const root=new T.Group(),bed=new T.Group();root.add(bed)
 const body=get('cart-bed');body.position.y=.55;bed.add(body)
 if(kit){const lamp=kit.place(bed,'lantern',-.72,.5,-1.02,.36,0);lamp.position.y=.42}
 const wheels=[['cart-wheel-a',-.93],['cart-wheel-b',.93]].map(([n,x])=>{const w=get(n);w.position.set(x,.55,0);root.add(w);return w})
 return {root,bed,wheels,roll(d){for(const w of wheels)w.rotation.x=-d/.55}}
}

export function roadSet(kit,shade,get){
 let seed=9127
 const rand=(a=0,b=1)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647
 const root=new T.Group(),{add,flush,box,ico,cyl}=districtKit(root,rand),{block,finish}=masonry(kit.materials)
 const flushAll=(to=root)=>{const g=flush()||new T.Group();finish(g);to.add(g);return g}
 // A photographed sunset behind the village.
 const sky=skyDome(evening,150);root.add(sky)
 const glow=new T.Sprite(new T.SpriteMaterial({map:shade,color:0xffa85c,fog:false,transparent:true,opacity:.4,depthWrite:false,blending:T.AdditiveBlending}))
 glow.scale.setScalar(46);glow.position.set(-26,3,-84);root.add(glow)
 // Meadow and the road. The fork is at z = -6. Left leads into the trees.
 const main=z=>z>-4?0:.012*(z+4)**2
 const wrong=z=>z>-4?0:-.045*(z+4)**2
 const lift=(x,z)=>{
  const off=min(Math.abs(x-main(z)),z<-3&&z>-22?Math.abs(x-wrong(z)):99)
  const t=T.MathUtils.smoothstep(off,2.3,9)
  return t*(.55+.5*sin(x*.33+z*.21)+.35*sin(z*.17-x*.12))-(z<-30?(-(z+30))*.13*T.MathUtils.smoothstep(-z,30,46):0)
 }
 const ground=new T.PlaneGeometry(130,120,130,120).rotateX(-PI/2).translate(0,0,-32)
 const p=ground.attributes.position,rgb=[],tint=new T.Color(),grass=new T.Color(0x5b6a41),dry=new T.Color(0x9a7f45),mud=new T.Color(0x9a7260)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),off=min(Math.abs(x-main(z)),z<-3&&z>-24?Math.abs(x-wrong(z)):99)
  p.setY(i,lift(x,z)-.03)
  tint.copy(grass).lerp(dry,.5+.5*sin(x*.8+z*.5)*sin(z*.31)).multiplyScalar(rand(.82,1.1))
  tint.lerp(mud,1-T.MathUtils.smoothstep(off,1.5,2.7));rgb.push(tint.r,tint.g,tint.b)
 }
 ground.setAttribute('color',new T.Float32BufferAttribute(rgb,3));ground.computeVertexNormals()
 const land=new T.Mesh(ground,new T.MeshLambertMaterial({vertexColors:true}));land.receiveShadow=true;root.add(land)
 // Cobbled wheel lanes laid over the earth.
 const stone=new T.MeshStandardMaterial({map:kit.materials.road.map,normalMap:kit.materials.road.normalMap,color:0xc7a99b,roughness:.62,normalScale:new T.Vector2(1.1,1.1)})
 function lane(line,from,to,wide){
  const pos=[],uv=[],index=[]
  for(let z=from,i=0;z>=to;z-=.8,i++){
   for(let j=0;j<=4;j++){const x=line(z)+(j-2)/4*wide*(1+.09*sin(z*1.7+j));pos.push(x,lift(x,z)+.012,z);uv.push(x/3.1,z/3.1)}
   if(i)for(let j=0;j<4;j++){const a=i*5+j;index.push(a-5,a-4,a,a-4,a+1,a)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  if(g.attributes.normal.getY(0)<0){index.reverse();g.setIndex(index);g.computeVertexNormals()}
  const m=new T.Mesh(g,stone);m.receiveShadow=true;root.add(m)
 }
 lane(main,26,-58,3.3);lane(wrong,-6.4,-22,2.3)
 for(let i=0;i<150;i++){
  const z=rand(-55,24),side=i%2?1:-1,x=main(z)+side*rand(1.85,2.6),r=rand(.06,.2)
  block('rubble',0xb7a197,x,lift(x,z)+r*.3,z,r*1.4,r,r,0,i)
 }
 // Dry grass grows in clumps along both edges.
 const tufts={'grass-a':[],'grass-b':[]}
 for(let i=0;i<190;i++){
  const z=rand(-34,24),side=i%2?1:-1,x=main(z)+side*(2.3+rand()**1.8*8)
  if(z<-3&&z>-22&&Math.abs(x-wrong(z))<1.9)continue
  tufts[i%7?'grass-b':'grass-a'].push(matrix(x,lift(x,z)-.05,z,rand(0,6),rand(.65,1.15)))
 }
 for(const n in tufts){const g=get.many(n,tufts[n]);g.children.forEach(o=>{o.castShadow=false;o.material=o.material.clone();o.material.color.setHex(0xd8c49a)});root.add(g)}
 const o=new T.Object3D(),rails=[]
 for(let z=22;z>-32;z-=2.5){
  const a=main(z)+3.6,b=main(z-2.5)+3.6;rails.push(matrix((a+b)/2,(lift(a,z)+lift(b,z-2.5))/2-.08,z-1.25,Math.atan2(a-b,2.5)))
 }
 root.add(get.many('fence',rails))
 // Fork sign.
 block('wood',0x9c7058,-3.3,1.15,-6.6,.14,2.4,.14)
 block('wood',0xe0b58e,-2.7,1.95,-6.55,1.15,.27,.06,0,-.35);block('wood',0xa98468,-3.85,1.6,-6.6,1,.25,.06,0,.5,-.06)
 // The village. Nothing is burned yet.
 const warm=[],homes={'house-a':[],'house-c':[]}
 for(const [n,x,z,turn,s] of [['a',-9.6,-48,.5,.95],['c',-4.6,-55,.2,.82],['a',9.4,-57,-1.2,1],['a',17,-49,-.7,.9],['c',13.4,-52,-.4,.8],['a',22,-60,.6,1],['c',-15,-56,.5,.9],['a',-22,-50,1.9,.95],['a',30,-54,-.9,.95],['a',-11,-67,.2,1.05],['c',8,-69,0,.9],['a',-29,-60,.6,1]]){
  homes['house-'+n].push(matrix(x,lift(x,z)-.15,z,turn,s));warm.push([x,lift(x,z)+2.6*s,z+2.4])
 }
 for(const n in homes){const g=get.many(n,homes[n]);g.children.forEach(o=>{o.castShadow=false;o.material=o.material.clone();o.material.emissive.setHex(0xff9a4a);o.material.emissiveMap=o.material.map;o.material.emissiveIntensity=.16});root.add(g)}
 const tx=2.6,tz=-64,ty=lift(tx,tz),tower=get('tower');tower.position.set(tx,ty-.2,tz);tower.traverse(m=>{m.castShadow=false;if(m.isMesh){m.material=m.material.clone();m.material.color.multiplyScalar(.5)}});root.add(tower);warm.push([tx,ty+13.6,tz+3.4])
 const halo=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shade,color:0xff9a45,transparent:true,opacity:.4,depthWrite:false,blending:T.AdditiveBlending}),warm.length)
 warm.forEach(([x,y,z],i)=>{o.position.set(x,y,z);o.scale.setScalar(6.5);o.updateMatrix();halo.setMatrixAt(i,o.matrix)});root.add(halo)
 // Snow peaks far behind, already in shadow.
 const peaks=get.many('mountain',[[-78,-92,.4,1.5],[-34,-122,2.2,1.7],[22,-128,3.9,1.9],[74,-98,5.3,1.6],[104,-50,1.2,1.4],[-108,-42,3.1,1.4]].map(([x,z,a,s])=>matrix(x,-9,z,a,new V(s,s*1.15,s))))
 peaks.children.forEach(m=>{m.castShadow=m.receiveShadow=false;m.material=m.material.clone();m.material.color.setHex(0x8f7fb0);m.material.fog=false;m.material.emissive.setHex(0x3a2c4e)});root.add(peaks)
 // The guard post by the last bend.
 const gx=main(-30),gz=-30
 for(const s of [-1,1]){
  block('stone',0xb9a39b,gx+s*2.75,.75,gz,1,1.9,1);block('wood',0x8a5f50,gx+s*2.75,2.6,gz,.42,2.6,.42)
  block('wood',0x9c7058,gx+s*1.95,3.5,gz,1.9,.16,.2,0,0,s*.55)
  kit.place(root,'lantern',gx+s*2.75,1.68,gz+.52,.62,0)
  for(let j=0;j<7;j++)block('wood',j%2?0xb98767:0xcf9f7c,gx+s*(3.65+j*.42),.95+lift(gx+s*(3.65+j*.42),gz),gz,.38,2.2+.22*sin(j*2),.14)
 }
 block('wood',0x8a5f50,gx,4,gz,6.5,.36,.42)
 for(const s of [-1,1])block('roof',0xb06a5a,gx,4.45,gz+s*.5,7,.14,1.25,s*.55)
 kit.place(root,'barrel',gx+3.3,lift(gx+3.3,gz+1.5),gz+1.5,1.05,.4);kit.place(root,'crate',gx-3.4,lift(gx-3.4,gz+1.4),gz+1.4,.8,.3)
 flushAll()
 const trees=[]
 for(let i=0;i<64;i++){
  const z=rand(-44,30),side=i%2?1:-1,x=main(z)+side*(side<0?rand(5.2,24):rand(6.5,26))
  if(z<-3&&z>-24&&Math.abs(x-wrong(z))<3.2)continue
  if(z<-26&&Math.abs(x-main(z))<9)continue
  trees.push([x,z,rand(.5,.95)])
 }
 for(const [x,z] of [[-8.5,-15.5],[-13,-14],[-17,-18],[-10,-22],[-20,-24]])trees.push([x,z,1.05])
 const wood=get.many('spruce',trees.map(([x,z,s],i)=>matrix(x,lift(x,z)-1.1*s,z,i*2.4,s*1.25)));wood.children.forEach(m=>{m.receiveShadow=false});root.add(wood)
 // A puddle that holds the tower upside down.
 const shape=new T.Shape()
 for(let i=0;i<=40;i++){const a=i*PI/20,r=1+.13*sin(a*3)+.09*cos(a*5+1);shape[i?'lineTo':'moveTo'](1.45*r*cos(a),2.35*r*sin(a))}
 const puddle=new Reflector(new T.ShapeGeometry(shape),{textureWidth:640,textureHeight:360,color:0xb9a6a8,clipBias:.003})
 puddle.rotation.x=-PI/2;root.add(puddle)
 return {root,puddle,sky,lift,main,wrong,tower:new V(tx,ty+10,tz)}
}

export function kitchenSet(kit,shade,get,wolf){
 let seed=411
 const rand=(a=0,b=1)=>a+(b-a)*(seed=seed*16807%2147483647)/2147483647
 const root=new T.Group(),{add,flush,box,cyl,ico}=districtKit(root,rand),{block,finish}=masonry(kit.materials)
 for(let i=0;i<14;i++)block('wood',i%3?0xa97a61:0x95684f,-3.4+i*.52,-.05,0,.51,.1,6.2)
 for(let i=0;i<5;i++)block('plaster',0xd9b99c,-3+i*1.5,1.6,-3,1.5,3.3,.2)
 for(const s of [-1,1])block('plaster',0xc9a88d,s*3.5,1.6,0,.2,3.3,6.2)
 for(const x of [-3.4,-1.35,1.35,3.4])block('wood',0x7a5145,x,1.6,-2.88,.2,3.3,.14)
 for(const y of [.12,3.1])block('wood',0x7a5145,0,y,-2.88,7,.2,.14)
 for(let i=0;i<5;i++)block('wood',0x6d483d,0,3.25,-2.6+i*1.3,7,.2,.22)
 // Shutters on the left wall. They slam when the house goes dark.
 for(const s of [-1,1])block('wood',0x7a5145,-3.36,1.75,s*.62,.16,1.4,.1)
 for(const y of [1.08,2.42])block('wood',0x7a5145,-3.36,y,0,.16,.1,1.34)
 // Shelf with the medicine jars and hanging herbs.
 block('wood',0xa97a61,2.2,1.75,-2.68,1.5,.07,.36);block('wood',0xa97a61,2.2,2.3,-2.68,1.5,.07,.36)
 for(let i=0;i<4;i++)kit.place(root,i%2?'vase':'pot',1.7+i*.34,1.79,-2.66,.24+.05*(i%3),i)
 for(let i=0;i<3;i++)kit.place(root,i%2?'pot':'vase',1.8+i*.38,2.34,-2.66,.25,i*2)
 for(let i=0;i<4;i++){add(cyl,0x6d4a34,-2.5+i*.34,2.88,-2.6,.012,.35,.012);for(let j=0;j<5;j++)add(ico,i%2?0x6d7f4c:0x9a7c9c,-2.5+i*.34+.06*sin(j*2),2.62-j*.05,-2.6+.05*cos(j*3),.06,.09,.05)}
 const put=(n,x,y,z,yaw=0,s=1)=>{const o=get(n);o.position.set(x,y,z);o.rotation.y=yaw;o.scale.setScalar(s);root.add(o);return o}
 const table=put('table',0,0,-.55,PI/2),top=.745;table.scale.set(.92,.98,.98)
 const seats=[[-1.32,-.42],[1.36,-.5]].map(([x,z])=>put('stool',x,0,z,PI/2+x*.1))
 put('plate',-.42,top,-.5);put('loaf',-.42,top+.02,-.5,.5);put('plate',.44,top,-.55,1);put('cheese',.44,top+.02,-.55,2.2,.75);put('jug',.2,top,-.86,1.2,.85)
 put('bowl',2.2,1.785,-2.66,.5);const candle=put('candle',-.02,top,-.62)
 const g=flush();finish(g);root.add(g)
 const wick=new V(-.02,top+.315,-.62),flame=new T.Group();flame.position.copy(wick);root.add(flame)
 const halo=new T.Sprite(new T.SpriteMaterial({map:shade,color:0xff9a3f,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}))
 halo.position.copy(wick);halo.scale.setScalar(.6);root.add(halo)
 // The mug turns around its own middle, so it can fall and roll.
 const cup=new T.Group(),mug=get('mug');mug.position.y=-.06;cup.add(mug);root.add(cup)
 const shutters=[-1,1].map(s=>{
  const h=new T.Group(),m=masonry(kit.materials);m.block('wood',0xb98767,0,0,-s*.29,.05,1.26,.57);m.block('wood',0x7a5145,.035,.35,-s*.29,.04,.08,.57);m.block('wood',0x7a5145,.035,-.35,-s*.29,.04,.08,.57)
  m.finish(h);h.position.set(-3.27,1.75,s*.58);root.add(h);return h
 })
 const night=new T.Mesh(new T.PlaneGeometry(1.24,1.34),new T.MeshBasicMaterial({color:0x6f8fd0,fog:false}));night.position.set(-3.385,1.75,0);night.rotation.y=PI/2;root.add(night)
 // The shadow is cast by the real wolf from the memory, pressed flat against the wall.
 const beast=new T.Group(),body=wolf.scene,dark=new T.MeshBasicMaterial({color:0x0d0712,transparent:true,opacity:0,depthWrite:false,fog:false,stencilWrite:false})
 body.traverse(m=>{if(m.isLight)m.visible=false;if(m.isMesh){m.material=dark;m.frustumCulled=false;m.castShadow=m.receiveShadow=false}})
 body.rotation.y=-PI/2;beast.add(body);beast.position.set(0,0,-2.74);root.add(beast)
 const mixer=new T.AnimationMixer(body),step=mixer.clipAction(T.AnimationClip.findByName(wolf.animations,'walk_loop'));step.play()
 return {root,top,seats,flame,halo,cup,shutters,night,beast,dark,candle,walk(t){step.time=t%step.getClip().duration;mixer.update(0)}}
}

// What is left of the cart on the ridge. One wheel still turns.
export function wreck(get){
 const root=new T.Group(),cart=handcart(get);root.add(cart.root)
 cart.root.rotation.set(.12,.7,1.16);cart.root.position.set(-3.5,.5,55.2)
 for(const [x,z,y,s] of [[-1.6,54.1,.4,.55],[-2.5,56,2,.5]]){const p=get('stool');p.position.set(x,.12,z);p.rotation.set(1.4,y,.3);p.scale.setScalar(s*1.6);root.add(p)}
 // Spruces close the ridge behind the first step.
 const trees=[[-14,60,.8],[-10.5,58.5,.95],[-7.6,60.2,.7],[-5,63,1.05],[-1.8,64.5,.85],[1.6,63.6,.95],[4.8,64.4,1.1],[8.2,61,.8],[11.5,59,.95],[-3.4,66,.75],[14.5,60.5,1],[-9,64,1.1],[6.4,67,1.1],[-1,68,1.1]]
 root.add(get.many('spruce',trees.map(([x,z,s],i)=>matrix(x,-1.2*s,z,i*2.1,s*1.25))))
 return {root,draw(t){cart.wheels[1].rotation.x=t*.75}}
}
