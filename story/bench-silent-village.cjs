const {chromium}=require('../prototype/node_modules/playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const file=require('path').resolve(__dirname,'../output/builds/silent-village-v11.html')
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await p.goto(require('url').pathToFileURL(file).href)
 const run=fn=>p.evaluate(fn)

 await p.locator('button').first().click()
 assert.equal(await run(()=>!!window.qa),false)
 await p.keyboard.down('c');await p.keyboard.down('w')
 await run(()=>{window.frames5=[];let last;function f(t){if(last)frames5.push(t-last);last=t;requestAnimationFrame(f)}requestAnimationFrame(f)})
 await p.waitForFunction(()=>document.querySelector('#title').textContent==='Mountain Pass',null,{timeout:12500})
 await p.keyboard.up('w');await p.keyboard.up('c')
 console.log(await run(()=>{
  const samples=frames5.slice(4),sum=samples.reduce((a,b)=>a+b)
  return {fps:samples.length*1000/sum,p95:samples.sort((a,b)=>a-b)[Math.floor(.95*samples.length)],width:document.querySelector('canvas').width,save:localStorage.getItem('zafu.chapter.v5.village.1')}
 }))
 await p.reload()
 await p.getByText('Continue · Mountain Pass',{exact:true}).click()
 await p.waitForFunction(()=>document.querySelector('#title').textContent==='Mountain Pass')
 await p.keyboard.press('Escape')
 await p.getByText('Resume',{exact:true}).waitFor({timeout:2000})
 console.log('Production checkpoint restored and paused')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
