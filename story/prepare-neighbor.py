import json,struct,io,sys
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]
out=root/'assets/characters/village-cast'
tmp=out/'hasil/neighbor-v01'
def write(path,j,data):
 raw=json.dumps(j,separators=(',',':')).encode()
 raw+=b' '*(-len(raw)%4)
 path.parent.mkdir(exist_ok=True,parents=True)
 path.write_bytes(struct.pack('<4sIIII',b'glTF',2,len(raw)+len(data)+28,len(raw),0x4e4f534a)+raw+struct.pack('<II',len(data),0x004e4942)+data)
import numpy as np
import zipfile
from scipy.spatial.transform import Rotation
from urllib.parse import unquote

# Only the upper body is visible above the sill. Rotate both sleeves into a
# relaxed pose and retain a separate neck pivot for the startled look.
z=zipfile.ZipFile(tmp/'universal-base-v01.zip')
scene=dict(asset=dict(version='2.0',copyright='Quaternius CC0'),scene=0,scenes=[dict(nodes=[0,1])],
 nodes=[],meshes=[],buffers=[],bufferViews=[],accessors=[],textures=[],images=[],materials=[])
buf=bytearray()
def view(raw):
 idx=len(scene['bufferViews'])
 scene['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(raw)))
 buf.extend(raw);buf.extend(bytes(-len(buf)%4))
 return idx
def accessor(a):
 idx=len(scene['accessors'])
 item=dict(bufferView=view(a.tobytes()),componentType=5126 if a.dtype.kind=='f' else 5123,count=len(a),type='SCALAR' if a.ndim==1 else 'VEC'+str(a.shape[1]))
 if a.ndim==2 and a.shape[1]==3:item.update(min=a.min(0).tolist(),max=a.max(0).tolist())
 scene['accessors'].append(item)
 return idx
mats={}
def paint(name,raw):
 if name in mats:return mats[name]
 im=Image.open(io.BytesIO(raw)).convert('RGB')
 im.thumbnail((512,512))
 dst=io.BytesIO();im.save(dst,'JPEG',quality=86)
 i=len(mats);mats[name]=i
 scene['images'].append(dict(mimeType='image/jpeg',bufferView=view(dst.getvalue())))
 scene['textures'].append(dict(source=i))
 scene['materials'].append(dict(name=name,doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=i),baseColorFactor=[.24,.145,.085,1] if 'Hair' in name else [1,1,1,1],metallicFactor=0,roughnessFactor=.85)))
 return i
parts=[[],[]]
for file in ['Male_Peasant','Superhero_Male_FullBody','Hair_SimpleParted','Hair_Beard']:
 head=file!='Male_Peasant'
 if head:
  loc=next(n for n in z.namelist() if n.endswith('/'+file+'.gltf') and 'Origin' not in n)
  read=lambda s:z.read(loc.rsplit('/',1)[0]+'/'+unquote(s))
  j=json.loads(z.read(loc))
 else:
  read=lambda s:(tmp/s).read_bytes()
  j=json.loads(read(file+'.gltf'))
 data=read(j['buffers'][0]['uri'])
 def array(i):
  a=j['accessors'][i];v=j['bufferViews'][a['bufferView']]
  dtype={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']]
  size={'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']]
  return np.frombuffer(data,dtype,count=a['count']*size,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,size)
 for m in j['meshes']:
  if not head and not m['name'].endswith(('Arms','Body')):continue
  for p in m['primitives']:
   a=p['attributes']
   x=array(a['POSITION']).copy();norm=array(a['NORMAL']).copy();uv=array(a['TEXCOORD_0'])
   tri=array(p['indices']).reshape(-1,3)
   if head:
    tri=tri[np.all((x[tri,1]>1.495)&(abs(x[tri,0])<.108),axis=1)]
    x-=np.array([0,1.56,0]);x*=1.16
   else:
    for side in [-1,1]:
     angle=np.clip((x[:,0]*side-.15)/.12,0,1)*-side*1.28
     rot=Rotation.from_euler('z',angle[:,None])
     pivot=np.array([side*.205,1.45,-.04])
     x[:]=rot.apply(x-pivot)+pivot
     norm[:]=rot.apply(norm)
   used,ind=np.unique(tri.flatten(),return_inverse=True)
   assert len(used)<65535
   mat=j['materials'][p['material']]
   tex=mat['pbrMetallicRoughness']['baseColorTexture']['index']
   uri=j['images'][j['textures'][tex]['source']]['uri']
   material=paint(mat['name'],read(uri))
   parts[int(head)].append(dict(attributes=dict(POSITION=accessor(x[used]),NORMAL=accessor(norm[used]),TEXCOORD_0=accessor(uv[used])),indices=accessor(ind.astype('<u2').reshape(-1)),material=material))
for i,name in enumerate(['Tunic','Lookout']):
 scene['nodes'].append(dict(name=name,mesh=i,translation=[0,1.56 if i else 0,0]))
 scene['meshes'].append(dict(primitives=parts[i]))
scene['buffers']=[dict(byteLength=len(buf))]
write(out/'runtime/neighbor-v01.glb',scene,buf)
print(len(buf))
