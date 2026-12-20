"""Build the offline Emerald Plains ambience from the CC0 excerpts in foley/."""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

root = Path(__file__).resolve().parent
rate = 48000
out = root / 'sounds'
out.mkdir(exist_ok=True)

def read(name, channels):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(root/'foley'/name),
        '-ar', str(rate), '-ac', str(channels), '-f', 'f32le', '-'])
    return np.frombuffer(raw, '<f4').reshape(-1, channels)

def band(x, low, high):
    return sosfilt(butter(2, (low,high), fs=rate, btype='bandpass', output='sos'), x, axis=0)

def save(name, x):
    channels = x.shape[1]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac',str(channels),
                    '-i','-','-c:a','libopus','-b:a','64k' if channels==2 else '42k',
                    str(out/(name+'.ogg'))],input=x.astype('<f4').tobytes(),check=True)

def loop(name, recording, start, seconds, low, high, db):
    x = band(read(recording,2), low, high)
    n = round(seconds*rate)
    overlap = 3*rate
    start = round(start*rate)
    x = x[start:start+n+overlap]
    # The end joins the start inside a three-second equal-power crossfade.
    angle = np.linspace(0, np.pi/2, overlap)[:,None]
    x[:overlap] = x[n:]*np.cos(angle)+x[:overlap]*np.sin(angle)
    x = x[:n]
    # Tame gusts slowly, without turning faint background hiss into a constant sound.
    window = rate//5
    rms = np.sqrt(np.mean(x.reshape(-1,window,2)**2,axis=(1,2)))
    pos = np.arange(n)/window-.5
    env = np.interp(pos, np.arange(len(rms)), rms, period=len(rms))
    x /= np.maximum(env, np.median(rms)*.85)[:,None]**.58
    save(name, x*10**(db/20)/np.sqrt(np.mean(x*x)))

loop('wind','teadrinker-403051.mp3',1,27.4,110,1580,-45)
loop('leaves','anya-523389.mp3',1,21.2,950,7100,-47)
bird = band(read('bansemer-180528.mp3',1),530,4900).ravel()
rng = np.random.default_rng(382)
# Diffuse the distant calls and soften the sharpest whistles.
t = np.arange(int(.46*rate))/rate
ir = rng.standard_normal(len(t))*np.exp(-t/.083)*np.minimum(t/.024,1)
ir /= np.linalg.norm(ir)
for index,(a,b) in enumerate([(1.03,3.27),(3.72,5.74),(5.78,7.54),
                               (11.81,13.8),(13.85,15.98),(16.3,17.8),(31.05,32.68)],1):
    x = bird[round(a*rate):round(b*rate)].copy()
    fade = np.sin(np.linspace(0,np.pi/2,round(.115*rate)))**2
    x[:len(fade)] *= fade
    x[-len(fade):] *= fade[::-1]
    y = fftconvolve(x,ir)*.27
    y[:len(x)] += x
    rms = np.sqrt(np.mean(y[:len(y)//4800*4800].reshape(-1,4800)**2,axis=1))
    save('bird'+str(index), (y*10**(-41/20)/max(rms))[:,None])

