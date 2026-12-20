actions={}
for n,L in clips.items():
 a=actions[n]=start(n)
 prev={}
 for k in range(L+1):
  S.frame_set(k+1);pose(n,k)
  for b in pb:
   if b.name.startswith(('Shin','Thigh','Foot.')):continue
   q=b.rotation_quaternion
   if b.name in prev and prev[b.name].dot(q)<0:q.negate()
   prev[b.name]=q.copy()
   b.keyframe_insert(data_path='rotation_quaternion',frame=k+1,group=b.name)
   if not b.lock_location[0]:b.keyframe_insert(data_path='location',frame=k+1,group=b.name)
 for layer in a.layers:
  for strip in layer.strips:
   for bag in strip.channelbags:
    for fc in bag.fcurves:
     for p in fc.keyframe_points:p.interpolation='LINEAR'
 a.use_frame_range=True;a.frame_start=1;a.frame_end=L+1
 a.use_cyclic=n in ('Idle','Walk','Run','Sprint')
 print(n,a.frame_range,flush=True)
 for k,label in {'SpiritBloom':[(7,'Bloom 1 R'),(18,'Bloom 2 L'),(29,'Bloom 3 R'),(42,'Bloom 4 Both')],'SolarLance':[(0,'Gather'),(36,'Charged'),(38,'Lance'),(46,'Recover')],'JumpLand':[(4,'Takeoff'),(13,'Apex'),(23,'Contact'),(25,'Absorb')],'DodgeRoll':[(6,'Plant'),(12,'Roll'),(18,'Recover')]}.get(n,([] if n=='Idle' else [(0,'L'),(L//2,'R')])):
  a.pose_markers.new(label).frame=k+1
def select(n):
 R.animation_data.action=actions[n];R.animation_data.action_slot=actions[n].slots[0]
 S.frame_start=1;S.frame_end=clips[n]+1;S.frame_set(1)
select('Run')
S.frame_end=20;S.frame_set(8);R.show_in_front=False
bpy.ops.object.select_all(action='DESELECT');R.select_set(True);bpy.context.view_layer.objects.active=R
S.render.filepath='//renders/'
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  sp=area.spaces.active
  sp.shading.type='SOLID';sp.shading.color_type='TEXTURE'
  sp.overlay.show_overlays=False
  sp.region_3d.view_distance=3.08;sp.region_3d.view_location=(0,0,.92)
  sp.region_3d.view_rotation=V((3,-4,-.45)).to_track_quat('-Z','Y')
  sp.region_3d.view_rotation=V((-3,4,-.45)).to_track_quat('-Z','Y')
  sp.region_3d.view_perspective='ORTHO'
 if area.type=='DOPESHEET_EDITOR':
  area.spaces.active.ui_mode='ACTION'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(dst/'wildkeeper-v4.blend'),compress=True)
b=(base/'rig/wildkeeper-rig-v1.glb').read_bytes()
l=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+l]);D=bytearray(b[28+l:])
def add(ar,typ):
 ar=np.asarray(ar,dtype='<f4')
 assert np.isfinite(ar).all()
 g['bufferViews'].append(dict(buffer=0,byteOffset=len(D),byteLength=ar.nbytes))
 at=dict(bufferView=len(g['bufferViews'])-1,componentType=5126,count=len(ar),type=typ)
 if typ=='SCALAR':at.update(min=[float(ar.min())],max=[float(ar.max())])
 g['accessors'].append(at);D.extend(ar.tobytes())
 return len(g['accessors'])-1
exec((Path(__file__).resolve().parent/'skin.py').read_text(encoding='utf-8-sig'))
g['animations']=[]
C=Matrix.Rotation(-pi/2,4,'X')
for n,L in clips.items():
 select(n)
 qlist=[];tlist=[];a=[];maxerr=0
 for k in range(L+1):
  S.frame_set(k+1);ar=coords();a.append(ar)
  mats={bone.name:C@bone.matrix for bone in pb}
  qs=[];ts=[]
  for joint in g['nodes'][1:]:
   name=joint['name'];par=pb[name].parent
   local=mats[par.name].inverted()@mats[name] if par else mats[name]
   q=local.to_quaternion().normalized();t=local.translation
   qs.append([q.x,q.y,q.z,q.w]);ts.append(list(t))
   if name not in ['Root','Hips']:maxerr=max(maxerr,(V(joint['translation'])-t).length)
  qlist.append(qs);tlist.append(ts)
 a=np.array(a)
 print('bake',n,'join',abs(a[0]-a[-1]).max(),'translation error',maxerr,'delta',abs(a-np.load(tmp/(n+'.npy'))).max(),flush=True)
 if n=='DodgeRoll':
  delta=a-np.load(tmp/(n+'.npy'))
  print([(k,round(float(x[:,2].min()),2),np.round(y.mean(0),1).tolist(),round(float(y.std(0).max()),3)) for k,(x,y) in enumerate(zip(a,delta))],flush=True)
 assert maxerr<.0004 and abs(a[0]-a[-1]).max()<.5 and abs(a-np.load(tmp/(n+'.npy'))).max()<.5
 np.save(tmp/('baked-'+n),a)
 an=dict(name=n,channels=[],samplers=[]);g['animations'].append(an)
 an['extras']={'loop':n in ('Idle','Walk','Run','Sprint'),'events':[dict(name=m.name,time=(m.frame-1)/30) for m in actions[n].pose_markers]}
 times=add(np.arange(L+1)/30,'SCALAR')
 for path,tracks,typ in [('translation',np.array(tlist),'VEC3'),('rotation',np.array(qlist),'VEC4')]:
  for i,node in enumerate(g['nodes'][1:]):
   if path=='translation' and node['name'] not in ['Root','Hips']:continue
   vals=tracks[:,i].copy()
   if path=='rotation':
    for j in range(1,len(vals)):
     if vals[j-1]@vals[j]<0:vals[j]*=-1
    assert np.min(np.sum(vals[1:]*vals[:-1],axis=1))>.78
   an['channels'].append(dict(sampler=len(an['samplers']),target=dict(node=i+1,path=path)))
   an['samplers'].append(dict(input=times,output=add(vals,typ),interpolation='LINEAR'))
g['buffers'][0]['byteLength']=len(D)
g['asset']['generator']='Zafu Games | Wildkeeper P0 + P1 | Blender '+bpy.app.version_string
js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
(dst/'wildkeeper-v4.glb').write_bytes(struct.pack('<4s4I',b'glTF',2,len(js)+len(D)+28,len(js),0x4e4f534a)+js+struct.pack('<II',len(D),0x004e4942)+D)
print('Exported',flush=True)
