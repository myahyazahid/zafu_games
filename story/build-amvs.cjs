// Private review build. Use only the selected mono slices from Sound Room V2.
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
module.exports=async function bank(){
 const {unzipSync}=await import(pathToFileURL(path.resolve(__dirname,'../prototype/node_modules/three/examples/jsm/libs/fflate.module.js')).href)
 const zip=fs.readFileSync(path.resolve(__dirname,'../output/packages/amvs-sfx-v01.zip'))
 // Skip pre-contact air on strikes. Preserve the long tails for parries and kills.
 const cuts={1:[.038],2:[.143],5:[.078],7:[.012],18:[.10],19:[.02,.46],21:[.012],22:[.012,.30],26:[.034],31:[.24,1.67],35:[.02],40:[.025,.47],41:[.01,.60],42:[.032,.79],53:[0,.34],62:[.085]}
 const files=unzipSync(zip,{filter:f=>Number(f.name.slice(0,2)) in cuts})
 const bank={}
 for(const [name,data] of Object.entries(files)){
  const id=Number(name.slice(0,2)),[offset,end]=cuts[id]
  const wav=Buffer.from(data)
  if(wav.readUInt32LE(24)!==44100||wav.readUInt16LE(22)!==2||wav.readUInt16LE(34)!==16||wav.toString('ascii',36,40)!=='data')throw Error(name)
  const start=Math.floor(offset*44100),length=Math.min((wav.length-44)/4,Math.floor((end||10)*44100))-start
  const pcm=Buffer.alloc(length*2)
  for(let i=0;i<length;i++){
   const j=44+(i+start)*4
   const fade=Math.min(1,i/88,(length-i-1)/1323)
   pcm.writeInt16LE(Math.round((wav.readInt16LE(j)+wav.readInt16LE(j+2))*.5*fade),i*2)
  }
  bank[id]=pcm.toString('base64')
 }
 if(Object.keys(bank).length!==Object.keys(cuts).length)throw Error('Incomplete AMVs bank')
 return bank
}
