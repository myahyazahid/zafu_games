// The recorded takes as one page constant. Pass take names to embed only those.
const fs=require('node:fs'),path=require('node:path')
const lines=require('./film-lines.json')
module.exports=(ids=Object.keys(lines))=>Object.fromEntries(ids.map(id=>[id,fs.readFileSync(path.join(__dirname,'voice',id+'.ogg')).toString('base64')]))
