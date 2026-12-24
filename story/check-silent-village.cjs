const build=require('./build-silent-village.cjs'),{chromium}=require('../prototype/node_modules/playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const file=await build(true)
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await p.goto(require('url').pathToFileURL(file).href)
 const run=fn=>p.evaluate(fn)
 const shot=async name=>p.screenshot({path:'../tmp/5d/'+name+'.jpg',quality:85})
 await p.waitForFunction(()=>window.qa,null,{timeout:12000})
 await run(()=>{qa.freeze(true);qa.resume()})
 await run(()=>{
  const events=[]
  qa.listen(name=>events.push(name))
  for(const sprint of [false,true]){
   // The opening film plays first, so skip it.
   qa.start();qa.resume();window.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter'}));if(qa.film)throw Error('The film did not end');qa.face(0);qa.keys.add('KeyW');const from=qa.state.p.z
   if(sprint)qa.keys.add('KeyC')
   for(let i=0;i<72;i++)qa.tick(1/120)
   if(qa.state.p.z>from-1.5)throw Error('No movement')
   qa.keys.clear()
  }
  qa.state.input('slash')
  qa.listen(null)
  if(events.includes('step')||!events.includes('cut'))throw Error('Movement audio regression')
 })
 console.log('Walk and sprint silent, sword active')
 const tag=process.argv[2]||'retest'
 for(const [view,x,z,yaw] of [['front',0,52,0],['yard',-3,32,-.32],['fight',0,42,0],['gate',0,28,0],['bend',20,4,0],['pine',0,-21,0],['bakery',-7,29,0],['elite',0,29,0],['man',0,46,0],['strike',0,28,0]]){
 console.log(view,await p.evaluate(({x,z,yaw})=>{
  qa.start();qa.resume();qa.face(yaw)
  const s=qa.state
  s.p.x=x;s.p.z=z;s.time=1.25
  for(const f of [...s.foes,...s.locals])f.hidden=z>f.trigger
  if(z===28||z===29){s.foes[1].yaw=0;s.foes[1].action='crush';s.foes[1].duration=.55;s.foes[1].wind=z===29?.18:.01}
  if(z===42){s.input('slash');for(let j=0;j<14;j++)qa.tick(1/120)}
  qa.draw(.016)
  return [qa.camera.position.toArray(),qa.renderer.info.render]
 },{x,z,yaw}))
 await shot(tag+'-'+view)
 }
 // Force the foreground crossing that used to hide the weapons and body.
 await run(()=>{
  qa.start();qa.resume()
  const s=qa.state
  s.p.z=39
  Object.assign(s.foes[0],{hidden:false,z:41,x:0})
  const root=qa.scene.getObjectByName('District actor 0')
  for(let i=0;i<72;i++){
   qa.face(i*Math.PI/36);qa.draw(1/60)
   if(!root.visible||root.children.some(c=>!c.visible))throw Error('hidden at '+i)
   root.traverse(o=>{if(o.isMesh&&o.material.opacity<.99)throw Error('transparent at '+i)})
  }
 })
 console.log('72 camera angles passed')
 await run(()=>{
  for(let i=0;i<2;i++){
   qa.start();qa.resume()
   const s=qa.state,f=s.locals[i]
   if(f.freed||f.hp!==42)throw Error('Reset failed')
   s.p.z=i?34:42
   f.x=.32;f.z=s.p.z-1.52
   for(const e of [...s.foes,s.locals[1-i]])e.trigger=-50
   for(let j=0;j<610;j++){
    if([16,56,96,360].includes(j)){s.input('slash');s.input('up')}
    qa.tick(1/120)
    if(j===38&&f.hp!==31)throw Error('Expected exactly one hit '+f.hp)
   }
   qa.draw(.016)
   if(!f.freed||f.hp||f.fall<3||f.wind||f.swing||s.p.hp!==250)throw Error('Curse recovery failed '+JSON.stringify(f))
   if(!qa.scene.getObjectByName('District actor '+(2+i)).visible)throw Error('Body vanished')
  }
  qa.start();qa.resume()
  qa.draw(.016)
  const neighbor=qa.scene.getObjectByName('Window neighbor')
  if(!neighbor.visible)throw Error('No lookout')
  qa.state.p.z=49
  for(let j=0;j<90;j++){qa.tick(1/120);qa.draw(1/120)}
  if(neighbor.visible)throw Error('Shutter did not close')
 })
 console.log('Both curses, unconscious state, restart and shutter passed')
 const perf=await run(async()=>{
  qa.start();qa.resume()
  const gl=qa.renderer.getContext(),pixel=new Uint8Array(4),times=[]
  for(let j=0;j<138;j++){
   const t=performance.now()
   qa.tick(1/120);qa.face(.27*Math.sin(j*.04))
   qa.draw(.016)
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
   if(j>=18)times.push(performance.now()-t)
   await new Promise(requestAnimationFrame)
  }
  return [gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),120000/times.reduce((a,b)=>a+b),times.sort((a,b)=>a-b)[114]]
 })
 console.log('GPU readback',perf)
 console.log(await run(()=>{
  const results=[]
  qa.start();qa.resume()
  const st=qa.state,units=[st.locals[0],st.foes[0],st.locals[1],st.foes[1]]
  for(const [i,z] of [52,49,43,36,30].entries()){
   st.p.z=z;qa.tick(1/120)
   if(units.some((u,n)=>u.hidden!==(n>=i)))throw Error('early reveal '+z)
  }
  st.p.z=51
  for(let j=0;j<95;j++)qa.tick(1/120)
  if(units.some(u=>u.hidden||u.entering)||st.p.hp!==250)throw Error('retreat')
  for(const guard of [false,true]){
   qa.start();qa.resume()
   const s=qa.state
   s.p.z=43
   for(let j=0;j<91;j++){
    if(j===78&&guard)s.input('guard')
    qa.tick(1/120)
    if(j<51)s.p.z-=.05
    if(j===33){s.input('lock');if(s.p.lock)throw Error('air lock')}
   }
   if(s.p.hp!==(guard?250:238))throw Error('landing '+guard+' '+s.p.hp)
  }
  for(const route of ['gate','yard']){
   qa.start();qa.resume()
   const s=qa.state,p=s.p
   function go(x,z){
    qa.keys.add('KeyW');qa.keys.add('KeyC')
    for(let j=0;j<650;j++){
     if(!qa.playing||p.z<=-23||Math.hypot(x-p.x,z-p.z)<.16)break
     qa.face(Math.atan2(x-p.x,p.z-z));qa.tick(1/120)
     if(j===649)throw Error('Stuck '+JSON.stringify([route,x,z,p.x,p.z,p.hp]))
    }
    qa.keys.clear()
   }
   go(0,44)
   if(route==='yard'){go(-2.9,39);go(-7,36);go(-7,21);go(0,21)}
   else{go(0,32);go(0,21)}
   go(0,12.5);go(20,12.5);go(20,-12.5);go(0,-12.5);go(0,-24)
   if(!p.hp||p.z> -23||s.hits||s.foes.some(f=>f.hp!==f.max))throw Error('escape failed '+JSON.stringify([p.hp,p.x,p.z]))
   if(qa.map.exit!==(route==='gate'?'Bell Gate':'Bakery Yard'))throw Error('wrong path')
   results.push([route,p.hp,s.time])
  }
  qa.start();qa.resume()
  qa.state.p.z=40.5
  for(let j=0;j<3600&&qa.playing;j++)qa.tick(1/120)
  if(qa.state.p.hp)throw Error('No lethal pressure')
  qa.start();qa.resume();qa.state.p.z=42
  qa.state.foes[0].hidden=false
  qa.state.input('slash')
  for(let i=0;i<36;i++)qa.tick(1/120)
  if(qa.state.foes[0].hp===150||qa.state.p.hp!==250)throw Error('no blade contact or bad reset')
  return results
 }))
 console.log('Counter route',await run(()=>{
  qa.start();qa.resume()
  const s=qa.state,p=s.p
  let hits=0
  for(const [x,z] of [[0,44],[0,32],[0,21],[0,12.5],[20,12.5],[20,-12.5],[0,-12.5],[0,-24]]){
   for(let i=0;i<4000;i++){
    const distance=f=>Math.hypot(f.x-p.x,f.z-p.z)
    if(!qa.playing||p.z<=-23||Math.hypot(x-p.x,z-p.z)<.2)break
    const f=s.foes.find(o=>!o.hidden&&!o.entering&&o.hp&&distance(o)<3.65)
    qa.keys.clear()
    if(f){
     qa.face(Math.atan2(f.x-p.x,p.z-f.z))
     if(f.wind>.04&&f.wind<.11)s.input('guard')
     else if(i%21===0){s.input('slash');s.input('up');hits++}
    }else{
     qa.face(Math.atan2(x-p.x,p.z-z));qa.keys.add('KeyW')
    }
    qa.tick(1/120)
    if(i===3999)throw Error('Combat route blocked '+JSON.stringify([x,z,p.x,p.z,p.hp]))
   }
  }
  const result=[p.z,p.hp,s.time,hits,s.foes.map(f=>f.hp)]
  if(p.z> -23||!p.hp||s.foes.some(f=>f.hp))throw Error('combat '+JSON.stringify(result))
  return result
 }))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
