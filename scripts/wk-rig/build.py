import bpy,sys,math
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from model import *
from mathutils import Matrix,Vector,Quaternion
from math import pi,radians as rad
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.render.fps=24
S.frame_start=1;S.frame_end=96
S.tool_settings.use_keyframe_insert_auto=False
S.render.engine='CYCLES'
S.cycles.samples=5
S.cycles.use_denoising=True
S.cycles.max_bounces=2
S.cycles.device='CPU'
S.view_settings.view_transform='AgX'
K=.00172
def V(q):return Vector(q)*K
bpy.ops.import_scene.gltf(filepath=str(source.resolve()),merge_vertices=True,import_pack_images=True)
M=next(o for o in S.objects if o.type=='MESH')
M.name='Wildkeeper';M.data.name='Wildkeeper • Body'
M.data.transform(Matrix.Translation((0,0,.86))@Matrix.Rotation(-pi/2,4,'Z')@Matrix.Scale(1.72,4))
M.data.update()
lookup={tuple(np.round(sel,2)):j for j,sel in enumerate(p)}
order=[]
for vtx in M.data.vertices:
 loc=np.array(vtx.co)/K
 j=lookup.get(tuple(np.round(loc,2)))
 if j==None:j=int(np.argmin(((p-loc)**2).sum(1)))
 assert np.linalg.norm(loc-p[j])<.015,(loc,p[j])
 order.append(j)
print('weld vertices',len(order),flush=True)
A=bpy.data.armatures.new('Wildkeeper Skeleton')
R=bpy.data.objects.new('Wildkeeper Rig',A);S.collection.objects.link(R)
def active(obj):
 bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
active(R)
R.show_in_front=True;A.display_type='OCTAHEDRAL';A.show_names=False
bpy.ops.object.mode_set(mode='EDIT')
spec={};control=[];cols={}
def bone(n,h,d,par='',cat='Torso',deform=True):
 a=A.edit_bones.new(n);a.head=V(h);a.tail=V(d)
 if par:
  a.parent=A.edit_bones[par]
  a.use_connect=(a.head-a.parent.tail).length<1.e-5 and deform and not par=='Root'
 if cat not in cols:cols[cat]=A.collections.new(cat)
 cols[cat].assign(a)
 if cat=='Legs':a.align_roll(Vector((0,1,0)))
 elif cat in ['Arms','Fingers']:a.align_roll(Vector((0,-1,0)))
 else:a.align_roll(Vector((0,0,1)) if abs((a.tail-a.head).normalized().z)<.8 else Vector((0,-1,0)))
 a.use_deform=deform
 if not deform:control.append(n)
 spec[n]=(np.array(h),np.array(d),par,cat)
