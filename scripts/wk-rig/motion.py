import bpy,math
from pathlib import Path
from mathutils import Vector
base=Path('assets/characters/wildkeeper/rig').resolve()
tmp=Path('tmp/wk-rig').resolve()
bpy.ops.wm.open_mainfile(filepath=str(base/'wildkeeper-rig-v1.blend'),load_ui=False)
S=bpy.context.scene
if bpy.context.mode=='POSE':bpy.ops.object.mode_set(mode='OBJECT')
def shots():
 import math
 S.world=bpy.data.worlds.new('Atelier')
 S.world.use_nodes=True
 bg=S.world.node_tree.nodes.get('Background')
 bg.inputs[0].default_value=(.047,.098,.113,1);bg.inputs[1].default_value=.6
 def aim(o,pt):o.rotation_euler=(Vector(pt)-o.location).to_track_quat('-Z','Y').to_euler()
 def light(pos,pow,size,color):
  bpy.ops.object.light_add(type='AREA',location=pos)
  o=bpy.context.object;o.data.energy=pow;o.data.shape='DISK';o.data.size=size;o.data.color=color
  aim(o,(0,0,.98))
 light((-2,-3,3.4),370,3.2,(1,.83,.69))
 light((2,-1.8,1.7),150,2.6,(.77,.90,1.))
 light((.3,2.3,3),450,2,(1,.91,.72))
 bpy.ops.object.camera_add(location=(0,-4,.9))
 cam=bpy.context.object;S.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=1.93;S.cycles.samples=10
 S.render.resolution_x=600;S.render.resolution_y=960;S.render.resolution_percentage=100
 S.render.use_persistent_data=True
 S.cycles.samples=3;S.cycles.max_bounces=1
 S.render.resolution_x=576;S.render.resolution_y=720
 for frame in range(1,97):
  S.frame_set(frame)
  a=math.radians(4+64*((frame-1)/95)**1.6)
  cam.location=(4*math.sin(a),-4*math.cos(a),1.23);aim(cam,(0,0,.85))
  S.render.filepath=str(tmp/'motion'/('%03d.png'%frame))
  bpy.ops.render.render(write_still=True)
shots()
