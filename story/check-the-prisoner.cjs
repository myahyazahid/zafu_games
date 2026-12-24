// Pictures of every place in chapter 4 and a camera test from every side.
// node story/check-the-prisoner.cjs [suffix]   Pictures go to tmp/5d/prison-<suffix>. ZAFU_SCALE=2 doubles them. VIEW=gallery takes only those.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {open}=require('./play-the-prisoner.cjs')
// name, checkpoint, x, z, yaw, pitch, warm-up steps
const views=[
 ['01-temple-stairway','',-4,40,0,.2,30],['02-upper-gallery','',-11,11.5,.6,.3,300],['03-gallery-walk','',-7.6,13.8,.95,.3,620],
 ['04-guard-quarters','',27,0,-1.2,.2,30],['05-quarters-stairs','',30.2,-12,0,.2,20],['06-broken-balcony','',14.85,-5.4,-.75,.25,30],
 ['07-lower-cell-block','Cell Block',7,-24.4,1.57,.12,20],['08-blood-room','Cell Block',-3,-25.4,-1.3,.15,20],['09-axe-chamber','Axe Hall',0,8,0,.12,420],
 ['10-lyra-cell','Lyra',1.5,-9.6,-.35,.1,60],['11-corridor-gate','Ancient Corridor',-11,3,-1.3,.05,30],['12-ancient-corridor','Ancient Corridor',-29,14,3.05,.1,60],['13-to-mirror-hall','Ancient Corridor',-36,21.8,-1.57,.1,60]]
;(async()=>{
 const m=await import('./prison-route.mjs')
 const file=process.env.ZAFU_FILE||await require('./build-the-prisoner.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/prison-'+(process.argv[2]||0));fs.mkdirSync(dir,{recursive:true})
 const {b,p,errors}=await open(file)
 try{
  await p.evaluate(()=>{qa.resume();qa.freeze(true)})
  // The camera from eight sides and three heights on a grid over all walkable ground.
  const spots=[]
  for(let x=-44;x<=33;x+=1.3)for(let z=-33;z<=41;z+=1.3)if(m.clear(x,z,.42))spots.push([x,z])
  let near=0,total=0;const bad=[],close=[]
  for(const [cp,test] of [['',q=>m.floor(...q)>3],['Cell Block',q=>m.floor(...q)<=3&&m.region(...q)!=='corridor'],['Ancient Corridor',q=>m.region(...q)==='corridor'&&q[0]>-44]]){
   const state=m.journey(()=>{},cp),list=spots.filter(q=>test(q)&&m.clear(...q,.42,state))
   const out=await p.evaluate(([cp,list])=>{
    qa.start(cp);const s=qa.state,real=qa.renderer.render;qa.renderer.render=()=>{};const out=[]
    for(const [x,z] of list){
     Object.assign(s.p,{x,z,y:0,inv:9});s.foes.length=0
     for(let a=0;a<8;a++)for(const pitch of [-.1,.25,.6]){
      qa.face(a*Math.PI/4);qa.tilt(pitch);for(let k=0;k<8;k++)qa.draw(.12)
      const c=qa.camera.position;out.push([x,z,a,pitch,c.x,c.y,c.z])
     }
    }
    qa.renderer.render=real;return out
   },[cp,list])
   for(const [x,z,a,pitch,X,Y,Z] of out){
    total++;Object.assign(state.p,{x,z})
    const head=m.floor(x,z)+1.5,d=Math.hypot(X-x,Y-head,Z-z)
    if(d<.8){near++;if(near%40===1)close.push([x,z,a,pitch,+d.toFixed(2)])}
    if(!m.open(X,Z,.02,state)||Y<m.floor(X,Z)+.1||!Number.isFinite(d))bad.push([x,z,a,pitch,X,Y,Z].map(v=>+v.toFixed(2)))
   }
  }
  console.log('Camera views',total,'inside stone',bad.length,'closer than 0.8 m',near,JSON.stringify(bad.slice(0,8)),JSON.stringify(close.slice(0,12)))
  for(const [name,cp,x,z,yaw,pitch,pre] of process.env.SWEEP?[]:views.filter(v=>v[0].includes(process.env.VIEW||''))){
   const info=await p.evaluate(([cp,x,z,yaw,pitch,pre])=>{
    qa.start(cp);const s=qa.state;Object.assign(s.p,{x,z,yaw:Math.PI-yaw});if(s.stage===4)Object.assign(s.lyra,{x:x+.9,z:z+.9})
    s.tick(1/120);qa.face(yaw);qa.tilt(pitch)
    for(let j=0;j<pre;j++){s.p.inv=2;s.p.hp=250;if(j<pre-60&&cp==='Axe Hall')Object.assign(s.p,{x,z});qa.tick(1/120);if((j>pre-90||cp===''&&pre>500&&j%32===0)&&j%8===0){qa.face(yaw);qa.draw(j>pre-90?1/15:32/120)}}
    qa.face(yaw);qa.draw(1/60);qa.draw(1/60)
    let joints=0;qa.scene.traverseVisible(o=>{if(o.isBone&&!o.matrixWorld.elements.every(Number.isFinite))joints++})
    return [s.on,joints,qa.renderer.info.render.calls,qa.renderer.info.render.triangles]
   },[cp,x,z,yaw,pitch,pre])
   await p.screenshot({path:path.join(dir,name+'.jpg'),type:'jpeg',quality:90});console.log(name,...info);assert.equal(info[1],0)
  }
  assert(bad.length<total*.002,'camera in stone');assert(near<total*.03,'camera too close');assert.deepEqual(errors,[])
  console.log('Pictures and camera passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
