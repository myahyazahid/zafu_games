from mathutils.kdtree import KDTree
tree=KDTree(len(v0))
for j,point in enumerate(sourceVerts):tree.insert(point,j)
tree.balance()
def acc(i,dt):
 a=g['accessors'][i];view=g['bufferViews'][a['bufferView']]
 return np.frombuffer(D,dtype=dt,count=view['byteLength']//np.dtype(dt).itemsize,offset=view.get('byteOffset',0)).reshape(a['count'],-1)
def updateskin():
 attr=g['meshes'][0]['primitives'][0]['attributes'];pts=acc(attr['POSITION'],'<f4')
 idx=[]
 for x,y,z in pts:
  _,vi,dist=tree.find(V((x,-z,y))/K)
  assert dist<.01
  idx.append(vi)
 assert len(set(idx))==len(v0)
 pts[:,1]=v0[idx,2]*K
 g['accessors'][attr['POSITION']].update(min=pts.min(0).tolist(),max=pts.max(0).tolist())
 # Export ankle, knee and upper body rest matrices with the adjusted proportions.
 mat=Matrix.Rotation(-pi/2,4,'X')
 ib=acc(g['skins'][0]['inverseBindMatrices'],'<f4')
 for i,node in enumerate(g['nodes'][1:]):
  b=R.data.bones[node['name']]
  world=mat@b.matrix_local
  local=(mat@b.parent.matrix_local).inverted()@world if b.parent else world
  q=local.to_quaternion().normalized()
  node.update(translation=list(local.translation),rotation=[q.x,q.y,q.z,q.w])
  ib[i]=np.array(world.inverted()).T.ravel()
 joints=acc(attr['JOINTS_0'],'u1');weights=acc(attr['WEIGHTS_0'],'<f4')
 ref=[g['nodes'][j]['name'] for j in g['skins'][0]['joints']]
 arr=np.zeros((len(v0),len(ref)))
 for v in M.data.vertices:
  for w in v.groups:arr[v.index,ref.index(M.vertex_groups[w.group].name)]=w.weight
 assert np.abs(arr.sum(1)-1).max()<.00001 and ((arr>0).sum(1)<=4).all()
 order=np.argsort(-arr,axis=1)[:,:4];joints[:]=order[idx]
 weights[:]=np.take_along_axis(arr,order,axis=1)[idx]
 print('WEIGHTS',weights.shape,abs(weights.sum(1)-1).max(),flush=True)
updateskin()
