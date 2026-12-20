from pathlib import Path
import numpy as np, json,struct,math
from collections import defaultdict,Counter
root=Path('assets/characters/wildkeeper')
tmp=Path('tmp/wk-rig')
tmp.mkdir(parents=True,exist_ok=True)
dst=root/'rig'
review=Path('output/wildkeeper-rig')
source=root/'hasil/wildkeeper-v01-hair-fix.glb'
raw=source.read_bytes()
n=struct.unpack_from('<I',raw,12)[0]
g=json.loads(raw[20:20+n]);data=raw[28+n:]
def v(i):
 e=g['bufferViews'][i];return data[e.get('byteOffset',0):e.get('byteOffset',0)+e['byteLength']]
xyz=np.frombuffer(v(1),'<f4').reshape(-1,3).astype(float)
P=np.column_stack([-xyz[:,2],-xyz[:,0],xyz[:,1]+.5])*1000
p,idx=np.unique(P,axis=0,return_inverse=True);idx=idx.reshape(-1)
t=idx[np.frombuffer(v(0),'<u4').reshape(-1,3)]
edges=np.unique(np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[0,2]]]),axis=1),axis=0)
nb=[[] for j in p]
for a,b in edges:nb[a].append(b);nb[b].append(a)
def islands(cond):
 rem=set(np.flatnonzero(cond))
 while rem:
  l=[rem.pop()]
  for i in l:
   for j in nb[i]:
    if j in rem: l.append(j);rem.remove(j)
  yield l
x,y,z=p.T
