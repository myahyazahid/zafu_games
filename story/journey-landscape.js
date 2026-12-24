import * as T from 'three'
import {cells,height,bends} from './journey-map.mjs'

const palettes=[
 [0x754336,0xd09160,0xfac987],[0x22443c,0x519777,0xb7f3da],
 [0x67554c,0xcb985e,0xffe7aa],[0x333e52,0x6d8598,0xf9a559],
 [0x313350,0x8175a2,0x95ecff],[0x432838,0xb76348,0xff8046],[0x715668,0xc7926b,0xffdb94]]
export function landscape(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')
 let seed=21
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 ctx.fillStyle='#777';ctx.fillRect(0,0,256,256)
 for(let j=0;j<6;j++)for(let i=-1;i<3;i++){
  const x=(i+j%2*.5)*256/3,y=j*256/6
  ctx.fillStyle='hsl(32 6% '+(65+random()*21)+'%)'
  ctx.beginPath();ctx.roundRect(x+1,y+1,84,41,3);ctx.fill()
  ctx.fillStyle='#ffffff55';ctx.fillRect(x+3,y+1,79,2)
 }
 for(let i=0;i<25000;i++){
  ctx.fillStyle=random()>.5?'#24191318':'#ffffef22'
  ctx.fillRect(random()*256,random()*256,random()*5,random()*2)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const shapes={
  block:new T.BoxGeometry(),spire:new T.ConeGeometry(.72,1,8),round:new T.CylinderGeometry(.48,.5,1,10),
  ring:new T.TorusGeometry(.5,.035,6,32),stone:new T.DodecahedronGeometry(.57)}
 const materials=[new T.MeshStandardMaterial({map,roughness:.85}),new T.MeshStandardMaterial(),
 new T.MeshBasicMaterial(),new T.MeshStandardMaterial({metalness:.28,roughness:.18})]
 function build(area){
  const group=new T.Group(),batches=new Map(),parts=[],temp=new T.Object3D()
  function add(shape,color,x,y,s,w,h,d,rot=0,m=1,tilt=0){
   temp.position.set(x,height(s)+y,-s)
   temp.rotation.set(tilt,0,rot);temp.scale.set(w,h,d);temp.updateMatrix()
   const id=shape+m
   if(!batches.has(id))batches.set(id,{shape,m,items:[]})
   batches.get(id).items.push([temp.matrix.clone(),color])
  }
  function block(...a){add('block',...a)}
  function lamp(x,s,y,light){
   block(0x342533,x,y-.62,s,.14,1.35,.14)
   block(light,x,y,s,.28,.53,.28,0,2)
   add('spire',0x38262b,x,y+.39,s,.46,.34,.46)
   block(0xbc8849,x,y-.29,s,.42,.09,.42)
  }
  function pine(x,s,k){
   add('round',0x483331,x,2,s,.6,5,.6)
   for(let j=0;j<5;j++)add('spire',[0x153c38,0x21534a,0x326052,0x427257,0x679071][j],x,(2.2+j*1.25)*k,s,(4-j*.55)*k,4*k,(4-j*.55)*k)
  }
  function moving(color,x,y,s,w,h,d,kind){
   const mesh=new T.Mesh(shapes.block,materials[1].clone())
   mesh.material.color.setHex(color)
   mesh.position.set(x,height(s)+y,-s);mesh.scale.set(w,h,d)
   group.add(mesh);parts.push({mesh,kind,y:mesh.position.y,s})
  }
  for(const {x,s,id} of cells.values()){
   if(Math.abs(id-area)>.5)continue
   const path=id%1!==0,i=Math.floor(id),z=s-75*i,[dark,trim,light]=palettes[i]
   const slope=(height(s+2.5)-height(s-2.5))/5
   // Split tiles on the two changes of grade so collision follows the rendered floor.
   if(area===6&&s===450&&x===0){
    block(dark,0,-1.25,s,5,1.2,5,0,0)
    for(const sign of [-1,1]){
     block(trim,sign*1.94,-.2,s,1.13,.4,5,0,0)
     block(dark,0,-.16,s+1.4*sign+.08,2.76,.32,2.21,0,0)
    }
    moving(trim,0,-.69,s,2.76,.28,.76,'bridge')
   }else for(const off of [-1.25,1.25]){
    const t=s+off,g=(height(t+1.25)-height(t-1.25))/2.5
    block((x+s)%10===0?0x93817b:0x877976,x,-.22,t,5.01,.44,2.51*Math.hypot(1,g),0,0,Math.atan(g))
   }
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(cells.has((x+a*5)+','+(s+b*5)))continue
    const X=x+a*3,S=s+b*3
    for(let j=0;j<4;j++)block(dark,X,1+j*3.6,S,a?1.04:5.1,3.61,b?1.04:5.1,0,0)
    for(const y of [.26,3.65,8.2])block(trim,X,y,S,a?1.28:5.12,.25,b?1.28:5.12)
    if(path&&i<2){
     for(let k=-1;k<=1;k++)add('stone',k?dark:trim,X-a*.18+b*k*1.6,1.5,S-b*.18+a*k*1.6,a?1.7:2,5+Math.cos(s+x+k),b?1.7:2,.15*k)
     if(i===1&&((a&&z===40&&a===-1)||(b&&z===25)))for(let j=-2;j<=2;j++)block(j%2?0x75b6cd:0x99e8ef,X-a*1.22+b*j*.94,5,S-b*1.22+a*j*.94,a?.09:.94,10,b?.09:.94,0,2)
    }else{
     block(0x372e36,X-a*.51,3,S-b*.51,.38,7,.38)
     if((s+x)%10===0)lamp(X-a*.87,S-b*.87,2.15,light)
    }
    if(path&&i===3)block(0x92dcf0,X-a*.65,2,S-b*.65,a?.09:3.4,3.2,b?.09:3.4,0,3)
   }
   if(!path)continue
   if(i===2||i===3){
    block(dark,x,6,s,5.1,.65,5.1,0,0)
    if(z>25&&z<50)for(let side of [-1,1])block(trim,x+side*1.75,4.86,s,.32,2.35,.4,side*.77)
   }
   if(i===2&&z>=25&&z<=50)for(let j=-2;j<=2;j++)block(trim,x,.014,s+j,4,.045,.13,0,1,Math.atan(slope))
   if(z>25&&z<50){
    if(i===0)for(let sign of [-1,1])pine(x+sign*3.04,s,.63+Math.sin(s)*.055)
    if(i===1)for(let j=-2;j<=2;j++)add('stone',0xb3e4e2,x-1.78,.14,s+j,.58,.38,1.1,.2)
    if(i===3)for(let sign of [-1,1])for(let j=0;j<4;j++)
     add('ring',light,x+sign*1.6,5.57-j*.27,s,.4,.4,.4)
    if(i===4){
     add('ring',trim,x,.45,s,6.2,10,6.2)
     add('ring',light,x,.45,s,6,9.85,6)
     add('stone',light,x,5.1,s,.5,1,.5)
    }
    if(i===5){
     for(let sign of [-1,1]){
      add('spire',dark,x+sign*1.96,1.1,s,.94,3.8,.94,.12*sign)
      block(light,x+sign*1.74,.11,s,.09,.15,4.95,0,2,Math.atan(slope))
     }
     for(let j=0;j<5;j++)block(dark,x,.01,s+j-2,3.54,.06,.93,0,0,Math.atan(slope))
    }
   }
   if(i===4&&z===30)moving(dark,x,2.3,s,4.9,4.6,.4,'gate')
   if(i===5&&z===30)for(let j=-1;j<=1;j++)moving(trim,x+j*1.48,.04,s,1.42,.16,2,'slab')
   if(z>25&&z<50)for(let side of [-1,1])block(light,x+side*1.62,.025,s,.06,.035,4.98,0,2,Math.atan(slope))
  }
  const c=area*75,[dark,trim,light]=palettes[area]
  for(const side of [-1,1]){
   for(let j=-2;j<=2;j++){
    const x=side*15,s=c+j*6
    if(area===1){pine(x,s,1.2+.25*Math.cos(j+x));continue}
    const tower=area===0&&j===0,h=tower?10:4+Math.cos(j)
    block(dark,x,h/2,s,3,h,5.6,0,0)
    if(area===0){
     add('spire',0x472a2c,x,h+1.7,s,4.4,4,5)
     for(let k=-1;k<=1;k++)block(light,x-side*1.52,h-.95,s+k*1.45,.08,1,.65,0,2)
     if(tower)add('round',0xc8933c,x-side*1.95,8,s,1.4,1.4,1.4)
    }
    if(area===3||area===4)for(let j=-5;j<=5;j++)block(area===3?0x121524:0x9abcdf,x-side*1.6,1.75,s+j*.46,.13,3.5,area===3?.1:.44,0,area===3?1:3)
   }
   for(const s of [c-7,c+7]){
    const x=side*7
    if(area===1){pine(x,s,1);continue}
    for(let j=0;j<4;j++)add('round',j%2?trim:dark,x,1+j*1.65,s,j%2?2.1:2.6,1.66,j%2?2.1:2.6)
    add('spire',trim,x,8,s,2.3,2.8,2.3)
    lamp(x-side*1.25,s,2,light)
    if(area===3||area===6){
   for(let sign of [-1,1]){
    moving(dark,sign*8,1, c,12,2,.44,'barrier')
    moving(light,sign*8,2.04,c,12,.07,.46,'barrier')
   }
  }
  if(area>=4)add('ring',light,x,4.3,s,3.3,3.3,3.3,0,2)
   }
   for(const s of [c-16,c+16]){
    block(dark,side*2.94,3,s,.84,6,1,0,0)
    block(trim,side*2.16,5.5,s,.52,2.8,.9,side*.75)
    lamp(side*2.31,s,2.6,light)
    block(trim,0,6.5,s,7,.7,1)
   }
   if(area===6)block(0x241d32,side*2.2,.03,c,3,.055,1.75)
  }
  if(area>=4)add('ring',light,0,9,c+16,5,5,5,0,2)
  for(const {shape,m,items} of batches.values()){
   const batch=new T.InstancedMesh(shapes[shape],materials[m],items.length)
   items.forEach(([matrix,color],j)=>{batch.setMatrixAt(j,matrix);batch.setColorAt(j,new T.Color(color))})
   group.add(batch)
  }
  let dust
  if(area===5||area===6){
   const grains=new Float32Array(960)
   for(let j=0;j<grains.length;j+=3){
    grains[j]=random()*4.4-2.2;grains[j+1]=random()*4.8;grains[j+2]=random()*10-5
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(grains,3))
   dust=new T.Points(geo,new T.PointsMaterial({color:0xffd388,size:.105,transparent:true,depthWrite:false}))
   dust.position.set(bends[5],height(410),-410);group.add(dust)
  }
  return {group,area,parts,dust,dispose(){
   if(dust){dust.geometry.dispose();dust.material.dispose()}
   group.removeFromParent()
   group.children.forEach(o=>o.dispose?.())
   for(const {mesh} of parts)mesh.material.dispose()
   group.clear()
  }}
 }
 return build
}
