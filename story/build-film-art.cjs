// Models, pictures and recorded motion of the films as one page constant. Name the kits a chapter needs.
const fs=require('node:fs'),path=require('node:path')
const dir=path.join(__dirname,'../assets/films')
module.exports=(kits=['road','home','relic','hill','dusk','ride'])=>Object.fromEntries([['motion','film-motion-v01.bin'],...kits.map(k=>[k,k+'.glb'])].map(([k,f])=>[k,fs.readFileSync(['dusk','ride'].includes(k)?path.join(dir,'../environment/duskhollow/'+k+'-v01.glb'):path.join(dir,f)).toString('base64')]))
