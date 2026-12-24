"""stimme_el.py FOLGE AUFNAHME [TEMPO]: ElevenLabs-Aufnahme -> Sprecherspur, Zeitbruecke, Untertitel der deutschen Fassung.
Schneidet die Aufnahme an den Wortzeiten in Saetze, strafft Pausen, zieht jeden Satz leicht an (rubberband, Stimmlage bleibt) und legt alles wie stimme_de.py ab."""
import sys,json,re,subprocess,numpy as np,soundfile as sf
D='/tmp/claude-0/s/368286664060/scratchpad'; sys.path[:0]=[D+'/de']
import stimme as ST; from texte import T
k,auf=sys.argv[1:3]; TEMPO=float(sys.argv[3]) if len(sys.argv)>3 else 1.2; SR=48000; PAUSE=.12; INNEN=.16
x,_=sf.read(auf+'.wav'); W=[w for w in json.load(open(auf+'.woerter.json')) if w.get('type','word')=='word' and not re.fullmatch(r'\[.*\]?|.*\]',w['text'].strip())]
rein=lambda s:re.sub(r'[^a-z0-9äöüß]','',s.lower()); S=T[k]; soll=[(i,w) for i,s in enumerate(S) for w in ' '.join(b for _,b in s).split()]
ist=[rein(w['text']) for w in W]; assert ist==[rein(w) for _,w in soll],[(a,b) for a,b in zip(ist,[rein(w) for _,w in soll]) if a!=b][:5] or (len(ist),len(soll))
h=np.sqrt(np.convolve(x*x,np.ones(480)/480,'same')); leise=np.percentile(h[h>1e-5],60)*.06
ANF=set(np.cumsum([0]+[sum(len(b.split()) for _,b in t) for t in S]).tolist())
kn=0
for q,w in enumerate(W):  # Stille am Wortanfang gehoert zur Pause, nicht zum Wort
    i,j=int(w['start']*SR),int(w['end']*SR); st=h[i:j]<leise; erste=q in ANF
    if j-i<2400: continue
    z=np.flatnonzero(np.diff(np.r_[0,st.astype(int),0])); lue=[(a,b) for a,b in zip(z[::2],z[1::2]) if (b-a)/SR>(.04 if erste else .1) and b<(j-i)*.85]
    if lue: w['start']=(i+lue[-1][1])/SR-.01; kn+=1
print('   Wortanfaenge berichtigt:',kn)
Z=json.load(open(f'{D}/f/src/{k}.zeit.json')); ZW=Z['woerter']; t=0.; spur=[]; WD=[]; A=[(0.,0.)]; tab=[]; wi=0; n0=0; tempi=[]
def rand(a,b,vor):  # stillste Stelle zwischen zwei Zeiten
    i,j=int(a*SR),max(int(a*SR)+1,int(b*SR)); return a if j-i<240 else (i+int(np.argmin(h[i:j])))/SR
def zieh(y,r):
    if abs(r-1)<.01: return y
    p=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={r}','-f','f32le','-'],input=y.astype(np.float32).tobytes(),capture_output=True); assert p.returncode==0,p.stderr
    return np.frombuffer(p.stdout,np.float32).astype(float)
