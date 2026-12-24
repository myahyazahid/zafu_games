import assert from 'node:assert/strict'
import fs from 'node:fs'
import {journey,aim,clear,open,floor,region,checkpoints,spoken,spots,start,door} from './dusk-route.mjs'
import {passed} from './threshold-route.mjs'
import {bearing,distance} from './blade-combat.mjs'
const dt=1/120
// A plain player: follows the marker, fights what stands in the way, parries late.
export function play(s,{route='well',fight=true,stop=()=>false,limit=36000}={}){
 const {p}=s
 let stuck=0,ox=0,oz=0
 for(let i=0;i<limit&&p.hp;i++){
  if(stop(s)||passed(0,p))return i
  // The bakery way starts where the player leaves the marker and turns left.
  const g=route==='yard'&&!s.route&&p.z<91&&p.z>60&&p.x>-16.5?{x:p.x>-12?-13:-18,z:77}:aim(s)
  const f=fight&&[...s.foes,...s.locals].filter(f=>f.hp>0&&!f.kneel&&!f.post&&!f.entering&&!f.arrive&&!f.hidden&&distance(f,p)<4.5).sort((a,b)=>distance(p,a)-distance(p,b))[0]
  const d=f?distance(p,f):9
  s.steer(bearing(p,f||g),d>2,!fight)
  if(f){if(f.wind&&f.wind<.11)s.input('guard');else if(i%30===0){s.input('slash');s.input('up')}}
  s.tick(dt)
  assert(s.foes.filter(f=>f.hp>0&&!f.post&&!f.resting&&!f.hidden).length<=2,'more than two in the fight')
  assert(Number.isFinite(p.x+p.z+p.hp),'number')
  assert(clear(p.x,p.z,.05,s)||p.z<21,'outside '+[p.x,p.z])
  stuck=Math.hypot(p.x-ox,p.z-oz)>.02||f?0:stuck+1;ox=p.x;oz=p.z;assert(stuck<600,'stuck at '+[p.x,p.z,s.region])
 }
 return limit
}
if(process.argv[1].endsWith('test-dusk-route.mjs')){
const count=(list,e)=>list.filter(n=>n===e).length
// The ground has no steps, and everybody stands on it.
for(let x=-28;x<17;x+=.4)for(let z=21;z<206;z+=.4)if(open(x,z,.05)&&open(x,z+.1,.05))assert(Math.abs(floor(x,z)-floor(x,z+.1))<.06,'step '+[x,z])
for(const k of ['kneel','folder','troll','orc','woodcutter'])assert(clear(spots[k].x,spots[k].z,.2),'inside something: '+k)
// Both ways, fighting and walking past. The soldier of the other way never appears.
for(const route of ['well','yard'])for(const fight of [true,false]){
 const events=[],lines=[],s=journey((n,o)=>{events.push(n);if(n==='say')lines.push(o.id)});let marks={}
 play(s,{route,fight,stop(s){marks[s.stage]??=s.time;if(!fight)s.p.inv=1;return false}})
 console.log(route,fight?'fight':'walk past',s.time.toFixed(1)+'s hp',s.p.hp,'stages',Object.values(marks).map(v=>v.toFixed(0)).join('/'),lines.length,'lines')
 assert(s.p.hp>0&&passed(0,s.p)&&s.stage===3,'finish');assert.equal(s.route,route)
 for(const e of ['axe','bell','tiles','shutter','told','passed'])assert(count(events,e)>=1,e)
 assert.equal(count(events,'checkpoint'),3);assert.equal(count(events,'shadow'),route==='well'?1:0);assert.equal(count(events,'door'),route==='yard'?1:0)
 assert(!events.includes('whistle'));assert(!s.foes.some(f=>f.hp>0),'nobody follows into the pass')
 assert.equal(new Set(lines).size,lines.length,'a line twice')
 for(const id of ['V09-P10-1','V09-P15-2','V09-P15-5','V09-P16-1'])assert(lines.includes(id),id)
}
// Every checkpoint leads to the gate.
for(const stop of checkpoints)for(const route of ['well','yard']){const s=journey(()=>{},stop);assert.equal(s.stage,checkpoints.indexOf(stop));play(s,{route});assert(s.p.hp>0&&passed(0,s.p),stop)}
// The cursed villager loses the curse and stays alive.
{
 const events=[],s=journey(n=>events.push(n),'South Barn');play(s,{stop:s=>s.stage>1})
 if(s.locals[0].freed)assert.equal(count(events,'freed'),1)
 const t=journey(()=>{},'South Barn');Object.assign(t.p,{x:3,z:116});let i=0
 for(;i<4000&&!t.locals[0].freed;i++){const f=t.locals[0];t.p.hp=250;t.steer(bearing(t.p,f),distance(t.p,f)>1.7);if(i%30===0){t.input('slash');t.input('up')}t.tick(dt)}
 assert(t.locals[0].freed&&!t.locals[0].hidden,'curse lifted')
}
// The troll sleeps on when nobody comes close.
{const s=journey(()=>{},'Market Square');play(s,{route:'yard',fight:false,stop(s){s.p.inv=1;return s.region==='bakery'}});assert(!s.foes.some(f=>f.breed==='troll'&&!f.resting),'troll woke')}
// Death, then a clean retry.
const dead=journey(()=>{},'North Gate');Object.assign(dead.p,{x:0,z:33});for(let i=0;i<30000&&dead.p.hp;i++)dead.tick(dt)
assert.equal(dead.result,'Fallen');const again=journey(()=>{},'North Gate');again.tick(dt);assert.equal(again.p.hp,250)
// Every recording fits before the next line.
const lines=JSON.parse(fs.readFileSync(new URL('./film-lines.json',import.meta.url),'utf8')),all=o=>Object.entries(o).flatMap(([k,v])=>v?.seconds?[[k,v]]:v&&typeof v==='object'?all(v):[]),known=Object.fromEntries(all(lines))
for(const id in spoken){assert(known[id],'no recording '+id);assert(spoken[id]+.25>=known[id].seconds,id+' '+known[id].seconds)}
assert(open(start.x,start.z,.4)&&open(door.x,door.z,.1));assert.equal(region(0,33),'gate')
console.log('Ways, checkpoints, curse, troll, death and spoken lines passed')
}
