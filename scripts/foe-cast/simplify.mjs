// Reduce one mesh with meshoptimizer while keeping UV and normal seams. Called by prepare.py.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const [,,dir,target,error='0.02']=process.argv
const require=createRequire(process.env.MESHOPT||import.meta.url)
const {MeshoptSimplifier:S}=await import(pathToFileURL(require.resolve('meshoptimizer')))
await S.ready
const bin=(name,T)=>{const b=fs.readFileSync(dir+'/'+name);return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}
const index=bin('index.bin',Uint32Array),position=bin('position.bin',Float32Array),extra=bin('extra.bin',Float32Array)
const [out,drift]=S.simplifyWithAttributes(index,position,3,extra,5,[1.2,1.2,.35,.35,.35],null,target*3,+error,['Permissive'].filter(()=>false))
fs.writeFileSync(dir+'/index.bin',new Uint8Array(out.buffer,out.byteOffset,out.byteLength))
console.log(index.length/3+' -> '+out.length/3+' triangles, error '+drift.toFixed(4))
