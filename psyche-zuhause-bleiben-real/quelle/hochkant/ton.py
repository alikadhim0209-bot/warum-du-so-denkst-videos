import numpy as np,subprocess,soundfile as sf,re
SR=48000;db=lambda d:10**(d/20)
def load(p,af='anull'):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ar','48000','-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
mix=load('../work/mix_el.wav');raw=load('../work/mix_raw_el.wav');mus=load('../work/music.wav')
G=np.sqrt((mix**2).mean()/(raw**2).mean());print('Gain dB',20*np.log10(G))
def lufs(x):
    sf.write('t.wav',x.astype(np.float32),SR,subtype='FLOAT');e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i','t.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;return float(re.findall(r'I:\s+(-?[\d.]+)',e)[-1])
ref=lufs(mix[int(150.5*SR):int(156.2*SR)]);print('Ref',ref)
def stimme(p):
    v=load(p,"highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2");e=np.abs(v).max(1);i=np.where(e>.012)[0];a=max(0,i[0]-int(.03*SR));z=min(len(v),i[-1]+int(.08*SR));v=v[a:z];n=int(.02*SR);v[:n]*=np.linspace(0,1,n)[:,None];v[-n:]*=np.linspace(1,0,n)[:,None]
    return v*db(ref-lufs(v)),a/SR
tag,ta=stimme('tag1.mp3');hook,ha=stimme('hook2.mp3');print('tag',len(tag)/SR,ta,'hook',len(hook)/SR,ha)
def musik(t0,d,g=-19):
    a=int(t0*SR);return mus[a:a+int(d*SR)]*db(g)*G
def misch(n,teile):
    o=np.zeros((n,2))
    for x,t,fi,fo in teile:
        x=x.copy();a=int(round(t*SR));x=x[:n-a];k=int(fi*SR);m=int(fo*SR)
        if k:x[:k]*=np.sin(np.linspace(0,np.pi/2,k))[:,None]
        if m:x[-m:]*=np.cos(np.linspace(0,np.pi/2,m))[:,None]
        o[a:a+len(x)]+=x
    return o
F1=4698+213;F2=192+8505-4703;O2=156.0+23/30-192/30   # Bild 192 <-> 156,7667 s
TAG=156.6+.22;HOOK=.10
t1=misch(int(F1/30*SR),[(mix[:int(156.64*SR)],0,0,.08),(musik(156.56,F1/30-156.56,-17),156.56,.08,.7),(tag,TAG,0,0)])
s=156.56
t2=misch(int(F2/30*SR),[(musik(O2,s+.08-O2),0,.25,.08),(hook,HOOK,0,0),(mix[int(s*SR):],s-O2,.08,0)])
for i,x in((1,t1),(2,t2)):
    p=np.abs(x).max();print(i,len(x)/SR,'Spitze',20*np.log10(p),'LUFS',lufs(x));sf.write(f'ton{i}.wav',x.astype(np.float32),SR,subtype='FLOAT')
import json;json.dump(dict(TAG=TAG-ta,HOOK=HOOK-ha,O2=O2),open('zeiten.json','w'))
