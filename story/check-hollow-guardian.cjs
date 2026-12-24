const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const file=await require('./build-hollow-guardian.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/guardian-'+(process.argv[2]||0))
 fs.mkdirSync(dir,{recursive:true})
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(require('url').pathToFileURL(file).href)
 const run=fn=>p.evaluate(fn)
 await p.waitForFunction(()=>!!window.qa,null,{timeout:15000})
 await run(()=>{qa.freeze(true);qa.resume()})
 const views={}
 for(const [name,at] of Object.entries({wrist:2,face:7,awakening:16,primary:0,stress:0,hammer:0,sweep:0,fracture:0,pulse:0,vault:0,landing:0,escape:0})){
  views[name]=await p.evaluate(({name,at})=>{
   const intro=at>0
   qa.start(intro?'':name==='escape'?'Broken Altar':name==='stress'?'Eclipse':'Guardian')
   const s=qa.state,f=s.boss,p=s.p
   if(intro){s.arrive();s.film=s.time=at}
   else if(name==='escape'){s.gate=1;s.clock=s.time=4}
   else if(name==='primary'){p.z=5;s.time=1}
   else {
    p.z=1.62;f.z=-1.46;s.time=4
    if(name==='stress'){p.x=1.83;p.z=.71;qa.face(.64);f.yaw=.7}
    if(['hammer','sweep','stress','fracture'].includes(name)){
     f.action=name==='stress'?'reverse':name
     f.reverse=name==='stress';f.kind=+(name==='hammer'||name==='fracture')
     f.side=f.kind?'L':'R';f.wind=.23;f.duration=.75
    }else{
     p.z=.72;f.hp=1;s.input('slash');s.input('up')
     for(let j=0;j<500&&s.phase!=='opening';j++){
      s.tick(1/120)
      if(name==='pulse'&&s.clock>=1.37)break
     }
     if(name!=='pulse'){
      s.input('slash')
      for(let j=0;j<(name==='vault'?88:184);j++)s.tick(1/120)
     }
    }
   }
   for(let j=0;j<10;j++)qa.draw(1/60)
   return {camera:qa.camera.position.toArray(),rotation:qa.camera.quaternion.toArray(),time:s.time,phase:s.phase,render:{...qa.renderer.info.render}}
  },{name,at})
  await p.screenshot({path:path.join(dir,name+'.png')})
 }
 fs.writeFileSync(path.join(dir,'views.json'),JSON.stringify(views,null,2))
 console.log(views.primary,views.stress)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
