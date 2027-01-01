# python3 diesel/ton.py : Musik + Atmosphäre + Geräusche aus kurz/diesel/plan.json -> kurz/diesel/ton.wav. Liegt diesel/stimme.wav da (Zeiten aus worte.json), wird sie eingemischt.
import json,subprocess,os,re,numpy as np
D='kurz/diesel';P=json.load(open(D+'/plan.json'));SR=48000;N=int(P['total']*SR);Z='/home/user/claude-ai/zentrale/sounds/';Gk='/home/user/geraeusche/'
if not os.path.isdir(Gk):Gk='../../geraeusche/'
def ld(f,af='anull'):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-af',af,'-ar',str(SR),'-ac','2','-f','f32le','-']),np.float32).reshape(-1,2).copy()
rms=lambda x:np.sqrt((x**2).mean())+1e-9
def fade(x,a,b):
    x=x.copy();a=min(len(x)//2,int(a*SR));b=min(len(x)//2,int(b*SR));x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
def put(O,x,t,v):i=max(0,int(t*SR));x=x[:max(0,N-i)];O[i:i+len(x)]+=x*v
def fx(f,von=0,lang=None,af='anull'):
    x=ld(Z+f+'.mp3' if '/' not in f else f,af);h=np.abs(x).max(1);i=int(np.argmax(h>h.max()*.08));x=x[max(0,i-240)+int(von*SR):];x=x[:int(lang*SR)] if lang else x;return fade(x/(np.abs(x).max()+1e-9),.003,.12)
F=dict(klopf=fx('alltag-holz_klopf'),klinke=fx('alltag-tuer_auf',0,.3),tuer=fx('alltag-tuer_auf'),tuerzu=fx('alltag-tuer_zu'),uhr=fx('alltag-uhr_tickt',0,1.6),geschirr=fx('alltag-tasse_ab'),ablegen=fx('alltag-ablegen_weich'),stoff=fx('alltag-stoff_jacke'),tasche=fx('alltag-stoff_jacke_2'),schritte=fx(Gk+'schritte_holz.mp3'),teppich=fx('alltag-schritte_teppich'),wisch=fx('effekt-whoosh_sanft',.3,.7),thud=fx('effekt-thud',0,.7),boom=fx('effekt-wucht'),an=ld(Z+'effekt-anstieg.mp3'))
AMB=dict(zimmer=[('alltag-uhr_tickt',.012),(Gk+'raum.mp3',.008)],innen=[('raum-schiffsdampfmaschine',.02),('raum-kabine',.008)],saal=[('raum-restaurant',.022),('raum-schiffsdampfmaschine',.01)],see=[('raum-bugwelle_ruhig',.03)],nacht=[('raum-bugwelle_ruhig',.028),(Gk+'wind.mp3',.01)],moewen=[('raum-meer_moewen',.03)])
X=np.zeros((N,2),np.float32)
for i,s in enumerate(P['shots']):
    d=s['b']-s['a']
    for f,v in AMB.get(s.get('amb'),[]):
        x=ld(Z+f+'.mp3' if '/' not in f else f);o=int(s['a']*SR)%max(1,len(x)-1);x=np.tile(x,(int((d+.3)*SR)//len(x)+2,1))[o:o+int((d+.3)*SR)];put(X,fade(x/rms(x),.12,.25),s['a']-.1 if i else 0,v)
    if i:put(X,F['wisch'],s['a']-.12,.05)
    if s.get('foto'):put(X,F['thud'],s['a']+.01,.13)
    for q in s.get('snd',[]):put(X,F[q[0]],s['a']+q[1],q[2]*.3)
put(X,F['boom'],0,.2)
ul=next(s['a'] for s in P['shots'] if s.get('t')=='UNFALL?');a=F['an'];a=a/np.abs(a).max();put(X,fade(a[-int(2.4*SR):],.6,.05),ul-2.4,.1)
for s in P['shots']:
    if (s.get('t')or'').endswith('?'):put(X,F['thud'],s['a'],.24)
m=np.concatenate([ld(Z+'musik-spannung_1.mp3'),ld(Z+'musik-spannung_2.mp3')]);k=30*SR;f=int(1.2*SR);A,B=m[:k],m[k:];B=B/rms(B)*rms(A);r=np.linspace(0,1,f)[:,None];m=np.concatenate([A[:-f],A[-f:]*np.cos(r*np.pi/2)+B[:f]*np.sin(r*np.pi/2),B[f:]])[:N];M=fade(np.pad(m,((0,N-len(m)),(0,0)))/rms(m)*.05,.04,.15)
V=np.zeros((N,2),np.float32);da=os.path.exists('diesel/stimme.wav')
if da:
    v=ld('diesel/stimme.wav','highpass=f=75,equalizer=f=160:t=q:w=1:g=1.5,equalizer=f=3600:t=q:w=1:g=2.5,deesser=i=0.25,acompressor=threshold=-24dB:ratio=1.8:attack=10:release=160:makeup=3dB,alimiter=limit=0.9');put(V,v/rms(v[np.abs(v).max(1)>.02])*.17,0,1)
b=SR//50;L=np.sqrt(np.array([(V[i:i+b]**2).mean() for i in range(0,N,b)]));k=np.convolve((L>.02).astype(float),np.ones(9)/9,'same');g=np.interp(np.arange(N),np.arange(len(k))*b,1-.48*np.clip(k*1.4,0,1))[:,None]
O=V+M*g+X*(.55+.45*g);raw=np.clip(O,-1.5,1.5).astype('<f4').tobytes();IN=['-f','f32le','-ar',str(SR),'-ac','2','-i','-'];ZIEL=-14 if da else -20
laut=lambda af:float(re.search(r'I:\s+(\S+)',subprocess.run(['ffmpeg','-hide_banner',*IN,'-af',af+'ebur128','-f','null','-'],input=raw,capture_output=True).stderr.decode().split('Summary:')[1])[1])
G=ZIEL-laut('');af=f'volume={G}dB,aresample=192000,alimiter=limit=0.84:attack=2:release=60:level=0,aresample=48000'
subprocess.run(['ffmpeg','-v','error','-y',*IN,'-af',af,'-c:a','pcm_s16le',D+'/ton.wav'],input=raw,check=True);print('Ton',N/SR,'s','mit Stimme' if da else 'ohne Stimme','LUFS',laut(af+','))
