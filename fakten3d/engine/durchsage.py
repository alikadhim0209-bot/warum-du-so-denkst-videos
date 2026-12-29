# baut aus einer vorhandenen ElevenLabs-Stimme eine verzerrte Durchsage (Vocoder). durchsage.py <quelle> <ab> <sek> <aus.mp3> <baender> <rueckwaerts 0|1> [tempo/hoehe]
import sys,subprocess,numpy as np
from scipy.signal import butter,sosfiltfilt
from scipy.io import wavfile
q,ab,sek,aus,nb,rw=sys.argv[1:7];h=float(sys.argv[7]) if len(sys.argv)>7 else 1;SR=48000;ab,sek,nb=float(ab),float(sek),int(nb)
r=subprocess.run(['ffmpeg','-v','error','-i',q,'-f','f32le','-ac','1','-ar',str(int(SR/h)),'-'],capture_output=True,check=True).stdout
x=np.frombuffer(r,'<f4').astype(float);x=x[int(ab*SR/h):int(ab*SR/h)+int(sek*SR)]
if rw=='1':x=x[::-1].copy()
rng=np.random.default_rng(7);k=np.geomspace(250,4200,nb+1);y=np.zeros(len(x));no=rng.standard_normal(len(x))
bp=lambda s,a,b:sosfiltfilt(butter(3,[a,b],'band',fs=SR,output='sos'),s)
lp=lambda s,f:sosfiltfilt(butter(2,f,fs=SR,output='sos'),s)
for a,b in zip(k,k[1:]):
    e=np.clip(lp(np.abs(bp(x,a,b)),28),0,None);t=bp(no,a,b);y+=e*t/(np.sqrt(np.mean(t*t))+1e-9)
y=y/np.abs(y).max();y=np.tanh(3*y);y=bp(y,350,3400);kn=np.zeros(len(y));
for z in rng.integers(0,len(y),14):kn[z:z+90]+=rng.standard_normal(len(kn[z:z+90]))
y=y/np.abs(y).max()+.10*bp(no,900,3000)+.25*kn;f=int(.02*SR);y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f);y=.7*y/np.abs(y).max()
wavfile.write('/tmp/d.wav',SR,(y*32767).astype(np.int16));subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/d.wav','-b:a','192k',aus],check=True)
