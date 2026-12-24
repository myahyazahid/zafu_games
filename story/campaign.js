import * as T from 'three'
import {freshSkins} from './fresh-skins.js'
import {campaignSave,chapters,full} from './campaign-save.mjs'
import village from './silent-village.js'
import forest from './whispering-forest.js'
import ruins from './forbidden-ruins.js'
import prison from './the-prisoner.js'
import mirror from './mirror-hall.js'
import guardian from './hollow-guardian.js'
import escape from './the-escape.js'
import {carry,ends} from './threshold-route.mjs'
import {pace,breathe} from './pace.js'
import {label,toggle} from './screen.js'

const mounts=[village,forest,ruins,prison,mirror,guardian,escape]
// Shown while the next place is built. The names are the passages from the PRD.
const passages=['','Beyond the Mountain Pass','Through Misty Canyon','Down the Temple Stairway','Along the Ancient Corridor','Past the Eclipse Gate','Across the Broken Altar']
const el=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
const renderer=freshSkins(new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'}))
let storage
try{storage=localStorage}catch{storage={getItem(){throw Error('denied')},setItem(){throw Error('denied')}}}
const db=campaignSave(storage)
const shared={quality:1,muted:false}
let live=null,index=-1,busy=false,titled=true
// The next place, built and warmed while the current one is still played.
let spare=null,job=null,drawn=false
const {render,setSize}=renderer
renderer.render=(scene,camera)=>{
 // Building a place ends with a draw. Only the place on screen may use the canvas.
 if(spare&&scene===spare.chapter?.scene)return
 drawn=true;render.call(renderer,scene,camera)
}
// Setting the same size again would still clear the canvas.
renderer.setSize=(w,h,style)=>{
 if(canvas.width!==Math.floor(w)||canvas.height!==Math.floor(h))setSize.call(renderer,w,h,style)
}
const pause=ms=>new Promise(r=>setTimeout(r,ms))
const painted=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))

// Movement keys survive the crossing. Each chapter ignores key repeats, so without this
// the player would stop until they pressed W again.
const held=new Set(),travel=['KeyW','KeyA','KeyS','KeyD','KeyC']
addEventListener('keydown',e=>{
 if(travel.includes(e.code))held.add(e.code)
 // The place behind the title or curtain must not react. Buttons keep their default keys.
 if(titled||busy)e.stopImmediatePropagation()
},true)
addEventListener('keyup',e=>held.delete(e.code),true)
addEventListener('blur',()=>held.clear())

// Every chapter opens its own device through one fader. Closing it ends all of its loops.
class Bus extends AudioContext{
 constructor(){
  super()
  this.fader=this.createGain();this.fader.connect(super.destination)
 }
 get destination(){return this.fader||super.destination}
 // Leaving a place can close the device while it is still waking, sleeping or decoding.
 // The browser rejects those calls. Nothing is left to play, so they end quietly.
 gone(e){if(!this.ended)throw e}
 // A place left on foot fades out after the next one has already started.
 close(){this.ended=true;if(this.fading)setTimeout(()=>super.close(),500);else return super.close()}
 suspend(){return super.suspend().catch(e=>this.gone(e))}
 resume(){return super.resume().catch(e=>this.gone(e))}
 decodeAudioData(...a){return super.decodeAudioData(...a).catch(e=>{this.gone(e);return new Promise(()=>{})})}
 fade(){this.fading=true;this.fader.gain.setTargetAtTime(0,this.currentTime,.12)}
}

async function release(scene){
 const seen=new Set(),things=[]
 const free=o=>{if(o&&!seen.has(o)){seen.add(o);o.dispose?.()}}
 scene.traverse(o=>things.push(o))
 for(const o of things){
  await breathe()
  free(o.geometry);free(o.skeleton)
  // Instanced meshes, lights with shadow maps and the planar mirror own GPU buffers too.
  free(o)
  for(const m of [o.material,o.customDepthMaterial].flat())if(m){
   for(const v of Object.values(m))if(v?.isTexture)free(v)
   // Patched shaders hold textures that the material itself does not list, such as the bark.
   for(const u of Object.values(renderer.properties.get(m).uniforms||{}))if(u?.value?.isTexture)free(u.value)
   free(m)
  }
 }
 scene.clear()
 renderer.renderLists.dispose()
}

