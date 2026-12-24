const {chromium}=require('../prototype/node_modules/playwright-core')
const build=require('./build-blade.cjs'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const file=build(true),dir='../tmp/5b1/'
async function run(){
 fs.mkdirSync(dir,{recursive:true})
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await p.goto(pathToFileURL(file).href)
 await p.waitForFunction(()=>window.trial!==undefined||document.querySelector('#sub').innerText!=='Preparing the eclipse…',null,{timeout:12000})
 if(errors.length)throw Error(errors.join(' '))
 const gpu=await p.evaluate(()=>{const gl=trial.renderer.getContext();return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
 console.log(gpu)
 const rows=[]

 await p.keyboard.press('m')
 await p.evaluate(()=>trial.start('hunt'))
 const folder=dir+'wolf-motion/'
 fs.mkdirSync(folder,{recursive:true})
 let end=0
 for(let frame=0;frame<1200;frame++){
  const result=await p.evaluate(()=>{
   const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
   const bearing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
   function play(s){
 const {p,foes,input}=s
 const f=foes.find(g=>g.hp)
 if(!f||s.phase==='recognition')return
 const d=distance(p,f)
 s.steer(bearing(p,f),d>2.12,true)
 if(s.bond&&!p.wolfCD&&!p.attack){input('bind');input('wolf')}
 if(p.meter>=100)input('power')
 if(f.wind&&f.action!=='bolt'&&f.wind<.25){
  if(f.wind<.11)input('guard')
  return
 }
 if(f.swing&&f.speed&&d<4){input('guard');return}
 if(d<3.3&&(!p.attack||p.attack.length-p.attack.t<.068)){input('slash');input('up')}
}
   // A player may opt into manual camera lock for this recording.
   if(!trial.state.p.lock&&trial.state.phase!=='recognition')trial.state.input('lock')
   play(trial.state)
   trial.advance(1/30,true)
   return trial.state.result
  })
  if(errors.length)throw Error(errors.join())
  await p.screenshot({path:folder+frame+'.jpg',quality:91})
  if(result){
   if(result!=='Victory')throw Error(result)
   if(++end===16){console.log('Victory',frame+1);break}
  }
 }
 if(!end)throw Error('Incomplete replay')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
