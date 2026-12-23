import json,re,subprocess,os,numpy as np
import sys;D=sys.argv[1];SID=sys.argv[2].split(",")
M={}
for l in open('/root/.claude/projects/-home-user/817d2880-6f57-591d-a738-935e1cd6ecbb.jsonl'):
    if 'creative_get_flow' not in l and 'master_url' not in l: continue
    try:d=json.loads(l)
    except:continue
    c=(d.get('message') or {}).get('content')
    for x in c if isinstance(c,list) else []:
        if x.get('type')!='tool_result':continue
        t=x.get('content');t=t if isinstance(t,str) else ''.join(y.get('text','') for y in t or [])
        try:j=json.loads(t)
        except:continue
        for m in j.get('media',[]):
            for i,s in enumerate(SID):
                if s in m['url']:
                    o=M.setdefault(i,{});o.update(url=m['url'],prompt=m['prompt'],dur=m['duration_secs'])
                    if m.get('words'):o['words']=m['words']
assert len(M)==len(SID),sorted(M)
SR=16000
def ali(i):
    f=f'{D}/stimme/{i+1}.mp3'
    if not os.path.exists(f):subprocess.run(['curl','-sSf','-m','60','-o',f,M[i]['url']],check=True)
    a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ar',str(SR),'-ac','1','-f','f32le','-']),np.float32);H=160;n=len(a)//H;e=20*np.log10(np.sqrt((a[:n*H].reshape(n,H)**2).mean(1))+1e-7)
    e=np.convolve(e,np.ones(3)/3,'same');th=np.percentile(e,90)-32;v=e>th
    S=[];k=0
    while k<n:
        if not v[k]:
            j=k
            while j<n and not v[j]:j+=1
            if j-k>=9:S.append((k,j))
            k=j
        else:k+=1
    st=next((b for a_,b in S if a_==0),0);en=next((a_ for a_,b in S if b>=n),n);S=[s for s in S if s[0]>st and s[1]<en]
    W=re.sub(r'\[[^\]]*\]',' ',M[i]['prompt']).split();G=[];c=[]
    for w in W:
        c.append(w)
        if re.search(r'[.?!:][“"]?$',w):G.append(c);c=[]
    if c:G.append(c)
    L=np.array([sum(len(w)+.6 for w in g) for g in G],float);cv=np.concatenate([[0],np.cumsum(v)]).astype(float)
    B=[(st,st)]+S+[(en,en)];m=len(B);rate=(cv[en]-cv[st])/L.sum();E=np.full((len(G)+1,m),1e18);P=np.zeros((len(G)+1,m),int);E[0,0]=0
    for g in range(1,len(G)+1):
        for b in range(g,m):
            if (b==m-1)!=(g==len(G)):continue
            for q in range(g-1,b):
                if E[g-1,q]>1e17:continue
                d=cv[B[b][0]]-cv[B[q][1]];x=L[g-1]*rate;cost=((d-x)**2)/(x*6)-min(90,B[b][1]-B[b][0])*.22+E[g-1,q]
                if cost<E[g,b]:E[g,b]=cost;P[g,b]=q
    b=m-1;R=[]
    for g in range(len(G),0,-1):R.append((B[P[g,b]][1],B[b][0]));b=P[g,b]
    R.reverse();o=[]
    for g,(p,q) in zip(G,R):
        tot=cv[q]-cv[p];l=np.array([len(w)+.6 for w in g]);cu=np.concatenate([[0],np.cumsum(l)])/l.sum()*tot+cv[p]
        t=[p+int(np.searchsorted(cv[p:q+1],x-1e-6)) for x in cu];t[0]=p;t[-1]=q
        o+=[[w,round(t[k]/100,2),round(t[k+1]/100,2)] for k,w in enumerate(g)]
    return o
O=[]
for i in range(len(SID)):
    o=ali(i);m=M[i]
    if m.get('words'):
        t=[];tag=False
        for w in m['words']:
            x=w['text']
            if x.startswith('['):tag=True
            if not tag:t.append([x,w['start'],w['end']])
            if x.endswith(']'):tag=False
        assert [a[0] for a in t]==[a[0] for a in o],i;d=np.abs([a[1]-b[1] for a,b in zip(o,t)]);se=[k for k in range(1,len(o)) if o[k-1][0][-1] in '.?!:“'];print(i+1,'Test: Satzanfang max %.2f, Wort p50 %.2f p95 %.2f'%(max(abs(o[k][1]-t[k][1]-0) for k in se),np.median(d),np.percentile(d,95)));o=t
    else:print(i+1,m['dur'],len(o))
    O.append(o)
json.dump(O,open(D+'/stimme/worte.json','w'),ensure_ascii=False)