bone('Root',(0,0,0),(0,0,68),'','Controls')
bone('Hips',(0,0,520),(0,0,586),'Root')
bone('Spine',(0,0,586),(0,-4,646),'Hips')
bone('Spine.001',(0,-4,646),(0,-4,707),'Spine')
bone('Chest',(0,-4,707),(0,0,782),'Spine.001')
bone('Neck',(0,0,782),(0,1,848),'Chest')
bone('Head',(0,1,848),(0,0,975),'Neck')
def side(s):return '.L' if s==1 else '.R'
finger=['Thumb','Index','Middle','Ring','Little']
for s in (1,-1):
 f=side(s)
 def sb(n,h,d,par,cat='Arms',deform=True):
  bone(n+f,(s*h[0],*h[1:]),(s*d[0],*d[1:]),par if par in ['Hips','Chest','Root'] else par+f,cat,deform)
 sb('Clavicle',(13,0,763),(84,0,759),'Chest')
 sb('UpperArm',(84,0,759),(151,1,649),'Clavicle')
 sb('Forearm',(151,1,649),(187,-7,550),'UpperArm')
 sb('Hand',(187,-7,550),(207,-8,507),'Forearm')
 for digit,path in zip(finger,[
 [(192,-21,534),(190,-28,519),(189,-33,507),(190,-38,496)],
 [(205,-21,510),(213,-22,492),(217,-22,481),(220,-23,470)],
 [(208,-10,508),(216,-10,489),(220,-10,477),(224,-10,464)],
 [(209,0,508),(216,0,490),(219,0,479),(222,0,469)],
 [(208,10,510),(213,10,496),(216,10,485),(218,10,475)]]):
  for i in range(3):
   sb(digit+str(i+1),path[i],path[i+1],'Hand' if i==0 else digit+str(i),'Fingers')
 sb('Thigh',(54,0,518),(74,-11,287),'Hips','Legs')
 sb('Shin',(74,-11,287),(83,0,66),'Thigh','Legs')
 sb('Foot',(83,0,66),(86,-64,22),'Shin','Feet')
 sb('Toe',(86,-64,22),(89,-100,19),'Foot','Feet')
 sb('FrontHem',(52,-70,548),(67,-73,431),'Hips','Cloth')
 sb('Tunic',(53,48,520),(62,63,383),'Hips','Cloth')
 sb('FootIK',(83,0,66),(86,-64,22),'Root','Controls',False)
 sb('KneePole',(74,-290,287),(74,-290,340),'Root','Controls',False)
bpy.ops.object.mode_set(mode='OBJECT')
pb=R.pose.bones
names=[name for name in spec if name not in control]
ci={n:i for i,n in enumerate(names)}
W=np.zeros((len(p),len(names)))
def sat(l,h,a):
 u=np.clip((a-l)/(h-l),0,1);return u*u*(3-2*u)
def chain(bones,ts,scale=1):
 q=scale
 for boneN,blend in zip(bones,ts):
  W[:,ci[boneN]]+=q*(1-blend);q=q*blend
 W[:,ci[bones[-1]]]+=q
chain(['Hips','Spine','Spine.001','Chest','Neck','Head'],[sat(557,617,z),sat(610,684,z),sat(668,743,z),sat(764,819,z),sat(809,850,z)])
# Head and scarf: avoid twisting the chin with the torso
# Use the garment topology to keep the overlay clear of the trousers
front=np.zeros(len(p),bool)
for isl in islands((z<482)&(abs(x)<145)):
 if z[isl].min()>419 and y[isl].max()<-40:front[isl]=True