for i,s in enumerate(S):
    n=sum(len(b.split()) for _,b in s); G=[dict(w) for w in W[n0:n0+n]]; vor=W[n0-1]['end'] if n0 else 0; nach=W[n0+n]['start'] if n0+n<len(W) else len(x)/SR
    a=rand(max(vor,G[0]['start']-.25),max(vor,G[0]['start'])+.01,1); e=rand(G[-1]['end']-.02,max(G[-1]['end'],min(nach,G[-1]['end']+.35)),0)
    ii=np.where(h[int(a*SR):int(e*SR)]>leise)[0]; e=min(e,a+ii[-1]/SR+.05); a=max(a,a+ii[0]/SR-.02)
    # lange Pausen im Satz straffen
    stuecke=[]; karte=[]; p=a; neu=0.
    for q,r in zip(G,G[1:]):
        if r['start']-q['end']>INNEN+.08:
            m1=q['end']+INNEN/2; m2=r['start']-INNEN/2; 
            if h[int(m1*SR):int(m2*SR)].max()<leise*3: stuecke.append((p,m1)); p=m2
    stuecke.append((p,e)); Y=[]; lage=[]
    for u,v in stuecke:
        y=x[int(u*SR):int(v*SR)].copy(); f=min(240,len(y)//4); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); lage.append((u,v,sum(map(len,Y))/SR)); Y.append(y)
    y=np.concatenate(Y); um=lambda z: next((l+min(max(z,u),v)-u for u,v,l in lage if z<=v),len(y)/SR)
    ziel=(Z['saetze'][i]['e']-Z['saetze'][i]['t'])*1.03; r=float(np.clip(len(y)/SR/ziel,TEMPO-.09,TEMPO+.09)); tempi.append(r); y2=zieh(y,r); fak=len(y2)/len(y); f=480; y2[-f:]*=np.linspace(1,0,f); spur.append((t,y2))
    WW=[[um(w['start'])*fak,um(w['end'])*fak,b] for w,b in zip(G,' '.join(b for _,b in s).split())]
    q=[{'t':round(c[0]+t,3),'e':round(c[1]+t,3),'w':c[2],'s':i} for c in WW]; WD+=q; j=0
    for en,de in s:
        ne,nd=len(en.split()),len(de.split()); assert ZW[wi]['w'].strip('".,').lower()==en.split()[0].strip('".,').lower(),(ZW[wi],en)
        A.append((q[j]['t'],ZW[wi]['t'])); tab.append(((ZW[wi+ne-1]['e']-ZW[wi]['t'])/max(.05,q[j+nd-1]['e']-q[j]['t']),de)); wi+=ne; j+=nd
    pe=(Z['saetze'][i+1]['t'] if i+1<len(S) else Z['dauer'])-Z['saetze'][i]['e']; t+=len(y2)/SR+min(pe,PAUSE); n0+=n
dauer=round(np.ceil((t+.35)*30)/30,4); A.append((dauer,Z['dauer'])); X=np.zeros(int(dauer*SR)+SR)
pegel=lambda y:20*np.log10(np.sqrt(np.mean(np.sort(y*y)[len(y)//2:]))+1e-9)
P=[pegel(y) for _,y in spur]; M=np.median(P); spur=[(a,y*10**(np.clip(.9*(M-p),-4,9)/20)) for (a,y),p in zip(spur,P)]; print('   Satzpegel gegen Mitte (dB)',np.round(np.array(P)-M,1).tolist())
for a,y in spur: i=int(a*SR); X[i:i+len(y)]+=y
X=ST.kompakt(X[:int(dauer*SR)],SR); X*=.8/np.abs(X).max(); sf.write(f'{k}.de.stimme.wav',X,SR); B=[A[0]]
for p in A[1:]:
    if p[0]-B[-1][0]>.12 and p[1]-B[-1][1]>.08: B.append((round(p[0],3),round(p[1],3)))
B[-1]=(dauer,Z['dauer']); json.dump({'dauer':dauer,'anker':B},open(f'{k}.de.json','w')); json.dump(WD,open(f'{k}.de.woerter.json','w'),ensure_ascii=False); json.dump(ST.gruppen(WD,dauer),open(f'{k}.de.untertitel.json','w'),ensure_ascii=False,indent=0)
f=[(b[1]-a[1])/(b[0]-a[0]) for a,b in zip(B,B[1:])]; print(k,dauer,'s, Film',Z['dauer'],'|',len(WD),'Woerter',round(len(WD)/dauer,2),'je s | Zug',np.round([min(tempi),np.mean(tempi),max(tempi)],2),'| Tempo der Bilder',np.round(np.percentile(f,[0,10,50,90,100]),2))
for g,d in sorted(tab)[:5]+sorted(tab)[-5:]: print('  ',round(g,2),d)
