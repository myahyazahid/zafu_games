"""Bake selected animation tracks into compact local poses for the two Zafu rigs."""
import json,struct,sys
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as Rot, Slerp

root=Path(__file__).resolve().parents[1]
work=root/'tmp/5a1'
def read(file):
    b=file.read_bytes()
    length=struct.unpack_from('<I',b,12)[0]
    j=json.loads(b[20:20+length])
    def array(i):
        a=j['accessors'][i]
        v=j['bufferViews'][a['bufferView']]
        return np.frombuffer(b,'<f4',count=a['count']*{'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']],offset=28+length+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
    def sample(clip=None):
        anim=next((a for a in j.get('animations',[]) if a['name']==clip),None)
        n=1;tracks={}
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

# Bake targets in a canonical +Z forward space. Use world rotation deltas,
# then convert back to each actual parent, including unmapped collar bones.
def between(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b)
    return Rot.from_quat(np.r_[np.cross(a,b),1+np.dot(a,b)])
def bake(boss):
    file=root/('assets/characters/guardian/runtime/guardian-rig-v02.glb' if boss else 'prototype/player.glb')
    bind,parents,_=read(file)()
    space=Rot.from_euler('y',-90 if boss else 0,degrees=True)
    links=[('Pelvis' if boss else 'Hips','pelvis','Hips'),
           ('Spine','spine_01','Spine'),('Chest','spine_03','Spine2'),('Head','Head','Head')]
    if not boss:links[2:2]=[('Spine001','spine_02','Spine1')]
    aim={}
    for side,label,sign in [('R','Right',-1),('L','Left',1)]:
        arm,elbow,hand,thigh,knee,foot,toe=[x+side for x in (['Arm','Elbow','Wrist','Thigh','Knee','Foot','Toe'] if boss else ['UpperArm','Forearm','Hand','Thigh','Shin','Foot','Toe'])]
        suffix='_'+side.lower()
        parts=[(arm,'upperarm','Arm'),(elbow,'lowerarm','ForeArm'),(hand,'hand','Hand'),(thigh,'thigh','UpLeg'),(knee,'calf','Leg'),(foot,'foot','Foot'),(toe,'ball','ToeBase')]
        if not boss:parts.insert(0,('Clavicle'+side,'clavicle','Shoulder'))
        links.extend((t,a+suffix,label+b) for t,a,b in parts)
        for target,end,direction in [(arm,elbow,[sign,0,0]),(elbow,hand,[sign,0,0]),(thigh,knee,[0,-1,0]),(knee,foot,[0,-1,0])]:
            aim[target]=between(space.apply(bind[end][1][0]-bind[target][1][0]),direction)
        if boss:
            aim[hand]=Rot.from_euler('z',-sign*90,degrees=True)
        else:
            aim[hand]=Rot.from_euler('z',-sign*90,degrees=True)*(space*bind[hand][0][0]).inv()
    names=[a for a,b,c in links]
    clips={}
    items=[(1,'Hit_Chest'),(1,'Sword_Idle'),(2,'Sword_Regular_Combo'),(2,'Sword_Block')]
    if boss:items.extend([(1,'Walk_Loop'),(2,'Sword_Heavy_Combo'),(0,'Great Sword Slash'),(0,'Great Sword Jump Attack')])
    else:items.extend([(2,'Sword_Dash'),(2,'NinjaJump_Idle_Loop'),(2,'Sword_Regular_A_Rec'),(2,'Sword_Regular_B_Rec')])
    for library,clip in items:
        src=read(work/(f'ual{library}.glb' if library else clip+'.glb'))
        ref=src('A_TPose' if library else None)[0]
        poses,_,n=src(clip)
        rotations={};local=[]
        for target,a,b in links:
            key=a if library else b
            delta=poses[key][0]*ref[key][0][0].inv()
            rotations[target]=space.inv()*delta*aim.get(target,Rot.identity())*space*bind[target][0]
        world={}
        def fk(name):
            if name in world:return world[name]
            par=parents[name]
            if par is None:
                world[name]=rotations.get(name,bind[name][0]),np.zeros((n,3))
            else:
                q,p=fk(par)
                localQ=bind[par][0].inv()*bind[name][0]
                offset=bind[par][0].inv().apply(bind[name][1]-bind[par][1])
                world[name]=rotations.get(name,q*localQ),p+q.apply(offset)
            return world[name]
        # Root translation belongs to the combat simulation. Solve hip height
        # from planted sole / toe landmarks after scaling the limbs.
        feet=[]
        for side in ['L','R']:
            for part in ['Foot','Toe']:
                name=part+side
                q,p=fk(name)
                offset=bind[name][0].inv().apply([0,-bind[name][1][0,1]-(.5 if boss else 0),0])
                feet.append((p+q.apply(offset))[:,1])
        height=-np.min(feet,axis=0)-(.5 if boss else 0)
        rest=bind[names[0]][1][0,1]
        height=np.clip(height-(rest if boss else 0),-(.24 if boss else .48),.04)
        lateral=poses[links[0][1 if library else 2]][1][:,0]
        lateral=np.clip(lateral-lateral[0],-.14,.14)*(.24 if boss else .58)
        for name in names:
            parent=parents[name]
            q=rotations[name] if not parent else fk(parent)[0].inv()*rotations[name]
            local.append(q.as_quat())
        frames=np.column_stack([height,lateral,*local])
        assert np.isfinite(frames).all()
        clips[clip]=np.rint(frames*32767).astype('<i2').tobytes()
    dest=root/'assets/characters'/('guardian' if boss else 'wildkeeper')/'animations'
    dest.mkdir(exist_ok=True)
    meta=json.dumps(dict(names=names,clips={key:len(data) for key,data in clips.items()}),separators=(',',':')).encode()
    meta+=b' '*(-len(meta)%4)
    path=dest/('guardian-combat-v04.bin' if boss else 'wildkeeper-combat-v04.bin')
    path.write_bytes(struct.pack('<I',len(meta))+meta+b''.join(clips.values()))
    print(path,path.stat().st_size)
if __name__ == '__main__':
    for boss in [False,True]:bake(boss)

