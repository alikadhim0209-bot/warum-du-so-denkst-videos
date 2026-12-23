# python3 plan.py <ordner> [probe]  : skript.txt + stimme -> plan.json (probe = geschätzte Zeiten ohne Stimme)
# Format skript.txt:
#  ## id | Kapiteltitel oder - | musik(a-d)
#  @szene {json}          (Folgezeilen = gesprochener Text; ^wort = Zeitmarke; {"d":5} ohne Text)
#  ===                    neuer Stimmteil
import sys,json,re,os,subprocess,numpy as np
D=sys.argv[1];PROBE=len(sys.argv)>2;V=1.1;SR=48000;F=25
EI=dict(ein=1,eins=1,zwei=2,drei=3,vier=4,fünf=5,sechs=6,sieben=7,acht=8,neun=9,zehn=10,elf=11,zwölf=12,dreizehn=13,vierzehn=14,fünfzehn=15,sechzehn=16,siebzehn=17,achtzehn=18,neunzehn=19)
ZE=dict(zwanzig=20,dreißig=30,vierzig=40,fünfzig=50,sechzig=60,siebzig=70,achtzig=80,neunzig=90)
def u100(s):
    if s in EI:return EI[s]
    if s in ZE:return ZE[s]
    m=re.fullmatch(r'(ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun)und(\w+)',s)
    return EI[m[1]]+ZE[m[2]] if m and m[2] in ZE else None
def wert(s):
    s=s.lower()
    if s=='':return 0
    if 'tausend' in s:
        a,b=s.split('tausend',1);a=1 if a=='' else wert(a);b=wert(b[3:] if b.startswith('und') and wert(b) is None else b);return None if a is None or b is None else a*1000+b
    if 'hundert' in s:
        a,b=s.split('hundert',1);a=1 if a=='' else u100(a);b=0 if b=='' else u100(b[3:] if b.startswith('und') and u100(b) is None else b);return None if a is None or b is None else a*100+b
    return u100(s)
ORD={'erste':1,'zweite':2,'dritte':3,'vierte':4,'fünfte':5,'sechste':6,'siebte':7,'achte':8,'neunte':9,'zehnte':10,'elfte':11,'zwölfte':12}
def ordi(s):
    s=re.sub(r'n$','',s.lower())
    if s in ORD:return ORD[s]
    if s.endswith('ste'):return wert(s[:-3])
    if s.endswith('te'):return wert(s[:-2])
MO='Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split()
def ziffern(t):
    W=t.split(' ');o=[]
    for i,w in enumerate(W):
        m=re.fullmatch(r'([„(]*)([A-Za-zäöüßÄÖÜ]+)([.,:;!?“)–]*)',w)
        if m:
            nx=re.sub(r'\W','',W[i+1]) if i+1<len(W) else ''
            v=ordi(m[2]) if nx in MO else None
            if v is not None:o.append(f'{m[1]}{v}.{m[3]}');continue
            v=wert(m[2])
            if v is not None and (v>12 or nx in('Uhr',)):
                s=str(v) if v<10000 and not(1000<=v<2100 and 0) else f'{v:,}'.replace(',','.')
                o.append(m[1]+s+m[3]);continue
            m2=re.fullmatch(r'(.*?)(jährig\w*|jährige\w*)',m[2])
            if m2 and wert(m2[1]):o.append(f'{m[1]}{wert(m2[1])}-{m2[2]}{m[3]}');continue
        o.append(w)
    return ' '.join(o)
def lesen():
    K=[];teil=0;cur=None
    for l in open(D+'/skript.txt'):
        l=l.rstrip()
        if not l or l.startswith('//'):continue
        if l=='===':teil+=1;continue
        if l.startswith('## '):
            a=[x.strip() for x in l[3:].split('|')];K.append(dict(id=a[0],t=None if a[1]=='-' else a[1],m=a[2],b=[]));continue
        if l.startswith('@'):
            m=re.match(r'@(\S+)\s*(.*)',l);
            try:p=json.loads(m[2] or '{}')
            except Exception as e:raise SystemExit(f'JSON {l[:120]} {e}')
            K[-1]['b'].append(dict(s=m[1],p=p,x='',teil=teil));continue
        b=K[-1]['b'][-1];b['x']=(b['x']+' '+l).strip();b['teil']=teil
    return K
