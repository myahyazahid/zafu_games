// Bake seamless procedural surfaces. RG = height gradients, B = albedo / cavity.
const {execFileSync}=require('child_process'),fs=require('fs')
process.chdir(__dirname)
let state=345
const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
const n=1024,mask=n-1,field=Float32Array.from({length:n*n},rand)
const mix=(a,b,t)=>a+t*(b-a),curve=x=>x*x*(3-2*x),sat=x=>Math.min(1,Math.max(0,x))
function noise(x,y,w,h=w){
 x*=w;y*=h
 const i=Math.floor(x),j=Math.floor(y),u=curve(x-i),v=curve(y-j)
 const a=(i&(w-1)),b=((i+1)&(w-1)),c=(j&(h-1))*n,d=((j+1)&(h-1))*n
 return mix(mix(field[a+c],field[b+c],u),mix(field[a+d],field[b+d],u),v)
}
for(const kind of ['granite','oak','lime','shingle']){
 const heights=new Float32Array(n*n),rgb=Buffer.alloc(n*n*3)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n,a=noise(u,v,8),b=noise(u,v,32),c=noise(u,v,128),f=noise(u,v,512)
  const grit=(a-.5)*.43+(b-.5)*.31+(c-.5)*.26+(f-.5)*.21+(rand()-.5)*.09
  let h=grit,albedo=.65+grit
  if(kind==='granite'){
   const vein=Math.abs(noise(u+.022*b,v+.012*c,16)-.49)
   const split=Math.max(0,1-vein*30)*sat((a-.37)*5)
   h=grit*.7-.21*split+.26*noise(u,v,64)
   albedo=.61+grit*1.26-.26*split
  }else if(kind==='oak'){
   const q=u+.032*noise(u,v,8,4)+.004*noise(u,v,64,8)
   const grain=.54*noise(q,v,128,8)+.3*noise(q,v,512,16)+.16*noise(q,v,32,4)
   const crack=sat((.29-grain)*8)
   h=grain*.65-.1*crack+grit*.34
   albedo=.24+.8*grain-.23*crack+.45*grit
  }else if(kind==='lime'){
   h=.43*grit+.12*noise(u,v,256)
   albedo=.72+grit*.86-.22*sat((.32-a)*10)
  }else{
   const r=v*12,j=Math.floor(r),k=r-j,q=(u*10+.5*(j%2))%1
   const edge=sat(Math.min(q,1-q)*30)*sat(k*26)*sat((1-k)*24)
   h=.12*grit+edge*(.39-.22*k)+.1*Math.sin(q*Math.PI)
   albedo=(.46+.31*(1-k)+grit+.19*noise(u,v,8))*(.28+.72*edge)
  }
  heights[y*n+x]=h
  rgb[(y*n+x)*3+2]=255*sat(albedo)
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x
  rgb[3*i]=255*sat(.5+1.4*(heights[y*n+((x-1)&mask)]-heights[y*n+((x+1)&mask)]))
  rgb[3*i+1]=255*sat(.5+1.4*(heights[((y-1)&mask)*n+x]-heights[((y+1)&mask)*n+x]))
 }
 execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',n+'x'+n,'-i','pipe:0','-frames:v','1','-quality','92',kind+'.webp'],{input:rgb})
 console.log(kind,fs.statSync(kind+'.webp').size)
}
