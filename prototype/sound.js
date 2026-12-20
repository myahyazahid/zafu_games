// Offline stereo samples are bundled at build time.
import packed from './sounds.bank'
import {makeNature} from './nature.js'
export function makeAudio(){
 let context,master,nature
 const buffers={},playing=new Set()
 let charge=null
 function unlock(ambience){
  if(context){nature.enable(ambience);context.resume().catch(()=>{});return}
  if(!window.AudioContext)return
  context=new AudioContext()
  master=context.createGain()
  master.gain.value=.76
  nature=makeNature(context,master,buffers)
  nature.enable(ambience)
  const limiter=context.createDynamicsCompressor()
  limiter.threshold.value=-9;limiter.knee.value=7;limiter.ratio.value=5
  limiter.attack.value=.003;limiter.release.value=.13
  master.connect(limiter).connect(context.destination)
  context.resume().catch(()=>{})
  for(const [id,b64] of Object.entries(packed)){
   const data=Uint8Array.from(atob(b64),c=>c.charCodeAt(0))
   context.decodeAudioData(data.buffer).then(buffer=>buffers[id]=buffer)
    .catch(e=>console.warn('Audio '+id,e))
  }
 }
 function play(id,gain=1,pan=0){
  if(!context||!buffers[id]||context.state!=='running')return
  const src=context.createBufferSource(),vol=context.createGain()
  src.buffer=buffers[id]
  if(id!=='gather')src.playbackRate.value=.98+Math.random()*.04
  vol.gain.value=gain
  src.connect(vol)
  if(pan){
   const panner=context.createStereoPanner()
   panner.pan.value=pan
   vol.connect(panner).connect(master)
  }else vol.connect(master)
  const sound={src,vol}
  src.onended=()=>{playing.delete(sound);src.disconnect();vol.disconnect();if(charge===sound)charge=null}
  playing.add(sound)
  if(id==='gather')charge=sound
  src.start()
 }
 function fade(s){
  if(!s)return
  const now=context.currentTime
  s.vol.gain.setTargetAtTime(.0001,now,.013);s.src.stop(now+.08)
 }
 return {unlock,play,cancel:()=>fade(charge),stop:()=>playing.forEach(fade),
  pause(){playing.forEach(fade);nature?.stop()},
  meadow(dt,pos,yaw,trees,casting){nature?.update(dt,pos,yaw,trees,casting)}
 }
}
