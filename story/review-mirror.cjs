// Run from story after check-mirror.cjs. This review page is separate from the game ZIP.
const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(__dirname,'../tmp/4e')
const img=(id,name)=>'data:image/png;base64,'+fs.readFileSync(path.join(dir,id,name+'.png')).toString('base64')
const frames=['gallery','duel'].map(name=>['p0','final'].map(id=>img(id,name)))
const shots=[['film-0-3','CS08 · The reflection leads'],['film-0-7','The village crest'],['film-0-10','The Stag Mask'],['film-0-16','Lyra’s plea'],['claw','The red thread'],['tower','The broken bell'],['film-4-6','CS09 · My own tracks'],['film-4-21','The bargain'],['hilt','Root Bind'],['broken','The blade breaks'],['mark','The curse returns']]
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Zafu · The Betrayal</title>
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
<header><div><small>ZAFU / WILD ODYSSEY · 4E</small><h1>The Betrayal</h1></div><nav><button>Spirit scent</button><button>Heavy swing</button></nav></header>
<article><img id="left" alt="Earlier build"><img id="right" alt="Current build"><i></i></article>
<input aria-label="Compare gameplay" type="range" value="38"><footer><span>Earlier build</span><small>DRAG TO COMPARE</small><span>Stage 4E</span></footer>
<p>Gameplay at 1280 × 720. Matching camera, simulation time and HUD. The test holds Zafu at two fixed checkpoints.</p>
<h2>The Forgotten Night</h2>
<p>Live 3D views of the Captain and the evidence, two illustrated memories, then the sword and the ritual.</p>
<section>${shots.map(([id,label])=>'<figure><img loading="lazy" alt="'+label+'" src="'+img('final',id)+'"><figcaption>'+label+'</figcaption></figure>').join('')}</section>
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
fs.writeFileSync(path.join(folder,'mirror-v04.html'),html)

