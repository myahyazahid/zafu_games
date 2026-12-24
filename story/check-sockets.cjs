const {chromium}=require('../prototype/node_modules/playwright-core')
const build=require('./build-blade.cjs'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const file=build(true),dir='../tmp/5b2/'
async function run(){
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
const results=await p.evaluate(()=>{
 const t=trial,render=t.renderer.render
 let scene
 t.renderer.render=function(s,c){scene=s;return render.call(this,s,c)}
 let rows=[]
 for(const [id,seq] of [[0,0],[0,1],[0,2],[1,0],[1,1],[2,0]]){
  t.start(true)
  const {foes,p}=t.state
  for(const f of foes){
   if(f.id!==id){f.hp=0;f.dead=1;continue}
   Object.assign(f,{cd:0,x:0,z:2.1,yaw:0,seq})
  }
  let f=foes[id],samples=[]
  for(let i=0;i<58;i++){
   t.advance(1/60)
   const w=scene.getObjectByName(f.role+' weapon'),v=w.position.clone()
   if(!f.swing||samples.length)continue
   w.localToWorld(v.set(0,id===2?0:1,id===2?1:0))
   const start=w.getWorldPosition(w.position.clone())
   samples.push([i,+(v.x).toFixed(2),+(v.y).toFixed(2),+(v.z-f.z).toFixed(2),+(v.z-start.z).toFixed(2)])
  }
  rows.push([id,seq,samples[0]])
 }
 return rows
})
 console.log(results)
 for(const [id,seq,sample] of results){
  if(!sample||!sample.every(Number.isFinite)||sample[3]<.8||id===2&&sample[4]<.84)throw Error('Check weapon '+[id,seq])
 }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
