const {chromium}=require('../prototype/node_modules/playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const shell=process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
 const executablePath=process.env.BROWSER_EXE||(require('node:fs').existsSync(shell)?shell:'C:/Program Files/Google/Chrome/Application/chrome.exe')
 const b=await chromium.launch(process.env.ZAFU_GPU==='1'?{headless:true,channel:'chrome',args:['--enable-gpu','--use-angle=d3d11']}:{headless:true,executablePath,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,200))})
 p.setDefaultTimeout(60000)
 const click=id=>console.log(id)||p.locator('[data-id='+id+']').first().click()
 const shot=name=>p.screenshot({path:__dirname+'/../tmp/story-'+name+'.jpg'})
 const screen=id=>p.waitForSelector('#cover[data-page='+id+']')
 const esc=()=>p.keyboard.press('Escape')
 const report=require('./size-report.json')
 const requested=[]
 p.on('request',r=>{if(r.url().startsWith('file:'))requested.push(r.url().split('/release/')[1])})
 const url=pathToFileURL(__dirname+'/release/index.html').href
 await p.addInitScript(()=>{
  HTMLCanvasElement.prototype.requestPointerLock=()=>{}
  window.heard=[]
  document.addEventListener('playing',()=>{},true)
  const original=HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play=function(){
   const result=original.call(this)
   result.then(()=>heard.push(this.duration),()=>{})
   return result
  }
 })
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('zafu.story.v3')))
 await p.goto(url)
 await p.evaluate(()=>{for(const n of [1,2])localStorage.setItem('zafu.story.v'+n,'old'+n)})
 await p.reload()
 assert.match(await p.innerText('.version'),/Earlier story/)
 await click('new');await click('back')
 assert.equal(await read(),null)
 await click('settings');await shot('settings');await click('back')
 requested.length=0
 await p.setViewportSize({width:960,height:540})
 await p.reload()
 await shot('title')
 await click('new');await click('load');await click('intro')
 await p.waitForFunction(()=>document.querySelector('#subtitle').textContent.includes('Lyra ·'))
 await shot('opening')
 await esc();await screen('pause')
 await click('resume')
 await p.waitForSelector('#hud')
 await shot('game')
 const durations=await p.evaluate(()=>heard)
 assert(durations.some(n=>n>1&&n<2.1)&&durations.some(n=>n>2.1),JSON.stringify(durations))
 assert.deepEqual(requested.sort(),report.files.filter(f=>f.initial).map(f=>f.file).sort())
 assert.equal((await read()).step,1)
 console.log('Cold startup bytes',report.totals.startup,'voice durations',durations)
 await p.reload();await click('resume');await click('intro');await p.waitForSelector('#hud')
 await esc();await click('journal');await click('back')
 await click('new');await click('back')
 assert.equal((await read()).step,1)
 await p.evaluate(()=>localStorage.setItem('zafu.story.v3','bad'))
 await p.reload();await click('new');await click('back')
 assert.equal(await p.evaluate(()=>localStorage.getItem('zafu.story.v3')),'bad')
 await p.evaluate(()=>{
  window.AudioContext=undefined
  HTMLMediaElement.prototype.play=()=>Promise.reject(Error('muted'))
 })
 await click('new');await click('load');await click('intro')
 await p.waitForFunction(()=>document.querySelector('#subtitle').textContent.includes('Lyra ·'))
 await p.keyboard.down('Space');await p.waitForSelector('#hud');await p.keyboard.up('Space')
 assert.deepEqual(await p.evaluate(()=>[1,2].map(n=>localStorage.getItem('zafu.story.v'+n))),['old1','old2'])
 assert.equal((await read()).step,1)
 assert.deepEqual(errors,[])
 console.log('English UI, legacy isolation, corrupted data, disabled audio and skip OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


