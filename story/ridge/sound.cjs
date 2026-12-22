const {execFileSync}=require('node:child_process')
const path=require('path')
const hz=44100, pcm=Buffer.alloc(15*hz*2)
const {sin,exp,PI}=Math
const tau=2*PI
let seed=243,wind=0,rumble=0,phase=0
for(let n=0;n<15*hz;n++){
 const t=n/hz
 const noise=(seed=Math.imul(seed,16807)>>>0)/2147483648-1
 wind+=.057*(noise-wind);rumble+=.008*(noise-rumble)
 let s=(wind*.15+rumble*.53)*(.64+.25*sin(1.61*t)+.11*sin(t*5))
 for(const at of [.32,1.68,2.94]){
  const u=t-at
  if(u>0)s+=.19*exp(-9*u)*sin(tau*(49*u+.72*(1-exp(-28*u))))
 }
 for(const at of [0,7.35]){
  const u=t-at
  if(u>0)for(const [f,k] of [[110,1],[164.81,.6],[220.4,.3],[273,.18],[438,.12],[593,.08]])
   s+=.09*k*exp(-u*(.47+f*.0008))*sin(tau*f*u)*Math.min(1,u*15)
 }
 // Two short calls, followed by a quieter valley reflection.
 for(const [at,f] of [[9.34,1046.5],[9.81,1318.5]]){
  for(const lag of [0,.38,.77]){
   const u=t-at-lag
   if(u>0&&u<.33){
    let a=sin(PI*u/.33)**.8*exp(-lag*6)
    const p=tau*(f*u-2.2*(1-exp(-u*36))-u*u*28+.04*sin(u*37))
    s+=a*(.127*sin(p)+.004*sin(2*p)+.027*wind)
   }
  }
 }
 for(const at of [.26,.65,1.12,1.76,2.62,3.78,11.55,13.26]){
  const u=t-at
  if(u>0&&u<.34)s+=.029*sin(tau*(371*u-83*u*u+sin(u*47)*.3))*sin(PI*u/.34)*exp(-6*u)
 }
 const swell=Math.min(1,Math.max(0,(t-6.3)/2.1))*Math.max(0,Math.min(1,(10.9-t)/2))
 s+=swell*(.085*sin(tau*55*t)+.062*sin(tau*82.4*t)+.034*sin(tau*130.8*t))
 pcm.writeInt16LE(Math.round(Math.max(-1,Math.min(1,s))*32767*Math.min(1,t*8,(15-t)*2)),n*2)
}
module.exports=execFileSync('ffmpeg',['-loglevel','error','-f','s16le','-ar',String(hz),'-i','pipe:0','-i',path.resolve(__dirname,'../voice/P01-2.ogg'),'-filter_complex','[1:a]adelay=5180:all=1,volume=1.2[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95','-b:a','128k','-f','mp3','pipe:1'],{input:pcm})
