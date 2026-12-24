// Every guest enemy enters, fights and leaves within the two-enemy limit.
import assert from 'node:assert/strict'
import {living,cap} from './foes.mjs'
import {bearing,distance} from './blade-combat.mjs'
// Chapters 2 and 4 have their own rooms and guards. test-forest-route.mjs and test-prison-route.mjs play them.
const dt=1/120,plan={
 ruin:['stelae','dragonkin'],mirror:['bronze'],escape:['hound','reaper']
}
const stops={ruin:s=>s.stage>1,mirror:s=>s.stage>0,escape:s=>s.result}
for(const id in plan){
 const {journey,aim,center,gaps,near}=await import('./'+id+'-route.mjs')
 // skill 1 parries and strikes. skill 0 walks up and only strikes, so it must take damage.
 for(const skill of [1,0]){
  const seen=new Map(),hurt=new Map(),moves=new Set(),types=[]
  let peak=0,wind=0
  const s=journey((n,o,i,source)=>{
   if(n==='arrive')types.push((o.breed||o.role)+':'+o.arrive.type)
   if(n==='tell'&&o.breed)moves.add(o.breed+' '+o.action)
   if(n==='hurt'&&source)hurt.set(source.breed||source.role,1+(hurt.get(source.breed||source.role)||0))
  }),p=s.p
  for(let i=0;i<120*240&&!stops[id](s);i++){
   if(!skill)p.hp=250
   if(!p.hp)break
   if(i%2===0&&!s.freeze){
    const g=aim(s),d=distance(p,g),f=s.foes.includes(g)&&g.hp&&!g.arrive
    if(id==='escape'){
     s.steer(bearing(p,g),!near(s),true)
     if(s.phase==='play'&&gaps.some(x=>p.z-x>1.48&&p.z-x<2.54)&&!p.y)s.input('jump')
     const t=s.foes.find(o=>o.hp&&!o.arrive&&distance(o,p)<3.3)
     if(t&&!p.attack&&!p.y&&!gaps.some(x=>Math.abs(p.z-x)<10)){s.input('slash');s.input('up')}
     if(near(s)||s.phase==='pull')s.input('pull')
     if(s.phase==='film')s.input('skip')
    }else{
     const to=f||!center?g:{x:center(p.z-2.5),z:p.z-2.5}
     s.steer(bearing(p,to),!f||d>2,skill===1)
     if(f){
      if(skill&&g.wind&&g.wind<.12)s.input('guard')
      else if(d<3.4&&(!p.attack||p.attack.length-p.attack.t<.07)&&(skill||i%90===0)){s.input('slash');s.input('up')}
     }
    }
   }
   s.tick(dt)
   for(const f of s.foes)if(f.breed)seen.set(f.breed,Math.max(seen.get(f.breed)||0,f.arrive?1:f.hp?2:3))
   peak=Math.max(peak,living(s))
   assert(living(s)<=cap,id+' has '+living(s)+' alive')
   wind=Math.max(wind,s.foes.filter(f=>f.hp&&f.breed&&f.wind).length)
   for(const f of s.foes)assert(Number.isFinite(f.x+f.z+f.yaw),id+' '+f.breed)
   assert.equal(new Set(s.foes.map(f=>f.id)).size,s.foes.length)
  }
  console.log(id,'skill',skill,'time',s.time.toFixed(0),'hp',p.hp,'peak',peak,types.join(' '),'| hurt',JSON.stringify([...hurt]),skill?'':'| '+[...moves].join(', '))
  assert(p.hp>0,id)
  for(const b of plan[id])assert(seen.get(b)>=(id==='escape'?2:3),b+' did not finish: '+seen.get(b))
  assert(wind<2)
 }
}
console.log('Guests passed')
