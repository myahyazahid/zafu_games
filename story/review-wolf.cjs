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
 const folder=dir+'profile/'
 fs.mkdirSync(folder,{recursive:true})
 for(const pattern of [0,1,2]){
  await p.evaluate(pattern=>{
   const t=trial;t.start('hunt')
   for(const f of t.state.foes)f.hp=0
   t.advance(1/60)
   const f=t.state.foes[0],p=t.state.p
   p.x=0;p.z=2;f.x=0;f.z=pattern===1?0:-4;f.yaw=0;f.pattern=pattern
   t.reduce(true)
   if(!t.original)t.original=t.renderer.render
   t.renderer.render=function(scene,cam){
    cam.position.set(7.65,1.7,pattern===1?1:-.65)
    cam.lookAt(0,1.16,pattern===1?1:-.65)
    cam.fov=pattern===1?32:44;cam.updateProjectionMatrix()
    t.original.call(this,scene,cam)
   }
  },pattern)
  for(let i=0;i<(pattern===1?115:156);i++){
   const jpg=await p.evaluate(()=>{
    trial.advance(1/60)
    return trial.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]
   })
   fs.writeFileSync(folder+(pattern*156+i-(pattern===2?41:0))+'.jpg',Buffer.from(jpg,'base64'))
  }
 }
 if(errors.length)throw Error(errors.join())
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
