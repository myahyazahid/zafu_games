// Scripted players for play-campaign.cjs. Injected into the instrumented page only.
window.bots=(()=>{
 const turn=(p,g)=>qa.face(Math.atan2(g.x-p.x,p.z-g.z))
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const only=(...k)=>{qa.keys.clear();for(const c of k)qa.keys.add(c)}
 const slash=s=>{s.input('slash');s.input('up')}
 const free=p=>!p.attack||p.attack.length-p.attack.t<.07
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
   const p=s.p,g=qa.aim(s)
   // The old route names pick a way across the market.
   const to=route==='Bakery Yard'&&!s.route&&p.z<91&&p.z>60&&p.x>-16.5?{x:p.x>-12?-13:-18,z:77}:g
   const f=m.fight&&[...s.foes,...s.locals].find(f=>f.hp>0&&!f.kneel&&!f.post&&!f.entering&&!f.arrive&&gap(f,p)<4.5)
   turn(p,f||to)
   if(!f||gap(f,p)>2)only('KeyW',...m.fight?[]:['KeyC']);else only()
   if(f){if(f.wind&&f.wind<.11)s.input('guard');else if(i%30===0)slash(s)}
  },
  (s,i,route)=>{
   if(i%2||s.freeze)return
   // The route names of chapter 1 pick a trail around the Split Cedar.
   if(s.stage<2&&s.on==='pass')s.route=route==='Bakery Yard'?'high':'root'
   const p=s.p,f=s.foes.filter(f=>f.hp>0&&!f.hidden&&!f.far&&!f.entering&&!f.arrive&&f.awake!==false&&gap(p,f)<9&&qa.sees(s,p,f)).sort((a,b)=>gap(p,a)-gap(p,b))[0]
   const g=f||qa.aim(s),d=gap(p,g);turn(p,g)
   if(f?d>f.r+1.25:s.phase==='contact'?d>2.2:d>.4)only('KeyW','KeyC');else only()
   if(!f)return
   if(s.bond&&!p.wolfCD&&!p.attack&&d<8)s.input('wolf')
   if(p.meter===100)s.input('power')
   if(f.wind&&f.wind<.12||f.speed&&f.swing&&d<4)s.input('guard')
   else if(d<f.r+2.4&&free(p))slash(s)
  },
  (s,i)=>{
   if(i%2||s.freeze)return
   const p=s.p,g=qa.aim(s),d=gap(p,g);turn(p,g)
   if(!g.hp||d>1.97)only('KeyW','KeyC');else only()
   if(s.stage===2&&p.z<3)s.input('wolf')
   if(g.hp)melee(s,g,d,i)
  },
  (s,i,route)=>{
   if(i%2||s.freeze)return
   // The old route names pick a way down here as well.
   if(!s.stage&&s.on==='gallery')s.route=route==='Bakery Yard'?'balcony':'quarters'
   const p=s.p,f=s.foes.filter(f=>f.hp>0&&!f.hidden&&(f.awake||f.breed)&&gap(p,f)<9&&(!f.boss||f.intro>=5)&&Math.abs((f.floor||0)-(p.floor||0))<2).sort((a,b)=>gap(p,a)-gap(p,b))[0]
   const g=f||qa.aim(s),d=gap(p,g);turn(p,g)
   if(f?d>f.r+1.3:d>.4)only('KeyW','KeyC');else only()
   if(qa.near(s))s.input('free')
   if(!f)return
   if(!p.wolfCD&&!p.attack&&d<8)s.input('wolf')
   if(p.meter===100)s.input('power')
   if(f.hook&&!f.hook.back&&gap(f.hook,p)<3.5||f.act?.id==='charge'&&f.act.phase==='swing'&&d<3.4)s.input('dash')
   else if(f.wind&&f.wind<.12)s.input('guard')
   else if(d<f.r+2.4&&free(p))slash(s)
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
   if(i%240===239)qa.draw(1/60)
   if(i%960===0)await new Promise(r=>setTimeout(r))
  }
  return {time:+s.time.toFixed(1),hp:s.p.hp,max:s.p.maxHp,low,z:+s.p.z.toFixed(1),phase:s.phase,result:s.result,playing:qa.playing}
 }
})()
