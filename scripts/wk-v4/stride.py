def stride(i,t):
 # Phase 0 is initial contact, phase .5 is opposite contact.
 fast=i==2
 cycle=(16 if fast else 20)/30
 stride=(5.25 if fast else 3.2)*cycle/(scale*K)
 u=t*pi*2;shift=sin(u+.12)
 tw=-(6 if fast else 4)*cos(u+.45)
 bank=1.35*sin(u-.35)
 x=6*shift
 z=(487 if fast else 490)-(24 if fast else 20)*cos(2*u-1.53)
 legs=[]
 for s,f in sides:
  q=(t+(s<0)*.5)%1
  # The foot rolls about the ball as the heel releases.
  plant=.236 if fast else .305
  start=-130 if fast else -116
  if q<plant:
   ang=curve(q,[(0,5 if fast else -4),(.068,0),(.12,2),(plant,46 if fast else 42)])[0]
   lift=0
   pivot=(-99 if ang>0 else 26)*(cos(d(ang))-1)+62*sin(d(ang))
   fy=start+stride*q-pivot/scale
  else:
   toe=46 if fast else 42
   yoff=start+stride*plant-(99*(1-cos(d(toe)))+62*sin(d(toe)))/scale
   fy,lift,ang=curve(q,[(plant-.035,yoff-28,0,toe-11),(plant,yoff,0,toe),
    (.365,289 if fast else 230,69 if fast else 25,68 if fast else 60),
    (.485,277 if fast else 231,138 if fast else 97,83),
    (.603,177 if fast else 137,153 if fast else 122,78),
    (.735,12,98 if fast else 77,52),
    (.85,-140 if fast else -114,70 if fast else 44,20),
    (.932,-193 if fast else -165,31 if fast else 17,4 if fast else -3),
    (1,start,0,5 if fast else -4),(1.07,start+stride*.07,0,0)])
  fx=s*(30+1.6*sin(pi*q)**2)
  fz=sole(f,ang)+lift
  hip=Z(tw)@Y(bank)@V((s*54,0,-2))
  z=min(z,fz-hip.z+math.sqrt(450**2-((fx-x-hip.x)/scale)**2-(fy-hip.y)**2))
  legs.append((s,f,q,fx,fy,fz,ang))
 h=(x,0,z)
 lean=(23 if fast else 18)+1.2*sin(2*u-.8)
 body(h,0,tw,bank,lean,(9 if fast else 7)*cos(u+.48),0,(9 if fast else 6)+.9*sin(2*u-.66),-.85*shift)
 for s,f,q,fx,fy,fz,ang in legs:
  a=q*2*pi;w=cos(a+.47)
  dv=V((fx,fy,fz))-V(h)-Z(tw)@Y(bank)@V((s*54,0,-2))
  thigh=deg(atan2(-dv.y,-dv.z)+math.acos(sat((dv.length**2+232**2-221**2)/(2*dv.length*232))))
  hem=max(5,thigh*.98+6)+2*(1+sin(a))
  tail=(18 if fast else 13)+max(0,-thigh)*1.03+4*(1-sin(a+.7))
  leg(s,f,h,0,(fx,fy,fz),ang,0,curve(q,[(0,-102),(.165,-109 if fast else -119),(.28,-117),(.49,-108 if fast else -115),(.68,-132),(.79,-122),(.93,-72),(1,-102)],True)[0],hem,tail)
  sw=(10 if fast else 7)+(49 if fast else 66)*w
  bend=(78 if fast else 73)-12*cos(a+.1)
  arm(s,f,sw,bend,12.8+2*w,8*max(0,-w),29,-6-4*w,-2+1.8*w)
