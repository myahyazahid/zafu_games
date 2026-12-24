"""Make the two small tiling surfaces of the prison: rusted iron and dressed stone.

The rust takes its colours from the plate of assets/environment/mirror-hall/cage-v03.glb, so new
bars match the cage. Usage: python scripts/prison-surfaces.py   Needs numpy and Pillow.
"""
import io,json,struct
from pathlib import Path
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'assets/environment/prison'
rng=np.random.default_rng(904)
def noise(n,first,octaves,fall=.55):
    """Tiling value noise, from `first` cells upward."""
    out=np.zeros((n,n));k=1.;total=0
    for o in range(octaves):
        c=first*2**o;g=rng.random((c,c));t=np.arange(n)/n*c;i=t.astype(int)%c;f=t%1;f=f*f*(3-2*f);j=(i+1)%c
        a=g[np.ix_(i,i)]*(1-f)+g[np.ix_(i,j)]*f;b=g[np.ix_(j,i)]*(1-f)+g[np.ix_(j,j)]*f
        out+=k*(a*(1-f[:,None])+b*f[:,None]);total+=k;k*=fall
    return out/total
def spread(a):
    lo,hi=np.percentile(a,[1,99]);return np.clip((a-lo)/(hi-lo),0,1)
def relief(h,depth):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*depth;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*depth
    v=np.dstack([-dx,dy,np.ones_like(h)]);v/=np.linalg.norm(v,axis=2,keepdims=True);return ((v*.5+.5)*255).astype('u1')
def save(name,a,q):Image.fromarray(a).save(OUT/(name+'.webp'),quality=q,method=6)
def plate():
    b=(ROOT/'assets/environment/mirror-hall/cage-v03.glb').read_bytes();n=struct.unpack_from('<I',b,12)[0]
    j=json.loads(b[20:20+n]);v=j['bufferViews'][j['images'][0]['bufferView']];o=28+n+v.get('byteOffset',0)
    return np.asarray(Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB'))[18:78,424:488].reshape(-1,3).astype(float)
OUT.mkdir(exist_ok=True)
n=384;p=plate();p=p[np.argsort(p@[.3,.59,.11])]
big=spread(noise(n,5,6));fine=spread(noise(n,24,4,.7));pit=spread(noise(n,40,3))**3
shade=spread(big*.6+fine*.4);rust=p[(shade*(len(p)-1)).astype(int)]
steel=np.array([92,96,104.])*(.55+.5*fine[...,None]);wear=np.clip((big-.62)*5,0,1)[...,None]*.6
save('rust-v01',np.clip((rust*(1-wear)+steel*wear)*(1.25-.5*pit[...,None]),0,255).astype('u1'),84)
save('rust-nor-v01',relief(big*.7+fine*.45-pit*.5,3.4),86)
n=512;big=spread(noise(n,3,7));fine=spread(noise(n,48,3,.8));pit=np.clip((spread(noise(n,30,4))-.72)*4,0,1);vein=np.clip(1-np.abs(noise(n,4,5)-.5)*42,0,1)
tone=.52+.3*big+.14*fine-.24*pit-.2*vein;warm=spread(noise(n,2,5))[...,None]
save('dressed-v01',np.clip(tone[...,None]*(np.array([196,190,182.])*(1-warm*.5)+np.array([178,166,146.])*warm*.5)*1.12,0,255).astype('u1'),82)
save('dressed-nor-v01',relief(big*.9+fine*.3-pit*.7-vein*.5,4),84)
