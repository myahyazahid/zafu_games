exec((Path(__file__).resolve().parent/'leap.py').read_text(encoding='utf-8-sig'))
def roll(k):
 if k==0 or k==24:stand(0);return
 r,z,hy,lean,look,sw,bend,wide,fold=curve(k,[
 (0,0,506.2,1,5.7,1,6,17,16.5,0),
 (2,8,411,25,24,4,-27,23,17,.12),
 (4,27,344,0,37,24,-58,28,16,.37),
 (6,65,297,0,48,62,-96,35,20,.65),
 (8,99,230,0,67,100,-99,58,27,.9),
 (10,132,200,0,72,111,-75,74,32,1),
 (12,179,198,0,76,112,-41,96,39,1),
 (14,238,211,0,74,105,-20,80,37,1),
 (16,298,235,0,63,84,-34,53,38,.99),
 (18,338,291,27,39,42,-51,45,31,.79),
 (20,355,341,55,33,17,-37,32,17,.44),
 (22,360,445,24,15,4,-9,24,13,.15),
 (24,360,506.2,1,5.7,1,6,17,16.5,0)])
 h=(0,hy,z)
 body(h,r,-3+fold*3,0,lean-3*fold,4+fold*7,fold*5,look-11*fold)
 for s,f in sides:
  # ankle in coordinates relative to the rotating pelvis
  y,zf,ang=curve(k,[(0,-31*s-1,sole(f,0)-506.2,0),
   (2,24-31*s,-338,12),(4,90-48*s,-280,35),(6,51-46*s,-246,49),
   (8,-71-42*s,-197,39),(11,-102-26*s,-186,30),(15,-99-22*s,-197,18),
   (17,-146-35*s,-217,18),(18,-153-34*s,-237,20),(20,-108-31*s,-291,5),
   (22,-24-31*s,-379,0),(24,-31*s-1,sole(f,0)-506.2,0)])
  leg(s,f,h,r,(s*(88+fold*21),hy+y,z+zf),ang,9,99+fold*78,14+5*s+fold*(64+5*s),6-2*s+fold*16)
  arm(s,f,sw+s*(4-10*fold),bend+s*4,wide+fold*10,-25*fold,9+2*s+8*fold,-3-17*fold,-1)
 # ground the supporting point of the rolling surface
 pts=coords()
 dz=-float(pts[:,2].min())
 dy=-float((pts[:,1].max()+pts[:,1].min())*.5)*smooth((k-1)/6)*smooth((23-k)/6)
 for n in ['Hips','FootIK.L','FootIK.R','KneePole.L','KneePole.R']:
  pb[n].location+=basis[n].inverted()@V((0,dy*K,dz*K))
clips={'Idle':108,'Walk':32,'Run':20,'Sprint':16,'JumpLand':28,'DodgeRoll':24,'SpiritBloom':60,'SolarLance':60}
exec((Path(__file__).resolve().parent/'attacks.py').read_text(encoding='utf-8-sig'))
def start(n):
 a=bpy.data.actions.new(n);a.use_fake_user=True
 R.animation_data.action=a
 return a
def pose(n,k):
 for b in pb:b.matrix_basis=Matrix.Identity(4)
 t=k/clips[n]
 if n=='Idle':stand(t)
 elif n=='JumpLand':leap(k)
 elif n=='DodgeRoll':roll(k)
 elif n in ('SpiritBloom','SolarLance'):attack(n,k)
 elif n=='Walk':gait(0,t)
 else:stride(1 if n=='Run' else 2,t)
 correct(n,k)
def test():
 for n,L in clips.items():
  if 'quick' in sys.argv and n=='Idle':continue
  a=[];stats=[];mats=[]
  for k in range(L+1):
   pose(n,k);ar=coords();a.append(ar)
   mats.append([np.array(pb[nn].matrix@pb[nn].bone.matrix_local.inverted())[:3] for nn in names])
   if 'quick' in sys.argv:analyze(n,k,ar)
   stats.append([k,*(round(v,1) for v in [ar[:,2].min(),ar[:,2].max(),pb['Hips'].head.z/K,*[(pb['Shin'+f].tail-pb['FootIK'+f].head).length/K for s,f in sides]])])
  np.save(tmp/n,np.array(a));np.save(tmp/('mats-'+n),np.array(mats))
  print(n,'height / max IK err',max(st[-1] for st in stats),max(st[-2] for st in stats),flush=True)
  (tmp/(n+'.txt')).write_text('\n'.join(str(st) for st in stats))
if 'make' not in sys.argv:test()
else:exec((Path(__file__).resolve().parent/'export.py').read_text(encoding='utf-8-sig'))
