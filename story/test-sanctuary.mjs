import assert from 'node:assert/strict'
import {journey,aim} from './sanctuary-route.mjs'
import {bearing,distance} from './blade-combat.mjs'
const dt=1/120
function run(side,skip,miss){
 const log=new Set(),s=journey(n=>log.add(n)),p=s.p,f=s.boss
 if(skip)s.input('skip')
 let release=false,second=false,opening=false
 for(let i=0;i<60000&&!s.result;i++){
  const a=aim(s),d=distance(p,a)
  if(s.phase==='enter')s.steer(Math.PI,true,true)
  if(s.phase==='film'){assert.equal(p.hp,250);assert.equal(f.wind,0)}
  if(s.phase==='play'&&!s.freeze){
   const flank=side===f.side&&f.wind&&f.wind<.49
   s.steer(bearing(p,f)+(flank?(side==='L'?-1:1)*Math.PI*.5:0),!!flank||d>2.35,true)
   if(f.wind&&f.wind<.115)s.input('guard')
   else if(!flank&&d<3.24&&(!p.attack||p.attack.length-p.attack.t<.07)){s.input('slash');s.input('up')}
  }else if(s.phase==='listen'){
   assert.equal(f.hp,1)
   s.steer(1,s.clock<.48,false)
   if(miss&&!s.misses&&s.clock>1.17&&!release){s.input('slash');release=true}
   if(release&&s.clock>1.56)s.input('up')
   if(miss&&s.misses===1&&s.clock>2.2&&!second){s.input('slash');second=true}
   if(second&&s.clock>2.52)s.input('up')
  }else if(s.phase==='opening'){
   if(!miss||s.misses>=3)s.input('slash')
   else opening=true
  }else if(s.phase==='escape'){s.steer(bearing(p,a),true,true)}
  s.tick(dt)
 }
 console.log(side,s.result,s.time.toFixed(1),p.hp,s.wrists,s.misses,[...log])
 assert.equal(s.result,'Escape')
 if(miss)assert(release&&second&&opening&&s.misses===3)
 if(!side)assert.equal(s.wrists.L+s.wrists.R,0)
 else assert(s.wrists[side]>0)
}
run('',false,true)
run('L',true,false)
run('R',true,false)
for(const cp of ['Guardian','Eclipse','Broken Altar']){
 const s=journey(()=>{},cp)
 assert.equal(s.p.hp,250)
 if(cp!=='Broken Altar'){
  for(let i=0;i<12000&&!s.result;i++)s.tick(dt)
  assert.equal(s.result,'Fallen')
 }
}

// Replay the committed frames without audio. The damage lane must match the tell.
for(const action of ['sweep','reverse','fracture','hammer','hook']){
 for(const avoid of [true,false]){
  const s=journey(()=>{},'Guardian'),p=s.p,f=s.boss
  p.z=f.z+2.66;p.inv=0
  Object.assign(f,{wind:.008,duration:.7,yaw:0,action,kind:+!['sweep','reverse'].includes(action),reach:4.88})
  if(avoid){
   if(!f.kind)p.y=1
   else if(action==='fracture')p.x=2
   else s.input('guard')
  }
  s.tick(dt)
  assert.equal(p.hp,avoid?250:231,action)
 }
}
for(const skip of [false,true]){
 const s=journey()
 assert.equal(s.phase,'enter');s.input('skip');s.input('slash');assert.equal(s.phase,'enter')
 s.steer(0,true,true);for(let i=0;i<120;i++)s.tick(dt)
 assert(s.p.z<25.2&&Math.abs(s.p.x)<2.31,'the passage is closed behind')
 s.steer(Math.PI,true,true)
 for(let i=0;i<900&&s.phase==='enter';i++)s.tick(dt)
 assert.equal(s.phase,'film');assert.equal(s.film,0)
 if(skip)s.input('skip')
 while(s.phase==='film')s.tick(dt)
 assert.equal(s.p.hp,250)
 assert.equal(s.boss.wind,0)
 assert.equal(s.p.z,8)
 assert.equal(s.p.attack,null)
}
console.log('Committed lanes, parry and safe handoff passed')
