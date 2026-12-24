from pathlib import Path
from io import BytesIO
from PIL import Image
import base64
out=Path(__file__).resolve().parents[1]/'output'
work=out.parent/'tmp/5d'
def frame(name,label,index=4):
    path=work/f'escape-{index}'/(name+('.jpg' if name.startswith('live-') else '.png'))
    with Image.open(path) as im:
        buf=BytesIO()
        im.convert('RGB').save(buf,'JPEG',quality=92)
    data=base64.b64encode(buf.getvalue()).decode()
    return f'<figure><img alt="{label}" width="1280" height="720" src="data:image/jpeg;base64,{data}"><figcaption>{label}</figcaption></figure>'
html="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>G07 · The Final Escape</title>
<style>body{background:#120f18;color:#ffe6c1;margin:5vw;font:17px Georgia}small,a{font:600 13px system-ui;letter-spacing:.14em;color:#f3be72}h1{font-size:clamp(36px,7vw,94px);font-weight:400;margin:24px 0}h2{font-weight:400;font-size:29px;margin:52px 0 18px;border-top:1px solid #694734;padding-top:16px}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(460px,100%),1fr));gap:24px}figure{margin:0}img{width:100%;height:auto;display:block}figcaption{margin-top:9px;color:#e3c8ac}</style>
<small>ZAFU　 /　 WILD ODYSSEY　 /　 07</small><h1>The Final Escape</h1>
<a href="../builds/the-escape-v01.html">PLAY THE CHAPTER ↗</a>"""
for title,items in [
 ('01　 The span · player camera',[('primary','The broken altar'),('stress','Pounce at the first jump'),('span','Storm Arch'),('fork','The safe half')]),
 ('02　 In motion · renderer only',[('live-entry','A shadow drops from the arch'),('live-cut','Spirit Blade'),('live-jump','Cross the broken lip'),('live-grip','Hold on')]),
 ('03　 One rescue',[('slip','The last arch'),('contact','Contact'),('lift','The pull'),('dawn','The way home')]),
 ('04　 Ending · spoilers',[('road','Back on the ridge'),('seat','Two short whistles'),('bell','The broken bell'),('answer','Together'),('blink','A violet eclipse'),('title','Fade to title')]),
 ('05　 Same camera · before and after',[('primary','First build',0),('primary','Final build'),('stress','First build',0),('stress','Final build')])]:
    html+='<h2>'+title+'</h2><section>'+''.join(frame(*item) for item in items)+'</section>'
(out/'previews/the-escape-v01.html').write_text(html+'</html>',encoding='utf-8')
