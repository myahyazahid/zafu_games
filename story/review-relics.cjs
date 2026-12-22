// Run after check-route.cjs. This offline inspection sheet stays outside the game ZIP.
const fs=require('node:fs')
process.chdir(__dirname)
const items=[
 ['Gate key','key','kitchen','The four loops surround a jade stone that matches the gate lock.'],
 ['Village bell','bell','gate','The bronze bell swings when the gate opens.'],
 ['Gate lock','lock','gate','The plate moves with the right door leaf.'],
 ['Cart binding','knot','alley','Shoot the red binding to release the cart.'],
 ['Torn hinge','hinges','ridge','The hinge bends outward above a scrap of cloth.']
]
const frames={}
for(const [,a,b] of items)for(const view of [a,b]){
 frames[view]='data:image/jpeg;base64,'+fs.readFileSync('../tmp/village-'+view+'.jpg').toString('base64')
}
fs.writeFileSync('../output/Zafu-Village-Objects.html',`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Zafu • Village objects</title>
<style>
body{background:#10161a;color:#fff3d8;font:16px system-ui;margin:5vw auto;width:92%;max-width:1660px}
header,nav{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
h1{font:clamp(32px,4vw,57px) Georgia;margin:10px 0 24px}
small,a{color:#efc178;letter-spacing:.14em}nav{justify-content:start}
button{background:none;color:inherit;border:1px solid #785e3b;border-radius:4px;font:inherit;padding:10px 17px;cursor:pointer}
button[aria-pressed=true]{color:#181915;background:#efc178}
main{display:grid;grid-template-columns:1fr 1fr;gap:1vw;margin-top:26px}
img{display:block;width:100%;margin-top:9px;aspect-ratio:16/9}
p{color:#c2cdd2}@media(max-width:840px){main{grid-template-columns:1fr;gap:20px}}
</style>
<header><div><small>ZAFU / THE SILENT VILLAGE</small><h1>Objects of the village</h1></div>
<a href="../story/release/index.html">Play story ↗</a></header>
<nav>${items.map(([name])=>'<button>'+name+'</button>').join('')}</nav>
<main><section><small>DETAIL</small><img alt="Detail view"></section><section><small>PLAYER VIEW</small><img alt="Gameplay view"></section></main>
<p aria-live="polite"></p>
<script>
const items=${JSON.stringify(items)},frames=${JSON.stringify(frames)}
const controls=[...document.querySelectorAll('button')]
function select(i){
 controls.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 document.querySelectorAll('img').forEach((img,j)=>img.src=frames[items[i][j+1]])
 document.querySelector('p').textContent=items[i][3]
}
controls.forEach((b,i)=>b.onclick=()=>select(i))
select(0)
</script></html>`)
