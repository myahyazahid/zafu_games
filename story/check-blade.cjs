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
 const bones=await p.evaluate(()=>{
  const t=trial
  t.start(true)
  const render=t.renderer.render
  let scene
  t.renderer.render=function(s,c){scene=s;return render.call(this,s,c)}
  t.advance(1/60)
  const guards=[],hooks=[]
  for(const role of ['stalker','raider','caster']){
   const unit=scene.getObjectByName('Ash '+role)
   unit.traverse(o=>{if(o.isSkinnedMesh)guards.push(o)})
   hooks.push(unit.getObjectByName(role+' weapon'))
  }
  if(guards.length!==3||!hooks.every(Boolean)||new Set(guards.map(g=>g.skeleton)).size!==3)throw Error('Missing guard or shared skeleton')
  let gap=0
  for(let i=0;i<100;i++){
   t.advance(1/60)
   guards.forEach((g,j)=>{
    const hand=g.skeleton.getBoneByName('handslotr').getWorldPosition(g.position.clone())
    gap=Math.max(gap,hand.distanceTo(hooks[j].getWorldPosition(g.position.clone())))
   })
  }
  t.renderer.render=render
  if(!(gap<.0001))throw Error('Grip drift '+gap)
  return {maxGripError:gap,bones:guards[0].skeleton.bones.length}
 })
 console.log(bones)
 for(const width of process.argv.includes('quick')?[1280]:[1280,1920]){
 await p.setViewportSize({width,height:width*9/16})
 for(const pack of [false,true]){
 for(const full of process.argv.includes('quick')?[true]:[false,true]){
 const row=await p.evaluate(async({pack,full})=>{
 const t=trial;t.start(pack);t.effects(full)
 const frames=[],gl=t.renderer.getContext(),pixel=new Uint8Array(4)
 let last=0
 for(let i=0;i<360;i++){
  const now=await new Promise(requestAnimationFrame)
  if(i>=60)frames.push(now-last)
  last=now
  const {p,foes,input}=t.state
  p.hp=100
  for(const f of foes)f.hp=f.max*.47
  if(i%14===0){input('slash');input('up')}
  if(i%120===80)input('jump')
  t.advance(1/60)
  if(i%10===0)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 }
 const {calls,triangles}=t.renderer.info.render
 return {width:t.renderer.domElement.width,pack,full,fps:+(frames.length*1000/frames.reduce((s,v)=>s+v)).toFixed(1),p95:+frames.sort((a,b)=>a-b)[Math.floor(frames.length*.95)].toFixed(1),calls,triangles}
 },{pack,full})
 rows.push(row);console.log(JSON.stringify(row))
 if(full&&width===1280){
 for(const shot of pack?['pack']:['sweep','cut','rim','air','guard','hit','cleave','leap']){
 await p.evaluate(({pack,shot})=>{
 const t=trial;t.start(pack)
 const {p,foes,input}=t.state
 if(shot==='cleave'||shot==='leap'){foes[0].seq=1;foes[0].enraged=shot==='leap'}
 if(shot==='rim'){p.z=10.6;foes[0].z=7.5;t.reduce(true)}
 for(let i=0;i<(shot==='guard'?73:shot==='hit'?92:shot==='cleave'||shot==='leap'?77:55);i++){if(!pack&&shot!=='guard'&&shot!=='hit'&&shot!=='cleave')foes[0].hp=480;if(i===31&&shot==='air')input('jump');if(i===46&&shot==='cut')input('slash');t.advance(1/60)}
 },{pack,shot})
 await p.screenshot({path:dir+shot+'.jpg'})
 }
 }
 }
 }
 }
 if(errors.length)throw Error(errors.join(' '))
 fs.writeFileSync(dir+'results-v07.json',JSON.stringify({gpu,bones,rows},null,2))
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
