import {bytesOf} from './bytes.js'

// Decode once per audio context. Web Audio schedules the loops independently
// of frame rate. The same automation is also used by the offline capture.
const decoded={}
export async function villageBeds(ctx){
 const levels={},targets={},sources=[]
 const lengths={wind:20.35,fire:8.55,wood:13.3,depth:16.2,score:32}
 const master=ctx.createGain()
 master.connect(ctx.destination)
 function loop(name,buf,offset=0){
  const src=ctx.createBufferSource(),node=ctx.createGain()
  src.buffer=buf;src.loop=true
  if(lengths[name]){
   // FFmpeg's 24 kHz MPEG-2 encoder adds 1105 leading samples to raw streams.
   src.loopStart=1105/24000
   src.loopEnd=Math.min(buf.duration,src.loopStart+lengths[name])
  }
  node.gain.value=0;levels[name]=node.gain
  src.connect(node).connect(master)
  sources.push(()=>src.start(ctx.currentTime,src.loopStart+offset))
 }
 const buffers=decoded[ctx.sampleRate]||await Promise.all(Object.entries(bedData).map(async([name,encoded])=>
  [name,await ctx.decodeAudioData(bytesOf(encoded).buffer)]))
 decoded[ctx.sampleRate]=buffers
 for(const [name,buf] of buffers)loop(name,buf,name==='score'?1.1:0)
 const beat=ctx.createBuffer(1,Math.round(ctx.sampleRate*1.35),ctx.sampleRate)
 const data=beat.getChannelData(0)
 for(let i=0;i<data.length;i++){
  for(const delay of [0,.23]){
   const t=i/ctx.sampleRate-delay
   if(t<0)continue
   const a=2*Math.PI*(59*t+1.6*(1-Math.exp(-42*t)))
   data[i]+=(delay?.24:.46)*Math.min(1,t*120)*Math.exp(-13*t)*(Math.sin(a)+.31*Math.sin(2*a))
  }
 }
 loop('pulse',beat)
 for(const start of sources)start()
 function fade(name,v,seconds,t){
  if(Math.abs((targets[name]??-1)-v)<.005)return
  targets[name]=v
  levels[name].setTargetAtTime(v,t,seconds)
 }
 return function update({village,fire,forest,threat,voice=false},t=ctx.currentTime){
  fade('wind',.17-.06*forest,.45,t)
  // Make room for a spoken line.
  const room=voice?.5:1
  fade('fire',fire*.20*room,.18,t)
  fade('wood',forest*.22,.45,t)
  fade('depth',.07+.05*village,.45,t)
  fade('score',village*(.44-.125*threat)*room,voice?.12:.36,t)
  fade('pulse',threat*village*.38*room,threat?.13:.57,t)
 }
}
export function mixAt(state){
 const {p,foes,locals}=state
 const clamp=x=>Math.max(0,Math.min(1,x))
 let distance=Infinity,threat=0
 for(const z of [28,35,42,49]){
  const x=z===42?7.5:6.3
  distance=Math.min(distance,Math.hypot(p.x-x,p.z-z),Math.hypot(p.x+(z<=35?10.5:x),p.z-z))
 }
 for(const group of [foes,locals])for(const f of group){
  if(f.hidden||f.hp===0||f.stun)continue
  threat=Math.max(threat,clamp((8-Math.hypot(p.x-f.x,p.z-f.z))/5))
 }
 const village=clamp((p.z-18)/6)
 return {village,fire:clamp((13-distance)/10)*village,forest:clamp((15-p.z)/22),threat}
}
