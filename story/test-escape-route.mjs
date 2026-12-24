import {journey,arches,gaps,aim,near} from './escape-route.mjs'
import {bearing,distance} from './blade-combat.mjs'
import assert from 'node:assert/strict'
const dt=1/120
function run(cp,combat,skip){
 const events=[]
 const s=journey(n=>events.push(n),cp),p=s.p
 assert.equal(p.hp,250)
 let jumping=0
 for(let i=0;i<40000&&!s.result;i++){
  const g=aim(s)
  s.steer(bearing(p,g),!near(s),true)
  if(s.phase==='play'){
   if(gaps.some(x=>p.z-x>1.48&&p.z-x<2.54)&&!p.y){s.input('jump');jumping++}
   const f=s.foes.find(o=>o.hp&&distance(o,p)<3.34&&!o.entering)
   if(combat&&f&&!p.attack&&!p.y&&!gaps.some(x=>Math.abs(p.z-x)<10)){
    s.input('slash');s.input('up')
   }
  }
  if(near(s)||s.phase==='pull')s.input('pull')
  if(skip)s.input('skip')
  s.tick(dt)
 }
 console.log(cp,combat,s.result,p.hp,p.z,s.phase,s.time.toFixed(1),jumping,events.filter(x=>x==='hit').length)
 assert.equal(s.result,'Credits')
 for(const name of ['complete','credits','rescued','pull'])assert.equal(events.filter(n=>n===name).length,cp==='Together'&&['rescued','pull'].includes(name)?0:1,name)
 assert.equal(events.filter(n=>n==='whistle').length,skip?0:2)
 if(combat)assert(events.includes('hit'))
}
run('',false,false);run('',true,true)
for(const [cp] of arches)run(cp,false,true)
for(const cp of ['First Arch','Storm Arch','Last Arch']){
 const s=journey(()=>{},cp)
 s.steer(Math.PI,true,true)
 for(let i=0;i<1300&&!s.result;i++)s.tick(dt)
 assert.equal(s.result,'Fall')
 assert.equal(arches[s.index][0],cp)
 const retry=journey(()=>{},cp)
 assert.equal(retry.p.hp,250);assert.equal(retry.foes.length,0)
}
console.log('G07 route passed')
// A suspended or restored contact must never advance itself or emit a second rescue.
for(const at of [1.04,2.32]){
 const events=[]
 const s=journey(n=>events.push(n),'Last Arch')
 s.input('pull');assert.equal(s.phase,'play')
 s.p.z=59.8;s.tick(dt)
 assert.equal(s.phase,'slip')
 s.input('pull');assert.equal(s.phase,'slip')
 for(let i=0;i<96;i++)s.tick(dt)
 s.input('pull')
 for(let i=0;i<at*120;i++){s.input('pull');s.tick(dt)}
 assert.equal(s.phase,'pull')
 const restored=journey(()=>{},arches[s.index][0])
 assert.equal(restored.p.z,88)
 assert(!restored.rescued&&restored.p.hp===250&&!restored.p.held)
 for(let i=0;i<500;i++){s.input('pull');s.tick(dt)}
 assert.equal(events.filter(n=>n==='rescued').length,1)
 assert.equal(arches[s.index][0],'Together')
}
for(const [x,z] of [[-2,293],[5,120]]){
 const s=journey()
 s.p.x=x;s.p.z=z;s.tick(dt)
 assert.equal(s.phase,'fall')
}
console.log('Contact restore, repeated F and partial spans passed')
