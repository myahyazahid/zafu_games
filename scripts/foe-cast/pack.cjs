// Guest enemies of each chapter, packed for the offline builds.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib')
const files={orc:'orc-berserk',troll:'troll',archer:'crossbow-lady',golem:'wild-golem',stelae:'stelae-knight',dragonkin:'dragonkin',sentinel:'armored-knight',minotaur:'minotaur',bronze:'bronze-knight',hound:'magma-hound',reaper:'winged-reaper'}
const chapters={village:['orc','troll'],forest:['archer','golem'],ruins:['stelae','dragonkin'],prison:['sentinel','minotaur'],mirror:['bronze'],guardian:[],escape:['hound','reaper']}
const file=id=>path.resolve(__dirname,'../../assets/characters',files[id],'runtime',files[id]+'-v01.glb')
const pack=chapter=>Object.fromEntries(chapters[chapter].map(id=>[id,zlib.deflateSync(fs.readFileSync(file(id)),{level:9}).toString('base64')]))
module.exports={files,chapters,pack}
