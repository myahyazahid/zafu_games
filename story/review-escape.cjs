// Run from story after check-escape.cjs. This review page is separate from the game ZIP.
const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(__dirname,'../tmp/4g')
const img=(id,name)=>'data:image/png;base64,'+fs.readFileSync(path.join(dir,id,name+'.png')).toString('base64')
const frames=['span','rescue'].map(name=>['p0','p4'].map(id=>img(id,name)))
const shots=[['film-0-2','CS12 · The broken span'],['film-0-8','Into the light'],['leap','Sprint jump'],['pull','Take my hand'],['safe','Back on solid ground'],['film-4-3','CS13 · The same ridge'],['film-4-8','A promise'],['film-4-14','Together'],['film-5-2','CS14 · Lyra'],['film-5-2.8','One blink'],['film-5-5','Title']]
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Zafu · The Final Escape</title>
<style>
body{margin:auto;background:#0b181b;color:#f7eedd;font:16px/1.5 system-ui;padding:4vw;max-width:1240px}
h1{font:clamp(38px,5vw,68px) Georgia;margin:0}small{color:#f2bd76;letter-spacing:.19em}
header,nav,footer{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
button{background:#142f34;color:inherit;font:inherit;padding:.6em 1em;border:1px solid #b89356;cursor:pointer}
button[aria-pressed=true]{background:#edc585;color:#101e22}
img,input{width:100%;display:block}input{accent-color:#f6bc6b;margin:12px 0}
article{margin:18px 0;position:relative;aspect-ratio:16/9;--split:38%}
article img{position:absolute;inset:0}#right{clip-path:inset(0 0 0 var(--split))}
i{position:absolute;left:var(--split);height:100%;border-left:2px solid #f2cd83}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(430px,100%),1fr));gap:22px}
figure{margin:0}figcaption,p{color:#afc6bf;margin-top:.6rem}h2{font:30px Georgia;margin-top:2em}
</style>
<header><div><small>ZAFU / WILD ODYSSEY · 4G</small><h1>The Final Escape</h1></div><nav><button>The last arch</button><button>The rescue</button></nav></header>
<article><img id="left" alt="Earlier build"><img id="right" alt="Current build"><i></i></article>
<input aria-label="Compare gameplay" type="range" value="38"><footer><span>Earlier build</span><small>DRAG TO COMPARE</small><span>Stage 4G</span></footer>
<p>Gameplay at 1280 × 720. Matching camera, simulation time and HUD. The test holds Zafu at two fixed positions.</p>
<h2>Two short whistles</h2>
<p>Live bridge and ridge sequences, the rescue, then illustrated panels 23 and 24. The final frames reveal the ending.</p>
<section>${shots.map(([id,label])=>'<figure><img loading="lazy" alt="'+label+'" src="'+img('p4',id)+'"><figcaption>'+label+'</figcaption></figure>').join('')}</section>
<script>
const frames=${JSON.stringify(frames)}
const buttons=document.querySelectorAll('button')
buttons.forEach((b,j)=>b.onclick=()=>{
 buttons.forEach((q,i)=>q.setAttribute('aria-pressed',i===j))
 document.querySelector('#left').src=frames[j][0]
 document.querySelector('#right').src=frames[j][1]
})
buttons[0].click()
document.querySelector('input').oninput=e=>document.querySelector('article').style.setProperty('--split',e.target.value+'%')
</script></html>`
const folder=path.resolve(__dirname,'../output/previews')
fs.mkdirSync(folder,{recursive:true})
fs.writeFileSync(path.join(folder,'escape-v04.html'),html)

