"""Prepare only selected Sound Room V3 takes from local original archives."""
from pathlib import Path
import base64,json,re,subprocess,zipfile
import numpy as np

work=Path(__file__).resolve().parents[1]/'tmp/5d'
cast=json.loads(Path(__file__).with_name('village-voices.json').read_text('utf-8-sig'))
selected={key for role in cast.values() for ids in role.values() for key in ids}
audio={}
for p,prefix in enumerate('NRWM'):
    with zipfile.ZipFile(work/f'voice-{p+1}.zip') as z:
        names=[n for n in z.namelist() if n.lower().endswith(('.mp3','.wav')) and (p or '/Voices_Essentials_' in n)]
        names.sort(key=lambda n:re.sub(r'\d+',lambda m:m.group().zfill(4),n.lower()))
        for i,n in enumerate(names,1):
            key=f'{prefix}{i:03}'
            if key not in selected:continue
            raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i','pipe:0','-af','highpass=f=80','-ar','24000','-ac','1','-f','f32le','pipe:1'],input=z.read(n))
            x=np.frombuffer(raw,'<f4').astype(float)
            peak=np.max(abs(x))
            idx=np.flatnonzero(abs(x)>peak*.015)
            x=x[max(0,idx[0]-480):idx[-1]+1440]
            x[:120]*=np.linspace(0,1,120)
            x[-600:]*=np.linspace(1,0,600)
            rms=np.sqrt(np.convolve(x*x,np.ones(1440)/1440,'valid').max())
            x*=min(.84/peak,.21/rms)
            audio[key]=base64.b64encode(np.rint(x*32767).astype('<i2').tobytes()).decode()
            print(key,n.split('/')[-1],round(len(x)/24000,2))
assert set(audio)==selected
(work/'village-voices.json').write_text(json.dumps(audio))
