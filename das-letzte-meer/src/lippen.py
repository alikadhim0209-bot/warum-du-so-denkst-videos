"""Lippen: Zeiten der einzelnen Laute aus der fertigen Stimme holen -> lippen.json
Eine Computerstimme (espeak-ng) spricht denselben Satz, dabei sind alle Lautzeiten bekannt. Ein Klangvergleich (MFCC + DTW) legt sie auf die echte Aufnahme."""
import ctypes as C, numpy as np, subprocess, os, json, sys
from scipy.io import wavfile
from scipy.fft import dct
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR=16000
class Ev(C.Structure):
    class U(C.Union): _fields_=[('number',C.c_int),('name',C.c_char_p),('string',C.c_char*8)]
    _fields_=[('type',C.c_int),('uid',C.c_uint),('tpos',C.c_int),('length',C.c_int),('audio',C.c_int),('sample',C.c_int),('user',C.c_void_p),('id',U)]
_l=None
def espeak(txt,wpm=150):
    """-> (Audio 16 kHz, [(Zeit, Laut)])"""
    global _l; CB=C.CFUNCTYPE(C.c_int,C.POINTER(C.c_short),C.c_int,C.POINTER(Ev)); au=[]; ev=[]
    if _l is None: _l=C.CDLL('libespeak-ng.so.1'); _l.sr=_l.espeak_Initialize(1,400,None,(1<<0)|(1<<1))
    def cb(w,n,e):
        if w and n>0: au.append(np.ctypeslib.as_array(w,(n,)).copy())
        i=0
        while e[i].type!=0:
            if e[i].type==7: ev.append((e[i].audio/1000.,bytes(e[i].id.string).split(b'\0')[0].decode('utf8','ignore')))
            i+=1
        return 0
    f=CB(cb); _l.espeak_SetSynthCallback(f); _l.espeak_SetVoiceByName(b'de'); _l.espeak_SetParameter(1,wpm,0); b=txt.encode('utf8'); _l.espeak_Synth(b,len(b)+1,0,0,0,1,None,None); _l.espeak_Synchronize()
    x=np.concatenate(au).astype(np.float32)/32768; n=int(len(x)*SR/_l.sr); return np.interp(np.arange(n)/SR,np.arange(len(x))/_l.sr,x),ev
def mfcc(x,hop=.005,win=.025):
    x=np.append(x[0],x[1:]-.97*x[:-1]); w,h=int(win*SR),int(hop*SR); x=np.pad(x,(w//2,w)); n=(len(x)-w)//h; F=np.stack([x[i*h:i*h+w] for i in range(n)])*np.hanning(w); P=np.abs(np.fft.rfft(F,512))**2
    me=lambda f:2595*np.log10(1+f/700); im=lambda m:700*(10**(m/2595)-1); q=im(np.linspace(me(80),me(7600),28)); k=np.arange(257)*SR/512; B=np.stack([np.clip(np.minimum((k-q[i])/(q[i+1]-q[i]),(q[i+2]-k)/(q[i+2]-q[i+1])),0,None) for i in range(26)])
    L=np.log(P@B.T+1e-7); E=L.mean(1); c=dct(L,norm='ortho',axis=1)[:,1:13]; c=(c-c.mean(0))/(c.std(0)+1e-6); e=((E-E.mean())/(E.std()+1e-6))[:,None]*1.6; d=np.gradient(c,axis=0)*1.5; return np.hstack([c,e,d])
def dtw(A,B):
    D=np.sqrt(((A[:,None]-B[None])**2).sum(-1)); n,m=D.shape; K=np.full((n+1,m+1),1e9); K[0,0]=0; Z=np.zeros((n,m),np.int8)
    for i in range(n):
        for j in range(m): w=(K[i,j],K[i,j+1]+.35*D[i,j],K[i+1,j]+.35*D[i,j]); q=int(np.argmin(w)); Z[i,j]=q; K[i+1,j+1]=w[q]+D[i,j]
    i,j=n-1,m-1; p=[]
    while i>=0 and j>=0: p.append((i,j)); q=Z[i,j]; i-=q!=2; j-=q!=1
    return p[::-1]
def aufnahme(datei,a,b,filt):
    out='/dev/shm/lip.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{WD}/stimme/{datei}','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS'+filt,'-ac','1','-ar',str(SR),'-c:a','pcm_f32le',out],check=True); return wavfile.read(out)[1].astype(np.float32)