front|=(z>=482)&(z<558)&(y<np.interp(abs(x),[0,25,52,73,85,96,115],[-68,-68,-67,-61,-53,-43,-42]))&(abs(x)<110)
for s in [1,-1]:
 f=side(s);u=x*s
 arm=sat(50,104,u+.20*(758-z))*sat(815,764,z)
 arm=np.where((z<718)&(u<np.interp(z,[455,530,620,685,718],[160,140,106,78,66])),0,arm)
 arm=np.where((z<704)&(u>np.interp(z,[454,530,620,685,705],[158,140,106,78,71])),1,arm)
 arm=np.where(z<453,0,arm)
 arm*=sat(64,36,abs(y))
 hand=sat(569,534,z-.32*(u-187))
 elbow=sat(690,607,z-.51*(u-151))
 shoulder=sat(71,111,u+.36*(759-z))
 W*=1-arm[:,None]
 chain(['Clavicle'+f,'UpperArm'+f,'Forearm'+f,'Hand'+f],[shoulder,elbow,hand],arm)
 for j in np.where((z<536)&(u>162))[0]:
  # individual finger segments, tapered across the knuckles
  isthumb=(y[j]<-26 and u[j]<200) or (u[j]<196 and y[j]<-16 and z[j]<521)
  digit='Thumb' if isthumb else finger[1+np.searchsorted([-16.2,-5.1,5.7],y[j])]
  h,d,_,_=spec[digit+'1'+f]
  dv=d-h;q=(p[j]-h)@(dv/np.linalg.norm(dv))
  offs=(0,math.dist(h,d),math.dist(h,spec[digit+'2'+f][1]))
  strength=sat(-6,6,q)
  if not strength:continue
  W[j]*=(1-strength)
  aa,bb=[sat(a-6,a+6,q) for a in offs[1:]]
  for k,kval in enumerate([1-aa,aa*(1-bb),aa*bb]):W[j,ci[digit+str(k+1)+f]]+=strength*kval
 # Split loose back and side skirt from narrower underlying trousers by connectivity
 for isl in islands((z<482)&(np.abs(x)<151)):
  if z[isl].min()>340 and y[isl].max()>48:
   skirt=np.zeros(len(p),bool);skirt[isl]=True
 lower=(u>0)&(z<582)&(arm<.01)
 leg=sat(548,428,z)*sat(0,35,u+np.maximum(482-z,0)*.9)*lower
 outer=skirt|((z>=482)&(z<540)&(y>43)&(u<140))
 leg[outer]*=sat(38,126,u[outer])*.72
 W*=1-leg[:,None]
 chain(['Thigh'+f,'Shin'+f,'Foot'+f,'Toe'+f],[sat(339,240,z-.23*y),sat(99,34,z+.47*y),sat(-45,-82,y)],leg)
 overlap=sat(0,1,(1-u/49)*.5)
 cloth=sat(551,421,z)*outer*(u>=0)*(1-leg)
 W[:,ci['Hips']]-=cloth
 W[:,ci['Tunic'+f]]+=cloth*(1-overlap)
 W[:,ci['Tunic'+side(-s)]]+=cloth*overlap
 hem=(front&(u>0))*sat(568,506,z)
 W*=1-hem[:,None]
 W[:,ci['FrontHem'+f]]+=hem
W=np.maximum(W,0)
ij=np.concatenate([edges,edges[:,::-1]])
for factor in [.60,.49,.39,.30,.24,.20]:
 w2=np.zeros_like(W)
 np.add.at(w2,ij[:,0],W[ij[:,1]])
 w2/=np.bincount(ij[:,0])[:,None]
 fac=factor*np.where((abs(x)>166)&(z<530),.04,1.)
 W+=fac[:,None]*(w2-W)
# Average weights in Euclidean space near narrow rims to avoid pulling edges into the fabric
for side_sign in [-1,1]:
 region=np.flatnonzero(((z>571)&(z<826)&(x*side_sign>37))|((z>222)&(z<338)&(x*side_sign>8)))
 for rep in range(2):
  sub=W[region].copy()
  for j,k in enumerate(region):
   r=np.linalg.norm(p[region]-p[k],axis=1)
   w=np.maximum(1-r/31,0)**2
   W[k]=.22*sub[j]+.78*(w@sub)/w.sum()
for sg in [-1,1]:
 region=np.flatnonzero((z>451)&(z<561)&(x*sg>5)&(x*sg<138)&(y<0))
 sub=W[region].copy()
 for j,k in enumerate(region):
  d=np.linalg.norm(p[region]-p[k],axis=1)
  w=np.maximum(1-d/18,0)**1.7
  a=.66*sat(450,480,z[k])*sat(560,530,z[k])
  W[k]=(1-a)*sub[j]+a*(w@sub)/w.sum()
W[W<.002]=0
J=np.argsort(-W,axis=1)[:,:4]
W4=np.take_along_axis(W,J,axis=1)
assert np.all(W4.sum(1)>.6)
W4/=W4.sum(1)[:,None]
W[:]=0;np.put_along_axis(W,J,W4,axis=1)
print('unweighted bones',[n for n in names if W[:,ci[n]].max()<.04])
for n in names:
 grp=M.vertex_groups.new(name=n);weights=W[order,ci[n]]
 for vi in np.flatnonzero(weights):grp.add([int(vi)],float(weights[vi]),'REPLACE')
