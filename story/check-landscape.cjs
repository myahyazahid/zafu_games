// Capture the same views at a fixed time, without changing the release build.
const {chromium}=require('../prototype/node_modules/playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const build=require('./build.cjs')
const fixture=path.resolve('../tmp/landscape-check.html')
const testCode=`
window.preview=async()=>{
 await boot(()=>{})
 renderer.setAnimationLoop(null)
 canvas.requestPointerLock=()=>{}
 reset(checkpoint("village",1));playNow()
}
window.shot=(woods,lite)=>{
 low=lite;resize()
 reset(woods?checkpoint('ruins',6):checkpoint('village',1))
 pos.set(woods?-50:0,woods?5:6,woods?11:53)
 yaw=0;pitch=.13;time=3;noticeTime=-1
 tick(0)
 renderer.render(scene,cam)
 const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow)
 return {size:sun.shadow.map.width,triangles:renderer.info.render.triangles}
}`
;(async()=>{
 fs.mkdirSync(path.dirname(fixture),{recursive:true})
 fs.writeFileSync(fixture,(await build(testCode)).replace('<head>','<head><base href="'+pathToFileURL(path.resolve('release')+path.sep).href+'">'))
 const shell=process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
 const executablePath=process.env.BROWSER_EXE||(fs.existsSync(shell)?shell:'C:/Program Files/Google/Chrome/Application/chrome.exe')
 const browser=await chromium.launch({headless:true,executablePath,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  await page.goto(pathToFileURL(fixture).href)
  await page.evaluate(()=>preview())
  let high
  for(const [name,woods,lite] of [['forest',true,false],['forest-low',true,true],['plains',false,false]]){
   const stats=await page.evaluate(args=>shot(...args),[woods,lite])
   assert.equal(stats.size,lite?768:1536)
   if(name==='forest')high=stats.triangles
   if(lite)assert(stats.triangles<high)
   console.log(name,stats)
   await page.screenshot({path:path.resolve('../tmp/landscape-'+name+'.jpg'),quality:94})
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
