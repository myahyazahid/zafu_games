"""Fit the cage animal to landmarks measured on iRahulRajput's mesh and retarget Soresa's dire-wolf clips. Only embed the animation in the game."""
from pathlib import Path
from scipy.spatial.transform import Rotation as Rot, Slerp
import json,struct,numpy as np
root=Path(__file__).resolve().parents[1]
work=root/'tmp/5d'
b=(work/'midium-fit.glb').read_bytes()
end=20+struct.unpack_from('<I',b,12)[0]
j=json.loads(b[20:end]);data=b[end+8:]
def arr(i):
 a=j['accessors'][i];v=j['bufferViews'][a['bufferView']]
 return np.frombuffer(data,{5125:'<u4',5123:'<u2',5126:'<f4'}[a['componentType']],offset=v.get('byteOffset',0)+a.get('byteOffset',0),count=a['count']*{'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']])
prim=j['meshes'][0]['primitives'][0]
p=arr(prim['attributes']['POSITION']).reshape(-1,3)

# Align the obliquely posed scan down the +Z axis, in metres.
angle=.647
p=p.copy()
x,y,z=p.T
x[:],z[:]=x*np.cos(angle)+z*np.sin(angle),z*np.cos(angle)-x*np.sin(angle)
x+=.127;y-=y.min()
# Neutralize the scan's right-facing head before fitting the animation skeleton.
blend=((z-.24)/.44).clip(0,1)*((y-.48)/.38).clip(0,1)
bend=-.68*blend*blend*(3-2*blend)
cs,sn=np.cos(bend),np.sin(bend)
x[:],z[:]=cs*x+sn*(z-.48),.48+cs*(z-.48)-sn*x
print(len(p),p.min(0),p.max(0),prim["attributes"])
# Skeleton joints, end points of the skinning capsules, and falloff radii.
bind={};parents={};caps={}
def joint(name,parent,a,b,r):
 bind[name]=np.array(a);parents[name]=parent;caps[name]=(np.array(b),r)
joint('body',None,(0,.86,-.03),(0,.82,.06),.27)
joint('spine_hips','body',(0,.86,-.03),(0,.84,-.5),.31)
joint('spine_chest','body',(0,.86,-.03),(0,.93,.29),.31)
joint('neck','spine_chest',(0,.96,.27),(0,1.14,.5),.31)
joint('head','neck',(0,1.11,.64),(0,1.04,1.14),.24)
joint('jaw','head',(0,.875,.845),(0,.805,1.096),.071)
joint('tail_1','spine_hips',(0,.905,-.652),(0,.755,-.88),.14)
joint('tail_2','tail_1',(0,.755,-.88),(0,.51,-1.012),.145)
joint('tail_3','tail_2',(0,.51,-1.012),(0,.24,-1.11),.15)
for fore in (True,False):
 for side in (1,-1):
  k='leg_'+('f' if fore else 'b')+('l' if side==1 else 'r')+'_'
  if fore:
   dz=-side*.026
   a=(.218*side,.818,.178+dz);b=(.24*side,.436,.12+dz);c=(.28*side,.113,.289+dz);toe=(.31*side,.047,.482+dz)
  else:
   dz=side*.041
   a=(.197*side,.814,-.49+dz);b=(.201*side,.413,-.415+dz);c=(.265*side,.108,-.676+dz);toe=(.321*side,.051,-.522+dz)
  joint(k+'a','spine_chest' if fore else 'spine_hips',a,b,.135 if fore else .175)
  joint(k+'b',k+'a',b,c,.104)
  joint(k+'c',k+'b',c,toe,.102)
names=list(bind)
def weights(k):
 a=bind[k];b,r=caps[k];v=b-a
 u=((p-a)@v/(v@v)).clip(0,1)
 dist=np.linalg.norm(p-a-u[:,None]*v,axis=1)
 cost=(dist/(r+.054))**2
 if k.startswith('leg_'):
  cost+=np.maximum(0,y-.68)*21+np.maximum(0,.127-x*(1 if k[5]=='l' else -1))*38
  cost+=np.maximum(0,-.18-z if k[4]=='f' else z+.18)*36
 elif k.startswith('tail'):
  cost+=np.maximum(0,z+.78)*25
 elif k=='jaw':
  cost+=np.maximum(0,y-.867)*55+np.maximum(0,.886-z)*20
 else:
  cost+=np.maximum(0,.62-y)*30
 return cost
