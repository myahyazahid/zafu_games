import bpy,sys,os,math,json,struct
from mathutils import Vector,Matrix,Quaternion
from math import sin,cos,radians as d,pi,atan2,degrees as deg
from pathlib import Path
import numpy as np
base=Path('assets/characters/wildkeeper').resolve();tmp=Path('tmp/wk-v4').resolve();dst=base/'animations'
tmp.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(base/'rig/wildkeeper-rig-v1.blend'),load_ui=False)
S=bpy.context.scene;R=S.objects['Wildkeeper Rig'];M=S.objects['Wildkeeper'];pb=R.pose.bones
if bpy.context.mode=='POSE':bpy.ops.object.mode_set(mode='OBJECT')
S.render.fps=30;S.render.fps_base=1;S.timeline_markers.clear();S.frame_set(1)
R.animation_data_clear()
for a in list(bpy.data.actions):bpy.data.actions.remove(a)
R.animation_data_create()
K=.00172
V=Vector
v0=np.array([v.co[:] for v in M.data.vertices])/K
tri=np.array([p.vertices[:] for p in M.data.polygons])
np.save(tmp/'tri',tri);np.save(tmp/'v0',v0)
exec((Path(__file__).resolve().parent/'proportions.py').read_text(encoding='utf-8-sig'))
basis={b.name:b.bone.matrix_local.to_quaternion() for b in pb}
rest={b.name:b.bone.head_local/K for b in pb}
def X(a):return Quaternion((1,0,0),d(a))
def Y(a):return Quaternion((0,1,0),d(a))
def Z(a):return Quaternion((0,0,1),d(a))
def rot(n,r):pb[n].rotation_quaternion=basis[n].inverted()@r@basis[n]
def pos(n,p):pb[n].location=basis[n].inverted()@((V(p)-rest[n])*K)
def coords():
 bpy.context.view_layer.update()
 e=M.evaluated_get(bpy.context.evaluated_depsgraph_get())
 ar=np.empty(len(v0)*3,np.float32);e.data.vertices.foreach_get('co',ar)
 return ar.reshape(-1,3)/K
def sat(t):return min(1,max(0,t))
def smooth(t):t=sat(t);return t*t*(3-2*t)
def mix(a,b,t):return a+(b-a)*t
def curve(t,keys,cyc=False):
 if cyc:keys=[(keys[-2][0]-1,*keys[-2][1:])]+keys+[(keys[1][0]+1,*keys[1][1:])]
 i=min(len(keys)-2,max(0,sum(k[0]<=t for k in keys)-1))
 a,b=keys[i:i+2];p=keys[max(0,i-1)];q=keys[min(len(keys)-1,i+2)]
 u=sat((t-a[0])/(b[0]-a[0]))
 def slope(l,r,x,y):
  l/=x;r/=y
  return 2*l*r/(l+r) if l*r>0 else 0
 def c(j):
  L=b[0]-a[0]
  m=slope(a[j]-p[j],b[j]-a[j],max(1e-6,a[0]-p[0]),L)
  n=slope(b[j]-a[j],q[j]-b[j],L,max(1e-6,q[0]-b[0]))
  return mix(a[j],b[j],smooth(u))+L*u*(1-u)*((1-u)*m-u*n)
 return [c(j) for j in range(1,len(a))]
sides=[(1,'.L'),(-1,'.R')]
feet={f:v0[(v0[:,2]<100)&(v0[:,0]*s>0)]-np.array(rest['FootIK'+f]) for s,f in sides}
def sole(f,angle):return -min(feet[f][:,1]*sin(d(angle))+feet[f][:,2]*cos(d(angle)))
def arm(s,f,sw,bend,wide,cross,curl,wrist=0,clav=0):
 # swings, elbow flexion and lateral clearance in ribcage space
 rot('Clavicle'+f,Z(s*clav))
 rot('UpperArm'+f,Z(-s*cross)@X(sw)@Y(s*(31-wide)))
 rot('Forearm'+f,Y(-s*6)@X(-bend))
 rot('Hand'+f,X(wrist)@Y(-s*6))
 for i,di in enumerate(['Index','Middle','Ring','Little']):
  for j in (1,2,3):rot(di+str(j)+f,Y(s*curl*(.79+i*.06)*(1 if j!=3 else .72)))
 rot('Thumb1'+f,X(-curl*.25))
def body(hip,roll,twist,bank,lean,chest,look,lookX,sway=0):
 pos('Hips',(hip[0],hip[1],newheight(hip[2])))
 rot('Hips',X(roll)@Z(twist)@Y(bank))
 rot('Spine',Y(-bank*.7)@Z(-twist*.7)@X(lean*.42))
 rot('Spine.001',X(lean*.33)@Z((chest-twist*.3)*.4))
 rot('Chest',X(lean*.25)@Z((chest-twist*.3)*.6)@Y(sway))
 rot('Neck',Z((look-chest)*.4)@X((lookX-lean)*.38))
 rot('Head',Z((look-chest)*.6)@X((lookX-lean)*.62)@Y(-sway*.8))
def leg(s,f,hip,r,ank,angle,out,pole,hem,tail):
 dh=V((hip[0],hip[1],newheight(hip[2])))
 rel=V(ank)-V(hip)
 rel.y*=scale
 rel.z=rel.z*scale if r else (ank[2]-66)*scale+66-dh.z+(1-scale)*(sole(f,angle)-66)
 pos('FootIK'+f,dh+X(r)@rel)
 pos('KneePole'+f,dh+X(r)@V((s*pole,-515*scale,-186*scale)))
 rot('FootIK'+f,X(r)@Z(out*s)@X(angle))
 rot('FrontHem'+f,X(-hem))
 rot('Tunic'+f,X(tail))
