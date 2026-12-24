import numpy as np,soundfile as sf,subprocess,glob,io
from scipy.signal import lfilter
from scipy.fft import dct
SR=16000
def lad(f,a=None,b=None):
    r=subprocess.run(['ffmpeg','-v','error','-i',f]+(['-ss',str(a),'-to',str(b)] if b else [])+['-ac','1','-ar',str(SR),'-f','wav','-'],capture_output=True).stdout
    return sf.read(io.BytesIO(r))[0]
def f0(x):
    o=[]
    for i in range(0,len(x)-800,160):
        w=x[i:i+800]
        if np.sqrt((w**2).mean())<.02: continue
        w=w-w.mean();a=np.correlate(w,w,'full')[799:];a/=a[0]+1e-9;lo,hi=SR//260,SR//60;k=lo+a[lo:hi].argmax()
        if a[k]>.55:o.append(SR/k)
    return np.array(o)
mel=lambda f:2595*np.log10(1+f/700)
def bank(n=30,N=1024):
    m=np.linspace(mel(80),mel(7500),n+2);h=700*(10**(m/2595)-1);b=np.floor((N+1)*h/SR).astype(int);B=np.zeros((n,N//2+1))
    for i in range(n):
        B[i,b[i]:b[i+1]]=np.linspace(0,1,max(1,b[i+1]-b[i]),False);B[i,b[i+1]:b[i+2]]=np.linspace(1,0,max(1,b[i+2]-b[i+1]),False)
    return B
B=bank()
def klang(x):
    x=x/np.sqrt((x**2).mean());F=[]
    for i in range(0,len(x)-1024,256):
        w=x[i:i+1024]
        if (w**2).mean()<.15: continue
        F.append(np.log(B@(abs(np.fft.rfft(w*np.hanning(1024)))**2)+1e-3))
    F=np.array(F);C=dct(F,norm='ortho')[:,1:14];return C.mean(0),C.std(0)
O=lad('o44.wav',0,10.1);fo=f0(O);m,s=klang(O);print('ORIGINAL F0',np.median(fo).round(),'Spanne',np.percentile(fo,[10,90]).round())
R=[]
for f in sorted(glob.glob('tts/*.mp3')+glob.glob('tts/k_*.wav')):
    x=lad(f);g=f0(x);a,b=klang(x);R.append((np.sqrt((((a-m)/s)**2).mean()).round(2),f[4:-4],np.median(g).round(),np.percentile(g,[10,90]).round(),round(len(x)/SR,2)))
for r in sorted(R,key=lambda r:r[0]+abs(np.log2(r[2]/np.median(fo)))): print(*r)
