// One offline page for all seven chapters. Shared models, voices and motion are embedded once.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib')
const esbuild=require('../prototype/node_modules/esbuild')
process.chdir(__dirname)
const sources={village:'silent-village',forest:'whispering-forest',ruins:'forbidden-ruins',prison:'the-prisoner',mirror:'mirror-hall',guardian:'hollow-guardian',escape:'the-escape'}
const glb=f=>zlib.deflateSync(fs.readFileSync(f),{level:9}).toString('base64')
const raw=f=>fs.readFileSync(f).toString('base64')
// Reuse the styles and HUD of each standalone page, so both exports look the same.
function page(name){
 const html=fs.readFileSync(name+'.html','utf8')
 const [,style]=html.match(/<style>([\s\S]*?)<\/style>/),[,body]=html.match(/<canvas><\/canvas>([\s\S]*?)<script>/)
 const [,credits]=body.match(/<footer>([\s\S]*?)<\/footer>/)
 return {style,body,credits:credits.split('<br>').map(s=>s.trim())}
}
async function build(test=false){
 const code=(await esbuild.build({plugins:[{name:'crown',setup(b){b.onLoad({filter:/(crown|forest-v\d+)[.]glb$/},a=>({contents:zlib.deflateRawSync(fs.readFileSync(a.path)),loader:'base64'}))}}],
  absWorkingDir:__dirname,entryPoints:['campaign.js'],loader:{'.glb':'base64','.webp':'dataurl'},bundle:true,minify:true,write:false,
  alias:{'wolf-model':'./blade-wolf-data.js'},nodePaths:[path.resolve('../prototype/node_modules')],define:{TEST_BUILD:String(test)}})).outputFiles[0].text
 const people='../assets/characters/',cast=id=>glb(people+'village-cast/runtime/'+id+'-v01.glb'),guard=id=>glb(people+'ash-guard/runtime/'+id+'-v01.glb')
 const data={
  pages:Object.fromEntries(Object.entries(sources).map(([id,name])=>[id,page(name)])),
  filmArt:require('./build-film-art.cjs')(),
  filmVoices:require('./build-film-voices.cjs')(),
  bedData:JSON.parse(fs.readFileSync('../tmp/5d/village-beds.json','utf8')),
  voiceData:JSON.parse(fs.readFileSync('../tmp/5d/village-voices.json','utf8')),
  amvsData:await require('./build-amvs.cjs')(),
  heroData:glb('../prototype/player.glb'),
  heroClips:raw(people+'wildkeeper/animations/wildkeeper-combat-v04.bin'),
  crystalData:glb('../assets/environment/spirit-blade/crystal-elemental-sword-runtime-v01.glb'),
  motionData:raw(people+'village-cast/animations/village-motion-v01.bin'),
  guardData:['blade','shield-small-a'].map(guard),
  duskData:require('./dusk-files.cjs').people(),
  wolfClips:raw('../tmp/5b1/poses.bin'),wolfData:raw(people+'wolf/runtime/wolf-rig-v02.glb'),
  rangedData:['warrior',null,'rogue',null,null,'crossbow','arrow',null,'quiver'].map(id=>id&&guard(id)),
  axeData:guard('axe'),lyraData:glb(people+'lyra/runtime/lyra-v02.glb'),
  relics:Object.fromEntries(['king','beast','mask','cage','door','frame','pier'].map(k=>[k,glb(k==='pier'?'../assets/environment/prison/mirror-frame-lod.glb':k==='beast'?'../tmp/5d/memory-wolf-v05.glb':k==='king'?people+'captain/runtime/king-v03.glb':'../assets/environment/mirror-hall/'+k+'-v03.glb')])),
  bossData:glb(people+'guardian/runtime/guardian-rig-v02.glb'),bossClips:raw(people+'guardian/animations/guardian-combat-v04.bin'),
  hookData:glb('../assets/environment/spirit-blade/magma-forged-hook-sword-runtime-v01.glb')
 }
 const units=Object.fromEntries(['eclipse-soldier','eclipse-elite','village-man'].map(id=>[id,cast(id)]))
 const roles=`const units=${JSON.stringify(units)},pair=[units['eclipse-soldier'],units['eclipse-elite']],casts={village:Object.values(units),forest:pair,ruins:pair.slice(0,1),prison:pair,mirror:pair};const foes=${JSON.stringify(Object.fromEntries(Object.keys(sources).map(id=>[id,require('../scripts/foe-cast/pack.cjs').pack(id)])))};`
 const file=test?'../tmp/5d/campaign-test.html':'../output/builds/campaign-v11.html'
 fs.mkdirSync(path.dirname(file),{recursive:true})
 const script=(roles+'const '+Object.entries(data).map(([k,v])=>k+'='+JSON.stringify(v)).join(',')+';').replaceAll('</','<\\/')+code
 fs.writeFileSync(file,fs.readFileSync('campaign.html','utf8').replace('/*GAME*/',()=>script))
 return path.resolve(file)
}
module.exports=build
if(require.main===module)build().then(f=>console.log(f,fs.statSync(f).size))
