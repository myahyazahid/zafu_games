// Exercise the bundled HTML on a manual clock and log real Web Audio starts.
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const dir=path.join(__dirname,'../tmp/wk-audio')
const record=process.argv.includes('--record')
const fps=record?30:12
const bank=Object.fromEntries(fs.readdirSync(__dirname+'/sounds').filter(n=>n.endsWith('.ogg')).map(n=>[fs.readFileSync(__dirname+'/sounds/'+n).toString('base64').slice(0,256),n.slice(0,-4)]))
;(async()=>{
 const shell=process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
 const b=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXE||(fs.existsSync(shell)?shell:'C:/Program Files/Google/Chrome/Application/chrome.exe'),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 fs.mkdirSync(dir+'/frames',{recursive:true})
 try{
 const p=await b.newPage({viewport:record?{width:1024,height:576}:{width:384,height:216}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(({bank,fps,record})=>{
  let at=100,frame=0
  window.calls=[];window.loaded=0;window.loopStops=[]
  const stop=AudioBufferSourceNode.prototype.stop
  AudioBufferSourceNode.prototype.stop=function(...args){
   if(this.loop)window.loopStops.push(names.get(this.buffer))
   return stop.apply(this,args)
  }
  const decode=AudioContext.prototype.decodeAudioData,start=AudioBufferSourceNode.prototype.start,connect=AudioNode.prototype.connect
  const names=new WeakMap(),links=new WeakMap()
  AudioNode.prototype.connect=function(to,...a){links.set(this,to);return connect.call(this,to,...a)}
  AudioContext.prototype.decodeAudioData=async function(bytes){
   const name=bank[btoa(String.fromCharCode(...new Uint8Array(bytes,0,192)))]
   const buf=await decode.call(this,bytes)
   names.set(buf,name);window.loaded++;return buf
  }
  AudioBufferSourceNode.prototype.start=function(...a){
   const vol=links.get(this),pan=links.get(vol)?.pan?.value||0
   window.calls.push([frame,names.get(this.buffer),this.playbackRate.value,vol.gain.value,pan,this.loop])
   return start.apply(this,a)
  }
  performance.now=()=>at
  window.requestAnimationFrame=cb=>{window.drawGame=cb;return 1}
  window.step=k=>{
   frame=k;at+=1000/fps;window.drawGame(at)
   if(record&&k>=0)return document.querySelector('#game').toDataURL('image/jpeg',.95).split(',')[1]
  }
 },{bank,fps,record})
 await p.goto(pathToFileURL(__dirname+'/index.html').href)
 await p.waitForFunction(()=>!document.querySelector('#play').disabled,null,{polling:100,timeout:15000})
 await p.evaluate(()=>document.querySelector('#play').click())
 await p.waitForFunction(n=>loaded===n,Object.keys(bank).length,{polling:100,timeout:10000})
 for(let i=0;i<3;i++)await p.evaluate(()=>window.step(-1))
 const at=t=>Math.round(t*fps)
 for(let k=0;k<fps*10;k++){
  if(k===at(.3)){await p.keyboard.down('x');await p.keyboard.down('w')}
  if(k===at(2.9))await p.keyboard.up('x')
  if(k===at(3.7))await p.keyboard.down('ArrowRight')
  if(k===at(4.24))await p.keyboard.up('ArrowRight')
  if(k===at(4.9))await p.keyboard.down('c')
  if(k===at(5.3))await p.keyboard.down('ArrowRight')
  if(k===at(5.97))await p.keyboard.up('ArrowRight')
  if(k===at(6.4)||k===at(8.47))await p.keyboard.press('Space')
  if(k===at(7.4))await p.keyboard.up('c')
  if(k===at(7.92))await p.keyboard.up('w')
  const data=await p.evaluate(k=>window.step(k),k)
  if(record)fs.writeFileSync(dir+'/frames/'+String(k).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
 }
 const all=await p.evaluate(()=>calls)
 const ambient=([,n])=>/^(wind|leaves|bird)/.test(n)
 const events=all.filter(e=>!ambient(e)).map(e=>e.slice(0,5))
 assert.deepEqual(all.filter(e=>e[5]).map(e=>e[1]).sort(),['leaves','wind'])
 assert.equal(all.filter(e=>e[1].startsWith('bird')).length,1)
 console.table(events.map(([k,n,r,g,pan])=>[k,n,Math.sign(pan)]))
 fs.writeFileSync(dir+'/calls-'+fps+'.json',JSON.stringify(events))
 assert.equal(events.filter(e=>e[1].startsWith('leap')).length,2)
 assert.equal(events.filter(e=>e[1].startsWith('land')).length,2)
 for(const name of ['walk','run','sprint']){
  const seq=events.filter(e=>e[1].startsWith(name))
  assert(seq.length>=4)
  for(let i=1;i<seq.length;i++)assert.notEqual(seq[i][1],seq[i-1][1])
 }
 const steps=events.filter(e=>e[0]<at(6.4))
 for(let i=1;i<steps.length;i++){
  assert(steps[i][4]*steps[i-1][4]<0)
  assert(steps[i][0]-steps[i-1][0]>=Math.floor(.225*fps))
 }
 for(const time of [6.4,8.47]){
  const sounds=events.filter(e=>e[0]>=at(time)&&e[0]<at(time+.9))
  assert.equal(sounds.length,2)
  assert(sounds[0][1].startsWith('leap')&&sounds[1][1].startsWith('land'))
  assert(Math.abs((sounds[1][0]-at(time)+1)/fps-(23/30-(time===6.4?.045:0)))<=1/fps+.001)
 }
 assert(!events.some(e=>e[0]>=at(7.92)&&e[0]<at(8.47)))
 await p.keyboard.press('h')
 await p.evaluate(()=>{document.querySelector('#sound').click();document.querySelector('#play').click()})
 await p.keyboard.down('w')
 for(let i=0;i<fps;i++)await p.evaluate(()=>window.step(-1))
 assert.equal(await p.evaluate(()=>calls.length),all.length)
 assert.deepEqual(await p.evaluate(()=>loopStops.sort()),['leaves','wind'])
 // Switch the main sound back on while keeping the environment muted.
 await p.keyboard.press('h')
 await p.evaluate(()=>{
  document.querySelector('#sound').click()
  document.querySelector('#nature').click()
  document.querySelector('#nature').click()
  document.querySelector('#play').click()
 })
 await p.keyboard.up('w');await p.keyboard.down('w')
 for(let i=0;i<fps;i++)await p.evaluate(()=>window.step(-1))
 const dry=await p.evaluate(n=>calls.slice(n),all.length)
 assert(dry.some(e=>e[1].startsWith('run'))&&!dry.some(ambient))
 await p.keyboard.press('h')
 await p.evaluate(()=>{document.querySelector('#nature').click();document.querySelector('#play').click()})
 await p.evaluate(()=>window.step(-1))
 await p.keyboard.press('r');await p.evaluate(()=>window.step(-1))
 assert.equal(await p.evaluate(()=>calls.filter(e=>e[5]).length),4)
 assert.deepEqual(errors,[])
 console.log('PASS',fps,'FPS',events.length,'sounds')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
