// What chapter 1 packs into a build besides the shared cast: its villagers and its voices.
const fs=require('node:fs'),path=require('node:path'),dir=path.join(__dirname,'../assets/environment/duskhollow')
const rows=JSON.parse(fs.readFileSync(path.join(__dirname,'film-lines.json'),'utf8'))
exports.people=()=>Object.fromEntries([['men','folk-men'],['women','folk-women'],['witness','witness'],['horse','horse']].map(([k,f])=>[k,fs.readFileSync(path.join(dir,f+'-v01.glb')).toString('base64')]))
exports.voices=Object.keys(rows).filter(k=>/^V09-P(0[1-8]|1[0-6])-/.test(k))
