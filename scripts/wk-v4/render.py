import bpy,math,sys
from pathlib import Path
from mathutils import Vector
from math import radians as d
base=Path('assets/characters/wildkeeper/animations').resolve()
tmp=Path('tmp/wk-v4').resolve()
bpy.ops.wm.open_mainfile(filepath=str(base/'wildkeeper-v4.blend'),load_ui=False)
S=bpy.context.scene
if bpy.context.mode=='POSE':bpy.ops.object.mode_set(mode='OBJECT')
R=S.objects['Wildkeeper Rig'];M=S.objects['Wildkeeper']
S.world=bpy.data.worlds.new('Lagoon')
S.world.use_nodes=True
bg=S.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.14,.22,.26,1);bg.inputs[1].default_value=.36
def aim(o,pt):o.rotation_euler=(Vector(pt)-o.location).to_track_quat('-Z','Y').to_euler()
def light(pos,pow,size,color):
 bpy.ops.object.light_add(type='AREA',location=pos)
 o=bpy.context.object;o.data.energy=pow;o.data.shape='DISK';o.data.size=size;o.data.color=color
 aim(o,(0,0,.84))
light((-2.6,-3.5,4.1),500,3.6,(1,.86,.73))
light((2.4,-2.4,2.1),235,3.1,(.81,.93,1.))
light((1.4,1.6,3.3),540,2.8,(1,.9,.69))
light((-2,2,2.6),250,2.4,(.71,.92,1))
bpy.ops.object.camera_add(location=(0,-10,2.2))
cam=bpy.context.object;S.camera=cam;cam.data.type='ORTHO'
S.render.resolution_x=1440;S.render.resolution_y=800;S.render.resolution_percentage=100
S.render.use_persistent_data=True
S.cycles.samples=4;S.cycles.denoiser='OPTIX';S.cycles.max_bounces=1;S.cycles.use_denoising=True
S.cycles.use_adaptive_sampling=False
S.render.film_transparent=True
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
S.render.image_settings.compression=12
try:
 import os
 os.chdir(tmp)
 prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='OPTIX'
 prefs.get_devices()
 for dev in prefs.devices:
  print('device',dev.name,dev.type,flush=True)
  dev.use=dev.type=='OPTIX'
 if any(dev.use for dev in prefs.devices):S.cycles.device='GPU'
except Exception as e:print(e,flush=True)
R2=R.copy();R2.data=R.data.copy();S.collection.objects.link(R2)
M2=M.copy();S.collection.objects.link(M2);M2.parent=R2
M2.modifiers[0].object=R2
for b in R2.pose.bones:
 for c in b.constraints:
  if hasattr(c,'target'):c.target=R2
  if hasattr(c,'pole_target'):c.pole_target=R2
out=tmp/'final';out.mkdir(exist_ok=True)
lens={'Idle':108,'Walk':32,'Run':20,'Sprint':16,'JumpLand':28,'DodgeRoll':24,'SpiritBloom':60,'SolarLance':60}
def render(n,k,test=False):
 scale=2.92 if n=='JumpLand' else 2.04
 w=scale*1.8
 cam.data.ortho_scale=w
 center=scale*.43
 cam.location=(0,-10,center+1.22);aim(cam,(0,0,center))
 for i,r in enumerate([R,R2]):
  r.animation_data.action=bpy.data.actions[n]
  r.location.x=w*(.25 if i else -.25)
  r.rotation_euler.z=d(([-31,69] if n=='SpiritBloom' else [180,-88])[i])
 S.frame_set(k+1)
 S.render.filepath=str(out/('%s-%03d.png'%(n,k)))
 bpy.ops.render.render(write_still=True)
 print('DONE',n,k,flush=True)
if 'test' in sys.argv:
 for n,k in [('Sprint',6),('DodgeRoll',12),('JumpLand',16),('Idle',0),('Run',7)]:render(n,k,True)
else:
 for n in ['Walk','Run','Sprint','SpiritBloom']:
  for k in range(0,lens[n]+(1 if n in ('JumpLand','DodgeRoll','SpiritBloom','SolarLance') else 0)):
   if (out/('%s-%03d.png'%(n,k))).exists():continue
   render(n,k)
