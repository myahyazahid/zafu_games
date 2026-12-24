import cast from './village-voices.json'
import {villageAudio as atmosphere} from './village-audio.js'
import {bytesOf} from './bytes.js'

// Keep this mapping shared between live play and offline preview.
const attacks=[22,53,22,53,53,22,41]
// Red knight reference: parry 01, counter 62, first blade contact 02.
const contacts=[2,62,2,62,2,62,42]
const pitch=[1,1.045,1.075,.975,.91,1,1]
const enemyWind={sweep:53,cleave:22,bash:40,crush:53,chop:53,punch:22,scratch:53}
const enemyHit={sweep:5,cleave:7,bash:21,crush:18,chop:7,punch:21,scratch:21,drop:21}
export function villageAudio(ctx){
 let output
 const fallback=atmosphere(ctx,false,bus=>output=bus)
 const bank={}
 for(const [id,encoded] of Object.entries(amvsData)){
  const pcm=new Int16Array(bytesOf(encoded).buffer)
  const clip=ctx.createBuffer(1,pcm.length,44100),samples=clip.getChannelData(0)
  for(let k=0;k<pcm.length;k++)samples[k]=pcm[k]/32768
  bank[id]=clip
 }
 const takes={},active={},indices={}
 for(const [key,data] of Object.entries(voiceData)){
  const pcm=new Int16Array(bytesOf(data).buffer)
  const clip=ctx.createBuffer(1,pcm.length,24000)
  const samples=clip.getChannelData(0)
  for(let i=0;i<pcm.length;i++)samples[i]=pcm[i]/32768
  takes[key]=clip
 }
 function voice({role,action},t){
  const prev=active[role],hit=action==='hit'
  if(prev){
   if(t-prev.start<(hit?(prev.hit?.42:0):action==='heavy'?.28:.53))return
   // A hit can interrupt an effort. Fade only this actor's earlier take.
   if(prev.end>t){
    prev.g.gain.setTargetAtTime(0,t,.009)
    prev.src.stop(t+.04)
   }
  }
  const list=cast[role][action],slot=role+action
  const n=indices[slot]||0
  const id=list[n%list.length]
  indices[slot]=n+1
  const src=ctx.createBufferSource(),g=ctx.createGain()
  const speed={zafu:1.04,stalker:1,raider:.88,villager:.97,witch:.98}[role]
  src.playbackRate.value=speed
  src.buffer=takes[id]
  const level=role==='zafu'?.54:.47
  g.gain.value=level*(hit?.88:1)
  src.connect(g).connect(output);src.start(t)
  active[role]={src,g,start:t,end:t+src.buffer.duration/speed,hit}
  return id
 }
 let lastKill=-1,lastHit=-1
 function play(id,t,gain=.75,rate=1){
  const src=ctx.createBufferSource(),g=ctx.createGain()
  src.buffer=bank[id];src.playbackRate.value=rate;g.gain.value=gain
  src.connect(g).connect(output);src.start(t)
  return id
 }
 return function cue(name,arg,t=ctx.currentTime){
  switch(name){
   case 'voice':return voice(arg,t)
   case 'cut':return play(attacks[arg],t,.32,[1.26,1.15,1.03,.94,.79,1.36,1.55][arg])
   case 'hit':
    if(t-lastHit<.04)return
    lastHit=t;return play(contacts[arg],t,arg===4?.96:.84,pitch[arg])
   case 'kill':
    if(t-lastKill<.12)return
    lastKill=t;return play(31,t,.94)
   case 'parry':return play(1,t,1)
   case 'dash':return play(19,t,.56,1.27)
   case 'perfect':return play(40,t,.68,1.13)
   case 'guard':return play(26,t,.21,1.3)
   case 'enemy':return play(enemyWind[arg],t,.49,arg==='punch'?1.5:arg==='crush'?.88:1.1)
   case 'hurt':return play(enemyHit[arg]||21,t,.78)
   case 'local':return play(21,t,.56,1.07)
   case 'fall':return play(19,t,.54,.68)
   case 'slam':return play(35,t,arg?.76:.57,arg?.83:1.08)
   case 'power':return play(41,t,.55)
   case 'bind':return play(42,t,.47,1.16)
   default:fallback(name,arg,t)
  }
 }
}
