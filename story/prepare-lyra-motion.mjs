import * as T from '../prototype/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../prototype/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const file=s=>fileURLToPath(new URL(s,import.meta.url))
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1})
const g=await new GLTFLoader().parseAsync(new Uint8Array(fs.readFileSync(process.argv[2]||file('../tmp/5a1/ual1.glb'))).buffer,'')
const root=g.scene, mixer=new T.AnimationMixer(root)
const v=new T.Vector3(),pos=n=>root.getObjectByName(n).getWorldPosition(new T.Vector3())
const round=x=>Math.round(x*10000)/10000
const output={}
for(const key of ['Idle_Loop','Walk_Loop','Jog_Fwd_Loop']){
 const clip=g.animations.find(a=>a.name===key)
 mixer.stopAllAction();mixer.clipAction(clip).play()
 const frames=[]
 for(let i=0;i<40;i++){
  mixer.setTime(i*clip.duration/40)
  const pose=[pos('pelvis').y]
  for(const side of ['_l','_r']){
   const dir=(a,b)=>{v.subVectors(pos(b+side),pos(a+side));return Math.atan2(-v.z,-v.y)}
   const hip=dir('thigh','calf'),arm=dir('upperarm','lowerarm')
   pose.push(hip,dir('calf','foot')-hip,arm,dir('lowerarm','hand')-arm)
  }
  frames.push(pose.map(round))
 }
 console.log(key,frames[0],frames[20])
 output[key]=frames
}
fs.writeFileSync(file('../assets/characters/lyra/runtime/lyra-ual-v03.json'),JSON.stringify(output))
