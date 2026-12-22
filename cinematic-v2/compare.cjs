const fs=require('fs')
process.chdir(__dirname)
const shots=['river','ridge','face','tower','walk']
const names=['Opening','The crossing','Wildkeeper','Bell tower','Market lane']
const src=(name,old)=>'data:image/jpeg;base64,'+fs.readFileSync('../tmp/v2-'+(old?'549-':'')+name+'.jpg').toString('base64')
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Zafu • The Last Crossing — Visual review</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:3vw;max-width:1700px;background:#101319;color:#fff2d8;font:15px system-ui}
small{color:#eab775;letter-spacing:.24em}h1{font:clamp(28px,4vw,50px) Georgia;margin:.28em 0}a{color:#fac986}nav,header{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:22px}header{justify-content:space-between}
button{border:1px solid #544639;color:inherit;background:none;padding:10px 15px;cursor:pointer;border-radius:5px;font:inherit}
button[aria-pressed=true]{background:#f4c17f;color:#241c13}
main{display:grid;grid-template-columns:1fr 1fr;gap:12px}img{display:block;width:100%;margin:12px 0;aspect-ratio:16/9}p{color:#bbbfc4}
@media(max-width:850px){main{grid-template-columns:1fr}}
</style><header><div><small>ZAFU　 /　 CINEMATIC V2</small><h1>The Last Crossing</h1></div><a href="Zafu-Cinematic-V2.html">Open interactive scene ↗</a></header>
<nav>${names.map(n=>'<button>'+n+'</button>').join('')}</nav>
<main>${[true,false].map(old=>'<section><small>'+(old?'BEFORE · 5.49 MB':'AFTER · '+(fs.statSync('../output/Zafu-Cinematic-V2.html').size/1e6).toFixed(2)+' MB')+'</small><img alt="Scene comparison"></section>').join('')}</main>
<p id="caption"></p><script>
const views=${JSON.stringify(shots.map(n=>[src(n,true),src(n,false)]))}
const captions=['Opening at 0.1 s. Compare the village skyline from the river.','4.5 s · Compare the tree crowns and masonry.','7.1 s · Compare the tree silhouettes behind Zafu.','18.1 s · Compare the clock tower, branches and foliage.','Explore · The same walk along the shopfronts.']
const buttons=[...document.querySelectorAll('button')]
function show(index){
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
 document.querySelectorAll('img').forEach((im,i)=>im.src=views[index][i])
 document.getElementById('caption').textContent=captions[index]
}
buttons.forEach((b,i)=>b.onclick=()=>show(i))
show(3)
</script></html>`
fs.writeFileSync('../output/Zafu-V2-Comparison.html',html)
