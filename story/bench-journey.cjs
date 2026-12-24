const build=require('./build-journey.cjs'),{chromium}=require('../prototype/node_modules/playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const file=build()
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await p.goto(require('url').pathToFileURL(file).href)
 const run=fn=>p.evaluate(fn)
 const shot=async name=>p.screenshot({path:'../tmp/5c/'+name+'.jpg',quality:85})
 await p.waitForSelector('button')
 console.log(await run(()=>{
  const gl=document.querySelector('canvas').getContext('webgl2')
  return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 }))
 for(const [area,progress] of [[0,0],[1,1],[5,9],[6,11]]){
  await p.evaluate(v=>localStorage.setItem('zafu.journey.5c.v1',JSON.stringify(v)),{version:1,progress,area})
  await p.reload()
  await p.locator('button').first().click()
  await p.keyboard.down('w')
  await p.waitForTimeout(440)
  const result=await run(async()=>{
   const samples=[],gl=document.querySelector('canvas').getContext('webgl2'),pixel=new Uint8Array(4)
   let start=performance.now(),last=start
   while(last-start<3200){
    const now=await new Promise(requestAnimationFrame)
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    samples.push(now-last);last=now
    if(document.querySelector('#hint span').textContent.startsWith('F ·'))dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF'}))
   }
   const c=document.querySelector('canvas')
   return [c.width,c.height,Math.round(samples.length*1000/(last-start)),samples.sort((a,b)=>a-b)[Math.floor(samples.length*.95)],document.querySelector('#hint span').textContent]
  })
  await p.keyboard.up('w')
  console.log(area,result)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
