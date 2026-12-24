const fs=require('node:fs'),path=require('node:path')
const esbuild=require('../prototype/node_modules/esbuild')
process.chdir(__dirname)
async function build(test=false){
 const beds=JSON.parse(fs.readFileSync('../tmp/5d/village-beds.json','utf8'))
 const voices=JSON.parse(fs.readFileSync('../tmp/5d/village-voices.json','utf8'))
 const samples=await require('./build-amvs.cjs')()
 const code=(await esbuild.build({plugins:[{name:'crown',setup(b){b.onLoad({filter:/crown[.]glb$/},a=>({contents:require('node:zlib').deflateRawSync(fs.readFileSync(a.path)),loader:'base64'}))}}],absWorkingDir:__dirname,stdin:{contents:"import chapter from './hollow-guardian.js';import {solo} from './solo.js';chapter(solo())",resolveDir:__dirname},loader:{'.glb':'base64','.webp':'dataurl'},bundle:true,minify:true,write:false,
  alias:{'wolf-model':'./blade-wolf-data.js'},nodePaths:[path.resolve('../prototype/node_modules')],define:{TEST_BUILD:String(test)}})).outputFiles[0].text
 const file=test?'../tmp/5d/g06-test.html':'../output/builds/hollow-guardian-v03.html'
 fs.mkdirSync(path.dirname(file),{recursive:true})
 const glb=f=>require('node:zlib').deflateSync(fs.readFileSync(f),{level:9}).toString('base64')
 fs.writeFileSync(file,fs.readFileSync('hollow-guardian.html','utf8').replace('/*GAME*/',()=>`const filmArt=${JSON.stringify(require('./build-film-art.cjs')(['relic']))},filmVoices=${JSON.stringify(require('./build-film-voices.cjs')(['V05-P17-1','V05-P20-1','V05-P21-1']))},bossData="${glb('../assets/characters/guardian/runtime/guardian-rig-v02.glb')}",hookData="${glb('../assets/environment/spirit-blade/magma-forged-hook-sword-runtime-v01.glb')}",bossClips="${fs.readFileSync('../assets/characters/guardian/animations/guardian-combat-v04.bin').toString('base64')}",lyraData="${glb('../assets/characters/lyra/runtime/lyra-v02.glb')}",bedData=${JSON.stringify(beds)},voiceData=${JSON.stringify(voices)},amvsData=${JSON.stringify(samples)},wolfClips="${fs.readFileSync('../tmp/5b1/poses.bin').toString('base64')}",wolfData="${fs.readFileSync('../assets/characters/wolf/runtime/wolf-rig-v02.glb').toString('base64')}",heroData="${glb('../prototype/player.glb')}",crystalData="${glb('../assets/environment/spirit-blade/crystal-elemental-sword-runtime-v01.glb')}",heroClips="${fs.readFileSync('../assets/characters/wildkeeper/animations/wildkeeper-combat-v04.bin').toString('base64')}";${code}`))
 return path.resolve(file)
}
module.exports=build
if(require.main===module)build().then(console.log)