def ausrichten(txt,datei,a,b,tempo):
    """-> [(Beginn, Ende, Laut)] in Sekunden ab Einsatz im Film"""
    x=aufnahme(datei,a,b,''); y,ev=espeak(txt); laut=np.convolve(np.abs(x),np.ones(480)/480,'same'); s=laut>laut.max()*.045; i0,i1=np.argmax(s),len(s)-np.argmax(s[::-1]); yl=np.convolve(np.abs(y),np.ones(480)/480,'same'); ys=yl>yl.max()*.03; j1=len(ys)-np.argmax(ys[::-1]); j0=np.argmax(ys)
    p=dtw(mfcc(y[j0:j1]),mfcc(x[i0:i1])); P=np.array(p,float); q=np.unique(P[:,0]); r=np.array([P[P[:,0]==k,1].mean() for k in q]); f=lambda t:(np.interp((t-j0/SR)/.005,q,r)*.005+i0/SR)/tempo
    ev=[e for e in ev if e[1].strip()]; T=[float(f(t)) for t,_ in ev]+[float(i1/SR/tempo)]; return [(round(T[k],3),round(T[k+1],3),ev[k][1]) for k in range(len(ev))]
if __name__=='__main__':
    S={'F2':[('Dann hol ich es mir zurück.','held2.mp3',.03,.05,1.56,1.12)],
       'F4':[('Mond!','held2.mp3',.26,2.10,2.88,1.)],'F7':[('Sonne!','held2.mp3',.62,3.35,4.08,.98)],
       'F9':[('Mond und Sonne.','held2.mp3',.06,4.72,6.42,1.16),('Finsternis!','held2.mp3',1.55-.06,6.86,7.92,1.)],
       'F11':[('Das war erst der Anfang.','held2.mp3',2.15,8.52,9.80,.97)],
       'F1':[('Das Meer','monster.mp3',.10,.15,1.36,1.22),('gehört','monster.mp3',.10+1.21/1.22-.02,1.66,2.42,1.22),('mir!','monster.mp3',1.42,2.86,3.40,1.05)]}
    O={}
    for k,L in S.items():
        O[k]=[]
        for txt,d,t,a,b,te in L: z=ausrichten(txt,d,a,b,te); O[k]+=[(round(t+u,3),round(t+v,3),l) for u,v,l in z]; print(k,txt,' '.join(f'{l}:{t+u:.2f}-{t+v:.2f}' for u,v,l in z))
    # Kraftschrei beim Feuerrad (F6): Mund offen, solange er laut ist
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{WD}/sounds/held_kraft.mp3','-ac','1','-ar',str(SR),'-c:a','pcm_f32le','/dev/shm/lip.wav'],check=True); x=np.abs(wavfile.read('/dev/shm/lip.wav')[1]); x=x[max(0,np.argmax(x>x.max()*.02)-80):]; e=np.convolve(x,np.ones(640)/640,'same'); I=np.where(e>e.max()*.16)[0]/SR/.94; O['F6']=[]; u=v=I[0]
    for t in list(I[1:])+[99.]:
        if t-v>.05: O['F6']+=[(round(.30+u,3),round(.30+v,3),'a')]*(v-u>.04); u=t
        v=t
    print('F6',O['F6']); json.dump(O,open(WD+'/lippen.json','w'),ensure_ascii=False)
