const {chromium}=require('../../prototype/node_modules/playwright-core')
const fs=require('fs'),path=require('path')
const shell=process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
;(async()=>{
 const b=await chromium.launch({executablePath:fs.existsSync(shell)?shell:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:928,height:400},offline:true})
 p.on('pageerror',e=>console.log(e.message));p.on('console',e=>console.log(e.text().slice(0,250)))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../../output/Ridge.html')).href)
 await p.waitForFunction(()=>window.shot!==undefined,null,{timeout:15000})
 fs.mkdirSync('tmp/ridge',{recursive:true})
 for(let t of [1,4,6.8,8,14]){
 let url=await p.evaluate(t=>window.shot(t),t)
 fs.writeFileSync('tmp/ridge/'+t+'.jpg',Buffer.from(url.split(',')[1],'base64'))
 }
 await p.click('#intro')
 await p.waitForTimeout(650)
 console.log('playback',await p.inputValue('input'))
 await p.keyboard.press('Space')
 console.log('paused',await p.innerText('#play'))
 }finally{await b.close()}
})()
