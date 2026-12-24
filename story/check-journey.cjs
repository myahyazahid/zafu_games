const build=require('./build-journey.cjs'),{chromium}=require('../prototype/node_modules/playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const file=build(true)
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await p.goto(require('url').pathToFileURL(file).href)
 const run=fn=>p.evaluate(fn)
 const shot=async name=>p.screenshot({path:'../tmp/5c/'+name+'.jpg',quality:85})
 await p.waitForFunction(()=>window.qa)
 await run(()=>{qa.freeze(true);qa.resume();qa.draw(.016)})
 await shot('start')
 await run(()=>{
  const q=qa
  q.walk=(x,s)=>{
   q.keys.add('KeyW');q.keys.add('KeyC')
   for(let j=0;j<500;j++){
    const dx=x-q.p.x,dz=s-q.p.s
    if(Math.hypot(dx,dz)<.13||!q.stats().playing)break
    q.p.yaw=Math.atan2(dx,dz);q.step(1/60)
    if(j===499)throw Error('Stuck '+JSON.stringify(q.p)+' toward '+[x,s])
   }
   q.keys.clear()
  }
 })
 const bends=[20,-15,20,-20,15,-20]
 const logs=[]
 for(let loop=0;loop<3;loop++){
  await run(()=>{qa.reset({version:1,area:0,progress:0});qa.resume();qa.save()})
  for(const [i,x] of bends.entries()){
   const c=i*75
   await p.evaluate(({x,c})=>{
    qa.walk(0,c+25);qa.walk(x,c+25);qa.walk(x,c+29)
    qa.walk(x,c+25);qa.walk(0,c+25);qa.walk(0,c+18)
    if(qa.stats().loads-qa.stats().freed!==1)throw Error('Retained unused scene')
   },{x,c})
   if(!loop&&!i)await run(()=>{
    qa.fail();qa.walk(0,25);qa.walk(20,25);qa.walk(20,38.45)
    if(!qa.stats().blocked||qa.v.area!==0||qa.db.current.area!==0)throw Error('Unsafe failure')
    qa.press('KeyR');qa.walk(20,39);qa.walk(20,25);qa.walk(0,25);qa.walk(0,18)
   })
   await p.evaluate(({x,c})=>{qa.walk(0,c+25);qa.walk(x,c+25);qa.walk(x,c+31);qa.draw(.016)},{x,c})
   if(!loop)await shot('route'+i)
   await p.evaluate(({x,c,i})=>{
    qa.walk(x,c+45);qa.walk(x,c+31)
    if(qa.v.area!==i||qa.db.current.area!==i)throw Error('Reverse')
    qa.walk(x,c+50);qa.walk(0,c+50);qa.walk(0,c+62)
    if(qa.v.area!==i+1)throw Error('Handoff')
    qa.reset(qa.db.current);qa.draw(.016)
   },{x,c,i})
   if(!loop)await shot('area'+(i+1))
   if(i===2||i===5){
    const contact=await p.evaluate(c=>{
     const q=qa
     q.walk(0,c+74.1);q.draw(.18);q.press('KeyF')
     const old=q.v.progress
     for(let n=0;n<70;n++){q.press('KeyF');q.step(1/60)}
     q.draw(.25)
     q.menu('pause');const t=q.p.action.time;q.step(.04)
     if(q.p.action.time!==t||q.db.current.progress!==old)throw Error('Premature commit')
     q.resume()
     return q.p.action.gap
    },c)
    if(!loop)await shot('grip'+(i+1))
    console.log('Contact',i+1,contact)
    const max=await p.evaluate(c=>{
     const q=qa,old=q.v.progress
     q.reset(q.db.current)
     if(q.p.action||q.v.progress!==old)throw Error('Interrupted')
     q.walk(0,c+74.1);q.press('KeyF')
     let gap=0
     for(let j=0;j<170;j++){
      q.step(1/60);q.press('KeyF')
      if(j%6===0){q.draw(.1);if(j>=57&&j<117)gap=Math.max(gap,q.p.action.gap)}
     }
     if(q.v.progress!==old+1||q.p.action||q.db.current.progress!==old+1)throw Error('Commit')
     q.reset(q.db.current)
     return gap
    },c)
    console.log('Peak gap',max)
    assert.ok(max<.025&&contact<.025)
   }
  }
  logs.push(await run(()=>{qa.walk(0,465);qa.draw(.016);return [qa.db.current,qa.stats()]}))
  assert.equal(logs.at(-1)[0].progress,13)
 }
 console.log(logs)
 assert.equal(new Set(logs.map(([,x])=>[x.geometries,x.textures,x.loads-x.freed].join())).size,1)
 for(const [i,x] of bends.entries())for(const reverse of [false,true]){
  await p.evaluate(({i,x,reverse})=>{
   const q=qa,area=i+Number(reverse)
   q.reset({version:1,progress:12,area});q.resume()
   Object.assign(q.p,{x,s:i*75+(reverse?44:31),yaw:reverse?Math.PI:0})
   q.keys.add('KeyW');q.keys.add('KeyC');q.press('Space')
   for(let j=0;j<24;j++)q.step(1/60)
   q.press('ShiftLeft');q.step(.016)
   if(!q.p.air||q.p.y<1.5)throw Error('air dash')
   for(let k=0;k<8;k++){q.p.yaw+=Math.PI/4;q.draw(.016)}
   q.keys.clear()
  },{i,x,reverse})
  await shot('air'+i+(reverse?'back':'out'))
 }
 // Walk continuously without a checkpoint reload or a position override.
 await p.evaluate(bends=>{
  const q=qa
  q.reset({version:1,area:0,progress:0});q.resume()
  for(const [i,x] of bends.entries()){
   const c=i*75
   for(const [a,z] of [[0,25],[x,25],[x,50],[0,50],[0,74.1]])q.walk(a,c+z)
   if(i===2||i===5){
    q.press('KeyF')
    for(let j=0;j<165;j++)q.step(1/60)
   }
  }
  q.walk(0,465)
  if(q.db.current.progress!==13)throw Error('Continuous route')
 },bends)
 const storageKey='zafu.journey.5c.v1'
 await p.evaluate(k=>{
  for(const n of [1,2,3])localStorage.setItem('zafu.story.v'+n,'legacy')
  localStorage.setItem(k,'{bad')
 },storageKey)
 const reload=async()=>{await p.reload();await p.waitForFunction(()=>window.qa);await run(()=>qa.freeze(true))}
 await reload()
 await p.getByText('New journey',{exact:true}).click()
 await p.getByText('Cancel',{exact:true}).click()
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),storageKey),'{bad')
 await p.getByText('New journey',{exact:true}).click()
 await p.getByText('Replace checkpoint',{exact:true}).click()
 for(const [area,progress] of [0,1,3,4,6,9,11].entries()){
  await p.evaluate(v=>qa.db.write(v),{area,progress,version:1});await reload()
  await p.locator('button').first().click()
  assert.deepEqual(await run(()=>[qa.v.area,qa.v.progress,qa.p.y,qa.p.roll]),[area,progress,0,0])
  if(area===3||area===6){
   await run(()=>{qa.p.s=qa.v.area*75-.9;qa.press('KeyF');for(let j=0;j<70;j++)qa.step(1/60)})
   await reload();await p.locator('button').first().click()
   assert.deepEqual(await run(()=>[qa.v.progress,qa.p.action]),[progress,null])
  }
 }
 assert.ok(await run(()=>[1,2,3].every(n=>localStorage.getItem('zafu.story.v'+n)==='legacy')))
 await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}))
 await reload();await p.locator('button').first().click()
 assert.ok(await run(()=>qa.db.session&&qa.db.current.progress===0))
 console.log('M01 I01 G10 passed')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
