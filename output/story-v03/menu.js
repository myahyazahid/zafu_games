import {decode,chapters} from './chapters.js'
const $=id=>document.getElementById(id)
const crest=`<svg class="crest" viewBox="-80 -42 160 84" fill="none" stroke="currentColor" aria-hidden="true">
<path d="M0 39Q-30 14 0-28Q30 14 0 39ZM0 39Q-28 36-36-8Q-8 0 0 39ZM0 39Q28 36 36-8Q8 0 0 39ZM0 39Q-34 42-56 11Q-22 12 0 39ZM0 39Q34 42 56 11Q22 12 0 39Z" stroke-width="1.7"/>
<path fill="currentColor" d="M0-14Q2 6 10 9Q2 12 0 29Q-2 12-10 9Q-2 6 0-14M0-42L3-37L0-32L-3-37Z"/>
<path d="M-79 37H-34L-28 34M79 37H34L28 34M-25-7A26 26 0 0 1 25-7" stroke-dasharray="2 3"/></svg>`
const button=(id,text,cls='')=>`<button data-id="${id}" class="${cls}">${text}</button>`
const main=(id,text)=>button(id,text,'primary')
const panel=(title,body)=>`<section>${crest}<h2>${title}</h2>${body}</section>`
const back=main('back','Kembali')
const lines=items=>items.map(([name,value])=>`<div class="row">${name}<b>${value}</b></div>`).join('')
const controls=lines([
 ['Bergerak','W A S D'],['Jalan / sprint','X / C'],['Lompat / berguling','Spasi / Shift'],
 ['Kamera','Mouse / panah'],['Zoom','Roda mouse'],['Relief / altar','F / tahan F'],['Kunci / ganti simpul','Klik kanan / Tab'],
 ['Spirit Bloom','Klik kiri / J'],['Solar Lance','Tahan 1,2 dtk lalu lepas'],
 ['Wujud / melesat','E / Shift'],['Lompat roh','Spasi di jejak cakar'],['Akar pemulih','Q'],['Jeda / panduan','Esc / H']
])
const key='zafu.preferences.v1'
export function createMenu(game){
 const cover=$('cover'),view=$('view')
 let page,origin='home',session=false,ready=false,checkpoint=false,invalid=false,restoring=false
 const prefs={music:28,volume:76,ambience:70,sensitivity:50,quality:0,subtitles:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches}
 const saveKey='zafu.story.v2'
 let legacy=false,introStart
 try{
  let raw=localStorage.getItem(saveKey)
  if(raw===null){raw=localStorage.getItem('zafu.story.v1');legacy=raw!==null}
  if(raw!==null){
   try{checkpoint=decode(raw,legacy)}catch{invalid=true}
  }
 }catch{warn()}
 if(invalid)$('status').textContent='Simpanan tidak dapat dibaca.'
 function warn(){ $('status').textContent='Penyimpanan diblokir · Progres hanya di tab ini.' }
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
 const full=()=>document.fullscreenElement?'Keluar layar penuh':'Layar penuh'
 const pages={
  home:()=>`<div class="title">${crest}<h1>ZAFU</h1><div class="subtitle">WILD ODYSSEY</div>
   <nav>${session||checkpoint&&checkpoint.id!=='complete'?main('resume','Lanjut')+button('new','Mulai Lagi'):main('new',invalid||checkpoint?'Mulai Lagi':'Main')}
   ${button('settings','Pengaturan')}${button('guide','Panduan')}${button('credits','Kredit')}</nav></div>
   <small class="version">V0.3　 ◆　 ${checkpoint?chapters[checkpoint.id][0]+(legacy?" · Simpanan lama":""):"PRATINJAU"}</small>
   ${button('full','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>'+full()+'</span>','fullscreen')}`,
  load:()=>panel('Menyiapkan Aetheria','<progress max="4" value="0"></progress><p role="status">0%</p><p>Delapan bab · Aetheria</p>'+main('intro','Masuk')),
  error:()=>panel('Dunia gagal dimuat','<p>Pastikan WebGL 2 dan akselerasi grafis aktif di Chrome atau Edge.</p>'+main('retry','Coba Lagi')+button('home','Menu utama')),
  intro:()=>button('enter','Lewati　→','skip')+`<div class="caption">${prefs.subtitles?'<p>“Kau masih hidup.”</p>':''}${main('enter','Ikuti benih')}</div>`,
  lost:()=>panel('Tumbang','<p>Kembali ke tepi hutan dengan nyawa penuh.</p>'+main('retryForest','Ulangi')+button('home','Menu utama')),
  pause:()=>panel('Jeda',`<p>${$('goal').textContent}</p>`+main('resume','Lanjut')+button('new','Mulai Lagi')+button('settings','Pengaturan')+button('guide','Panduan')+button('home','Menu utama')),
  confirm:()=>panel('Mulai dari awal?','<p>Mulai delapan bab dari Desa Sunyi? Titik aman saat ini akan diganti.</p>'+main('back','Batal')+button('load','Mulai baru')),
  guide:()=>panel('Panduan','<p>Ikuti kristal emas. Tekan F di dekatnya. Saat tersesat, ikuti panah. Di hutan, pecahkan tiga simpul ungu dan hindari garis merah.</p>'+controls+back),
  credits:()=>panel('Kredit','<p>Desain dunia dan cerita<br><strong>Zafu Games</strong></p><p>Ilustrasi konsep<br><strong>OpenAI ImageGen</strong></p><p>Grafis 3D<br><strong>Three.js</strong></p><p>Model lingkungan · CC0<br><strong>Kenney · Nature Kit, Castle Kit, Graveyard Kit</strong></p><p>Rekaman suara · CC0<br><strong>Fission9, Joseph Sardin, Nox_Sound,<br>teadrinker, Anya_Media dan Bansemer</strong></p>'+back),
  settings:()=>panel('Pengaturan',slider('volume','Volume utama')+slider('music','Musik')+slider('ambience','Suara alam')+slider('sensitivity','Sensitivitas mouse')+
   '<label>Grafis<select name="quality">'+['Otomatis','Rendah','Tinggi'].map((q,i)=>`<option value="${i}" ${prefs.quality===i?'selected':''}>${q}</option>`).join('')+'</select></label>'+
   toggle('subtitles','Teks dialog')+toggle('motion','Animasi menu')+button('full',full())+back)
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
  new:()=>session||checkpoint||invalid?show('confirm'):load(),load:()=>load(),
  intro(){if(restoring)actions.enter();else{introStart=performance.now();show('intro')}},
  enter(btn){
   if(!restoring){invalid=false;$('status').textContent=''}
   session=true
   game.start(restoring,restoring?null:{skipped:btn.classList.contains('skip'),ms:performance.now()-introStart})
  },
  retryForest(){session=true;game.start(checkpoint)},
  resume:()=>session?game.resume():load(checkpoint),back:()=>show(origin),retry:()=>location.reload(),
  async full(){
   try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
   }catch{$('status').textContent='Layar penuh tidak tersedia. Coba F11.'}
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
   else if(['settings','guide','credits','confirm'].includes(page))actions.back()
   else if(page==='intro'||page==='load'&&ready)show(origin)
  }
  if(['ArrowDown','ArrowUp'].includes(e.code)){
   e.preventDefault()
   const buttons=[...view.querySelectorAll('button:enabled')]
   buttons.at((buttons.indexOf(document.activeElement)+(e.code==='ArrowDown'?1:-1))%buttons.length)?.focus()
  }
 })
 show('home')
 return {prefs,show,hide(){cover.hidden=true},ending(){
  session=false;origin='home';show('credits')
 },save(data){
  checkpoint={...data}
  try{
   localStorage.setItem(saveKey,JSON.stringify(checkpoint))
   legacy=false
   return true
  }catch{warn();return false}
 },lost(){session=false;show('lost')},pause(){show('pause')}}
}
