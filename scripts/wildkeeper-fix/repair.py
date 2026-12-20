from pathlib import Path
import os,sys,bpy
source_dir=Path(__file__).resolve().parent
root=Path('tmp/wildkeeper-fix').resolve()
os.chdir(root)
sys.path.insert(0,str(source_dir))
from base import *
# Identify 3D hair surfaces, including the UV border padding
def smooth(x):
 m=np.clip(x,0,1)
 return m*m*(3-2*m)
def mask(x,y,z):
 # lock extending over the right temple
 cutoff=np.interp(y,[392,400,404,408,410,415,421,430,443],[63,49,41,36,34,29.5,24,19,16])
 lateral=smooth((z-cutoff)/3.0)*smooth((x-23)/10)*smooth((y-388)/8)*smooth((448-y)/12)
 lateral*=smooth((84-z)/11)
 # near bangs above the brow, separated by depth
 front=smooth((x-66.45)/1.1)*smooth((z-10)/3)*smooth((y-390)/10)*smooth((433-y)/8)
 # narrow wisps on opposite side
 left=smooth((-z-np.interp(y,[398,408,414,421,430,440],[50,39,35,31,27,22]))/2.4)*smooth((x-33)/9)*smooth((y-396)/8)*smooth((438-y)/10)*smooth((68+z)/10)
 return np.maximum(np.maximum(lateral,front),left)
tr=p[t]*1000
region=np.flatnonzero((tr[:,:,1].max(1)>380)&(tr[:,:,1].min(1)<460)&(tr[:,:,0].max(1)>15))
pad=7
dist=np.full((4096,4096),100.,np.float32)
wt=np.zeros_like(dist)
val=np.zeros_like(dist)
for i in region:
 a0,a1,a2=uv[t[i]].astype(float)
 tri=np.array([a0,a1,a2])
 lo=np.maximum(0,np.floor(tri.min(0)-pad).astype(int));hi=np.minimum(4096,np.ceil(tri.max(0)+pad).astype(int))
 yy,xx=np.mgrid[lo[1]:hi[1],lo[0]:hi[0]]
 xy=np.vstack([xx.ravel(),yy.ravel()]).T+.5
 B=np.array([a1-a0,a2-a0])
 if abs(np.linalg.det(B))<1e-8:continue
 c=(xy-a0)@np.linalg.inv(B)
 bary=np.c_[1.-c.sum(1),c]
 outside=(bary.min(1)<0)
 dep=np.zeros(len(c))
 if outside.any():
  d=xy[outside];sq=np.full(len(d),5000.)
  bb=bary[outside]
  for j in range(3):
   h=tri[j];r=tri[j-1]-h
   l=np.clip(((d-h)@r)/(r@r),0,1)
   s=(((d-h)-l[:,None]*r)**2).sum(1)
   use=s<sq
   sq[use]=s[use];bb[use]=0;bb[use,j]=1-l[use];bb[use,j-1]=l[use]
  dep[outside]=np.sqrt(sq);bary[outside]=bb
 idx=(yy.ravel(),xx.ravel())
 keep=(dep<dist[idx])&(dep<pad)
 if not keep.any():continue
 coords=(yy.ravel()[keep],xx.ravel()[keep])
 x,y,z=(bary[keep]@tr[i]).T
 dist[coords]=dep[keep]
 wt[coords]=mask(x,y,z)
 val[coords]=np.clip((x-34)*.20 + (np.abs(z)-50)*.10,-3,6)
active=np.where(wt>0.001)
print('patch texels',len(active[0]))
def repair_material(index,target):
 im=bpy.data.images.load(str(root/target))
 im.colorspace_settings.name='Non-Color'
 ab=np.empty(4096*4096*4,np.float32)
 im.pixels.foreach_get(ab)
 arr=ab.reshape(4096,4096,4)[::-1,:,:3]
 v0=arr[active]*255.
 blend=wt[active][:,None]
 if index==4:
  # warm silver shade drawn from neighboring strands
  shade=val[active][:,None]
  goal=np.array([219.,199.,192.])+shade
  bad=smooth((v0[:,0]-v0[:,2]-28)/13)+smooth((183-v0[:,1])/16)
  fac=.75+.25*np.minimum(1,bad)
  blend=blend*fac[:,None]
 else:
  goal=np.array([127.5,127.5,255.])
  blend=blend*.94
 arr[active]=np.clip((v0+(goal-v0)*blend)/255.,0,1)
 im.pixels.foreach_set(ab)
 im.update()
 out=root/('fixed-%d.png'%index)
 im.filepath_raw=str(out)
 im.file_format='PNG'
 im.save()
 bpy.data.images.remove(im)
 return out.read_bytes()
fixed={4:repair_material(4,'4.jpg'),6:repair_material(6,'6.png')}
data=bytearray()
for i,d in enumerate(g['bufferViews']):
 orig=v(i)
 out=fixed.get(i,orig)
 d['byteOffset']=len(data);d['byteLength']=len(out)
 data+=out;data+=b'\0'*(-len(data)%4)
g['images'][0]['mimeType']='image/png'
g['buffers'][0]['byteLength']=len(data)
js=json.dumps(g,separators=(',',':')).encode()
js+=b' '*(-len(js)%4)
Path('candidate.glb').write_bytes(struct.pack('<4s4I',b'glTF',2,len(data)+len(js)+28,len(js),typ)+js+struct.pack('<II',len(data),bt)+data)
