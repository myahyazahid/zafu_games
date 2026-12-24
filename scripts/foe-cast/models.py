"""Per-enemy picks for prepare.py. Coordinates are in each author's units after `yaw` and `mirror`.

span    floor and crown that map to `height` metres
joints  a point, or the start of a joint name in the author's rig
names   which author bones feed each shared bone, when the file has usable weights
rigid   (test, bone) pairs for weapons and stone that must not bend
blend   (test, upper bone, lower bone, y start, y end) for hanging cloth
"""
import numpy as np
from scipy.spatial import cKDTree

def legs(tr,kr,fr,tl,kl,fl):return dict(ThighR=tr,KneeR=kr,FootR=fr,ThighL=tl,KneeL=kl,FootL=fl)
def arms(ar,er,hr,al,el,hl):return dict(ArmR=ar,ElbowR=er,HandR=hr,ArmL=al,ElbowL=el,HandL=hl)

def dress(parts):
    """Crossbow Lady ships a complete body under the clothes. Remove the torso and any skin the cloth hides."""
    body=parts[0];cloth=[]
    for p in parts[1:]:
        if p['index'] in (17,18):continue
        t=p['raw'][p['faces']]
        for a,b,c in [(1,0,0),(0,1,0),(0,0,1),(.34,.33,.33),(.5,.5,0),(0,.5,.5),(.5,0,.5)]:cloth.append(t[:,0]*a+t[:,1]*b+t[:,2]*c)
    mid=body['raw'][body['faces']].mean(1);tree=cKDTree(np.vstack(cloth));y=mid[:,1]
    torso=(y>2.2)&(y<4.5)&(np.abs(mid[:,0]+.08)<.5)&~((mid[:,0]<-.4)&(mid[:,2]>.12))
    limb=(y<4.62)&(y>2.2)&~torso
    legs=(y<=2.2)&(tree.query(mid)[0]>.03)&(y>.9)
    face=y>=4.62
    body['faces']=body['faces'][limb|legs|face]
    print('   visible skin',(limb|legs|face).sum(),'of',len(mid),'triangles')

BIP=dict(Hips='Bip001 Pelvis',Chest='Bip001 Spine1',Head='Bip001 Head',**{b+s:'Bip001 '+s+' '+n for s in 'LR' for b,n in [('Arm','UpperArm'),('Elbow','Forearm'),('Hand','Hand'),('Thigh','Thigh'),('Knee','Calf'),('Foot','Foot')]})
MIX=dict(Hips='mixamorig:Hips',Chest='mixamorig:Spine1',Head='mixamorig:Head',**{b+s:'mixamorig:'+w+n for s,w in [('L','Left'),('R','Right')] for b,n in [('Arm','Arm'),('Elbow','ForeArm'),('Hand','Hand'),('Thigh','UpLeg'),('Knee','Leg'),('Foot','Foot')]})
# The stelae knight is mirrored so the great sword sits in the right hand.
QUICK=dict(Hips='QuickRigCharacter_Hips',Chest='QuickRigCharacter_Spine1',Head='QuickRigCharacter_Head',**{b+s:'QuickRigCharacter_'+w+n for s,w in [('R','Left'),('L','Right')] for b,n in [('Arm','Arm'),('Elbow','ForeArm'),('Hand','Hand'),('Thigh','UpLeg'),('Knee','Leg'),('Foot','Foot')]})
EPIC=dict(Hips='pelvis',Chest='spine_02',Head='head',**{b+s.upper():n+'_'+s for s in 'lr' for b,n in [('Arm','upperarm'),('Elbow','lowerarm'),('Hand','hand'),('Thigh','thigh'),('Knee','calf'),('Foot','foot')]})

flip=lambda p:[.09-p[0],p[1],p[2]]
wing=[[-.05,.17,-.06],[-.2,.36,-.04],[-.42,.12,-.16],[-.44,-.25,-.25]],[[-.2,.36,-.04],[-.32,.12,-.14],[-.3,-.08,-.17]],[[-.2,.34,-.05],[-.17,.18,-.09],[-.14,.04,-.11]]

