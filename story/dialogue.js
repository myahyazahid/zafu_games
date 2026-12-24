import lines from './film-lines.json'
import {bytesOf} from './bytes.js'
import {films} from './film-cues.js'

export const speech=id=>{
 const l=lines[id]
 return l.speaker+'  ·  '+l.text
}
const holdToSkip=.65
// Voices and captions of one chapter. Captions follow the game clock, so a missing or
// muted recording never holds up a scene. Pausing suspends the audio device, which stops
// a voice halfway and lets it continue on resume.
export function dialogue(caption,cue=()=>{}){
 const clips={}
 let audio,level,voice=null,silent=false,left=0,next='',talking=0,held=0,hadFilm=false
 const write=text=>{if(caption.textContent!==text)caption.textContent=text}
 function cut(){
  if(!voice)return
  const {src,gain}=voice;voice=null
  gain.gain.setTargetAtTime(0,audio.currentTime,.02)
  src.stop(audio.currentTime+.1)
 }
 function play(id,from=0,to=lines[id].seconds){
  talking=to-from
  cut()
  if(!audio||silent||!clips[id])return
  const src=audio.createBufferSource(),gain=audio.createGain()
  src.buffer=clips[id];src.connect(gain).connect(level)
  src.start(audio.currentTime,from,to-from+.12)
  const take=voice={src,gain}
  src.onended=()=>{if(voice===take)voice=null}
 }
 const bar=caption.getRootNode().querySelector('#skip i')
 function leaveFilm(){
  if(!hadFilm)return
  hadFilm=false;talking=held=left=0;cut();if(bar)bar.style.width=0
 }
 return {
  // Decode in the background. A line that is not ready yet is shown as text only.
  open(ctx,ids){
   if(audio)return
   audio=ctx;level=ctx.createGain();level.gain.value=.92;level.connect(ctx.destination)
   if(typeof filmVoices!=='undefined')for(const id of ids)if(filmVoices[id])
    ctx.decodeAudioData(bytesOf(filmVoices[id]).buffer).then(b=>{clips[id]=b}).catch(e=>console.error('Voice '+id,e))
  },
  get ready(){return Object.keys(clips)},
  get speaking(){return talking>0},
  get playing(){return !!voice},
  mute(on){silent=on;if(on)cut()},
  clear(){cut();left=talking=held=0;next='';hadFilm=false;write('');if(bar)bar.style.width=0},
  say(id){leaveFilm();next='';left=Math.max(2.38,lines[id].seconds+.8);write(speech(id));play(id)},
  // Hints wait until a spoken line has finished.
  note(text){leaveFilm();if(talking>0)next=text;else{left=2.38;write(text)}},
  tick(dt){
   leaveFilm()
   talking=Math.max(0,talking-dt)
   left-=dt
   if(next&&talking<=0){left=2.38;write(next);next=''}
   else if(left<=0)write('')
  },
  // Run the cues of a film between two moments of its clock.
  film(name,before,now){
   hadFilm=true
   talking=Math.max(0,talking-(now-before))
   let text=''
   for(const c of films[name].cues){
    if(before<c.at&&now>=c.at){
     if(c.line)play(c.line,c.from,c.to)
     if(c.sound)cue(c.sound,c.heavy)
    }
    if((c.line||c.note)&&now>=c.at&&now<c.until)text=c.line?lines[c.line].speaker+'  ·  '+(c.text||lines[c.line].text):c.note
   }
   write(text)
  },
  // True once Space has been held long enough. Enter skips at once in each chapter.
  skip(down,dt){
   held=down?held+dt:0
   if(bar)bar.style.width=Math.min(100,held/holdToSkip*100)+'%'
   if(held<holdToSkip)return false
   held=0;if(bar)bar.style.width=0
   return true
  }
 }
}
