const fs=require('node:fs'),esbuild=require('esbuild')
process.chdir(__dirname)
const text=p=>fs.readFileSync(p,'utf8')
const sounds=Object.fromEntries(fs.readdirSync('sounds').filter(n=>n.endsWith('.ogg')).map(n=>[n.slice(0,-4),fs.readFileSync('sounds/'+n).toString('base64')]))
fs.writeFileSync('sounds.bank',JSON.stringify(sounds))
const js=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['./game.js'],loader:{'.bank':'json'},bundle:true,format:'iife',target:'es2022',minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
const html=text('shell.html').replace('/*STYLE*/',()=>text('style.css')).replace('/*BUNDLE*/',()=>js.replace(/<\/script/gi,'<\\/script')).replace('MODEL_DATA',()=>fs.readFileSync('player.glb').toString('base64')).replace('THREE_LICENSE',()=>text('node_modules/three/LICENSE'))
fs.writeFileSync('index.html',html)
console.log('index.html',Buffer.byteLength(html),'bytes')
