import assert from 'node:assert/strict'
import {battle,distance,bearing} from './blade-combat.mjs'
const step=1/120
function trial(){
 const events=[]
 const s=battle('hunt',(name,f)=>events.push(name==='tell'?f.action:name))
 assert.equal(s.p.lock,null)
 const advance=n=>{for(let i=0;i<n;i++)s.tick(step)}
 function duel(){
  for(const f of s.foes)f.hp=0
  advance(87)
  assert.equal(s.phase,'duel');assert.equal(s.p.lock,null)
  return s.foes[0]
 }
 function tap(){s.input('slash');s.input('up')}
 return {s,events,advance,duel,tap}
}
{
 const {s,events,advance}=trial()
 s.input('wolf');assert.equal(s.p.wolfCD,0)
 advance(120*40)
 assert.equal(s.result,'Fallen')
 assert(events.includes('bolt')&&events.includes('sweep'))
}
{
 const {s,events,duel,advance}=trial()
 duel();advance(120*40)
 assert.equal(s.result,'Fallen')
 for(const m of ['pounce','charge','rake','return'])assert(events.includes(m),m)
}
{
 const {s,duel,advance}=trial()
 const w=duel()
 advance(64);assert.equal(w.action,'pounce')
 s.steer(Math.PI/2,true,true);for(let i=0;i<150&&!w.recover;i++)advance(1)
 assert(w.recover>.5);assert.equal(s.p.hp,100)
}
{
 const {s,events,duel,tap,advance}=trial()
 const f=duel()
 f.hp=s.p.hp=1;f.z=s.p.z-2;f.action='rake';f.kind=1;f.wind=f.duration=13*step;f.reach=2.65
 s.p.inv=0;tap();advance(13)
 assert.equal(s.phase,'recognition');assert.equal(f.hp,1);assert.equal(s.p.hp,1)
 for(let i=0;i<300;i++){tap();s.input('wolf');advance(1)}
 assert.equal(s.pendant,'zafu');assert.equal(s.bond,true)
 assert.equal(s.foes.length,1);assert.equal(s.wolf,f)
 for(const event of ['recognition','pendant','unlock'])assert.equal(events.filter(x=>x===event).length,1)
 const target=s.foes[0]
 Object.assign(s.p,{x:0,z:2,attack:null,evade:0,wolfCD:0,buffer:0})
 Object.assign(target,{x:0,z:-2,stun:1.55,hp:10})
 Object.assign(f,{x:0,z:5,cd:2})
 s.input('wolf');advance(45)
 assert(events.includes('sync'));assert.equal(target.hp,1)
 assert(s.p.wolfCD>2)
 Object.assign(f,{z:4,x:0,cd:2})
 s.blocked=({z},r)=>Math.abs(z-2)<r
 advance(55)
 assert(f.z<2&&distance(f,s.p)<4)
 tap();advance(60);assert.equal(s.result,'Victory')
}
export function play(s){
 const {p,foes,input}=s
 const f=foes.find(g=>g.hp)
 if(!f||s.phase==='recognition')return
 const d=distance(p,f)
 s.steer(bearing(p,f),d>2.12,true)
 if(s.bond&&!p.wolfCD&&!p.attack){input('bind');input('wolf')}
 if(p.meter>=100)input('power')
 if(f.wind&&f.action!=='bolt'&&f.wind<.25){
  if(f.wind<.11)input('guard')
  return
 }
 if(f.swing&&f.speed&&d<4){input('guard');return}
 if(d<3.3&&(!p.attack||p.attack.length-p.attack.t<.068)){input('slash');input('up')}
}
// A clean hit must stop at the player instead of carrying them to the rim.
for(const [pattern,action,damage] of [[0,'pounce',15],[2,'charge',23]]){
 const {s,duel,advance}=trial()
 const w=duel(),start={x:s.p.x,z:s.p.z}
 w.pattern=pattern
 for(let i=0;i<240&&!w.recover;i++)advance(1)
 assert.equal(w.action,action)
 assert(w.recover>0)
 assert.equal(s.p.hp,100-damage)
 assert(distance(s.p,start)<.01)
 assert(distance(w,s.p)>=1.45)
}
// A late sidestep must escape the committed line.
{
 const {s,duel,advance}=trial()
 const w=duel()
 w.pattern=2
 for(let i=0;i<150&&(!w.wind||w.wind>.22);i++)advance(1)
 assert(w.wind>0)
 const facing=w.yaw
 s.steer(Math.PI/2,true,true)
 for(let i=0;i<180&&!w.recover;i++)advance(1)
 assert(w.recover>.5)
 assert.equal(w.yaw,facing)
 assert.equal(s.p.hp,100)
}
for(const fps of [30,60]){
 const {s,events,advance,tap}=trial()
 for(let i=0;i<fps*65&&!s.result;i++){
  play(s)
  advance(120/fps)
 }
 for(const name of ['pounce','rake','charge'])assert(events.includes(name),name)
 console.log(fps,s.result,s.time.toFixed(2),s.p.hp,s.phase,s.foes[0].hp,events.filter(e=>['bolt','rake','charge','pounce','sync','unlock'].includes(e)))
 assert.equal(s.result,'Victory')
}
