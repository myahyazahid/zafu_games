// Run from story after check-guardian.cjs. This review page is separate from the game ZIP.
const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(__dirname,'../tmp/4f')
const img=(id,name)=>'data:image/png;base64,'+fs.readFileSync(path.join(dir,id,name+'.png')).toString('base64')
const frames=['arrival','wrist'].map(name=>['p0','p4'].map(id=>img(id,name)))
const shots=[['film-0-2','CS10 · Awakening'],['film-0-7.4','First impact'],['film-0-13','Eclipse sanctuary'],['wind','Raised hand'],['bound','Root Bind'],['wave','The gap'],['film-6-3','CS11 · Lyra'],['film-6-10','The reflection'],['answer','Two pulses'],['ring','Eclipse Ring']]
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Zafu · The Hollow Guardian</title>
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
<header><div><small>ZAFU / WILD ODYSSEY · 4F</small><h1>The Hollow Guardian</h1></div><nav><button>Threshold</button><button>Near wrist</button></nav></header>
<article><img id="left" alt="Earlier build"><img id="right" alt="Current build"><i></i></article>
<input aria-label="Compare gameplay" type="range" value="38"><footer><span>Earlier build</span><small>DRAG TO COMPARE</small><span>Stage 4F</span></footer>
<p>Gameplay at 1280 × 720. Matching camera, simulation time and HUD. The test holds Zafu at two fixed positions.</p>
<h2>Break the ritual</h2>
<p>From the first impact to the final shot. CS11 combines live action in the arena with the illustrated memory.</p>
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
fs.writeFileSync(path.join(folder,'guardian-v04.html'),html)

