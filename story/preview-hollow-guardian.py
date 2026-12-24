from pathlib import Path
from io import BytesIO
from PIL import Image
import base64,json
out=Path(__file__).resolve().parents[1]/'output'
work=out.parent/'tmp/5d'
def frame(name,label,index=3):
    path=work/f'guardian-{index}'/(name+('.jpg' if name.startswith('live-') else '.png'))
    with Image.open(path) as im:
        buf=BytesIO()
        im.convert('RGB').save(buf,'JPEG',quality=92)
    data=base64.b64encode(buf.getvalue()).decode()
    return f'<figure><img alt="{label}" width="1280" height="720" src="data:image/jpeg;base64,{data}"><figcaption>{label}</figcaption></figure>'
html="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>G06 · The Hollow Guardian</title>
<style>body{background:#120f18;color:#ffe6c1;margin:5vw;font:17px Georgia}small,a{font:600 13px system-ui;letter-spacing:.14em;color:#f3be72}h1{font-size:clamp(36px,7vw,94px);font-weight:400;margin:24px 0}h2{font-weight:400;font-size:29px;margin:52px 0 18px;border-top:1px solid #694734;padding-top:16px}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(460px,100%),1fr));gap:24px}figure{margin:0}img{width:100%;height:auto;display:block}figcaption{margin-top:9px;color:#e3c8ac}</style>
<small>ZAFU　 /　 WILD ODYSSEY　 /　 06</small><h1>The Hollow Guardian</h1>
<a href="../builds/hollow-guardian-v01.html">PLAY THE CHAPTER ↗</a>"""
for title,items in [
 ('01　 Awakening · in-engine',[('wrist','The tether on Lyra’s wrist'),('face','The guardian stirs')]),
 ('02　 Player camera · fixed combat states',[('primary','Sanctuary approach'),('stress','Reverse sweep from the flank'),('hammer','Watch the free fist'),('fracture','Dash across the fractures')]),
 ('03　 Continuous playthrough · scene only',[('live-hammer','Windup'),('live-reverse','Return stroke'),('live-hold','Release through both calls'),('live-leap','Vault'),('live-sever','Ring strike'),('live-land','Landing'),('live-breach','The span opens'),('live-clash','Counterattack')]),
 ('04　 Same camera · before and after',[('primary','First build',0),('primary','Final build'),('stress','First build',0),('stress','Final build')])]:
    html+='<h2>'+title+'</h2><section>'+''.join(frame(*item) for item in items)+'</section>'
(out/'previews/hollow-guardian-v01.html').write_text(html+'</html>',encoding='utf-8')
