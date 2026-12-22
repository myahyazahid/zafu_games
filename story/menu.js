import {decode,notes} from './chapters.js'
import en from './en.json'
const $=id=>document.getElementById(id)
const crest=`<svg class="crest" viewBox="-80 -42 160 84" fill="none" stroke="currentColor" aria-hidden="true">
<path d="M0 39Q-30 14 0-28Q30 14 0 39ZM0 39Q-28 36-36-8Q-8 0 0 39ZM0 39Q28 36 36-8Q8 0 0 39ZM0 39Q-34 42-56 11Q-22 12 0 39ZM0 39Q34 42 56 11Q22 12 0 39Z" stroke-width="1.7"/>
<path fill="currentColor" d="M0-14Q2 6 10 9Q2 12 0 29Q-2 12-10 9Q-2 6 0-14M0-42L3-37L0-32L-3-37Z"/>
<path d="M-79 37H-34L-28 34M79 37H34L28 34M-25-7A26 26 0 0 1 25-7" stroke-dasharray="2 3"/></svg>`
const button=(id,text,cls='')=>`<button data-id="${id}" class="${cls}">${text}</button>`
const main=(id,text)=>button(id,text,'primary')
const panel=(title,body)=>`<section>${crest}<h2>${title}</h2>${body}</section>`
const back=main('back',en.back)
const lines=items=>items.map(([name,value])=>`<div class="row">${name}<b>${value}</b></div>`).join('')
const controls=lines(en.controls)
const key='zafu.preferences.v1'
export function createMenu(game){
 const cover=$('cover'),view=$('view')
 let page,origin='home',session=false,ready=false,checkpoint=false,invalid=false,restoring=false
 const prefs={voice:88,captions:true,music:28,volume:76,ambience:70,sensitivity:50,quality:0,subtitles:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches}
 const saveKey='zafu.story.v3'
 let legacy=false
 try{
  let raw=localStorage.getItem(saveKey)
  if(raw===null)legacy=['v1','v2'].some(v=>localStorage.getItem('zafu.story.'+v)!==null)
  if(raw!==null){
   try{checkpoint=decode(raw)}catch{invalid=true}
  }
 }catch{warn()}
 if(invalid)$('status').textContent=en.corrupt
 function warn(){ $('status').textContent=en.blocked }
 try{
  const data=JSON.parse(localStorage.getItem(key)||'{}')
  for(const k in prefs){
   const v=data[k]
   if(typeof v===typeof prefs[k]&&(typeof v==='boolean'||Number.isInteger(v)&&v>=(k==='sensitivity'?5:0)&&v<=(k==='quality'?2:100)))prefs[k]=v
  }
 }catch{warn()}
 game.graphics(prefs.quality)
 cover.classList.toggle('still',!prefs.motion)
 for(let i=0;i<42;i++){
  const dot=document.createElement('i')
  dot.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${Math.random()*12}s;animation-duration:${7+Math.random()*6}s`
  $('sparks').append(dot)
 }
 const slider=(id,label)=>`<label>${label}<input type="range" name="${id}" min="${id==='sensitivity'?5:0}" value="${prefs[id]}"><output>${prefs[id]}%</output></label>`
 const toggle=(id,label)=>`<label>${label}<input name="${id}" type="checkbox" ${prefs[id]?'checked':''}></label>`
 const full=()=>document.fullscreenElement?en.window:en.fullscreen
 const pages={
  home:()=>`<div class="title">${crest}<h1>${en.title.split(':')[0]}</h1><div class="subtitle">${en.title.split(': ')[1].toUpperCase()}</div>
   <nav>${session||checkpoint&&checkpoint.id!=='complete'?main('resume',en.resume)+button('new',en.restart):main('new',en.start)}
   ${button('settings',en.settings)}${button('guide',en.guide)}${button('credits',en.credits)}</nav></div>
   <small class="version">${legacy?en.legacy:en.version+(checkpoint?' · '+en.events[checkpoint.id]:'')}</small>
   ${button('full','<span>'+full()+'</span>','fullscreen')}`,
  load:()=>panel(en.loading,'<progress max="4" value="0"></progress><p role="status">0%</p><p>'+en.chapters+'</p>'+main('intro',en.enter)),
  error:()=>panel(en.error,'<p>'+en.webgl+'</p>'+main('retry',en.retry)+button('home',en.main)),
  lost:()=>panel(en.lost,'<p>'+en.retryHint+'</p>'+main('retryForest',en.retry)+button('home',en.main)),
  pause:()=>panel(en.pause,'<p>'+$('goal').textContent+'</p>'+main('resume',en.resume)+button('journal',en.journal)+button('new',en.restart)+button('settings',en.settings)+button('guide',en.guide)+button('home',en.main)),
  journal:()=>panel(en.journalTitle,(checkpoint&&notes(checkpoint).map(n=>'<p>'+n+'</p>').join('')||'<p>'+en.empty+'</p>')+back),
  confirm:()=>panel(en.confirm,'<p>'+(legacy?en.legacy:invalid?en.corrupt:en.replace)+'</p>'+main('back',en.cancel)+button('load',en.start)),
  guide:()=>panel(en.guide,'<p>'+en.help+'</p>'+controls+back),
  credits:()=>panel(en.credits,[en.team,en.art,en.graphics,en.voices,en.models,en.sounds].map((label,i)=>'<p>'+label+'<br><strong>'+en.creditValues[i]+'</strong></p>').join('')+back),
  settings:()=>panel(en.settings,['volume','voice','music','ambience','sensitivity'].map(k=>slider(k,en[k])).join('')+
   '<label>'+en.quality+'<select name="quality">'+en.levels.map((q,i)=>`<option value="${i}" ${prefs.quality===i?'selected':''}>${q}</option>`).join('')+'</select></label>'+
   toggle('subtitles',en.subs)+toggle('captions',en.caps)+toggle('motion',en.motion)+button('full',full())+back)
 }
 function show(next){
  if(page==='pause'||page==='home')origin=page
  page=next
  cover.dataset.page=page
  view.innerHTML=pages[page]()
  if(page==='load')view.querySelector('button').disabled=true
  else view.querySelector('button.primary')?.focus({preventScroll:true})
 }
 async function load(saved=false){
  restoring=saved
  show('load')
  const progress=n=>{
   view.querySelector('progress').value=n
   view.querySelector('p').textContent=n*25+'%'
  }
  try{
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   if(!ready)await game.boot(progress)
   ready=true
   progress(4)
   const enter=view.querySelector('button')
   enter.disabled=false
   enter.focus()
  }catch(err){console.error(err);show('error')}
 }
 const actions={
  new:()=>session||checkpoint||invalid||legacy?show('confirm'):load(),load:()=>load(),
  intro(){
   if(!restoring){invalid=false;$('status').textContent=''}
   session=true;game.start(restoring)
  },
  retryForest(){session=true;game.start(checkpoint)},
  resume:()=>session?game.resume():load(checkpoint),back:()=>show(origin),retry:()=>location.reload(),
  async full(){
   try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
   }catch{$('status').textContent=en.fsError}
  }
 }
 document.addEventListener('fullscreenchange',()=>{
  const b=view.querySelector('[data-id="full"]')
  if(b)(b.querySelector('span')||b).textContent=full()
 })
 view.onclick=e=>{
  const id=e.target.closest('button')?.dataset.id
  if(id)actions[id]?actions[id](e.target.closest('button')):show(id)
 }
 view.oninput=({target:t})=>{
  prefs[t.name]=t.type==='checkbox'?t.checked:Number(t.value)
  if(t.type==='range')t.nextElementSibling.textContent=t.value+'%'
  if(t.name==='quality')game.graphics(prefs.quality)
  cover.classList.toggle('still',!prefs.motion)
  try{localStorage.setItem(key,JSON.stringify(prefs))}catch{warn()}
 }
 window.addEventListener('keydown',e=>{
  if(cover.hidden||e.repeat||e.target.matches('select,input')&&e.code!=='Escape')return
  if(e.code==='Escape'){
   e.stopImmediatePropagation()
   if(page==='pause')game.resume()
   else if(['settings','guide','credits','confirm','journal'].includes(page))actions.back()
   else if(page==='load'&&ready)show(origin)
  }
  if(['ArrowDown','ArrowUp'].includes(e.code)){
   e.preventDefault()
   const buttons=[...view.querySelectorAll('button:enabled')]
   buttons.at((buttons.indexOf(document.activeElement)+(e.code==='ArrowDown'?1:-1))%buttons.length)?.focus()
  }
 })
 show('home')
 return {prefs,show,hide(){cover.hidden=true},ending(){
  session=false;show('credits');origin='home'
 },save(data){
  checkpoint={...data}
  try{
   localStorage.setItem(saveKey,JSON.stringify(checkpoint))
   legacy=false
   return true
  }catch{warn();return false}
 },lost(){session=false;show('lost')},pause(){show('pause')}}
}
