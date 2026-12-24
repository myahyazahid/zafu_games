// Campaign rules that a clean run does not reach. node story/check-campaign.cjs [part]
// Parts: resume, screens, memory, walk, early, haste, storage. Without one, all run in turn.
const assert=require('node:assert/strict')
const {open}=require('./play-campaign.cjs')
const key='zafu.campaign.v7.1'
const at=(chapter,checkpoint='')=>({[key]:JSON.stringify({version:1,chapter,checkpoint,hp:250,completed:false})})
const click=(p,name)=>p.getByRole('button',{name,exact:true}).click()
const playing=async(p,settled,i)=>{await settled(i);await p.waitForFunction(()=>qa.playing);await p.evaluate(()=>{qa.freeze(true)})}
const parts={
 // Reload at every checkpoint of every chapter, then press Continue.
 async resume(file,split){
  const {chapters}=await import('./campaign-save.mjs')
  for(let i=0;i<7;i++)if(split===undefined||i%2===+split){
   const x=await open(file)
   try{
    for(const stop of ['',...chapters[i].stops]){
     await x.p.evaluate(([k,v])=>localStorage.setItem(k,v),Object.entries(at(i,stop))[0])
     await x.p.reload();await x.settled(i)
     await click(x.p,'Continue');await playing(x.p,x.settled,i)
     const r=await x.p.evaluate(()=>{
      for(let j=0;j<12;j++)qa.tick(1/120)
      qa.draw(1/60)
      const s=qa.state
      return {hp:s.p.hp,z:+s.p.z.toFixed(1),phase:s.phase,freed:s.freed??s.rescued,open:devices.filter(d=>d.state!=='closed').length}
     })
     console.log(chapters[i].id,JSON.stringify(stop),JSON.stringify(r))
     assert(r.hp>=230);assert.equal(r.open,1)
     const v=await x.save();assert.equal(v.chapter,i)
     if(stop)assert.equal(v.checkpoint,stop)
    }
    assert.deepEqual(x.errors,[])
   }finally{await x.b.close()}
  }
 },
 // Pause, mute, death, both village exits, leaving to the title and starting again.
 async screens(file){
  const x=await open(file),{p}=x
  try{
   await p.keyboard.press('Escape')
   assert(await p.evaluate(()=>!qa.playing&&document.querySelector('main').hidden),'title swallows Escape')
   await click(p,'New story');await playing(p,x.settled,0)
   await p.keyboard.press('Escape')
   assert(await p.evaluate(()=>!qa.playing&&!document.querySelector('main').hidden),'pause opens')
   await p.waitForFunction(()=>devices[0].state==='suspended')
   await p.keyboard.press('Escape')
   assert(await p.evaluate(()=>qa.playing),'pause closes')
   await p.keyboard.down('w')
   const yard=await p.evaluate(()=>bots({index:0,route:'Bakery Yard',fight:false}))
   assert(yard.hp>0);await playing(p,x.settled,1)
   assert(await p.evaluate(()=>qa.keys.has('KeyW')),'held key carried over')
   await p.keyboard.up('w');assert(await p.evaluate(()=>!qa.keys.has('KeyW')),'released key stops')
   assert.deepEqual(await x.save(),{version:1,chapter:1,checkpoint:'',hp:Math.round(yard.hp),completed:false})
   // Death returns to the latest checkpoint of this chapter at full strength.
   const dead=await p.evaluate(async()=>{
    qa.state.p.hp=1;qa.keys.clear()
    for(let i=0;i<16000&&qa.playing;i++){
     const f=qa.state.foes.find(f=>f.hp&&!f.hidden)
     if(f){qa.state.p.x=f.x;qa.state.p.z=f.z+1.4}else qa.keys.add('KeyW')
     qa.tick(1/120)
    }
    return [qa.playing,qa.state.p.hp,[...document.querySelectorAll('main button')].filter(b=>!b.hidden).map(b=>b.textContent)]
   })
   console.log('death menu',dead);assert(!dead[0]&&dead[1]<=0)
   await p.locator('main button').first().click()
   assert.deepEqual(await p.evaluate(()=>[qa.playing,qa.state.p.hp,campaign.index]),[true,250,1])
   // Mute chosen in one chapter stays on in the next.
   await p.keyboard.press('m')
   const before=await p.evaluate(()=>devices.length)
   await p.evaluate(()=>{campaign.db.slot(1).setItem('','complete');campaign.cross(2)});await playing(p,x.settled,2)
   assert.deepEqual(await p.evaluate(()=>[devices.length,devices.filter(d=>d.state!=='closed').length]),[before,0])
   // Quit, continue, then replace the story after confirming.
   await p.keyboard.press('Escape');await click(p,'Save and quit to title')
   assert(await p.evaluate(()=>campaign.titled&&!qa.playing))
   assert.match(await p.locator('#note').textContent(),/Chapter 3/)
   await click(p,'Continue');await playing(p,x.settled,2)
   await p.keyboard.press('Escape');await click(p,'Save and quit to title')
   await click(p,'Credits');assert.match(await p.locator('#sources').textContent(),/CC/)
   await click(p,'Back');await click(p,'New story')
   await click(p,'Cancel');assert.equal((await x.save()).chapter,2)
   await click(p,'New story');await click(p,'Replace and start over');await playing(p,x.settled,0)
   assert.deepEqual(await x.save(),{version:1,chapter:0,checkpoint:'',hp:250,completed:false})
   assert.equal(await p.evaluate(()=>devices.filter(d=>d.state!=='closed').length),0)
   await p.keyboard.press('m')
   assert.equal(await p.evaluate(()=>devices.filter(d=>d.state!=='closed').length),1)
   assert.deepEqual(x.errors,[]);console.log('Screens passed')
  }finally{await x.b.close()}
 },
 // Three laps through all seven places. GPU objects must return to the same count.
 async memory(file){
  const x=await open(file)
  try{
   const laps=[]
   // Bring the mirror into view as well. It allocates its reflection on the first draw.
   const look=i=>x.p.evaluate(i=>{if(i===4){qa.start('Captain');qa.face(0)}qa.draw(1/60)},i)
   for(let lap=0;lap<3;lap++){
    const row=[]
    for(let i=0;i<7;i++){
     await x.p.evaluate(i=>{campaign.enter(i,true)},i);await playing(x.p,x.settled,i);await look(i)
     row.push(await x.p.evaluate(()=>{qa.draw(1/60);const m=campaign.renderer.info;return [m.memory.geometries,m.memory.textures,m.programs.length,devices.filter(d=>d.state!=='closed').length]}))
    }
    laps.push(row);console.log('lap',lap+1,JSON.stringify(row))
   }
   const cdp=await x.p.context().newCDPSession(x.p);await cdp.send('HeapProfiler.collectGarbage')
   console.log('heap MB',await x.p.evaluate(()=>Math.round(performance.memory.usedJSHeapSize/1e6)))
   assert.deepEqual(laps[2],laps[1]);assert(laps.flat().every(r=>r[3]===1))
   assert.deepEqual(x.errors,[])
  }finally{await x.b.close()}
 },
 // Two laps on foot, with the next place built in the background each time.
 async walk(file){
  const x=await open(file,{[key]:'{"version":1,"chapter":0,"checkpoint":"North Gate","hp":250,"completed":false}'}),{p}=x
  try{
   await p.setViewportSize({width:320,height:180});await click(p,'Continue');await playing(p,x.settled,0)
   const ready=()=>p.waitForFunction(()=>campaign.spare?.done,null,{timeout:90000}),ends=[]
   const calm=()=>p.waitForFunction(()=>{const n=JSON.stringify(campaign.renderer.info.memory);const same=n===window.seen;window.seen=n;return same},null,{polling:700})
   for(let lap=0;lap<2;lap++){
    await p.evaluate(()=>campaign.enter(0,true));await x.settled(0)
    for(let i=0;i<6;i++){
     await p.evaluate(i=>{qa.state.p.hp=250;if(i===0&&qa.film)qa.state.input?.('skip');qa.freeze(false);if(!campaign.spare)campaign.prepare(i+1)},i)
     await ready();await p.evaluate(i=>campaign.cross(i+1),i);await p.waitForFunction(i=>campaign.index===i+1&&qa.playing,i)
     assert.equal(await p.evaluate(()=>document.getElementById('still').className),'')
    }
    await p.evaluate(()=>{qa.freeze(true);window.seen=''});await p.waitForTimeout(900);await calm()
    ends.push(await p.evaluate(()=>{const m=campaign.renderer.info;return [m.memory.geometries,m.memory.textures,m.programs.length,devices.filter(d=>d.state!=='closed').length]}))
   }
   console.log('laps on foot',JSON.stringify(ends));assert.deepEqual(ends[1].slice(0,2),ends[0].slice(0,2));assert.equal(ends[1][3],1)
   assert.deepEqual(x.errors,[]);console.log('Laps on foot passed')
  }finally{await x.b.close()}
 },
 // The moments that can interrupt the next place: a pause, the title screen, a crossing before it is finished.
 async early(file){
  const x=await open(file,{[key]:'{"version":1,"chapter":2,"checkpoint":"","hp":250,"completed":false}'}),{p}=x
  try{
   await click(p,'Continue');await playing(p,x.settled,2)
   const ready=()=>p.waitForFunction(()=>campaign.spare?.done,null,{timeout:90000})
   // Pause while the next place is being built, resume, then leave for the title.
   await p.evaluate(()=>{qa.freeze(false);campaign.prepare(3)});await p.waitForTimeout(400)
   await p.keyboard.press('Escape');assert(await p.evaluate(()=>!qa.playing&&!document.querySelector('main').hidden&&campaign.index===2))
   await p.waitForTimeout(600);await p.keyboard.press('Escape');assert(await p.evaluate(()=>qa.playing))
   await ready();await p.keyboard.press('Escape');await click(p,'Save and quit to title');assert(await p.evaluate(()=>campaign.titled))
   await click(p,'Continue');await playing(p,x.settled,await p.evaluate(()=>campaign.db.current.chapter))
   // Too early: the old picture stays up until the next place is there.
   await p.evaluate(()=>campaign.enter(campaign.index,true));assert(!await p.evaluate(()=>!!campaign.spare))
   await p.evaluate(()=>{const i=campaign.index;qa.freeze(false);if(!campaign.spare)campaign.prepare(i+1);window.next=i+1});await p.waitForTimeout(150)
   const early=await p.evaluate(()=>{const done=!!campaign.spare?.done;campaign.cross(next);return done})
   await p.waitForFunction(()=>campaign.index===next&&!campaign.busy&&qa.playing,null,{timeout:90000})
   assert(!early)
   await p.waitForTimeout(1500);assert.equal(await p.evaluate(()=>devices.filter(d=>d.state!=='closed').length),1)
   assert.deepEqual(x.errors,[]);console.log('Crossings on foot passed')
  }finally{await x.b.close()}
 },
 // Leave at awkward moments. The old audio device must close without an error.
 async haste(file){
  const x=await open(file)
  try{
   for(let i=0;i<14;i++){
    await x.p.evaluate(([i,wait])=>new Promise(done=>{
     campaign.enter(i%7,true).then(()=>{
      qa.freeze(true)
      setTimeout(()=>{
       const key=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code}))
       if(i%2)key('Escape')
       if(i%4===3)key('Escape')
       done()
      },wait)
     })
    }),[i,[0,40,160,400][i%4]])
   }
   await x.p.evaluate(()=>campaign.enter(0,true));await x.p.waitForTimeout(1500)
   assert.equal(await x.p.evaluate(()=>devices.filter(d=>d.state!=='closed').length),1)
   assert.deepEqual(x.errors,[]);console.log('Quick exits passed')
  }finally{await x.b.close()}
 },
 async storage(file){
  const x=await open(file,{[key]:'{"version":1,"chapter":99}'})
  try{
   assert.match(await x.p.locator('#note').textContent(),/damaged/)
   assert.equal(await x.p.evaluate(k=>localStorage.getItem(k),key),'{"version":1,"chapter":99}')
   await click(x.p,'New story');await click(x.p,'Replace and start over');await playing(x.p,x.settled,0)
   assert.equal((await x.save()).chapter,0)
   assert.deepEqual(x.errors,[]);console.log('Damaged save passed')
  }finally{await x.b.close()}
 }
}
;(async()=>{
 const file=process.env.ZAFU_FILE||await require('./build-campaign.cjs')(true)
 for(const part of process.argv[2]?[process.argv[2]]:Object.keys(parts))await parts[part](file,process.argv[3])
})().catch(e=>{console.error(e);process.exitCode=1})
