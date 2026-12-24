"""Build private, offline voice auditions from the four local vendor ZIPs."""
import base64, json, re, subprocess, zipfile
from pathlib import Path
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

root=Path(__file__).resolve().parents[1]
work=root/'tmp/5d'
packs=[
 ['Nox Sound','https://nox-sound-design.itch.io/essentials-series-sfx-nox-sound','Voices Essentials · CC0'],
 ['N0sSyndrome','https://n0ssyndrome.itch.io/rpg-voice-pack','RPG Voice Pack · CC BY 4.0 · Preview transcodes'],
 ['John','https://johncarroll.itch.io/warrior-voice-pack','Warrior Voice Pack · Royalty-free game use'],
 ['Marti Topmade','https://topmademarti.itch.io/female-combat-voice-pack-free-version','Female Combat Voice Pack · Credit Marti Topmade · No standalone redistribution']
]
order=['Attack','Light attack','Heavy attack','Swing','Hit','Critical hit','Pain','Guard','Effort','Death','Jump','Landing','Breathing','Distress','Expression','Speech']
def classify(p,path):
    name=Path(path).stem.lower()
    if p==0:
        _,sex,version,_=name.split('_',3)
        roles=['Witch'] if sex=='female' else ['Zafu','Villager']
        voice=sex.title()+' '+version.upper()
    elif p==1:
        roles=['Zafu']
        voice='Legacy' if path.startswith('Old/') else 'Re-recorded'
    elif p==2:
        roles=['Red Knight','Elite Knight']
        voice='Warrior'
    else:
        roles=['Witch']
        voice='Combat'
    rules=[('heavyattack','Heavy attack'),('lightattack','Light attack'),('battle|attack','Attack'),
           ('swing','Swing'),('damage|hit','Hit'),('crit','Critical hit'),('pain|hurt','Pain'),
           ('defend','Guard'),('effort|grunt|hut|hup','Effort'),('death','Death'),('jump','Jump'),
           ('land','Landing'),('breath|tired','Breathing'),('cough|bleed|poison|onfire','Distress'),
           ('^no|^bye|^here|^hello|^welcome|^yes|^thankful|^mysteryline','Speech')]
    action=next((v for pattern,v in rules if re.search(pattern,name)),'Expression')
    return roles,voice,action

def convert(job):
    p,i,path,raw=job
    roles,voice,action=classify(p,path)
    # One transient process per take. Do not extract untrusted paths or alter masters.
    data=subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-vn','-map_metadata','-1','-ac','1','-ar','44100','-b:a','112k','-f','mp3','pipe:1'],input=raw,stdout=subprocess.PIPE,check=True).stdout
    assert len(data)>100
    return dict(id='NRWM'[p]+f'{i:03}',name=Path(path).stem,pack=p,voice=voice,action=action,
                roles=roles,duration=round(len(data)/14000,2),data=base64.b64encode(data).decode())

import sys
short='--cast' in sys.argv
roles=['Zafu','Red Knight','Elite Knight','Villager','Witch']
cast=json.loads(Path(__file__).with_name('village-voices.json').read_text('utf-8-sig'))
chosen={key:([role],{'attack':'Attack','hit':'Hit','heavy':'Heavy attack'}[action])
        for role,actor in zip(roles,['zafu','stalker','raider','villager','witch'])
        for action,keys in cast[actor].items() for key in keys}
clips=[]
with ThreadPoolExecutor(max_workers=4) as pool:
    for p in range(4):
        with zipfile.ZipFile(work/f'voice-{p+1}.zip') as z:
            names=[n for n in z.namelist() if n.lower().endswith(('.mp3','.wav')) and (p or '/Voices_Essentials_' in n)]
            names.sort(key=lambda n:re.sub(r'\d+',lambda m:m.group().zfill(4),n.lower()))
            assert names
            clips.extend(pool.map(convert,((p,i,n,z.read(n)) for i,n in enumerate(names,1) if not short or f"{'NRWM'[p]}{i:03}" in chosen)))
            print(p,len(names),flush=True)
if short:
    assert len(clips)==len(chosen)
    for c in clips:c['roles'],c['action']=chosen[c['id']]
clips.sort(key=lambda c:(order.index(c['action']),[1,2,3,0].index(c['pack']),c['id']))
print(Counter(c['action'] for c in clips))
html=Path(__file__).with_name('voice-room.html').read_text(encoding='utf-8-sig')
def embed(items):
    return json.dumps(items,separators=(',',':')).replace('<','\\u003c')
out=root/'output/previews/sound-room-v03.html'
if short:
    out=out.with_name('sound-room-v04.html')
    html=html.replace('ROOM　03','ROOM　04').replace('Sound Room V3','Sound Room V4').replace('zafu.voices.v3','zafu.voices.v4')
    html=html.replace('Knights share John’s takes. Zafu and Villager share male Nox takes.', 'V8 selection · Original takes before in-game pitch and level adjustments.')
    html=html.replace('sound-room-v02.html','sound-room-v03.html').replace('Sword effects ↗','All 849 takes ↗')
out.write_text(html.replace('/*CLIPS*/',embed(clips)).replace('/*PACKS*/',embed(packs)),encoding='utf8')
print(out,out.stat().st_size)
