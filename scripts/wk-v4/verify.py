import bpy, numpy as np
from pathlib import Path
base=Path('assets/characters/wildkeeper/animations').resolve()
tmp=Path('tmp/wk-v4').resolve()
clips={'Idle':108,'Walk':32,'Run':20,'Sprint':16,'JumpLand':28,'DodgeRoll':24,'SpiritBloom':60,'SolarLance':60}
for typ in ('blend','glb'):
 if typ=='blend':bpy.ops.wm.open_mainfile(filepath=str(base/'wildkeeper-v4.blend'),load_ui=False)
 else:
  bpy.ops.wm.read_factory_settings(use_empty=True)
  bpy.context.scene.render.fps=30
  bpy.ops.import_scene.gltf(filepath=str(base/'wildkeeper-v4.glb'),merge_vertices=True)
 S=bpy.context.scene
 R=next(o for o in S.objects if o.type=='ARMATURE')
 M=next(o for o in S.objects if o.type=='MESH' and len(o.data.vertices)>1000)
 A=bpy.data.actions
 print(typ,len(M.data.vertices),len(R.pose.bones),[(a.name,a.frame_range[:]) for a in A],flush=True)
 assert len(A)==8
 from mathutils.bvhtree import BVHTree
 faces=[tuple(p.vertices) for p in M.data.polygons]
 R.animation_data.use_nla=False
 def coords():
  bpy.context.view_layer.update()
  e=M.evaluated_get(bpy.context.evaluated_depsgraph_get())
  ar=np.empty(len(e.data.vertices)*3,np.float32);e.data.vertices.foreach_get('co',ar)
  return ar.reshape(-1,3)/.00172
 for n,L in clips.items():
  act=next(a for a in A if n in a.name)
  R.animation_data.action=act;R.animation_data.action_slot=act.slots[0]
  first,last=act.frame_range[:];assert abs(last-first-L)<.0002
  ref=np.load(tmp/('baked-'+n+'.npy'));diff=[]
  err=[]
  for k in range(L+1):
   S.frame_set(round(first)+k)
   v=coords()
   if k==0 and n=='Idle':
    # UV splits may reorder vertices, recover via spatial lookup
    from mathutils.kdtree import KDTree
    tree=KDTree(len(ref[0]))
    for i,pt in enumerate(ref[0]):tree.insert(pt,i)
    tree.balance();match=np.array([tree.find(pt)[1] for pt in v])
    print('unique',len(np.unique(match)),len(match),flush=True)
   if typ=='glb':
    tree=BVHTree.FromPolygons(v.tolist(),faces,all_triangles=True)
    pairs=[(i,j) for i,j in tree.overlap(tree) if i<j and not set(faces[i])&set(faces[j])]
    if pairs:err.append((k,len(pairs)))
    if k<L:
     S.frame_set(round(first)+k,subframe=.5)
     tree=BVHTree.FromPolygons(coords().tolist(),faces,all_triangles=True)
     pairs=[(i,j) for i,j in tree.overlap(tree) if i<j and not set(faces[i])&set(faces[j])]
     if pairs:err.append((k+.5,len(pairs)))
   diff.append(np.max(np.linalg.norm(v-ref[k,match],axis=1))*.00172)
  print('CLIP',n,err,flush=True)
  print(typ,n,'max error mm',max(diff)*1000,'k',np.argmax(diff),flush=True)
  assert max(diff)<.001
print('PASS')
