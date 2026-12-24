import bpy
from pathlib import Path
tmp=Path(__file__).resolve().parents[1]/'tmp/5d'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(tmp/'midium-small.glb'),merge_vertices=True)
o=next(o for o in bpy.context.scene.objects if o.type=='MESH')
bpy.context.view_layer.objects.active=o
src=o
o=src.copy();o.data=src.data.copy();bpy.context.collection.objects.link(o)
bpy.context.view_layer.objects.active=o
src.select_set(False);o.select_set(True)
o.data.remesh_voxel_size=.016
bpy.ops.object.voxel_remesh()
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=.00005)
bpy.ops.object.mode_set(mode='OBJECT')
s=o.modifiers.new('Smooth','SMOOTH')
s.factor=.78;s.iterations=4
bpy.ops.object.modifier_apply(modifier=s.name)
d=o.modifiers.new('Reduce','DECIMATE')
o.data.calc_loop_triangles()
d.ratio=min(.99,44500/len(o.data.loop_triangles))
d.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier=d.name)
o.data.validate(verbose=False)
print('triangles',len(o.data.polygons))
for f in o.data.polygons:f.use_smooth=True
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.22,island_margin=.002)
bpy.ops.object.mode_set(mode='OBJECT')
mat=bpy.data.materials.new('AshCoat');mat.use_nodes=True
o.data.materials.clear();o.data.materials.append(mat)
tex=mat.node_tree.nodes.new('ShaderNodeTexImage')
image=tex.image=bpy.data.images.new('Fur',1024,1024)
mat.node_tree.nodes.active=tex
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=1
src.select_set(True)
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR'},use_selected_to_active=True,cage_extrusion=.038,max_ray_distance=.09,margin=3)
mat.node_tree.links.new(tex.outputs[0],mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
image.filepath_raw=str(tmp/'coat.png');image.file_format='PNG';image.save()
src.select_set(False)
bpy.ops.export_scene.gltf(use_selection=True,filepath=str(tmp/'midium-fit.glb'),export_format='GLB',export_image_format='JPEG',export_jpeg_quality=92,export_animations=False)