MODELS=[
 dict(id='orc-berserk',height=2.3,span=(-.02,2.24),drop=(6,7,8),joints=BIP,names={**BIP,'HandR':('Bip001 R Hand','Sword_Dummy')},faces=20000,sheet=(1024,1536),gain=1.12),
 dict(id='troll',height=2.6,span=(-2.76,1.81),joints=dict(Hips=[0,-1.05,-.25],Chest=[0,.05,-.25],Head=[0,.75,.35],Crown=[0,1.2,1.1],TipR=[-2.3,-1.7,-.2],TipL=[2.3,-1.7,-.2],
   **arms([-1.2,.65,-.4],[-1.62,-.05,-.45],[-2.1,-.85,-.35],[1.2,.65,-.4],[1.62,-.05,-.45],[2.1,-.85,-.35]),**legs([-.72,-1.15,-.1],[-.85,-1.85,.05],[-.9,-2.42,-.2],[.72,-1.15,-.1],[.85,-1.85,.05],[.9,-2.42,-.2]))),
 dict(id='crossbow-lady',height=1.8,span=(0,5.27),joints={**EPIC,'Cape':[-.1,4.35,-.2]},trim=dress,sheet=(2048,1024),texel=.92,weight={1:.3,2:.25,4:.6},faces=20000,cape='Chest',thin=True,
   rigid=[(lambda p,i:i==18,'HandR'),(lambda p,i:i==17,'ThighR')],blend=[(lambda p,i:i==13,'Chest','Cape',4.2,2.9)],gain=1.5),
 dict(id='wild-golem',height=3.05,span=(-2.34,3.2),yaw=-90,centre=(0,.05),joints=dict(Hips=[-.05,-.4,0],Chest=[-.05,.75,0],Head=[-.1,1.7,.7],
   **arms([-1.9,1.5,-.15],[-2.35,.15,-.25],[-2.65,-1.05,.1],[1.7,1.75,.1],[2.05,.45,.75],[2.1,-.95,1.05]),TipR=[-2.6,-2,.3],TipL=[2.1,-2,1.1],
   **legs([-1.1,-.75,.25],[-1.25,-1.25,.35],[-1.25,-2,.05],[.7,-.75,.25],[.8,-1.25,.35],[.85,-2,.05])),
   blend=[(lambda p,i:i==0,'Chest','Hips',.55,-.15),(lambda p,i:i==2,'Chest','Hips',.3,-.1)],rigid=[(lambda p,i:(i==1)|(i==5),'Head'),(lambda p,i:i==6,'ArmL')],faces=16000,thin=True,sheet=(1024,1280),gain=1.25),
 dict(id='stelae-knight',height=2.35,span=(-.1,5.05),mirror=True,thin=True,joints=QUICK,names={**QUICK,'HandR':('QuickRigCharacter_LeftHand','joint1')},sheet=(1024,1536),faces=20000,gain=1.35),
 dict(id='dragonkin',height=2.2,span=(-.02,2.33),drop=(0,),centre=(0,.1),joints=dict(Hips=[0,1.0,0],Chest=[.02,1.42,.05],Head=[.12,1.84,.38],Crown=[.15,2.05,.6],
   **arms([-.22,1.68,.1],[-.6,1.42,.42],[-.36,1.4,.74],[.36,1.7,.15],[.8,1.66,.4],[.62,1.79,.8]),**legs([-.13,.95,.05],[-.36,.65,.42],[-.42,.16,.28],[.14,.93,.05],[.36,.5,.3],[.42,.13,-.08])),
   rigid=[(lambda p,i:(i>=29)&(p[:,2]>.5)&(p[:,1]<1.56)&(p[:,0]+p[:,1]*1.2<2.62),'HandR'),(lambda p,i:(i>=29)&~((p[:,1]<1.56)&(p[:,0]+p[:,1]*1.2<2.62)),'HandL')],faces=21000,sheet=(2048,2048),texel=.8),
 dict(id='armored-knight',height=2.15,span=(-.5,.5),yaw=-90,mirror=True,joints=dict(Hips=[0,-.13,-.04],Chest=[0,.05,-.04],Head=[0,.21,-.02],Crown=[0,.42,-.02],
   **arms([-.2,.16,-.05],[-.29,-.02,-.02],[-.37,.05,.13],[.2,.16,-.05],[.3,.0,-.02],[.36,-.03,.11]),**legs([-.1,-.17,-.04],[-.21,-.28,.02],[-.27,-.41,-.05],[.1,-.17,-.04],[.23,-.27,.03],[.3,-.41,-.02])),
   rigid=[(lambda p,i:(p[:,0]<-.15)&(p[:,1]<.02)&(p[:,2]>.125-p[:,1]*.16),'HandR'),(lambda p,i:(p[:,0]<-.3)&(p[:,1]>.17)&(p[:,2]>.05),'HandR')],faces=20000,gain=1.1),
 dict(id='minotaur',height=2.55,span=(.01,2.0),joints=MIX,names=MIX),
 dict(id='bronze-knight',height=2.15,span=(.008,2.14),joints=dict(Hips=[0,1.08,-.03],Chest=[0,1.38,-.03],Head=[0,1.8,0],Cape=[0,1.08,-.16],
   **arms([-.28,1.63,-.1],[-.42,1.33,-.08],[-.5,1.08,.03],[.28,1.63,-.1],[.42,1.33,-.08],[.5,1.08,.03]),**legs([-.13,1.0,-.02],[-.2,.55,0],[-.22,.12,-.1],[.13,1.0,-.02],[.2,.55,0],[.22,.12,-.1])),
   blend=[(lambda p,i:(i==4)&(p[:,2]<.05),'Hips','Cape',1.05,.75)],weapon=dict(file='assets/environment/spirit-blade/magma-forged-hook-sword-runtime-v01.glb',hand=[-.5,.99,.05],aim=[0,0,1],edge=[0,-1,0],length=1.55,grip=.2,turn=True),
   rigid=[(lambda p,i:(i==4)&(p[:,2]>=.05),'Hips'),(lambda p,i:i==5,'ArmL'),(lambda p,i:i==90,'HandR')],faces=20000,sheet=(2048,1024),texel=.72,weight={3:.5},gain=1.2,thin=True),
 dict(id='winged-reaper',height=2.3,span=(-.5,.34),yaw=-90,centre=(.045,0),joints=dict(Hips=[.045,-.03,.01],Chest=[.045,.1,.01],Head=[.045,.23,.03],WingR=[-.03,.17,-.055],WingL=[.12,.17,-.055],
   **arms([-.045,.165,0],[-.095,.05,.03],[-.15,.065,.165],[.135,.165,0],[.185,.045,-.01],[.225,-.07,.03]),**legs([.0,-.07,.01],[-.04,-.25,.02],[-.07,-.42,-.03],[.09,-.07,.01],[.13,-.25,.02],[.165,-.42,-.03])),
   ribs={**{f'WingR.{i}':w for i,w in enumerate(wing)},**{f'WingL.{i}':[flip(p) for p in w] for i,w in enumerate(wing)}},rigid=[(lambda p,i:p[:,2]>.135,'HandR')],faces=22000,gain=1.7,soften=True),
 # The hound takes the wolf's joint names, so story/wolf-motion.js can drive it. That rig calls the -X side L.
 dict(id='magma-hound',scale=1.24,rig=[('Body',None,'DEF-spine.004','DEF-spine.004 DEF-spine.005 DEF-pelvis'),('Spine','Body','DEF-spine.006','DEF-spine.006 DEF-spine.007'),
   ('Chest','Spine','DEF-spine.008','DEF-spine.008 DEF-breast DEF-spine.009'),('Neck','Chest','DEF-spine.009','DEF-spine.010'),('Head','Neck','DEF-spine.011','DEF-spine.011'),('Jaw','Head','DEF-spine.011',''),
   ('Tail','Body','DEF-spine.004',''),('TailTip','Tail','DEF-spine.004','')]+[b for w,h in [('L','R'),('R','L')] for b in [
   ('Shoulder'+w,'Chest','DEF-shoulder.'+h,'DEF-shoulder.'+h),('Fore'+w,'Shoulder'+w,'DEF-front_thigh.'+h,'DEF-front_thigh.'+h),('Fore'+w+'Lower','Fore'+w,'DEF-front_shin.'+h,'DEF-front_shin.'+h),
   ('Fore'+w+'Paw','Fore'+w+'Lower','DEF-front_foot.'+h+'.001','DEF-front_foot.'+h+' DEF-front_toe.'+h),('Hind'+w,'Body','DEF-thigh.'+h,'DEF-thigh.'+h),('Hind'+w+'Lower','Hind'+w,'DEF-shin.'+h,'DEF-shin.'+h+' DEF-foot.'+h),
   ('Hind'+w+'Paw','Hind'+w+'Lower','DEF-foot.'+h+'.001','DEF-toe.'+h)]]),
]
