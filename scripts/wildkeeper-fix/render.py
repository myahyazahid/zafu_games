import bpy,math,sys
from mathutils import Vector
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.device='CPU'
s.cycles.samples=6
s.cycles.max_bounces=2
s.cycles.use_denoising=True
s.view_settings.view_transform='AgX'
s.render.image_settings.file_format='PNG'
s.render.resolution_percentage=100
s.world=bpy.data.worlds.new('Studio')
s.world.use_nodes=True
bg=s.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.52,.57,.65,1)
bg.inputs[1].default_value=.75
bpy.ops.import_scene.gltf(filepath=str(Path(sys.argv[-1]).resolve()))
m=next(o for o in s.objects if o.type=='MESH')
print('IMPORTED',len(m.data.vertices),len(m.data.polygons),m.dimensions[:],m.location[:])
def aim(o,pt):o.rotation_euler=(Vector(pt)-o.location).to_track_quat('-Z','Y').to_euler()
def light(pos,power,size):
 bpy.ops.object.light_add(type='AREA',location=pos)
 o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size
 aim(o,(0,0,.1))
light((-1.3,-2,1.9),105,2)
light((1.8,-1.2,.8),48,1.6)
light((0,1,1.5),90,1.5)
bpy.ops.object.camera_add(location=(0,-4,0))
cam=bpy.context.object;s.camera=cam;cam.data.type='ORTHO';aim(cam,(0,0,0))
def render(name,sz,w,h):
 cam.data.ortho_scale=sz
 s.render.resolution_x=w;s.render.resolution_y=h
 s.render.filepath=str(Path('tmp/wildkeeper-fix',sys.argv[-2]+'-'+name+'.png').resolve())
 bpy.ops.render.render(write_still=True)

m.rotation_mode='XYZ'
cam.location.z=.418
for ang in [0,37,65,-45]:
 m.rotation_euler.z=math.radians(ang-90)
 render(str(ang),.206,680,560)
