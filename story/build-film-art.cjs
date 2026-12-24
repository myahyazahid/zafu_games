// Models, pictures and recorded motion of the films as one page constant. Name the kits a chapter needs.
const fs=require('node:fs'),path=require('node:path')
const dir=path.join(__dirname,'../assets/films')
module.exports=(kits=['road','home','relic','hill'])=>Object.fromEntries([['motion','film-motion-v01.bin'],...kits.map(k=>[k,k+'.glb'])].map(([k,f])=>[k,fs.readFileSync(path.join(dir,f)).toString('base64')]))
