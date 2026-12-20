// Prototipe navigasi. Angka HUD adalah contoh. Semua status disimpan di memori tab.
const $ = id => document.getElementById(id)
const pages = {
  home:['Menu utama',1,''], load:['Pemuatan',1,'center'], intro:['Prolog',2,'quiet'],
  explore:['Eksplorasi',3,'hud'], gate:['Relief gerbang',17,'hud'], wolf:['Serigala',5,'hud'],
  free:['Serigala bebas',18,'quiet'], altar:['Altar',18,'hud'], forest:['Hutan pulih',6,'quiet'], shift:['Spirit Shift',19,'hud'], bridge:['Jembatan Akar',20,'hud'], arrival:['Gerbang terbuka',21,'hud'],
  boss:['Hindari hantaman',22,'hud'], human:['Kembali ke manusia',22,'hud'], bind:['Ikat lengan',12,'hud'], strike:['Pecahkan kristal',23,'hud'], again:['Hantaman kedua',12,'hud'], reveal:['Tunas terakhir',24,'quiet'], touch:['Pemurnian',15,'quiet'], end:['Epilog',16,'quiet'],
  win:['Menu akhir',16,''], credits:['Kredit',16,'center'], pause:['Jeda',3,'center'],
  settings:['Pengaturan',1,'center'], lost:['Kalah',5,'center'], confirm:['Mulai ulang',1,'center']
}
const order = Object.keys(pages)
const prefs = {volume:65,music:22,ambience:35, sensitivity:45, quality:'Tinggi', subtitles:true, reduce:false, shake:false}
let page, resume='explore', back='home', retry='wolf', save='', done=false
let knots=0, wrists=0
const duel=['boss','human','bind','strike','again']
const playable=['explore','gate','wolf','free','altar','shift','bridge','arrival',...duel,'reveal','touch']
const flower = '<svg class="crest" viewBox="-40 -40 80 80" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">'+
  Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+')" d="M0 -6Q-18 -18 0 -36Q18 -18 0 -6Z"/>').join('')+
  '<circle r="4" fill="currentColor"/></svg>'