M.parent=R
mod=M.modifiers.new('Skin | Wildkeeper','ARMATURE');mod.object=R
mod.use_deform_preserve_volume=False
# IK controls with numerically fitted pole angle
bpy.context.view_layer.update()
for s in (1,-1):
 f=side(s)
 shin=pb['Shin'+f]
 ik=shin.constraints.new('IK');ik.name='Foot placement'
 ik.target=R;ik.subtarget='FootIK'+f;ik.chain_count=2;ik.use_stretch=False;ik.iterations=100
 ik.pole_target=R;ik.pole_subtarget='KneePole'+f
 def loss(a):
  ik.pole_angle=(a+pi)%(2*pi)-pi
  bpy.context.view_layer.update()
  return (shin.head-A.bones[shin.name].head_local).length+(shin.matrix.to_quaternion().rotation_difference(A.bones[shin.name].matrix_local.to_quaternion()).angle*.01)
 ang=0
 for step,size in [(pi/12,12),(pi/144,12),(pi/1728,12),(pi/20736,12)]:
  ang=min([ang+j*step for j in range(-size,size+1)],key=loss)
 print(f,'angle',ang,'loss',loss(ang),flush=True)
 foot=pb['Foot'+f];copy=foot.constraints.new('COPY_ROTATION');copy.target=R;copy.subtarget='FootIK'+f;copy.name='Match foot'
 for n in ['Foot','Thigh','Shin']:pb[n+f].lock_rotation=(True,True,True)
for b in pb:
 b.rotation_mode='QUATERNION';b.lock_scale=(True,True,True)
 if b.name not in ['Hips','Root',*control]:b.lock_location=(True,True,True)
 b.bone.color.palette='THEME04' if b.name.endswith('.L') else ('THEME03' if b.name.endswith('.R') else 'THEME09')
 if b.name.startswith('Tunic'):b.bone.color.palette='THEME02'
# Control widgets use the local basis of their bones
widgets=bpy.data.collections.new('Widgets');S.collection.children.link(widgets);widgets.hide_render=True
for n in ['Root','Hips',*control]:
 b=pb[n]
 path=[(math.cos(i*pi/20),math.sin(i*pi/20),0) for i in range(40)]
 if n=='Root':path=[(x*156,y*156,1) for x,y,_ in path]+[(156,0,1)]
 elif n=='Hips':path=[(x*110,y*89,20) for x,y,_ in path]
 elif 'Foot' in n:path=[(-39,36,-64),(39,36,-64),(42,-103,-64),(0,-129,-64),(-42,-103,-64)]
 else:path=[(-23,0,0),(0,0,30),(23,0,0),(0,0,-30)]
 verts=[b.bone.matrix_local.to_3x3().inverted()@V(co) for co in path]
 me=bpy.data.meshes.new('Widget.'+n);me.from_pydata(verts,[(i,(i+1)%len(verts)) for i in range(len(verts))],[])
 ob=bpy.data.objects.new('Shape.'+n,me);widgets.objects.link(ob);ob.hide_set(True);ob.hide_render=True
 b.custom_shape=ob;b.use_custom_shape_bone_size=False
 b.bone.color.palette='THEME09' if n in ['Root','Hips'] else ('THEME04' if '.L' in n else 'THEME03')
bpy.context.view_layer.update()
def rotn(n,ax,deg):
 b=pb[n];basis=b.bone.matrix_local.to_quaternion()
 local=basis.inverted()@Vector(ax)
 b.rotation_quaternion=Quaternion(local,rad(deg))@b.rotation_quaternion
def move(n,vec):
 b=pb[n];b.location=b.bone.matrix_local.to_quaternion().inverted()@V(vec)
