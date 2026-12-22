// Tileable relief bakes. Red and green are tangent-space gradients, blue is reflectance.
const {execFileSync}=require('child_process'),fs=require('fs')
process.chdir(__dirname)
let seed=81191
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const field=Float32Array.from({length:1024*1024},rand)
const lerp=(a,b,t)=>a+(b-a)*t,fade=x=>x*x*(3-2*x),sat=x=>Math.max(0,Math.min(x,1))
function noise(x,y,w,h){
 x*=w;y*=h
 const X=Math.floor(x),Y=Math.floor(y),u=fade(x-X),v=fade(y-Y)
 const i=X&(w-1),j=(X+1)&(w-1),k=(Y&(h-1))*1024,l=((Y+1)&(h-1))*1024
 return lerp(lerp(field[k+i],field[k+j],u),lerp(field[l+i],field[l+j],u),v)
}
for(const type of ['bark','ashlar']){
 const n=1536,H=new Float32Array(n*n),buf=Buffer.alloc(n*n*3)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n,i=y*n+x
  const p=noise(u,v,8,8),q=noise(u,v,32,32),dust=noise(u,v,256,256)*.6+noise(u,v,1024,1024)*.4
  let light
  if(type==='bark'){
   const a=u+.055*noise(u,v,8,4)+.009*noise(u,v,32,16)+.003*noise(u,v,128,64)
   const ridge=noise(a,v,64,8),fine=noise(a,v,256,32),grain=noise(a,v,1024,128)
   const furrow=sat(1-11*Math.abs(ridge+.12*fine-.51))
   const cut=sat(1-9*Math.abs(fine+.09*grain-.47))*sat(2*q-.25)
   H[i]=ridge*.35+fine*.19+grain*.09-.28*furrow-.14*cut+.084*dust
   light=.27+.23*p+.29*fine+.27*grain+.18*dust-.45*furrow-.23*cut
  }else{
   const Y=v*9+.04*q+.052*dust,X=u*5+Math.floor(Y)*.5+.022*dust+.03*q
   const fx=X-Math.floor(X)-.5,fy=Y-Math.floor(Y)-.5
   const edge=Math.min((.5-Math.abs(fx))*1.8,.5-Math.abs(fy),.78-Math.abs(fx)-.73*Math.abs(fy))
   const face=fade(sat((edge-.018)*11)),tone=field[(Math.floor(X)%5)+5*(Math.floor(Y)%9)]
   const grain=(dust-.5)*.4+(q-.5)*.27+(p-.5)*.21
   H[i]=.48*face+.125*tone+grain*.59
   light=.19+grain+face*(.31+tone*.29)
  }
  buf[3*i+2]=255*sat(light)
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x
  buf[3*i]=255*sat(.5+1.45*(H[y*n+(x+n-1)%n]-H[y*n+(x+1)%n]))
  buf[3*i+1]=255*sat(.5+1.45*(H[((y+n-1)%n)*n+x]-H[((y+1)%n)*n+x]))
 }
 execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',n+'x'+n,'-i','pipe:0','-frames:v','1','-quality','94',type+'.webp'],{input:buf})
 console.log(type,fs.statSync(type+'.webp').size)
}
