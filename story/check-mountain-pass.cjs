// No visible surface may stand where Zafu can walk, and the walls must stop every kind of move.
// node story/check-mountain-pass.cjs <suffix>
const {chromium}=require('../prototype/node_modules/playwright-core')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const file=process.env.ZAFU_FILE||await require('./build-silent-village.cjs')(true)
 const {open,legs}=process.env.ZAFU_OLD?{open:(await import('./journey-map.mjs')).clear}:await import('./pass-route.mjs')
 const {height}=await import('./journey-map.mjs')
 const dir=path.resolve(__dirname,'../tmp/5d/pass-'+(process.argv[2]||0));fs.mkdirSync(dir,{recursive:true})
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle='+(process.env.ZAFU_GL||'d3d11'),'--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:720}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(require('node:url').pathToFileURL(file).href)
  await p.waitForFunction(()=>!!window.qa,null,{timeout:60000})
  // A 10 cm map of every place within a shoulder of where Zafu can stand.
  const W=440,D=460,near=[],floor=[]
  for(let j=0;j<D;j++){
   const s=17.5+j*.1;floor.push(height(s))
   for(let i=0;i<W;i++){
    let hit=0
    for(let a=0;a<8&&!hit;a++)hit=+open(-10+i*.1+.3*Math.cos(a*Math.PI/4),s+.3*Math.sin(a*Math.PI/4))
    near.push(hit)
   }
  }
  // Points on every surface between knee and shoulder height, about 12 cm apart.
  const {points,count,hits}=await p.evaluate(([near,floor,W,D])=>{
   qa.freeze(true);qa.start();qa.resume()
   const p=qa.state.p,hits={};let points=0,count=0;p.z=5;p.x=20;qa.draw(1/60)
   const skip=new Set();qa.scene.traverse(o=>{if(o.isSkinnedMesh||/actor|player|sword|blade/i.test(o.name))o.traverse(c=>skip.add(c))})
   qa.scene.updateMatrixWorld(true)
   qa.scene.traverseVisible(o=>{
    if(!o.isMesh||skip.has(o)||o.material.transparent||o.material.isShaderMaterial||!o.geometry.attributes.position)return
    const g=o.geometry,pos=g.attributes.position,ix=g.index,n=(ix||pos).count
    const V=o.position.constructor,M=o.matrixWorld.constructor
    for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
     const m=new M();if(o.isInstancedMesh)o.getMatrixAt(k,m);m.premultiply(o.matrixWorld)
     const v=[];for(let i=0;i<pos.count;i++)v.push(new V().fromBufferAttribute(pos,i).applyMatrix4(m))
     for(let i=0;i<n;i+=3){
      const [a,b,c]=[0,1,2].map(j=>v[ix?ix.getX(i+j):i+j])
      if(Math.min(a.z,b.z,c.z)>21||Math.max(a.x,b.x,c.x)<-8||Math.min(a.x,b.x,c.x)>30||Math.min(a.y,b.y,c.y)>8||Math.max(a.z,b.z,c.z)<-24)continue
      const steps=Math.min(90,Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/.12)))
      for(let r=0;r<=steps;r++)for(let q=0;q<=steps-r;q++){
       const w=1-(r+q)/steps
       const x=a.x*w+b.x*r/steps+c.x*q/steps,y=a.y*w+b.y*r/steps+c.y*q/steps,z=a.z*w+b.z*r/steps+c.z*q/steps
       const i=Math.round((x+10)*10),j=Math.round((20-z)*10)
       if(i<0||j<0||i>=W||j>=D)continue
       const h=y-floor[j];points++
       if(h<.4||h>1.6||!near[j*W+i])continue
       const k=(o.name||o.parent?.name||o.material.type)+(o.material.map?' textured ':' plain ')+(o.isInstancedMesh?'instanced ':'')+Math.round(x)+','+Math.round(z)
       count++;hits[k]=(hits[k]||0)+1
      }
     }
    }
   })
   return {points,count,hits}
  },[near,floor,W,D])
  console.log('surface points',points,'inside the walkable space',count,JSON.stringify(Object.entries(hits).sort((a,b)=>b[1]-a[1]).slice(0,30)))
  if(process.env.ZAFU_OLD)return
  // Fern leaves may brush past his legs. They are the only instanced plain mesh this close.
  assert.deepEqual(Object.keys(hits).filter(k=>!k.includes(' plain instanced ')),[])
  // Push into both sides from many places with walking, running, jumping and rolling.
  const pushed=await p.evaluate(legs=>{
   const out=[],moves=['','dash','jump']
   for(const [x0,s0,x1,s1] of legs)for(let t=.05;t<1;t+=.15)for(let a=0;a<8;a++)for(const move of moves){
    const s=qa.state,p=s.p
    p.x=x0+(x1-x0)*t;p.z=37.5-(s0+(Math.min(s1,57)-s0)*t);p.hp=250;p.y=0
    qa.keys.clear();qa.keys.add('KeyW');qa.keys.add('KeyC');qa.face(a*Math.PI/4)
    for(let i=0;i<110;i++){if(move&&i%36===18)s.input(move);qa.tick(1/120);if(p.z<21&&p.z> -22.5)out.push([p.x,37.5-p.z])
     if(!qa.playing||p.z<=-22.4||p.z>20)break}
    if(!qa.playing){qa.start();qa.resume()}
   }
   return out
  },legs)
  assert(pushed.length>30000);assert(pushed.every(([x,s])=>open(x,s)),'left the trail')
  console.log('push samples',pushed.length,'all on the trail')
  for(const [n,x,z,a] of [['gate',0,19,0],['bend',3,12.5,Math.PI/2],['bend-back',12,12.5,-Math.PI/2],['corner',19,12.5,Math.PI*.75],['climb',20,4,0],['hug',18,10,.3],['west',12,-12.5,-Math.PI/2],['exit',0,-13,0]]){
   const shot=await p.evaluate(([x,z,a])=>{const q=qa.state.p;q.x=x;q.z=z;q.y=0;q.yaw=a;qa.face(a);qa.keys.clear();for(let i=0;i<30;i++)qa.tick(1/120);qa.draw(1/60);qa.draw(1/60);return document.querySelector('canvas').toDataURL('image/jpeg',.88).split(',')[1]},[x,z,a])
   fs.writeFileSync(path.join(dir,n+'.jpg'),Buffer.from(shot,'base64'))
  }
  assert.deepEqual(errors,[]);console.log('Mountain Pass passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
