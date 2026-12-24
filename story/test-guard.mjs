import assert from 'node:assert/strict'
import {battle,distance} from './blade-combat.mjs'
for(const fps of [30,60]){
 const tells=[]
 const s=battle(true,(type,f)=>{if(type==='tell')tells.push(f.action)})
 const tick=()=>{for(let i=0;i<120/fps;i++)s.tick(1/120)}
 const [sword,axe,bow]=s.foes
 let fire=false,reloaded=false
 for(let i=0;i<fps*24;i++){
  s.p.hp=100;tick()
  assert(s.foes.filter(f=>f.wind||f.swing).length<=1)
  if(s.shot)fire=true
  if(fire&&bow.reload)reloaded=true
 }
 console.log(fps,tells.join(' '))
 for(const name of ['sweep','bash','cleave','chop','crush','bolt'])assert(tells.includes(name),name)
 assert(reloaded)
 const t=battle(true),victim=t.foes[0]
 victim.x=0;victim.z=2.3;victim.cd=1
 const before=distance(t.p,victim)
 t.input('slash');t.input('up')
 for(let i=0;i<37;i++)t.tick(1/120)
 assert(victim.hp<victim.max&&distance(t.p,victim)>before)
}
