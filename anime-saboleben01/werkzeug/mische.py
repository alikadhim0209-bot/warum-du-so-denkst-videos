#!/usr/bin/env python3
"""Mischt Stimme + Umgebung + Musik + Ereignisse (tonplan.py) -> ton/mix_gesamt.wav, ton/mix_teil1..3.wav. Aufruf: python3 mische.py"""
import json,re,subprocess,pathlib,wave,sys
import numpy as np
from scipy.signal import butter,sosfiltfilt,resample_poly
from scipy.ndimage import uniform_filter1d
import tonplan as P
SCHNITT=(4195,7737)  # erstes Filmbild von Teil 2 und Teil 3
W=pathlib.Path(__file__).resolve().parents[1]; T=W/'ton'; R=48000
Z=json.load(open(W.parent/'anime_tusche_plus/code/film/saboleben01/daten/zeiten.json')); S=Z['saetze']; BILDER=10987; N=BILDER*1600
def lade(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(p),'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,2).astype(np.float64)
k=lambda w:re.sub(r'[^a-z0-9äöüß]','',w.lower())
def zeit(n,w,d):
    if n>len(S): return N/R
    ws=S[n-1]['woerter']
    if w==0: return max(0,ws[0]['s']+d)
    for x in ws:
        if k(x['w'])==k(w): return x['s']+d
    raise SystemExit(f'Wort fehlt: Satz {n} {w}')
hp=butter(2,90,'hp',fs=R,output='sos'); C={}
def laut(x):                       # lautestes 0,4-s-Fenster (Bass gedämpft, wie das Ohr)
    y=(sosfiltfilt(hp,x,axis=0)**2).mean(1) if len(x)>200 else (x**2).mean(1); n=min(len(y),int(.4*R)); c=np.concatenate([[0],np.cumsum(y)]); return 10*np.log10((c[n:]-c[:-n]).max()/n+1e-12)
def mittel(x): y=(sosfiltfilt(hp,x,axis=0)**2).mean(1); return 10*np.log10(y.mean()+1e-12)
def ton(n,t=1):
    if (n,t) in C: return C[n,t]
    x=lade(T/'archiv'/(n.split('~')[0]+'.mp3'))
    if '~dumpf' in n: x=sosfiltfilt(butter(3,650,'lp',fs=R,output='sos'),x,axis=0)
    if t!=1: x=resample_poly(x,100,int(round(100*t)),axis=0)
    C[n,t]=x; return x
def blende(x,a,b):
    x=x.copy(); a=min(int(a*R),len(x)//2); b=min(int(b*R),len(x)//2)
    if a: x[:a]*=np.sin(np.linspace(0,np.pi/2,a))[:,None]**2
    if b: x[-b:]*=np.cos(np.linspace(0,np.pi/2,b))[:,None]**2
    return x
def schleife(x,n):                 # nahtlos wiederholen mit 0,5 s Überblendung
    q=int(.5*R); x=x[int(.05*R):-int(.05*R)] if len(x)>2*R else x
    if len(x)>=n: return x[:n]
    o=np.zeros((n+len(x),2)); p=0; m=len(x)-q; f=x.copy(); r=np.sqrt(np.linspace(0,1,q))[:,None]
    f[-q:]*=r[::-1]; g=f.copy(); g[:q]*=r
    while p<n: o[p:p+len(x)]+=(f if p==0 else g)[:len(o)-p]; p+=m
    return o[:n]
def setze(z,x,t):
    i=int(round(t*R)); a=max(0,-i); i=max(0,i); e=min(N,i+len(x)-a)
    if e>i: z[i:e]+=x[a:a+e-i]
db=lambda d:10**(d/20)
st=lade(T/'stimme.wav'); st=np.vstack([st,np.zeros((max(0,N-len(st)),2))])[:N]
env=np.abs(st).mean(1); akt=uniform_filter1d((env>db(-38)).astype(float),int(.25*R))>.15
v=sosfiltfilt(hp,st,axis=0); VL=10*np.log10((v[akt]**2).mean()); print('Stimme',round(VL,1),'dB')
duck=uniform_filter1d(akt.astype(float),int(.35*R))
raum=np.zeros((N,2)); mus=np.zeros((N,2)); er=np.zeros((N,2)); pr=[]
gr=[0,SCHNITT[0]*R//30,SCHNITT[1]*R//30,N]
for a,b in zip(P.RAUM,P.RAUM[1:]):
    t0,t1=zeit(*a[:3]),zeit(*b[:3]); assert t1>t0,(a,b)
    for n,d in a[3]:
        x=ton(n); y=schleife(x,int((t1-t0+.3)*R)); setze(raum,blende(y*db(VL+d-mittel(x)),.15,.3),t0-.05)
for a,b in zip(P.MUSIK,P.MUSIK[1:]):
    if not a[3]: continue
    t0,t1=zeit(*a[:3]),zeit(*b[:3]); assert t1>t0,(a,b); x=ton('musik-'+a[3]); y=schleife(x,int((t1-t0+.6)*R)); setze(mus,blende(y*db(VL+a[4]-mittel(x)),.5 if t0>1 else .1,.8),t0-.1)
for n,w,d,s,p,o in P.E:
    x=ton(s,o.get('t',1)); x=x[int(o.get('ab',0)*R):]
    laut0=np.argmax(np.abs(x).mean(1)>db(-45)); x=x[laut0:]
    if 'max' in o: x=x[:int(o['max']*R)]
    x=blende(x,.004,.35 if 'max' in o else .05); setze(er,x*db(VL+p-laut(x)),zeit(n,w,d))
# Teilgrenzen: nichts klingt in den nächsten Teil
g=np.ones(N)
for c in gr[1:3]:
    q=int(.35*R); g[c-q:c]*=np.linspace(1,0,q); g[c:c+q]*=np.linspace(0,1,q)
q=int(.25*R); g[-q:]*=np.linspace(1,0,q)
bett=(raum*db(-3*duck)[:,None]+mus*db(5-5*duck)[:,None]+er*db(-1.5*duck)[:,None])*g[:,None]
mix=st+bett
if '--spuren' in sys.argv:            # Einzelspuren für kuerzen.py: Sprache + Geräusche, Musik (nicht versendet)
    ziel=pathlib.Path(sys.argv[sys.argv.index('--spuren')+1]); ziel.mkdir(parents=True,exist_ok=True)
    ge=(st+(raum*db(-3*duck)[:,None]+er*db(-1.5*duck)[:,None])*g[:,None]); mu=mus*db(5-5*duck)[:,None]*g[:,None]
    np.save(ziel/'sprache.npy',ge.astype('<f4')); np.save(ziel/'musik.npy',mu.astype('<f4')); sys.exit()
def lufs(p):
    o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(p),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; z=o[o.rfind('Summary'):]
    return float(re.search(r'I:\s+(-?[\d.]+)',z)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',z)[1])
def schreib(p,x):
    with wave.open(str(p),'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(R); f.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
def fertig(p,x):
    q=T/'_roh.wav'; f=T/'_roh.f32'; x.astype('<f4').tofile(f)
    def m(af,ziel): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(R),'-i',str(f),'-af',af,'-ar',str(R),'-c:a','pcm_s16le',str(ziel)],check=True)
    v=0
    for _ in range(3):
        m(f'volume={v:.2f}dB,alimiter=limit=0.84:level=false:attack=3:release=80',q); i,pk=lufs(q); v+=-14-i
    m(f'volume={v:.2f}dB,alimiter=limit=0.84:level=false:attack=3:release=80',p); i,pk=lufs(p); q.unlink(); f.unlink()
    print(p.name,round(len(x)/R,2),'s',i,'LUFS Spitze',pk)
fertig(T/'mix_gesamt.wav',mix)
for i in range(3): fertig(T/f'mix_teil{i+1}.wav',mix[gr[i]:gr[i+1]])
# Bericht: Bett gegen Stimme je Satz
def r(x): return 10*np.log10((sosfiltfilt(hp,x,axis=0)**2).mean()+1e-12)
z=[(round(r(st[int(s['woerter'][0]['s']*R):int(s['woerter'][-1]['e']*R)])-r(bett[int(s['woerter'][0]['s']*R):int(s['woerter'][-1]['e']*R)]),1),i+1) for i,s in enumerate(S)]
z.sort(); print('Stimme über Bett (dB), knappste Sätze:',z[:14],'Mitte',z[57][0]); print(len(P.E),'Ereignisse')
