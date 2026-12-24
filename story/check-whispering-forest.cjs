// Pictures of every place in chapter 2 and a camera test from every side.
// node story/check-whispering-forest.cjs [suffix]   Pictures go to tmp/5d/forest-<suffix>. ZAFU_SCALE=2 doubles them. VIEW=basin takes only those. SWEEP=1 only tests the camera.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {open}=require('./play-whispering-forest.cjs')
// name, checkpoint, x, z, yaw, pitch
const views=[
 ['01-mountain-pass','',0,117,0,.2],['02-claw-marks','',-7,101,.1,.2],['03-split-cedar','',0,87,-.35,.2],['04-high-trail','',-13.5,72,.15,.2],['05-root-trail','',11.5,73,.1,.2],
 ['06-eclipse-camp','',5.8,53,-.45,.2],['07-camp-fire','',-3,46,2.6,.2],['08-medicine-table','',5.4,46.4,.9,.2],['09-hunters-bend','',-4.5,38,.35,.2],['10-hunters-crossing','',0,26,0,.2],['11-waterfall','',0,17,.7,.2],
 ['12-forgotten-shrine','',-2,6,-.9,.2],['13-statues','',-6,-3,-1.1,.2],['14-moon-basin','Shrine Echo',-2.6,-19,.35,.2],['15-basin-water','Shrine Echo',1.5,-27,.1,.2],['16-misty-canyon','Shrine Echo',7,-40,.8,.2],['17-canyon-stream','Shrine Echo',14,-55,-.2,.2],['18-to-ruined-kingdom','Shrine Echo',3,-74,-.4,.2]]
;(async()=>{
 const m=await import('./forest-route.mjs')
 const file=process.env.ZAFU_FILE||await require('./build-whispering-forest.cjs')(true)
 const dir=path.resolve(__dirname,'../tmp/5d/forest-'+(process.argv[2]||0));fs.mkdirSync(dir,{recursive:true})
 const {b,p,errors}=await open(file)
 try{
  await p.evaluate(()=>{qa.resume();qa.freeze(true)})
  if(!process.env.VIEW){
   // The camera from eight sides and three heights on a grid over all walkable ground.
   const spots=[];for(let x=-20;x<=20;x+=1.5)for(let z=-90;z<=116;z+=1.5)if(m.clear(x,z,.42))spots.push([x,z])
   const out=await p.evaluate(list=>{
    qa.start('Shrine Echo');const s=qa.state,real=qa.renderer.render,out=[];qa.renderer.render=()=>{}
    for(const [x,z] of list){
     Object.assign(s.p,{x,z,y:0,inv:9});s.foes.length=0;s.on=qa.region(x,z)
     for(let a=0;a<8;a++)for(const pitch of [-.1,.25,.6]){qa.face(a*Math.PI/4);qa.tilt(pitch);for(let k=0;k<6;k++)qa.draw(.12);const c=qa.camera.position;out.push([x,z,a,pitch,c.x,c.y,c.z])}
    }
    qa.renderer.render=real;return out
   },spots)
   let near=0;const bad=[]
   for(const [x,z,a,pitch,X,Y,Z] of out){
    const d=Math.hypot(X-x,Y-m.floor(x,z)-1.5,Z-z);if(d<.8)near++
    // Beside a trail there is only moss, so a hand's breadth past the edge is fine.
    if(!m.open(X,Z,-.3)||Y<m.floor(X,Z)+.1||!Number.isFinite(d))bad.push([x,z,a,pitch,X,Y,Z].map(v=>+v.toFixed(2)))
   }
   console.log('Camera views',out.length,'inside things',bad.length,'closer than 0.8 m',near,JSON.stringify(bad.slice(0,8)))
   assert(bad.length<out.length*.002,'camera inside things');assert(near<out.length*.03,'camera too close')
  }
  if(!process.env.SWEEP)for(const [name,cp,x,z,yaw,pitch] of views.filter(v=>v[0].includes(process.env.VIEW||''))){
   const info=await p.evaluate(([cp,x,z,yaw,pitch])=>{
    qa.start(cp);const s=qa.state;Object.assign(s.p,{x,z,yaw:Math.PI-yaw});s.on=qa.region(x,z);qa.face(yaw);qa.tilt(pitch);qa.draw(1/60);qa.draw(1/60)
    return [qa.renderer.info.render.calls,qa.renderer.info.render.triangles]
   },[cp,x,z,yaw,pitch])
   await p.screenshot({path:path.join(dir,name+'.jpg'),type:'jpeg',quality:90});console.log(name,...info)
  }
  assert.deepEqual(errors,[]);console.log('Pictures and camera passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
