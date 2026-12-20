import bpy, math, sys
from pathlib import Path
from mathutils import Vector
base=Path('assets/characters/wildkeeper/rig').resolve()
tmp=Path('tmp/wk-rig').resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(base/'wildkeeper-rig-v1.glb'),merge_vertices=True)
def validate(n):
 a=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
 m=next(o for o in bpy.context.scene.objects if o.type=='MESH' and o.modifiers)
 assert len(a.pose.bones)==n and len(m.data.polygons)==19836
 assert all(1<=len(v.groups)<=4 and abs(sum(w.weight for w in v.groups)-1)<1e-5 for v in m.data.vertices)
 assert len([im for im in bpy.data.images if im.packed_file and im.size[0]==4096])==3
 print('VALID',n,m.name,len(m.data.vertices),m.dimensions[:],flush=True)
 return a,m
a,m=validate(57)
def coords():
 bpy.context.view_layer.update()
 return [v.co.copy() for v in m.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices]
orig=coords()
a.pose.bones['UpperArm.L'].rotation_mode='XYZ'
a.pose.bones['UpperArm.L'].rotation_euler.x=.65
new=coords()
print('GLB deformation test',max((v-w).length for v,w in zip(orig,new)))
assert max((v-w).length for v,w in zip(orig,new))>.12
bpy.ops.wm.open_mainfile(filepath=str(base/'wildkeeper-rig-v1.blend'),load_ui=False)
R,M=validate(61);m=M
S=bpy.context.scene
if bpy.context.mode=='POSE':bpy.ops.object.mode_set(mode='OBJECT')
import numpy as np
S.frame_set(1)
a0=np.asarray(coords())
print('reloaded',a0.min(0),a0.max(0))
from mathutils.bvhtree import BVHTree
faces=[p.vertices[:] for p in M.data.polygons]
def collisions():
 v=BVHTree.FromPolygons(coords(),faces,all_triangles=True)
 return sum(1 for i,j in v.overlap(v) if i<j and not set(faces[i])&set(faces[j]))
issues=[]
for k in range(1,97):
 S.frame_set(k)
 cnt=collisions()
 if cnt:issues.append((k,cnt))
print('crossings',issues,flush=True)
assert not issues
assert len(orig)==len(a0)
print('bounds after glb import',np.min(orig,axis=0),np.max(orig,axis=0))
assert np.allclose(np.min(orig,axis=0),a0.min(0),atol=.0001)
assert np.allclose(np.max(orig,axis=0),a0.max(0),atol=.0001)
print('complete')
