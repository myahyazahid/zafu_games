import struct,json,os
f=open("master.glb","rb")
f.seek(12);n,typ=struct.unpack('<II',f.read(8));g=json.loads(f.read(n));bn,bt=struct.unpack('<II',f.read(8));b=f.read(bn)

import numpy as np
from pathlib import Path
def v(i):
 e=g['bufferViews'][i];return b[e['byteOffset']:e['byteOffset']+e['byteLength']]
p=np.frombuffer(v(1),'<f4').reshape(-1,3)
t=np.frombuffer(v(0),'<u4').reshape(-1,3)
uv=np.frombuffer(v(2),'<f4').reshape(-1,2)*4096
if __name__=='__main__':
 for j in (4,5,6):Path(str(j)+('.jpg' if j!=6 else '.png')).write_bytes(v(j))
