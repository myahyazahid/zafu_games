"""Bake selected animation tracks into compact local poses for the Zafu wolf."""
import json,struct
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as Rot, Slerp

root=Path(__file__).resolve().parents[1]
work=root/'tmp/5b1'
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


# Per frame: body vertical / forward motion, eight XYZ local rotations,
# four ankle (forward, lift) targets. Targets stay in metres on the Tripo rig.
out=bytearray()
soresa=work/'StylizedCreatures_FreeSampler/GLB/creature_dire_wolf.glb'
catalog=json.loads((soresa.parent.parent/'catalog.json').read_text())[0]
assert catalog['attack_hit_frame']==21
def bake(name,source,clip,animal):
    sample=read(source)
    rest,_,_=sample()
    pose,_,n=sample(clip)
    prefix='' if animal else 'dire_wolf_'
    def shift(key):
        return pose[prefix+key][1]-rest[prefix+key][1]
    def turn(key):
        return pose[prefix+key][0]*rest[prefix+key][0].inv()
    root_motion=shift('Body' if animal else 'body')
    scale=.39 if animal else 1.18
    lift=root_motion[:,1]*scale
    if animal and name=='walk':lift-=lift.mean()
    data=[lift,root_motion[:,2]*(.25 if animal else .53)]
    mapping=['Body','Torso','Torso3','Neck2','Head',None,'Tail3','Tail6'] if animal else [
        'body','spine_hips','spine_chest','neck','head','jaw','tail_1','tail_3']
    world=[turn(k) if k else Rot.identity(n) for k in mapping]
    for i,parent in enumerate([-1,0,1,2,3,4,0,6]):
        r=world[i] if parent<0 else world[parent].inv()*world[i]
        rot=r.as_rotvec()*[.87,.76,.85,.84,.82,.37,.55,.45][i]
        if mapping[i] is None:rot[:]=0
        data.extend(np.clip(rot,-.78,.78).T)
    for fore in [True,False]:
        for side in ['L','R']:
            # Source +X is L. Tripo's existing L joints are on -X.
            key=('IKFrontLeg' if fore else 'IKBackLeg')+('R' if side=='L' else 'L') if animal else 'leg_'+('f' if fore else 'b')+('r' if side=='L' else 'l')+'_c'
            delta=shift(key)
            data.extend([np.clip(delta[:,2]*(.343 if animal else .92),-.47,.47),
                         np.clip(delta[:,1]*scale,0,.72)])
    buf=np.stack(data,axis=1)
    assert buf.shape==(n,34) and np.isfinite(buf).all()
    print(name,n,'lift',round(max(lift),3),'stride',round(np.ptp(buf[:,26]),3))
    out.extend(struct.pack('<12sH',name.encode(),n))
    out.extend(np.rint(buf*30000).astype('<i2').tobytes())
for key,clip in [('idle','Idle'),('walk','Walk'),('run','Gallop'),('jump','Gallop_Jump'),('hitL','Idle_HitReact1'),('hitR','Idle_HitReact2')]:
    bake(key,work/(clip+'.glb'),clip,True)
for key,clip in [('bite','attack'),('howl','taunt'),('rush','run_loop')]:
    bake(key,soresa,'dire_wolf_'+clip,False)
# Local intermediate. Only ship the playable game.
(work/'poses.bin').write_bytes(out)
print(len(out),'bytes')
