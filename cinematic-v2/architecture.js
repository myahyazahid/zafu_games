import * as T from 'three'

// Keep handcrafted ornament independent of the terrain random stream.
export function architecture({put,beam,cube,block,boards,ashlar,pane,rock,round,glow,timber,metal,brass,tiles}){
 const pi=Math.PI
 const mold=new T.TorusGeometry(1,.055,6,48),cap=new T.ConeGeometry(1,1,8)
 const disc=new T.CylinderGeometry(1,1,1,48)
 const jade=0x16434a,stone=0xb39268
 function dial(x,y,z,size){
  put(disc,metal,x,y,z,size,.19,size,pi/2)
  put(disc,jade,x,y,z+.11,size*.89,.054,size*.89,pi/2)
  for(const r of [1,.82,.49,.21])put(mold,brass,x,y,z+.17,size*r,size*r,size*r)
  for(let j=0;j<48;j++){
   const a=pi*j/24,u=Math.sin(a),v=Math.cos(a)
   put(cube,j%4?brass:0xf6cc83,x+.72*size*u,y+.72*size*v,z+.18,.031,j%4?.069:.172,.054,0,0,-a)
   if(j%4===0){
    put(rock,brass,x+.94*size*u,y+.94*size*v,z+.212,.048,.059,.045)
    put(pane,0xff9836,x+.34*size*u,y+.34*size*v,z+.171,.058,.27*size,.035,0,0,-a)
   }
  }
  for(const [a,len] of [[-.94,.55],[1.02,.77]]){
   beam([x,y,z+.28],[x+Math.sin(a)*size*len,y+Math.cos(a)*size*len,z+.28],.053,0xffe3a1)
  }
  put(round,brass,x,y,z+.33,.125,.125,.085)
 }
 function rose(x,y,z){
  put(disc,0x133941,x,y,z,1.02,.054,1.02,pi/2)
  for(const r of [.17,.77,.96])put(mold,brass,x,y,z+.042,r,r,r)
  for(let i=0;i<8;i++){
   const a=i*pi/4
   const X=x+.46*Math.sin(a),Y=y+.46*Math.cos(a)
   put(rock,brass,X,Y,z+.047,.181,.327,.042,0,0,-a)
   put(pane,i%2?0x31afbb:0xf7a242,X,Y,z+.081,.147,.409,.034,0,0,-a)
   for(const sign of [-1,1]){
    put(rock,0x396a72,X+sign*.094*Math.cos(a),Y-sign*.094*Math.sin(a),z+.088,.05,.14,.039,0,0,-a)
   }
   put(round,brass,x+.863*Math.sin(a),y+.863*Math.cos(a),z+.07,.055,.055,.047)
  }
  put(pane,0xffb341,x,y,z+.12,.21,.21,.05,0,0,pi/4)
 }
 function sanctuary(x,z){
  rose(x,2.52,z+2.48)
  const F=z+2.45
  dial(x,6.54,F,1.04)
  for(const s of [-1,1]){
   const u=x+2.16*s
   for(let j=0;j<5;j++){
    const r=.93-j*.096
    put(ashlar,stone,u,j*1.54+.76,F,r,1.52,r)
    put(block,0xd0ac84,u,j*1.54+1.49,F,r+.17,.18,r+.17)
   }
   put(cap,0x244653,u,8.65,F,.54,2.22,.54)
   put(round,brass,u,9.82,F,.104,.18,.104)
   for(const k of [-1,1]){
    put(cube,brass,u+k*.14,6.55,F+.32,.037,1.44,.06)
    put(rock,jade,u,6.5+k*.31,F+.35,.13,.31,.09)
   }
   const l=x+s*1.65
   put(boards,jade,l,2.89,F+.48,.59,2.75,.08)
   for(const a of [-1,1]){
    put(cube,brass,l+a*.265,2.89,F+.53,.028,2.73,.02)
    put(rock,brass,l+a*.106,2.38,F+.57,.091,.38,.04,0,0,-a*.36)
   }
   put(mold,brass,l,2.79,F+.56,.194,.194,.21)
   put(cube,brass,l,4.28,F+.53,.88,.056,.09)
   put(rock,jade,l,1.56,F+.49,.39,.47,.073)
   put(rock,brass,l,1.23,F+.49,.057,.177,.06)
   for(let i=0;i<7;i++){
    const t=i/6
    put(block,stone,x+s*(.1+1.36*t),4.66-t*.78,F+.14,.29,.22,.63,0,0,-s*.52)
   }
  }
  for(let i=-7;i<=7;i++){
   put(block,stone,x+i*.308,7.93,F,.23,.34,.57)
   put(rock,brass,x+i*.308,7.9,F+.31,.06,.112,.046)
  }
  // Recessed west wall arcades.
  for(const k of [-1,1]){
   const v=z+.89*k
   put(cube,metal,x-2.119,2.42,v,.13,4.45,1.25)
   for(const j of [-1,0,1])put(pane,0xe87b33,x-2.21,3.21,v+j*.32,.071,2.53,.21)
   for(let j=0;j<13;j++){
    const a=pi*j/12
    put(block,stone,x-2.15,4.48+.68*Math.sin(a),v+.68*Math.cos(a),.35,.179,.264,-a)
   }
  }
 }
 function shop(x,z,w,h,d){
  const s=-Math.sign(x),X=x+s*w/2,F=z+d/2
  const variant=(Math.round((-z-3.9)/6.4)+(s>0?1:0))%3
  const dye=[0x913532,0x1e5960,0x384174][variant],linen=0xe0c986
  // Curved canvas awning with scalloped valance.
  for(let i=0;i<9;i++){
   const c=i%2?linen:dye,b=z+(i-4)*.258
   for(let j=0;j<4;j++){
    const f=(j+.5)/4
    put(cube,c,X+s*(.12+1.56*f),2.65-.58*f-.16*Math.sin(pi*f),b,.445,.042,.261,0,0,-s*(.345+.27*Math.cos(pi*f)))
   }
   put(cube,c,X+s*1.68,2.01,b,.045,.19,.257)
   put(disc,c,X+s*1.68,1.93,b,.128,.047,.128,0,0,pi/2)
  }
  // Hanging shield with a symbol for grain, the moon or a sun.
  const sx=X+s*1.2
  put(boards,dye,sx,2.36,z+2.075,.77,.72,.082)
  for(const t of [-1,1]){
   put(cube,brass,sx+t*.36,2.36,z+2.136,.043,.7,.033)
   put(cube,brass,sx,2.36+t*.34,z+2.136,.74,.044,.033)
  }
  if(variant===0){
   for(let i=0;i<5;i++)for(const t of [-1,1])put(rock,linen,sx+t*.076,2.19+i*.083,z+2.15,.047,.112,.042,0,0,-t*.63)
  }else{
   put(disc,brass,sx,2.36,z+2.157,.192,.039,.192,pi/2)
   if(variant===1)put(disc,dye,sx+.074,2.421,z+2.18,.17,.034,.17,pi/2)
   else for(let j=0;j<8;j++)put(rock,brass,sx+.25*Math.sin(j*pi/4),2.36+.25*Math.cos(j*pi/4),z+2.14,.04,.079,.039,0,0,-j*pi/4)
  }
  // Balcony and openwork rails on alternate houses.
  if(variant!==2){
   const H=h-1.62
   put(boards,timber,X+s*.41,H,z,1.17,.16,4.57)
   for(const y of [H+.13,H+.84])put(cube,0x845232,X+s*.97,y,z,.099,.106,4.57)
   for(let i=-9;i<=9;i++){
    put(cube,timber,X+s*.97,H+.48,z+i*.24,.056,.76,.062)
    put(rock,brass,X+s*.97,H+.47,z+i*.24,.075,.143,.075)
   }
   for(const t of [-1,1]){
    const v=z+t*2.2
    beam([X,H-.61,v],[X+s*.94,H,v],.125,timber,cube)
    put(cube,timber,X+s*.54,H+.84,v,1,.105,.105)
    put(cube,timber,X+s*.98,H+.5,v,.12,1.12,.12)
    put(round,brass,X+s*.98,H+1.1,v,.088,.105,.088)
   }
  }
  for(const t of [-1,1]){
   const m=x+t*(w/2-.22)
   put(boards,timber,m,h+.08,F+.39,.17,.27,.68)
   for(let k=0;k<4;k++){
    put(block,stone,m,.29+k*.54,F+.1,.39,.52,.33)
   }
   beam([x,h+2.14,F+.56],[x+t*w*.57,h-.21,F+.56],.19,timber,cube)
   beam([x,h+2.025,F+.66],[x+t*w*.54,h-.21,F+.66],.038,brass,cube)
  }
  put(disc,metal,x,h+.78,F+.24,.519,.25,.519,pi/2)
  put(mold,brass,x,h+.78,F+.39,.48,.48,.61)
  for(let k=0;k<8;k++)put(pane,0xfda342,x+.25*Math.sin(k*pi/4),h+.78+.25*Math.cos(k*pi/4),F+.382,.072,.32,.021,0,0,-k*pi/4)
  glow(x,h+.78,F+.48,1.38,.33)
 }
 function guildhall(x,z){
  // Open gallery, tracery and a steep copper cupola terminate the market street.
  for(const t of [-1,1]){
   for(let k=-2;k<=2;k++)put(boards,timber,x+k*1.55,3,z+.14,.21,6.18,.24)
   for(const y of [.36,2.91,5.86])put(block,stone,x,y,z+.24,7.26,.2,.4)
   put(boards,jade,x+t*2.2,3.82,z+.33,.75,3.59,.13)
   for(const k of [-1,1])put(cube,brass,x+t*2.2+k*.32,3.82,z+.445,.044,3.59,.055)
   put(rock,brass,x+t*2.2,3.59,z+.48,.31,.67,.085)
   beam([x+t*3.8,5.87,z+.51],[x,8.33,z+.51],.27,timber,cube)
  }
  put(ashlar,0xbca78b,x,2.62,z+.34,3,5.24,.43)
  put(boards,0x452d29,x,1.32,z+.61,2.25,2.68,.15)
  rose(x,4.12,z+.67)
  put(ashlar,stone,x,7.77,z-1.36,2.36,3.45,2.36)
  for(const k of [-1,0,1])put(pane,0xffb14f,x+k*.58,8.74,z-.12,.23,1.12,.18)
  put(cap,jade,x,11.32,z-1.36,2.1,4.2,2.1)
  put(round,brass,x,13.52,z-1.36,.21,.35,.21)
 }
 return {shop,sanctuary,guildhall}
}
