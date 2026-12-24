// Guest enemies: who they are, how they fight and how each one enters. No DOM or renderer.
// A chapter calls company() once, then act() from its entrance hook and tick() from advance.
import {bearing,delta,distance,enemy,move} from './blade-combat.mjs'
const {min,max,sin,cos,hypot,PI}=Math
const down=(v,dt)=>max(0,v-dt)
const ease=t=>t*t*(3-2*t)

// Never more than two living enemies, whatever the list holds. The rest wait their turn.
export const cap=2
export const living=s=>s.foes.filter(f=>f.hp>0).length+(s.locals||[]).filter(f=>f.hp>0&&!f.hidden&&distance(f,s.p)<14).length
// A strike marks who it has hit in one 32-bit mask, so ids stay small and unique.
function freeId(s){
 let id=0;while(s.foes.some(f=>f.id===id))id++
 return id
}
export function turns(list,gap=1.1){
 let next=0,wait=0
 return {
  get left(){return list.length-next},
  get done(){return next>=list.length},
  // `add` puts one entry in the arena and returns it, or returns nothing to try again later.
  tick(dt,s,add){
   wait=down(wait,dt)
   const e=list[next]
   if(!e||wait||living(s)>=cap||s.p.z>(e.at??Infinity))return null
   const f=add(e)
   if(!f)return null
   next++;wait=e.gap??gap
   return f
  }
 }
}

// kind 0 sweeps wide and can be jumped. kind 1 is narrow and must be dodged or parried.
// take is the body motion, action picks the existing swing and hit sounds.
const strikes={
 hew:{take:'slash',action:'chop',wind:.62,reach:3.05,kind:1,lunge:2.1,recover:.5,range:3.4},
 reap:{take:'combo',action:'cleave',wind:.5,reach:2.9,kind:0,lunge:1.1,recover:.4,range:2.9,then:'cross'},
 cross:{take:'cross',action:'sweep',wind:.34,reach:2.9,kind:0,lunge:.9,recover:.55,range:9},
 leap:{take:'leap',action:'crush',wind:.74,reach:2.75,kind:1,lunge:4.6,hop:1.25,recover:.7,range:6.4,near:3.2,slam:true},
 swat:{take:'claw',action:'scratch',wind:.58,reach:2.9,kind:0,lunge:.9,recover:.5,range:2.9},
 pound:{take:'leap',action:'crush',wind:.82,reach:3.2,kind:0,lunge:.7,recover:.85,range:3.1,slam:true},
 root:{take:'leap',action:'crush',wind:.92,reach:2.2,kind:0,lunge:0,recover:.8,range:11,near:3.6,slam:true,shot:'wave'},
 bolt:{take:'aim',action:'bash',wind:.7,reach:0,kind:1,lunge:0,recover:.34,range:15,near:0,shot:'bolt'},
 volley:{take:'aim',action:'bash',wind:.9,reach:0,kind:1,lunge:0,recover:.8,range:13,near:4,shot:'fan'},
 pierce:{take:'thrust',action:'bash',wind:.52,reach:3.85,kind:1,lunge:1.7,recover:.6,range:4.6},
 mow:{take:'slash',action:'cleave',wind:.72,reach:3.45,kind:0,lunge:.8,recover:.6,range:3.4},
 flurry:{take:'combo',action:'sweep',wind:.36,reach:2.45,kind:0,lunge:1.3,recover:.2,range:3.1,then:'flurry2'},
 flurry2:{take:'cross',action:'cleave',wind:.24,reach:2.45,kind:0,lunge:.9,recover:.2,range:9,then:'flurry3'},
 flurry3:{take:'leap',action:'chop',wind:.42,reach:2.7,kind:1,lunge:1.8,recover:.72,range:9},
 guardbreak:{take:'thrust',action:'bash',wind:.46,reach:2.5,kind:1,lunge:2.6,recover:.42,range:4.4,then:'cross'},
 heavy:{take:'heavy',action:'crush',wind:.7,reach:2.85,kind:1,lunge:1.2,recover:.62,range:3},
 gore:{take:'rush',action:'crush',wind:.78,reach:2.1,kind:1,dash:9.5,recover:.95,range:10.5,near:4.2},
 hook:{take:'punch',action:'punch',wind:.42,reach:2.45,kind:1,lunge:1.2,recover:.24,range:2.7,then:'pound'},
 feint:{take:'slash',action:'chop',wind:.86,reach:2.95,kind:1,lunge:2.2,recover:.48,range:3.6},
 scythe:{take:'slash',action:'cleave',wind:.6,reach:3.7,kind:0,lunge:1.6,recover:.5,range:4},
 rend:{take:'combo',action:'sweep',wind:.44,reach:3.5,kind:0,lunge:1.2,recover:.3,range:3.8,then:'scythe'},
 vanish:{take:'claw',action:'cleave',wind:.62,reach:3.3,kind:0,lunge:0,recover:.6,range:9,near:3.4,blink:true}
}
export const breeds={
 orc:{name:'ORC BERSERKER',role:'raider',hp:205,r:.66,speed:5.4,power:16,moves:['reap','hew','leap']},
 troll:{name:'HOLLOW TROLL',role:'raider',hp:260,r:.86,speed:3.9,power:18,sturdy:.55,moves:['swat','pound','pound']},
 archer:{name:'CROSSBOW HUNTRESS',role:'archer',voice:'witch',hp:125,r:.5,speed:4.6,power:12,moves:['bolt','bolt','volley'],keep:[6.2,10.5]},
 golem:{name:'ROOTBOUND GOLEM',role:'raider',hp:300,r:1,speed:3.3,power:19,sturdy:.45,moves:['swat','root','pound']},
 stelae:{name:'STELAE KNIGHT',role:'raider',hp:230,r:.6,speed:4.7,power:17,moves:['pierce','mow','hew']},
 dragonkin:{name:'DRAGONKIN DUELIST',role:'raider',hp:220,r:.66,speed:6.5,power:12,circle:1,moves:['flurry','leap','flurry']},
 sentinel:{name:'CRIMSON SENTINEL',role:'raider',hp:250,r:.74,speed:4.2,power:17,sturdy:.55,moves:['guardbreak','heavy','reap']},
 minotaur:{name:'MINOTAUR',role:'raider',hp:290,r:.82,speed:4.9,power:19,sturdy:.6,moves:['gore','hook','gore','pound']},
 bronze:{name:'BRONZE KNIGHT',role:'raider',hp:255,r:.62,speed:5.5,power:15,circle:1,moves:['guardbreak','feint','reap']},
 hound:{name:'MAGMA HOUND',role:'wolf',hp:140,r:.7,power:11},
 reaper:{name:'WINGED REAPER',role:'raider',hp:235,r:.66,speed:7.8,power:15,float:true,moves:['rend','vanish','scythe']}
}
export const nameOf=f=>breeds[f?.breed]?.name

