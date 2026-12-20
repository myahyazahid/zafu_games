import json,struct,numpy as np
from pathlib import Path
from scipy.spatial.transform import Rotation
p=Path('tmp/wk-v4').resolve()
b=Path('assets/characters/wildkeeper/animations/wildkeeper-v4.glb').read_bytes()
l=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+l]);D=b[28+l:]
def acc(i):
 a=g['accessors'][i];view=g['bufferViews'][a['bufferView']]
 return np.frombuffer(D,dtype='<f4',count=view['byteLength']//4,offset=view.get('byteOffset',0)).reshape(a['count'],-1)
names=json.loads((p/'names.json').read_text());nodes=g['nodes']
parent={c:i for i,n in enumerate(nodes) for c in n.get('children',[])}
ib=acc(g['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
C=np.eye(4);C[1:3,1:3]=[[0,1],[-1,0]]
for an in g['animations']:
 n=an['name']
 if n=='Idle':continue
 ang={};pos={}
 for ch in an['channels']:
  target=ch['target'];vals=acc(an['samplers'][ch['sampler']]['output'])
  a=np.empty((len(vals)*2-1,vals.shape[1]))
  a[::2]=vals;a[1::2]=.5*(vals[:-1]+vals[1:])
  (ang if target['path']=='rotation' else pos)[target['node']]=a
 m=len(a);glob={}
 jv=[]
 for i,node in enumerate(nodes[1:],1):
  h=np.tile(np.eye(4),(m,1,1));h[:,:3,:3]=Rotation.from_quat(ang[i]).as_matrix()
  h[:,:3,3]=pos.get(i,node['translation'])
  glob[i]=glob.get(parent.get(i),np.eye(4))@h
  jv.append(C.T@glob[i]@ib[i-1]@C)
 jj=[names.index(node['name']) for node in nodes[1:]]
 q=np.stack(jv,axis=1)[:,np.argsort(jj),:3]
 print(n,np.max(abs(q[::2]-np.load(p/('mats-'+n+'.npy')))))
 np.save(p/('inter-'+n),q)
