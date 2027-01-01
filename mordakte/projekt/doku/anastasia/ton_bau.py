# python3 anastasia/ton_bau.py : Musik, Raumklang und Geraeusche nach plan.json -> anastasia/ton.wav. Nur fertige Dateien aus der Sammlung (ElevenLabs). Liegt stimme/vo.npz vor, kommt die Stimme dazu und alles andere wird darunter leiser.
import json,subprocess,os,wave,numpy as np
D='anastasia';SR=48000;P=json.load(open(D+'/plan.json'));T=P['T'];N=int(P['total']*SR)
G='/home/user/geraeusche/';Z=os.environ.get('SOUNDS','/home/user/claude-ai/zentrale/sounds/')
def ld(f):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ar',str(SR),'-ac','2','-f','f32le','-']),np.float32).reshape(-1,2).copy()
pk=lambda x:x/(np.abs(x).max()+1e-9)
rms=lambda x,r:x*(r/(np.sqrt((x**2).mean())+1e-9))
def fade(x,a,b):
    x=x.copy();a=min(len(x)//2,int(a*SR));b=min(len(x)//2,int(b*SR))
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
def schleife(x,n,u=1.5):
    # nahtlos wiederholen: Enden ueberblenden
    u=min(int(u*SR),len(x)//3);o=np.zeros((n+len(x),2),np.float32);i=0;y=x.copy();r=np.linspace(0,1,u)[:,None]**.5;y[:u]*=r;y[-u:]*=r[::-1];y0=x.copy();y0[-u:]*=r[::-1]
    while i<n:o[i:i+len(x)]+=y0 if i==0 else y;i+=len(x)-u
    return o[:n]
MUS=dict(a='musik-traurig_1',b='musik-spannung_2',c='musik-spannung_1');AMB=dict(regen=(G+'regen.mp3',.03),raum=(G+'raum.mp3',.016),nacht=(G+'nacht.mp3',.022),see=(Z+'raum-bugwelle_ruhig.mp3',.03),wald=(Z+'raum-voegel_garten.mp3',.018),saal=(Z+'alltag-amb_flur.mp3',.018),gast=(Z+'alltag-amb_wohnung.mp3',.018),labor=(Z+'raum-trafo_brummen.mp3',.008),fabrik=(Z+'raum-schiffsdampfmaschine.mp3',.03))
SND=dict(boom='effekt-wucht',riser='effekt-anstieg',heart='mensch-herzschlag_laut',blitz='alltag-kamera_klick',schlag='alltag-faust_tuer',hammer='alltag-auktion_hammer',stift='alltag-stift_schreibt',papier='alltag-papier_schwer',roll='alltag-stift_kullert',foto='alltag-papier_schieben',punkt='alltag-papier_leicht')
O=np.zeros((N+SR*12,2),np.float32)
def put(x,t,v=1):
    i=int(max(0,t)*SR);x=x[:len(O)-i];O[i:i+len(x)]+=x*v
C={};S=lambda k:C.setdefault(k,pk(ld(Z+SND[k]+'.mp3')))
seg=[]
for b in T:
    if seg and seg[-1][0]==b['m'] and seg[-1][3]==b['k']:seg[-1][2]=b['t']+b['d']
    else:seg.append([b['m'],b['t'],b['t']+b['d'],b['k']])
M={k:rms(ld(Z+f+'.mp3'),.045) for k,f in MUS.items()}
for j,(k,a,e,_) in enumerate(seg):
    l=j==len(seg)-1;put(fade(schleife(M[k],int((e-a+(0 if l else .6))*SR)),.02 if j==0 else 1.2,.25 if l else 1.4),a)
i=0
while i<len(T):
    k=T[i]['p'].get('amb');j=i
    while j+1<len(T) and T[j+1]['p'].get('amb')==k:j+=1
    if k:
        f,v=AMB[k];a=T[i]['t'];e=T[j]['t']+T[j]['d'];put(fade(rms(schleife(ld(f),int((e-a)*SR)),v),.05 if a==0 else .25,.25),a)
    i=j+1
for b in T:
    for q in b['p'].get('snd',[]):
        x=S(q[0]);x=fade(x[:int(q[3]*SR)],.02,.3) if len(q)>3 else x;put(x,b['t']+q[1],q[2]*(1.6 if q[0]=='riser' else 1))
    if b['s']=='foto':put(S('foto'),b['t'],.13)
    if b['s']=='pc':[put(S('punkt'),b['t']+z-.2,.2) for z in b['p']['z']]
O=O[:N]
if os.path.exists(D+'/stimme/vo.npz'):
    VO=np.load(D+'/stimme/vo.npz');X=np.zeros(N+SR*5,np.float32);g=np.zeros(N//480+600)
    for i,b in enumerate(T):
        if str(i) in VO:
            y=VO[str(i)];a=b['t']+b.get('lead',0);p=int(a*SR);X[p:p+len(y)]+=y;g[max(0,int((a-.1)*100)):int((a+len(y)/SR+.2)*100)]=1
    k=np.hanning(61);g=np.convolve(g,k/k.sum(),'same');g=np.interp(np.arange(N)/480,np.arange(len(g)),g).astype(np.float32);O*=(1.1-.65*g)[:,None];O+=X[:N,None]
O=np.tanh(O*1.1)
with wave.open(D+'/ton.wav','wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(O,-1,1)*32000).astype('<i2').tobytes())
r=np.sqrt((O[:N//SR*SR].reshape(-1,SR,2)**2).mean((1,2)));print('Ton',round(N/SR,1),'s, Spitze %.2f'%np.abs(O).max(),'leiseste Sekunde %.4f'%r.min(),'bei',int(r.argmin()))