// A chapter listens on the page itself. Two may exist for a while, but only one is connected.
const wires=[[window,'onkeydown','onkeyup','onmouseup','onblur','onresize'],[document,'onpointerlockchange'],[canvas,'onmousedown','onmousemove','oncontextmenu']]
const wired=()=>wires.map(([o,...names])=>names.map(n=>o[n]))
const connect=all=>wires.forEach(([o,...names],i)=>names.forEach((n,j)=>{o[n]=all?.[i][j]??null}))
// Do something with one chapter and leave the page connected as it was.
function aside(work){
 const before=wired()
 try{return work()}finally{connect(before)}
}

async function unmount(){
 if(!live)return
 const old=live
 live=null;old.open=false;old.chapter.stop()
 document.body.classList.remove('film','rescue')
 await release(old.chapter.scene)
}
async function drop(){
 if(!spare)return
 const old=spare
 spare=null;old.open=false
 try{await old.chapter.ready}catch{}
 aside(()=>old.chapter.stop())
 await release(old.chapter.scene)
}

function build(i){
 const {id}=chapters[i],page=document.createElement('div')
 page.innerHTML=pages[id].body
 page.querySelector('main').hidden=true
 globalThis.castData=casts[id]
 globalThis.foeData=foes[id]
 const entry={i,page,open:true,bus:null}
 const host={
  campaign:true,renderer,page,store:db.slot(i),
  get quality(){return shared.quality},set quality(v){shared.quality=v},
  get muted(){return shared.muted},set muted(v){shared.muted=v},
  audio:()=>entry.bus=new Bus(),
  frame(fn){
   if(!entry.open)return
   if(entry===live)requestAnimationFrame(t=>step(entry,fn,t))
   else entry.next=fn
  },
  warm:(scene,camera)=>warm(scene,camera,entry===live),
  // Asked on every step past the finish line. Zafu keeps walking until the next place is ready.
  open(){
   if(!spare||spare.i!==i+1||spare.done)return true
   pace.rush=true
   return (entry.waited=(entry.waited||0)+1)>220
  },
  leave(view){if(entry.open)cross(i+1,view);return true},
  title(){title();return true},
  options(option,mode){option(label(),toggle);option(mode==='pause'?'Save and quit to title':'Back to title',title)}
 }
 entry.make=()=>{entry.chapter=mounts[i](host);return entry.chapter.ready}
 return entry
}
function show(entry){
 live=entry;index=entry.i
 el('chapter-style').textContent=pages[chapters[index].id].style
 el('chapter').replaceChildren(entry.page)
 renderer.shadowMap.autoUpdate=true
 document.body.classList.remove('film','rescue')
}
async function mount(i){
 pace.rush=true
 await Promise.all([unmount(),drop()])
 const entry=build(i)
 show(entry)
 await entry.make()
 if(TEST_BUILD)entry.qa=window.qa
}