X=(1,0,0);Y=(0,1,0);Z=(0,0,1)
def pose(frame):
 for b in pb:b.matrix_basis=Matrix.Identity(4)
 if frame==1:return
 for s in (1,-1):
  f=side(s)
  if frame==32:
   move('FootIK'+f,(s*28,-57*s,0))
   rotn('FootIK'+f,Z,14*s)
   rotn('UpperArm'+f,Y,13*s);rotn('UpperArm'+f,X,8*s-9)
   rotn('Forearm'+f,X,-23-11*s)
  if frame==64:
   move('FootIK'+f,(s*38,-88*s,0))
   rotn('FootIK'+f,Z,10*s-13)
   rotn('Clavicle'+f,Z,-s*9)
   rotn('UpperArm'+f,Y,14*s);rotn('UpperArm'+f,X,-74 if s==1 else 17)
   rotn('Forearm'+f,X,-17 if s==1 else -75)
   rotn('Forearm'+f,Z,-12 if s==1 else 19)
   rotn('Hand'+f,X,-41 if s==1 else 10)
  if frame==96:
   move('FootIK'+f,(-s*10,-143 if s==1 else 210,44 if s==1 else 52.8))
   move('KneePole'+f,(-s*78,0,0))
   rotn('FootIK'+f,X,-9 if s==1 else 54)
   rotn('UpperArm'+f,Y,15*s);rotn('UpperArm'+f,X,40 if s==1 else -46)
   rotn('Forearm'+f,X,-72 if s==1 else -72)
   rotn('Hand'+f,X,-9 if s==1 else 11)
  for k,d in enumerate(finger):
   if k==0:continue
   for j in [1,2,3]:
    rotn(d+str(j)+f,Y,s*(7 if frame==32 else (3 if frame==64 else 24))*(1))
   if frame==64 and s==1:rotn(d+'1'+f,X,(k-2.5)*4)
  rotn('Tunic'+f,X,6 if frame==32 else (12 if frame==64 else (8 if s==1 else 29)))
  rotn('FrontHem'+f,X,(-14 if s==1 else -2) if frame==32 else ((-35 if s==1 else -6) if frame==64 else (-46 if s==1 else -2)))
 if frame==32:
  move('Hips',(0,0,-21));rotn('Chest',Z,-9);rotn('Head',Z,18)
 if frame==64:
  move('Hips',(5,-23,-45));rotn('Chest',Z,-19);rotn('Spine',X,9);rotn('Head',Z,21);rotn('Head',X,-12)
 if frame==96:
  move('Hips',(0,0,-36));rotn('Spine',X,15);rotn('Chest',Z,12);rotn('Head',Z,-10);rotn('Head',X,-16)
def evaluated():
 bpy.context.view_layer.update()
 e=M.evaluated_get(bpy.context.evaluated_depsgraph_get())
 ar=np.empty(len(order)*3,np.float32);e.data.vertices.foreach_get('co',ar)
 out=np.zeros(p.shape);out[order]=ar.reshape(-1,3)/K
 return out
frames={1:'A-Pose',32:'Ready',64:'Cast',96:'Stride'}
for frame,title in frames.items():
 S.frame_set(frame);pose(frame);q=evaluated()
 if frame==1: print('rest offset',np.linalg.norm(q-p,axis=1).max())
 for s in [1,-1]:
  f=side(s)
  print(frame,f,'ankle error',round((pb['Shin'+f].tail-pb['FootIK'+f].head).length,5),'sole',round(q[(z<30)&(x*s>0),2].min(),1))
 for b in pb:
  if b.name.startswith(('Shin','Thigh','Foot.')):continue
  b.keyframe_insert(data_path='rotation_quaternion',frame=frame,group=b.name)
  if not b.lock_location[0]:b.keyframe_insert(data_path='location',frame=frame,group=b.name)
 S.timeline_markers.new(title,frame=frame)
