const fs=require('node:fs'),path=require('node:path')
const esbuild=require('../prototype/node_modules/esbuild')
process.chdir(__dirname)
const read=file=>fs.readFileSync(file,'utf8')
const base64=file=>fs.readFileSync(file).toString('base64')
const sounds='../prototype/sounds/'
const kits=['nature-kit','graveyard-kit','castle-kit']
function environment(){
 const models={}
 for(const kit of kits){
  const dir='../assets/environment/'+kit+'/'
  const palette=dir+'Textures/colormap.png'
  for(const file of fs.readdirSync(dir).filter(n=>n.endsWith('.glb'))){
   models[file.slice(0,-4)]={data:base64(dir+file),palette:fs.existsSync(palette)?base64(palette):null}
  }
 }
 return JSON.stringify(models)
}
const bank=Object.fromEntries(fs.readdirSync(sounds)
 .filter(n=>n.endsWith('.ogg')&&!/^(run|walk|sprint)/.test(n))
 .map(n=>[n.slice(0,-4),base64(sounds+n)]))
async function build(testCode){
 const result=await esbuild.build({
  absWorkingDir:__dirname,stdin:{contents:read('game.js')+(testCode||''),resolveDir:__dirname,sourcefile:'game.js'},nodePaths:[path.resolve('../prototype/node_modules')],
  bundle:true,format:'iife',target:'es2022',minify:true,write:false,legalComments:'inline',
  plugins:[{name:'audio',setup(build){
   build.onResolve({filter:/^wolf-model$/},()=>({path:'wolf',namespace:'wolf'}))
   build.onLoad({filter:/.*/,namespace:'wolf'},()=>({contents:base64('../assets/characters/wolf/wolf-rig.glb'),loader:'text'}))
   build.onResolve({filter:/^environment-assets$/},()=>({path:'scenery',namespace:'models'}))
   build.onLoad({filter:/.*/,namespace:'models'},()=>({contents:environment(),loader:'json'}))
   build.onResolve({filter:/\.bank$/},()=>({path:'sounds',namespace:'audio'}))
   build.onLoad({filter:/.*/,namespace:'audio'},()=>({contents:JSON.stringify(bank),loader:'json'}))
  }}]
 })
 const css=read('hud.css')+read('menu.css').replace('ARTWORK',()=>base64('../output/imagegen/Zafu-1.png'))
 const html=read('shell.html').replace('/*STYLE*/',()=>css)
  .replace('/*BUNDLE*/',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
  .replace('MODEL_DATA',()=>base64('../prototype/player.glb'))
  .replace('THREE_LICENSE',()=>read('../prototype/node_modules/three/LICENSE'))
 if(testCode)return html
 fs.writeFileSync('index.html',html)
 console.log(Buffer.byteLength(html),'bytes')
}
module.exports=build
if(require.main===module)build().catch(error=>{console.error(error);process.exitCode=1})

