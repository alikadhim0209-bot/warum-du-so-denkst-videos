import json,subprocess,numpy as np,soundfile as sf
O=json.load(open('plan2.json'));SR=48000
def load(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ar','48000','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
A={s:load(f'vo/{s}.mp3') for s in dict.fromkeys(o['sec'] for o in O)}
# Bloecke: Saetze ohne echte Pause bleiben zusammen
B=[];cur=[]
for i,o in enumerate(O):
    cur.append(i)
    if i+1==len(O) or O[i+1]['sec']!=o['sec'] or o['st']>=.10:B.append(cur);cur=[]
def grenzen(b):
    o0,o1=O[b[0]],O[b[-1]];a=A[o0['sec']]
    lo=O[b[0]-1]['stm'] if b[0] and O[b[0]-1]['sec']==o0['sec'] else 0
    hi=o1['stm'] if b[-1]+1<len(O) and O[b[-1]+1]['sec']==o1['sec'] else len(a)/SR
    x=a[int(lo*SR):int(hi*SR)];h=240;n=len(x)//h;e=20*np.log10(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))+1e-7)
    k=np.where(e>-50)[0];return max(lo,lo+k[0]*h/SR-.03),min(hi,lo+(k[-1]+1)*h/SR+.06)
G=[grenzen(b) for b in B]
RATES=np.array([1,1.03,1.06,1.09,1.12,1.15]);dt=.02;W=1.2;Kg=int(2*W/dt)+1
off=np.arange(Kg)*dt-W
def gap(i):
    if B[i][0]==0:return 0
    v=O[B[i][0]-1];l=O[B[i][0]]
    if v['sec']!=l['sec']:return .5
    return .16 if v['t'][-1] in '.!?“' else .10
prev=None;bt=[]
for i,b in enumerate(B):
    s0=O[b[0]]['s'];st=s0+off;g0,g1=G[i];c=np.full((Kg,len(RATES)),0.)
    for r,R in enumerate(RATES):
        for j in b:
            d=st+(O[j]['qs']-g0)/R-O[j]['s'];c[:,r]+=(d**2)*np.where(d<0,1.4,1)*(1 if j==b[0] else .6)
        c[:,r]+=.9*(R-1)**2*(g1-g0)/1.5*3
    c[st<.05]=1e9
    if i:
        ps,pe,pc=prev    # Start, Ende(Kg,R), Kosten
        m=pe+gap(i);tot=np.full((Kg,),1e18);arg=np.zeros(Kg,int);pf=pc.ravel();mf=m.ravel();o=np.argsort(mf);cm=np.minimum.accumulate(pf[o]);
        am=np.zeros(len(o),int);bi=0
        for k in range(len(o)):
            if pf[o[k]]<pf[o[bi]]:bi=k
            am[k]=bi
        p=np.searchsorted(mf[o],st+1e-9,'right')-1
        ok=p>=0;tot[ok]=cm[p[ok]];arg[ok]=o[am[p[ok]]];c=c+tot[:,None];bt.append(arg)
    prev=(st,st[:,None]+(g1-g0)/RATES[None],c)
k=int(prev[2].ravel().argmin());sel=[]
for i in range(len(B)-1,-1,-1):
    a,r=divmod(k,len(RATES));sel.append((O[B[i][0]]['s']+off[a],RATES[r]))
    if i:k=int(bt[i-1][a])
sel=sel[::-1]
N=int(283.5*SR);out=np.zeros(N);neu=[];D=[]
for (s,R),b,(g0,g1) in zip(sel,B,G):
    a=A[O[b[0]]['sec']];x=a[int(g0*SR):int(g1*SR)].copy();n=int(.012*SR);x[:n]*=np.linspace(0,1,n);m=int(.045*SR);x[-m:]*=np.linspace(1,0,m)
    if R>1:
        sf.write('t.wav',x,SR,subtype='FLOAT');x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','t.wav','-af',f'rubberband=tempo={R}:transients=smooth:formant=preserved:pitchq=quality','-f','f32le','-ac','1','-ar','48000','-'],capture_output=True,check=True).stdout,np.float32)
    i=int(s*SR);assert i+len(x)<N;out[i:i+len(x)]+=x
    for j in b:
        q=dict(t=O[j]['t'],s=round(s+(max(O[j]['qs'],g0)-g0)/R,3),e=round(s+(min(O[j]['qe'],g1)-g0)/R,3),sec=O[j]['sec'],r=float(R),q0=O[j]['qs'],b0=float(s),g0=float(g0));neu.append(q);D.append(q['s']-O[j]['s'])
sf.write('voice_el.wav',out.astype(np.float32),SR,subtype='FLOAT')
D=np.array(D);print(len(B),'Blöcke; Abweichung mittel %.2f, max %.2f'%(np.abs(D).mean(),np.abs(D).max()),'| Tempo:',{float(r):sum(1 for x in sel if x[1]==r) for r in RATES})
for q,d in zip(neu,D):
    if abs(d)>.35:print('%.2f %+.2f r%.2f %s'%(q['s'],d,q['r'],q['t']))
secs=[]
for s in A:
    p=[dict(t=q['t'],s=q['s'],e=q['e']) for q in neu if q['sec']==s];secs.append(dict(name=s,start=p[0]['s'],end=p[-1]['e'],phr=p));print(s,p[0]['s'],p[-1]['e'])
json.dump(dict(total=283.5,secs=secs),open('timeline_el.json','w'),ensure_ascii=False,indent=1);json.dump(neu,open('neu.json','w'),ensure_ascii=False)
