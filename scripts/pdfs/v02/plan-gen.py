from pathlib import Path
import re
s=Path("scripts/pdfs/v02/generate.py").read_text(encoding="utf8")
s=s.replace("PRD-v0.2","Tahapan-v0.2").replace("Dokumen kebutuhan produk","Tahapan produksi").replace("docs/PRD.md","docs/TAHAPAN.md").replace('if index in [1,3,8]:','if index in [3]:').replace('{1:[7,8],3:[4,5],8:[0,15]}','{3:[7,13]}').replace('KEBUTUHAN PRODUK','TAHAPAN PRODUKSI').replace('==11','==4').replace("parts=md.split", "md=re.sub(r'([A-F0-9]{32})([A-F0-9]{32})',r'\\1 \\2',md).replace(chr(96),'').replace('[ ] ','')\nparts=md.split").replace(" t(L,859,'ZAFU GAMES     /     GAME JAM     /     19 DES 2026'"," t(L,859,'ZAFU GAMES     /     19 DES 2026 – 4 JAN 2027     /     WIB'")
s=re.sub('cols=\\[\\[.*','cols=[[.18,.42,.40],[.25,.30,.45],[.23,.39,.38],[.21,.41,.38]]',s)
exec(s)
