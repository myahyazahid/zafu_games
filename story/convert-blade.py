"""Blender background converter for locally downloaded animation-only FBX files."""
import bpy,sys
from pathlib import Path
(Path.cwd()/'tmp/5a1').mkdir(parents=True, exist_ok=True)
for filename in sys.argv[sys.argv.index('--')+1:]:
    f=Path(filename)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=str(f),use_anim=True)
    obj=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
    assert obj.animation_data and obj.animation_data.action
    obj.animation_data.action.name=f.stem
    for bone in obj.data.bones:
        bone.name=bone.name.split(':')[-1].replace('mixamorig','')
    scene=bpy.context.scene
    scene.frame_start,scene.frame_end=map(int,obj.animation_data.action.frame_range)
    scene.frame_set(scene.frame_start)
    print(f.name,len(obj.data.bones),scene.frame_end)
    bpy.ops.export_scene.gltf(filepath=str(Path.cwd()/'tmp/5a1'/(f.stem+'.glb')),export_format='GLB',export_animations=True,export_force_sampling=True,export_animation_mode='ACTIONS',export_frame_range=True)