def rein(x):return re.sub(r'\s+',' ',re.sub(r'\[[^\]]*\]',' ',x)).strip()
def teile(K):
    T={}
    for k in K:
        for i,b in enumerate(k['b']):
            if b['x']:T.setdefault(b['teil'],[]).append(('\n\n' if i==0 else '')+b['x'].replace('^',''))
    return [' '.join(T[t]).strip().replace(' \n\n','\n\n') for t in sorted(T)],sorted(T)
def cues(T):
    C=[]
    for b in T:
        if not b['x']:continue
        A=[];X=b['x']
        for s in re.findall(r'.+?(?:[.!?:]+["“]?(?<!\b[A-Z]\.)(?=\s|$)|$)',X):
            s=s.strip()
            if not s:continue
            l=''
            for c in re.split(r'(?<=,)\s+',s):
                if l and len(l+' '+c)>74:A.append(l);l=c
                else:l=(l+' '+c).strip()
            if l:A.append(l)
        Z=[]
        for a in A:
            n=-(-len(a)//104)
            if n<2:Z.append(a);continue
            l='';lim=len(a)/n+5
            for q in a.split(' '):
                if l and len(l+' '+q)>lim:Z.append(l);l=q
                else:l=(l+' '+q).strip()
            Z.append(l)
        i=0;Q=[]
        for a in Z:
            n=len(a.split());Q.append([b['t']+b['w'][i][0]-.08,b['t']+b['w'][i+n-1][1]+.25,ziffern(a)]);i+=n
        assert i==len(b['w']),X[:60]
        for j in range(len(Q)-1):
            if Q[j+1][0]-Q[j][1]<.5:Q[j][1]=Q[j+1][0]
        C+=Q
    for a,b in zip(C,C[1:]):a[1]=min(a[1],b[0])
    return [[round(a,3),round(b,3),c] for a,b,c in C]
def main():
    K=lesen();P,ti=teile(K);json.dump(P,open(D+'/teile_text.json','w'),ensure_ascii=False,indent=1)
    W=[];Y=[]
    if PROBE:
        for p in P:
            t=.2;o=[]
            for w in rein(p).split():
                d=len(w)*.062+.06;o.append([w,t,t+d]);t+=d+.03+(.45 if w[-1] in '.!?:“' else .2 if w[-1]==',' else 0)
            W.append(o);Y.append(np.zeros(int((t+.2)*SR),np.float32))
    else:
        for i,p in enumerate(json.load(open(D+'/stimme/worte.json'))):
            W.append([[w,a/V,b/V] for w,a,b in p]);y=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f'{D}/stimme/{i+1}.mp3','-af',f'atempo={V}','-ar',str(SR),'-ac','1','-f','f32le','-']),np.float32)
            y=y*(.1/np.sqrt((y[np.abs(y)>.01]**2).mean()));Y.append(np.tanh(y*1.1)/1.1)
        assert len(W)==len(P),(len(W),len(P))
    for i,p in enumerate(P):
        a=rein(p).split();b=[w[0] for w in W[i]]
        if a!=b:
            j=next((j for j in range(min(len(a),len(b))) if a[j]!=b[j]),min(len(a),len(b)));raise SystemExit(f'Text != Stimme Teil {i+1} Wort {j}: {a[j-3:j+4]} / {b[j-3:j+4]}')
    pos=[0]*len(P);T=[];t=0;n=0;VO={};bil=[]
    for k in K:
        if k['t']:n+=1;T.append(dict(s='card',p=dict(n=n,t=k['t']),t=t,d=3.4,k=k['id'],m=k['m'],x='',w=[]));t+=3.4
        sp=[b for b in k['b'] if b['x']]
        for b in k['b']:
            p=dict(b['p']);
            if not b['x']:
                d=p.pop('d');T.append(dict(s=b['s'],p=p,t=t,d=d,k=k['id'],m=k['m'],x='',w=[]));t+=d;continue
            i=ti.index(b['teil']);w=W[i];y=Y[i];tok=rein(b['x']).split();mk=[j for j,q in enumerate(tok) if '^' in q];tok=[q.replace('^','') for q in tok];a=pos[i];e=a+len(tok);pos[i]=e
            assert [q[0] for q in w[a:e]]==tok
            cut=lambda j:0 if j==0 else (len(y)/SR if j>=len(w) else w[j][1]-min(.28,max(0,(w[j][1]-w[j-1][2])*.6)))
            c0=cut(a);c1=cut(e);lead=.35 if b is sp[0] else 0;last=b is sp[-1]
            if last:c1=min(c1,w[e-1][2]+.25 if e<len(w) else c1)
            d=c1-c0+lead+(.7 if last else 0)
            if mk:p['z']=[round(w[a+j][1]-c0+lead,2) for j in mk]
            VO[str(len(T))]=y[int(c0*SR):int(c1*SR)];T.append(dict(s=b['s'],p=p,t=t,d=d,k=k['id'],m=k['m'],x=' '.join(tok),w=[[round(q[1]-c0+lead,2),round(q[2]-c0+lead,2)] for q in w[a:e]],lead=lead));t+=d
    assert all(pos[i]==len(W[i]) for i in range(len(P)))
    # fotos.json: {"beat": "foto" | ["foto","foto"] | {"s":"foto","p":{...}}} = echte Fotos als Hintergrund oder statt der Szene
    fj=json.load(open(D+'/fotos.json')) if os.path.exists(D+'/fotos.json') else {}
    for i,v in fj.items():
        b=T[int(i)]
        if isinstance(v,dict) and 's' in v:z=b['p'].get('z');alt=b['p'];b['s']=v['s'];b['p']=dict(v['p']);b['p'].update({q:alt[q] for q in('amb','snd') if q in alt})
        elif isinstance(v,dict):b['p'].pop('bg',None);b['p'].update(v)
        else:b['p'].pop('bg',None);b['p']['fb']=v
    t=0
    for b in T:
        b['d']=round(b['d']*F)/F;b['t']=round(t,3);t+=b['d'];p=b['p']
        for q in('f','fb','k'):
            for u in (p[q] if isinstance(p.get(q),list) else [p.get(q)]):
                if (q!='f' or b['s'] in('foto','akte')) and isinstance(u,str) and u not in bil:bil.append(u)
        for q in p.get('bilder',[]):
            if q not in bil:bil.append(q)
    Q=json.load(open(D+'/bilder/quellen.json')) if os.path.exists(D+'/bilder/quellen.json') else {}
    fehl=[q for q in bil if not os.path.exists(f'{D}/bilder/{q}.jpg')]
    if fehl:print('FEHLENDE BILDER',fehl)
    json.dump(dict(T=T,total=round(t,3),FPS=F,kapitel=n,cues=cues(T),bilder=bil,quellen=Q),open(D+'/plan.json','w'),ensure_ascii=False)
    if not PROBE:np.savez(D+'/stimme/vo.npz',**VO)
    d3=sum(b['d'] for b in T if b['s']=='3d' or 'bg' in b['p'])
    print(round(t,1),'s',round(t/60,1),'min',len(T),'Beats | 3D %.0f%%'%(100*d3/t),'| Zeichen Stimme',sum(map(len,P)),'Teile',[len(p) for p in P])
    if any(len(p)>4900 for p in P):print('TEIL ZU LANG')
    for i,b in enumerate(T):print(i,b['s'],(b['p'].get('f') or b['p'].get('t') or '') if not isinstance(b['p'].get('t'),list) else b['p']['t'][0],b['p'].get('m') or '',round(b['d'],1),end=' | ')
    print()
if __name__=='__main__':main()
