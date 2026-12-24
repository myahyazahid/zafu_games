const fs=require('node:fs'),path=require('node:path')
const esbuild=require('../prototype/node_modules/esbuild')
process.chdir(__dirname)
function build(test=false){
 const code=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['journey.js'],bundle:true,minify:true,write:false,
  nodePaths:[path.resolve('../prototype/node_modules')],define:{TEST_BUILD:String(test)}}).outputFiles[0].text
 const file=test?'../tmp/5c/test.html':'../output/builds/journey-v01.html'
 fs.mkdirSync(path.dirname(file),{recursive:true})
 const glb=f=>fs.readFileSync(f).toString('base64')
 fs.writeFileSync(file,fs.readFileSync('journey.html','utf8').replace('/*GAME*/',()=>`const lyraData="${glb('../assets/characters/lyra/runtime/lyra-v01.glb')}",heroData="${glb('../prototype/player.glb')}",crystalData="${glb('../assets/environment/spirit-blade/crystal-elemental-sword-runtime-v01.glb')}";${code}`))
 return path.resolve(file)
}
module.exports=build
if(require.main===module)console.log(build())
