"""Build the original Wildkeeper stereo sound bank with NumPy, SciPy and FFmpeg."""
from pathlib import Path
import subprocess, numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io.wavfile import write
root=Path(__file__).parent
out=root/'sounds';out.mkdir(exist_ok=True)
rate=48000
rng=np.random.default_rng(224)
def band(n,lo,hi):
 x=sosfilt(butter(3,[lo,hi],fs=rate,output='sos',btype='bandpass'),rng.standard_normal(n))
 return x/np.std(x)
def rise(x):return np.sin(np.clip(x,0,1)*np.pi/2)**2
class Voice:
 def __init__(self,length):
  self.buf=np.zeros((2,int(rate*length)))
  self.t=np.arange(self.buf.shape[1])/rate
 def add(self,x,pan=0):
  self.buf+=x*np.array([[np.sqrt(1-pan)],[np.sqrt(1+pan)]])
 def brush(self,at,span,amp,bands,pan=0):
  t=(self.t-at)/span
  for j,(lo,hi) in enumerate(bands):
   phase=j/max(len(bands)-1,1)
   shape=np.exp(-((t-.14-phase*.47)/.245)**2)*rise(t/.14)*rise((1-t)/.4)
   self.add(amp*band(len(t),lo,hi)*shape,pan*(phase*2-1))
 def body(self,at,hz,span,amp):
  t=np.maximum(0,self.t-at)
  x=2*np.pi*hz*(t+.049*(1-np.exp(-t/.024)))
  self.add(amp*(np.sin(x)+.35*np.sin(2.003*x))*rise(t/.009)*np.exp(-t/span))
 def chime(self,at,hz,vol,span,pan=0,attack=.007):
  t=np.maximum(0,self.t-at)
  for ratio,amp,decay in [(1,1,1),(2.009,.32,.62),(2.71,.14,.27),(4.08,.08,.18)]:
   phase=t*hz*ratio+.076*np.sin(2*np.pi*t*4.3)+.023*rise(t/.02)
   self.add(vol*amp*np.sin(np.pi*2*phase)*rise(t/attack)*np.exp(-t/(span*decay)),pan)
 def glints(self,at,length,vol,count,notes):
  for i in range(count):
   d=rng.random()
   self.chime(at+length*d,rng.choice(notes)*rng.uniform(.986,1.014),vol*(1-.69*d)*rng.uniform(.4,1),rng.uniform(.033,.13),rng.uniform(-.9,.9),.002)
 def save(self,name,peak,wet=.24):
  t=self.t
  # Short stereo reflections and a soft diffuse tail
  for k in [0,1]:
   imp=band(len(t),170,5100)*rise((t-.02)/.048)*np.exp(-t/.215)
   imp/=np.linalg.norm(imp)
   self.buf[k]+=wet*fftconvolve(self.buf[k],imp)[:len(t)]
  y=np.tanh(self.buf*1.75)*rise((t[-1]-t)/.097)*rise(t/.003)
  y*=peak/np.max(abs(y))
  subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-','-c:a','libopus','-b:a','104k',str(out/(name+'.ogg'))],input=y.T.astype('<f4').tobytes(),check=True)
  bank[name]=y
bank={}
for j,note in enumerate([493.88,587.33,739.99,987.77]):
 v=Voice(.94)
 v.brush(0,.31,.07,[(650,3700),(420,1400),(175,760),(88,325)],.44)
 v.body(.027,112-j*9,.068,.21)
 v.chime(.047,note,.111,.195,-.25)
 v.chime(.089,note*1.501,.044,.145,.35)
 v.glints(.058,.235,.056,10,[988,1175,1480,1976,2349])
 if j==3:v.brush(.02,.51,.066,[(1900,5400),(840,2800),(200,700)])
 v.save('bloom'+str(j+1),.53 if j==3 else .43)
v=Voice(1.45)
v.brush(0,1.38,.029,[(120,320),(210,600),(450,920),(730,2350),(1600,4200)],.55)
for i,f in enumerate([146.83,220,293.66,440,587.33,739.99]):
 v.chime(i*.115,f,.061,.59,(-1)**i*.38,.28)
v.glints(.31,.59,.039,19,[880,1175,1480,1760])
v.chime(.936,987.77,.095,.18,.12);v.chime(.96,1480,.045,.19,-.22)
v.save('gather',.32)
v=Voice(1.65)
v.body(.012,61,.169,.65);v.body(.014,117,.085,.28)
v.brush(0,.55,.132,[(450,5100),(650,1900),(170,760),(62,320)],.54)
v.brush(.02,.29,.14,[(510,1400),(300,760),(99,480)],-.25)
for i,f in enumerate([293.66,440,587.33,880]):v.chime(.02+i*.018,f,.097,.25,(-1)**i*.51)
v.glints(.07,.34,.09,23,[880,1175,1480,2349])
v.save('lance',.68,.35)
for broken in [False,True]:
 v=Voice(1.46 if broken else .55)
 v.brush(0,.22,.088,[(1150,6800),(570,1900),(350,900)],.36)
 v.body(.002,150,.041,.26)
 v.glints(.018,.088,.08,8,[1480,1760,2349,2960])
 if broken:
  for i,f in enumerate([587.33,739.99,987.77,1174.66]):v.chime(.017+i*.048,f,.117,.27,(-1)**i*.5)
  v.glints(.05,.41,.105,30,[1175,1480,1760,2349,2960])
  v.brush(.02,.39,.061,[(2600,7800),(1090,4200),(130,910)],.55)
 v.save('break' if broken else 'hit',.46 if broken else .19)
v=Voice(.67)
v.brush(0,.51,.098,[(630,2640),(130,730),(72,280)],.47)
v.body(.009,98,.056,.21)
v.save('roll',.24,.13)
demo=np.zeros((2,rate*7))
def put(key,time):
 s=int(rate*time);buf=bank[key];demo[:,s:s+buf.shape[1]]+=buf
for j,t in enumerate([.15,.517,.884,1.317]):
 put('bloom'+str(j+1),t);put('hit' if j<3 else 'break',t+.32)
put('gather',3.33);put('lance',4.42);put('break',4.71)
dest=root.parent/'output'/'wildkeeper-v4';dest.mkdir(exist_ok=True,parents=True)
write(dest/'sihir.wav',rate,(np.clip(demo.T*.76,-.97,.97)*32767).astype('<i2'))
from footsteps import build
build()
print('Rebuilt spell, roll and grass sounds')
