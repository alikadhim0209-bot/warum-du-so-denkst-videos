# python3 kurz_ton.py <short>: Stimme veredeln, Musik weicht der Stimme, Geraeusche auf die Schnitte -> kurz/<short>/ton.wav
import sys,json,subprocess,wave,os,numpy as np
from kurz_spec import S as SP
K=sys.argv[1];D='kurz/'+K;P=json.load(open(D+'/plan.json'));SR=48000;OHNE=len(sys.argv)>2 and sys.argv[2]=='ohne';N=int((P['ende']+.35 if OHNE else P['total'])*SR);rng=np.random.default_rng(5)
def ld(f,af='anull'):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-af',af,'-ar',str(SR),'-ac','2','-f','f32le','-']),np.float32).reshape(-1,2).copy()
rms=lambda x:np.sqrt((x**2).mean())+1e-9;pk=lambda x,p=1:x*(p/(np.abs(x).max()+1e-9))
def fade(x,a,b):
    x=x.copy();a=min(len(x)//2,int(a*SR));b=min(len(x)//2,int(b*SR))
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
def put(O,x,t,v):
    i=max(0,int(t*SR));x=x[:max(0,N-i)];O[i:i+len(x)]+=x*v
# Stimme: Rumpeln weg, Brust und Praesenz, Fluestern hoerbar machen, Emotion behalten
v=ld(D+'/stimme.wav','highpass=f=75,equalizer=f=160:t=q:w=1:g=1.5,equalizer=f=320:t=q:w=1.2:g=-1.5,equalizer=f=3600:t=q:w=1:g=2.5,deesser=i=0.25,acompressor=threshold=-24dB:ratio=1.8:attack=10:release=160:makeup=3dB,alimiter=limit=0.9');v=v/rms(v[np.abs(v).max(1)>.02])*.17
V=np.zeros((N,2),np.float32);put(V,v,.12,1)
if OHNE:  # Werbesatz weg
    e=int(P['ende']*SR);V[e:]=0;V[e-960:e]*=np.linspace(1,0,960)[:,None]
A='/home/user/newnan-doku/app/audio/';G='/home/user/geraeusche/'
FX={k:pk(ld(A+k+'.wav')) for k in 'boom boomtail riser tick whoosh thud swipe type heart'.split()}
for k in 'schritte_schnee schritte_holz schritte_kies tuer_knarrt papier'.split():FX[k]=pk(ld(G+k+'.mp3'))
MU={'a':'/home/user/rebecca/musik/krimi_v3.wav','b':'/home/user/lars/musik/m1.wav','c':'/home/user/lars/musik/m2.wav','d':'/home/user/lars/musik/m3.wav'}
m=ld(MU[SP[K]['mus']]);h=SR//2;e=np.array([rms(m[i:i+h]) for i in range(0,len(m)-h,h)]);st=int(np.argmax(e>np.median(e)*.8))*h  # Musik setzt sofort hoerbar ein
m=m[st:];m=np.tile(m,(N//len(m)+1,1))[:N];M=fade(m/rms(m)*.05,.05,.5)
X=np.zeros((N,2),np.float32)
def noise(d,lo,hi):
    n=int(d*SR);F=np.fft.rfft(rng.standard_normal((n,2)),axis=0);q=np.fft.rfftfreq(n,1/SR);F*=(((q>lo)&(q<hi))/np.maximum(q,lo)**.5)[:,None];return np.fft.irfft(F,n,axis=0)
for i,s in enumerate(P['shots']):
    d=s['b']-s['a'];a=s.get('amb')
    if a:
        x=noise(d,40,420) if a=='jet' else ld(G+a+'.mp3');x=np.tile(x,(int(d*SR)//len(x)+1,1))[:int(d*SR)];put(X,fade(x/rms(x)*{'jet':.03,'sturm':.035,'see':.03}.get(a,.024),.08,.12),s['a'],1)
    if i and s['a']<P['ende']-.2:put(X,FX['whoosh' if s.get('foto') else 'swipe'],s['a']-.08,.07)
    if s.get('foto') and i and not(OHNE and s['a']>P['ende']-.2):put(X,FX['thud'][:SR//2],s['a']+.02,.14)
    for q in s['snd']:
        x=FX[q[0]];x=fade(x[:int(q[3]*SR)],.01,.15) if len(q)>3 else x;put(X,x,s['a']+q[1],q[2]*.42)
put(X,FX['boom'],0,.34);r=FX['riser'];r=r[:int(2.6*SR)];put(X,fade(r,.3,.05),P['ende']-len(r)/SR,.13);OHNE or put(X,FX['boomtail'],P['ende'],.3)
# Musik und Atmosphaere machen der Stimme Platz
b=SR//50;L=np.sqrt(np.array([(V[i:i+b]**2).mean() for i in range(0,N,b)]));k=(L>.02).astype(float);k=np.convolve(k,np.ones(9)/9,'same');g=np.interp(np.arange(N),np.arange(len(k))*b,1-.48*np.clip(k*1.4,0,1))[:,None]
O=V+(M+X*.0)*g+X*(.55+.45*g)
if OHNE:O=fade(O,0,.32)
o=D+('/ton_ohne.wav' if OHNE else '/ton.wav');raw=(np.clip(O,-1.5,1.5)).astype('<f4').tobytes()
IN=['-f','f32le','-ar',str(SR),'-ac','2','-i','-']
import re
laut=lambda af:float(re.search(r'I:\s+(\S+)',subprocess.run(['ffmpeg','-hide_banner',*IN,'-af',af+'ebur128','-f','null','-'],input=raw,capture_output=True).stderr.decode().split('Summary:')[1])[1])
g=-14-laut('')  # feste Verstaerkung statt Dauer-Angleichung, damit leise Stellen leise bleiben
for _ in range(3):
    af=f'volume={g}dB,aresample=192000,alimiter=limit=0.84:attack=2:release=60:level=0,aresample=48000,';g+=-14-laut(af)
subprocess.run(['ffmpeg','-v','error','-y',*IN,'-af',af[:-1],'-c:a','pcm_s16le',o],input=raw,check=True)
q=subprocess.run(['ffmpeg','-hide_banner','-i',o,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary:')[1];import re
print(K,'LRA',re.search(r'LRA:\s+(\S+)',q)[1],'I',re.search(r'I:\s+(\S+)',q)[1],'LUFS, Peak',re.search(r'Peak:\s+(\S+)',q)[1],'| Stimme ueber Rest',round(20*np.log10(rms(V[np.abs(V).max(1)>.02])/rms((O-V))),1),'dB')
