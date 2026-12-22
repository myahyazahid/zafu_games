import {readGuardian} from './guardian.js'
import {readLyra} from './prison.js'
import en from './en.json'
import scenes from './scenes.json'

window.zafuPacks={}
const pending=new Map()
export function loadPack(name){
 if(!pending.has(name)){
  const tag=document.createElement('script')
  tag.src=CHAPTER_URLS[name]
  pending.set(name,new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>tag.onerror(),15000)
   tag.onerror=()=>{clearTimeout(timer);pending.delete(name);tag.remove();reject(Error(name))}
   tag.onload=()=>{
    clearTimeout(timer)
    const pack=window.zafuPacks[name]
    if(!pack||scenes.some(s=>s.chapter===name&&!pack[s.id]?.length))return tag.onerror()
    if(name==='prison')readLyra(pack).then(()=>resolve(pack),tag.onerror)
    else if(name==='guardian')readGuardian(pack).then(()=>resolve(pack),tag.onerror)
    else resolve(pack)
   }
   document.head.append(tag)
  }))
 }
 return pending.get(name)
}
const el=id=>document.getElementById(id)
export function cinema(prefs,sound,done){
 let clip=null,voice=null,skip=0,paused=false
 const box=el('film'),pic=el('picture'),ink=el('ink'),text=el('subtitle')
 function stop(){
  voice?.pause();voice=null
  sound.duck(false)
 }
 function line(value){if(text.textContent!==value)text.textContent=value}
 function playVoice(item,n){
  stop()
  if(!window.Audio||!item.pack.voices?.[n]){item.failed=true;return}
  const a=voice=new Audio('data:audio/ogg;base64,'+item.pack.voices[n])
  const missing=()=>{if(voice===a){item.failed=true;stop()}}
  a.volume=prefs.voice/100
  a.onerror=missing
  a.onended=()=>{if(voice===a)stop()}
  sound.duck(true)
  a.play().catch(missing)
 }
 function start(id){
  cancel()
  const item=clip={...scenes.find(s=>s.id===id),t:0,voiceIndex:-1,image:-1}
  box.classList.toggle('eclipse',id==='CS07')
  box.hidden=false;pic.style.opacity=0
  box.style.backgroundColor='transparent'
  el('slate').textContent=en.scenes[id].title
  el('slate').style.opacity=id==='CS02'?0:1
  line(en.prep)
  const ready=item.chapter==='mirror'&&!window.zafuPacks.prison?.actor?Promise.all([loadPack('prison'),loadPack('mirror')]).then(p=>p[1]):loadPack(item.chapter)
  ready.then(pack=>{
   if(item!==clip)return
   item.pack=pack;item.images=pack[id];line('')
  }).catch(()=>{if(item===clip){item.error=true;line(en.retryPack)}})
 }
 function cancel(){
  stop();box.classList.remove('lastEye');ink.classList.remove('glimpse');ink.style.filter="";box.classList.remove('eclipse');box.hidden=true;clip=null;skip=0;paused=false;line('')
  el('skip').querySelector('progress').value=0
 }
 function tick(dt,held){
  const c=clip
  if(!c||paused)return
  skip=held?skip+dt:0
  el('skip').querySelector('progress').value=skip
  if(c.pack)c.t+=dt
  if(skip>=.65||c.t>=c.s){
   const id=c.id
   const skipped=skip>=.65
   cancel();done(id,skipped);return
  }
  if(!c.pack)return
  const opening=c.id==='CS01',t=c.t,u=t/c.s,script=en.scenes[c.id]
  if(opening)box.style.backgroundColor=t>=3&&t<12?'#090b11':'transparent'
  if(c.id==='CS03'||c.id==='CS04'){
   const gift=c.id==='CS04',start=gift?7.8:2.5
   el('slate').style.opacity=Math.max(0,1-t)
   if(t>=start&&c.voiceIndex<0){c.voiceIndex=gift?1:0;playVoice(c,c.voiceIndex)}
   if(gift&&t>=5.1&&!c.bell){c.bell=true;sound.chime()}
   if(!gift&&t>=.7&&!c.call){c.call=true;sound.whistle()}
   const speaking=t>=start&&t<start+(gift?3.65:3)
   line(speaking&&(prefs.subtitles||c.failed||!prefs.voice)?script.lines[0]:prefs.captions&&(gift?t>=start&&t<start+3.1:t<2.35)?script.caption:'')
   return
  }
  if(c.chapter==='escape'){
   const span=c.id==='CS12',blink=c.id==='CS14'
   const n=span?t>=2&&t<4.95?0:-1:blink?-1:t>=6&&t<9.65?1:t>=11&&t<14.3?2:-1
   if(n>=0&&n!==c.voiceIndex){c.voiceIndex=n;playVoice(c,n)}
   for(const at of span?[.9,2.8]:blink?[2.6]:[16,16.75]){
    if(t<at||c[at])continue
    c[at]=true
    if(span)sound.play('land',.86)
    else if(blink)sound.growl()
    else sound.whistle()
   }
   if(blink||!span&&t>10){
    if(c.image<0){c.image=0;ink.style.backgroundImage='url(data:image/webp;base64,'+c.images[0]+')'}
    if(blink){
     box.classList.add('lastEye')
     box.style.backgroundColor='#080610'
     // The source painting already contains the eclipse. Cover it with the
     // opposite eye except for one short beat, preserving the original panel.
     ink.classList.toggle('glimpse',t>2.56&&t<3.04)
     pic.style.opacity=Math.min(1,t*2,Math.max(0,(3.8-t)*1.6))
     ink.style.transform=prefs.motion?'scale('+(1.02+t*.052)+')':'none'
    }else{
     pic.style.opacity=Math.min(1,t-10,25-t)
     ink.style.transform=prefs.motion?'scale('+(1+.006*(t-10))+')':'none'
    }
   }
   const slate=el('slate')
   if(blink)slate.textContent=en.title
   slate.style.opacity=blink?Math.max(0,Math.min(1,(t-4)*1.7,(7-t)*2)):Math.max(0,1-t*.6)
   const soundCue=span?t>5&&t<8:blink?t>2.5&&t<4:t>15.85&&t<18.5
   line(n>=0&&(prefs.subtitles||!prefs.voice||c.failed)?script.lines[span?0:n-1]:prefs.captions&&soundCue?script.caption:'')
   return
  }
  if(c.id==='CS10'||c.id==='CS11'){
   const memory=c.id==='CS11',start=memory?2:5
   if(t>=start&&c.voiceIndex<0){c.voiceIndex=memory?2:0;playVoice(c,c.voiceIndex)}
   for(const at of (memory?[9,11]:[7,11]))if(t>=at&&!c[at]){
    c[at]=true
    if(memory)sound.whistle()
    else sound.play('land',1)
   }
   el('slate').style.opacity=Math.max(0,1-t*.6)
   if(memory&&t>5){
    ink.style.backgroundImage='url(data:image/webp;base64,'+c.images[0]+')'
    pic.style.opacity=Math.min(1,t-5,15-t)
    ink.style.transform=prefs.motion?'scale('+(1+.08*u)+')':'none'
    ink.style.filter='brightness('+(1+.52*Math.max(0,1-3*Math.min(Math.abs(t-9),Math.abs(t-11))))+')'
   }
   line(t>=start&&t<start+3.6&&(prefs.subtitles||!prefs.voice||c.failed)?script.lines[0]:prefs.captions&&t>8.6&&t<13?script.caption:'')
   return
  }
  if(c.id==='CS08'||c.id==='CS09'){
   const memory=c.id==='CS09'
   const starts=memory?[2,10,18,26]:[8.9,14.8],ends=memory?[7.8,13.9,22.3,30.2]:[12.9,18.6]
   const n=starts.findLastIndex(v=>t>=v)
   if(n>=0&&n!==c.voiceIndex){c.voiceIndex=n;playVoice(c,n+(memory?2:0))}
   if(!c.bell&&t>=(memory?14:2)){c.bell=true;sound.chime()}
   el('slate').style.opacity=Math.max(0,1-.54*t)
   if(memory){
    const frame=+(t>=16)
    if(frame!==c.image){c.image=frame;ink.style.backgroundImage='url(data:image/webp;base64,'+c.images[frame]+')'}
    pic.style.opacity=Math.min(1,t,Math.abs(16-t)*2,35-t)
    ink.style.transform=prefs.motion?'scale('+(1.02+.009*(t-frame*16))+')':'none'
    el('ash').style.transform=prefs.motion?'translateY('+(-14*u)+'%)':'none'
   }
   line(n>=0&&t<ends[n]&&(prefs.subtitles||c.failed||!prefs.voice)?script.lines[n]:prefs.captions&&(memory?t>14&&t<16:t>2&&t<5)?script.caption:'')
   return
  }
  if(c.id==='CS06'||c.id==='CS07'){
   const cell=c.id==='CS06',starts=cell?[1.6,5.4,10.25]:[.32,3.22]
   const n=starts.findLastIndex(v=>t>=v)
   el('slate').style.opacity=Math.max(0,1-t*2)
   if(n>=0&&n!==c.voiceIndex){c.voiceIndex=n;playVoice(c,n+(cell?0:3))}
   if(t>=(cell?13.2:2.68)&&!c.fall){c.fall=true;if(cell)sound.play('land',.7);else sound.heartbeat()}
   const speaking=n>=0&&t<starts[n]+(cell?[2.6,3.54,2.8]:[2.55,4.75])[n]
   line(speaking&&(prefs.subtitles||c.failed||!prefs.voice)?script.lines[n]:prefs.captions&&(cell?t>13&&t<16:t>2.5&&t<3.22)?script.caption:'')
   return
  }
  if(c.id==='CS05'){
   el('slate').style.opacity=Math.max(0,1-t)
   if(t>=1.2&&!c.click){c.click=true;sound.play('land',.75)}
   if(t>=6.3&&!c.flash){c.flash=true;sound.chime()}
   if(t>=8&&c.voiceIndex<0){c.voiceIndex=1;playVoice(c,1)}
   line(t>=8&&t<11.2&&(prefs.subtitles||c.failed||!prefs.voice)?script.lines[0]:prefs.captions&&t>=1&&t<3?script.caption:'')
   return
  }
  if(c.id==='CS02'){
   el('slate').style.opacity=0
   if(t>=7.65&&!c.shut){sound.play('land',.7);c.shut=true}
   line(t<4.3?en.events.doorNote:t<7.65?script.lines[0]:prefs.captions?script.caption:'')
   return
  }
  if(opening&&t<3&&c.beat!==Math.floor(t/1.22)){c.beat=Math.floor(t/1.22);sound.heartbeat()}
  const frame=opening?Number(t>=6):Math.floor(u*c.images.length)
  if(c.image!==frame){
   c.image=frame
   ink.style.backgroundImage='url(data:image/webp;base64,'+c.images[frame]+')'
  }
  const fade=opening?Math.min(1,Math.max(0,(t-2.45)/.55),Math.max(0,(15-t)/3)):Math.min(1,t*3,(c.s-t)*3)
  pic.style.opacity=fade
  ink.style.transform=prefs.motion?'scale('+(1.01+.09*u)+')':'none'
  el('ash').style.transform=prefs.motion?'translateY('+(-12*u)+'%)':'none'
  el('slate').style.opacity=Math.max(0,Math.min(1,3-t))
  let caption=''
  if(opening){
   const n=t>=14?1:t>=3?0:-1
   if(n!==c.voiceIndex){c.voiceIndex=n;playVoice(c,n)}
   if(t<2.9&&prefs.captions)caption=script.caption
   if(n>=0&&(prefs.subtitles||c.failed||!prefs.voice)&&t<(n===0?5.45:16.75))caption=script.lines[n]
  }else if(script.lines.length&&prefs.subtitles){
   caption=script.lines[Math.floor(u*script.lines.length)]
  }else if(prefs.captions)caption=script.caption
  line(caption)
 }
 return {start,cancel,tick,guardianVoice(n){const pack=window.zafuPacks.guardian;if(pack)playVoice({pack},n)},ritualVoice(){const pack=window.zafuPacks.mirror;if(pack)playVoice({pack},6)},cutVoice(){const pack=window.zafuPacks.prison;if(pack)playVoice({pack},5)},labVoice(){const pack=window.zafuPacks.ruins;if(pack)playVoice({pack},0)},get active(){return !!clip},
  get time(){return clip?.t||0},
  retry(){if(clip?.error)start(clip.id)},
  pause(){paused=true;skip=0;voice?.pause();box.hidden=true},
  resume(){
   paused=false;box.hidden=!clip
   if(voice){sound.duck(true);voice.volume=prefs.voice/100;voice.play().catch(()=>{if(clip)clip.failed=true;stop()})}
  }}
}
