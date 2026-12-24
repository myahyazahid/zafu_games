const clips=/*BANK*/
const favKey='zafu.amvs.review.v2'
let fav=new Set()
try{fav=new Set(JSON.parse(localStorage.getItem(favKey)||'[]'))}catch{}
const rows=[]
function loadClip(r,raw){
 const str=atob(raw?r.raw:r.clean)
 const buf=new Uint8Array(str.length)
 for(let i=0;i<str.length;i++)buf[i]=str.charCodeAt(i)
 return ctx.decodeAudioData(buf.buffer)
}
function refresh(){
 const q=$('search').value.toLowerCase()
 let count=0
 for(const {row,r,num,star} of rows){
  const saved=fav.has(num)
  star.textContent=saved?'★':'☆'
  star.setAttribute('aria-pressed',saved)
  row.hidden=($('only').checked&&!saved)||!((num+' '+r.title).toLowerCase().includes(q))
  if(!row.hidden)count++
 }
 $('chosen').textContent=count+' clips  ·  Favorites '+([...fav].sort().join(', ')||'—')
}
for(const r of clips){
 const num=r.file.slice(0,2),title=num+'　'+r.title
 const row=document.createElement('div');row.className='row'
 const name=document.createElement('span');name.textContent=title
 const meta=document.createElement('div');meta.className='detail'
 meta.textContent=r.start+'–'+r.end+' s  ·  '+(r.gain>0?'+':'')+r.gain+' dB'+(r.layered?'  ·  Layered':'')
 name.append(meta);row.append(name)
 function add(text,action){
  const b=document.createElement('button');b.textContent=text;b.onclick=action;row.append(b);return b
 }
 const clean=add('▶ Clean',()=>play(clean,title+' · Clean',()=>loadClip(r,false)))
 const raw=add('▶ Original',()=>play(raw,title+' · Original',()=>loadClip(r,true)))
 const star=add('☆',()=>{
  if(fav.has(num))fav.delete(num);else fav.add(num)
  try{localStorage.setItem(favKey,JSON.stringify([...fav]))}catch{}
  refresh()
 })
 star.setAttribute('aria-label','Favorite '+title)
 rows.push({row,r,num,star,clean});$('clips').append(row)
}
$('only').onchange=$('search').oninput=()=>{stop();refresh()}
$('all').onclick=()=>{
 const queue=rows.filter(o=>!o.row.hidden)
 function next(){
  const o=queue.shift()
  if(o)play(o.clean,o.num+' · '+o.r.title,()=>loadClip(o.r,false),next)
 }
 next()
}
refresh()
