"""Read a downloaded GLB into flat world-space parts. Shared by prepare.py and its previews."""
import io,json,struct
import numpy as np
from PIL import Image

TYPES={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}
SIZES={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}

def matrix(n):
    if 'matrix' in n:return np.array(n['matrix'],float).reshape(4,4).T
    x,y,z,w=n.get('rotation',[0,0,0,1])
    m=np.eye(4)
    m[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
    m[:3,:3]*=n.get('scale',[1,1,1])
    m[:3,3]=n.get('translation',[0,0,0])
    return m

class Source:
    def __init__(self,path):
        b=open(path,'rb').read()
        size=struct.unpack_from('<I',b,12)[0]
        self.j=json.loads(b[20:20+size]);self.data=b[28+size:]
        nodes=self.j['nodes'];self.world=[None]*len(nodes);self.parent=[None]*len(nodes)
        todo=[(i,np.eye(4)) for i in self.j['scenes'][self.j.get('scene',0)]['nodes']]
        while todo:
            i,m=todo.pop()
            self.world[i]=m@matrix(nodes[i])
            for c in nodes[i].get('children',[]):self.parent[c]=i;todo.append((c,self.world[i]))
        self.names={n.get('name',str(i)):i for i,n in enumerate(nodes)}

    def read(self,i):
        a=self.j['accessors'][i];v=self.j['bufferViews'][a['bufferView']]
        n=SIZES[a['type']];t=np.dtype(TYPES[a['componentType']])
        at=v.get('byteOffset',0)+a.get('byteOffset',0)
        out=np.ndarray((a['count'],n),t,self.data,at,(v.get('byteStride',n*t.itemsize),t.itemsize)).copy()
        if a.get('normalized'):out=out.astype(float)/np.iinfo(t).max
        return out

    def image(self,texture):
        if texture is None:return None
        i=self.j['images'][self.j['textures'][texture['index']]['source']]
        v=self.j['bufferViews'][i['bufferView']];at=v.get('byteOffset',0)
        return Image.open(io.BytesIO(self.data[at:at+v['byteLength']]))

    def parts(self):
        """Yield every primitive in world space. Skinned meshes use the pose stored in the nodes."""
        for ni,n in enumerate(self.j['nodes']):
            if 'mesh' not in n or self.world[ni] is None:continue
            mesh=self.j['meshes'][n['mesh']]
            for p in mesh['primitives']:
                a=p['attributes'];pos=self.read(a['POSITION']).astype(float);nor=self.read(a['NORMAL']).astype(float)
                joints=weights=None
                if 'skin' in n:
                    skin=self.j['skins'][n['skin']];joints=np.array(skin['joints'])[self.read(a['JOINTS_0'])] if 'JOINTS_0' in a else None
                if joints is not None:
                    inv=self.read(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float)
                    weights=self.read(a['WEIGHTS_0']).astype(float);weights/=np.maximum(weights.sum(1,keepdims=True),1e-6)
                    mats=np.zeros((len(self.world),4,4))
                    for k,node in enumerate(skin['joints']):mats[node]=self.world[node]@inv[k]
                    m=np.einsum('vk,vkab->vab',weights,mats[joints])
                else:m=np.broadcast_to(self.world[ni],(len(pos),4,4))
                world=np.einsum('vab,vb->va',m[:,:3,:3],pos)+m[:,:3,3]
                nor=np.einsum('vab,vb->va',np.linalg.inv(m[:,:3,:3]).transpose(0,2,1),nor)
                nor/=np.maximum(np.linalg.norm(nor,axis=1,keepdims=True),1e-9)
                faces=self.read(p['indices']).reshape(-1,3).astype(int)
                if np.linalg.det(m[0,:3,:3])<0:faces=faces[:,::-1]
                yield dict(name=mesh.get('name',''),node=ni,material=p.get('material',0),pos=world,nor=nor,
                    uv=self.read(a['TEXCOORD_0']).astype(float),faces=faces,joints=joints,weights=weights)
