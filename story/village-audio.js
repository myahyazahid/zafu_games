// Small Web Audio palette. The preview can schedule the same cues offline.
export function villageAudio(ctx,withWind=true,onBus){
 const bus=ctx.createDynamicsCompressor()
 onBus?.(bus)
 bus.threshold.value=-14;bus.ratio.value=5;const master=ctx.createGain()
 master.gain.value=.63;bus.connect(master).connect(ctx.destination)
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 function voice(t,hz,end,duration,level,air=false,rise=.003){
  const src=air?ctx.createBufferSource():ctx.createOscillator()
  const g=ctx.createGain()
  let freq
  if(air){
   src.buffer=noise;src.loop=true
   const filter=ctx.createBiquadFilter()
   filter.type='bandpass';filter.Q.value=.85
   src.connect(filter).connect(g);freq=filter.frequency
  }else{src.connect(g);freq=src.frequency}
  freq.setValueAtTime(hz,t);freq.exponentialRampToValueAtTime(end,t+duration)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+rise)
  g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  g.connect(bus)
  if(air)src.start(t,Math.random()*2);else src.start(t)
  src.stop(t+duration+.01)
 }
 // Wind and distant fire. Slowly sweep the filter to avoid a static hiss.
 const bed=ctx.createBufferSource(),wind=ctx.createBiquadFilter(),gain=ctx.createGain()
 bed.buffer=noise;bed.loop=true;wind.type='lowpass';wind.frequency.value=490;gain.gain.value=.16
 const lfo=ctx.createOscillator(),depth=ctx.createGain()
 lfo.frequency.value=.117;depth.gain.value=170;lfo.connect(depth).connect(wind.frequency);lfo.start()
 bed.connect(wind).connect(gain).connect(bus);if(withWind)bed.start()
 return function cue(name,heavy=false,t=ctx.currentTime){
  const tune=.93+Math.random()*.14
  const air=(a,b,d,v,r=.004)=>voice(t,a*tune,b,d,v,true,r)
  const low=(v)=>voice(t,164*tune,40,.32,v)
  function steel(pitch,volume){
   for(const [i,m] of [1,1.51,2.39,3.82].entries())
    voice(t,pitch*m,pitch*m*.994,.76-i*.115,volume/(i+1))
  }
  switch(name){
   case 'cut':case 'tell':case 'swipe':
    air(heavy?610:1190,145,.35,heavy?.86:.62,.082)
    voice(t+.045,3100,470,.23,.28,true,.05)
    if(name==='cut')steel(heavy?610:1020,.025)
    break
   case 'parry':case 'perfect':case 'hit':case 'break':
    low(.26);air(4700,670,.19,.64)
    steel(name==='parry'||name==='perfect'?1240:620, name==='hit'?.095:.145)
    break
   case 'guard':steel(790,.047);air(3600,1400,.1,.18);break
   case 'fall':air(3800,180,.71,.48,.28);voice(t,560,68,.68,.077,false,.19);break
   case 'slam':case 'hurt':case 'down':
    low(.44);air(1800,86,.48,.91)
    if(name==='slam')steel(321,.095)
    break
   case 'dash':case 'jump':air(1750,240,.34,.45,.05);break
   case 'step':low(.065);air(1850,330,.14,.18);break
   case 'crackle':air(3800,580,.085,.06);break
   case 'power':case 'bind':steel(880,.1);voice(t,190,1290,.54,.1);break
  }
 }
}
