const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const file=await require('./build-whispering-forest.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/forest-'+(process.argv[2]||0))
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
  ['trail',0,112,0,0,0],['duel',-3,4,.52,1,0],['pack',0,100,.06,0,110],['pounce',0,6,0,1,161],['bond',0,6,0,2,160],['falls',18,-45,-.37,3,0],['bend',-6,36,.32,0,0]]){
  shots[name]=await p.evaluate(({x,z,yaw,mode,frames})=>{
   qa.start(mode?'Moon Basin':'')
   const s=qa.state
   Object.assign(s.p,{x,z})
   if(mode===3){s.stage=5;s.leading=true}
   else s.tick(1/120)
   if(mode===2){
    Object.assign(s.foes[0],{hp:1,z:z-2,x:.75})
    s.input('slash');s.input('up')
   }
   qa.face(yaw)
   for(let j=0;j<frames;j++){
    s.tick(1/120)
    if(j%8===0)qa.draw(1/15)
   }
   if(!frames)s.time=1.25
   qa.draw(1/60)
   return [qa.camera.position.toArray(),qa.camera.quaternion.toArray(),s.phase,qa.renderer.info.render]
  },{x,z,yaw,mode,frames})
  await p.screenshot({path:path.join(dir,name+'.jpg'),quality:91})
 }
 fs.writeFileSync(path.join(dir,'views.json'),JSON.stringify(shots,null,2))
 console.log(shots.duel,shots.pack)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
