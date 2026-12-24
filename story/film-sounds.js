// Effects that only the films use. Everything else comes from the chapter's own bank.
export const filmSounds=['whistle','ring','cup','breath','bell','cart']
export function filmSound(ctx,name){
 const t=ctx.currentTime,out=ctx.destination
 function tone(at,from,to,length,level,type='sine',rise=.01){
  const o=ctx.createOscillator(),g=ctx.createGain()
  o.type=type;o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+length)
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+rise);g.gain.exponentialRampToValueAtTime(.0001,at+length)
  o.connect(g).connect(out);o.start(at);o.stop(at+length+.02)
 }
 function air(at,from,to,length,level,rise,q=.8){
  const n=Math.ceil(ctx.sampleRate*length),buf=ctx.createBuffer(1,n,ctx.sampleRate),v=buf.getChannelData(0)
  for(let i=0;i<n;i++)v[i]=Math.random()*2-1
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
  src.buffer=buf;f.type='bandpass';f.Q.value=q
  f.frequency.setValueAtTime(from,at);f.frequency.exponentialRampToValueAtTime(to,at+length)
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+rise);g.gain.exponentialRampToValueAtTime(.0001,at+length)
  src.connect(f).connect(g).connect(out);src.start(at)
 }
 if(name==='whistle'){tone(t,950,1280,.21,.045,'sine',.04);tone(t+.32,1150,950,.21,.045,'sine',.04)}
 if(name==='ring'){tone(t,58,55,2.6,.2,'sine',.5);tone(t,117,110,2.2,.07,'triangle',.6)}
 if(name==='cup')for(const [d,l] of [[0,.16],[.17,.09],[.29,.05],[.37,.03]]){tone(t+d,1730,1610,.12,l,'triangle',.002);air(t+d,2600,900,.06,l,.002)}
 if(name==='breath')for(const d of [0,1.25]){air(t+d,190,360,.62,.5,.3,1.3);air(t+d+.62,330,130,.7,.42,.2,1.3)}
 if(name==='bell'){for(const [m,l] of [[1,.16],[2.02,.09],[2.76,.07],[5.4,.03]])tone(t,196*m,195*m,1.15,l,'sine',.004);air(t+1.1,900,120,.4,.5,.01)}
 if(name==='cart'){air(t,160,120,.3,.16,.1,1.1);if(Math.random()<.4)tone(t+.05,310,270,.16,.012,'sawtooth',.05)}
}
