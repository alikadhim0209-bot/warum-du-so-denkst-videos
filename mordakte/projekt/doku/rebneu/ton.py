# python3 rebneu/ton.py : Ton nur aus ElevenLabs (Stimme, Musik, Geraeusche aus Alis Sammlungen)
import json,subprocess,wave,numpy as np
D='rebneu';SR=48000;TL=json.load(open(D+'/plan.json'));T=TL['T'];N=int(TL['total']*SR)+SR
ld=lambda f:np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ar',str(SR),'-ac','2','-f','f32le','-']),np.float32).reshape(-1,2).copy()
laut=lambda x,r:x*(r/(np.sqrt((x[np.abs(x).max(1)>.003]**2).mean())+1e-9))
def fade(x,a,b):
    x=x.copy();a=min(len(x)//2,int(a*SR));b=min(len(x)//2,int(b*SR))
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
def loop(x,n,u=1.5):  # weicher Uebergang an der Schleife
    u=int(u*SR);y=x.copy();k=len(y)-u;o=np.zeros((n+len(y),2),np.float32);i=0
    while i<n:
        z=fade(y,1.5 if i else .01,1.5);o[i:i+len(z)]+=z;i+=k
    return o[:n]
M=np.zeros((N,2),np.float32);X=np.zeros((N,2),np.float32)
def put(O,x,t,v=1):
    i=int(t*SR)
    if 0<=i<N:x=x[:N-i];O[i:i+len(x)]+=(x*v).astype(np.float32)
E=D+'/ger/';A='/home/user/geraeusche/'
MU={k:laut(ld(E+f),.075) for k,f in dict(a='musik-spannung_1.mp3',b='musik-warm_1.mp3',c='musik-spannung_2.mp3',d='musik-traurig_1.mp3').items()}
seg=[]
for b in T:
    if seg and seg[-1][0]==b['m'] and seg[-1][3]==b['k']:seg[-1][2]=b['t']+b['d']
    else:seg.append([b['m'],b['t'],b['t']+b['d'],b['k']])
for k,a,e,_ in seg:put(M,fade(loop(MU[k],int((e-a-.2)*SR)),1.2,1.4),a+.25)
F=dict(auto=(E+'alltag-auto_faehrt.mp3',.09),papier=(A+'papier.mp3',.08),tanke=(E+'alltag-auto_vorbei.mp3',.06),grollen=(E+'effekt-dunkles_grollen.mp3',.08),buero=(E+'alltag-amb_buero.mp3',.05),klasse=(E+'mensch-klasse_murmelt.mp3',.05),wohnung=(E+'alltag-amb_wohnung.mp3',.05),
 schritte=(E+'alltag-schritte_stein.mp3',.09),vibra=(E+'alltag-handy_vibriert.mp3',.08),herz=(E+'mensch-herzschlag_laut.mp3',.12),uhr=(E+'alltag-uhr_tickt.mp3',.08),voegel=(E+'raum-voegel_garten.mp3',.04),klick=(E+'alltag-kamera_klick.mp3',.12),maus=(E+'alltag-taste_klick.mp3',.08),
 tippen=(E+'alltag-tippen_tastatur.mp3',.08),whoosh=(E+'effekt-whoosh_sanft.mp3',.08),heli=(E+'effekt-hubschrauber.mp3',.07),motor=(E+'effekt-engine.mp3',.07),treffer=(E+'alltag-treffer_tief.mp3',.16))
S={k:laut(ld(f),v) for k,(f,v) in F.items()};S={k:v*min(1,.9/np.abs(v).max()) for k,v in S.items()}
for b in T:
    p,t,d=b['p'],b['t'],b['d'];z=p.get('z') or []
    for q in p.get('snd',[]):
        x=S[q[0]];n=int((q[3] if len(q)>3 else min(len(x)/SR,d-q[1]+.4))*SR);put(X,fade(x[:n],.03 if len(x)<2*SR else .25,.05 if len(x)<SR else .5),t+q[1],q[2])
    if b['s'] in('punkt','gegen','words','uhr','pc','frage'):
        for q in z:put(X,S['maus'],t+max(0,q-.1),.45)
    if b['s'] in('foto','karte'):put(X,S['whoosh'],t,.35)
for o in TL['over']:
    if o['typ'] in('gross','titel'):put(X,S['treffer'],o['a'],.55)
    elif o['typ']=='zeit':put(X,S['maus'],o['a'],.5)
VO=np.load(D+'/stimme/vo.npz');Y=np.zeros(N,np.float32);G=np.zeros(N//480+1)
for i,b in enumerate(T):
    y=VO[str(i)];q=b['lead'];a=int((b['t']+q)*SR);assert len(y)/SR+q<=b['d']+.03,i;Y[a:a+len(y)]+=y;G[max(0,int((b['t']+q-.1)*100)):int((b['t']+q+len(y)/SR+.2)*100)]=1
k=np.hanning(61);G=np.convolve(np.pad(G,30,mode='edge'),k/k.sum(),'valid')[:len(G)];g=np.interp(np.arange(N)/480,np.arange(len(G)),G).astype(np.float32)
M*=(1.25-1.0*g)[:,None];X*=(1.2-.62*g)[:,None]
db=lambda a,b:20*np.log10(np.sqrt((a**2).mean())/np.sqrt((b**2).mean()));s=g>.98;print('Musik/Stimme %.1f dB, Geraeusche/Stimme %.1f dB'%(db(M[s],Y[s]),db(X[s],Y[s])))
O=np.tanh((M+X+Y[:,None])*1.15)
with wave.open(D+'/ton.wav','wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(O[:int(TL['total']*SR)],-1,1)*32000).astype('<i2').tobytes())
print(TL['total'],np.abs(O).max())
