import fs from 'node:fs'
import {MeshoptDecoder} from '../prototype/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js'
await MeshoptDecoder.ready
for(const clip of ['Walk','Gallop','Gallop_Jump','Idle','Idle_HitReact1','Idle_HitReact2']){
 const file='tmp/5b1/'+clip
 const raw=fs.readFileSync(file+'.glb'),n=raw.readUInt32LE(12)
 const meta=JSON.parse(raw.toString('utf8',20,20+n))
 const view=meta.bufferViews[0]
 const bin=raw.subarray(n+28)
 if(!view.extensions?.EXT_meshopt_compression){fs.writeFileSync(file+'.decoded',bin);continue}
 const output=Buffer.alloc(meta.buffers[1].byteLength)
 for(const v of meta.bufferViews){
  const ext=v.extensions.EXT_meshopt_compression
  MeshoptDecoder.decodeGltfBuffer(output.subarray(v.byteOffset,v.byteOffset+v.byteLength),ext.count,ext.byteStride,bin.subarray(ext.byteOffset,ext.byteOffset+ext.byteLength),ext.mode,ext.filter)
 }
 fs.writeFileSync(file+'.decoded',output)
}
