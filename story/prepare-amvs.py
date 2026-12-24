"""Prepare private AMVs review clips. Run from repo root with an MP4 path."""
import sys, json, subprocess, zipfile, io, csv
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

# Bounds in seconds. A plus marks audible layers from the stereo mix.
cuts = """0.11 1.12 Bright parry
1.16 1.78 Quick slash
2.52 3.26 Quick slash II
3.43 3.96 Short clash
3.97 4.41 +Steel impact
4.41 4.79 +Double contact
4.79 5.27 +Armor knock
5.27 5.72 +Low strike
5.72 6.17 +High strike
6.17 6.49 +First exchange
6.49 7.05 +Heavy exchange
7.06 7.29 +Boot scuff
7.29 7.87 +Rising parry
7.92 8.61 Ringing strike
8.61 9.68 +Rush and clash
9.68 10.56 +Counter slash
10.56 10.75 +Foot tap
10.75 11.32 +Heavy sweep
11.32 12.42 +Air rush
12.53 13.06 Clean clash
13.06 13.4 +Body impact
13.4 13.81 +Short swing
13.81 15.27 +Charged cut
15.93 18.79 +Crystal break
18.79 19.98 +Metal rattle
19.98 20.78 +Distant hit
20.78 21.71 Rolling blast
21.78 24.04 +Impact and grunt
24.04 24.8 +Loose fragments
24.8 25.65 +Blade scrape
25.68 27.59 +Resonant finisher
27.59 28.14 +Distant step
28.72 29.77 +Power sweep
29.77 30.28 +Rubble
30.28 30.94 +Stone hit
30.94 31.19 Step I
31.19 31.6 Step II
31.6 32.1 Step III
32.1 32.33 Step IV
32.33 34.02 Bass pulse
34.02 35.31 Energy charge
35.31 36.44 +Energy blast
36.44 37.19 +Debris impact
37.19 37.64 +Debris bounce
37.64 38.21 +Falling stones
38.35 41.09 Sustained energy
41.09 42.16 +Shock wave
42.26 43.95 +Finishing strike
44.12 44.86 Bright parry reprise
44.86 45.42 +Fast cut
45.42 46.22 +Deflection
46.22 46.92 +Return cut
46.92 47.35 +Wind up
47.35 48.41 +Heavy clash
48.41 49.25 +Low sweep
49.25 50.48 +Split impact
50.8 51.06 +Rapid hit I
51.06 51.48 +Rapid hit II
51.48 51.78 +Steel flurry I
51.78 52.28 +Steel flurry II
52.28 52.94 +Shield contact
52.94 53.55 +Quick counter
53.56 54.84 Final rush"""
rate=44100
out=Path('tmp/5d/amvs-review')
out.mkdir(parents=True,exist_ok=True)
src=subprocess.check_output(['ffmpeg','-v','error','-i',sys.argv[1],'-map','0:a:0','-ar',str(rate),'-ac','2','-f','f32le','-'])
x=np.frombuffer(src,'<f4').reshape(-1,2).astype(float)
# Remove subsonic rumble, then gently attenuate low-level spectral bins.
hp=signal.butter(2,32,fs=rate,btype='highpass',output='sos')
def clean(a):
    b=signal.sosfiltfilt(hp,a,axis=0)
    f,t,z=signal.stft(b.T,rate,nperseg=1024,noverlap=768)
    mag=np.sqrt(np.mean(abs(z)**2,axis=0))
    floor=np.minimum(np.percentile(mag,16,axis=1,keepdims=True),.00042)
    mask=np.maximum(.40,1-1.3*(floor/(mag+1e-9))**2)
    mask=signal.convolve2d(mask,np.ones((3,3))/9,mode='same',boundary='symm')
    return signal.istft(z*mask,rate,nperseg=1024,noverlap=768)[1].T[:len(a)]
# K-weighting at 44.1 kHz. Measure strongest 200 ms, including short transients.
k=[[1.53084123,-2.65097999,1.16907908,1,-1.66365511,.71259543],
   [1,-2,1,1,-1.98916967,.98919904]]
def level(a):
    e=np.sum(signal.sosfilt(k,a,axis=0)**2,axis=1)
    cs=np.r_[0,np.cumsum(e)]
    n=min(len(e),8820)
    return 10*np.log10(max(1e-12,np.max(cs[n:]-cs[:-n])/n))-.691
def wav(a):
    stream=io.BytesIO()
    wavfile.write(stream,rate,np.rint(np.clip(a,-1,1)*32767).astype('<i2'))
    return stream.getvalue()
rows=[]
dest=Path('output/packages/amvs-sfx-v01.zip')
dest.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED) as pack:
    for i,line in enumerate(cuts.splitlines(),1):
        start,end,title=line.split(' ',2)
        raw=x[round(float(start)*rate):round(float(end)*rate)]
        assert abs(len(raw)/rate-(float(end)-float(start)))<.001
        y=clean(raw)
        y[:88]*=np.linspace(0,1,88)[:,None]
        n=min(1588,len(y)//12)
        y[-n:]*=np.linspace(1,0,n)[:,None]
        peak=np.max(abs(signal.resample_poly(y,4,1,axis=0)))
        gain=min(-19-level(y),-2-20*np.log10(peak))
        y*=10**(gain/20)
        name=f'{i:02}-'+title.strip('+').lower().replace(' ','-')+'.wav'
        data=wav(y)
        pack.writestr(name,data)
        (out/name).write_bytes(data)
        (out/('raw-'+name)).write_bytes(wav(raw))
        rows.append(dict(file=name,title=title.strip('+'),layered=title.startswith('+'),
                         start=start,end=end,gain=round(gain,1),level=round(level(y),1)))
    table=io.StringIO()
    w=csv.DictWriter(table,fieldnames=rows[0])
    w.writeheader();w.writerows(rows)
    pack.writestr('clips.csv',table.getvalue())
(out/'index.json').write_text(json.dumps(rows))
print(len(rows),'clips',np.percentile([r['level'] for r in rows],[0,50,100]),'dB',dest.stat().st_size)
