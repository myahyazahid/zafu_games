from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as m
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor as C
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from pathlib import Path
from pypdf import PdfReader
import re,html,os
for k,name in [('s','segoeui'),('b','segoeuib'),('g','georgia'),('i','georgiai')]:
 m.registerFont(TTFont(k,'C:/Windows/Fonts/'+name+'.ttf'))
m.registerFontFamily('s',normal='s',bold='b',italic='s',boldItalic='b')
W,H=640,880
L=38
B=W-2*L
dest='output/pdf/Zafu-Wild-Odyssey-PRD-v0.2.pdf'
c=canvas.Canvas(dest,pagesize=(W,H),pageCompression=1)
c.setTitle('Zafu: Wild Odyssey | Dokumen kebutuhan produk v0.2')
c.setAuthor('Zafu Games')
ink='#152F2D'; pine='#185E54'; rust='#A34525'; muted='#47615C'; paper='#FCFAF5'
def t(x,y,z,f,size,col=ink,right=False):
 c.setFillColor(C(col));c.setFont(f,size)
 (c.drawRightString if right else c.drawString)(x,H-y,z)
def box(x,y,w,h,col):
 c.setFillColor(C(col));c.rect(x,H-y-h,w,h,stroke=0,fill=1)
def art(i,x,y,w,h):
 idx=[0,1,2,16,4,17,5,18,19,20,21,11,22,23,14,15][i]
 if idx>=16:pic='output/imagegen/Shape-Up-%s.png'%((idx-16)//4+1)
 else:pic='output/imagegen/Zafu-%s.png'%(idx//4+1)
 i=idx
 c.saveState();path=c.beginPath();path.rect(x,H-y-h,w,h);c.clipPath(path,stroke=0)
 c.drawImage(pic,x-3-(i%2)*(w+6),H-y-h-3-(1-i//2%2)*(h+6),2*(w+6),2*(h+6))
 c.restoreState()
md=Path('docs/PRD.md').read_text(encoding='utf-8')
parts=md.split('\n## ')[1:]
cols=[[.235,.765],[.205,.43,.365],[.16,.39,.45],[.205,.425,.37],[.21,.39,.40],[.22,.255,.525],[.18,.36,.46],[.21,.43,.36],[.21,.36,.43],[.27,.365,.365],[.12,.35,.53]]
def conv(txt):
 txt=html.escape(txt)
 def sub(z):
  v,href=z.groups()
  if href.startswith('https'):return f'<a color="{pine}" href="{href}"><u>{v}</u></a>'
  assert (Path('docs')/href).is_file(),href
  return f'<b>{v}</b>'
 return re.sub(r'\*\*(.*?)\*\*',r'<b>\1</b>',re.sub(r'\[([^]]+)\]\(([^)]+)\)',sub,txt))
def par(s,size,f='s',col=ink):
 return Paragraph(conv(s),ParagraphStyle('p',fontName=f,fontSize=size,leading=size*1.35,textColor=C(col),splitLongWords=False))
def drawpart(index,blocks,sc,draw):
 y=113
 if index in [1,3,8]:
  if draw:
   for j,z in enumerate({1:[7,8],3:[4,5],8:[0,15]}[index]):art(z,L+(B/2+3)*j,y,B/2-3,(B/2-3)*.56)
  y+=176
 for block in blocks:
  if block.startswith('- '):
   for li in block.splitlines():
    a=par(li[2:],11.5*sc)
    h=a.wrap(B-16,1000)[1]
    if draw:
     t(L+1,y+12,'•','b',12,rust)
     a.drawOn(c,L+16,H-y-h)
    y+=h+6*sc
  elif block.startswith('### '):
   y+=4*sc
   if draw:t(L,y+13*sc,block[4:],'b',13*sc,pine)
   y+=23*sc
  elif block.startswith('|'):
   widths=[B*j for j in ([.12,.37,.51] if index==10 and 'ID |' in block else cols[index-1])]
   for n,line in enumerate(block.splitlines()):
    if n==1:continue
    cells=[z.strip() for z in line.strip('|').split('|')]
    assert len(cells)==len(widths)
    paras=[par(z,(10.6 if n else 10.15)*sc,'b' if not n or not j else 's',('#FFFFFF' if n==0 else ink)) for j,z in enumerate(cells)]
    hh=[z.wrap(w-16*sc,1000)[1] for w,z in zip(widths,paras)]
    h=max(hh)+13*sc
    if draw:
     box(L,y,B,h,pine if not n else ('#E8F0EA' if n%2==0 else '#F3F3EB'))
     x=L
     for j,(a,w) in enumerate(zip(paras,widths)):
      a.drawOn(c,x+8*sc,H-y-hh[j]-6*sc)
      x+=w
    y+=h
   y+=15*sc
  else:
   a=par(block,11.8*sc)
   h=a.wrap(B,1500)[1]
   if draw:a.drawOn(c,L,H-y-h)
   y+=h+11*sc
 return y
for i,part in enumerate(parts,1):
 section,*blocks=part.strip().split('\n\n')
 title=section[4:]
 box(0,0,W,H,paper)
 c.bookmarkPage('p'+str(i));c.addOutlineEntry(section,'p'+str(i))
 t(L,33,'ZAFU    /    WILD ODYSSEY','b',10,pine)
 t(W-L,33,'KEBUTUHAN PRODUK     /     SHAPE UP  0.2','b',9,muted,True)
 box(L,46,B,.7,'#B2C7BC')
 t(L,89,'%02d'%i,'g',24,rust);t(L+48,89,title,'g',min(26,510*26/m.stringWidth(title,'g',26)),ink)
 sc=1.08
 while drawpart(i,blocks,sc,False)>831 and sc>.78:sc-=.01
 y=drawpart(i,blocks,sc,True)
 print(i,round(sc,2),round(y))
 assert y<832,(i,y)
 box(L,838,B,.7,'#B2C7BC')
 t(L,859,'ZAFU GAMES     /     GAME JAM     /     19 DES 2026','b',8.5,muted)
 t(W-L,859,'%02d    /    %02d'%(i,len(parts)),'b',9,pine,True)
 c.showPage()
c.save()
r=PdfReader(dest)
assert len(r.pages)==len(parts)==11
for n,p in enumerate(r.pages):
 assert parts[n].split('\n')[0][4:] in p.extract_text()
print('bytes',os.stat(dest).st_size)
