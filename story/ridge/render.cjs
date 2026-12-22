const {chromium}=require('../../prototype/node_modules/playwright-core')
const fs=require('fs'),path=require('path'),{spawn}=require('child_process')
const {once}=require('events')
const shell=process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
;(async()=>{
 const b=await chromium.launch({executablePath:fs.existsSync(shell)?shell:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1160,height:500},offline:true})
 p.on('pageerror',e=>console.error(e))
 await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../../output/Ridge.html')).href)
 await p.waitForFunction(()=>!!window.shot)
 fs.mkdirSync('tmp/ridge',{recursive:true})
 fs.writeFileSync('tmp/ridge/audio.mp3',require('./sound.cjs'))
 const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-i','tmp/ridge/audio.mp3','-vf',"drawtext=fontfile='C\\:/Windows/Fonts/georgiai.ttf':text='Lyra? Where are you?':fontsize=24:fontcolor=white:borderw=2:bordercolor=black@0.55:x=(w-text_w)/2:y=h-59:enable='between(t,5.18,7.9)'",'-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-t','15','-movflags','+faststart','output/Zafu-Ridge.mp4'],{stdio:['pipe','ignore','inherit']})
 const end=once(proc,'close')
 for(let i=0;i<360;i++){
  const url=await p.evaluate(t=>window.shot(t),i/24)
  if(!proc.stdin.write(Buffer.from(url.split(',')[1],'base64')))await once(proc.stdin,'drain')
  if(i%72===0)console.log('frame',i)
 }
 proc.stdin.end()
 if((await end)[0])throw Error('encoding failed')
 }finally{await b.close()}
})()
