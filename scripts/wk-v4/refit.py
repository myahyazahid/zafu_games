from mathutils.bvhtree import BVHTree
import numpy as np
from pathlib import Path
import sys
p=Path('tmp/wk-v4');tri=np.load(p/'tri.npy');v=np.load(p/'v0.npy')
W=np.load(p/'seed.npy')
J=np.argsort(-W,axis=1)[:,:4];w0=np.take_along_axis(W,J,axis=1);w=w0.copy()
mask=w0>0
frames=[];mats=[]
for n in ['Walk','Run','Sprint','JumpLand','DodgeRoll','SolarLance','SpiritBloom']:
 a=np.load(p/('inter-'+n+'.npy'));a[:,:,:,3]/=.00172
 for k,b in enumerate(a):
  frames.append(n+str(k));mats.append(b)
mats=np.array(mats)
def posed(f,ids):
 return np.einsum('...kij,...j->...ki',mats[f[...,None],J[ids]],np.c_[v,np.ones(len(v))][ids])
def sat(A,B):
 ea=A-np.roll(A,1,axis=1);eb=B-np.roll(B,1,axis=1)
 ax=np.concatenate((np.cross(ea[:,0],ea[:,1])[:,None],np.cross(eb[:,0],eb[:,1])[:,None],np.cross(ea[:,:,None],eb[:,None,:]).reshape(-1,9,3)),axis=1)
 ax/=np.maximum(1e-12,np.linalg.norm(ax,axis=2)[:,:,None])
 ax=np.concatenate((ax,-ax),axis=1)
 sep=np.min(ax@A.transpose(0,2,1),axis=2)-np.max(ax@B.transpose(0,2,1),axis=2)
 sep[np.linalg.norm(ax,axis=2)<.999]=-999
 return ax[np.arange(len(ax)),sep.argmax(1)]
def get_hits(ids,allf=False):
 ix=np.flatnonzero(np.isin(tri,ids).any(1))
 faces=tri[ix].tolist()
 vi,sub=np.unique(tri[ix],return_inverse=True)
 sub=sub.reshape(-1,3).tolist()
 hits=[]
 for f in range(len(frames)):
  if allf==False and len(vi)>1800 and f not in active:continue
  pts=np.einsum('nk,nkj->nj',w[vi],posed(np.array(f),vi))
  b=BVHTree.FromPolygons(pts.tolist(),sub,all_triangles=True)
  for i,j in b.overlap(b):
   if i<j and not set(faces[i])&set(faces[j]):hits.append((f,ix[i],ix[j]))
 return hits
active=set(range(len(frames)))
u=np.flatnonzero((v[:,2]>318)&(v[:,2]<869))
pairs=set()
for it in range(27):
 hits=get_hits(u,it==0)
 print('pass',it,'count',len(hits),'frames',len(set(f for f,i,j in hits)),'dw',np.max(np.abs(w-w0)),flush=True)
 if not hits:break
 if it==0:
  for f,i,j in hits[::max(1,len(hits)//8)]:print(frames[f],np.int32(v[tri[i]].mean(0)),np.int32(v[tri[j]].mean(0)))
 pairs.update(hits)
 F,I,L=np.array(sorted(pairs)).T
 ids=np.hstack((tri[I],tri[L]))
 u=np.unique(ids)
 u=np.flatnonzero(np.min(np.sum((v[:,None,:]-v[u][None,:,:])**2,axis=2),axis=1)<35**2)
 if it==0:active=set(F)
 ps=posed(F[:,None],ids)
 pts=np.einsum('ijk,ijkl->ijl',w[ids],ps)
 ax=sat(pts[:,:3],pts[:,3:])
 # All nine vertex-pair inequalities of a separating axis
 n=np.einsum('ijkl,il->ijk',ps,ax)
 n-=np.mean(n,axis=-1,keepdims=True)
 P=np.repeat(ids[:,:3],3,axis=1).ravel();Q=np.tile(ids[:,3:],(1,3)).ravel()
 def grad(t,x):
  m=mask[x];return (t-(t*m).sum(1)[:,None]/m.sum(1)[:,None])*m
 G=grad(np.repeat(n[:,:3],3,axis=1).reshape(-1,4),P)
 H=grad(-np.tile(n[:,3:],(1,3,1)).reshape(-1,4),Q)
 abspt=np.einsum('ijk,ik->ij',pts,ax)
 d0=(np.repeat(abspt[:,:3],3,axis=1)-np.tile(abspt[:,3:],(1,3))).ravel()
 d=d0-((G*w[P]+H*w[Q]).sum(1))
 ii=np.flatnonzero(d0<8)
 G,H,P,Q,d=G[ii],H[ii],P[ii],Q[ii],d[ii]
 length=np.maximum(.0001,np.sum(G**2+H**2,axis=1))
 for j in range(65):
  violation=.09-d-((G*w[P]+H*w[Q]).sum(1))
  maski=np.flatnonzero(violation>0)
  if not len(maski):break
  rate=np.minimum(.0016,violation[maski]/length[maski])
  step=np.zeros_like(w)
  np.add.at(step,P[maski],G[maski]*rate[:,None])
  np.add.at(step,Q[maski],H[maski]*rate[:,None])
  counts=np.maximum(1,np.bincount(np.r_[P[maski],Q[maski]],minlength=len(v)))
  w[u]+=.92*step[u]/counts[u,None]
  w[u]=np.maximum(0,w[u]);w[u]/=w[u].sum(1)[:,None]
 out=np.zeros_like(W);np.put_along_axis(out,J,w,axis=1)
 np.save(p/'refined',out)
 h=np.array(hits)
 if it in [1,6,19,26]:
  for f,i,j in hits[::max(1,len(hits)//5)]:print(frames[f],np.int32(v[tri[i]].mean(0)),np.int32(v[tri[j]].mean(0)))
