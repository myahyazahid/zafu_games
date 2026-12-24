"""Build the Captain's editable motion rig without a substitute character mesh.
Blender 5.2 background only. Use the CC0 Quaternius Unreal-Godot GLB sources.
"""
from pathlib import Path
import bpy

if not bpy.app.background:
    raise RuntimeError("Run in a fresh background Blender process")
root=Path(__file__).resolve().parents[1]
out=root/'assets/characters/captain/rig'
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
actions={}
for i,keep in [(2,['Sword_Block','Sword_Dash','Sword_Heavy_Combo','Sword_Regular_Combo','Hit_Knockback']),
               (1,['Sword_Idle','Sword_Attack','Hit_Chest','Death01'])]:
    before=set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=str(root/f'tmp/5a1/ual{i}.glb'))
    source=next(o for o in bpy.context.selected_objects if o.type=='ARMATURE')
    if i==2:
        rig=source
        rig.name='Captain'
    else:
        assert set(source.data.bones.keys())==set(rig.data.bones.keys())
    for name in keep:
        a=next(a for a in bpy.data.actions if a not in before and a.name.startswith(name))
        actions[name]=a
        a.use_fake_user=True
    for obj in list(bpy.data.objects):
        if obj!=rig:bpy.data.objects.remove(obj,do_unlink=True)
rig.animation_data_clear()
rig.animation_data_create()
for a in list(bpy.data.actions):
    if a not in actions.values():bpy.data.actions.remove(a)
for name,a in actions.items():
    a.name=name
    rig.animation_data.action=a
    print([(slot.identifier,slot.target_id_type) for slot in a.slots])
    rig.animation_data.action_slot=next(slot for slot in a.slots if slot.target_id_type=='OBJECT')
    keys=[]
    for frame in range(int(a.frame_range[0]),int(a.frame_range[1])+1,3):
        bpy.context.scene.frame_set(frame)
        keys.append(rig.pose.bones['hand_r'].matrix.translation.copy())
    span=max((k-keys[0]).length for k in keys)
    print(name,len(keys),round(span,3))
    if name in ['Sword_Heavy_Combo','Sword_Regular_Combo','Sword_Attack','Sword_Dash']:assert span>.02
rig.animation_data.action=actions['Sword_Idle']
rig.animation_data.action_slot=next(slot for slot in actions['Sword_Idle'].slots if slot.target_id_type=='OBJECT')
bpy.context.scene.frame_set(1)
rig.show_in_front=True
rig['status']='Motion template only. Fit to approved Captain mesh before skinning.'
rig['weapon_socket']='hand_r'
for mesh in list(bpy.data.meshes):bpy.data.meshes.remove(mesh)
bpy.ops.outliner.orphans_purge(do_recursive=True)
print('Captain bones',len(rig.data.bones),'actions',len(bpy.data.actions))
bpy.ops.wm.save_as_mainfile(filepath=str(out/'captain-motion-v01.blend'),compress=True)