const btn=(label,to,cls='')=>'<button class="'+cls+'" data-go="'+to+'">'+label+'</button>'
const menu=(...items)=>'<div class="menu">'+items.filter(Boolean).map(([label,to])=>btn(label,to)).join('')+'</div>'
const center=body=>'<div class="centered">'+body+'</div>'
const left=body=>'<div class="left">'+body+'</div>'
const bottom=body=>'<div class="bottom">'+body+'</div>'
const key=s=>'<kbd>'+s+'</kbd>'
const sub=s=>prefs.subtitles?'<p class="sub">“'+s+'”</p>':''
const goal=(zone,text)=>'<div class="goal"><div><small>'+zone+'</small>'+text+'</div></div>'
const act=(label,to)=>bottom(btn(label,to,'action'))
const pause=btn(key('Esc')+'Jeda','pause','topright')
const health=hp=>'<div class="bottomleft">Nyawa　'+hp+' / 100<div class="bar"><i style="width:'+hp+'%"></i></div>Stamina<div class="bar energy"><i style="width:76%"></i></div></div>'
const aim='<div class="reticle">◌</div>'
function settings(){
  const check=(id,label)=>'<label>'+label+'<input type="checkbox" data-pref="'+id+'" '+(prefs[id]?'checked':'')+'></label>'
  const range=(id,label)=>'<label>'+label+'<input type="range" data-pref="'+id+'" value="'+prefs[id]+'"></label>'
  return center('<h2>Pengaturan</h2>'+range('volume','Volume')+range('music','Musik')+range('ambience','Alam')+range('sensitivity','Sensitivitas mouse')+
    '<label>Grafis<select data-pref="quality"><option>Tinggi</option><option '+(prefs.quality==='Rendah'?'selected':'')+'>Rendah</option></select></label>'+
    check('subtitles','Teks dialog')+check('reduce','Kurangi kilatan')+check('shake','Guncangan kamera')+btn('Kembali',back,'action'))
}
function layout(){
  switch(page){
    case 'home': return left('<h1>ZAFU</h1><div class="title">WILD ODYSSEY</div>'+
      menu(save&&!done&&['Lanjut','resume'],[done?'Main Lagi':'Main',save?'confirm':'new'],['Pengaturan','settings'],['Kredit','credits']))
    case 'confirm': return center('<h2>Mulai dari awal?</h2><p>Progres sebelumnya akan diganti.</p>'+menu(['Batal',back],['Mulai baru','new']))
    case 'load': return center(flower+'<h3>Menyiapkan Aetheria</h3><p>100%</p>'+btn('Masuk','intro','action'))
    case 'intro': return btn('Lewati  →','explore','topright')+bottom(sub('Kau masih hidup.')+btn('Ikuti benih','explore','action'))
    case 'explore': return pause+goal('Emerald Plains','Ikuti bunga putih menuju gerbang')+act(key('W A S D')+'Bergerak　·　Mouse untuk melihat','gate')
    case 'gate': return pause+goal('Ancient Gate','Periksa segel daun')+act(key('F')+'Baca relief','wolf')
    case 'wolf': return pause+goal('Whispering Forest','Pecahkan simpul　'+knots+' / 3')+aim+health(knots?85:100)+act(key('Klik kiri')+'Tembak simpul','shoot')+'<div class="bottomright">'+key('Shift')+'Hindari</div>'
    case 'free': return pause+bottom(sub('Kau juga mendengarnya?')+btn('Ikuti serigala ke altar','altar','action'))
    case 'altar': return pause+goal('Serigala bebas','Pulihkan altar hutan')+act(key('F')+'Tahan 1 detik','forest')
    case 'forest': return bottom('<small>Hutan pulih　·　Progres tersimpan</small><h3>Serigala menitipkan wujudnya</h3><p>'+key('Q')+'Akar　·　'+key('E')+'Spirit Shift</p>'+btn('Ikuti jejak cakar','shift','action'))
    case 'shift': return pause+goal('Whispering Forest','Pinjam wujud serigala')+act(key('E')+'Spirit Shift','bridge')
    case 'bridge': return pause+goal('Jembatan Akar','Lompati celah dari tanda cakar')+act(key('Space')+'Lompat roh','arrival')
    case 'arrival': return pause+goal('Ancient Gate','Masuki arena di bawah Pohon Dunia')+act('Dekati penjaga','boss')
    case 'boss': return pause+goal('Spirit Wolf','Keluar dari lingkaran　·　'+wrists+' / 2 tangan bebas')+health(wrists?75:100)+act(key('Shift')+'Melesat','human')
    case 'human': return pause+goal('Ancient Guardian','Lengan tertancap　·　3 dtk')+act(key('E')+'Kembali ke manusia','bind')
    case 'bind': return pause+goal('Wildkeeper','Tahan lengan sebelum terangkat')+health(75)+act(key('Q')+'Ikat dengan akar','strike')
    case 'strike': return pause+goal('Ancient Guardian','Bebaskan tangan　'+wrists+' / 2')+aim+health(100)+act(key('Klik kiri')+'Pecahkan kristal','break')+'<div class="bottomright">Akar aktif　4 dtk</div>'
    case 'again': return pause+goal(wrists?'Satu tangan bebas':'Arena Guardian','Siapkan diri untuk hantaman berikutnya')+act(key('E')+'Menjadi Spirit Wolf','boss')
    case 'reveal': return pause+bottom(sub('Selama ini kau menjaganya.')+btn('Dekati wajah Guardian','touch','action'))
    case 'touch': return pause+bottom(flower+btn(key('F')+'Tahan 3 detik untuk memulihkan','end','action'))
    case 'end': return bottom('<h3>Musim pertama</h3><br>'+btn('Lanjut','win','action'))
    case 'win': return left('<small>Perjalanan selesai</small><h2>Aetheria pulih</h2>'+menu(['Main Lagi','confirm'],['Kredit','credits'],['Menu utama','home']))
    case 'credits': return center(flower+'<h2>Wild Odyssey</h2><p>Desain dunia dan cerita<br><strong>Zafu Games</strong></p><p>Ilustrasi konsep<br>OpenAI ImageGen</p>'+btn('Kembali',back,'action'))
    case 'pause': return center('<h2>Jeda</h2>'+menu(['Lanjut',resume],['Pengaturan','settings'],['Menu utama','home']))
    case 'settings': return settings()
    case 'lost': return center('<small>Titik aman　·　'+(retry==='boss'?'Arena Guardian':'Whispering Forest')+'</small><h2>Nyawa habis</h2><p>'+
      (retry==='boss'?'Pukulan penjaga mengenaimu. Hindari tanda di tanah sebelum mengikat lengannya.':'Serigala menerkammu. Hindari ke samping saat matanya berdenyut.')+'</p>'+menu(['Ulangi','retry'],['Menu utama','home']))
  }
}
function go(to){
  if(to==='new'){save='';done=false;knots=wrists=0;to='load'}
  if(to==='resume'||to==='retry'){
    to=to==='retry'?retry:save
    knots=wrists=0
    if(to==='boss')to='again'
  }
  if(to==='shoot')to=++knots===3?'free':'wolf'

  if(to==='break')to=++wrists===2?'reveal':'again'
  if(to==='pause'&&page!=='settings')resume=playable.includes(page)?page:'explore'
  if(['settings','credits','confirm'].includes(to))back=page==='pause'&&to==='settings'?'pause':page==='win'?'win':'home'
  if(to==='lost')retry=duel.includes(page)?'boss':'wolf'
  if(to==='wolf'||to==='free'||to==='altar')save='wolf'
  if(['forest','shift','bridge'].includes(to))save='shift'
  if(to==='arrival')save='shift'
  if(duel.includes(to)||to==='reveal'||to==='touch')save='boss'
  if(to==='end'||to==='win'){save='win';done=true}
  page=to
  const source=to==='pause'?resume:to==='lost'?retry:to==='settings'&&back==='pause'?resume:to
  const panel=(source==='home'&&done?16:pages[source][1])-1
  const sheet=panel>=16?'Shape-Up-'+(1+Math.floor((panel-16)/4)):'Zafu-'+(1+Math.floor(panel/4))
  $('art').style.backgroundImage='url("../../output/imagegen/'+sheet+'.png")'
  $('art').style.backgroundPosition=(panel%2?'100%':'0%')+' '+(panel%4>1?'100%':'0%')
  $('veil').className=pages[to][2]
  $('screen').innerHTML=layout()
  $('jump').value=to
  $('fail').hidden=!(duel.includes(to)||to==='wolf')
  $('prev').disabled=to==='home'
  $('next').disabled=to===order.at(-1)
}
function preview(to){
  knots=0;wrists=to==='again'?1:0;done=false;save='';back='home';resume='explore';retry='wolf'
  go(to)
}
order.forEach((id,i)=>$('jump').add(new Option(String(i+1).padStart(2,'0')+'　'+pages[id][0],id)))
$('jump').onchange=e=>preview(e.target.value)
$('prev').onclick=()=>preview(order[order.indexOf(page)-1])
$('next').onclick=()=>preview(order[order.indexOf(page)+1])
$('reset').onclick=()=>preview('home')
$('fail').onclick=()=>go('lost')
$('screen').onclick=e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)}
$('screen').oninput=({target:t})=>{if(t.dataset.pref)prefs[t.dataset.pref]=t.type==='checkbox'?t.checked:t.value}
document.onkeydown=e=>{
  if(e.target.matches('input,select')||e.repeat)return
  if(e.key==='ArrowLeft')$('prev').click()
  if(e.key==='ArrowRight')$('next').click()
  if(e.key==='Escape'){
    if(page==='pause')go(resume)
    else if(['settings','credits','confirm'].includes(page))go(back)
    else if(page==='intro')go('explore')
    else if(document.querySelector('[data-go="pause"]'))go('pause')
  }
  const b=document.querySelector('.bottom .action')
  if(b&&b.querySelector('kbd')?.textContent.toLowerCase()===(e.code==='Space'?'space':e.key.toLowerCase())){
    e.preventDefault();b.click()
  }
}
go('home')
