const {chromium}=require('../prototype/node_modules/playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const shell=process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
 const executablePath=process.env.BROWSER_EXE||(require('node:fs').existsSync(shell)?shell:'C:/Program Files/Google/Chrome/Application/chrome.exe')
 const b=await chromium.launch({headless:true,executablePath,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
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
 await p.goto(pathToFileURL(__dirname+'/index.html').href)
 await shot('home')
 await click('settings')
 await p.locator('[name=volume]').press('Home')
 await shot('settings')
 await p.reload()
 await click('settings')
 assert.equal(await p.locator('[name=volume]').inputValue(),'0')
 await click('back')
 await click('credits');await esc()
 await click('guide');await click('back')
 await p.setViewportSize({width:720,height:405});await click('new');await click('intro');await shot('intro')
 await click('enter');await p.waitForSelector('#hud')
 await p.waitForSelector('#hud')
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('zafu.story.v2')))
 assert.equal((await read()).id,'village')
 await esc();await screen('pause')
 await click('settings');await click('back');await screen('pause')
 await click('home');await click('new');await click('back');await screen('home')
 await click('resume');await p.keyboard.press('h');await screen('guide')
 await esc();await screen('pause')
 const seed=async(v2,v1)=>{
  await p.evaluate(([v2,v1])=>{
   localStorage.removeItem('zafu.story.v2')
   if(v2)localStorage.setItem('zafu.story.v2',v2)
   localStorage.setItem('zafu.story.v1',JSON.stringify({version:1,id:v1}))
  },[v2,v1])
  await p.reload()
 }
 for(const old of ['gate','altar','arena']){
  await seed(null,old)
  await click('resume');await click('intro');await p.waitForSelector('#hud')
  assert.deepEqual(await read(),{id:old==='gate'?'ruins':old,version:2,step:+(old==='gate'),remembered:false})
  assert.equal(await p.locator('#powers').isVisible(),old!=='gate')
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('zafu.story.v1')).id),old)
 }
 await esc();await click('new');await click('back')
 assert.equal((await read()).id,'arena')
 await click('new');await click('load');await click('intro');await click('enter')
 assert.equal((await read()).id,'village')
 await p.reload();await click('resume');await click('intro')
 assert.equal((await read()).id,'village')
 for(const bad of ['{bad','{"version":2,"id":"arena","step":9,"remembered":false}']){
  await seed(bad,'arena')
  assert.equal(await p.locator('[data-id=resume]').count(),0)
  await click('new');await screen('confirm');await click('back')
  assert.equal(await p.evaluate(()=>localStorage.getItem('zafu.story.v2')),bad)
 }
 await click('new');await click('load');await click('intro');await click('enter')
 assert.equal((await read()).id,'village')
 assert.deepEqual(errors,[])
 console.log('Menu, v1 migrations, priority, restart and corrupt data OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