// Seconds for each way in. The renderer reads the same clock.
export const entries={rise:1.55,wake:2.05,statue:1.25,stand:1.1,mist:1.35,mirror:1.5,run:0,step:0,glide:1.5,erupt:.95}

export function company(s,emit,{constrain,clear=()=>true}){
 const bolts=s.bolts=[]
 const slots=s.guests={}
 let contact=null
 const line=(a,b,r)=>{
  const n=Math.ceil(distance(a,b)*2.5)
  for(let i=1;i<=n;i++)if(!clear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,r))return false
  return true
 }
 // Open ground near the player. `turn` is measured from where Zafu faces, so entrances are seen.
 function spot(d=4.6,turn=0,r=.75){
  for(let far=d;far>=2.2;far-=.6)for(const off of [0,.3,-.3,.6,-.6,1,-1,1.5,-1.5,2.2,-2.2,3]){
   const a=s.p.yaw+turn+off,q={x:s.p.x+sin(a)*far,z:s.p.z+cos(a)*far}
   if(clear(q.x,q.z,r)&&line(s.p,q,.2))return q
  }
  return {x:s.p.x,z:s.p.z-2.2}
 }
 // Back away from the player along open ground, so a runner starts at a distance.
 function away(q,d=8){
  const base=bearing(s.p,q);let best=q,most=0
  for(const off of [0,.35,-.35,.7,-.7])for(let far=1;far<=d;far+=.5){
   const o={x:q.x+sin(base+off)*far,z:q.z+cos(base+off)*far}
   if(!clear(o.x,o.z,.6))break
   if(far>most+.6){best=o;most=far}
  }
  return best
 }
 // A sleeping body or a statue belongs to the place until its turn comes.
 function rest(breed,x,z,yaw,type){
  slots[breed]={breed,x,z,yaw,y:0,r:breeds[breed].r,hp:0,max:1,dead:0,flash:0,stun:0,wind:0,swing:0,seq:0,resting:type}
 }
 // `make` builds an actor from the original cast. Guests are built here.
 function bring(e,make){
  const b=breeds[e.breed],old=e.breed&&slots[e.breed]
  if(old&&!old.resting&&(old.hp>0||old.dead<1.5))return null
  const goal=e.to||spot(e.d,e.turn,b?.r+.1||.75)
  const at=old?.resting?{x:old.x,z:old.z}:goal
  const from=e.from||(e.type==='run'?away(at,e.far):e.type==='mirror'?{x:at.x-sin(bearing(at,s.p))*.8,z:at.z-cos(bearing(at,s.p))*.8}:at)
  const f=make?make(at):enemy(at.x,at.z,freeId(s),true)
  if(!f)return null
  if(b){
   const hp=e.hp||b.hp
   Object.assign(f,{breed:e.breed,role:b.role,voice:b.voice,hp,max:hp,r:b.r,power:b.power,constrain,shadow:b.role==='wolf',pattern:0})
   slots[e.breed]=f;s.foes.push(f)
  }
  f.cd=.5;f.recover=0
  f.yaw=old?.resting?old.yaw:bearing(from,distance(from,at)>.1?at:s.p)
  f.arrive={type:e.type,t:0,span:e.span||entries[e.type]||max(.35,distance(from,at)/(e.pace||8.4)),from:{x:from.x,z:from.z},to:{x:at.x,z:at.z}}
  f.x=from.x;f.z=from.z
  emit('arrive',f)
  return f
 }
 function arrive(f,dt){
  const a=f.arrive
  a.t=min(a.span,a.t+dt)
  const u=a.t/a.span,k=a.type==='run'||a.type==='step'?u:ease(u)
  f.x=a.from.x+(a.to.x-a.from.x)*k;f.z=a.from.z+(a.to.z-a.from.z)*k
  f.y=a.type==='glide'?4.4*(1-ease(u)):a.type==='erupt'?max(0,2.1*sin(PI*min(1,u*1.08))-.9*(1-u)):0
  // The original cast has no smoke of its own, so it steps out once the cloud is thick.
  if(!f.breed)f.hidden=a.type==='mist'&&u<.42
  const face=bearing(f,s.p)
  if(u>.45||a.type==='erupt')f.yaw+=max(-dt*6,min(dt*6,delta(face-f.yaw)))
  if(u<1)return
  f.arrive=null;f.hidden=false;f.y=0;f.cd=.34
  const heavy=['rise','wake','statue','stand','erupt'].includes(a.type)
  if(heavy){s.impact=.12;emit('slam',f)}
 }
 function begin(f,name){
  const m=strikes[name]
  f.move=m;f.action=m.action;f.kind=m.kind;f.reach=m.reach;f.seq++
  f.wind=f.duration=m.wind;f.landed=false
  if(m.shot)f.aimRange=distance(f,s.p)
  if(m.blink){f.blink={x:f.x,z:f.z}}
  emit('tell',f)
 }
 function shoot(f,type){
  const list=type==='fan'?[-.24,0,.24]:[0]
  for(const off of list){
   const yaw=f.yaw+off,wave=type==='wave'
   bolts.push({x:f.x+sin(yaw)*(wave?1.6:.8),z:f.z+cos(yaw)*(wave?1.6:.8),yaw,wave,speed:wave?8.6:14.5,life:wave?1.35:1.5,age:0,source:f})
  }
  emit('release',f)
 }
 function land(f,resolve){
  const m=f.move
  f.swing=.32
  if(m.slam){s.impact=.13;emit('slam',f)}
  if(m.shot)shoot(f,m.shot)
  if(m.dash){f.swing=m.dash/13;f.span=f.swing;f.hit=false;return}
  if(m.reach)resolve(f)
 }
 function fight(f,dt,resolve){
  const p=s.p,b=breeds[f.breed],d=distance(f,p),face=bearing(f,p)
  // Heavy bodies need more pressure before they break.
  if(b.sturdy&&f.poise>(f.steady||0))f.poise=(f.steady||0)+(f.poise-(f.steady||0))*b.sturdy
  f.steady=f.poise
  const turn=rate=>{f.yaw+=max(-dt*rate,min(dt*rate,delta(face-f.yaw)))}
  if(f.wind){
   const m=f.move,before=f.wind
   if(m.blink&&f.blink&&f.wind<m.wind*.5){
    // Vanish, then cut from the player's blind side.
    const a=p.yaw+PI+(f.seq%2?.5:-.5),spot={x:p.x+sin(a)*2.3,z:p.z+cos(a)*2.3}
    if(clear(spot.x,spot.z,f.r)){f.x=spot.x;f.z=spot.z}
    f.yaw=bearing(f,p);f.blink=null;emit('blink',f)
   }
   if(f.wind>.2)turn(6.5)
   f.wind=down(f.wind,dt)
   // The body travels during the last part of the swing, so reach matches the feet.
   const t=.24
   if(m.lunge&&before<t){
    const gap=max(0,d-1.25-f.r*.35),step=m.lunge*PI/(2*t)*sin(PI*before/t)*dt
    move(f,f.yaw,min(gap,step))
   }
   if(m.hop)f.y=m.hop*sin(PI*max(0,min(1,1-(f.wind-.02)/.34)))*(f.wind>0&&f.wind<.36)
   if(!f.wind){f.y=0;land(f,resolve)}
   return
  }
  if(f.swing){
   const m=f.move
   if(m?.dash&&f.span){
    const x=f.x,z=f.z
    move(f,f.yaw,dt*13)
    const gone=hypot(f.x-x,f.z-z)
    if(!f.hit&&distance(f,p)<1.75&&cos(bearing(f,p)-f.yaw)>.2){f.hit=true;if(resolve(f)){f.swing=min(f.swing,.18)}if(f.stun)return}
    // A missed charge into stone leaves an opening.
    if(gone<dt*4&&f.swing<f.span-.08){f.swing=0;f.span=0;f.stun=1.35;f.poise=0;s.impact=.16;emit('slam',f);emit('break',f);return}
   }
   f.swing=down(f.swing,dt)
   if(f.swing)return
   f.span=0
   if(m?.then&&d<4.6)return begin(f,m.then)
   f.recover=m?.recover||.4;f.cd=.1
   return
  }
  if(f.recover>0){f.recover=down(f.recover,dt);return}
  f.cd=down(f.cd,dt);turn(7)
  const ready=!f.cd&&cos(face-f.yaw)>.93&&!s.foes.some(g=>g!==f&&g.hp>0&&(g.wind||g.swing))
  const pick=b.moves[f.seq%b.moves.length],m=strikes[pick],side=f.seq%2?1:-1
  if(b.keep){
   const [lo,hi]=b.keep
   if(ready&&d>2.4&&d<strikes[pick].range)return begin(f,pick)
   if(ready&&d<=2.4){f.seq++;f.cd=.55}
   const away=d<lo?PI-side*.6:d>hi?side*.3:side*1.5
   move(f,f.yaw+away,dt*(d<lo?b.speed*1.1:b.speed*.62))
   return
  }
  if(ready&&d<=m.range&&d>=(m.near||0))return begin(f,pick)
  // Too close for a long move: use the first short one instead of backing off forever.
  if(ready&&d<(m.near||0)){const short=b.moves.find(k=>!(strikes[k].near));if(short)return begin(f,short)}
  const want=m.near?max(m.near+.5,m.range*.7):m.range*.82
  if(d>want)move(f,f.yaw+(b.circle&&d<5?side*.5:side*.12),dt*min(b.speed,2.4+(d-want)*4))
  else move(f,f.yaw+side*1.55,dt*b.speed*.36)
 }
 // Returns true when this module owns the actor for the current step.
 function act(f,dt,resolve){
  contact=resolve
  if(f.arrive){arrive(f,dt);return true}
  if(!breeds[f.breed]?.moves)return false
  fight(f,dt,resolve)
  return true
 }
 function tick(dt){
  for(const k in slots){
   const f=slots[k],p=s.p
   if(f.resting){
    const gap=f.r*.8+p.r-distance(f,p)
    if(gap>0&&!p.y)move(p,bearing(f,p),gap)
   }else if(!s.foes.includes(f)){
    // Left behind or cleared with its group. Let the body finish fading.
    if(f.hp>0){f.hp=0;f.dead=9}
    f.dead+=dt
   }
  }
  for(let i=bolts.length-1;i>=0;i--){
   const b=bolts[i],p=s.p
   b.x+=sin(b.yaw)*dt*b.speed;b.z+=cos(b.yaw)*dt*b.speed;b.life-=dt;b.age+=dt
   const hit=hypot(b.x-p.x,b.z-p.z)<(b.wave?.95:.62)
   if(!clear(b.x,b.z,.08)){emit('stone',b);b.life=0}
   else if(hit&&!b.spent&&b.source.hp>0&&contact&&(b.wave?p.y<.62:p.y<1.12)){
    b.spent=true
    const kind=b.source.kind;b.source.kind=b.wave?0:1
    contact(b.source,true);b.source.kind=kind
    if(!b.wave)b.life=0
   }
   if(b.life<=0)bolts.splice(i,1)
  }
 }
 return {bring,rest,act,tick,spot,slots}
}
// Shared sound cues. Returns true when the chapter has nothing left to do for this event.
export function foeCue(name,obj,sound){
 if(name==='arrive'){
  const t=obj.arrive.type
  if(t==='mirror'||t==='mist')sound('bind')
  else if(t==='glide'||t==='step')sound('dash')
  else if(t!=='run'||obj.breed)sound('slam',t!=='run')
  return true
 }
 if(name==='blink'){sound('dash');return true}
 if(name==='release'&&obj.breed){sound('enemy','scratch');return true}
 if(name==='stone'&&obj.source?.breed){sound('slam');return true}
 return false
}
