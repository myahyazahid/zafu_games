const {chromium}=require('../prototype/node_modules/playwright-core'),fs=require('fs'),path=require('path'),assert=require('assert')
process.chdir(__dirname)
;(async()=>{
 const shell=process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
 const browser=await chromium.launch({executablePath:fs.existsSync(shell)?shell:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await browser.newPage({offline:true,viewport:{width:1024,height:576}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,470))}})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.addInitScript(()=>{
  let time=0,frame,skip=false
  for(const name of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced']){
   const original=WebGL2RenderingContext.prototype[name]
   WebGL2RenderingContext.prototype[name]=function(...args){if(!skip)return original.apply(this,args)}
  }
  performance.now=()=>time
  window.requestAnimationFrame=cb=>{frame=cb;return 1}
  window.advance=n=>{for(let i=0;i<n;i++){skip=i<n-1;time+=100;frame(time)}}
 })
 await p.goto(require('url').pathToFileURL(path.resolve('../output/Zafu-Cinematic-V2.html')).href)
 await p.waitForSelector('#walk:visible',{timeout:60000})
 for(const [name,n] of [['river',1],['ridge',44],['face',26],['tower',110],['walk',3]]){
  if(name==='walk'){await p.evaluate(()=>document.querySelector('#walk').click());await p.keyboard.down('w')}
  await p.evaluate(n=>advance(n),n)
  await p.evaluate(()=>document.querySelector('footer').hidden=true)
  await p.screenshot({path:'../tmp/v2-'+name+'.jpg',quality:95})
  await p.evaluate(()=>document.querySelector('footer').hidden=false)
  console.log(name)
 }
 const paused=await p.evaluate(()=>{
  document.querySelector('#pause').click()
  advance(1)
  return document.querySelector('#pause').textContent
 })
 assert.equal(paused,'Resume')
 const again=await p.evaluate(()=>{
  document.querySelector('#walk').click()
  advance(1)
  return document.querySelector('#walk').textContent
 })
 assert.equal(again,'Explore')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
