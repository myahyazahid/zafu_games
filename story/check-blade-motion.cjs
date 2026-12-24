const {chromium}=require('../prototype/node_modules/playwright-core')
const build=require('./build-blade.cjs'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const file=build(true),dir='../tmp/5a/'
async function run(){
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await p.goto(pathToFileURL(file).href)
 await p.waitForFunction(()=>window.trial!==undefined||document.querySelector('#sub').innerText!=='Preparing the eclipse…',null,{timeout:12000})
 if(errors.length)throw Error(errors.join(' '))
 const stats=await p.evaluate(()=>{
 const t=trial
 t.start(false)
 let scene
 const render=t.renderer.render
 t.renderer.render=function(s,c){scene=s;return render.call(this,s,c)}
 t.advance(0)
 const out=document.createElement('canvas');out.width=1200;out.height=1080
 const ctx=out.getContext('2d')
 const hero=scene.getObjectByName('HandR'),pelvis=scene.getObjectByName('Hips')
 const boss=scene.getObjectByName('GripR')
 const v=()=>hero.position.clone()
 const rel=(a,b)=>a.getWorldPosition(v()).sub(b.getWorldPosition(v())).toArray()
 const {p,foes,input}=t.state,f=foes[0]
 f.z=.8;f.cd=6
 const hands=[],bossHands=[],hips=[]
 function snap(frame){
  const c=t.renderer.domElement
  if(frame<6)ctx.drawImage(c,440,280,400,360,frame%3*400,Math.floor(frame/3)*360,400,360)
  else ctx.drawImage(c,280,60,720,580,(frame-6)*400,720,400,360)
 }
 if(scene.getObjectByName('Crystal Elemental Sword').parent!==hero)throw Error('Crystal grip not attached')
 for(let i=0;i<=19;i++){
  if(i===1){input('slash');input('up')}
  t.advance(1/60)
  if(i<16){hands.push(rel(hero,pelvis));hips.push(pelvis.getWorldPosition(v()).y)}
  if([0,4,7,9,12,16].includes(i))snap([0,4,7,9,12,16].indexOf(i))
 }
 for(let i=0;i<64;i++){
  if(i===0){f.wind=f.duration=.61;f.kind=0;p.inv=2}
  t.advance(1/60)
  bossHands.push(rel(boss,scene.getObjectByName('Pelvis')))
  if([18,37,43].includes(i))snap(6+[18,37,43].indexOf(i))
 }
 const contact=[]
 for(const enraged of [false,true]){
  t.start(false)
  const {foes,p}=t.state,g=foes[0]
  g.z=.8;g.seq=1;g.cd=.05;g.enraged=enraged
  const sword=scene.getObjectByName('Magma-Forged Hook Sword')
  let minTip=Infinity
  for(let k=0;k<66;k++){
   t.advance(1/60)
   const tip=sword.localToWorld(v().set(0,0,3.73))
   minTip=Math.min(minTip,tip.y)
  }
  if(!Number.isFinite(minTip)||p.hp!==81||minTip<-.04)throw Error('Cleave failed '+[enraged,p.hp,minTip])
  contact.push(minTip)
 }
 function span(points){
  return +Math.max(...points.flatMap(a=>points.map(b=>Math.hypot(...a.map((x,i)=>x-b[i]))))).toFixed(3)
 }
 return {contact,hero:span(hands),guardian:span(bossHands),hips:Math.max(...hips)-Math.min(...hips),jpg:out.toDataURL('image/jpeg',.9).split(',')[1]}
 })
 fs.writeFileSync(dir+'motion.jpg',Buffer.from(stats.jpg,'base64'))
 delete stats.jpg
 console.log(stats,errors)
 if(errors.length||stats.hips<.08||stats.hero<.78||stats.guardian<3.6)throw Error('Motion regression '+errors.join())
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
