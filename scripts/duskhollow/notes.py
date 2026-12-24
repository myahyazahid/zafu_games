from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
import numpy as np,math,random,sys
# Draws Lyra's two notes. python3 notes.py <LaBelleAurore.ttf (Kimberly Geswein, OFL)>, run in an empty folder.
random.seed(4);np.random.seed(4)
S=2;W,H=512*S,704*S
def parchment():
    a=np.zeros((H,W),np.float32)
    for k,s in [(6,1),(18,.6),(60,.35),(240,.16)]:
        n=Image.fromarray((np.random.rand(int(k*1.4)+1,k)*255).astype('uint8')).resize((W,H),3)
        a+=np.asarray(n,np.float32)/255*s
    a=(a-a.mean())/a.std()
    y,x=np.mgrid[0:H,0:W];e=np.minimum(np.minimum(x,W-x)/W,np.minimum(y,H-y)/H)
    edge=np.clip(1-e/.09,0,1)**2
    v=1+.045*a-.32*edge
    rgb=np.stack([226*v,203*v,160*v-12*edge],2).clip(0,255).astype('uint8')
    im=Image.fromarray(rgb);d=ImageDraw.Draw(im,'RGBA')
    for t in (.34,.67):
        yy=int(H*t);d.line([(0,yy),(W,yy+6)],fill=(90,60,30,46),width=5);d.line([(0,yy+7),(W,yy+12)],fill=(255,240,210,60),width=4)
    # torn edge mask
    m=Image.new('L',(W,H),0);pts=[]
    def j(b):return b+random.uniform(0,9*S)
    for i in range(40):pts.append((W*i/40,j(0)))
    for i in range(56):pts.append((W-j(0),H*i/56))
    for i in range(40):pts.append((W-W*i/40,H-j(0)))
    for i in range(56):pts.append((j(0),H-H*i/56))
    ImageDraw.Draw(m).polygon(pts,fill=255);im.putalpha(m);return im
def inked(im,layer,color=(48,30,20)):
    # ink soaks unevenly
    n=np.asarray(Image.fromarray((np.random.rand(90,64)*255).astype('uint8')).resize((W,H),3),np.float32)/255
    a=np.asarray(layer.filter(ImageFilter.GaussianBlur(.9)),np.float32)*(.62+.38*n)
    im.paste(Image.new('RGB',(W,H),color),(0,0),Image.fromarray(a.clip(0,255).astype('uint8')))
def wob(p,q,n=14,a=3):
    out=[];dx,dy=q[0]-p[0],q[1]-p[1];l=math.hypot(dx,dy) or 1;ph=random.random()*6
    for i in range(n+1):
        u=i/n;o=a*math.sin(ph+u*5)+random.uniform(-.7,.7);out.append((p[0]+dx*u-dy/l*o,p[1]+dy*u+dx/l*o))
    return out
font=lambda s:ImageFont.truetype(sys.argv[1],s)
def text(d,x,y,t,s,rot=0):d.text((x,y),t,font=font(s),fill=235)
# ---- the hand
im=parchment();L=Image.new('L',(W,H),0);d=ImageDraw.Draw(L)
m=Image.new('L',(W,H),0);md=ImageDraw.Draw(m)
def cap(p,q,r0,r1):
    for i in range(40):
        u=i/39;r=r0+(r1-r0)*u;x=p[0]+(q[0]-p[0])*u;y=p[1]+(q[1]-p[1])*u;md.ellipse([x-r,y-r,x+r,y+r],fill=255)
