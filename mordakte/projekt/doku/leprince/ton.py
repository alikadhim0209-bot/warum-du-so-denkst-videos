# python3 leprince/ton.py : Musik, Raeume und Geraeusche auf den Schnittplan -> kurz/leprince/ton.wav. Liegt kurz/leprince/stimme.wav vor, kommt sie dazu und alles andere weicht ihr.
import json,subprocess,wave,os,numpy as np
H=os.path.dirname(os.path.abspath(__file__));D=H+'/../kurz/leprince';P=json.load(open(D+'/plan.json'));SR=48000;N=int(P['total']*SR)
Z='/home/user/claude-ai/zentrale/sounds/';G='/home/user/geraeusche/'
def ld(f,af='anull'):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-af',af,'-ar',str(SR),'-ac','2','-f','f32le','-']),np.float32).reshape(-1,2).copy()
rms=lambda x:np.sqrt((x**2).mean())+1e-9;pk=lambda x:x/(np.abs(x).max()+1e-9)
def fade(x,a,b):
    x=x.copy();a=min(len(x)//2,int(a*SR));b=min(len(x)//2,int(b*SR));x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
def put(O,x,t,v):
    i=max(0,int(t*SR));x=x[:max(0,N-i)];O[i:i+len(x)]+=x*v
def lang(x,n):
    f=int(.4*SR);o=x.copy()
    while len(o)<n:
        q=x.copy();k=np.linspace(0,1,f)[:,None];o[-f:]=o[-f:]*(1-k)+q[:f]*k;o=np.concatenate([o,q[f:]])
    return o[:n]
RA={'projektor':[(Z+'alltag-projektor.mp3',.045)],'bahnhof':[(Z+'raum-dampflok_steht.mp3',.03),(Z+'raum-menge_murmelt.mp3',.016)],'zug':[(Z+'raum-zugfahrt.mp3',.05)],'keller':[(Z+'raum-trafo_brummen.mp3',.006),(Z+'alltag-uhr_tickt.mp3',.02)]}
FX={k:pk(ld(f)) for k,f in dict(schritte=Z+'alltag-schritte_stein.mp3',schlag=Z+'effekt-einschlag.mp3',anfahrt=Z+'alltag-dampflok_zieht_an.mp3',vorbei=Z+'alltag-zug_vorbei.mp3',zisch=Z+'raum-dampflok_steht.mp3',papier=Z+'alltag-papier_schwer.mp3',herz=Z+'mensch-herzschlag_laut.mp3',wisch=Z+'effekt-whoosh_sanft.mp3',anstieg=Z+'effekt-anstieg.mp3',foto=Z+'alltag-papier_leicht.mp3').items()}
# Musik: zwei ruhige Spannungsstuecke, weich ueberblendet
m1=ld(Z+'musik-spannung_2.mp3');m2=ld(Z+'musik-spannung_1.mp3');m1,m2=m1/rms(m1),m2/rms(m2);f=int(3*SR);m1=m1[:int(28*SR)];k=np.linspace(0,1,f)[:,None];m=np.concatenate([m1[:-f],m1[-f:]*(1-k)+m2[:f]*k,m2[f:]]);M=fade(lang(m,N)*.05,.05,.25)
X=np.zeros((N,2),np.float32)
for i,s in enumerate(P['shots']):
    d=s['b']-s['a']
    for p,v in RA.get(s.get('amb'),[]):
        x=lang(ld(p),int((d+.15)*SR));put(X,fade(x/rms(x)*v,.1,.15),max(0,s['a']-.05),1)
    if i:put(X,FX['foto' if s.get('foto') or s['ort']=='platz' else 'wisch'],s['a']-.08,.10)
    for q in s['snd']:
        x=FX[q[0]];x=x[:int((q[3] if len(q)>3 else d)*SR)];put(X,fade(x,.01,.12),s['a']+q[1],q[2]*.34)
e=next(s['a']+s['p']['weg']-s['von'] for s in P['shots'] if s.get('m')=='frage');r=FX['anstieg'];r=r[-int(2.4*SR):];put(X,fade(r,.4,.05),e-len(r)/SR,.16)
V=np.zeros((N,2),np.float32);g=1
if os.path.exists(D+'/stimme.wav'):
    v=ld(D+'/stimme.wav','highpass=f=75,equalizer=f=3600:t=q:w=1:g=2.5,acompressor=threshold=-24dB:ratio=1.8:attack=10:release=160:makeup=3dB,alimiter=limit=0.9');put(V,v/rms(v[np.abs(v).max(1)>.02])*.17,.12,1)
    b=SR//50;L=np.sqrt(np.array([(V[i:i+b]**2).mean() for i in range(0,N,b)]));k=np.convolve((L>.02).astype(float),np.ones(9)/9,'same');g=np.interp(np.arange(N),np.arange(len(k))*b,1-.48*np.clip(k*1.4,0,1))[:,None]
O=V+M*g+X*(.55+.45*g);O=np.tanh(O*1.1)*.9;O[-int(.06*SR):]*=np.linspace(1,0,int(.06*SR))[:,None]
with wave.open(D+'/ton.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(O,-1,1)*32000).astype('<i2').tobytes())
print('ton.wav',N/SR,'Spitze',round(float(np.abs(O).max()),2),'RMS dB',round(20*np.log10(rms(O)),1),'leiseste halbe Sekunde dB',round(min(20*np.log10(rms(O[i:i+SR//2])) for i in range(0,N-SR//2,SR//2)),1))
