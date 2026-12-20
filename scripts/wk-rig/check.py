from model import *
import hashlib
b=(dst/'wildkeeper-rig-v1.glb').read_bytes()
ln=struct.unpack_from('<I',b,12)[0];doc=json.loads(b[20:20+ln]);d=b[28+ln:]
def acc(k,dt):
 view=doc['bufferViews'][doc['accessors'][k]['bufferView']]
 return np.frombuffer(d[view['byteOffset']:view['byteOffset']+view['byteLength']],dt).reshape(doc['accessors'][k]['count'],-1)
for i in (0,2,4,5,6):
 a=doc['bufferViews'][i];assert v(i)==d[a['byteOffset']:a['byteOffset']+a['byteLength']]
data=doc['meshes'][0]['primitives'][0]['attributes']
w=acc(data['WEIGHTS_0'],'<f4')
j=acc(data['JOINTS_0'],'u1')
assert np.max(abs(w.sum(1)-1))<1.e-5 and (w>=0).all()
sk=doc['skins'][0];assert j.max()<len(sk['joints'])
ib=acc(sk['inverseBindMatrices'],'<f4').reshape(-1,4,4).transpose((0,2,1))
absmt={}
def tree(i,parent):
 a=doc['nodes'][i]
 x,y,z,w=a['rotation']
 u=np.array([[0,-z,y],[z,0,-x],[-y,x,0]])
 r=np.eye(4);r[:3,:3]+=2*w*u+2*u@u;r[:3,3]=a['translation']
 absmt[i]=parent@r
 for child in a.get('children',[]):tree(child,absmt[i])
tree(sk['skeleton'],np.eye(4))
check=np.array([absmt[i] for i in sk['joints']])@ib
print('max bind matrix error',abs(check-np.eye(4)).max());assert abs(check-np.eye(4)).max()<1.e-5
print('source texture streams, indices and UVs identical')
print('skin nodes',len(absmt),'weighted bones',len(np.unique(j[w>0])),'weight error',abs(w.sum(1)-1).max())
print('animated?',doc.get('animations'))
print('tangent signs:',np.unique(acc(4,'i1')[:,3]))
print('nodes',len(doc['nodes']))
print(doc['accessors'][1])
print('file hash',hashlib.sha256(b).hexdigest())
