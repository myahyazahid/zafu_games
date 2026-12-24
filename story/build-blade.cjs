const fs=require('node:fs'),path=require('node:path')
const esbuild=require('../prototype/node_modules/esbuild')
process.chdir(__dirname)
function build(test=false){
 const code=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['blade.js'],bundle:true,minify:true,write:false,
  alias:{'wolf-model':'./blade-wolf-data.js'},nodePaths:[path.resolve('../prototype/node_modules')],define:{TEST_BUILD:String(test)}}).outputFiles[0].text
 const file=test?'../tmp/5a/test.html':'../output/builds/spirit-blade-v07.html'
 fs.mkdirSync(path.dirname(file),{recursive:true})
 const guards=['warrior','minion','rogue','blade','axe','crossbow','arrow','shield-small-a','quiver'].map(id=>
  require('node:zlib').deflateSync(fs.readFileSync('../assets/characters/ash-guard/runtime/'+id+'-v01.glb'),{level:9}).toString('base64'))
 const glb=f=>fs.readFileSync(f).toString('base64')
 fs.writeFileSync(file,fs.readFileSync('blade.html','utf8').replace('/*GAME*/',()=>`const guardData=${JSON.stringify(guards)},wolfClips="${glb('../tmp/5b1/poses.bin')}",wolfData="${glb('../assets/characters/wolf/runtime/wolf-rig-v02.glb')}",heroData="${glb('../prototype/player.glb')}",bossData="${glb('../assets/characters/guardian/runtime/guardian-rig-v02.glb')}",hookData="${glb('../assets/environment/spirit-blade/magma-forged-hook-sword-runtime-v01.glb')}",crystalData="${glb('../assets/environment/spirit-blade/crystal-elemental-sword-runtime-v01.glb')}",heroClips="${glb('../assets/characters/wildkeeper/animations/wildkeeper-combat-v04.bin')}",bossClips="${glb('../assets/characters/guardian/animations/guardian-combat-v04.bin')}";${code}`))
 return path.resolve(file)
}
module.exports=build
if(require.main===module)console.log(build())
