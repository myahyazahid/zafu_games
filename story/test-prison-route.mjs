import assert from 'node:assert/strict'
import {journey,aim,near,clear,floor,region,rooms,open,start} from './prison-route.mjs'
import {passed} from './threshold-route.mjs'
import {bearing,distance} from './blade-combat.mjs'
import {strikes} from './executioner.mjs'
const dt=1/120
// A plain player: walks to the marker, fights what stands in the way, dodges late.
export function play(s,{route='quarters',wolf=true,fight=true,skip=false,stop=()=>false,limit=36000}={}){
 const {p}=s
 let stuck=0,ox=0,oz=0
 for(let i=0;i<limit&&p.hp;i++){
  if(stop(s))return i
  if(i%2===0&&!s.freeze){
   if(near(s))s.input('free')
   if(skip&&s.phase==='film')s.input('skip')
   const on=region(p.x,p.z)
   if(on==='gallery')s.route=route
   const f=fight?s.foes.filter(f=>f.hp>0&&!f.hidden&&(f.awake||f.breed)&&distance(p,f)<9&&(f.boss?f.intro>=5:true)&&Math.abs(floor(f.x,f.z)-floor(p.x,p.z))<2).sort((a,b)=>distance(p,a)-distance(p,b))[0]:null
   const g=f||aim(s),d=distance(p,g)
   s.steer(bearing(p,g),f?d>f.r+1.3:d>.4,true)
   if(f){
    if(wolf&&!p.wolfCD&&!p.attack&&d<8)s.input('wolf')
    if(p.meter===100)s.input('power')
    if(f.hook&&!f.hook.back&&distance(f.hook,p)<3.5||f.act?.id==='charge'&&f.act.phase==='swing'&&d<3.4)s.input('dash')
    else if(f.wind&&f.wind<.12)s.input('guard')
    else if(d<f.r+2.4&&(!p.attack||p.attack.length-p.attack.t<.07)){s.input('slash');s.input('up')}
   }
  }
  s.tick(dt)
  if(s.jailer&&!s.jailer.hp)s.beaten=true
  assert(s.foes.filter(f=>f.hp>0&&(f.awake||f.breed||f.boss)).length<=2,'more than two in the fight')
  assert(Number.isFinite(p.x+p.z+p.hp),'number')
  assert(clear(p.x,p.z,.3,s)||s.phase!=='play','outside '+[p.x,p.z,s.stage])
  if(s.stage<4&&s.phase==='play'){stuck=Math.hypot(p.x-ox,p.z-oz)>.02||s.foes.some(f=>f.hp)?0:stuck+1;ox=p.x;oz=p.z;assert(stuck<900,'stuck at '+[p.x,p.z,s.stage,region(p.x,p.z)])}
  if(s.stage===4&&s.phase==='play'&&passed(3,p))return i
 }
 return limit
}
if(process.argv[1].endsWith('test-prison-route.mjs')){
// Floors meet without a step the eye would notice, and both routes stay on solid ground.
for(const q of rooms)for(let x=q.x0+.4;x<q.x1;x+=.4)for(let z=q.z0+.4;z<q.z1;z+=.4)for(const [a,b] of [[.1,0],[0,.1]])
 if(clear(x,z,.05)&&clear(x+a,z+b,.05))assert(Math.abs(floor(x,z)-floor(x+a,z+b))<.13,'step '+[x,z,floor(x,z),floor(x+a,z+b)])
const count=(list,e)=>list.filter(n=>n===e).length
for(const route of ['quarters','balcony'])for(const wolf of [true,false])for(const fight of [true,false]){
 const events=[],s=journey(n=>events.push(n)),marks={}
 const end=play(s,{route,wolf,fight:true,stop(s){marks[s.stage]??=s.time;if(!fight&&s.stage<2)for(const f of s.foes)f.cd=9;return false}})
 console.log(route,wolf?'E':'no E',(end/120).toFixed(1)+'s hp',s.p.hp,'stages',Object.values(marks).map(v=>v.toFixed(0)).join('/'),'boss ends',s.boss?.hp)
 assert(s.p.hp>0&&s.stage===4&&passed(3,s.p),'finish')
 for(const e of ['block','yard','clearCell','cord','drop','snap','reunion','together'])assert.equal(count(events,e),1,e)
 assert.equal(count(events,'protest'),1);assert.equal(s.pendant,'lyra');assert(s.wrap&&s.free&&distance(s.p,s.lyra)<6)
 assert(!events.includes('whistle'));assert(s.beaten,'the jailer was never fought')
}
// Walk past everybody upstairs. Nobody has to die before the hall.
for(const route of ['quarters','balcony']){
 const s=journey(()=>{});s.route=route
 play(s,{route,fight:false,stop:s=>{s.p.inv=1;return s.stage===2}})
 assert.equal(s.stage,2);assert(s.foes.length===1&&s.foes[0].boss,'pursuit dropped')
}
// Every checkpoint, skipped or watched.
for(const [cp,skip] of [['Cell Block',true],['Axe Hall',false],['Lyra',true],['Reunion',false],['Reunion',true],['Ancient Corridor',false]]){
 const events=[],s=journey(n=>events.push(n),cp);play(s,{skip})
 assert(s.p.hp>0&&s.stage===4&&s.wrap&&s.free&&passed(3,s.p),cp)
 assert.equal(count(events,'reach'),['Ancient Corridor','Reunion'].includes(cp)?0:1,cp)
}
// F pressed again and again, and skips at different moments, end in one state.
const ends=[]
for(const skip of [0,1,22,44,60]){
 const events=[],s=journey(n=>events.push(n),'Lyra')
 s.input('free');assert.equal(s.phase,'play')
 play(s,{stop:s=>near(s)})
 for(let i=0;i<9000&&s.stage!==4;i++){
  s.input('free');s.input('slash')
  if(s.phase==='film'&&s.film>=skip){s.input('skip');break}
  s.tick(dt);assert.equal(s.free,s.action>=1.56);assert.equal(s.pendant,'lyra')
 }
 assert.equal(count(events,'reach'),1);assert.equal(count(events,'together'),1)
 ends.push(JSON.stringify([s.stage,s.phase,s.free,s.wrap,s.pendant,s.weight,s.p.x,s.p.z,s.lyra.x,s.lyra.z,s.film]))
}
assert.equal(new Set(ends).size,1,ends.join('\n'))
// Death in the hall, then a clean retry: the cord is whole again.
const dead=journey(()=>{},'Axe Hall');for(let j=0;j<20000&&dead.p.hp;j++)dead.tick(dt)
assert.equal(dead.result,'Fallen');assert(dead.time>5,'five safe seconds')
const again=journey(()=>{},'Axe Hall');again.tick(dt);assert(!again.weight&&again.boss.hp===again.boss.max&&again.p.hp===250)
// Every strike of the Executioner appears, he never leaves the hall, and the weight never costs health.
{
 const used=new Set(),s=journey((n,o)=>{if(n==='strike')used.add(o.act.id);if(n==='drop')s.mark=s.p.hp},'Axe Hall')
 let t=0
 for(let i=0;i<60000&&used.size<Object.keys(strikes).length;i++){
  const f=s.boss,{p}=s
  if(s.stage!==2)break
  if(f&&i%2400===1200)f.hp=Math.max(300,f.hp-60)
  p.hp=250
  // Step away and come back, so long and short strikes both have their place.
  const far=(i%2400)<1300,t=i*.0011,goal=far?{x:9*Math.sin(t),z:9*Math.cos(t)}:f||{x:0,z:0},gap=distance(p,goal)
  s.steer(bearing(p,goal),gap>(far?.4:2.4),far)
  s.tick(dt)
  if(f){assert(Math.hypot(f.x,f.z)<12.5&&region(f.x,f.z)==='arena','boss in hall');if(!p.stun||!f.hook)assert(clear(p.x,p.z,.3,s),'player '+[p.x,p.z])}
 }
 console.log('strikes',[...used].join(' '));assert.deepEqual([...used].sort(),Object.keys(strikes).sort())
}
// He dies before Lyra can act: the same pull opens the way.
{
 const events=[],s=journey(n=>events.push(n),'Axe Hall');s.tick(dt);s.boss.hp=0
 play(s,{stop:s=>near(s)});assert(near(s)&&s.weight===2&&count(events,'cord')===1)
}
// The opening from the weight is a gift. The fight ends without using it.
{
 const s=journey(()=>{},'Axe Hall');let hold=0
 play(s,{stop(s){if(s.boss?.stun>1){hold++;s.p.attack=null}return s.stage===3}})
 assert.equal(s.stage,3)
}
// The camera ray stays inside stone from every side.
for(const [cp,x,z] of [['',start.x,start.z],['Axe Hall',0,3],['Lyra',0,-13]]){const s=journey(()=>{},cp);Object.assign(s.p,{x,z});assert(open(x,z,.2,s))}
console.log('Routes, checkpoints, release, film ends, death, strikes and early victory passed')
}
