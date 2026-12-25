# python3 kurz_plan.py <short>: Stimme straffen, Woerter umrechnen, Schnitte setzen -> kurz/<short>/plan.json + stimme.wav
import sys,json,re,subprocess,os,wave,numpy as np
from kurz_spec import S,Z
K=sys.argv[1];C=S[K];D='kurz/'+K;os.makedirs(D,exist_ok=True);SR=48000;TEMPO=C.get('tempo',1.1)
m=json.load(open(f"{D}/v{C['v']}.json"));alt=[w['text'] for w in json.load(open(D+'/roh.json'))['words'] if not w['text'].startswith('[')]
rd=lambda a:np.frombuffer(subprocess.check_output(['ffmpeg','-v','error',*a,'-ar',str(SR),'-ac','1','-f','f32le','-']),np.float32)
a=rd(['-i',f"{D}/v{C['v']}.mp3"]);h=SR//100;n=len(a)//h;e=20*np.log10(np.sqrt((a[:n*h].reshape(n,h)**2).mean(1))+1e-7);e=np.convolve(e,np.ones(3)/3,'same');v=e>np.percentile(e,90)-36
R=[];tg=False
for w in m['words']:
    x=w['text'];tg=tg or x[0]=='['
    if not tg:R.append((x,w['start'],w['end']))
    if x[-1]==']':tg=False
nk=lambda x:x.lower().strip('.,:?!')
assert len(R)==len(alt) and all(nk(a)==nk(b[0]) for a,b in zip(alt,R)),[(a,b[0]) for a,b in zip(alt,R) if nk(a)!=nk(b[0])]
W=[(a,b[1],b[2]) for a,b in zip(alt,R)]
WEG=[]  # ganze Saetze herausschneiden
for ph in C.get('weg',[]):
    p=ph.split();i=next(i for i in range(len(alt)) if alt[i:i+len(p)]==p);j=i+len(p);t0=int(R[i-1][2]*100)+12;t1=int(R[j][1]*100)-3
    st=[q for q in range(int(R[j-1][2]*100),int(R[j][2]*100)) if not v[q]];t1=max(st)-2 if st else t1
    WEG.append((t0,t1));del W[i:j],R[i:j],alt[i:j]
satz=[x[2] for x in R if x[0][-1] in '.?!:']
keep=np.ones(n,bool);k=0
while k<n:
    if v[k]:k+=1;continue
    j=k
    while j<n and not v[j]:j+=1
    lang=.30 if any(abs(s-k/100)<.9 for s in satz) else .14
    if k==0:keep[:max(0,j-4)]=False
    elif j>=n:keep[k+20:]=False
    elif (j-k)/100>lang:q=int(lang*100);keep[k+q//2:j-(q-q//2)]=False
    k=j
for t0,t1 in WEG:keep[t0:t1]=False
cu=np.concatenate([[0],np.cumsum(keep)])/100
out=[];r=0  # Schnitte mit 5 ms Blende
while r<n:
    if not keep[r]:r+=1;continue
    j=r
    while j<n and keep[j]:j+=1
    x=a[r*h:j*h].copy();f=np.linspace(0,1,240);x[:240]*=f;x[-240:]*=f[::-1];out.append(x);r=j
x=np.concatenate(out);x*=.9/np.abs(x).max()
def wav(p,x):
    with wave.open(p,'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(x,-1,1)*32000).astype('<i2').tobytes())
wav(D+'/s0.wav',x);subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/s0.wav','-af',f'atempo={TEMPO}',D+'/stimme.wav'],check=True)
V=.12;mp=lambda t:V+cu[min(n,max(0,int(round(t*100))))]/TEMPO
def zif(x):
    k=x.rstrip('.,:?!');zz=S[__import__('sys').argv[1]].get('zz',{})
    if k in zz:return zz[k]+x[len(k):]
    return Z.get(x) or (Z[k.lower()]+x[len(k):] if k.lower() in Z else x)
w=[[zif(q[0]),mp(q[1]),mp(q[2])] for q in W]
for i in range(1,len(w)):w[i][1]=max(w[i][1],w[i-1][1]+.02)
total=round(w[-1][2]+.45,2)
roh=[q[0] for q in W]
def finde(ph,ab=0):
    p=ph.split()
    for i in range(ab,len(roh)-len(p)+1):
        if all(roh[i+j].rstrip('.,:?!')==p[j].rstrip('.,:?!') for j in range(len(p))):return i
    raise SystemExit(f'{K}: nicht gefunden: {ph}')
sh=[];i=0
for s in C['shots']:
    j=finde(s['ab'],i);assert j>=i;i=j;s=dict(s);s['a']=0 if not sh else round(max(0,w[j][1]-.06),3)
    if sh:sh[-1]['b']=s['a']
    if 'anker' in s:ph,z=s.pop('anker');s['von']=round(z-(w[finde(ph,j)][1]-s['a'])*s.get('tempo',1),3);assert s['von']>=0
    s['snd']=[[q[0],round(q[1] if not isinstance(q[1],str) else w[finde(q[1],j)][1]-s['a'],3),*q[2:]] for q in s.get('snd',[])]
    sh.append(s)
sh[-1]['b']=total
for i in range(len(sh)-2,0,-1):
    f=.8-(sh[i]['b']-sh[i]['a'])
    if f>0:sh[i]['a']=round(sh[i]['a']-f,3);sh[i-1]['b']=sh[i]['a']
[s.pop('ab') for s in sh]
ende=w[finde('Die ganze',i)][1]
# Untertitel in kurzen Gruppen, hoechstens 2 Zeilen
g=[];c=[]
for q in w:
    L=len(' '.join(x[0] for x in c+[q]))
    if c and (L>26 or len(c)>=4 or q[1]-c[-1][2]>.35):g.append(c);c=[]
    c.append(q)
    if q[0][-1] in '.?!:,' and (q[0][-1]!=',' or len(c)>=3):g.append(c);c=[]
if c:g.append(c)
G=[]
for i,c in enumerate(g):
    b=g[i+1][0][1]-.03 if i+1<len(g) else total;b=min(b,c[-1][2]+.5);c=[[x[0],round(x[1],3),round(x[2],3),round(c[j+1][1]-.03 if j+1<len(c) else x[2]+.15,3)] for j,x in enumerate(c)]
    t=' '.join(x[0] for x in c);z=[c]
    if len(t)>14 and len(c)>1:
        k=min(range(1,len(c)),key=lambda k:abs(len(' '.join(x[0] for x in c[:k]))-len(' '.join(x[0] for x in c[k:]))));z=[c[:k],c[k:]]
    G.append(dict(a=round(c[0][1]-.05,3),b=round(b,3),zeilen=z))
P=dict(key=K,film=C['film'],titel=C['titel'],haken=C['haken'],hakenBis=min(3.6,sh[2]['a']) if K!='x' else 3,ende=round(ende-.03,3),total=total,shots=sh,gruppen=G,quellen=json.load(open(C['film']+'/bilder/quellen.json')),worte=w)
json.dump(P,open(D+'/plan.json','w'),ensure_ascii=False);d=[s['b']-s['a'] for s in sh];print(K,round(len(a)/SR,1),'->',total,'s',len(sh),'Schnitte, laengster',round(max(d),2),'kuerzester',round(min(d),2),'Ende ab',P['ende'],'Haken bis',P['hakenBis'])