costs=np.stack([weights(k) for k in names],axis=1)
ids=np.argsort(costs,axis=1)[:,:4]
w=np.take_along_axis(costs,ids,axis=1)
w=np.exp(-3.6*(w-w[:,:1]));w/=w.sum(axis=1,keepdims=True)
# Smooth only along connected triangles so opposite legs never share weights.
from scipy.sparse import csr_matrix
tri=arr(prim['indices']).reshape(-1,3)
_,remap=np.unique(p,axis=0,return_inverse=True);remap=remap.flatten()
t=remap[tri]
graph=csr_matrix((np.ones(t.size),(t.flatten(),t[:,[1,2,0]].flatten())),shape=(remap.max()+1,)*2)
graph+=graph.T
full=np.zeros((len(p),len(names)))
np.put_along_axis(full,ids,w,axis=1)
_,idx=np.unique(remap,return_index=True)
full=full[idx]
for _ in range(4):full=.5*full+.5*(graph@full)/np.maximum(1,graph.sum(axis=1).A)
full=full[remap];ids=np.argsort(-full,axis=1)[:,:4]
w=np.take_along_axis(full,ids,axis=1);w/=w.sum(axis=1,keepdims=True)
def replace(i,a):
 off=j['bufferViews'][j['accessors'][i]['bufferView']].get('byteOffset',0)+j['accessors'][i].get('byteOffset',0)
 out[off:off+a.nbytes]=a.tobytes()
def accessor(a,typ,component=5126):
 a=np.ascontiguousarray(a,dtype={5126:'<f4',5121:'u1'}[component])
 j['bufferViews'].append(dict(buffer=0,byteOffset=len(out),byteLength=a.nbytes))
 out.extend(a.tobytes());out.extend(bytes(-len(out)%4))
 obj=dict(bufferView=len(j['bufferViews'])-1,componentType=component,count=len(a),type=typ)
 if typ=='SCALAR':obj.update(min=[float(a.min())],max=[float(a.max())])
 j['accessors'].append(obj)
 return len(j['accessors'])-1
out=bytearray(data)
attrs=prim['attributes']
replace(attrs['POSITION'],p)
j['accessors'][attrs['POSITION']].update(min=p.min(0).tolist(),max=p.max(0).tolist())
normal=arr(attrs['NORMAL']).reshape(-1,3)
replace(attrs['NORMAL'],Rot.from_euler('y',(angle+bend)[:,None]).apply(normal).astype('<f4'))
attrs['JOINTS_0']=accessor(ids,'VEC4',5121);attrs['WEIGHTS_0']=accessor(w,'VEC4')
nodes=j['nodes']=[dict(mesh=0,skin=0,name='FellWolf')]
j['scenes']=[dict(nodes=[0,1])];j['scene']=0
inverse=[]
for k in names:
 parent=parents[k]
 if parent:nodes[names.index(parent)+1].setdefault('children',[]).append(len(nodes))
 nodes.append(dict(name=k,translation=(bind[k]-bind.get(parent,0)).tolist()))
 a=np.eye(4);a[3,:3]=-bind[k];inverse.append(a)
