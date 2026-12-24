import * as T from 'three'
import {skinPatch,over} from './film-kit.js'
// A small piece of cloth that really hangs: points on a grid, kept at their distance, pulled by gravity.
export function cloth(cols,rows,width,length,material){
 const n=cols*rows,p=new Float32Array(n*3),o=new Float32Array(n*3),links=[],id=(i,j)=>j*cols+i
 const uv=[],index=[]
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  uv.push(i/(cols-1),1-j/(rows-1))
  if(i)links.push([id(i,j),id(i-1,j),width/(cols-1)]);if(j)links.push([id(i,j),id(i,j-1),length/(rows-1)])
  if(i&&j){const d=Math.hypot(width/(cols-1),length/(rows-1));links.push([id(i,j),id(i-1,j-1),d],[id(i-1,j),id(i,j-1),d]);index.push(id(i-1,j-1),id(i-1,j),id(i,j-1),id(i,j-1),id(i-1,j),id(i,j))}
  if(j>1)links.push([id(i,j),id(i,j-2),2*length/(rows-1),.25])
 }
 const g=new T.BufferGeometry(),at=new T.BufferAttribute(p,3);at.setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',at);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
 const mesh=new T.Mesh(g,material);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.castShadow=false
 let time=0,fresh=true
 // `pins` is a list of [column, row, point]. `push` moves points out of bodies.
 return {mesh,reset(){fresh=true},step(dt,pins,push,wind=.12){
  const hold=()=>{for(const [i,j,v] of pins){const k=id(i,j)*3;p[k]=v.x;p[k+1]=v.y;p[k+2]=v.z}}
  if(fresh){
   const [,,a]=pins[0],b=pins.length>1?pins[pins.length-1][2]:a
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=id(i,j)*3,u=i/(cols-1);p[k]=a.x+(b.x-a.x)*u;p[k+1]=a.y-j*length/(rows-1);p[k+2]=a.z+(b.z-a.z)*u}
   o.set(p);fresh=false
  }
  let left=Math.min(dt,.05)
  for(;left>1e-4;left-=1/120){
   const h=Math.min(left,1/120);time+=h
   for(let i=0;i<n;i++){const k=i*3,w=wind*Math.sin(time*2.3+i*.7)
    for(let a=0;a<3;a++){const x=p[k+a],v=(x-o[k+a])*.972;o[k+a]=x;p[k+a]=x+v+(a===1?-9.8:w*(a?1:.6))*h*h}}
   for(let r=0;r<5;r++){
    hold()
    for(const [a,b,d,s=1] of links){const i=a*3,j=b*3,x=p[i]-p[j],y=p[i+1]-p[j+1],z=p[i+2]-p[j+2],l=Math.hypot(x,y,z)||1e-6,f=(l-d)/l*.5*s;p[i]-=x*f;p[i+1]-=y*f;p[i+2]-=z*f;p[j]+=x*f;p[j+1]+=y*f;p[j+2]+=z*f}
    if(push)for(let i=0;i<n;i++)push(p,i*3)
   }
   hold()
  }
  at.needsUpdate=true;g.computeVertexNormals()
 }}
}
// Night blue wool with a gold branch and a torn edge, the piece from the first chapter.
export function blueCloth(torn=true){
 const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');let s=5;const r=()=>((s=s*16807%2147483647)/2147483647)
 x.beginPath();x.moveTo(4,0);x.lineTo(252,0);for(let i=0;i<=22;i++)x.lineTo(252-(torn?r()*14:3),i*(torn?21:23));for(let i=0;i<=14;i++)x.lineTo(248-i*17.4,torn?455+r()*56:508);for(let i=22;i>=0;i--)x.lineTo(4+(torn?r()*12:0),i*(torn?21:23));x.closePath();x.clip()
 x.fillStyle='#27377c';x.fillRect(0,0,256,512)
 for(let i=0;i<256;i+=2){x.fillStyle=`rgba(${r()<.5?'8,12,40':'96,116,190'},${.05+r()*.1})`;x.fillRect(i,0,1,512)}
 for(let i=0;i<512;i+=2){x.fillStyle=`rgba(${r()<.5?'8,12,40':'96,116,190'},${.05+r()*.1})`;x.fillRect(0,i,256,1)}
 x.strokeStyle='#d8a945';x.fillStyle='#d8a945';x.lineCap='round'
 const leaf=(a,b,t,l)=>{x.save();x.translate(a,b);x.rotate(t);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.45,-l*.32,l,0);x.quadraticCurveTo(l*.45,l*.32,0,0);x.fill();x.strokeStyle='#8a5f1c';x.lineWidth=2;x.beginPath();x.moveTo(4,0);x.lineTo(l*.8,0);x.stroke();x.restore()}
 x.lineWidth=6;x.beginPath();x.moveTo(150,470);x.bezierCurveTo(100,360,170,230,120,70);x.stroke()
 for(const [a,b,t,l] of [[128,400,-2.5,64],[130,380,-.5,66],[134,300,-2.55,70],[140,285,-.6,68],[138,210,-2.5,62],[138,190,-.65,62],[120,75,-1.75,58]])leaf(a,b,t,l)
 x.lineWidth=7;x.beginPath();x.moveTo(12,14);x.lineTo(244,14);x.stroke()
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
}
// A sleeve cut to the measured shape of a forearm, so a bandage lies on the skin instead of around it.
export function sleeve(who,i,from,to,material,{lift=.005,turns=4,ridge=.0035,round=20,rows=22,repeat=1,cap=1.09}={}){
 const V=T.Vector3,[,elbow,hand]=who.arms[i],a=new V().setFromMatrixPosition(who.rest.world(elbow)),b=new V().setFromMatrixPosition(who.rest.world(hand)),ax=b.clone().sub(a),len=ax.length();ax.normalize()
 const e1=new V(0,0,1).addScaledVector(ax,-ax.z).normalize(),e2=ax.clone().cross(e1),pos=who.skin.geometry.attributes.position,q=new V(),far=Array.from({length:rows+1},()=>new Float32Array(round))
 for(let k=0;k<pos.count;k++){
  q.fromBufferAttribute(pos,k).sub(a);const t=q.dot(ax)/len;if(t<from-.06||t>to+.06)continue
  q.addScaledVector(ax,-t*len);const d=q.length();if(d>.085)continue
  const u=(Math.atan2(q.dot(e2),q.dot(e1))/(2*Math.PI)+1)%1*round,w=(t-from)/(to-from)*rows
  for(let r=Math.max(0,Math.floor(w-2));r<=Math.min(rows,Math.ceil(w+2));r++)for(let c=-1;c<=1;c++){const m=(Math.round(u)+c+round)%round;far[r][m]=Math.max(far[r][m],d)}
 }
 // Cloth bridges small dents and ignores a stray thumb or buckle.
 for(let r=0;r<=rows;r++){const v=[...far[r]].filter(x=>x>0).sort((a,b)=>a-b),m=v[v.length>>1]||0;for(let c=0;c<round;c++)far[r][c]=m?Math.min(m*cap,Math.max(m*.92,far[r][c]||m)):0}
 // The sleeve below has folds of its own. The wrap lies over the highest point around each spot.
 if(cap>1.1){const top=far.map((row,r)=>row.map((x,c)=>Math.max(x,row[(c+1)%round],row[(c+round-1)%round],far[Math.max(0,r-1)][c],far[Math.min(rows,r+1)][c])));top.forEach((row,r)=>far[r].set(row))}
 for(let k=0;k<(cap>1.1?4:9);k++)for(let r=0;r<=rows;r++)for(let c=0;c<round;c++){const near=[far[r][c],far[r][c],far[r][(c+1)%round],far[r][(c+round-1)%round],far[Math.max(0,r-1)][c],far[Math.min(rows,r+1)][c]].filter(x=>x>0);far[r][c]=near.reduce((a,x)=>a+x,0)/(near.length||1)}
 const P=[],U=[],I=[]
 for(let r=0;r<=rows;r++){
  const v=far[r].filter(x=>x>0),mean=v.reduce((s,x)=>s+x,0)/(v.length||1)||.04
  for(let c=0;c<=round;c++){const m=c%round,s=[far[r][m],far[r][(m+1)%round],far[r][(m+round-1)%round]].map(x=>x||mean),ang=c/round*2*Math.PI,wind=.5+.5*Math.sin((r/rows*turns+c/round)*2*Math.PI),end=Math.min(1,r/2,(rows-r)/2),d=(s[0]*2+s[1]+s[2])/4+(lift+ridge*wind)*(.3+.7*end)
   q.copy(a).addScaledVector(ax,(from+(to-from)*r/rows)*len).addScaledVector(e1,cosine(ang)*d).addScaledVector(e2,Math.sin(ang)*d);P.push(q.x,q.y,q.z);U.push(c/round*repeat,r/rows*repeat)
   if(r&&c){const k=(round+1)*r+c;I.push(k-round-2,k-1,k-round-1,k-round-1,k-1,k)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I)
 g.applyMatrix4(who.rest.world(elbow).clone().invert());g.computeVertexNormals()
 const mesh=new T.Mesh(g,material);mesh.frustumCulled=false;mesh.receiveShadow=true;elbow.add(mesh)
 // The point on the outside of the wrap, for a knot.
 const spot=(t,angle,out=.05)=>a.clone().addScaledVector(ax,t*len).addScaledVector(e1,Math.cos(angle)*out).addScaledVector(e2,Math.sin(angle)*out).applyMatrix4(who.rest.world(elbow).clone().invert())
 return {mesh,spot,elbow}
}
// The mark on the back of a hand: thin black branches that follow the bones to the knuckles.
export function handMark(who,i){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let s=11;const r=()=>((s=s*16807%2147483647)/2147483647);x.lineCap='round'
 const branch=(a,b,t,w,l)=>{for(let k=0;k<l;k++){const A=a+8*Math.sin(t),B=b-8*Math.cos(t);x.strokeStyle=`rgba(24,10,34,${.5+.4*Math.min(1,w/4)})`;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(A,B);x.stroke();a=A;b=B;t+=(r()-.5)*.55-t*.06;w=Math.max(.8,w*.965);if(w>1.2&&r()<.2)branch(a,b,t+(r()<.5?-.7:.7),w*.6,5+r()*6)}}
 for(let k=0;k<4;k++)branch(80+k*30,212,(k-1.5)*.12,5,15+r()*6)
 x.globalCompositeOperation='destination-over';x.filter='blur(7px)';x.globalAlpha=.55;x.drawImage(c,0,0)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const V=T.Vector3,o=new V().setFromMatrixPosition(who.rest.world(who.arms[i][2])),{f,n:palm}=who.rest.palms[i],n=palm.clone().negate(),across=n.clone().cross(f).normalize(),mid=o.addScaledVector(f,.045),size=.17
 const m=skinPatch(who.skin,(p,nn)=>p.some(q=>q.distanceTo(mid)>.1||q.clone().sub(mid).dot(f)<-.04)||nn.some(q=>q.dot(n)<-.05)?null:p.map(q=>{const d=q.clone().sub(mid);return [.5+d.dot(across)/size*1.35,.5+d.dot(f)/size]}),new T.MeshStandardMaterial({map,roughness:.6,...over}))
 return k=>{m.visible=k>0;m.material.opacity=k}
}
const cosine=Math.cos
