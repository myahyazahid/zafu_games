const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const file=await require('./build-the-prisoner.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/prison-'+(process.argv[2]||0))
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
  ['trail',0,108,0,0,0],['duel',-2,43,.28,2,0],['pair',0,68,0,1,92],['cell',0,11,0,3,0],['reach',0,9.55,0,3,146],['snap',0,9.55,0,3,202],['rise',0,9.55,0,3,287],['eyes',0,9.55,0,3,588],['gift',0,9.55,0,3,1580],['mark',0,9.55,0,3,2495],['turn',0,9.55,0,3,3130],['exit',22,-15,3.14,4,0]]){
  shots[name]=await p.evaluate(({x,z,yaw,mode,frames,name})=>{
   qa.start(['','Cell Block','Axe Hall','Lyra','Ancient Corridor'][mode])
   const s=qa.state
   Object.assign(s.p,{x,z,yaw:Math.PI-yaw})
   Object.assign(s.wolf,{x:x+1.45,z:z+.7})
   if(mode===4)Object.assign(s.lyra,{x:21,z:-16})
   s.tick(1/120)
   if(mode===3&&frames)s.input('free')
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
 console.log(shots.duel,shots.reach)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