j['skins']=[dict(joints=list(range(1,len(nodes))),inverseBindMatrices=accessor(inverse,'MAT4'))]
def save(path):
 j['buffers'][0]['byteLength']=len(out)
 h=json.dumps(j,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
 payload=struct.pack('<II',len(h),0x4e4f534a)+h+struct.pack('<II',len(out),0x004e4942)+out
 path.write_bytes(struct.pack('<4sII',b'glTF',2,len(payload)+12)+payload)
 print(path,len(payload),len(tri),len(p))
save(root/'assets/characters/wolf/runtime/midium-rig-v05.glb')

def read(file):
    b=file.read_bytes()
    length=struct.unpack_from('<I',b,12)[0]
    j=json.loads(b[20:20+length])
    b=file.with_suffix('.decoded').read_bytes() if 'EXT_meshopt_compression' in j.get('extensionsUsed',[]) else b[28+length:]
    def array(i):
        a=j['accessors'][i]
        v=j['bufferViews'][a['bufferView']]
        return np.frombuffer(b,'<f4',count=a['count']*{'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']],offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
    def sample(clip=None):
        anim=next((a for a in j.get('animations',[]) if a['name']==clip),None)
        n=1;tracks={}
        if clip: assert anim,clip
        if anim:
            duration=max(array(s['input'])[-1,0] for s in anim['samplers'])
            n=round(duration*30)+1
            for c in anim['channels']:
                s=anim['samplers'][c['sampler']]
                idx,key=c['target']['node'],c['target']['path']
                if key=='scale':continue
                x,y=array(s['input'])[:,0],array(s['output'])
                t=np.clip(np.linspace(0,duration,n),x[0],x[-1])
                if len(x)==1:values=np.tile(y,(n,1))
                elif key=='rotation':values=Slerp(x,Rot.from_quat(y))(t).as_quat()
                else:values=np.stack([np.interp(t,x,col) for col in y.T],axis=1)
                tracks[idx,key]=values
        poses={};parents={}
        def walk(i,q,p,scale,parent):
            node=j['nodes'][i];name=node.get('name',str(i)).replace('.','')
            pos=p+q.apply(scale*tracks.get((i,'translation'),np.array(node.get('translation',[0,0,0]))))
            rot=q*Rot.from_quat(tracks.get((i,'rotation'),node.get('rotation',[0,0,0,1])))
            poses[name]=(rot,pos);parents[name]=parent
            for child in node.get('children',[]):walk(child,rot,pos,scale*np.array(node.get('scale',[1,1,1])),name)
        for i in j['scenes'][0]['nodes']:walk(i,Rot.identity(n),np.zeros((n,3)),np.ones(3),None)
        return poses,parents,n
    return sample



sample=read(root/'tmp/5b1/StylizedCreatures_FreeSampler/GLB/creature_dire_wolf.glb')
rest,_,_=sample()
j['animations']=[]
for clip in ['idle_loop','taunt','walk_loop','run_loop','attack']:
 pose,_,n=sample('dire_wolf_'+clip)
 a=dict(name=clip,samplers=[],channels=[])
 time=accessor(np.arange(n)/30,'SCALAR')
 def add(k,path,values,typ):
  a['channels'].append(dict(sampler=len(a['samplers']),target=dict(node=names.index(k)+1,path=path)))
  a['samplers'].append(dict(input=time,output=accessor(values,typ)))
 world={};pos={}
 for k in names:
  key='dire_wolf_'+k
  parent=parents[k]
  world[k]=pose[key][0]*rest[key][0].inv()
  if parent:
   pos[k]=pos[parent]+world[parent].apply(bind[k]-bind[parent])
  else:pos[k]=bind[k]+1.36*(pose[key][1]-rest[key][1])
  rot=world[parent].inv()*world[k] if parent else world[k]
  add(k,'rotation',rot.as_quat(),'VEC4')
 # Compute the animated sole height offline using the actual skin weights.
 sole=np.where(y<.22)[0]
 heights=np.zeros((n,len(sole)))
 for i,k in enumerate(names):
  influence=((ids[sole]==i)*w[sole]).sum(1)
  pick=influence>0
  if not pick.any():continue
  projected=world[k].as_matrix()[:,1,:]@(p[sole[pick]]-bind[k]).T
  heights[:,pick]+=(projected+pos[k][:,1:2])*influence[pick]
 pos['body'][:,1]-=heights.min(axis=1)
 assert np.isfinite(heights).all() and np.allclose(w.sum(1),1)
 print(clip,n,pos['body'].min(0),pos['body'].max(0))
 add('body','translation',pos['body'],'VEC3')
 j['animations'].append(a)
save(work/'memory-wolf-v05.glb')