cx,cy=500,860
fingers=[((-118,-90),(-176,-330),37,25),((-45,-120),(-66,-420),39,26),((32,-118),(42,-410),38,25),((104,-84),(148,-318),33,22)]
for a,b,r,q in fingers:cap((cx+a[0],cy+a[1]),(cx+b[0],cy+b[1]),r,q)
cap((cx+60,cy+110),(cx+232,cy-30),62,30);cap((cx+232,cy-30),(cx+268,cy-120),32,23)
md.polygon([(cx-158,cy-90),(cx+138,cy-90),(cx+128,cy+60),(cx+92,cy+190),(cx-92,cy+190),(cx-148,cy+60)],fill=255);cap((cx,cy+190),(cx-4,cy+262),92,86)
m=m.filter(ImageFilter.GaussianBlur(9)).point(lambda v:255 if v>127 else 0)
a=np.asarray(m.filter(ImageFilter.GaussianBlur(2)),np.float32);gy,gx=np.gradient(a);e=np.clip(np.hypot(gx,gy)*3.4,0,255)
nz=np.asarray(Image.fromarray((np.random.rand(60,44)*255).astype('uint8')).resize((W,H),3),np.float32)/255
L=Image.fromarray((e*(.55+.6*nz)).clip(0,235).astype('uint8'));L=ImageChops.lighter(L,ImageChops.offset(L,3,4).point(lambda v:v//3));d=ImageDraw.Draw(L)
# hatching along the shaded side
H1=Image.new('L',(W,H),0);h=ImageDraw.Draw(H1)
for i in range(-900,1500,13):h.line(wob((i,300),(i+520,1300),20,2),fill=90,width=2)
sh=ImageChops.subtract(m,ImageChops.offset(m,-26,-10)).filter(ImageFilter.GaussianBlur(5));L=ImageChops.lighter(L,ImageChops.multiply(H1,sh));d=ImageDraw.Draw(L)
for p,q in [((-120,-20),(60,-70)),((-130,40),(110,10)),((80,-40),(20,170))]:d.line(wob((cx+p[0],cy+p[1]),(cx+q[0],cy+q[1]),20,9),fill=130,width=3)
for a,b,r,q in fingers:
    for u in (.36,.66):
        x=cx+a[0]+(b[0]-a[0])*u;y=cy+a[1]+(b[1]-a[1])*u;d.line(wob((x-r*.6,y),(x+r*.6,y+3),6,2),fill=150,width=3)
inked(im,L)
s=Image.open(sys.path[0]+'/../../assets/films/scar-v01.webp').convert('RGBA').resize((330,330));al=s.split()[3].point(lambda v:min(255,int(v*1.5)))
K=Image.new('L',(W,H),0);K.paste(al,(cx-172,cy-130));inked(im,K,(86,16,12))
L=Image.new('L',(W,H),0);d=ImageDraw.Draw(L)
text(d,90,70,'Zafu, left palm.',84);text(d,92,172,'three cuts, never healed',58)
text(d,80,1210,'the same black veins as the fever',56);text(d,80,1280,'in Duskhollow. why him?',56)
d.line(wob((760,1080),(620,930),14,6),fill=210,width=4);d.line([(620,930),(650,940)],fill=210,width=4);d.line([(620,930),(634,962)],fill=210,width=4)
inked(im,L);im.resize((384,528),1).save('note-hand-v01.webp',quality=82)
# ---- the map
im=parchment();L=Image.new('L',(W,H),0);d=ImageDraw.Draw(L)
def path(P,w=5,dash=False,f=225):
    pts=[]
    for i in range(len(P)-1):
        p0=P[max(0,i-1)];p1=P[i];p2=P[i+1];p3=P[min(len(P)-1,i+2)]
        for k in range(24):
            t=k/24;pts.append(tuple(.5*((2*p1[c])+(-p0[c]+p2[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t*t+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*t**3) for c in (0,1)))
    pts.append(P[-1])
    if dash:
        for i in range(0,len(pts)-3,6):d.line(pts[i:i+4],fill=f,width=w)
    else:d.line(pts,fill=f,width=w,joint='curve')
    return pts
road=path([(210,1240),(330,1120),(300,960),(480,850),(560,700),(500,560),(620,430),(640,300)],8,True)
for o in (-16,16):path([(40,720+o),(260,760+o),(420,790+o),(600,770+o),(800,820+o),(990,790+o)],4)
for i in range(16):
    x=70+i*58
    if 440<x<620:continue
    y=742+28*math.sin(i*.9);d.arc([x-14,y,x+14,y+14],200,340,fill=120,width=2)
def house(x,y,s=1):
    d.rectangle([x-22*s,y-18*s,x+22*s,y+14*s],outline=225,width=4);d.line([(x-28*s,y-18*s),(x,y-46*s),(x+28*s,y-18*s)],fill=225,width=4)
for x,y in [(130,1240),(190,1300),(262,1290),(120,1320)]:house(x,y,1.1)
for x,y in [(560,268),(704,262),(748,310),(575,335)]:house(x,y)
d.rectangle([632,170,668,280],outline=230,width=4);d.polygon([(622,170),(650,110),(678,170)],outline=230)
for k in range(5):d.line([(636,185+k*18),(664,185+k*18)],fill=120,width=2)
# bridge
d.arc([462,730,542,830],180,360,fill=235,width=6);d.arc([540,722,620,822],180,360,fill=235,width=6);d.line([(446,728),(636,716)],fill=235,width=6)
for x,y in [(800,560),(860,610),(900,530),(760,640),(150,480),(210,540),(120,570),(270,470),(190,410),(840,960),(900,1010),(780,1030)]:
    d.line([(x,y+34),(x,y+12)],fill=200,width=4)
    for k in range(3):d.line([(x-22+k*5,y+14-k*17),(x,y-8-k*17),(x+22-k*5,y+14-k*17)],fill=200,width=3)
for i,(x,y,s) in enumerate([(300,180,1.3),(420,130,1.6),(860,190,1.4),(180,240,1)]):
    d.line(wob((x-60*s,y+50*s),(x,y-40*s),10,4),fill=215,width=4);d.line(wob((x,y-40*s),(x+66*s,y+50*s),10,4),fill=215,width=4)
    for k in range(6):d.line([(x+6*k*s,y-34*s+k*13*s),(x+(14+6*k)*s,y-8*s+k*13*s)],fill=110,width=2)
text(d,300,1235,'Eldermere',72);text(d,660,690,'old bridge',64);text(d,650,424,'Duskhollow',84);text(d,110,60,'mountain pass',46)
d.ellipse([530,70,800,420],outline=0)
inked(im,L);R=Image.new('L',(W,H),0);r=ImageDraw.Draw(R)
for k in (0,1):r.line([(655+165*math.cos(a*.105+k*.06)+random.uniform(-2,2),235+(190+k*9)*math.sin(a*.105)) for a in range(62)],fill=215,width=6)
inked(im,R,(120,20,16));im.resize((384,528),1).save('note-map-v01.webp',quality=82)