function step(entry,fn,t){
 if(!entry.open)return
 // Warming draws into the same canvas, so the place on screen must paint over it right away.
 if(drawn&&job){const work=job;job=null;work()}
 drawn=false
 fn(t)
 // The picture is only readable in the task that drew it.
 const leave=entry.leaving
 if(leave){entry.leaving=null;leave(t)}
 else if(entry===live&&!(entry.count=(entry.count||0)+1&15))watch()
}
// Start on the next place once the way to it is free, or when its passage is close.
function watch(){
 if(spare||busy||titled||!ends[index]||!live.chapter.playing)return
 const v=live.chapter.view(),d=Math.hypot(v.x-ends[index].x,v.z-ends[index].z)
 if(v.calm&&d<62||d<26)prepare(index+1)
}
async function prepare(i){
 pace.busy++;pace.rush=false
 const entry=spare=build(i)
 try{
  const ready=aside(()=>{
   const r=entry.make();entry.wires=wired();return r
  })
  await ready
  if(TEST_BUILD){entry.qa=window.qa;window.qa=live?.qa}
  entry.done=true
 }catch(e){console.error(e);if(spare===entry)spare=null}
 pace.busy--
}
// Hand shaders, pictures and shapes to the graphics card in small portions.
const canvasTurn=work=>new Promise((done,fail)=>{
 job=()=>{try{work();done()}catch(e){fail(e)}}
 // Nobody paints over it while the old place is held as a picture.
 if(pace.held)requestAnimationFrame(()=>{if(job){const w=job;job=null;w()}})
})
async function warm(scene,camera,all){
 const things=[],mats=new Map(),maps=new Set()
 scene.traverse(o=>{
  if(!o.geometry||!o.material)return
  things.push(o)
  for(const m of [o.material].flat())mats.set(m.uuid+!!o.isInstancedMesh+!!o.isSkinnedMesh+o.receiveShadow,[o,m])
 })
 if(all)renderer.compile(scene,camera)
 else{
  for(const [o] of mats.values()){renderer.compile(o,camera,scene);await breathe()}
  for(const [,m] of mats.values()){
   for(let k=0;k<400&&!pace.rush&&renderer.properties.get(m).currentProgram?.isReady()===false;k++)await new Promise(r=>requestAnimationFrame(r))
   for(const v of Object.values(m))if(v?.isTexture)maps.add(v)
   for(const u of Object.values(renderer.properties.get(m).uniforms||{}))if(u?.value?.isTexture)maps.add(u.value)
  }
  for(const t of maps){
   if(t.isRenderTargetTexture||!t.image)continue
   await t.image.decode?.().catch(()=>{})
   await breathe();renderer.initTexture(t)
  }
 }
 // Shapes reach the card when they are first drawn. Draw them a few at a time in one pixel.
 const eye=camera.clone(),size=renderer.getViewport(new T.Vector4()),lights=[]
 eye.layers.set(31)
 scene.traverse(o=>{if(o.isLight){o.layers.enable(31);if(o.shadow)lights.push(o)}})
 for(let at=0;at<things.length;){
  const part=[]
  for(let n=0;at<things.length&&(all||!part.length||n<26000&&part.length<14);at++){
   const g=things[at].geometry;n+=(g.attributes.position?.count||0)+(things[at].count||0)*16;part.push(things[at])
  }
  const paint=()=>{
   const undo=[]
   for(const o of part){
    undo.push([o,'frustumCulled',o.frustumCulled]);o.frustumCulled=false
    if(o.isInstancedMesh&&!o.count){undo.push([o,'count',0]);o.count=1}
    o.layers.enable(31)
    for(let q=o;q;q=q.parent)if(!q.visible){undo.push([q,'visible',false]);q.visible=true}
   }
   for(const l of lights)if(l.castShadow)l.shadow.needsUpdate=true
   renderer.setViewport(0,0,1,1)
   try{render.call(renderer,scene,eye)}finally{
    renderer.setViewport(size)
    for(const [o,k,v] of undo.reverse())o[k]=v
    for(const o of part)o.layers.disable(31)
   }
  }
  if(all)paint()
  else await canvasTurn(paint)
 }
 for(const l of lights)l.shadow.needsUpdate=true
}
// Walk straight into the finished place, within the frame that drew the last step of the old one.
function swap(view,t){
 const old=live,entry=spare,captured=document.pointerLockElement===canvas
 spare=null
 old.bus?.fade();old.open=false;old.chapter.stop()
 show(entry);connect(entry.wires)
 if(TEST_BUILD)window.qa=entry.qa
 if(view)entry.chapter.stand(carry(index-1,view))
 window.onresize?.()
 // One idle turn sets the clock of the new place, so its first step is not a long one.
 const idle=entry.next;entry.next=null
 live=null;idle(t-16);live=entry
 arrive(captured)
 const first=entry.next;entry.next=null
 first(t)
 announce(index)
 pace.busy++;pace.rush=false
 release(old.chapter.scene).finally(()=>pace.busy--)
}
function announce(i){
 el('curtain').classList.remove('quiet');el('curtain').classList.add('clear')
 curtain(true,i)
 const mine=live
 setTimeout(()=>{if(live===mine&&!busy)curtain(false,i)},2300)
}

