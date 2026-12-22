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
const {execFileSync}=require('node:child_process')
const crypto=require('node:crypto')
const scenes=require('./scenes.json')
const en=require('./en.json')
const root=path.resolve('release')
const hash=buf=>crypto.createHash('sha256').update(buf).digest('hex').slice(0,14)
function panel(n){
 const i=n-1,j=Math.floor(i/6),file='../docs/storyboard/gerhana/sheet-'+(j+1)+'.png'
 const crop='crop=trunc(iw/2)-6:trunc(ih/3)-6:'+ (i%2)+'*iw/2+3:'+Math.floor(i%6/2)+'*ih/3+3'
 return execFileSync('ffmpeg',['-loglevel','error','-i',file,'-vf',crop,'-frames:v','1','-c:v','libwebp','-quality','84','-f','webp','pipe:1']).toString('base64')
}
async function build(testCode){
 const files={},packs={}
 function put(dir,name,ext,buf,initial=true){
  const rel=dir+'/'+name+'-'+hash(buf)+'.'+ext
  files[rel]={buf,initial}
  return rel
 }
 for(const {chapter} of scenes){
  if(packs[chapter])continue
  const art={}
  for(const shot of scenes.filter(s=>s.chapter===chapter)){
   art[shot.id]=shot.p.map(panel)
  }
  if(chapter==='escape')art.voices=['P22-1','P23-1','P23-2'].map(t=>base64('voice/'+t+'.ogg'))
  if(chapter==='guardian'){
   art.model=base64('../assets/characters/guardian/runtime/guardian-v01.glb')
   art.voices=['P17-1','P18-1','P20-1','P21-1'].map(t=>base64('voice/'+t+'.ogg'))
  }
  if(chapter==='mirror')art.voices=['P13-1','P13-2','P14-1','P14-2','P15-1','P15-2','P16-1'].map(t=>base64('voice/'+t+'.ogg'))
  if(chapter==='prison'){
   art.lyra=base64('../assets/characters/lyra/runtime/lyra-v01.glb')
   art.voices=['P10-1','P10-2','P10-3','P11-1','P11-2','P12-1'].map(t=>base64('voice/'+t+'.ogg'))
  }
  if(chapter==='ruins')art.voices=['P07-1','P08-1'].map(t=>base64('voice/'+t+'.ogg'))
  if(chapter==='forest')art.voices=['P04-1','P06-1'].map(t=>base64('voice/'+t+'.ogg'))
  if(chapter==='village'){
   art.voices=['P01-1','P01-2'].map(t=>base64('voice/'+t+'.ogg'))
  }
  // The second opening image is also the reference for the live door scene.
  const link=chapter==='village'?';window.zafuPacks.village.CS01.push(window.zafuPacks.village.CS02[0])':''
  packs[chapter]=put('chapters',chapter,'js','window.zafuPacks.'+chapter+'='+JSON.stringify(art)+link,chapter==='village')
 }
 const player=put('shared','player','js','window.zafuPlayer="'+require('node:zlib').deflateRawSync(fs.readFileSync('../prototype/player.glb')).toString('base64')+'"')

 const result=await esbuild.build({
  absWorkingDir:__dirname,stdin:{contents:read('game.js')+(testCode||''),resolveDir:__dirname,sourcefile:'game.js'},nodePaths:[path.resolve('../prototype/node_modules')],
  define:{CHAPTER_URLS:JSON.stringify(packs)},loader:{'.webp':'dataurl','.glb':'base64'},bundle:true,format:'iife',target:'es2022',minify:true,write:false,legalComments:'inline',
  plugins:[{name:'story-assets',setup(build){
   // Keep V2 masters intact. The gameplay camera needs a smaller bark map.
   build.onLoad({filter:/bark[.]webp$/},args=>({
    contents:execFileSync('ffmpeg',['-loglevel','error','-i',args.path,'-vf','scale=768:768','-quality','86','-frames:v','1','-f','webp','pipe:1']),loader:'dataurl'
   }))
   build.onLoad({filter:/crown[.]glb$/},args=>({
    contents:require('node:zlib').deflateRawSync(fs.readFileSync(args.path)),loader:'base64'
   }))
   build.onResolve({filter:/^wolf-model$/},()=>({path:'wolf',namespace:'wolf'}))
   build.onLoad({filter:/.*/,namespace:'wolf'},()=>({contents:base64('../assets/characters/wolf/wolf-rig.glb'),loader:'text'}))
   build.onResolve({filter:/^environment-assets$/},()=>({path:'scenery',namespace:'models'}))
   build.onLoad({filter:/.*/,namespace:'models'},()=>({contents:environment(),loader:'json'}))
   build.onResolve({filter:/\.bank$/},()=>({path:'sounds',namespace:'audio'}))
   build.onLoad({filter:/.*/,namespace:'audio'},()=>({contents:JSON.stringify(bank),loader:'json'}))
  }}]
 })

 const shared=put('shared','runtime','js',result.outputFiles[0].contents)
 const css=read('hud.css')+read('cinema.css')+read('menu.css').replace('ARTWORK',()=>panel(2))
 const html=read('shell.html').replace('/*STYLE*/',()=>css)
  .replace('RUNTIME_URL',shared).replace('PLAYER_URL',player)
  .replace('THREE_LICENSE',()=>read('../prototype/node_modules/three/LICENSE'))
  .replace(/\{\{(\w+)\}\}/g,(_,k)=>{if(!en[k])throw Error(k);return en[k]})
 if(testCode)return html.replace(shared,'data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
 files['index.html']={buf:html,initial:true}
 const manifest=Object.entries(files).map(([file,{buf,initial}])=>({file,initial,bytes:Buffer.byteLength(buf)}))
 const sum=items=>items.reduce((a,f)=>a+f.bytes,0)
 const totals={extracted:sum(manifest),startup:sum(manifest.filter(f=>f.initial))}
 if(totals.extracted>60000000||totals.startup>15000000)throw Error('Size gate failed '+JSON.stringify(totals))
 fs.mkdirSync(root,{recursive:true})
 // Only replace generated entries from our previous manifest, never arbitrary user files.
 const previous=fs.existsSync('size-report.json')?JSON.parse(read('size-report.json')).files:[]
 for(const {file} of previous){
  if(!files[file]&&/^(chapters|shared)\/[a-z]+-[a-f0-9]{14}\.js$/.test(file)){
   const old=path.join(root,file)
   if(fs.existsSync(old)&&file.includes(hash(fs.readFileSync(old))))fs.unlinkSync(old)
  }
 }
 for(const [name,{buf}] of Object.entries(files)){
  const dest=path.join(root,name)
  fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,buf)
 }
 const zip='../output/Zafu-v04.zip'
 execFileSync('python',['-c',`from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
from pathlib import Path
import sys,json
root=Path("release")
names=json.loads(sys.argv[2])
assert sorted(names)==sorted(p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file())
with ZipFile(sys.argv[1],"w") as z:
 for f in sorted(names): z.writestr(ZipInfo(f), (root/f).read_bytes(),compress_type=ZIP_DEFLATED)`,zip,JSON.stringify(Object.keys(files))])
 totals.zip=fs.statSync(zip).size
 if(totals.zip>60000000)throw Error('Archive too large')
 const directories=Object.fromEntries(['shared','chapters','index.html'].map(n=>[n,sum(manifest.filter(f=>f.file.split('/')[0]===n))]))
 fs.writeFileSync('size-report.json',JSON.stringify({totals,directories,files:manifest},null,2)+'\n')
 console.log(totals,directories)
}
module.exports=build
if(require.main===module)build().catch(error=>{console.error(error);process.exitCode=1})

