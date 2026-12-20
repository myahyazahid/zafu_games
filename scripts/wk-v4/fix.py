from mathutils.bvhtree import BVHTree
from collections import Counter
faces=tri.tolist();t=v0[tri].mean(1)
def analyze(n,k,x):
 tree=BVHTree.FromPolygons(x.tolist(),faces,all_triangles=True)
 pairs=[(i,j) for i,j in tree.overlap(tree) if i<j and not set(faces[i])&set(faces[j])]
 if not pairs:return
 def part(x,y,z):
  if abs(x)>157 and z>450:return 'hand'
  if z<340:return 'knee'
  if z<565:return 'front' if y<-47 else ('back' if y>40 else 'hip')
  return 'arm' if abs(x)>80 else 'body'
 c=Counter('-'.join(sorted([part(*t[i]),part(*t[j])])) for i,j in pairs)
 print(n,k,len(pairs),dict(c),flush=True)
names=[v.name for v in M.vertex_groups]
W=np.zeros((len(v0),len(names)))
for v in M.data.vertices:
 for vg in v.groups:W[v.index,vg.group]=vg.weight
orig=W.copy()
x,y,z=v0.T
def satw(lo,hi,x):return np.clip((x-lo)/(hi-lo),0,1)
def smoothw(lo,hi,x):
 v=satw(lo,hi,x);return v*v*(3-2*v)
for s,f in sides:
 ii=names.index('Thigh'+f);jj=names.index('Shin'+f)
 total=W[:,ii]+W[:,jj]
 a=(z-287)-(y+11)*.045
 width=73+64*smoothw(-28,30,y)
 w=np.clip(.5+.5*a/width,0,1)
 inside=(x*s>0)&(z>146)&(z<422)
 W[inside,ii]=total[inside]*w[inside];W[inside,jj]=total[inside]*(1-w[inside])
(tmp/'names.json').write_text(json.dumps(names))
if 'refined' in sys.argv:
 W=np.load(tmp/'refined.npy')
for vi in np.flatnonzero(abs(W-orig).max(1)>1.e-6):
 for i in np.flatnonzero(orig[vi]):M.vertex_groups[i].remove([int(vi)])
 for i in np.flatnonzero(W[vi]>1e-6):M.vertex_groups[i].add([int(vi)],float(W[vi,i]),'REPLACE')
def correct(n,k):pass
