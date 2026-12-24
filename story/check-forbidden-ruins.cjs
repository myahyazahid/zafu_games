const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const file=await require('./build-forbidden-ruins.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/ruins-'+(process.argv[2]||0))
 fs.mkdirSync(dir,{recursive:true})
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
 await p.goto(require('url').pathToFileURL(file).href)
 const run=fn=>p.evaluate(fn)
 await p.waitForFunction(()=>!!window.qa,null,{timeout:15000})
 await run(()=>{qa.freeze(true);qa.resume()})
 const shots={}
 for(const [name,x,z,yaw,mode,frames] of [
  ['trail',0,108,0,0,0],['duel',-3,55,.35,1,0],['scar',-.58,102,-.57,0,45],['court',.2,51,.04,1,65],['span',0,6,0,2,100],['dash',0,3,0,2,34],['vault',22,-36,3.14,3,0]]){
  shots[name]=await p.evaluate(({x,z,yaw,mode,frames,name})=>{
   qa.start(['','Sun Court','Broken Span','Broken Span'][mode])
   const s=qa.state
   Object.assign(s.p,{x,z,yaw:Math.PI-yaw})
   Object.assign(s.wolf,{x:x+1.4,z:z+1})
   if(mode===3)s.stage=3
   s.tick(1/120)
   if(name==='dash')s.input('wolf')
   qa.face(yaw)
   for(let j=0;j<frames;j++){
    s.tick(1/120)
    if(j%8===0)qa.draw(1/15)
   }
   if(!frames)s.time=1.25
   qa.draw(1/60)
   return [qa.camera.position.toArray(),qa.camera.quaternion.toArray(),s.phase,qa.renderer.info.render]
  },{x,z,yaw,mode,frames,name})
  await p.screenshot({path:path.join(dir,name+'.jpg'),quality:91})
 }
 fs.writeFileSync(path.join(dir,'views.json'),JSON.stringify(shots,null,2))
 console.log(shots.duel,shots.span)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