def stand(t):
 a=2*pi*t;breath=-cos(a);w=sin(a)
 h=(4*w,1,508+1.8*breath)
 body(h,0,-3,1.2*w,4-1.7*breath,4+w,3*w,1.5+1.8*sin(a-.35),-.9*w)
 for s,f in sides:
  leg(s,f,h,0,(s*88,-31*s,sole(f,0)),0,9,99,15+5*s+breath,6-2*s+1.3*w)
  arm(s,f,6+4*s+1.3*w,17+s*4+1.7*breath,17.6+1.1*breath,0,10+2*s+w,-3,-1)
walk=[(0,-168,0,-13),(.09,-104,0,0),(.33,66,0,0),(.43,137,0,6),(.5,186,0,24),(.60,248,1,55),(.69,185,30,53),(.79,37,41,30),(.90,-135,33,-1),(.96,-177,14,-13),(1,-168,0,-13)]
run=[(0,-141,0,-5),(.09,-32,0,0),(.18,77,0,5),(.28,198,0,33),(.36,273,22,57),(.44,297,78,75),(.55,232,161,81),(.65,111,145,66),(.78,-66,95,35),(.91,-193,39,2),(.96,-183,15,-6),(1,-141,0,-5)]
sprint=[(0,-151,0,4),(.08,-17,0,4),(.16,117,0,18),(.23,223,3,44),(.29,298,42,63),(.38,331,112,82),(.5,277,158,89),(.61,146,134,77),(.74,-39,107,49),(.86,-198,81,16),(.925,-226,52,3),(1,-151,0,4)]
def gait(i,t):
 a=t*2*pi;w=cos(a+.48);u=sin(a+.19)
 tw=-[4.5,8,10][i]*w
 bank=[1.85,4,4][i]*sin(a-.44)
 x=[13,13,9][i]*u
 z=[488-8*cos(2*a-1.35),482-32*cos(2*a-1.6),479-40*cos(2*a-1.4)][i]
 data=[]
 for s,f in sides:
  phase=(t+(0 if s==1 else .5))%1
  y,lift,ang=curve(phase,[walk,run,sprint][i],True)
  fx=s*34
  # Roll around the sole through stance. Ease the heel up into the swing.
  ang=curve(phase,[(0,-10),(.10,0),(.36,0),(.455,9),(.55,35),(.635,51),(.70,43),(.81,17),(.935,-8),(.98,-11),(1,-10)],True)[0]
  def plant_y(q,rot):
   pivot=(-99 if rot>0 else 26)*(cos(d(rot))-1)+62*sin(d(rot))
   return -164+(1.07*32/30*q/K-pivot)/scale
  if phase<=.55:
   y=plant_y(phase,ang);lift=0
  else:
   y,lift=curve(phase,[(.50,plant_y(.50,20),0),(.55,plant_y(.55,35),0),(.596,173,6),(.69,140,25),(.8,21,38),(.918,-153,22),(.965,-173,8),(1,plant_y(1e-8,-10),0),(1.07,plant_y(.07,-1),0)])
  fz=sole(f,ang)+lift
  v=Z(tw)@Y(bank)@V((s*54,0,-2))
  z=min(z,fz-v.z+math.sqrt(451**2-(fx-x-v.x)**2-(y-v.y)**2))
  data.append((s,f,phase,(fx,y,fz),ang))
 h=(x,0,z)
 lean=[10,13,23][i]+[.8,2.1,3][i]*sin(2*a-.9)
 body(h,0,tw,bank,lean,[7,10,12][i]*w,0,[3,4,8][i]+.65*sin(2*a),-.85*u)
 for s,f,phase,ank,ang in data:
  q=phase*2*pi;w2=cos(q+[.22,.64,.85][i])
  # predict thigh angle from the IK triangle
  hh=V(h)+Z(tw)@Y(bank)@V((s*54,0,-2))
  dv=V(ank)-hh
  aa=deg(math.atan2(-dv.y,-dv.z)+math.acos(sat((dv.length**2+232**2-221**2)/(2*dv.length*232))))
  hem=max(5,aa*.96+6)+[1,2,3][i]*(1+sin(q))
  tail=[6,13,20][i]+max(0,-aa)*1.1+5*(1-sin(q+.7))
  leg(s,f,h,0,ank,ang,0,curve(phase,[(0,-106),(.20,-145),(.40,-132),(.59,-106),(.746,-116),(.89,-74),(1,-106)],True)[0],hem,tail)
  sw=[1,8,5][i]+[19,44,54][i]*w2
  bend=[23,74,82][i]-[9,9,11][i]*cos(q+.33)
  arm(s,f,sw,bend,[18.2,16,17][i],max(0,-w2)*[0,9,13][i],[12,39,40][i],-5+[3,-4,-5][i]*w2,-3+2*w2)

exec((Path(__file__).resolve().parent/"stride.py").read_text(encoding="utf-8-sig"))
exec((Path(__file__).resolve().parent/"fix.py").read_text(encoding="utf-8-sig"))
exec((Path(__file__).resolve().parent/"special.py").read_text(encoding="utf-8-sig"))
