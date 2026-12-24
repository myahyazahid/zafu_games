// Scripted players for play-campaign.cjs. Injected into the instrumented page only.
window.bots=(()=>{
 const turn=(p,g)=>qa.face(Math.atan2(g.x-p.x,p.z-g.z))
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const only=(...k)=>{qa.keys.clear();for(const c of k)qa.keys.add(c)}
 const slash=s=>{s.input('slash');s.input('up')}
 const free=p=>!p.attack||p.attack.length-p.attack.t<.07
 const legs={
  'Bell Gate':[[0,44],[0,32],[0,21],[0,12.5],[20,12.5],[20,-12.5],[0,-12.5],[0,-37]],
  'Bakery Yard':[[0,44],[-2.9,39],[-7,36],[-7,21],[0,21],[0,12.5],[20,12.5],[20,-12.5],[0,-12.5],[0,-37]]
 }
 function melee(s,g,d,i){
  const p=s.p
  if(!p.wolfCD&&!p.attack&&d<8){s.input('bind');s.input('wolf')}
  if(p.meter>=100)s.input('power')
  if(s.echo?.wind&&s.echo.wind<.13)s.input('dash')
  else if(s.echo?.wind&&s.echo.wind<.49){}
  else if(g.wind&&g.wind<.12||g.swing&&g.speed&&d<4)s.input('guard')
  else if(d<3.36&&free(p))slash(s)
 }
 const drive=[
  (s,i,route,m)=>{
   if(qa.film)return // the opening plays before control
   const p=s.p,path=legs[route]
   m.leg??=0
   while(m.leg<path.length-1&&Math.hypot(path[m.leg][0]-p.x,path[m.leg][1]-p.z)<.2)m.leg++
   const [x,z]=path[m.leg],f=s.foes.find(o=>!o.hidden&&!o.entering&&o.hp&&gap(o,p)<3.65)
   if(f&&m.fight){only();turn(p,f);if(f.wind>.04&&f.wind<.11)s.input('guard');else if(i%21===0)slash(s)}
   else{turn(p,{x,z});only('KeyW','KeyC')}
  },
  (s,i)=>{
   if(i%2||s.freeze)return
   const p=s.p,g=qa.aim(s),f=g.hp&&s.phase!=='recognition'&&s.foes.includes(g),d=gap(p,g)
   turn(p,f||s.phase==='recognition'?g:{x:qa.center(p.z-2.5),z:p.z-2.5})
   if(f?d>2.08:s.phase!=='recognition')only('KeyW','KeyC');else only()
   if(f)melee(s,g,d,i)
  },
  (s,i)=>{
   if(i%2||s.freeze)return
   const p=s.p,g=qa.aim(s),d=gap(p,g);turn(p,g)
   if(!g.hp||d>1.97)only('KeyW','KeyC');else only()
   if(s.stage===2&&p.z<3)s.input('wolf')
   if(g.hp)melee(s,g,d,i)
  },
  (s,i)=>{
   if(i%2||s.freeze)return
   const p=s.p,g=qa.aim(s),d=gap(p,g);turn(p,g)
   if(!g.hp||d>1.97)only('KeyW','KeyC');else only()
   if(qa.near(s))s.input('free')
   if(g.hp)melee(s,g,d,i)
  },
  (s,i)=>drive[2](s,i),
  (s,i)=>{
   if(i%2)return
   const p=s.p,f=s.boss,g=qa.aim(s),d=gap(p,g);turn(p,g);only()
   if(s.phase==='enter')turn(p,{x:0,z:0})
   if(s.phase==='enter'||s.phase==='escape'||s.phase==='play'&&d>2.35)only('KeyW','KeyC')
   if(s.phase==='play'&&!s.freeze){if(f.wind&&f.wind<.115)s.input('guard');else if(d<3.24&&free(p))slash(s)}
   if(s.phase==='opening'&&s.clock>.46)s.input('slash')
  },
  s=>{
   const p=s.p,g=qa.aim(s),holes=[398,218,62];only()
   if(s.phase==='play'||s.phase==='slip'&&!qa.near(s)){turn(p,g);only('KeyW','KeyC')}
   if(s.phase==='play'){
    if(holes.some(z=>p.z-z>1.48&&p.z-z<2.54)&&!p.y)s.input('jump')
    if(!p.attack&&!p.y&&s.foes.some(f=>f.hp&&!f.entering&&gap(f,p)<3.34)&&!holes.some(z=>Math.abs(z-p.z)<10))slash(s)
   }
   if(qa.near(s)||s.phase==='pull')s.input('pull')
  }
 ]
 // Advance until the chapter hands over, a condition holds, or time runs out.
 return async function play({index,route='Bell Gate',fight=true,until='',limit=60000}){
  const memo={fight},done=until?Function('s','return '+until):()=>false
  const s=qa.state;let low=s.p.hp
  for(let i=0;i<limit;i++){
   if(campaign.busy||campaign.index!==index||!qa.playing||done(s))break
   drive[index](s,i,route,memo)
   qa.tick(1/120);low=Math.min(low,s.p.hp)
   if(i%240===0)qa.draw(1/60)
   if(i%960===0)await new Promise(r=>setTimeout(r))
  }
  return {time:+s.time.toFixed(1),hp:s.p.hp,max:s.p.maxHp,low,z:+s.p.z.toFixed(1),phase:s.phase,result:s.result,playing:qa.playing}
 }
})()
