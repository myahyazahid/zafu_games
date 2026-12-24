const {chromium}=require('../prototype/node_modules/playwright-core')
const build=require('./build-blade.cjs'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const file=build(true),dir='../tmp/5b1/'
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
 await p.evaluate(()=>trial.start('hunt'))
 const rig=await p.evaluate(()=>{
  const t=trial
  let wolf
  const render=t.renderer.render
  t.renderer.render=function(scene,cam){
   if(!wolf)scene.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton.getBoneByName('ForeLPaw'))wolf=o})
   render.call(this,scene,cam)
  }
  const stats={min:10,max:-10,lift:0,jaw:0,spine:0,shoulder:0}
  for(const pattern of [0,1,2]){
   t.start('hunt')
   const {p,foes}=t.state
   for(const f of foes){f.hp=0;f.dead=.8}
   t.advance(1/60)
   const f=foes[0];f.pattern=pattern
   if(pattern===1)f.z=2
   const get=name=>wolf.skeleton.getBoneByName(name)
   const paws=['ForeL','ForeR','HindL','HindR'].map(k=>get(k+'Paw'))
   const pos=wolf.position.clone()
   const rest=paws.map(o=>o.getWorldPosition(pos).y)
   for(let i=0;i<135;i++){
    t.advance(1/60)
    const h=Math.min(...paws.map((o,j)=>o.getWorldPosition(pos).y-rest[j]))
    if(!Number.isFinite(h))throw Error('Non-finite pose')
    stats.min=Math.min(stats.min,h)
    if(f.swing&&f.action==='pounce')stats.lift=Math.max(stats.lift,h)
    if(f.recover>.05&&f.recover<.22)stats.max=Math.max(stats.max,h)
    for(const [key,bone] of [['jaw','Jaw'],['spine','Chest'],['shoulder','ShoulderL']])stats[key]=Math.max(stats[key],get(bone).quaternion.angleTo(wolf.quaternion))
   }
  }
  t.renderer.render=render
  return {...stats,bones:wolf.skeleton.bones.length}
 })
 console.log(rig)
 if(rig.bones!==22||rig.min<-.045||rig.max>.045||rig.max===-10||rig.lift<.28||rig.jaw<.1||rig.spine<.1||rig.shoulder<.1)throw Error('Wolf pose regression')
 const shot=async name=>p.screenshot({path:dir+name+'.jpg',quality:85})
 for(const mode of ['caster','pounce','rake','charge','recognition','ally','flight','landing','contact','profile','bound']){
 await p.evaluate(mode=>{
  trial.start('hunt')
  const t=trial,s=t.state,{foes,p}=s
  const skip=()=>{for(const f of foes){f.hp=0;f.dead=.8};t.advance(1/60)}
  if(mode!=='caster'){
   skip()
   const f=foes[0]
   if(mode==='rake'||mode==='contact'){f.pattern=1;f.z=p.z-2}
   if(mode==='profile'||mode==='bound'){f.x=-5;f.z=1;f.yaw=Math.atan2(5,3);if(mode==='bound'){f.x=-2;f.z=3;f.pattern=2}}
   if(mode==='charge')f.pattern=2
   if(mode==='recognition'||mode==='ally'){
    f.hp=1;f.z=p.z-2;s.input('slash');s.input('up')
   }
  }
  for(let i=0;i<240;i++){
   t.advance(1/60)
   const f=foes[0]
   if(mode==='caster'&&foes[1]?.wind>.1&&foes[1].wind<.34)break
   if(mode==='recognition'&&s.recognition>1.35)break
   if(mode==='ally'&&s.bond&&f.wind)break
   if(mode==='bound'&&f.backstep>0&&f.backstep<.24)break
   if((mode==='flight'||mode==='profile')&&f.swing&&f.swing<f.span*.56)break
   if(mode==='landing'&&f.recover)break
   if(mode==='contact'&&f.swing&&f.swing<.28)break
   if(mode===f.action&&f.wind>0&&f.wind<.095)break
  }
  console.log(s.phase)
 },mode)
 await shot(mode)
 }
 if(process.argv.includes('perf')){
 const rows=[]
 for(const width of [1280,1920]){
 await p.setViewportSize({width,height:width*9/16})
 for(const phase of ['ambush','duel','flank']){
 const row=await p.evaluate(async phase=>{
 const t=trial;t.start('hunt');t.effects(true)
 const {p,foes,input}=t.state
 if(phase!=='ambush'){for(const f of foes){f.hp=0;f.dead=.8};t.advance(1/60)}
 if(phase==='flank'){
  foes[0].hp=1;foes[0].z=p.z-2;input('slash');input('up')
  for(let i=0;i<160;i++)t.advance(1/60)
 }
 if(t.state.phase!==phase)throw Error(t.state.phase)
 const frames=[],gl=t.renderer.getContext(),pixel=new Uint8Array(4)
 let last=0
 for(let i=0;i<360;i++){
  const now=await new Promise(requestAnimationFrame)
  if(i>=60)frames.push(now-last)
  last=now;p.hp=100
  for(const f of foes)f.hp=f.max
  if(i%25===0){input('slash');input('up')}
  if(i%140===0)input('wolf')
  t.advance(1/60)
  if(i%10===0)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 }
 const {calls,triangles}=t.renderer.info.render
 return {width:t.renderer.domElement.width,phase,fps:+(frames.length*1000/frames.reduce((s,v)=>s+v)).toFixed(1),p95:+frames.sort((a,b)=>a-b)[Math.floor(frames.length*.95)].toFixed(1),calls,triangles}
 },phase)
 rows.push(row);console.log(row)
 }
 }
 fs.writeFileSync(dir+'results.json',JSON.stringify({gpu,rig,rows},null,2))
 }
 if(errors.length)throw Error(errors.join())
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
