"""Build the Lyra runtime skin from the immutable Tripo V1 mesh. Python, Pillow, NumPy."""
import io, json, struct
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[2]/'assets/characters/lyra'
raw = (root/'hasil/lyra-v01.glb').read_bytes()
size = struct.unpack_from('<I',raw,12)[0]
doc = json.loads(raw[20:20+size])
src = raw[28+size:]
def view(i):
    v=doc['bufferViews'][i]
    p=v.get('byteOffset',0)
    return src[p:p+v['byteLength']]

# Tripo faces +X. Normalize to +Z with feet at zero.
prim=doc['meshes'][0]['primitives'][0]
def read(i,dtype):
    a=doc['accessors'][i]
    return np.frombuffer(view(a['bufferView']),dtype).reshape(a['count'],-1)
def turn(v):
    return v[:,[2,1,0]]*np.array([-1,1,1],'f')
attr=prim['attributes']
pos=turn(read(attr['POSITION'],'<f4'))
pos[:,1]+=.5
x,y,z=pos.T
texture=Image.open(io.BytesIO(view(doc['images'][0]['bufferView']))).convert('RGB')
texture.thumbnail((1536,1536),Image.Resampling.LANCZOS)
jpeg=io.BytesIO()
texture.save(jpeg,'JPEG',quality=91,optimize=True)
binary=bytearray()
out=dict(asset={'version':'2.0'},scene=0,scenes=[dict(nodes=[0,1])],nodes=[dict(name='Lyra',mesh=0,skin=0)],accessors=[],bufferViews=[])
def insert(data):
    out['bufferViews'].append(dict(buffer=0,byteOffset=len(binary),byteLength=len(data)))
    binary.extend(data)
    binary.extend(bytes(-len(binary)%4))
    return len(out['bufferViews'])-1
def add(a,t='VEC3',kind=5126,bounds=False):
    item=dict(bufferView=insert(a.tobytes()),componentType=kind,count=len(a),type=t)
    if bounds:
        item.update(min=a.min(0).tolist(),max=a.max(0).tolist())
    out['accessors'].append(item)
    return len(out['accessors'])-1

bones=[('Pelvis',0,.44,0,None),('Spine',0,.52,0,0),('Head',0,.765,0,1)]
for sign,label in [(-1,'L'),(1,'R')]:
    bones.extend([('Arm'+label,.108*sign,.722,0,1),('Elbow'+label,.167*sign,.586,0,len(bones)),
                  ('Thigh'+label,.061*sign,.44,0,0),('Knee'+label,.073*sign,.235,0,len(bones)+2)])
locations=np.array([b[1:4] for b in bones],'<f4')
inverse=[]
for i,(name,_,_,_,parent) in enumerate(bones):
    if parent is not None:
        out['nodes'][parent+1].setdefault('children',[]).append(i+1)
    origin=locations[i]
    out['nodes'].append(dict(name=name,translation=(origin-(0 if parent is None else locations[parent])).tolist()))
    mat=np.eye(4,dtype='<f4')
    mat[3,:3]=-origin
    inverse.append(mat)
out['skins']=[dict(joints=list(range(1,len(bones)+1)),skeleton=1,inverseBindMatrices=add(np.array(inverse),'MAT4'))]
def ramp(v,a,b):
    u=np.clip((v-a)/(b-a),0,1)
    return u*u*(3-2*u)
side=np.where(x<0,3,7)
# The fingertips extend below the hem line. Keep distal arm vertices
# completely out of the skirt and thigh influences, including during reach.
arm=ramp(abs(x),.095+.16*(.7-y),.125+.16*(.7-y))*ramp(y,.36,.40)*(1-ramp(y,.695,.76))
leg=(1-ramp(y,.37,.45))*(1-arm)
head=ramp(y,.73,.79)
spine=ramp(y,.45,.60)
weights=np.zeros((len(x),len(bones)),np.float32)
weights[:,0]=(1-arm)*(1-leg)*(1-spine)
weights[:,1]=(1-arm)*spine*(1-head)
weights[:,2]=(1-arm)*head
for part,w,k in [(arm,ramp(y,.55,.62),0),(leg,ramp(y,.20,.27),2)]:
    weights[np.arange(len(x)),side+k]=part*w
    weights[np.arange(len(x)),side+k+1]=part*(1-w)
joints=np.argsort(-weights,axis=1)[:,:4].astype('u1')
w=np.take_along_axis(weights,joints,1)
w/=w.sum(1,keepdims=True)
data=dict(POSITION=add(pos,bounds=True),NORMAL=add(turn(read(attr['NORMAL'],'<f4'))),
          TEXCOORD_0=add(read(attr['TEXCOORD_0'],'<f4'),'VEC2'),JOINTS_0=add(joints,'VEC4',5121),WEIGHTS_0=add(w,'VEC4'))
out['meshes']=[dict(primitives=[dict(attributes=data,indices=add(read(prim['indices'],'<u4').astype('<u2'),'SCALAR',5123),material=0)])]
out.update(images=[dict(bufferView=insert(jpeg.getvalue()),mimeType='image/jpeg')],textures=[dict(source=0)],
           materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.8),doubleSided=True)],
           buffers=[dict(byteLength=len(binary))])
meta=json.dumps(out,separators=(',',':')).encode()
meta+=b' '*(-len(meta)%4)
dest=root/'runtime/lyra-v01.glb'
dest.parent.mkdir(exist_ok=True)
dest.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(meta)+len(binary),len(meta),b'JSON')+meta+struct.pack('<I4s',len(binary),b'BIN\0')+binary)
print(dest.stat().st_size)
