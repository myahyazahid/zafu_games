const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const file=await require('./build-the-escape.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/escape-'+(process.argv[2]||0))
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
 for(const [name,at] of Object.entries({primary:0,stress:0,span:0,fork:0,dawn:0,slip:0,contact:1.26,lift:2.02,road:3,seat:19,bell:23,answer:29,blink:35.52,title:37})){
  views[name]=await p.evaluate(({name,at})=>{
   qa.start(name==='primary'?'':name==='stress'?'Broken Altar':name==='span'?'Storm Arch':name==='fork'?'Ember Gallery':'Together')
   const s=qa.state,p=s.p
   if(['primary','stress','span','fork','dawn'].includes(name)){
    if(name!=='primary'){
     if(name==='stress'){p.z=405;p.x=0;s.front=422;qa.face(.24)}
     if(name==='fork'){p.z=307;p.x=3.8;s.front=322}
     if(name==='span'){p.z=226;p.x=-3.7;s.front=241}
     if(name==='dawn')p.z=43
     s.tick(1/120)
     if(name==='stress'){
      const f=s.foes[0]
      Object.assign(f,{entering:null,x:-1,z:p.z-3.2,yaw:.38,wind:0,action:'pounce',span:.45,swing:.24,floor:0})
     }
     Object.assign(s.lyra,{x:p.x-1.65,z:p.z+1.48})
     Object.assign(s.wolf,{x:p.x+2,z:p.z-.7})
    }
    s.time=2
   }else if(at<3){
    s.rescued=false;p.z=60;s.tick(1/120)
    for(let j=0;j<90;j++)s.tick(1/120)
    if(at){s.input('pull');for(let j=0;j<Math.round(at*120);j++)s.tick(1/120)}
   }else{
    p.z=11.93;s.lyra.z=14;s.wolf.z=12;s.tick(1/120);s.film=s.time=at
   }
   for(let j=0;j<10;j++)qa.draw(1/60)
   return {eye:qa.camera.position.toArray(),rotation:qa.camera.quaternion.toArray(),time:s.time,phase:s.phase,contact:s.contact,calls:qa.renderer.info.render.calls}
  },{name,at})
  await p.screenshot({path:path.join(dir,name+'.png')})
 }
 fs.writeFileSync(path.join(dir,'views.json'),JSON.stringify(views,null,2))
 console.log(views.primary,views.stress,views.contact)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
