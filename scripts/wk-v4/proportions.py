# Shorten the ankle-to-hip span while leaving feet, torso and hands unchanged.
scale=.925
def newheight(z):return z-(1-scale)*min(452,max(0,z-66))
sourceVerts=v0.copy()
v0[:,2]=[newheight(z) for z in v0[:,2]]
for v in M.data.vertices:v.co.z=v0[v.index,2]*K
M.data.update()
bpy.context.view_layer.objects.active=R
bpy.ops.object.mode_set(mode='EDIT')
eb=R.data.edit_bones
cache={b.name:(b.head.copy(),b.tail.copy()) for b in eb}
for b in eb:
 if b.name=='Root':continue
 a,c=cache[b.name]
 if b.name.startswith(('Thigh','Shin','KneePole')):
  a.z=newheight(a.z/K)*K;c.z=newheight(c.z/K)*K
 elif not b.name.startswith(('Toe','Foot')):
  a.z-=(1-scale)*452*K;c.z-=(1-scale)*452*K
 b.head=a;b.tail=c
bpy.ops.object.mode_set(mode='OBJECT')
pb=R.pose.bones
np.save(tmp/'v0',v0)
print('Ankle-hip',452*K,scale*452*K,'height',v0[:,2].max()*K,flush=True)
