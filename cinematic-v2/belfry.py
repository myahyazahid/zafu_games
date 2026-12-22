"""Original octagonal bell crown. Run with Blender --background --factory-startup --python belfry.py."""
import bpy, math, os
from mathutils import Vector
from math import pi, sin, cos
bpy.ops.wm.read_factory_settings(use_empty=True)
def material(name, c):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*c,1)
    return m
sand=material("Honey limestone",(.54,.37,.23))
slate=material("Patinated copper",(.035,.105,.14))
gold=material("Brass",(.73,.34,.066))
oak=material("Oak",(.13,.055,.032))
def finish(mat):
    ob=bpy.context.object
    ob.data.materials.append(mat)
    return ob
def ring(z,r,h,mat,top=None,n=8):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if top is None else top,depth=h,location=(0,0,z+h/2))
    ob=finish(mat)
    if r>.45:
        mod=ob.modifiers.new("Catchlight","BEVEL")
        mod.width=.026
        mod.segments=2
def rod(a,b,r,mat):
    p,q=Vector(a),Vector(b)
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=r,depth=(q-p).length,location=(p+q)/2)
    finish(mat).rotation_euler=(q-p).to_track_quat('Z','Y').to_euler()
def tip(a,r,z):
    return Vector((cos(a)*r,sin(a)*r,z))
for z,r,h,m in [(0,2.37,.19,slate),(.19,2.25,.32,sand),(.51,2.41,.12,gold),(4.55,2.28,.3,sand),(4.85,2.45,.16,gold),(5.01,2.7,.15,slate)]:
    ring(z,r,h,m)
for i in range(8):
    a=i*pi/4
    p=tip(a,2,0)
    rod(p+Vector((0,0,.6)),p+Vector((0,0,4.57)),.207,sand)
    for z in [.65,1,3.08,3.33,4.27]:
        rod(p+Vector((0,0,z)),p+Vector((0,0,z+.13)),.295,gold if z==3.08 else sand)
    q=tip(a+pi/4,2,0)
    for j in range(12):
        def pt(t):return p.lerp(q,t)+Vector((0,0,3.23+1.18*sin(pi*t)**.67))
        rod(pt(j/12),pt((j+1)/12),.124,sand)
    for r1,r2,z1,z2 in [(2.7,1.55,5.15,6.3),(1.55,.67,6.3,9.9),(.67,.09,9.9,12.6)]:
        rod(tip(a,r1,z1),tip(a,r2,z2),.043,gold)
    rod(tip(a,2.48,5.12),tip(a,2.48,6.37),.061,gold)
    rod(tip(a,2.38,.92),tip(a,2.38,1.42),.055,oak)
ring(5.15,2.7,1.15,slate,1.55)
ring(6.3,1.55,3.6,slate,.67)
ring(9.9,.67,2.7,slate,.09)
for z,r in [(6.22,1.72),(7.32,1.38),(9.86,.79),(12.5,.21)]:ring(z,r,.12,gold)
ring(1.52,1.05,.18,gold,n=32)
ring(1.7,1.05,.49,gold,.74,32)
ring(2.19,.74,1.25,gold,.55,32)
ring(3.44,.55,.35,gold,.14,32)
ring(3.79,.12,.8,oak)
ring(1.13,.16,.42,oak)
bpy.ops.mesh.primitive_torus_add(major_radius=.46,minor_radius=.058,location=(0,0,13.14),rotation=(pi/2,0,0))
finish(gold)
ring(12.5,.055,1.48,gold)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.convert(target='MESH')
bpy.ops.object.join()
bpy.ops.export_scene.gltf(filepath=os.path.join(os.path.dirname(__file__),'crown.glb'),export_format='GLB',export_animations=False)
