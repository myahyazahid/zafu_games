import assert from 'node:assert/strict'
import {journey,aim,clear} from './ruin-route.mjs'
import {distance,bearing} from './blade-combat.mjs'
const dt=1/120
function test(cp='',miss=false){
 const events=[]
 const s=journey(n=>events.push(n),cp),p=s.p
 for(let i=0;i<18000;i++){
  const g=aim(s),d=distance(p,g)
  if(i%2===0&&!s.freeze){
   s.steer(bearing(p,g),!g.hp||d>1.97,true)
   if(s.stage===2&&p.z<3&&(!miss||events.includes('retry')))s.input('wolf')
   if(g.hp){
    if(!p.wolfCD&&!p.attack&&d<8){s.input('bind');s.input('wolf')}
    if(p.meter===100)s.input('power')
    if(g.wind&&g.wind<.12)s.input('guard')
    else if(d<3.4&&(!p.attack||p.attack.length-p.attack.t<.07)){s.input('slash');s.input('up')}
   }
  }
  s.tick(dt)
  if(!p.hp||s.stage===3&&p.x>18&&p.z>=-11)break
 }
 console.log(cp,s.time,p.hp,p.x,p.z,s.stage,s.foes.map(f=>[f.x,f.z,f.hp]),[...new Set(events)])
 assert(p.hp>0&&s.stage===3&&p.x>18&&p.z>=-11)
 assert(s.pendant==='zafu'&&s.bond&&distance(p,s.wolf)<6)
 assert.equal(events.filter(n=>n==='retry').length,+miss)
 assert.equal(events.filter(n=>n==='land').length,1)
 if(!cp)assert(events.includes('scar')&&events.includes('split')&&events.includes('release'))
}
test()
test('Sun Court')
test('Broken Span',true)
{
 const events=[],s=journey(n=>events.push(n))
 s.p.z=101
 for(let i=0;i<6000&&s.p.hp;i++)s.tick(dt)
 assert.equal(s.result,'Fallen')
 assert(events.includes('hurt'))
}
{
 const s=journey(()=>{},'Sun Court')
 assert(!clear(2.45,94))
 assert(s.chapter.intercept({x:2.45,z:94}))
 s.p.z=56;s.tick(dt)
 const f=s.foes[0]
 f.yaw=bearing(f,s.p)
 assert(s.chapter.deflect(s.p,f,{i:1}))
 f.stun=1
 assert(!s.chapter.deflect(s.p,f,{i:1}))
 assert(!s.chapter.deflect(s.p,{...f,stun:0},{i:5}))
}
