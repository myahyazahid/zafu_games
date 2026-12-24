const {chromium}=require('../prototype/node_modules/playwright-core')
const build=require('./build-blade.cjs'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const path=require('path'),dir=path.resolve(__dirname,'../tmp/5a')
async function review(){
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:960,height:540}})
 const file=build(true)
 const folder=path.join(dir,'v05')
 fs.mkdirSync(folder,{recursive:true})
 await p.goto(pathToFileURL(file).href)
 await p.waitForFunction(()=>window.trial!==undefined,null,{timeout:10000})
 await p.evaluate(()=>{
  const t=trial;t.start(false)
  const {p,foes}=t.state
  foes[0].z=.45
  foes[0].cd=2.07
 })
 for(let i=0;i<420;i++){
  const jpg=await p.evaluate(i=>{
   const {state,renderer}=trial
   const {p,input}=state
   if(i===300){trial.start(false);const f=trial.state.foes[0];f.seq=1;f.z=.45;f.enraged=true;f.hp=480;f.cd=.38}
   const press=()=>{input('slash');input('up')}
   if(i===22||i===238)press()
   if(i<128&&p.attack&&p.attack.i<4&&!p.buffer&&p.attack.length-p.attack.t<.08)press()
   trial.advance(1/60)
   return renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
  },i)
  fs.writeFileSync(path.join(folder,i+'.jpg'),Buffer.from(jpg,'base64'))
 }
 }finally{await b.close()}
}
review().catch(e=>{console.error(e);process.exitCode=1})
