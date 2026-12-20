from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as m
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor as C
from reportlab.lib.utils import ImageReader
from pathlib import Path
from pypdf import PdfReader
for k,name in [('s','segoeui'),('b','segoeuib'),('g','georgia'),('i','georgiai')]:
 m.registerFont(TTFont(k,'C:/Windows/Fonts/'+name+'.ttf'))
W,H=1080,780
dest='output/pdf/Zafu-Wild-Odyssey-Storyboard-v0.2.pdf'
c=canvas.Canvas(dest,pagesize=(W,H))
c.setTitle('Zafu: Wild Odyssey | Storyboard v0.2 - SHAPE UP')
c.setAuthor('Zafu Games')
ink='#152F2D'; pine='#165E52'; rust='#9F401F'; muted='#3A5754'; paper='#FAF8F0'
def t(x,y,z,f,size,col=ink,right=False):
 c.setFillColor(C(col));c.setFont(f,size)
 (c.drawRightString if right else c.drawString)(x,H-y,z)
def line(x,y,w,color='#BACAC0'):
 c.setStrokeColor(C(color));c.setLineWidth(.85);c.line(x,H-y,x+w,H-y)
def wrap(x,y,z,f,sz,ld,color,w):
 lines=['']
 for a in z.split():
  test=(lines[-1]+' '+a).strip()
  if m.stringWidth(test,f,sz)>w:lines.append(a)
  else:lines[-1]=test
 for j,l in enumerate(lines): t(x,y+j*ld,l,f,sz,color)
 return len(lines)
def art(i,x,y,w,h):
 idx=[0,1,2,16,4,17,5,18,19,20,21,11,22,23,14,15][i]
 if idx>=16:pic='output/imagegen/Shape-Up-%s.png'%((idx-16)//4+1)
 else:pic='output/imagegen/Zafu-%s.png'%(idx//4+1)
 i=idx
 c.saveState();path=c.beginPath();path.rect(x,H-y-h,w,h);c.clipPath(path,stroke=0)
 c.drawImage(pic,x-3-(i%2)*(w+6),H-y-h-3-(1-i//2%2)*(h+6),2*(w+6),2*(h+6))
 c.restoreState()
rows=[r.split('|') for r in Path('scripts/pdfs/v02/text.txt').read_text(encoding='utf-8-sig').strip().splitlines()]
assert len(rows)==24
for p in range(8):
 title,place,note=rows[p*3]
 c.setFillColor(C(paper));c.rect(0,0,W,H,stroke=0,fill=1)
 c.bookmarkPage('p'+str(p));c.addOutlineEntry(title,'p'+str(p))
 t(34,31,'ZAFU    /    WILD ODYSSEY      •      STORYBOARD     v0.2','b',12,pine)
 t(1046,31,'SHAPE UP     /     07 MENIT                                      %02d   /   08'%(p+1),'b',12,muted,True)
 line(34,45,1012)
 t(34,89,title,'g',min(35,700*35/m.stringWidth(title,'g',35)));t(1046,87,place,'b',14,rust,True)
 for j in range(2):
  i=2*p+j;x=34+j*518;w=494
  a,b,mode,sub,desc,sound=rows[3*p+j+1]
  art(i,x,109,w,277)
  t(x,412,'PANEL  %02d     /     '%(i+1)+mode.upper(),'b',13,rust)
  t(x+w,412,a+'  -  '+b,'b',13,pine,True)
  t(x,447,sub,'g',25)
  n=wrap(x,476,desc,'s',16,21,ink,w)
  if n>5:print('body',i,n)
  line(x,578,w)
  t(x,600,'SUARA','b',11,pine)
  n=wrap(x+57,600,sound,'i',14,18,muted,w-57)
  if n>3:print('sound',i,n)
 c.setFillColor(C('#E6EDE4'));c.rect(34,H-693,1012,43,stroke=0,fill=1)
 t(47,677,'ALUR','b',12,pine); assert m.stringWidth(note,'s',15)<930, note
 t(102,677,note,'s',15)
 t(34,725,'CATATAN','b',11,muted);t(34,744,'REVIEW','b',11,muted)
 c.acroForm.textfield(name='catatan_%02d'%(p+1),tooltip='Catatan panel %02d dan %02d'%(p*2+1,p*2+2),x=126,y=21,width=920,height=51,borderWidth=0,fillColor=C('#F0EFE7'),textColor=C(ink),fontName='Helvetica',fontSize=14,fieldFlags='multiline',maxlen=230)
 c.showPage()
c.save()
r=PdfReader(dest);assert len(r.pages)==8 and len(r.get_fields())==8
for i,page in enumerate(r.pages):
 txt=page.extract_text()
 assert all(('PANEL  %02d'%n) in txt for n in (i*2+1,i*2+2))
print(Path(dest).stat().st_size)
