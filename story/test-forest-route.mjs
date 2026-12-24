// Chapter 2 without a picture: every way through, the rules of the duel, the farewell and Spectral Fang.
import assert from 'node:assert/strict'
import {journey,aim,clear,sees,region,trails,margin,blocks,checkpoints,basin,places} from './forest-route.mjs'
import {distance,bearing} from './blade-combat.mjs'
import {living,cap} from './foes.mjs'
const step=1/120
function play({route='root',from='',hp,sprint=true,fight=true,ghost=false,until=s=>s.p.z<-91,each,limit=420}={}){
 const count={},order=[],s=journey((n,o,k)=>{count[n]=(count[n]||0)+1;if(n==='save')order.push(k);if(n==='goal')order.push('goal '+k)},from,hp),{p}=s
 const breeds=new Set();let low=p.hp
 for(let i=0;i<120*limit;i++){
  if(s.result||until(s))break
  if(ghost)p.hp=250
  if(i%2===0&&!s.freeze){
   if(s.stage<2&&s.on==='pass')s.route=route
   const near=fight&&s.foes.filter(f=>f.hp>0&&!f.hidden&&!f.far&&!f.entering&&!f.arrive&&f.awake!==false&&distance(p,f)<9&&sees(s,p,f)).sort((a,b)=>distance(p,a)-distance(p,b))[0]
   const g=near||aim(s),d=distance(p,g)
   s.steer(bearing(p,g),near?d>near.r+1.25:s.phase==='contact'?d>2.2:d>.4,sprint)
   if(near){
    if(s.bond&&!p.wolfCD&&!p.attack&&d<8)s.input('wolf')
    if(p.meter===100)s.input('power')
    if(near.wind&&near.wind<.12||near.speed&&near.swing&&d<4)s.input('guard')
    else if(d<near.r+2.4&&(!p.attack||p.attack.length-p.attack.t<.07)){s.input('slash');s.input('up')}
   }
  }
  s.tick(step);each?.(s,i)
  for(const f of s.foes)if(f.hp>0&&!f.far)breeds.add(f.breed||f.role)
  assert(living(s)<=cap,'too many alive');low=Math.min(low,p.hp)
  assert(Number.isFinite(p.x+p.z+p.yaw)&&clear(p.x,p.z,.2,s),`Zafu left the ground at ${p.x.toFixed(1)},${p.z.toFixed(1)}`)
 }
 return {s,p,count,order,breeds,low}
}
// Walk to the middle of the basin until the duel starts.
const enter=s=>{for(let i=0;i<900&&s.phase!=='duel';i++){s.p.hp=250;s.steer(bearing(s.p,basin),true,true);s.tick(step)}assert.equal(s.phase,'duel')}
const done=(r,name)=>{assert(r.p.z<-90&&r.p.hp>0,name+' stopped at '+r.p.x.toFixed(1)+','+r.p.z.toFixed(1)+' '+r.s.phase+' '+r.s.on);console.log(name.padEnd(28),r.s.time.toFixed(0)+' s','hp '+r.p.hp,'lowest '+r.low)}
// ---- Both trails to the end
for(const route of ['root','high'])for(const sprint of [true,false]){
 const r=play({route,sprint});done(r,route+(sprint?' sprint':' walk'))
 for(const k of ['claws','glimpse','camp','medicine','shade','archer','sight','intercept','landed','saved','curse','freed','known','unlock','asked'])assert.equal(r.count[k],1,k+' '+r.count[k])
 assert.deepEqual(r.order.filter(x=>x!=='goal trail'),['Split Cedar','goal river','goal curse','Moon Basin','Shrine Echo','goal canyon'])
 assert.equal(r.count.stance,2)
 for(const b of ['stalker','raider','archer','wolf'])assert(r.breeds.has(b),b)
 assert(!r.s.wolf&&!r.s.foes.some(f=>f.role==='wolf'),'the wolf does not stay')
}
// ---- Running past everyone still reaches the basin. The duel itself has to be fought.
for(const route of ['root','high']){
 const r=play({route,fight:false,ghost:true,until:s=>s.phase==='duel'});assert.equal(r.s.phase,'duel',route+' '+r.p.x+' '+r.p.z);assert.equal(r.count.saved,1)
 const lost=play({route,fight:false});assert.equal(lost.s.result,'Fallen')
}
// ---- Every stop can be loaded
for(const from of checkpoints.slice(1)){const r=play({from});done(r,'from '+from);assert.equal(r.count.unlock||0,from==='Shrine Echo'?0:1)}
assert.equal(journey(()=>{},'',120).p.hp,120);assert.equal(journey(()=>{},'Moon Basin',120).p.hp,250)
// ---- One enormous blow frees him just once and never kills him
{
 const r=play({from:'Moon Basin',until:s=>s.phase==='play'&&s.stage===3,each:s=>{const w=s.foes.find(f=>f.role==='wolf');if(w&&s.phase==='duel'&&s.time>2&&!s.hit){s.hit=1;w.hp=2}}})
 assert.equal(r.count.freed,1);assert.equal(r.count.unlock,1);assert.equal(r.p.hp>0,true)
}
// ---- Walking away from him, or striking at him, ends the same way. Control is never taken.
for(const mode of ['away','strike']){
 const events=[],s=journey(n=>events.push(n),'Moon Basin'),{p}=s
 enter(s)
 const w=s.foes.find(f=>f.role==='wolf');assert(w)
 for(let i=0;i<3000&&s.phase==='duel';i++){p.hp=250;w.hp=Math.min(w.hp,3);const d=distance(p,w);s.steer(bearing(p,w),d>2,true);if(d<3.2&&i%30===0){s.input('slash');s.input('up')};s.tick(step)}
 assert.equal(s.phase,'contact',mode);let moved=0
 for(let i=0;i<120*14&&s.phase==='contact';i++){
  const x=p.x,z=p.z;if(mode==='away')s.steer(bearing(p,{x:-3,z:-20}),distance(p,{x:-3,z:-20})>.5,true);else if(i%40===0){s.input('slash');s.input('up')}
  s.tick(step);moved+=Math.hypot(p.x-x,p.z-z)
 }
 assert.equal(s.phase,'play',mode);assert.equal(events.filter(e=>e==='unlock').length,1);assert(s.bond);if(mode==='away')assert(moved>5)
}
// ---- Black smoke closes the basin only while he fights
{
 const s=journey(()=>{},'Moon Basin'),{p}=s;enter(s);assert(s.sealed)
 for(const to of [{x:-3,z:-10},{x:9,z:-42}])for(let i=0;i<700;i++){p.hp=250;p.inv=1;s.steer(bearing(p,to),true,true);s.tick(step);assert(Math.hypot(p.x-basin.x,p.z-basin.z)<basin.r)}
}
// ---- Spectral Fang: silent before the farewell, safe without a target, at a wall and when hammered
{
 const s=journey(()=>{},''),{p}=s;s.input('wolf');s.tick(step);assert(!s.fang&&!p.wolfCD)
 const events=[],q=journey(n=>events.push(n),'Shrine Echo')
 for(let i=0;i<30;i++){q.input('wolf');q.tick(step)}
 assert(events.includes('nofang')&&!events.includes('rush'));assert.equal(q.p.wolfCD,0)
 let rushes=0;const r=play({from:'Shrine Echo',each:s=>s.input('wolf')});done(r,'E hammered');rushes=r.count.rush;assert(rushes>=1&&rushes<=r.s.time/2.6+1)
 // From the foot of the cliff he may only slide along it.
 const e=[],w=journey(n=>e.push(n),'Shrine Echo');Object.assign(w.p,{x:12,z:-51});for(let i=0;i<5;i++)w.tick(step)
 for(const f of w.foes)Object.assign(f,{awake:true});for(let i=0;i<240;i++){w.p.hp=250;w.input('wolf');w.tick(step);assert(clear(w.p.x,w.p.z,.2,w))}
}
// ---- Back to the village side and forward again
{
 const s=journey(()=>{},'Split Cedar'),{p}=s
 const go=(list)=>{for(const q of list)for(let i=0;i<1500&&distance(p,q)>1;i++){p.hp=250;s.steer(bearing(p,q),true,true);s.tick(step)}}
 const way=[...trails.high].filter((_,i)=>i%6===0);go([{x:0,z:83},...way,{x:-4,z:47}]);assert.equal(s.on,'camp')
 go([...way].reverse());go([{x:0,z:84},{x:-7.4,z:98}]);assert.equal(s.on,'pass')
}
// ---- Nothing stands in the middle of a trail
for(const [id,list] of Object.entries(trails))for(const q of list)if(q.z<119&&q.z>-90)assert(clear(q.x,q.z,.36)||[-1,1].some(k=>clear(q.x+k*1.2,q.z,.36)),id+' is blocked at '+q.x.toFixed(1)+','+q.z.toFixed(1))
assert.equal(region(...places.altar.slice(0,2)),'shrine');assert(margin(0,19)<0&&blocks.length>10)
console.log('Whispering Forest passed')
