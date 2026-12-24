import assert from 'node:assert/strict'
import {journey,aim,near,clear} from './prison-route.mjs'
import {bearing,distance} from './blade-combat.mjs'
const dt=1/120
for(const [cp,skip] of [['',false],['Cell Block',true],['Axe Hall',false],['Lyra',true],['Ancient Corridor',false]]){
 const events=[]
 const s=journey(n=>events.push(n),cp),p=s.p
 if(cp==='Ancient Corridor')assert.deepEqual([s.action,s.film,s.pendant,s.mark],[2.8,25,'lyra',true])
 for(let i=0;i<16500&&p.hp;i++){
  if(i%2===0&&!s.freeze){
   const g=aim(s),d=distance(p,g)
   s.steer(bearing(p,g),!g.hp||d>1.97,true)
   if(near(s))s.input('free')
   if(skip&&s.phase==='film')s.input('skip')
   if(g.hp){
    if(!p.wolfCD&&!p.attack&&d<8){s.input('bind');s.input('wolf')}
    if(p.meter===100)s.input('power')
    if(g.wind&&g.wind<.12)s.input('guard')
    else if(d<3.4&&(!p.attack||p.attack.length-p.attack.t<.07)){s.input('slash');s.input('up')}
   }
  }
  s.tick(dt)
  if(s.stage===4&&p.x>18&&p.z>=-11)break
 }
 console.log(cp,s.time,p.hp,p.x,p.z,s.stage,s.foes.map(f=>[f.x,f.z,f.hp]),[...new Set(events)])
 assert(p.hp>0&&s.stage===4&&p.x>18&&p.z>=-11)
 assert(s.pendant==='lyra'&&s.bond&&s.mark&&s.free&&distance(p,s.lyra)<6)
 for(const e of ['snap','together','reunion'])assert.equal(events.filter(n=>n===e).length,cp==='Ancient Corridor'?0:1)
}
for(const skip of [0,12,18,26]){
 const s=journey(()=>{},'Lyra')
 s.input('free');assert.equal(s.phase,'play')
 s.p.z=9.6;s.input('free')
 for(let i=0;i<4000&&s.stage!==4;i++){
  s.input('free');s.input('slash')
  if(s.film>=skip)s.input('skip')
  s.tick(dt)
  assert.equal(s.free,s.action>=1.56)
  if(s.phase==='film')assert.equal(s.pendant==='lyra',s.film>=12.6)
 }
 assert(s.mark&&s.pendant==='lyra'&&s.stage===4)
}
const dead=journey(()=>{},'Axe Hall')
dead.p.z=42
for(let j=0;j<11000&&dead.p.hp;j++)dead.tick(dt)
assert.equal(dead.result,'Fallen')
console.log('Death, reach, release, early/late skip and watch passed')
