const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const file=await require('./build-mirror-hall.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/mirror-'+(process.argv[2]||0))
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
  ['trail',0,22,0,1,0],['duel',-3,12,.34,2,0],['pair',0,54,0,0,92],['face',0,9,0,1,90],['mask',0,9,1,1,320],['pull',0,9,0,1,390],['lower',0,9,0,1,583],['snarl',0,9,0,1,900],['lunge',0,9,0,1,1662],['rush',0,9,0,1,1770],['open',0,9,0,1,1150],['door',0,9,0,1,1530],['burst',0,9,0,1,1700],['ring',0,9,0,1,865],['wolf',0,9,0,1,2030],['paw',0,9,0,1,2170],['scar',0,9,0,1,2510],['gift',0,9,0,1,4180],['crack',0,9,0,1,5170],['exit',0,6,0,4,0]]){
  shots[name]=await p.evaluate(({x,z,yaw,mode,frames,name})=>{
   qa.start(['','Mirror Hall','Captain','','Eclipse Gate'][mode])
   const s=qa.state
   Object.assign(s.p,{x,z,yaw:Math.PI-yaw})
   Object.assign(s.wolf,{x:x+1.45,z:z+.7})
   Object.assign(s.lyra,{x:x-1.25,z:z+1})
   s.tick(1/120)
   
   qa.face(yaw)
   for(let j=0;j<frames;j++){
    s.tick(1/120)
    if(j%8===0&&j>frames-80)qa.draw(1/15)
   }
   if(!frames)s.time=1.25
   qa.draw(1/60)
   return [qa.camera.position.toArray(),qa.camera.quaternion.toArray(),s.phase,qa.renderer.info.render]
  },{x,z,yaw,mode,frames,name})
  await p.screenshot({path:path.join(dir,name+'.jpg'),quality:91})
 }
 fs.writeFileSync(path.join(dir,'views.json'),JSON.stringify(shots,null,2))
 console.log(shots.duel,shots.trail)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
