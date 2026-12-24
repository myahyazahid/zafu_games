const {chromium}=require('../prototype/node_modules/playwright-core')
const build=require('./build-blade.cjs'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const file=build(true),dir='../tmp/5b2/'
async function run(){
 fs.mkdirSync(dir,{recursive:true})
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await p.goto(pathToFileURL(file).href)
 await p.waitForFunction(()=>window.trial!==undefined||document.querySelector('#sub').innerText!=='Preparing the eclipse…',null,{timeout:12000})
 if(errors.length)throw Error(errors.join(' '))
 const gpu=await p.evaluate(()=>{const gl=trial.renderer.getContext();return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
 console.log(gpu)
 const rows=[]

 await p.keyboard.press('m')
 for(const [name,id,seq,dur] of [['pack',-1,0,25],['archer',2,0,32],['axe',1,0,27],['warrior',0,0,24],['chop',1,1,22],['shot',2,0,40],['death',0,0,36]]){
 const stats=await p.evaluate(({id,seq,dur,name})=>{
  const t=trial;t.start(true)
  const {foes,p}=t.state
  if(id>=0)for(const f of foes){
   if(f.id!==id){f.hp=0;f.dead=1;continue}
   Object.assign(f,{cd:0,x:1.25,z:id===2?1:2.4,yaw:-.47,seq})
  }
  if(name==='death'){foes[0].hp=0;foes[0].flash=.11}
  for(let i=0;i<dur;i++)t.advance(1/60)
  return foes.map(f=>[f.role,f.action])
 },{id,seq,dur,name})
 console.log(name,stats)
 await p.screenshot({path:dir+name+'.jpg'})
 }
 if(errors.length)throw Error(errors.join())
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
