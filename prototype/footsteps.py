"""Cut and mix the CC0 field recordings documented in foley/README.md."""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly
from scipy.io.wavfile import write

root = Path(__file__).resolve().parent
rate = 48000
sounds = root / 'sounds'
demo = root.parent / 'output/wildkeeper-v4/audio'
bank = {}

def read(name):
    raw = subprocess.check_output(['ffmpeg','-v','error','-i',str(root/'foley'/name),
                                   '-f','f32le','-ar',str(rate),'-ac','1','-'])
    return np.frombuffer(raw, dtype='<f4')

def filtered(x, lo, hi):
    return sosfilt(butter(2, (lo,hi), btype='bandpass', fs=rate, output='sos'), x)

def rise(x):
    return np.sin(np.clip(x,0,1)*np.pi/2)**2

def cut(x, start, length, speed):
    start = round(start*rate)
    y = resample_poly(x[start:start+round((length*speed+.02)*rate)],100,round(speed*100))
    return y[:round(length*rate)]

def level(x):
    # Match the loudest 30 ms of each take without flattening its transients.
    bins = x[:len(x)//480*480].reshape(-1,480)
    return x/np.sqrt(np.max(np.convolve(np.mean(bins**2,1), np.ones(3)/3, 'valid')))

def boot(i, length, speed, weight):
    start = [.107,.797,1.487,2.276,3.057,3.797][i%6]
    x = cut(boots, start, length, speed)
    t = np.arange(len(x))/rate
    x = level(filtered(x,68,2600))*weight + level(filtered(x,1050,6800))*.24
    return x * rise(t/.002) * rise((length-t)/.09)

def blades(i, length, speed, delay, attack):
    start = [.123,1.20,2.21,3.17,4.11,6.01,7.05,8.90,9.96,10.87,14.59,16.71,
             17.55,19.52,20.58,21.55,22.60,5.00][i%18]
    t = np.arange(round(length*rate))/rate
    x = cut(grass,start,length,speed)
    x = level(filtered(x,340,5900))
    return x * rise((t-delay)/attack) * rise((length-t)/(length*.78))

def save(name, x, loudness):
    y = np.tanh(level(x)*loudness)
    bank[name] = y
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','1',
                    '-i','-','-c:a','libopus','-b:a','86k',str(sounds/(name+'.ogg'))],
                   input=y.astype('<f4').tobytes(),check=True)

def build():
    global boots, grass
    boots = read('fission9-521587.mp3')
    grass = read('sardin-1253.mp3')
    cloth = read('nox-495390.mp3')
    sounds.mkdir(exist_ok=True)
    demo.mkdir(exist_ok=True,parents=True)
    for group,(name,length,speed,weight,loudness) in enumerate([
        ('walk',.365,.93,.75,.059),('run',.265,1.03,1,.086),('sprint',.216,1.10,1.16,.104)
    ]):
        for i in range(6):
            x = boot(i+group,length,speed,weight)
            x += .32*blades(i+group*6,length,speed,.004,.024)
            save(name+str(i+1), x, loudness)
    for i,suffix in enumerate(['','2','3']):
        # Toe press under load, then a faster brush as the foot pulls free.
        x = .51*boot(1+i,.47,1.09,.8)
        x += .29*blades(7+i,.47,1.36,0,.038)
        t = np.arange(len(x))/rate
        jacket = cut(cloth,[1.48,2.85,5.16][i],.47,.96)
        x += .68*level(filtered(jacket,128,4600))*rise(t/.078)*rise((.47-t)/.18)
        save('leap'+suffix,x,.071)
        # Stagger the feet by the two frames between contact and compression.
        y = boot(i+2,.43,.84,1.15)
        delay = round(rate*2/30)
        y[delay:] += .65*boot(i+4,.43,.9,1)[:-delay]
        y += .34*blades(2*i,.43,.92,.002,.02)
        y += .16*blades(15-i,.43,.84,.06,.04)
        folds = cut(cloth,[3.96,.066,6.28][i],.43,1.02)
        y += .22*level(filtered(folds,165,4100))*rise(t[:len(y)]/.09)*rise((.43-t[:len(y)])/.18)
        save('land'+suffix,y,.132)
    mix = np.zeros(rate*9)
    for group,(name,start,interval,count) in enumerate([
        ('walk',.12,.484,5),('run',2.54,.305,7),('sprint',4.68,.25,7),
        ('leap',6.43,0,1),('land',7.063,0,1),('run',7.43,.305,4)
    ]):
        for i in range(count):
            j = round((start+i*interval)*rate)
            a = bank[name+str(i%6+1) if name in ('walk','run','sprint') else name]
            mix[j:j+len(a)] += a*.76
    write(demo/'langkah-lompat.wav',rate,(np.clip(mix,-1,1)*32767).astype('<i2'))

if __name__ == '__main__':
    build()
