import assert from 'node:assert/strict'
import {journey,aim,center,clear} from './forest-route.mjs'
import {distance,bearing} from './blade-combat.mjs'
const step=1/120
function run(checkpoint='',attack=true){
 const events=[]
 const s=journey((n,f)=>events.push(n==='tell'?f.action:n),checkpoint)
 const p=s.p
 let last=-1
 for(let i=0;i<120*320;i++){
  if(last!==s.stage)console.log('stage',last=s.stage,'time',s.time.toFixed(1),p.hp,p.z)
  if(i%2===0&&!s.freeze){
   const target=aim(s),d=distance(p,target)
   const f=target.hp&&s.phase!=='recognition'&&s.foes.includes(target)
   const goal=f?target:{x:center(p.z-2.5),z:p.z-2.5}
   s.steer(bearing(p,goal),f?d>2.08:s.phase!=='recognition',true)
   if(f&&attack){
    if(s.bond&&!p.wolfCD&&!p.attack){s.input('bind');s.input('wolf')}
    if(p.meter>=100)s.input('power')
    if(target.wind&&target.wind<.12||target.swing&&target.speed&&d<4)s.input('guard')
    else if(d<3.34&&(!p.attack||p.attack.length-p.attack.t<.068)){s.input('slash');s.input('up')}
   }
  }
  s.tick(step)
  if(!p.hp||p.z< -76)break
 }
 console.log('finish',s.time,p.hp,p.x,p.z,s.phase,s.foes.map(f=>[f.role,f.hp,f.x,f.z]))
 if(attack){
  assert(p.z< -76&&p.hp&&s.leading&&s.bond&&s.pendant==='zafu')
  for(const k of ['pendant','unlock','recognition'])assert.equal(events.filter(e=>e===k).length,1)
  assert(events.includes('rush'))
 }else assert.equal(s.result,'Fallen')
}
run('Moon Basin',false)
run('Moon Basin')
run()
run('Split Cedar')