R.animation_data.action.name='Wildkeeper | Pose checks'
S.frame_set(1)
S.frame_set(1);active(R)
# GLB preserves texture payloads, vertex normals and the original UV split
D=bytearray(data)
def replaceAtt(num,ar):
 bi=g['accessors'][num]['bufferView'];info=g['bufferViews'][bi]
 out=ar.tobytes()
 assert len(out)==info['byteLength']
 st=info.get('byteOffset',0)
 D[st:st+len(out)]=out
def addAtt(ar,typ,comp,target=None):
 d=dict(buffer=0,byteOffset=len(D),byteLength=ar.nbytes)
 if target:d.update(target=target)
 g['bufferViews'].append(d)
 g['accessors'].append(dict(bufferView=len(g['bufferViews'])-1,componentType=comp,count=len(ar),type=typ))
 D.extend(ar.tobytes());D.extend(bytes((-len(D))%4))
 return len(g['accessors'])-1
newpos=np.stack([-xyz[:,2],xyz[:,1]+.5,xyz[:,0]],axis=1).astype('<f4')*1.72
replaceAtt(1,newpos)
g['accessors'][1].update(min=newpos.min(0).tolist(),max=newpos.max(0).tolist())
for k,dtype,dim in [(3,'<f4',3),(4,'i1',4)]:
 a=np.frombuffer(v(g["accessors"][k]["bufferView"]),dtype).reshape(-1,dim).copy()
 a[:,[0,2]]=np.stack([-a[:,2],a[:,0]],axis=1);replaceAtt(k,a)
 g['accessors'][k].pop('min',None);g['accessors'][k].pop('max',None)
attr=g['meshes'][0]['primitives'][0]['attributes']
attr['JOINTS_0']=addAtt(J[idx].astype('u1'),'VEC4',5121,34962)
attr['WEIGHTS_0']=addAtt(W4[idx].astype('<f4'),'VEC4',5126,34962)
g['nodes']=[dict(name='Wildkeeper',mesh=0,skin=0)]
g['scenes']=[dict(name='Wildkeeper Rig',nodes=[0,1])]
g['meshes'][0]['name']='Wildkeeper'
C=Matrix.Rotation(-pi/2,4,'X')
rest={n:C@A.bones[n].matrix_local for n in names}
for n in names:
 par=spec[n][2]
 local=rest[par].inverted()@rest[n] if par else rest[n]
 q=local.to_quaternion().normalized()
 node=dict(name=n,translation=list(local.translation),rotation=[q.x,q.y,q.z,q.w])
 children=[i+1 for i,child in enumerate(names) if spec[child][2]==n]
 if children:node['children']=children
 g['nodes'].append(node)
# Reconstruct the exact serialized transform chain in double precision.
jointworld={}
for i,node in enumerate(g['nodes'][1:]):
 vx,vy,vz,qw=node['rotation']
 skew=np.array([[0,-vz,vy],[vz,0,-vx],[-vy,vx,0]])
 pose4=np.eye(4);pose4[:3,:3]+=2*qw*skew+2*skew@skew
 pose4[:3,3]=node['translation']
 jointworld[names[i]]=jointworld.get(spec[names[i]][2],np.eye(4))@pose4
ibm=np.array([np.linalg.inv(jointworld[n]).T.flatten() for n in names],dtype='<f4')
g['skins']=[dict(name='Wildkeeper',inverseBindMatrices=addAtt(ibm,'MAT4',5126),skeleton=1,joints=list(range(1,len(names)+1)))]
g['asset']['generator']='Zafu Games | Wildkeeper rig v1 | Blender '+bpy.app.version_string
js=json.dumps(g,separators=(',',':')).encode()
js+=b' '*(-len(js)%4)
gpath=dst/'wildkeeper-rig-v1.glb'
gpath.write_bytes(struct.pack('<4s4I',b'glTF',2,len(js)+len(D)+28,len(js),0x4e4f534a)+js+struct.pack('<II',len(D),0x004e4942)+D)
print('GLB',gpath,len(names))
