// The meadow is quietest in the open. Only the local trees add close leaf noise.
export function makeNature(context,master,buffers){
 let bus,foliage,pan,level=0,nextUpdate=0,birdIn=0,lastBird=0
 const sources=new Set()
 function source(id,destination,loop=false){
  const src=context.createBufferSource()
  src.buffer=buffers[id]
  src.loop=loop
  src.connect(destination)
  sources.add(src)
  src.onended=()=>{sources.delete(src);src.disconnect()}
  return src
 }
 function start(){
  const t=context.currentTime
  bus=context.createGain()
  bus.gain.setValueAtTime(0,t)
  bus.gain.linearRampToValueAtTime(level,t+1.45)
  bus.connect(master)
  foliage=context.createGain()
  foliage.gain.value=.47
  pan=context.createStereoPanner()
  foliage.connect(pan).connect(bus)
  for(const [id,to] of [['wind',bus],['leaves',foliage]]){
   const src=source(id,to,true)
   src.start(t,Math.random()*src.buffer.duration)
  }
  nextUpdate=0
  birdIn=3+Math.random()*2.5
 }
 function stop(){
  level=0
  if(!bus)return
  const now=context.currentTime
  bus.gain.cancelAndHoldAtTime(now)
  bus.gain.linearRampToValueAtTime(0,now+.11)
  for(const src of sources)src.stop(now+.12)
  sources.clear()
  bus=foliage=pan=null
 }
 function update(dt,pos,yaw,trees,casting){
  if(!level||context.state!=='running'||!buffers.wind||!buffers.leaves)return
  if(!bus)start()
  nextUpdate-=dt
  birdIn-=dt
  if(nextUpdate>0)return
  nextUpdate=.16
  const now=context.currentTime
  let distance=9,side=0
  for(const tree of trees){
   const x=tree.x-pos.x,z=tree.z-pos.z,d=Math.hypot(x,z)
   if(d<distance){
    distance=d
    side=(x*Math.cos(yaw)+z*Math.sin(yaw))/Math.max(1,d)
   }
  }
  const near=1-distance/9
  foliage.gain.setTargetAtTime(.47+.61*near,now,.55)
  pan.pan.setTargetAtTime(.42*near*side,now,.36)
  if(birdIn>0||casting)return
  const n=(lastBird+Math.floor(Math.random()*(lastBird?6:7)))%7+1
  const name='bird'+n
  birdIn=11+Math.random()*10
  if(!buffers[name])return
  lastBird=n
  const place=context.createStereoPanner(),gain=context.createGain()
  place.pan.value=(Math.random()<.5?-1:1)*(.22+.4*Math.random())
  gain.gain.value=.72+Math.random()*.25
  gain.connect(place).connect(bus)
  const call=source(name,gain)
  call.playbackRate.value=.92+Math.random()*.09
  call.start()
 }
 return {enable(value){level=value},stop,update}
}
