import assert from 'node:assert/strict'
import {battle,radius,distance} from './blade-combat.mjs'
for(const fps of [30,60]){
 let s,p,f,log
 function reset(pack=false){
  log=[]
  s=battle(pack,(type,o,i,id)=>log.push([type,+s.time.toFixed(3),i,id]))
  p=s.p;f=s.foes[0];f.z=1
 }
 function frame(){for(let n=0;n<120/fps;n++)s.tick(1/120)}
 function wait(seconds){for(let i=0;i<Math.round(seconds*fps);i++)frame()}
 function until(condition){
  for(let i=0;i<fps*6;i++){if(condition())return;frame()}
  throw Error('Timeout '+JSON.stringify(log.slice(-8)))
 }
 function tap(){s.input('slash');s.input('up')}
 // Retreat, attack back towards the target, then resume the held run.
 reset();f.cd=12
 s.steer(0,true,true);wait(.15)
 assert.equal(p.run,7);assert.equal(p.yaw,0);assert.equal(p.lock,null)
 tap();wait(.14)
 assert(f.hp<f.max);assert.equal(p.attack.target,f);assert.equal(p.lock,null)
 wait(.22);assert.equal(p.yaw,0);assert.equal(p.run,7)
 s.input('lock');s.steer(Math.PI/2,true,false);frame()
 assert.equal(p.lock,f);assert.equal(p.yaw,Math.PI/2)
 s.steer(0,true,true);frame();assert.equal(p.lock,null)
 s.input('dash');frame();assert.equal(p.yaw,0)
 reset();f.cd=12
 for(let i=0;i<5;i++){
  tap()
  until(()=>p.attack?.i===i)
  until(()=>p.attack.t>=p.attack.length-.082)
 }
 wait(.45)
 const hits=log.filter(a=>a[0]==='hit')
 assert.deepEqual(hits.map(a=>a[2]),[0,1,2,3,4])
 assert.equal(new Set(hits.map(a=>a[3])).size,5)
 assert.equal(p.y,0)
 console.log(fps,'cut / contact',log.filter(a=>['cut','hit'].includes(a[0])).map(a=>a[1]))
 // Shift travels the same distance at both refresh rates. The recovery is vulnerable.
 reset();f.z=-7
 s.input('dash');wait(.2)
 assert.ok(p.evade>0&&p.inv>0&&p.z>2)
 wait(.1);assert.ok(p.evade>0&&!p.inv)
 wait(.1);assert.ok(!p.evade&&Math.abs(p.z-1.25)<1e-6)
 reset();f.z=-7;tap();wait(.18);s.input('dash');assert.ok(p.evade&&!p.attack);assert.equal(f.hp,f.max)
 reset(true);s.input('lock');assert.equal(p.lock.id,0);s.input('lock');assert.equal(p.lock.id,1)
 s.steer(0,true,true);wait(2)
 assert.ok(Math.hypot(p.x,p.z)<=radius-p.r+.0001)
 reset();f.z=-9.7;p.z=-7.4;tap();wait(.3);assert.ok(distance(p,f)>=p.r+f.r-.001)
 reset();until(()=>f.wind>0&&f.wind<.24);s.input('jump');wait(.27)
 assert.ok(log.some(a=>a[0]==='clear')&&p.hp===100)
 s.input('dash');wait(.41);s.input('dash');assert.equal(log.filter(a=>a[0]==='dash').length,1)
 tap();assert.equal(p.attack.i,4);wait(.5);assert.equal(p.y,0)
 for(const key of ['guard','dash']){
  reset();until(()=>f.wind>0&&f.wind<.09);s.input(key);wait(.11)
  assert.ok(p.counter&&p.hp===100);tap();until(()=>p.attack?.i===5)
 }
 reset();s.input('slash');wait(.52);s.input('up');assert.equal(p.attack.i,6);assert.equal(p.energy,70)
 s.input('bind');s.input('bind');assert.equal(p.energy,48);assert.ok(p.bind>0)
 p.meter=100;s.input('power');assert.equal(p.meter,0);wait(5.3);assert.ok(!p.power&&!p.bind)
 reset(true);wait(2);assert.ok(s.foes.filter(g=>g.wind||g.swing).length<=1)
 // A mixed opening must be affordable with normal regeneration.
 reset();f.cd=12
 for(const action of ['tap','tap','tap','tap','tap','hold','bind','tap','hold']){
  if(action==='tap'){tap();until(()=>!p.attack)}
  if(action==='hold'){s.input('slash');wait(.56);s.input('up');until(()=>!p.attack)}
  if(action==='bind')s.input('bind')
 }
 console.log('mixed opener',s.hits,s.spells,Math.round(p.energy))
 assert.equal(s.hits,8);assert.equal(s.spells,3)
 assert.ok(s.hits/(s.hits+s.spells)<.75)
 for(const pack of [false,true]){
  reset(pack);f.z=-2
  for(let j=0;j<fps*50&&!s.result;j++){
   if(pack){
    // Close the distance to a retreating marksman instead of swinging in place.
    const target=s.foes.find(g=>g.hp)
    if(target){
     const d=distance(p,target)
     s.steer(Math.atan2(target.x-p.x,target.z-p.z),d>1.9,true)
     if(d>3.1){frame();continue}
    }
   }
   if(s.foes.some(g=>g.hp&&g.wind>0&&g.wind<.102))s.input('guard')
   if(!p.attack||p.attack.length-p.attack.t<.08)tap()
   frame()
  }
  assert.equal(s.result,'Victory');assert.ok(log.some(a=>a[0]==='break'))
  console.log(pack?'pack':'duel',s.result,p.hp,s.time.toFixed(2))
 }
}
