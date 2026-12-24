import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {prisonKit,lampCount} from './prison-kit.js'
import {chain} from './sister.js'
import {filmKit} from './film-kit.js'
import {unpack} from './village-cast.js'
import {bytesOf} from './bytes.js'
import {breathe} from './pace.js'
import {floor,region,ring,pillars,well,anchor,bars} from './prison-route.mjs'
import crate from '../assets/environment/village/wooden_crate_01.glb'
import barrel from '../assets/environment/village/wine_barrel_01.glb'
import lantern from '../assets/environment/village/wooden_lantern_01.glb'
import bucket from '../assets/environment/village/wooden_bucket_01.glb'
const {sin,cos,PI,abs,min,max,hypot,floor:down,ceil,atan2}=Math,rad=PI/180
const {smoothstep:ease,lerp}=T.MathUtils
// Greys and iron. Textures carry the detail, these set the mood of each place.
const stone=0x8f97ab,cold=0x76829c,pale=0xb4b9c6,dark=0x555d70,rusty=0xe9d3c4,steel=0xaeb4c2,brass=0xd8a25a,timber=0xb49a80
let seed=904
const rng=()=>((seed=seed*16807%2147483647)/2147483647)
async function props(files){
 const all=new Map()
 await Promise.all(Object.entries(files).map(async([n,f])=>{const g=await new GLTFLoader().parseAsync(bytesOf(f).buffer,'');all.set(n,g.scene)}))
 const get=n=>all.get(n)
 get.many=(n,list)=>{
  const g=new T.Group(),src=get(n);src.updateMatrixWorld(true)
  src.traverse(m=>{if(!m.isMesh)return;if(m.material.name.endsWith('_glass'))m.material=new T.MeshBasicMaterial({color:0xffbe5c,toneMapped:false});m.material.envMapIntensity=0
   const o=new T.InstancedMesh(m.geometry,m.material,list.length);list.forEach((x,i)=>o.setMatrixAt(i,x.clone().multiply(m.matrixWorld)));o.receiveShadow=true;o.computeBoundingSphere();g.add(o)})
  return g
 }
 return get
}
export async function prison(scene,shade){
 seed=904
 const kit=await prisonKit(scene,shade),{geo}=kit
 const box=kit.box,add=kit.add
 // ---------------------------------------------------------------- shared pieces
 function torch(x,y,z,yaw,k=1.25){
  // An iron arm out of the wall, a cage of coals and the filmed fire above it.
  const dx=sin(yaw),dz=cos(yaw),X=x+dx*.42,Z=z+dz*.42
  add('cube','iron',steel,x+dx*.04,y-.1,z+dz*.04,.2,.62,.07,0,yaw)
  add('rod','iron',rusty,x+dx*.21,y-.2,z+dz*.21,.055,.5,.055,PI/2-.35,yaw)
  add('drum','iron',steel,X,y-.02,Z,.2,.12,.2);add('ring','iron',rusty,X,y+.06,Z,.17,.17,.4,PI/2);add('ring','iron',rusty,X,y+.27,Z,.2,.2,.4,PI/2)
  for(let i=0;i<6;i++){const a=i*PI/3;add('cube','iron',rusty,X+.18*sin(a),y+.16,Z+.18*cos(a),.025,.34,.025,.12*cos(a),0,-.12*sin(a))}
  add('drum','shine',0xff7a26,X,y+.1,Z,.24,.1,.24)
  kit.flame(X,y+.1,Z,.95,k)
 }
 function column(x,y,z,r,h,c=pale){
  add('cube','cut',c,x,y+.16,z,r*3.1,.32,r*3.1);add('column','cut',c,x,y+.3,z,r*2,h-.52,r*2);add('cube','cut',c,x,y+h-.12,z,r*3,.24,r*3)
 }
 // Bars with cross pieces and a frame. `along` is the direction of the row.
 function grate(x,y,z,w,h,yaw=0,gap=.24,c=rusty){
  const n=max(2,Math.round(w/gap)),dx=cos(yaw),dz=-sin(yaw)
  for(let i=0;i<=n;i++){const u=(i/n-.5)*w;add('rod','iron',c,x+dx*u,y+h/2,z+dz*u,.055,h,.055)}
  for(const v of [.06,.36,.68,.95])add('cube','iron',v===.06||v===.95?steel:c,x,y+h*v,z,w+.08,.085,.05,0,yaw)
 }
 function lockplate(x,y,z,yaw){add('cube','iron',steel,x,y,z,.42,.52,.13,0,yaw);add('cube','iron',0x222222,x+sin(yaw)*.07,y-.04,z+cos(yaw)*.07,.06,.17,.02,0,yaw);for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])add('drum','iron',brass,x+cos(yaw)*i*.16+sin(yaw)*.07,y+j*.2,z-sin(yaw)*i*.16+cos(yaw)*.07,.05,.03,.05,PI/2,yaw)}
 function ivy(x,y,z,yaw,w,l){
  const dx=cos(yaw),dz=-sin(yaw)
  for(let k=0;k<w*4;k++){
   const u=(rng()-.5)*w,len=l*(.35+.65*rng())
   for(let v=0;v<len;v+=.17){const s=.16+rng()*.12,o=.06*sin(v*4+k);add('leaf','cloth',[0x53663a,0x6b7a42,0x3f5534,0x7d8347][down(rng()*4)],x+dx*(u+o)+sin(yaw)*(.05+rng()*.07),y-v,z+dz*(u+o)+cos(yaw)*(.05+rng()*.07),s*1.6,s*1.6,s*1.6,.5*rng()-.5,yaw+rng()-.5,rng()*2-1)}
  }
 }
 const cloth=new Map()
 // Hanging cloth with folds. The hem is torn when `torn` is set.
 function drape(w,h,folds=5,torn=0){
  const id=[w,h,folds,torn].join();if(cloth.has(id))return cloth.get(id)
  const g=new T.PlaneGeometry(w,h,24,10),p=g.attributes.position
  for(let i=0;i<p.count;i++){const x=p.getX(i),v=.5-p.getY(i)/h,k=sin(x/w*PI*2*folds);p.setZ(i,k*.05*(.35+v)+.03*sin(v*7+x*3));if(v>.95)p.setY(i,p.getY(i)+torn*(.5+.5*sin(x*23)*cos(x*9)))}
  g.computeVertexNormals();cloth.set(id,g);return g
 }
 function banner(x,y,z,yaw,w=1.1,h=2.7){
  add(drape(w,h,2),'cloth',0x5b1822,x,y-h/2,z,1,1,1,0,yaw);const X=x+.07*sin(yaw),Z=z+.07*cos(yaw)
  add('rod','iron',brass,x,y+.02,z,.06,w+.3,.06,0,yaw,PI/2)
  // The split sun of the Order.
  add('ring','cloth',0xd9a64c,X,y-h*.42,Z,.25,.25,.5,0,yaw);for(let i=0;i<8;i++)add('spike','cloth',0xd9a64c,X+cos(yaw)*.36*cos(i*PI/4),y-h*.42+.36*sin(i*PI/4),Z-sin(yaw)*.36*cos(i*PI/4),.09,.17,.02,0,yaw,i*PI/4-PI/2)
  add('cube','cloth',0xd9a64c,X,y-h*.42,Z,.035,.62,.02,0,yaw,.22)
 }
 function rubble(x,z,r,n,y=0){for(let i=0;i<n;i++){const a=rng()*7,d=r*rng()**.6,s=.05+rng()**3*.3;add('rock','wall',cold,x+d*sin(a),y+s*.35,z+d*cos(a),s,s*.7,s*1.1,rng()*3,rng()*3)}}
 // One wall of a straight room, cut around its openings. It follows a sloping floor.
 function wall(x0,z0,x1,z1,y,h,open=[],{c=stone,windows=false}={}){
  const len=hypot(x1-x0,z1-z0),ux=(x1-x0)/len,uz=(z1-z0)/len,yaw=atan2(-uz,ux),nx=sin(yaw),nz=cos(yaw)
  const put=(a,b,lo,hi,off=0,m='wall',col=c,t=.8)=>{const u=(a+b)/2,X=x0+ux*u,Z=z0+uz*u;box(m,col,X-nx*(t/2+off),(lo+hi)/2,Z-nz*(t/2+off),b-a,hi-lo,t,0,yaw)}
  const cuts=[0,len,...open.flatMap(o=>[o[0],o[1]])];for(let u=2.4;u<len;u+=2.4)cuts.push(u)
  cuts.sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i];if(b-a<.02)continue
   const u=(a+b)/2,X=x0+ux*u+nx*.3,Z=z0+uz*u+nz*.3,Y=y(X,Z),o=open.find(o=>u>o[0]&&u<o[1])
   if(!o||o[2]<h)put(a,b,o?Y+o[2]:Y-1.6,Y+h)
   if(!o){put(a,b,Y-.3,Y+.34,-.12,'cut',pale,.3);put(a,b,Y+h-.5,Y+h-.22,-.14,'cut',pale,.32)}
  }
  for(const [a,b,h2] of open){
   if(h2>=h)continue
   const X=x0+ux*(a+b)/2,Z=z0+uz*(a+b)/2,Y=y(X+nx*.4,Z+nz*.4),r=(b-a)/2
   for(const s of [-1,1])add('cube','cut',pale,X+ux*s*(r+.12),Y+(h2-.1)/2,Z+uz*s*(r+.12),.42,h2-.1,1.05,0,yaw)
   add('cube','cut',pale,X,Y+h2+.02,Z,2*r+.9,.36,1.08,0,yaw)
  }
 }
 function room(zone,x0,x1,z0,z1,h,{y=()=>0,open={},roof=true,c=stone,floorMat='road',every=4.8,slope}={}){
  kit.in(zone).from()
  // n is the side with small z. Openings are measured from the west or the north corner.
  wall(x0,z0,x1,z0,y,h,(open.n||[]).map(([a,b,t])=>[a-x0,b-x0,t]),{c})
  wall(x1,z1,x0,z1,y,h,(open.s||[]).map(([a,b,t])=>[x1-b,x1-a,t]),{c})
  wall(x0,z1,x0,z0,y,h,(open.w||[]).map(([a,b,t])=>[z1-b,z1-a,t]),{c})
  wall(x1,z0,x1,z1,y,h,(open.e||[]).map(([a,b,t])=>[a-z0,b-z0,t]),{c})
  const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0
  if(!slope){box(floorMat,0xaab0bc,cx,y(cx,cz)-.25,cz,w+.9,.5,d+.9)}
  if(roof&&!slope){box('wall',dark,cx,y(cx,cz)+h+.2,cz,w+1.6,.5,d+1.6)
   // Ribs across the shorter side.
   const long=w>d,L=long?w:d,S=long?d:w,n=max(1,Math.round(L/every))
   for(let i=0;i<=n;i++){const u=-L/2+L*i/n,X=long?cx+u:cx,Z=long?cz:cz+u,Y=y(cx,cz)+h-S*.32-.1;add('arch','cut',pale,X,Y,Z,S/2-.2,S*.3,.62,0,long?PI/2:0)}
  }
 }
 // Steps between two heights along x or z.
 function steps(axis,a,b,y0,y1,c0,c1,mat='step'){
  const n=max(1,Math.round(abs(y1-y0)/.17)),run=(b-a)/n
  for(let i=0;i<n;i++){const u=a+run*(i+.5),y=lerp(y0,y1,(i+.5)/n),w=c1-c0,m=(c0+c1)/2
   if(axis==='x')box(mat,0xb9bfca,u,y-.5,m,abs(run)+.05,1,w);else box(mat,0xb9bfca,m,y-.5,u,w,1,abs(run)+.05)
  }
 }
 // ---------------------------------------------------------------- A · Temple Stairway
 const open12=(x,z)=>floor(x,z)
 room('stairs',-6.4,-1.6,35.4,41,5.2,{y:(x,z)=>12-1.2*min(1,max(0,(39-z)/3.6)),slope:true,open:{s:[[-6.4,-1.6,9]],n:[[-6.4,-1.6,9]]}})
 room('stairs',-15.4,-1.6,30.6,35.4,6,{y:x=>10.8-1.4*min(1,max(0,(-6.4-x)/4.2)),slope:true,open:{s:[[-6.4,-1.6,9]],n:[[-15.4,-10.6,9]]}})
 room('stairs',-15.4,-10.6,13.4,30.6,6.6,{y:(x,z)=>9.4-1.4*min(1,max(0,(30.6-z)/9.6)),slope:true,open:{s:[[-15.4,-10.6,9]],n:[[-15.4,-10.6,9]]}})
 kit.in('stairs').from()
 box('road',0xaab0bc,-4,11.75,40.4,5.6,.5,2.8);steps('z',39,35.4,12,10.8,-6.6,-1.4)
 box('road',0xaab0bc,-4,10.55,33,5.2,.5,5.4);steps('x',-6.4,-10.6,10.8,9.4,30.4,35.6)
 box('road',0xaab0bc,-13.1,9.15,33,5.2,.5,5.4);steps('z',30.6,21,9.4,8,-15.6,-10.4);box('road',0xaab0bc,-13,7.75,16.6,5.6,.5,9)
 // Ivy, broken lancets with the last sun behind them, and drops of blue medicine that lead down.
 for(const [x,z,yaw,y] of [[-6.36,37.2,PI/2,16.3],[-1.64,38.4,-PI/2,16.8],[-4,35.36,PI,17],[-1.64,33,-PI/2,16.4],[-9,30.64,0,15.8],[-15.36,33,PI/2,15.2],[-15.36,26,PI/2,15.4],[-10.64,24,-PI/2,15.2],[-15.36,18,PI/2,14.4]])ivy(x,y,z,yaw,2.4,3.4)
 for(const [x,z,yaw] of [[-6.32,38.6,PI/2],[-1.68,36.4,-PI/2],[-7.4,35.32,PI],[-10.2,35.32,PI]]){const y=13.4-(z<36?1.4:0);add('pane','window',0xffd9a4,x,y+1,z,1.3,2.1,1,0,yaw);add('arch','cut',pale,x,y+1.25,z,.72,.76,.2,0,yaw);kit.lamp(x+sin(yaw)*.7,y+1,z+cos(yaw)*.7,.75)}
 for(const [x,z,yaw,y] of [[-15.3,29,PI/2,10.9],[-10.7,20,-PI/2,10.1],[-15.3,14.8,PI/2,10.1]])torch(x,y,z,yaw)
 for(let i=0;i<34;i++){const u=i/34,x=u<.3?-4+.5*sin(i*3):u<.55?lerp(-4,-12.6,(u-.3)/.25):-12.8+.6*sin(i*2),z=u<.3?lerp(40,33,u/.3):u<.55?33+.5*sin(i*5):lerp(33,13,(u-.55)/.45),s=.03+.06*rng();add('drum','shine',0x2f8fd6,x,open12(x,z)+.035,z,s*1.6,.008,s)}
 for(const s of [-1,1])column(-13+s*2.75,8,13.2,.4,5.4)
 rubble(-14.7,24,.8,14,8.6);rubble(-2.2,31.4,.8,14,10.8)
 await breathe()
 // ---------------------------------------------------------------- B · the round well
 kit.in('well')
 const slabArc=(r0,r1,a0,a1,y,mat,n)=>{
  const g=new T.RingGeometry(r0,r1,n,1,0,(a1-a0)*rad);g.rotateX(-PI/2);g.rotateY((a0-90)*rad)
  kit.from(0,y,0);return kit.mesh(g,mat)
 }
 // RingGeometry starts at +X and runs toward -Z after the turn, so mirror it into our angles.
 const arcs=(a0,a1)=>{const n=ceil((a1-a0)/5),p=[],k=[];for(let i=0;i<=n;i++){const t=(a0+(a1-a0)*i/n)*rad;for(const r of [well.floor+.1,well.wall+.6])p.push(r*sin(t),0,r*cos(t));if(i)k.push(2*i-2,2*i-1,2*i,2*i,2*i-1,2*i+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(p.filter((_,i)=>i%3<2),2));g.setIndex(k);g.computeVertexNormals();return g}
 kit.from(0,8,0);kit.mesh(arcs(160,448),'road')
 {const g=new T.CircleGeometry(well.floor+.9,64);g.rotateX(-PI/2);kit.from(0,0,0);kit.mesh(g,'road')}
 const between=(a,c,half)=>abs(((a-c+540)%360)-180)<half
 const stairTop=a=>8*(1-ease01((a-92)/54))
 function ease01(t){return min(1,max(0,t))}
 const lowGates=[[235,12.6,4.1],[284,11,4.1],[180,13.6,3.7]]
 for(let i=0;i<48;i++){
  const a=i*7.5+3.75,mid=a%360,stair=mid>88&&mid<160
  // Inner wall below the gallery, lowered beside the broken stairs so the hall stays in view.
  const top=stair?max(3.6,stairTop(mid)-.02):7.98,gate=lowGates.find(g=>between(mid,g[0],g[1])),from=gate?gate[2]:-.4
  if(top>from+.05){kit.ring(a,well.floor+.02);box('wall',cold,0,(top+from)/2,.6,1.74,top-from,1.2);if(!gate)box('cut',pale,0,.2,-.06,1.7,.5,.3)}
  if(!stair){kit.ring(a,well.floor-.12,7.72);box('cut',pale,0,0,.1,1.72,.42,.72);box('cut',pale,0,-.34,.24,1.72,.24,.5)}
  // Outer wall. It rises far past the gallery and goes down with the stairs.
  const low=mid>84&&mid<212?-.4:7.4,door=[[-46.5+360,8.4,12.4],[78.5,7.4,12.1],[154.5,8,4.2]].find(g=>between(mid,g[0],g[1])),start=door?door[2]:low
  kit.ring(a,well.wall+.42);box('wall',stone,0,(start+23)/2,.5,2.48,23-start,1)
  if(!door){box('cut',pale,0,low>5?8.18:0,-.06,2.44,.5,.3)}
  for(const y of [14.6,20.6])box('cut',pale,0,y,-.16,2.5,.44,.66)
  box('cut',pale,0,15.7,-.36,2.42,.16,.34)
 }
 // Bays: half columns, an arch, a barred window. Some still burn.
 for(let i=0;i<24;i++){
  const a=i*15+7.5
  kit.ring(i*15,well.wall+.3);const stair=i*15>86&&i*15<166,base=stair?stairTop(i*15):8
  if(![75,315,150,165].includes(i*15))column(0,base,0,.34,14.5-base)
  column(0,14.8,.05,.26,5.8)
  kit.ring(a,well.wall+.38)
  const doorway=between(a,313.5,14)||between(a,78.5,9)
  add('arch','cut',pale,0,12.2,-.06,1.86,1.75,.5)
  if(!doorway&&!(a>86&&a<166)){const warm=[1,0,1,1,0,1,0][i%7];add('pane','window',warm?0xffc27a:0x2b4356,0,10.6,-.13,2,3.1,1,0,PI);add('arch','cut',pale,0,11.4,-.1,1.04,1,.26);if(warm)kit.lamp(0,10.7,-1.2,.5)}
  add('pane','window',(i*5)%3?0xe89a4e:0x33506a,0,17.6,-.14,1.5,2.6,1,0,PI);add('arch','cut',pale,0,18.3,-.1,.8,.8,.24)
  for(let j=-2;j<3;j++)add('baluster','cut',pale,j*.92,14.82,-.44,.8,.86,.8)
  if(i%4===1&&!stair)banner(0,16.5,-.62,PI,1,2.3)
 }
 // The rail. Balusters stop where the stairs broke away.
 const broken=a=>a>101&&a<107||a>127&&a<134
 for(let i=0;i<220;i++){
  const a=-200+i*1.6364,m=(a+360)%360,y=m>88&&m<160?stairTop(m):8
  if(m>88&&broken(m)||m>146&&m<160)continue
  kit.ring(a,13.32,y);add('baluster','cut',pale,0,.1,0,1,.72,1)
  if(i%2===0){box('cut',pale,0,.05,0,.82,.12,.4,m>92&&m<146?-.52:0);box('cut',pale,0,.88,0,.82,.15,.42,m>92&&m<146?-.52:0)}
  if(i%10===5){box('cut',pale,0,.52,0,.46,1.08,.5);add('finial','cut',pale,0,1.06,0,.4,.42,.4)}
 }
 for(let i=0;i<41;i++){const a=92+i*54/40;kit.ring(a,15.75,stairTop(a));box('step',0xb4bac6,0,-.45,0,.5,.9,3.6)}
 kit.from();{const p=arcs(144,166);kit.from(0,.012,0);kit.mesh(p,'road')}
 {const p=arcs(86,93);kit.from(0,8,0);kit.mesh(p,'road')}
 for(const a of [103,131]){const {x,z}=ring(a,14.3);kit.from();rubble(x,z,.7,16,stairTop(a))}
 // Iron closes the parts of the ring that lead nowhere.
 for(const a of [-64.5,163]){kit.ring(a,15.8,a<0?8:0);grate(0,0,0,4.6,a<0?4:4.4,PI/2)}
 // Torches of the ring and of the hall.
 for(const a of [-30,0,30,60])  {kit.ring(a,well.wall+.02);torch(0,10,0,PI)}
 for(const a of [105,135]){kit.ring(a,well.wall+.02);torch(0,stairTop(a)+2.2,0,PI)}
 for(const a of [20,65,110,155,205,258,310,340]){kit.ring(a,well.floor-.02);if(a<88||a>160||stairTop(a)>3.4)torch(0,2.7,0,PI,1.35)}
 // Cells sunk into the lower wall.
 for(const a of [42,87,322,358]){kit.ring(a,well.floor-.08);add('pane','window',0x2d3a48,0,1.75,0,2.3,3.3,1,0,PI);grate(0,0,-.1,2.2,3,0,.22);add('arch','cut',pale,0,2.1,-.02,1.2,1.25,.4);lockplate(.4,1.3,-.16,PI)}
 for(const [a,h] of [[235,4.1],[284,4.1],[180,3.7]]){const w=a===180?3.05:2.35;kit.ring(a===180?180:a,12.55);if(a===180){kit.from(0,0,-12.5,PI)}else if(a===235)kit.from(-11.7,0,-7,-PI/2);else kit.from(-12.35,0,3,-PI/2)
  for(const s of [-1,1])column(s*(w+.2),0,-.15,.3,h);add('arch','cut',pale,0,h-.35,-.1,w+.1,1.35,.9);box('cut',pale,0,h+.12,-.02,2*w+1.4,.3,1)}
 await breathe()
 // Four pillars, each tied to the ring by a flying beam. One of them carries the marks of his axe.
 pillars.forEach((p,i)=>{
  kit.from(p.x,0,p.z,atan2(p.x,p.z));column(0,0,0,.52,7.3);add('column','cut',pale,0,.3,0,1.32,2.1,1.32)
  box('cut',pale,0,7.45,2.4,.8,.6,5.2);box('cut',pale,0,7,3.6,.55,.5,2.4,0,0,-.35)
  torch(0,2.9,-.72,PI,1.35);for(const y of [1.2,4.4])add('drum','iron',rusty,0,y,0,1.16,.2,1.16)
  add('chain','iron',rusty,.62,3.2,0,.2,.26,.2);kit.chain(.64,3.1,0,.7,1.1,.12,.15)
 })
 {const p=pillars[0],a=atan2(-p.x,-p.z);kit.from(p.x,0,p.z,a-.4);for(const [y,t] of [[1.5,.35],[2.05,-.3],[1.1,-.2]])add('cube','cut',0x4a4640,0,y,.47,.7,.075,.16,0,0,t);rubble(0,.9,.9,20)}
 // Great wheel, beams and the counterweight.
 kit.from();for(const z of [-.75,.75])box('wood',timber,0,14.7,z,37,.62,.5);for(let x=-15;x<=15;x+=5)box('iron',steel,x,14.7,0,.24,.8,2.2)
 const wheelY=12.6;for(const z of [-.42,.42]){add('ring','iron',rusty,0,wheelY,z,1.35,1.35,2);add('ring','iron',steel,0,wheelY,z,.38,.38,2);for(let i=0;i<8;i++)box('wood',timber,.68*cos(i*PI/4),wheelY+.68*sin(i*PI/4),z,1.3,.14,.12,i*PI/4)}
 add('drum','wood',timber,0,wheelY,0,1.8,.9,1.8,PI/2);add('rod','iron',steel,0,wheelY,0,.2,2.2,.2,PI/2);for(const z of [-.75,.75])box('iron',steel,0,13.6,z,.34,2.1,.16)
 for(const [x,z,h] of [[4.2,-8.6,4],[-8.6,4.6,5.2],[8.8,3.4,6.2]]){kit.chain(x,h+1.6,z,x,h+10,z,.2);add('spike','iron',rusty,x,h+1.4,z,.5,.5,.5,PI)}
 // Hooks over the hall.
 {const g=new T.TorusGeometry(.32,.055,6,14,PI*1.35);for(const [x,z,y] of [[-4.4,-3.4,3.9],[3.6,-6.4,4.3],[-3.2,7,4.1],[7.4,-1.8,3.8]]){kit.chain(x,y+.4,z,x,14.4,z,.17);add(g,'iron',steel,x,y,z,1,1,1,0,rng()*3,-.4)}}
 // The divided sun in the floor of the hall, and gratings that drain it.
 for(let i=0;i<72;i++){kit.ring(i*5,5.1);box('step',0x545c6c,0,.012,0,.42,.03,.13);if(i%3===0){kit.ring(i*5,5.62);box('step',0x545c6c,0,.012,0,.09,.03,.62)}}
 kit.from();box('step',0x3f4655,.06,.013,0,.12,.03,10.1,0,.14)
 rubble(-9,7,1.6,24);rubble(9.4,-6,1.6,24);rubble(7,9,1.4,18)
 // ---------------------------------------------------------------- E · Lyra's cell
 kit.in('well').from()
 box('road',0x9aa2b2,0,-.25,-14.9,6.4,.5,5);box('wall',cold,0,2,-17.4,7.4,5,.8);for(const s of [-1,1])box('wall',cold,s*3.3,2,-14.9,.8,5,5.2)
 box('wall',dark,0,4.35,-14.9,7.4,.7,5.4);for(const z of [-13.7,-16.4])add('arch','cut',pale,0,2.2,z,2.75,1.65,.4)
 add('pane','window',0x6fa6d8,1.6,2.55,-16.97,.9,1.3,1);add('arch','cut',pale,1.6,2.75,-16.95,.5,.5,.25)
 {// A bed of planks and straw, a bucket, and the ring that holds her chain.
  box('wood',timber,-2.1,.42,-16.1,1.3,.12,1.5);for(const [x,z] of [[-2.65,-16.7],[-1.55,-16.7],[-2.65,-15.5],[-1.55,-15.5]])box('wood',timber,x,.2,z,.12,.42,.12)
  add(drape(1.2,1.3,2,.03),'cloth',0x5a5146,-2.1,.525,-16.1,1,1,1,-PI/2)
  for(let i=0;i<150;i++)box('cloth',[0xa58d56,0x8a7444,0xb8a069][i%3],-1.4+rng()*3.6,.02+.03*rng(),-16.6+rng()*2.2,.26,.012,.018,.2*rng()-.1,rng()*6)
  add('cube','iron',steel,1.1,1.72,-16.95,.3,.3,.08);add('ring','iron',rusty,1.1,1.68,-16.84,.13,.13,1.6)
 }
 torch(-1.2,2.3,-16.96,0,.8)
 // ---------------------------------------------------------------- C1 · Guard Quarters
 room('quarters',18.4,19.4,1.4,5.6,3.9,{y:()=>8,roof:false,open:{w:[[1.4,5.6,3.7]],e:[[1.4,5.6,3.7]]}})
 room('quarters',19.4,33,-5,9,5,{y:()=>8,c:0xa39c94,open:{w:[[1.4,5.6,3.7]],n:[[28,32.4,3.8]]}})
 const qy=(x,z)=>8*(1-ease01((-6-z)/13.6))
 room('quarters',28,32.4,-20.4,-5.8,4.6,{y:qy,slope:true,open:{s:[[28,32.4,9]],n:[[28,32.4,9]]}})
 kit.in('quarters').from();box('road',0xaab0bc,18.8,7.75,3.5,2.6,.5,5);steps('z',-6,-19.6,8,0,27.8,32.6);box('road',0xaab0bc,30.2,-.25,-20.2,5,.5,1.4)
 for(let i=0;i<7;i++){const z=-6.4-i*2.1,y=qy(0,z);box('wall',dark,30.2,y+5.6,z,6,2,2.5)}
 torch(28.05,6.4,-10.5,PI/2);torch(32.35,3.4,-16.4,-PI/2)
 for(const [x,z,yaw] of [[21.6,8.95,PI],[26,8.95,PI],[30.6,8.95,PI],[32.95,4,-PI/2],[24,-4.95,0]])banner(x,12.2,z,yaw,1.2,2.6)
 for(const [x,z,yaw] of [[23.8,8.95,PI],[28.4,8.95,PI],[32.95,-1,-PI/2],[21.6,-4.95,0]])torch(x,10.3,z,yaw,1.2)
 // ---------------------------------------------------------------- C · Lower Cell Block
 room('block',3,33.4,-28,-20.4,4.9,{open:{s:[[4.6,9,3.9],[28,32.4,3.9]],w:[[-26.4,-22,3.6]]}})
 room('block',4.6,9,-20.4,-16.4,4.2,{open:{s:[[4.6,9,9]],n:[[4.6,9,9]]}})
 kit.in('block').from()
 for(let i=0;i<6;i++){const x=6.6+i*4.6;kit.from(x,0,-27.9);add('pane','window',i%2?0x5e3417:0x24303c,0,1.7,0,2.9,3.2,1);grate(0,0,.14,2.9,3.1);lockplate(.5,1.35,.2,0);add('arch','cut',pale,0,2,.06,1.6,1.4,.5);if(i%2)kit.lamp(0,1.6,1,.5)}
 kit.from();for(const x of [12.2,17.4,22.6]){kit.from(x+2.2,0,-20.5,PI);add('pane','window',0x24303c,0,1.7,0,2.9,3.2,1);grate(0,0,.14,2.9,3.1);lockplate(.5,1.35,.2,0);add('arch','cut',pale,0,2,.06,1.6,1.4,.5)}
 kit.from();for(const [x,z,yaw] of [[8.9,-27.95,0],[18.1,-27.95,0],[27.3,-27.95,0],[11.4,-20.45,PI],[25.8,-20.45,PI]])torch(x,2.8,z,yaw)
 column(12.6,0,-22,.5,4.8);for(const x of [10,20.5,31])kit.chain(x,4.8,-25.6,x,2.4,-25.6,.16);rubble(30,-26.4,1.4,20);rubble(5,-27,1,14);banner(3.05,3.9,-27.2,PI/2,.9,2.2)
 await breathe()
 // ---------------------------------------------------------------- D · Blood Extraction Room
 room('blood',1.4,3,-26.4,-22,3.7,{open:{w:[[-26.4,-22,9]],e:[[-26.4,-22,9]]}})
 room('blood',-16.4,1.4,-33,-19.6,5.4,{c:0x8a9aa0,open:{e:[[-26.4,-22,3.6]],s:[[-16.4,-11.6,4]]}})
 room('blood',-16.4,-11.6,-19.6,-4.8,4.6,{c:0x8a9aa0,open:{n:[[-16.4,-11.6,9]],e:[[-9.2,-4.8,3.8]]}})
 kit.in('blood').from();box('road',0xaab0bc,-11.6,-.24,-7,2.6,.5,4.6)
 for(const [x,z,yaw] of [[-3,-32.95,0],[-10,-32.95,0],[1.35,-29.4,-PI/2],[-7,-19.65,PI],[-16.35,-15,PI/2],[-11.65,-12.6,-PI/2]])torch(x,2.8,z,yaw,1)
 medical()
 await breathe()
 // ---------------------------------------------------------------- F, G · Ancient Corridor
 const cy=x=>-3*ease01((-18.6-x)/8)
 room('corridor',-31.4,-13,.8,5.2,5.4,{y:cy,slope:true,c:cold,open:{e:[[.8,5.2,4]],s:[[-31.4,-26.6,9]]}})
 room('corridor',-31.4,-26.6,5.2,24,5.6,{y:()=>-3,c:cold,open:{n:[[-31.4,-26.6,9]],w:[[19.6,24,9]]}})
 room('corridor',-45.4,-31.4,19.6,24,5.6,{y:()=>-3,c:cold,open:{e:[[19.6,24,9]],w:[[19.6,24,9]]}})
 kit.in('corridor').from();box('road',0xaab0bc,-15.6,-.25,3,6.2,.5,5);steps('x',-18.6,-26.6,0,-3,.6,5.4);box('road',0xaab0bc,-29,-3.25,3,5.4,.5,5.2)
 for(let i=0;i<8;i++)box('wall',dark,-14.2-i*2.4,cy(-14.2-i*2.4)+6.1,3,2.7,1.6,5.6)
 for(const [x,z,yaw,y] of [[-19,.85,0,1.9],[-24.6,5.15,PI,.2],[-31.35,3,PI/2,-.3],[-26.65,8.6,-PI/2,-.4],[-31.35,14.6,PI/2,-.4],[-34,19.65,0,-.4],[-41,23.95,PI,-.4]])torch(x,y,z,yaw,1)
 // ================================================================ models
 const get=await props({crate,barrel,lantern,bucket});await breathe()
 kit.in('quarters').from(0,8,0)
 kit.many(get,'crate',[[20.4,0,-3.9,.2,1.1],[20.6,0,-2.8,-.3,1],[20.4,.62,-3.6,.6,.8],[32,0,7.8,.4,1.1],[31,0,8.2,1,1]])
 kit.many(get,'barrel',[[32.3,0,-.2,.5,1],[32.2,0,.8,2,1],[22.4,0,8.3,1,1],[23.3,0,8.4,3,1]])
 kit.many(get,'lantern',[[23.6,2.5,1.9,.3,1.5],[28.2,2.5,5.2,1,1.5],[23.4,.86,-1.5,.5,.9]])
 for(const [x,z] of [[23.6,1.9],[28.2,5.2]]){kit.from(0,8,0);kit.chain(x,3,z,x,4.9,z,.12);kit.lamp(x,2.6,z,1.1)}
 kit.in('block').from();kit.many(get,'crate',[[21.4,0,-26.4,.3,1.4],[21.9,0,-25.5,1.2,1.1],[21.3,.82,-26.3,.9,1]]);kit.many(get,'barrel',[[32.6,0,-24.8,1,1],[32.5,0,-23.7,2,1]]);kit.many(get,'bucket',[[8,0,-27,1,1],[24.6,0,-21.2,2,1]])
 kit.in('blood').from();kit.many(get,'bucket',[[-7.3,0,-22,.4,1.1],[-9.6,0,-23.3,2,1.1]])
 const home=await filmKit('home');{const o=home('shelf');o.traverse(m=>{if(m.isMesh)m.material.color.multiplyScalar(.42)})}await breathe()
 kit.in('quarters').from(0,8,0);kit.many(home,'table',[[23.6,0,-1.4,.2],[25.4,0,5.6,1.4]]);kit.many(home,'benches',[[23.6,0,-1.4,.2],[25.4,0,5.6,1.4]])
 {const top=kit.group().children.at(-1);top.updateMatrixWorld(true)}
 kit.many(home,'mug',[[23.1,.8,-1.2,1],[25.7,.8,5.2,2],[25.1,.8,6,.4]]);kit.many(home,'jug',[[23.9,.8,-1.7,1]]);kit.many(home,'loaf',[[25.3,.8,5.5,1]]);kit.many(home,'shelf',[[19.75,0,7.6,PI/2]])
 kit.in('blood').from();kit.many(home,'shelf',[[.95,0,-31.2,-PI/2],[-4.9,0,-32.6,0]]);kit.many(home,'table',[[-2.6,0,-30.6,.05]]);kit.many(home,'candle',[[-3.3,.8,-30.9,.4]]);kit.lamp(-3.3,1.5,-30.8,.7)
 kit.in('well').from();const cages=(await unpack(relics.cage)).scene;await breathe()
 {const size=new T.Box3().setFromObject(cages),k=2.5/(size.max.y-size.min.y),list=[[4.2,4,-8.6,.4],[-8.6,5.2,4.6,1.7],[8.8,6.2,3.4,2.6]],g=new T.Group();cages.updateMatrixWorld(true)
  cages.traverse(m=>{if(!m.isMesh)return;m.material.metalness=.4;m.material.side=T.DoubleSide;const o=new T.InstancedMesh(m.geometry,m.material,list.length);list.forEach(([x,y,z,yaw],i)=>o.setMatrixAt(i,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(k,k,k)).setPosition(x,y-size.min.y*k-1.1,z).multiply(m.matrixWorld)));o.castShadow=true;o.computeBoundingSphere();g.add(o)});kit.group().add(g)}
 // ================================================================ moving iron
 const M=kit.mats,moving=(zone,list,mat)=>{const g=new T.Group(),o=new T.Mesh(kit.merge(list),mat);o.castShadow=o.receiveShadow=true;g.add(o);kit.in(zone).group().add(g);return g}
 const portcullis=(w,h)=>{const list=[],n=Math.round(w/.3);for(let i=0;i<=n;i++){const x=(i/n-.5)*w;list.push(new T.CylinderGeometry(.045,.045,h,6).translate(x,h/2+.1,0),new T.ConeGeometry(.07,.2,5).rotateX(PI).translate(x,.06,0))}for(let y=.5;y<h;y+=.72)list.push(new T.BoxGeometry(w,.09,.07).translate(0,y,0));return list}
 const grille=moving('well',portcullis(5.7,3.7),M.iron),gate=moving('well',portcullis(4.5,4.1),M.iron),out=moving('well',portcullis(4.5,4.1),M.iron)
 grille.position.z=-12.55;gate.position.set(-12.4,0,-7);gate.rotation.y=PI/2;out.position.set(-12.95,0,3);out.rotation.y=PI/2
 // The iron weight: banded, bolted, stamped with the Order's sun.
 const load=[new T.BoxGeometry(1.5,1.62,1.5,1,1,1)]
 for(const y of [-.68,0,.68])load.push(new T.BoxGeometry(1.6,.17,1.6).translate(0,y,0))
 for(const s of [-1,1])for(const t of [-1,1])load.push(new T.BoxGeometry(.18,1.7,.18).translate(s*.74,0,t*.74))
 for(const s of [-1,1])for(const y of [-.68,0,.68])for(let j=-1;j<2;j++)load.push(new T.SphereGeometry(.05,6,4).translate(j*.45,y,s*.81),new T.SphereGeometry(.05,6,4).translate(s*.81,y,j*.45))
 load.push(new T.TorusGeometry(.24,.07,6,14).translate(0,1.02,0),new T.CylinderGeometry(.35,.5,.2,8).translate(0,.86,0))
 const weight=moving('well',load,M.iron),mark=new T.Mesh(kit.merge([0,1,2,3,4,5,6,7].map(i=>new T.ConeGeometry(.05,.22,4).translate(0,.38,0).rotateZ(i*PI/4)).concat(new T.TorusGeometry(.26,.03,5,20))),new T.MeshLambertMaterial({color:0xb98a45}))
 for(const [x,z,r] of [[0,.79,0],[0,-.79,PI],[.79,0,PI/2],[-.79,0,-PI/2]]){const o=mark.clone();o.position.set(x,.33,z);o.rotation.y=r;weight.add(o)}
 const relic=await filmKit('relic'),host=kit.group(),hang=chain(host,relic,90,.24),lift=chain(host,relic,120,.17),cordLinks=chain(host,relic,26,.09)
 const knob=new T.Mesh(kit.merge([new T.CylinderGeometry(.035,.05,.16,8),new T.SphereGeometry(.055,8,6).translate(0,-.1,0)]),new T.MeshStandardMaterial({color:0xc8954a,metalness:.7,roughness:.35}));host.add(knob)
 // ================================================================ light in the air
 const beam=(top,bottom,r0,r1,color,k)=>{
  // Seen from the side a shaft is brightest in its middle. It fades toward the floor and near the eye.
  const h=top.distanceTo(bottom),g=new T.CylinderGeometry(r0,r1,h,28,1,true),m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color(color)},k:{value:k},time:{value:0}},
   vertexShader:'varying vec3 n,e;varying vec2 v;varying float far;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);far=-p.z;gl_Position=projectionMatrix*p;}',
   fragmentShader:'uniform vec3 tint;uniform float k,time;varying vec3 n,e;varying vec2 v;varying float far;void main(){float a=pow(abs(dot(n,e)),1.7);float ray=.8+.2*sin(v.x*75.4+time*.11)*sin(v.x*31.4-time*.07);gl_FragColor=vec4(tint*a*ray*k*smoothstep(0.,.3,v.y)*smoothstep(1.,.82,v.y)*(.35+.65*v.y)*smoothstep(1.,7.,far),1.);\n#include <colorspace_fragment>\n}'})
  const o=new T.Mesh(g,m);o.position.copy(top).lerp(bottom,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),top.clone().sub(bottom).normalize());o.renderOrder=3;return o
 }
 const v=(x,y,z)=>new T.Vector3(x,y,z)
 const shafts=[beam(v(3,24,4),v(.6,-.2,-10.6),1.5,3.3,0x9fd0f2,.34),beam(v(-6,24,2),v(-2,0,4),1.3,3,0x7fb8d8,.13)];kit.in('well').group().add(...shafts)
 const sunset=beam(v(-1,19,36),v(-6,11,34),.8,1.7,0xffb46a,.3);kit.in('stairs').group().add(sunset)
 const still=beam(v(-7,5.4,-20),v(-6.4,0,-26),.7,2,0x8fc8dc,.22);kit.in('blood').group().add(still)
 // A pool of the same light on the stones in front of her cell.
 const pool=new T.Mesh(new T.CircleGeometry(3.4,40).rotateX(-PI/2),new T.MeshBasicMaterial({map:shade,color:0x8cc4ea,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending}));pool.position.set(.4,.03,-10.2);pool.scale.set(1,1,.86);kit.in('well').group().add(pool)
 const motes=[];for(let i=0;i<420;i++)motes.push(rng()*22-11,rng()*11,rng()*22-11)
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(motes,3)),new T.PointsMaterial({map:shade,size:.05,color:0xbfd6e4,depthWrite:false,transparent:true,opacity:.6,blending:T.AdditiveBlending}));dust.frustumCulled=false;scene.add(dust)
 // ================================================================ the red line
 const flow={time:{value:0},power:{value:.35}}
 function channel(zone,points,width=.075){
  const p=[],u=[],k=[];let run=0
  points.forEach(([x,y,z],i)=>{const a=points[max(0,i-1)],b=points[min(points.length-1,i+1)],l=hypot(b[0]-a[0],b[2]-a[2])||1,nx=-(b[2]-a[2])/l*width,nz=(b[0]-a[0])/l*width;if(i)run+=hypot(x-points[i-1][0],y-points[i-1][1],z-points[i-1][2]);p.push(x-nx,y+.032,z-nz,x+nx,y+.032,z+nz);u.push(0,run,1,run);if(i)k.push(2*i-2,2*i-1,2*i,2*i,2*i-1,2*i+1)})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(k)
  const o=new T.Mesh(g,blood);kit.in(zone).group().add(o)
 }
 const blood=new T.ShaderMaterial({uniforms:flow,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float time,power;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){float a=n(vec2(v.x*3.,v.y*2.2-time*.9))*.6+n(vec2(v.x*7.,v.y*6.-time*1.6))*.4;float edge=smoothstep(0.,.22,v.x)*smoothstep(1.,.78,v.x);float vein=smoothstep(.09,.0,abs(v.x-.5-.22*sin(v.y*1.7+time*.4)-.12*(a-.5)));
  vec3 c=mix(vec3(.05,.004,.01),vec3(.3,.008,.02),a)+vec3(1.9,.1,.16)*(vein*(.35+a)+pow(a,5.)*.8)*power;gl_FragColor=vec4(c,edge*.96);\n#include <colorspace_fragment>\n}`})
 const wobble=(rough)=>{const curve=new T.CatmullRomCurve3(rough.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),list=curve.getSpacedPoints(max(2,ceil(curve.getLength()/1.2))).map(p=>[p.x,p.z]);const out=[];for(let i=1;i<list.length;i++){const a=list[i-1],b=list[i],n=ceil(hypot(b[0]-a[0],b[1]-a[1])/.45);for(let j=0;j<n;j++){const t=j/n,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),k=.05*sin(x*2.3+z*1.7);out.push([x+k,0,z-k])}}out.push([list.at(-1)[0],0,list.at(-1)[1]]);return out}
 // Out of the divided circle, through the hall and down to the mirrors: it climbs where no water would.
 channel('blood',wobble([[-6.4,-23.2],[-6.4,-28.4]]),.1);channel('blood',wobble([[-6.4,-23.2],[-9.6,-22],[-14,-20.6],[-14.6,-12],[-14.2,-7.6],[-11,-6.4]]))
 channel('well',wobble([[-11,-6.4],[-9.6,-4.4],[-9.8,0],[-11.4,2.6],[-13,3]]))
 channel('corridor',wobble([[-13,3],[-18.6,3],[-26.6,3],[-29,4.6],[-29,14],[-29.1,23.6]]).map(([x,,z])=>[x,cy(x)+(x<-18.4&&x>-26.8?.09:0),z]))
 // ================================================================ mirrors
 const frame=(await unpack(relics.frame)).scene,fb=new T.Box3().setFromObject(frame),fh=fb.max.y-fb.min.y
 // The small mirrors along the walls use the same frame with a fifth of its triangles.
 const light=(await unpack(relics.pier)).scene
 kit.in('corridor').from();for(const q of [frame,light])q.traverse(o=>{if(o.isMesh){o.material.side=T.DoubleSide;o.material.metalness=.5;o.material.roughness=.4;o.material.color.setHex(0xffd9a0)}})
 const glassMat=new T.ShaderMaterial({uniforms:{time:flow.time},vertexShader:'varying vec2 v;varying vec3 e,n;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(-p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}',
  fragmentShader:`uniform float time;varying vec2 v;varying vec3 e,n;void main(){vec2 p=v*vec2(1.,2.)+e.xy*.35;float f=.5+.5*sin(p.x*5.+sin(p.y*3.+time*.2)*2.);float g=.5+.5*sin(p.y*7.-time*.15+f*2.);vec3 c=mix(vec3(.006,.014,.02),vec3(.05,.115,.135),f*g*(1.-v.y*.4));
  // Somebody stands far behind the glass: a head, a collar, wide shoulders.
  vec2 q=vec2((v.x-.5)*1.1+e.x*.22,v.y*1.55-.05);float man=min(length((q-vec2(0.,1.02))*vec2(1.25,1.))-.115,max(abs(q.x)-.27*smoothstep(.95,.72,q.y)-.05,q.y-.9));
  c*=mix(.16,1.,smoothstep(-.02,.09,man));c+=vec3(.045,.08,.09)*pow(1.-abs(dot(e,n)),4.);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`})
 // The opening of the frame, measured in the units of the model.
 const hole=new T.Shape();hole.moveTo(-.209,-.387);hole.lineTo(.209,-.387);hole.lineTo(.209,.07);hole.absarc(0,.07,.209,0,PI,false);hole.closePath()
 const pane=new T.ShapeGeometry(hole,16);{const u=pane.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(u.getX(i)+.209)/.418,(u.getY(i)+.387)/.666)}
 function mirror(x,y,z,yaw,h){const o=light.clone(),k=h/fh;kit.from(x,y,z,yaw);kit.place(o,0,-fb.min.y*k,.04,0,k);const g=new T.Mesh(pane.clone().scale(k,k,k).translate(0,-fb.min.y*k,.045+.031*k),glassMat);g.applyMatrix4(new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z));kit.group().add(g)}
 for(const [x,z,yaw] of [[-31.28,9.4,PI/2],[-26.72,12,-PI/2],[-31.28,17,PI/2],[-26.72,17.4,-PI/2],[-37,19.72,0],[-38.4,23.88,PI]])mirror(x,-2.9,z,yaw,3.1)
 // The large one at the bend is a true mirror: Zafu, Lyra and, for a moment, somebody behind them.
 const H=4.5,K=H/fh,big=frame.clone();kit.from(-29,-2.95,23.9,PI);kit.place(big,0,-fb.min.y*K,.02,0,K)
 const true_=new Reflector(pane.clone().scale(K,K,K),{textureWidth:360,textureHeight:560,multisample:0,color:0x8fb4bd,clipBias:.003})
 true_.position.set(-29,-2.95-fb.min.y*K,23.84-.032*K);true_.rotation.y=PI;true_.updateMatrixWorld();kit.group().add(true_);true_.camera.layers.enable(3)
 // He exists only for the camera inside the glass.
 const officer=(await unpack(relics.king)).scene,ob=new T.Box3().setFromObject(officer,true),ok=2.02/(ob.max.y-ob.min.y)
 officer.scale.setScalar(ok);officer.position.y=-ob.min.y*ok;const other=new T.Group();other.add(officer);other.position.set(-30.1,-3,14);kit.group().add(other)
 const night=new T.MeshLambertMaterial({color:0x1a2026,emissive:0x020405,fog:true});officer.traverse(o=>{o.layers.set(3);if(o.isMesh){o.material=night;o.frustumCulled=false;o.castShadow=false}})
 const base=true_.onBeforeRender;let turn=0;true_.onBeforeRender=function(...a){if(turn^=1)return;dust.visible=false;try{base.apply(this,a)}finally{dust.visible=true}}
 const cracks=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xcfe6ee,transparent:true,opacity:.32}));{const p=[];for(let i=0;i<13;i++){let x=.3,y=.35,a=i*.485+.3*rng();for(let j=0;j<9;j++){const l=.08+.22*rng(),X=x+l*cos(a),Y=y+l*sin(a);if(abs(X)>1.05||abs(Y)>1.8)break;p.push(x,y,0,X,Y,0);x=X;y=Y;a+=(rng()-.5)*.3;if(rng()<.35){const b=a+(rng()<.5?-.9:.9),m=.1+.25*rng();p.push(x,y,0,x+m*cos(b),y+m*sin(b),0)}}}cracks.geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));cracks.position.set(-29,-2.95+H*.5,23.82-.032*K);cracks.rotation.y=PI;kit.group().add(cracks)}
 await breathe()
 const built=await kit.finish(),{zones}=built
 // Rooms that can be seen from each place. Walls and bends hide the rest.
 const seen={stairs:['stairs','well'],gallery:['stairs','well','quarters'],balcony:['well','quarters','block'],quarters:['well','quarters','block'],block:['well','quarters','block','blood'],blood:['well','block','blood'],arena:['well','blood'],cell:['well','blood'],corridor:['well','corridor']}
 // ---------------------------------------------------------------- the medical room
 function medical(){
  kit.in('blood').from()
  // The divided circle: a healer's sign on one side, a flower on the other, split by the channel.
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.translate(256,256)
  g.fillStyle='#4c525c';g.beginPath();g.arc(0,0,250,0,7);g.fill();for(let i=0;i<2600;i++){g.fillStyle=`rgba(${rng()<.5?'20,24,30':'150,155,165'},${.05+.1*rng()})`;g.fillRect(rng()*500-250,rng()*500-250,1+rng()*5,1+rng()*3)}
  const cut=(w,s)=>{g.lineWidth=w;g.strokeStyle=s;g.lineCap='round';g.lineJoin='round'}
  const draw=f=>{cut(9,'#14171c');f();g.save();g.translate(-1.5,-2);cut(3,'#a2a7b0');f();g.restore()}
  const line=(...p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
  draw(()=>{for(const r of [244,222]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}for(let i=0;i<48;i++){const a=i*PI/24;line([226*cos(a),226*sin(a)],[240*cos(a+.05),240*sin(a+.05)])}})
  draw(()=>{g.beginPath();g.moveTo(-112,150);g.bezierCurveTo(-116,60,-96,10,-112,-70);g.stroke();for(const [x,y,s] of [[-112,110,1],[-108,60,-1],[-104,10,1],[-108,-30,-1]]){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*24,y-38,x+s*56,y-40);g.quadraticCurveTo(x+s*40,y-4,x,y);g.stroke()}for(let i=0;i<6;i++){const a=i*PI/3-.5;g.beginPath();g.ellipse(-112+24*cos(a),-104+24*sin(a),22,11,a,0,7);g.stroke()}g.beginPath();g.arc(-112,-104,9,0,7);g.stroke()})
  draw(()=>{line([112,-110],[112,160]);g.beginPath();g.arc(112,-136,24,.5,PI-.5);g.stroke();g.beginPath();for(let i=0;i<=60;i++){const t=i/60,x=112+44*sin(t*PI*4)*(1-t*.35),y=-80+225*t;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.beginPath();g.ellipse(112,-88,16,9,.3,0,7);g.stroke()})
  g.fillStyle='#07080a';g.fillRect(-14,-250,28,500)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  const m=new T.MeshStandardMaterial({map:t,roughness:.42,polygonOffset:true,polygonOffsetFactor:-1}),o=new T.Mesh(new T.CircleGeometry(2.6,56).rotateX(-PI/2),m);o.position.set(-6.4,.018,-25.8);o.receiveShadow=true;kit.group().add(o)
  for(let i=0;i<40;i++){const a=i*PI/20;box('cut',pale,-6.4+2.72*sin(a),.02,-25.8+2.72*cos(a),.42,.1,.2,0,a)}
  // The chair: heavy oak, a high back, leather straps with brass buckles, worn by use.
  const W=0x9a7a5c,S=0x4a2a1c
  kit.from(-8.4,0,-22.6,2.5)
  for(const x of [-.42,.42]){box('wood',W,x,.36,.36,.13,.72,.13);box('wood',W,x,.82,-.36,.13,1.64,.13,0,0,-.1);box('wood',W,x*1.05,.74,.02,.17,.09,.92);box('wood',W,x,.2,0,.09,.1,.72)}
  for(let i=0;i<4;i++)box('wood',W,-.3+i*.2,.46,.02,.19,.07,.82);for(let i=0;i<4;i++)box('wood',W,-.3+i*.2,1.12+(i%3?.1:0),-.42,.19,1.16+(i%3?.18:0),.06,0,0,-.1);box('wood',W,0,.92,-.36,.86,.12,.05,0,0,-.1);box('wood',W,0,.12,.62,.74,.08,.3)
  for(const x of [-.44,.44])for(const z of [.24]){add('ring','cloth',S,x,.76,z,.12,.1,1.9);add('cube','iron',brass,x,.87,z,.08,.03,.09)}
  box('cloth',S,0,1.1,-.35,.92,.1,.03,0,0,-.1);add('cube','iron',brass,.1,1.1,-.32,.11,.13,.03);for(const x of [-.36,.36])add('ring','cloth',S,x,.2,.4,.1,.09,1.6)
  // Glass on the table: three vessels of her blood, the blue remedy, a mortar, a drawn plant.
  const glass=new T.MeshPhysicalMaterial({color:0xcfe4ea,transparent:true,opacity:.26,roughness:.08,metalness:0,depthWrite:false}),flask=kit.lathe([[.001,0],[.13,0],[.15,.03],[.15,.17],[.1,.24],[.045,.29],[.042,.37],[.062,.385],[.06,.4],[.045,.4]],16),fill=kit.lathe([[.001,.012],[.135,.012],[.138,.13],[.001,.132]],16)
  kit.from(-2.6,.795,-30.6,.05)
  const red=new T.MeshStandardMaterial({color:0x6d0512,emissive:0x3a0208,roughness:.15}),blue=new T.MeshStandardMaterial({color:0x0b4c96,emissive:0x07386e,roughness:.15})
  for(const [x,z,s,k] of [[-.62,.1,.95,red],[-.34,-.14,.8,red],[-.06,.12,.62,red],[.34,-.1,.72,blue],[.56,.12,.58,blue]]){add(flask,glass,0xffffff,x,0,z,s,s,s);add(fill,k,0xffffff,x,0,z,s,s,s);add('rod','wood',W,x,.42*s,z,.08*s,.09*s,.08*s)}
  add(kit.lathe([[.001,0],[.09,0],[.07,.03],[.12,.12],[.13,.17],[.11,.17],[.08,.06],[.001,.05]],14),'cut',pale,.86,0,-.05,1,1,1);add('rod','cut',pale,.92,.17,-.05,.04,.26,.04,0,0,-.5)
  const leafy=document.createElement('canvas');leafy.width=256;leafy.height=320;{const h=leafy.getContext('2d');h.fillStyle='#c9ae7c';h.beginPath();h.moveTo(8,14);for(let i=0;i<=20;i++)h.lineTo(8+i*12,8+5*sin(i*3));for(let i=0;i<=24;i++)h.lineTo(246+5*sin(i*2),10+i*12.5);for(let i=20;i>=0;i--)h.lineTo(8+i*12,308+6*sin(i*4));h.closePath();h.fill();h.globalCompositeOperation='source-atop';const s=h.createRadialGradient(128,160,60,128,160,210);s.addColorStop(0,'#0000');s.addColorStop(1,'#4b2708');h.fillStyle=s;h.fillRect(0,0,256,320);h.strokeStyle='#33200f';h.lineWidth=3;h.beginPath();h.moveTo(128,285);h.bezierCurveTo(120,220,140,150,126,80);h.stroke();for(const [x,y,s] of [[126,240,1],[128,205,-1],[131,170,1],[130,135,-1]]){h.beginPath();h.moveTo(x,y);h.quadraticCurveTo(x+s*30,y-50,x+s*72,y-48);h.quadraticCurveTo(x+s*50,y-4,x,y);h.moveTo(x,y);h.lineTo(x+s*55,y-38);h.stroke()}for(let i=0;i<6;i++){h.beginPath();h.ellipse(126+20*cos(i),66+20*sin(i),18,9,i,0,7);h.stroke()}h.lineWidth=1.5;for(let i=0;i<5;i++){h.beginPath();h.moveTo(30,292-i*0+i*3-6);h.lineTo(90+i*8,292+i*3-6);h.stroke()}}
  const page=new T.CanvasTexture(leafy);page.colorSpace=T.SRGBColorSpace;const sheet=new T.MeshLambertMaterial({map:page,alphaTest:.5,side:T.DoubleSide})
  add('pane',sheet,0xffffff,.12,.012,.28,.42,.52,1,-PI/2,.3);kit.from();add('pane',sheet,0xffffff,-5,1.9,-32.94,.6,.75,1);add('pane',sheet,0xffffff,-1.6,2,-32.94,.5,.62,1,0,0,.1)
  // Beds and torn curtains on rails.
  for(const [x,z,yaw] of [[-11.6,-29.9,0],[-14.2,-29.9,0],[-15,-23.8,PI/2]]){
   kit.from(x,0,z,yaw);for(const s of [-1,1]){for(const e of [-1,1])add('rod','iron',rusty,s*.46,e<0?.6:.42,e*1,.05,e<0?1.2:.84,.05);box('iron',rusty,s*.46,.42,0,.05,.07,2)}
   for(const [y,z] of [[1.15,-1],[.8,-1],[.8,1]])box('iron',rusty,0,y,z,.92,.045,.045);for(let i=-2;i<3;i++)add('rod','iron',rusty,i*.18,.95,-1,.025,.4,.025)
   box('cloth',0xa79f8d,0,.5,0,.88,.14,1.92);box('cloth',0xc0b8a4,0,.62,-.74,.6,.12,.36);add(drape(1,1.3,3,.1),'cloth',0x8d8574,0,.59,.35,1,1,1,-PI/2);add('pane','cloth',0x5d1a17,.1,.6,.2,.34,.5,1,-PI/2,.4)
  }
  kit.from();for(const [x,z,w,yaw] of [[-12.9,-28.8,2.2,PI/2],[-10.2,-28.6,2.4,PI/2],[-13.8,-22.6,2.2,0]]){add('rod','iron',steel,x,2.5,z,.045,w+.3,.045,0,yaw,PI/2);for(const s of [-1,1])add('rod','iron',steel,x+cos(yaw)*s*(w/2+.1),1.25,z-sin(yaw)*s*(w/2+.1),.045,2.5,.045);add(drape(w*.62,1.9,6,.35),'cloth',0xa9a490,x+cos(yaw)*w*.16,1.52,z-sin(yaw)*w*.16,1,1,1,0,yaw)}
  add('drum','iron',steel,-4.2,1,-22,.06,2,.06);add('drum','iron',steel,-4.2,.04,-22,.6,.06,.6);box('iron',steel,-4.2,1.98,-22,.5,.04,.04)
  for(let i=0;i<26;i++){const s=.03+.11*rng()**2;add('drum','cloth',0x2a0508,-8+rng()*3,.024,-24+rng()*3,s*2,.006,s*1.5)}
 }
 const flame=new T.PointLight(0xff9040,10,7),warm=new T.PointLight(0xff8c3c,8,7),blue=new T.PointLight(0x8fd0f2,16,11);scene.add(flame,warm,blue)
 const all=kit.lamps,slots=kit.light.lamps.value,mist=kit.light.mist.value,near=[],eye=new T.Vector3();let placed='',hung='',cordY=1.5
 return Object.assign((s,sun,camera)=>{
  const {p,time}=s,on=region(p.x,p.z),h=p.floor||0
  flow.time.value=time;built.tick(time);for(const m of [...shafts,sunset,still])m.material.uniforms.time.value=time
  for(const [n,{group}] of zones)group.visible=(seen[on]||seen.corridor).includes(n)&&!(n==='corridor'&&s.stage<4)&&!(n==='blood'&&s.stage>2)
  if(on==='arena'&&s.stage===4||on==='cell'&&s.stage===4)zones.get('corridor').group.visible=true
  // Eight torches: those that matter most to where the player stands. They fade in and out, never pop.
  camera?.getWorldPosition(eye);for(const l of all){const d=hypot(l.x-p.x,(l.y-h-1.4)*1.3,l.z-p.z);l.d=d-(l.on?1.2:0)-l.k*1.5}
  near.length=0;for(const l of all){if(near.length<lampCount||l.d<near.at(-1).d){near.push(l);near.sort((a,b)=>a.d-b.d);if(near.length>lampCount)near.pop()}}
  for(const l of all)l.on=near.includes(l)
  const edge=near.at(-1)?.d||9;near.forEach((l,i)=>{const k=l.k*ease(edge+.6-l.d,0,2.4)*(.94+.06*sin(time*9+l.x*3)+.05*sin(time*17+l.z));slots[i].set(l.x,l.y,l.z,k)})
  const [a,b]=near;if(a){flame.position.set(a.x,a.y,a.z);flame.intensity=9*a.k*(1+.08*sin(time*13))}if(b){warm.position.set(b.x,b.y,b.z);warm.intensity=8*b.k}
  // Faces get a soft fire from the side of the camera in the film.
  if(s.phase!=='play'){flame.position.set(.95,1.75,-12.75);flame.intensity=4.2;warm.position.set(-1.7,2.1,-15.6);warm.intensity=5}
  const deep=on==='arena'||on==='cell'||on==='gallery'||on==='balcony';mist.set(.035,.085,.1,deep?.85:on==='corridor'?.0:.35)
  if(on==='cell'||on==='gallery'||s.phase!=='play')blue.position.set(.7,2.9,-11.6);else{const R=Math.hypot(p.x,p.z),k=on==='arena'?min(1,9.6/R):1,off=on==='corridor'?.2:1;blue.position.set(p.x*k-1.7*off,h+(on==='arena'?4.7:3.6),p.z*k-1.8*off)}
  blue.intensity=on==='quarters'?6:on==='corridor'?9:on==='gallery'?26:15
  // The moon stands over the well. Its shadow map is drawn again only when something changed.
  const key=(on==='corridor'||on==='blood'||on==='block'||on==='quarters'||on==='stairs')?'off':'well'+(s.weight===2)+(s.grille>.9)
  if(sun&&placed!==key){placed=key;sun.position.set(5,34,9);sun.target.position.set(0,0,-3);sun.shadow.needsUpdate=true}
  grille.position.y=3.55*(s.grille||0);gate.position.y+=((s.stage>1?0:3.7)-gate.position.y)*(s.stage>1?.2:1);out.position.y+=((s.stage<4?0:3.9)-out.position.y)*.06
  const drop=s.weight===2?1:s.weight===1?(s.fall||0)**2:0,wy=lerp(8.4,.84,drop)+(s.weight?0:.05*sin(time*.8));weight.position.set(anchor.x,wy,anchor.z);weight.rotation.y=.3+(s.weight?0:.09*sin(time*.5))
  if(s.weight===1||hung!==String(s.weight)){hung=String(s.weight);hang.hang(new T.Vector3(0,wheelY-1.2,0),new T.Vector3(0,wy+1.12,0),0);lift.hang(new T.Vector3(0,wheelY+1,-.2),new T.Vector3(0,7.9,-12.6),.05);}
  else if(!s.weight)hang.hang(new T.Vector3(0,wheelY-1.2,0),new T.Vector3(0,wy+1.12,0),0)
  // The cord in her cell goes down with her hand.
  const pull=s.cord>0?ease(s.cord,.1,.5)*(1-ease(s.cord,.9,1.6)):0;cordY=1.62-.34*pull;knob.position.set(bars.x+.34,cordY,bars.z+.12);cordLinks.hang(new T.Vector3(bars.x+.34,3.6,bars.z+.12),new T.Vector3(bars.x+.34,cordY+.08,bars.z+.12),0)
  flow.power.value=s.stage<4?.45+.1*sin(time*2):.9+.25*sin(time*2.6)
  pool.material.opacity=.4+.03*sin(time)
  // A third reflection, seen from the last steps before the bend. It fades when they are close.
  const gap=23.8-p.z,show=on==='corridor'&&p.x<-26.4&&p.x>-31.6;true_.visible=cracks.visible=show&&gap<17;if(show){other.position.z=max(6.4,p.z-3.4);other.position.x=-30.2+.7*sin(p.z*.1);other.rotation.y=PI;other.visible=gap>3.2&&gap<13.5}
  dust.position.set(p.x+.3*sin(time*.3),h-1+.3*sin(time*.5),p.z)
 },{shafts,zones,mats:kit.mats,kit:{relic}})
}
