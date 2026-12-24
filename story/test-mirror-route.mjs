import assert from 'node:assert/strict'
import {journey,aim} from './mirror-route.mjs'
import {bearing,distance} from './blade-combat.mjs'
const dt=1/120
for(const [cp,skip] of [['',false],['Mirror Hall',true],['Captain',false],['Eclipse Gate',false]]){
 let prevFilm=0
 const events=[]
 const s=journey(n=>events.push(n),cp),p=s.p
 for(let i=0;i<16500&&p.hp;i++){
  if(i%2===0&&!s.freeze){
   const g=aim(s),d=distance(p,g)
   s.steer(bearing(p,g),!g.hp||d>1.97,true)
   
   if(skip&&s.phase==='film')s.input('skip')
   if(g.hp){
    if(s.echo?.wind&&s.echo.wind<.13)s.input('dash')
    else if(s.echo?.wind&&s.echo.wind<.49){/* reserve dodge */}
    else if(g.wind&&g.wind<.12)s.input('guard')
    else if(d<3.4&&(!p.attack||p.attack.length-p.attack.t<.07)){s.input('slash');s.input('up')}
   }
  }
  const prev={...s.lyra}
  s.tick(dt)
  if(s.phase==='play'&&s.film===prevFilm)assert(distance(prev,s.lyra)<.073)
  prevFilm=s.film
  if(s.stage===4&&p.x>12)break
 }
 console.log(cp,s.time,p.hp,p.x,p.z,s.stage,s.foes.map(f=>[f.x,f.z,f.hp]),[...new Set(events)])

 assert(distance(p,s.lyra)<4)
 assert(p.hp>0&&s.stage===4&&p.x>12&&s.destroyed&&s.transferred)
 if(cp!=='Eclipse Gate')for(const e of ['echo','steel','broken'])assert(events.includes(e),e)
}
for(const skipAt of [0,17,38,44.95,46]){
 const events=[]
 const s=journey(n=>events.push(n),'Mirror Hall')
 s.p.z=9.8;s.tick(dt)
 assert.equal(s.phase,'film')
 for(let j=0;j<5500&&s.phase==='film';j++){
  assert(!s.destroyed&&!s.transferred&&!s.foes.length)
  s.input('slash')
  if(s.film>=skipAt)s.input('skip')
  else s.tick(dt)
 }
 assert.deepEqual([s.destroyed,s.transferred,s.pendant,s.p.z,s.phase,s.stage,s.film],[true,true,'lyra',9,'play',2,45])
 assert.equal(s.p.hp,250)
 assert.equal(events.filter(x=>x==='duel').length,1)
 s.tick(dt)
 assert(!s.foes[0].wind&&!s.p.attack)
}
assert.equal(journey(()=>{}).p.hp,250)
const d=journey(()=>{},'Captain')
assert.equal(d.p.hp,250)
for(let i=0;i<8000&&d.p.hp;i++)d.tick(dt)
assert.equal(d.result,'Fallen')
console.log('Melee only, skip, watch, death and retry passed')
