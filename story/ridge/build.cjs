const fs=require('node:fs'),path=require('node:path')
const base=path.resolve(__dirname,'../../prototype')
const code=require(base+'/node_modules/esbuild').buildSync({
 entryPoints:[__dirname+'/film.js'],nodePaths:[base+'/node_modules'],bundle:true,
 write:false,minify:true,target:'es2022',define:{TRACK:JSON.stringify(require('./sound.cjs').toString('base64')),PLAYER:JSON.stringify(fs.readFileSync(base+'/player.glb','base64'))}
}).outputFiles[0].text
fs.writeFileSync(path.resolve(__dirname,'../../output/Ridge.html'),fs.readFileSync(__dirname+'/index.html','utf8').replace('/*FILM*/',()=>code.replaceAll('</script','<\\/script')))
