// The six passages between chapters. node story/check-passages.cjs [suffix] [first,second,...]
// Walks through each one with a held key and a turned camera, then compares both sides.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {open}=require('./play-campaign.cjs')
const last=['','Shrine Echo','Broken Span','Ancient Corridor','Eclipse Gate','Broken Altar']
async function limits(){
 const m=await import('./threshold-route.mjs')
 for(let i=0;i<6;i++){
  const a=m.ends[i]
  for(const u of [-2,0,2]){
   const o={...m.world(a,u,6),yaw:a.yaw+.4,pitch:.2,face:Math.PI-a.yaw}
   const b=m.carry(i,o),{u:U,v}=m.local(m.starts[i],b.x,b.z)
   assert(Math.abs(U-u)<1e-9&&Math.abs(v-6)<1e-9&&Math.abs(b.yaw-.4)<1e-9&&Math.abs(b.face-Math.PI)<1e-9)
   assert(m.arriving(i,b.x,b.z,.35)&&m.leaving(i,o.x,o.z,.35))
  }
  // The picture at the far end and the rock fall behind can never be reached.
  assert(!m.leaving(i,...Object.values(m.world(a,0,2)),.35)&&!m.arriving(i,...Object.values(m.world(m.starts[i],0,12.5)),.35))
 }
}
(async()=>{
 await limits()
 const file=process.env.ZAFU_FILE||await require('./build-campaign.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/passages-'+(process.argv[2]||0));fs.mkdirSync(dir,{recursive:true})
 for(const i of process.argv[3]?process.argv[3].split(',').map(Number):[0,1,2,3,4,5]){
  const {b,p,errors,settled}=await open(file,{'zafu.campaign.v7.1':JSON.stringify({version:1,chapter:i,checkpoint:last[i],hp:250,completed:false})})
  // Saves the page as the player sees it and returns its mean brightness.
  const shot=async n=>{
   const url='data:image/jpeg;base64,'+(await p.screenshot({path:path.join(dir,i+'-'+n+'.jpg'),type:'jpeg',quality:86})).toString('base64')
   return p.evaluate(async url=>{
    const o=new Image();o.src=url;await o.decode()
    const c=document.createElement('canvas');c.width=c.height=16
    const x=c.getContext('2d');x.drawImage(o,0,0,16,16)
    return x.getImageData(0,0,16,16).data.reduce((a,v,k)=>k%4===3?a:a+v,0)/768
   },url)
  }
  try{
   await p.getByRole('button',{name:'Continue',exact:true}).click();await p.waitForFunction(()=>qa.playing)
   // Bots reach the mouth. The held key does the rest in real time.
   await p.evaluate(async i=>{
    qa.freeze(true)
    const goal=[s=>s.p.z<-33&&s.p.z>-36,s=>s.p.z<-87,s=>s.p.x>18&&s.p.z>-5.5,s=>s.p.x<-43.5,s=>s.p.x>17.6,s=>s.p.z<-32.5][i]
    await bots({index:i,limit:60000,until:'('+goal+')(s)'});qa.keys.clear()
    qa.face(({2:Math.PI,3:-Math.PI/2,4:Math.PI/2}[i]||0)+.12);qa.draw(1/60)
   },i)
   // The next place is built while this one is on screen.
   await p.evaluate(()=>qa.freeze(false));await p.waitForFunction(()=>campaign.spare?.done,null,{timeout:90000})
   const before=await shot('a-before')
   await p.evaluate(async([i,url])=>{
    // Follow every frame: where Zafu is on the way, and what covers the page.
    const m=await import(url),q=[m.ends[i],m.starts[i]],home=campaign.index;window.walk=[]
    const see=()=>{
     const next=campaign.index!==home,{x,z}=qa.state.p,c=document.getElementById('curtain')
     walk.push({next,t:performance.now(),v:m.local(q[+next],x,z).v,held:document.getElementById('still').className==='on',dark:c.classList.contains('on')&&!c.classList.contains('clear')})
     requestAnimationFrame(see)
    };see()
   },[i,'data:text/javascript;base64,'+fs.readFileSync(path.join(__dirname,'threshold-route.mjs')).toString('base64')])
   await p.keyboard.down('KeyW')
   await p.waitForFunction(n=>campaign.index===n,i+1,{timeout:60000,polling:'raf'})
   const during=await shot('b-change')
   assert(during>before*.5,'dark change '+[before,during])
   await settled(i+1)
   const r=await p.evaluate(()=>{
    qa.freeze(true);qa.draw(1/60)
    const s=qa.state,c=qa.camera,at=walk.findIndex(w=>w.next),near=walk.slice(at-6,at+7)
    return {z:s.p.z,keys:[...qa.keys],playing:qa.playing,phase:s.phase,covered:walk.some(w=>w.held||w.dark),name:document.getElementById('chapter-name').textContent,
     // Distance walked in each frame around the change, and how long those frames took.
     steps:near.slice(1).map((w,k)=>+(near[k].v-w.v).toFixed(2)),frames:near.slice(1).map((w,k)=>Math.round(w.t-near[k].t)),look:Math.atan2(c.matrixWorld.elements[8],c.matrixWorld.elements[10])}
   })
   await p.waitForTimeout(900);r.light=[before,during,await shot('c-after')].map(Math.round)
   assert(r.light[2]>before*.45,'dark after '+r.light)
   assert(!r.covered,'something covered the walk')
   assert(r.steps.every(v=>v>.005&&v<.6),'Zafu stopped or jumped '+r.steps)
   assert.deepEqual(errors,[]);assert(r.playing&&r.keys.includes('KeyW'))
   assert(Math.abs(Math.abs(r.look)-.12)<.06,'camera '+r.look)
   // The key is still down, so Zafu walks out of the passage without a new press.
   const z=await p.evaluate(()=>{const z0=qa.state.p.z;for(let k=0;k<150;k++)qa.tick(1/120);qa.draw(1/60);qa.draw(1/60);return [z0,qa.state.p.z]})
   assert(z[1]<z[0]-4,'stuck '+z);r.walked=z.map(v=>+v.toFixed(1))
   await p.waitForTimeout(1700);await shot('d-out')
   // Turning back is allowed, up to the rock fall.
   if(i!==4||r.phase==='enter')r.back=await p.evaluate(()=>{qa.face(Math.PI);for(let k=0;k<900;k++)qa.tick(1/120);qa.draw(1/60);qa.draw(1/60);return +qa.state.p.z.toFixed(1)});await shot('e-back')
   if(i===4){
    // The film waits until Zafu stands in the arena.
    r.film=await p.evaluate(()=>{qa.face(0);let k=0;for(;k<4000&&qa.state.phase==='enter';k++)qa.tick(1/120);qa.draw(1/60);return [qa.state.phase,+(k/120).toFixed(1),qa.state.p.z]})
    assert(r.film[0]==='film'&&r.film[1]>1&&Math.abs(r.film[2]-8)<.01,'arena '+r.film);await shot('f-film')
   }
   await p.keyboard.up('KeyW')
   console.log(i,JSON.stringify(r))
  }finally{await b.close()}
 }
 console.log('Passages passed')
})().catch(e=>{console.error(e);process.exit(1)})
