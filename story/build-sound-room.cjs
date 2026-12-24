const fs=require('node:fs')
process.chdir(__dirname)
const code=require('../prototype/node_modules/esbuild').buildSync({
 stdin:{contents:"import {unzipSync} from 'three/addons/libs/fflate.module.js';import {villageAudio} from './village-audio.js';globalThis.soundKit={unzipSync,villageAudio}",resolveDir:__dirname},
 nodePaths:[require('node:path').resolve('../prototype/node_modules')],bundle:true,minify:true,write:false
}).outputFiles[0].text
let html=fs.readFileSync('sound-room.html','utf8')
const review=process.argv.includes('--amvs')
if(review){
 const dir='../tmp/5d/amvs-review/'
 const clips=JSON.parse(fs.readFileSync(dir+'index.json','utf8'))
 for(const r of clips){
  r.raw=fs.readFileSync(dir+'raw-'+r.file).toString('base64')
  r.clean=fs.readFileSync(dir+r.file).toString('base64')
 }
 html=html.replace('<h2>In-game sounds',()=>fs.readFileSync('amvs-panel.html','utf8')+'<h2>In-game sounds')
 .replace('▶ Play combat','▶ V4 combat')
 .replace('</script>',()=>fs.readFileSync('amvs-panel.js','utf8').replace('/*BANK*/',()=>JSON.stringify(clips))+'\n</script>')
}
fs.writeFileSync('../output/previews/sound-room-'+(review?'v02':'v01')+'.html',html.replace('/*ENGINE*/',()=>code+'\nconst {unzipSync,villageAudio}=globalThis.soundKit;'))
