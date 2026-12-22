import {bytesOf} from './bytes.js'
// Offline stereo samples are bundled at build time.
import packed from './sounds.bank'
import {makeNature} from '../prototype/nature.js'
export function makeAudio(){
 let musicBus,context,master,nature,volumeLevel=1,ducked=false
 const buffers={},playing=new Set()
 let charge=null
 function unlock(ambience,volume){
  volumeLevel=volume;volume*=ducked?.22:1
  if(context){master.gain.value=volume;musicBus.gain.value=ducked?.22:1;nature.enable(ambience);context.resume().catch(()=>{});return}
  if(!window.AudioContext)return
  context=new AudioContext()
  master=context.createGain()
  master.gain.value=volume
  nature=makeNature(context,master,buffers)
  nature.enable(ambience)
  const limiter=context.createDynamicsCompressor()
  limiter.threshold.value=-9;limiter.knee.value=7;limiter.ratio.value=5
  limiter.attack.value=.003;limiter.release.value=.13
  musicBus=context.createGain();musicBus.connect(limiter)
  master.connect(limiter).connect(context.destination)
  context.resume().catch(()=>{})
  for(const [id,b64] of Object.entries(packed)){
   const data=bytesOf(b64)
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
 let beat=0,delay=1.8
 function tone(freq,gain,duration,wait=0,type='sine',end=freq,bus=master){
  if(!master)return
  const src=context.createOscillator(),vol=context.createGain(),t=context.currentTime+wait
  src.type=type
  src.frequency.setValueAtTime(freq,t)
  src.frequency.exponentialRampToValueAtTime(end,t+duration)
  vol.gain.setValueAtTime(.0001,t)
  vol.gain.exponentialRampToValueAtTime(gain,t+.025)
  vol.gain.exponentialRampToValueAtTime(.0001,t+duration)
  src.connect(vol).connect(bus)
  const sound={src,vol}
  playing.add(sound)
  src.onended=()=>{playing.delete(sound);src.disconnect();vol.disconnect()}
  src.start(t);src.stop(t+duration+.02)
 }
 function music(dt,level){
  delay-=dt
  if(delay>0)return
  const notes=[293.66,440,587.33,0,659.26,587.33,0,0,246.94,369.99,493.88,0,440,0,0,0,196,293.66,440,493.88,587.33,0,0,0,220,329.63,440,0,369.99,293.66,0,0]
  const note=notes[beat]
  if(note&&level){
   tone(note,.002*level,2.8,0,'triangle',note,musicBus)
   tone(note*2,.0006*level,1.2,0,'sine',note*2,musicBus)
   if(beat%8===0)tone(note/2,.0015*level,5,0,'sine',note/2,musicBus)
  }
  beat=(beat+1)%notes.length;delay+=.72
 }
 function fade(s){
  if(!s)return
  const now=context.currentTime
  s.vol.gain.setTargetAtTime(.0001,now,.013);s.src.stop(now+.08)
 }
 return {unlock,play,music,
  duck(on){ducked=on;if(musicBus)musicBus.gain.setTargetAtTime(on?.22:1,context.currentTime,.07);if(master)master.gain.setTargetAtTime(volumeLevel*(on?.22:1),context.currentTime,.07)},
  seed(){beat=0;delay=2.6;[587,740,880].forEach((n,i)=>tone(n,.12,2,.34*i))},
  heartbeat(){tone(78,.38,.35,0,'sine',42);tone(65,.25,.3,.22,'sine',38)},
  reply(){for(const d of [0,.3,1.05])tone(d>1?870:1180,.15,d>1?.12:.23,d,'sine',d>1?1040:1440)},
  whistle(){tone(1180,.14,.22,0,'sine',1440)},
  villageCall(){
   for(const n of [196,392,590,823])tone(n,.085,2.5)
   for(const delay of [.91,1.36])tone(1180,.14,.22,delay,'sine',1440)
  },
  chime(){for(const n of [392,784,1184,1850])tone(n,.1,2.2)},
  breath(){
   if(!master)return
   const noise=context.createBuffer(1,context.sampleRate,context.sampleRate)
   const data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*Math.sin(Math.PI*i/data.length)**2
   const src=context.createBufferSource(),vol=context.createGain(),filter=context.createBiquadFilter()
   src.buffer=noise;filter.type='bandpass';filter.frequency.value=880;vol.gain.value=.32
   src.connect(filter).connect(vol).connect(master)
   const sound={src,vol};playing.add(sound);src.onended=()=>playing.delete(sound);src.start()
  },
  growl(){for(const n of [87,91,96,142])tone(n,.055,1.65,0,'sawtooth',n*.43)},
  cancel:()=>fade(charge),stop:()=>playing.forEach(fade),
  pause(){playing.forEach(fade);nature?.stop()},
  meadow(dt,pos,yaw,trees,quiet){nature?.update(dt,pos,yaw,trees,quiet)}
 }
}
