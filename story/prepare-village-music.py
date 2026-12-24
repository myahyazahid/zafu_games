"""Prepare small G01 loops. Use the original Nox archive and licensed MP3."""
from pathlib import Path
import subprocess,zipfile,numpy as np,base64,json
root=Path(__file__).resolve().parents[1]/'tmp/5d'
folder=root/'music'
files={}
def bake(key,raw,start,seconds,cross,target,stereo=False):
    rate=24000
    channels=2 if stereo else 1
    def ff(cmd,data):
        return subprocess.check_output(['ffmpeg','-v','error']+cmd,input=data)
    pcm=ff(['-i','pipe:0','-ss',str(start),'-t',str(seconds),'-af','highpass=f=42','-ar',str(rate),'-ac',str(channels),'-f','f32le','pipe:1'],raw)
    x=np.frombuffer(pcm,'<f4').reshape(-1,channels).copy()
    n=int(cross*rate)
    assert len(x)>(seconds-.2)*rate
    a=np.linspace(0,np.pi/2,n)[:,None]
    x[-n:]=x[-n:]*np.cos(a)+x[:n]*np.sin(a)
    x=x[n:]
    x*=min(.88/np.abs(x).max(),10**(target/20)/np.sqrt(np.mean(x*x)))
    mp3=ff(['-f','f32le','-ar',str(rate),'-ac',str(channels),'-i','pipe:0','-b:a','80k' if stereo else '48k','-f','mp3','pipe:1'],x.astype('<f4').tobytes())
    files[key]=base64.b64encode(mp3).decode()
    print(key,round(len(x)/rate,2),len(mp3))
with zipfile.ZipFile(root/'voice-1.zip') as z:
    def nox(name):
        return z.read(next(n for n in z.namelist() if Path(n).name.startswith('Ambiance_'+name+'_Loop')))
    bake('wind',nox('Wind_Calm'),0,21,.65,-21,True)
    bake('fire',nox('Fire_Big'),0,9,.45,-21)
    bake('wood',nox('Wind_Forest'),1,14,.7,-22,True)
    bake('depth',nox('Cave_Dark'),0,17,.8,-22)
bake('score',(folder/'Ominous.mp3').read_bytes(),0,33.9,1.9,-20,True)
(root/'village-beds.json').write_text(json.dumps(files))
