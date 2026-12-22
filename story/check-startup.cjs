const {chromium}=require('../prototype/node_modules/playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const shell=process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
 const executablePath=process.env.BROWSER_EXE||(require('node:fs').existsSync(shell)?shell:'C:/Program Files/Google/Chrome/Application/chrome.exe')
 const b=await chromium.launch(process.env.ZAFU_GPU==='1'?{headless:!process.env.HEADED,channel:'chrome',args:['--enable-gpu','--use-angle=d3d11']}:{headless:true,executablePath,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
 const report=require('./size-report.json')
 const allowed=new Set(report.files.map(f=>f.file))
 const served=[]
 const server=http.createServer((req,res)=>{
  const file=req.url.slice(1)
  if(!allowed.has(file)){res.writeHead(404).end();return}
  served.push(file)
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':'text/html')
  res.setHeader('Cache-Control','no-store')
  fs.createReadStream(path.join(__dirname,'release',file)).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 try{
  const p=await b.newPage({viewport:{width:960,height:540}})
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:30,downloadThroughput:2500000,uploadThroughput:500000})
  // Act as soon as the controls are ready. No tester wait is included.
  await p.addInitScript(()=>{
   HTMLCanvasElement.prototype.requestPointerLock=()=>{}
   window.phases={}
   const poll=setInterval(()=>{
    if(document.querySelector('#hud:not([hidden])')){
     window.startup=performance.now();clearInterval(poll);return
    }
    const button=document.querySelector('[data-id=new], [data-id=intro]:enabled')
    if(button)phases[button.dataset.id]??=Math.round(performance.now())
    if(document.querySelector('#film:not([hidden])'))phases.film??=Math.round(performance.now())
    if(button&&!document.querySelector('#cover').hidden)button.click()
    if(document.querySelector('#film:not([hidden])'))window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))
   },16)
  })
  await p.goto('http://127.0.0.1:'+server.address().port+'/index.html')
  await p.waitForFunction(()=>window.startup>0)
  const ms=await p.evaluate(()=>startup)
  const totals=await p.evaluate(()=>performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource')).filter(r=>!r.name.endsWith('favicon.ico')).reduce((a,r)=>[a[0]+r.decodedBodySize,a[1]+r.transferSize],[0,0]))
  const device=await p.evaluate(()=>{
   const gl=document.querySelector('canvas').getContext('webgl2')
   const info=gl.getExtension('WEBGL_debug_renderer_info')
   return info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unknown'
  })
  const phases=await p.evaluate(()=>({...window.phases,downloads:performance.getEntriesByType('resource').map(r=>Math.round(r.responseEnd))}))
  console.log({ms,totals,served,device,phases})
  if(process.env.ZAFU_GPU==='1')assert(!/unknown|swiftshader|llvmpipe|basic render/i.test(device))
  assert.deepEqual(served.sort(),report.files.filter(f=>f.initial).map(f=>f.file).sort())
  assert.equal(totals[0],report.totals.startup)
  assert(ms<=10000,'Cold start exceeded 10 seconds on this device')
 }finally{server.close()}
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
