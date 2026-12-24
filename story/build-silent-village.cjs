const fs=require('node:fs'),path=require('node:path')
const esbuild=require('../prototype/node_modules/esbuild')
process.chdir(__dirname)
async function build(test=false){
 const beds=JSON.parse(fs.readFileSync('../tmp/5d/village-beds.json','utf8'))
 const voices=JSON.parse(fs.readFileSync('../tmp/5d/village-voices.json','utf8'))
 const samples=await require('./build-amvs.cjs')()
 const code=(await esbuild.build({plugins:[{name:'crown',setup(b){b.onLoad({filter:/crown[.]glb$/},a=>({contents:require('node:zlib').deflateRawSync(fs.readFileSync(a.path)),loader:'base64'}))}}],absWorkingDir:__dirname,stdin:{contents:"import chapter from './silent-village.js';import {solo} from './solo.js';chapter(solo())",resolveDir:__dirname},loader:{'.glb':'base64','.webp':'dataurl'},bundle:true,minify:true,write:false,
  alias:{'wolf-model':'./blade-wolf-data.js'},nodePaths:[path.resolve('../prototype/node_modules')],define:{TEST_BUILD:String(test)}})).outputFiles[0].text
 const file=test?'../tmp/5d/test.html':'../output/builds/silent-village-v14.html'
 fs.mkdirSync(path.dirname(file),{recursive:true})
 const guards=['blade','shield-small-a'].map(id=>
  require('node:zlib').deflateSync(fs.readFileSync('../assets/characters/ash-guard/runtime/'+id+'-v01.glb'),{level:9}).toString('base64'))
 const glb=f=>require('node:zlib').deflateSync(fs.readFileSync(f),{level:9}).toString('base64')
 const cast=['eclipse-soldier','eclipse-elite','village-man','village-witch'].map(id=>glb('../assets/characters/village-cast/runtime/'+id+'-v01.glb'))
 fs.writeFileSync(file,fs.readFileSync('silent-village.html','utf8').replace('/*GAME*/',()=>`const foeData=${JSON.stringify(require('../scripts/foe-cast/pack.cjs').pack('village'))},filmArt=${JSON.stringify(require('./build-film-art.cjs')(['road','home','relic']))},filmVoices=${JSON.stringify(require('./build-film-voices.cjs')(['V05-P01-1','V05-P01-2','V05-P01-3','V05-P02-1','V05-P03-1']))},lyraData="${glb('../assets/characters/lyra/runtime/lyra-v02.glb')}",relics={beast:"${glb('../tmp/5d/memory-wolf-v05.glb')}",king:"${glb('../assets/characters/captain/runtime/king-v03.glb')}"},neighborData="${glb('../assets/characters/village-cast/runtime/neighbor-v01.glb')}",bedData=${JSON.stringify(beds)},voiceData=${JSON.stringify(voices)},amvsData=${JSON.stringify(samples)},wolfData='',castData=${JSON.stringify(cast)},motionData="${fs.readFileSync('../assets/characters/village-cast/animations/village-motion-v01.bin').toString('base64')}",guardData=${JSON.stringify(guards)},heroData="${glb('../prototype/player.glb')}",crystalData="${glb('../assets/environment/spirit-blade/crystal-elemental-sword-runtime-v01.glb')}",heroClips="${fs.readFileSync('../assets/characters/wildkeeper/animations/wildkeeper-combat-v04.bin').toString('base64')}";${code}`))
 return path.resolve(file)
}
module.exports=build
if(require.main===module)build().then(console.log)
