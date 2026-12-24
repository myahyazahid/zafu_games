"""Skin the approved Tripo V2 in its native +X forward, Y up coordinates."""
from pathlib import Path
import json,struct,numpy as np
from PIL import Image
from io import BytesIO
base=Path(__file__).resolve().parents[1]/'assets/characters/guardian'
b=(base/'hasil/guardian-v02.glb').read_bytes()
length=struct.unpack_from('<I',b,12)[0]
j=json.loads(b[20:20+length])
blob=b[28+length:]
def data(i):
 v=j['bufferViews'][i]
 a=v.get('byteOffset',0)
 return blob[a:a+v['byteLength']]
mesh=j['meshes'][0]['primitives'][0]
pos=j['accessors'][mesh['attributes']['POSITION']]
v=np.frombuffer(data(pos['bufferView']),dtype='<f4').reshape(-1,3)

assert len(v)==13307 and len(j['nodes'])==1 and pos['type']=='VEC3'
nodes=j['nodes']
nodes[0].update(name='GuardianArmor',skin=0)
origins={}
names={}
def joint(name,parent,x,y,z):
    origin=np.array([x,y,z])
    local=origin-origins[parent] if parent else origin
    if parent:
        nodes[names[parent]+1].setdefault('children',[]).append(len(nodes))
    names[name]=len(nodes)-1
    origins[name]=origin
    nodes.append(dict(name=name,translation=local.tolist()))

joint('Pelvis',None,0,-.046,0)
joint('Spine','Pelvis',0,.045,0)
joint('Chest','Spine',0,.142,0)
joint('Head','Chest',0,.304,0)
for side,s in [('R',1),('L',-1)]:
    joint('Arm'+side,'Chest',-.022,.218,.185*s)
    joint('Elbow'+side,'Arm'+side,-.026,.105,.237*s)
    joint('Wrist'+side,'Elbow'+side,-.014,-.051,.281*s)
    joint('Grip'+side,'Wrist'+side,.031,-.108,.274*s)
    joint('Thigh'+side,'Pelvis',0,-.042,.089*s)
    joint('Knee'+side,'Thigh'+side,.018,-.174,.106*s)
    joint('Foot'+side,'Knee'+side,.008,-.404,.119*s)
    joint('Toe'+side,'Foot'+side,.101,-.461,.119*s)
j['scenes'][0]['nodes'].append(1)

def smooth(x,lo,hi):
    t=min(1,max(0,(x-lo)/(hi-lo)))
    return t*t*(3-2*t)

# Bind hard plates to a single joint. Blend the narrow bridges at hinges.
weights=np.zeros((len(v),len(names)))
for i,(x,y,z) in enumerate(v.tolist()):
    side='R' if z>0 else 'L'
    r=abs(z)
    arm=smooth(r,.144,.201) if y>.127 else float(y>-.19 and r>.188)
    arm*=1-smooth(y,.275,.33)
    elbow=1-smooth(y,.081,.124)
    wrist=1-smooth(y,-.061,-.039)
    leg=(1-smooth(y,-.084,-.02))*smooth(r,.014,.059) if y>-.105 else 1.
    knee=1-smooth(y,-.206,-.151)
    foot=1-smooth(y,-.431,-.382)
    toe=smooth(x,.091,.126)
    head=smooth(y,.282,.354)*(1-smooth(r,.12,.19))
    spine=smooth(y,.008,.086)
    chest=smooth(y,.104,.174)
    normal=(1-arm)*(1-leg)
    for bone,w in [('Arm',arm*(1-elbow)),('Elbow',arm*elbow*(1-wrist)),('Wrist',arm*wrist),
                   ('Thigh',(1-arm)*leg*(1-knee)),('Knee',(1-arm)*leg*knee*(1-foot)),
                   ('Foot',(1-arm)*leg*foot*(1-toe)),('Toe',(1-arm)*leg*foot*toe)]:
        weights[i,names[bone+side]]=w
    weights[i,:4]=np.array([1-spine,spine*(1-chest),chest*(1-head),head])*normal
assert np.allclose(weights.sum(1),1)
assert not weights[v[:,1]<-.2][:,[names[n] for n in ['WristR','WristL']]].any()
idx=np.argsort(-weights,axis=1)[:,:4]
w=np.take_along_axis(weights,idx,axis=1)
assert np.allclose(w.sum(1),1)
ibm=np.tile(np.eye(4),(len(names),1,1))
ibm[:,3,:3]=-np.array(list(origins.values()))

buf=bytearray()
def append(raw):
    buf.extend(bytes(-len(buf)%4))
    loc=len(buf)
    buf.extend(raw)
    return dict(buffer=0,byteOffset=loc,byteLength=len(raw))

images={desc['bufferView']:(i,desc) for i,desc in enumerate(j['images'])}
for n,view in enumerate(j['bufferViews']):
    raw=data(n)
    if n in images:
        i,desc=images[n]
        edge=[2048,512,1024][i]
        stream=BytesIO()
        img=Image.open(BytesIO(raw)).convert('RGB').resize((edge,edge),Image.Resampling.LANCZOS)
        img.save(stream,'JPEG',quality=[88,76,89][i],subsampling=0,optimize=True)
        desc['mimeType']='image/jpeg'
        raw=stream.getvalue()
    view.update(append(raw))

def accessor(a,kind,dtype='<f4'):
    j['bufferViews'].append(append(a.astype(dtype).tobytes()))
    j['accessors'].append(dict(bufferView=len(j['bufferViews'])-1,componentType=5126 if dtype=='<f4' else 5121,
                               count=len(a),type=kind))
    return len(j['accessors'])-1

mesh['attributes'].update(JOINTS_0=accessor(idx,'VEC4','u1'),WEIGHTS_0=accessor(w,'VEC4'))
j['skins']=[dict(name='HollowGuardian',joints=list(range(1,len(nodes))),skeleton=1,
                 inverseBindMatrices=accessor(ibm,'MAT4'))]
j['buffers'][0]['byteLength']=len(buf)
buf.extend(bytes(-len(buf)%4))
meta=json.dumps(j,separators=(',',':')).encode()
meta+=b' '*(-len(meta)%4)
dest=base/'runtime/guardian-rig-v02.glb'
dest.parent.mkdir(exist_ok=True)
dest.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(meta)+len(buf),len(meta),b'JSON')
                 +meta+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
print(dest,len(names),'bones',dest.stat().st_size,'bytes')
