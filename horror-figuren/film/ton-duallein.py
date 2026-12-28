import subprocess,numpy as np,soundfile as sf
def lade(p,o):
    subprocess.run(f'ffmpeg -v error -y -i {p} -ar 48000 -ac 2 -c:a pcm_f32le {o}',shell=True,check=True); return sf.read(o)[0]
r=48000; x=lade('neu/duallein.mp4','t0.wav'); st=lade('stoff.ogg','t1.wav'); di=lade('diele_knarrt.ogg','t2.wav'); n=lambda s:int(round(s*r)); db=lambda d:10**(d/20)
T=33.17; y=np.concatenate([x[:n(T)],np.zeros((n(1.25),2)),x[n(T):]])
# Raumton aus der Pause bei 26,25-27,35 s, liegt nur in der verlaengerten Pause
b=x[n(26.25):n(27.35)]; u=n(.25); f=np.sin(np.linspace(0,np.pi/2,u))[:,None]; w=b.copy()
while len(w)<n(1.9): m=len(w)-u; w=np.concatenate([w[:m],w[m:]*f[::-1]+b[:u]*f,b[u:]])
a,e=32.93,34.64; w=w[:n(e-a)].copy(); g=n(.12); w[:g]*=np.linspace(0,1,g)[:,None]; w[-g:]*=np.linspace(1,0,g)[:,None]; y[n(a):n(a)+len(w)]+=w
def lege(k,t,l,d,aus=.25):
    k=k[:n(l)].copy(); k*=db(d)/np.sqrt((k**2).mean()); q=n(aus); q=min(q,len(k)); k[-q:]*=np.linspace(1,0,q)[:,None]; h=n(.03); k[:h]*=np.linspace(0,1,h)[:,None]; y[n(t):n(t)+len(k)]+=k
lege(st,31.95,.9,-31); lege(di,33.45,.8,-31)
N=2392*r//24; y=np.concatenate([y,np.zeros((max(0,N-len(y)),2))])[:N]
sf.write('ton.wav',y,r,subtype='FLOAT'); print('Spitze',20*np.log10(abs(y).max()))
print(' '.join(f'{20*np.log10(np.sqrt((y[i:i+4800]**2).mean())+1e-9):.0f}' for i in range(n(31.5),n(35),4800)))