// If the next place is not ready in time, the last picture of the old one drifts forward
// until it is, then dissolves. There is no black screen. The name stays a moment longer.
const still=el('still')
function keep(){
 still.width=canvas.width;still.height=canvas.height
 // A bitmap in main memory shows up even when the graphics process is busy loading.
 still.getContext('2d',{willReadFrequently:true}).drawImage(canvas,0,0)
 still.className='on'
}
function curtain(on,i=index){
 el('passage').textContent=passages[i]||''
 el('chapter-name').textContent=chapters[i].name
 el('chapter-number').textContent='CHAPTER '+(i+1)
 el('curtain').classList.toggle('on',on)
}
function failed(i,play){
 el('retry').hidden=false
 el('retry').onclick=()=>{el('retry').hidden=true;enter(i,play)}
}
async function enter(i,play,walking=false,view=null){
 const captured=document.pointerLockElement===canvas
 busy=true
 el('curtain').classList.toggle('quiet',!play)
 el('curtain').classList.toggle('clear',walking)
 curtain(true,i)
 // Loading blocks the page, so the picture must be on screen before it starts.
 await pause(walking?90:480)
 await painted()
 try{
  if(walking&&spare?.i===i){
   // Almost finished. Let it use every millisecond while the picture is up.
   const entry=spare
   pace.rush=pace.held=true
   if(job)requestAnimationFrame(()=>{const w=job;job=null;w?.()})
   await entry.chapter.ready
   await painted()
   if(!entry.done)throw Error('The next place did not load')
   await unmount();spare=null
   show(entry);connect(entry.wires);window.onresize?.()
   if(TEST_BUILD)window.qa=entry.qa
   const next=entry.next;entry.next=null;requestAnimationFrame(t=>step(entry,next,t))
  }else await mount(i)
 }catch(e){console.error(e);await drop();await unmount();failed(i,play);return}
 finally{pace.held=false}
 if(view)live.chapter.stand(carry(i-1,view))
 else ache()
 await painted()
 busy=false
 if(play)arrive(captured)
 // The first frames of a place also upload its textures. Keep them behind the picture.
 if(walking)await painted()
 still.className=still.className&&'on gone'
 if(!walking||el('chapter').querySelector('main').hidden===false)curtain(false,i)
 else{
  const mine=live
  setTimeout(()=>{if(live===mine&&!busy)curtain(false,i)},1500)
 }
}
// A story continued before the first checkpoint of a chapter keeps the wounds it came in with.
function ache(){
 const v=db.current
 if(v&&live&&v.chapter===index&&!v.checkpoint&&v.hp<full&&index>0&&index<4)live.chapter.stand({...live.chapter.view(),hp:v.hp})
}
function cross(i,view){
 if(busy)return
 if(i<4&&view)db.wounded(view.hp)
 if(spare?.i===i&&spare.done)live.leaving=t=>swap(view,t)
 else{live.bus?.fade();live.leaving=keep;enter(i,true,true,view)}
}
// Walking through a passage keeps the mouse captured. If the player let go of it, or left
// the window while the next place loaded, wait on the pause menu instead of starting.
function arrive(captured){
 begin()
 if(!document.hasFocus()||captured&&document.pointerLockElement!==canvas)live.chapter.menu('pause')
}
function begin(){
 titled=false;live.used=true;el('cover').hidden=true
 live.chapter.resume()
 for(const k of held)live.chapter.keys.add(k)
}

function button(label,action){
 const b=document.createElement('button')
 // Until the next frame a clicked button keeps the focus. Space in play must not press it again.
 b.textContent=label;b.onclick=()=>{if(titled&&!busy)action()}
 el('choices').append(b)
}
function title(view=''){
 if(!busy)el('curtain').classList.remove('on')
 titled=true;document.exitPointerLock?.()
 if(live){el('chapter').querySelector('main').hidden=true;el('chapter').querySelector('#hud').hidden=true}
 document.body.classList.remove('film','rescue')
 el('cover').hidden=false;el('choices').replaceChildren();el('sources').hidden=view!=='credits'
 const v=db.current
 const note=el('note')
 if(view==='confirm'){
  note.textContent='This replaces your campaign progress.'
  button('Cancel',()=>title());button('Replace and start over',restart)
  return
 }
 if(view==='credits'){
  note.textContent='Zafu, Lyra and the gray wolf thank you for playing.'
  button('Back',()=>title());return
 }
 note.textContent=db.broken?'The campaign save is damaged. It stays untouched until you start a new story.':
  db.session?'Storage is blocked. Progress lasts until this page closes.':
  v?.completed?'Story complete   ◆   The ridge is safe.':
  v?'Chapter '+(v.chapter+1)+'  ◆  '+chapters[v.chapter].name+(v.checkpoint?'  ◆  '+v.checkpoint:''):
  'Lyra is gone. The road to the pass is burning.'
 if(v&&!v.completed)button('Continue',()=>{
  if(index===v.chapter&&live){live.chapter.enter();ache();begin()}else enter(v.chapter,true)
 })
 button('New story',()=>v||db.broken?title('confirm'):restart())
 button(label(),toggle)
 button('Credits',()=>title('credits'))
}
function restart(){
 // The village behind a first title screen is already the right one.
 const ready=!db.current&&index===0&&live&&!live.used
 db.reset()
 if(ready)begin()
 else enter(0,true)
}

el('sources').innerHTML=[...new Set(Object.values(pages).flatMap(p=>p.credits))].join('<br>')
if(TEST_BUILD)window.campaign={db,renderer,enter,cross,title,held,prepare,
 get index(){return index},get busy(){return busy},get titled(){return titled},get live(){return live},get spare(){return spare}}
title()
enter(db.current?.chapter??0,false)
