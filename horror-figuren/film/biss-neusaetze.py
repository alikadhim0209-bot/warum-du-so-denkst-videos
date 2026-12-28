# Setzt die drei am 28.12. neu gesprochenen Saetze ein: python3 film/biss-neusaetze.py <Build alt (nur lesen)> <Build neu>. Danach film/ton-biss.py und film/schreckton.py
import json,os,sys,subprocess,numpy as np,soundfile as sf
V,B=sys.argv[1:3];SR=48000;N3=os.path.dirname(os.path.abspath(__file__))+'/stimme/biss-neu-'
F={'romy':'equalizer=f=900:t=q:w=.7:g=3,highshelf=f=5000:g=-5','levin':'anull'}
l=lambda n:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',N3+n+'.mp3','-af',F[n],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
q={n:l(n) for n in F};p=json.load(open(V+'/plan.json'));sp={n:sf.read(f'{V}/spur_{n}.wav')[0] for n in F};Z=p['zeilen']
# Stuecke: Zeile, Person, alter Bereich, Quelle von/bis, neuer Anfang, Woerter (Index: Quelle a,b)
T=[('R2','romy',(42.55,43.62),(.09,.96),42.60,{0:(.15,.36),1:(.37,.82)}),
   ('R2','romy',(43.66,44.60),(1.38,2.28),43.72,{2:(1.43,1.62),3:(1.62,2.05)}),
   ('R3','romy',(60.25,61.00),(3.41,4.06),60.40,{0:(3.45,3.90)}),
   ('R3','romy',(61.03,62.35),(4.42,5.70),61.08,{1:(4.45,4.70),2:(4.70,4.84),3:(4.84,5.08),4:(5.08,5.54)}),
   ('L10','levin',(90.20,90.98),(1.47,2.16),90.29,{0:(1.49,2.02)})]
top=lambda s:np.sqrt(np.mean(np.sort(s**2)[-len(s)//2:]))
rms={}
for k,n in(('R2','romy'),('R3','romy'),('L10','levin')):
    z=[t for t in T if t[0]==k];rms[k]=top(np.concatenate([sp[n][int(t[2][0]*SR):int(t[2][1]*SR)] for t in z]))/top(np.concatenate([q[n][int(t[3][0]*SR):int(t[3][1]*SR)] for t in z]))
    if k=='L10':   # an den Rest des Satzes angleichen
        r=sp[n][int(91.0*SR):int(92.25*SR)];rms[k]=.95*top(r)/top(q[n][int(1.47*SR):int(2.16*SR)])
for k,n,(a,b),(u,v),t,W in T:
    s=q[n][int(u*SR):int(v*SR)]*rms[k];s=np.tanh(s*1.15)/1.15;f=int(.012*SR);g=int(.05*SR);s[:f]*=np.linspace(0,1,f);s[-g:]*=np.linspace(1,0,g)
    y=sp[n];i,j=int(a*SR),int(b*SR);e=480;y[i:i+e]*=np.linspace(1,0,e);y[j-e:j]*=np.linspace(0,1,e);y[i+e:j-e]=0;o=int(t*SR);y[o:o+len(s)]+=s
    print(k,'neu',round(t,2),round(t+v-u,2),'Pegel x%.2f Spitze %.2f'%(rms[k],abs(s).max()))
    for w,(c,d) in W.items():
        w=Z[k]['w'][w];c+=t-u;d+=t-u;P=w['p'];x0,x1=P[0][1],P[-1][2]
        if w['t']=='Bitte.':
            for r,(aa,bb) in zip(P,((1.48,1.52),(1.52,1.69),(1.69,1.77),(1.77,2.02))): r[1],r[2]=round(aa+t-u,3),round(bb+t-u,3);r[3]=[.4,.95,.5,.8][P.index(r)]
        else:
            for r in P: r[1],r[2]=[round(c+(m-x0)/(x1-x0)*(d-c),3) for m in r[1:3]];r[3]=max(r[3],.55)
        w['a'],w['b']=round(c,3),round(d,3);print('  ',w['t'],w['a'],w['b'])
wo=lambda k,i:Z[k]['w'][i]
for x in p['unter']:
    if x['wer']=='romy' and x['t']=='Ihr Arm.': x['a']=wo('R2',2)['a']
    if x['wer']=='romy' and x['t']=='Leise.': x['a']=wo('R3',0)['a'];x['b']=wo('R3',1)['a']
    if x['t']=='Guck auf ihre Arme.': x['a']=wo('R3',1)['a']
    if x['t']=='Bitte.': x['a']=wo('L10',0)['a']
    if x['wer']=='romy' and 40<x['a']<63 or 89<x['a']<93: print(x)
VOK={'a':(1,0),'ä':(.85,.2),'e':(.5,.35),'i':(.28,.6),'o':(.72,0),'ö':(.55,0),'u':(.36,0),'ü':(.33,0),'y':(.3,.3),'m':(0,0),'b':(0,0),'p':(0,0),'f':(.1,.3),'w':(.12,.3),'v':(.1,.3)}
for k,n in(('R2','romy'),('R3','romy'),('L10','levin')):
    z=Z[k];N=len(z['offen']);fp=p['fps'];t=z['a'];s=sp[n];o=np.zeros(N);za=np.zeros(N);env=np.array([np.sqrt((s[max(0,int((t+i/fp-.03)*SR)):int((t+i/fp+.045)*SR)]**2).mean()+1e-9) for i in range(N)]);env=np.clip(env/.12,0,1.25)
    for w in z['w']:
        ch=[c for c in w['t'].lower() if c.isalpha()]
        for i in range(N):
            u=(i/fp+t-w['a'])/max(w['b']-w['a'],.05)
            if 0<=u<1 and ch:o[i],za[i]=VOK.get(ch[int(u*len(ch))],(.26,.18))
    g=lambda x:np.convolve(np.pad(x,1,'edge'),[.22,.56,.22],'valid');z['offen']=[round(float(x),2) for x in np.clip(g(o)*(.35+.75*env)*(env>.06),0,1.1)];z['zaehne']=[round(float(x),2) for x in g(za)*np.clip(env,0,1)]
for n in sp: sf.write(f'{B}/spur_{n}.wav',sp[n],SR)
json.dump(p,open(B+'/plan.json','w'),ensure_ascii=False)
