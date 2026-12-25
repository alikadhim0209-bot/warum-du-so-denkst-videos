# waehlt aus zwei Aufnahmen die lebendigere: laedt beide, misst Tonhoehen-Spanne und Lautstaerke-Dynamik, prueft ob Regie-Woerter mitgesprochen wurden
import json,subprocess,os,numpy as np
import glob,re,sys
FL=json.load(open('kurz/flows.json'));N={k:v['ses'] for k,v in FL.items() if not sys.argv[1:] or k in sys.argv[1:]}
for k in N:
    os.makedirs('kurz/'+k,exist_ok=True);json.dump(dict(text=FL[k]['text'],words=[dict(text=w) for w in re.sub(r'\[[^\]]*\]',' ',FL[k]['text']).split()]),open(f'kurz/{k}/roh.json','w'),ensure_ascii=False)
al={s:k for k,v in N.items() for s in v};M={}
def objs(x):
    if isinstance(x,dict):
        if x.get('words') and x.get('url'):yield x
        for v in x.values():yield from objs(v)
    elif isinstance(x,list):
        for v in x:yield from objs(v)
    elif isinstance(x,str) and '"words"' in x:
        try:yield from objs(json.loads(x))
        except ValueError:pass
R0='/root/.claude/projects/-home-user/817d2880-6f57-591d-a738-935e1cd6ecbb'
for l in (l for p in [R0+'.jsonl',*glob.glob(R0+'/subagents/*.jsonl'),*glob.glob(R0+'/tool-results/*')] for l in open(p,errors='ignore')):
    if not any(s in l for s in al):continue
    
    try:dl=json.loads(l)
    except ValueError:continue
    for m in objs(dl):
        for s in al:
            if s in m['url']:M[s]=m
def ana(x,sr=16000):
    f=[];L=[]
    for i in range(0,len(x)-1024,320):
        q=x[i:i+1024];L.append(20*np.log10(np.sqrt((q**2).mean())+1e-7));q=q-q.mean();c=np.fft.irfft(np.abs(np.fft.rfft(q*np.hanning(1024),4096))**2);c/=c[0]+1e-12;a,b=sr//320,sr//60;k=a+c[a:b].argmax();f.append(sr/k if c[k]>.55 else 0)
    return np.array(f),np.array(L)
W={}
for k,ss in N.items():
    for j,s in enumerate(ss):
        m=M.get(s)
        if not m:print(k,j,'fehlt');continue
        d=f'kurz/{k}';p=f'{d}/v{j}.mp3'
        if not os.path.exists(p):subprocess.run(['curl','-sSf','-m','60','-o',p,m['url']],check=True)
        json.dump(m,open(f'{d}/v{j}.json','w'),ensure_ascii=False)
        x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-ar','16000','-ac','1','-f','f32le','-']),np.float32);f,L=ana(x);v=f>0;st=12*np.log2(f[v]/np.median(f[v]));g=np.percentile(L,90)
        sz=[];c=[]
        for w in m['words']:
            if w['text'][0]=='[' or w['text'][-1]==']' or w['text'] in('leaning',):continue
            c.append(w)
            if w['text'][-1] in '.!?:':sz.append(c);c=[]
        md=[]
        for c in sz:
            a,b=int(c[0]['start']*50),int(c[-1]['end']*50);q=f[a:b];q=q[q>0]
            if len(q)>8:md.append(12*np.log2(np.median(q)/np.median(f[v])))
        tag=[(w['text'],round(w['start'],1)) for w in m['words'] if (w['text'][0]=='[' or w['text'][-1]==']') and w['end']-w['start']>.25 and (L[int(w['start']*50)+5:int(w['end']*50)-5]>g-14).mean()>.5]
        print(k,j,round(len(x)/16000,1),'s Streuung',round(st.std(),2),'| Satz-Tonhoehen',round(np.std(md),2),'| Laut-Spanne',round(np.percentile(L[v],90)-np.percentile(L[v],15),1),'dB | Regie hoerbar?',tag)
        W.setdefault(k,[]).append((round(st.std()+np.std(md)*.6+(np.percentile(L[v],90)-np.percentile(L[v],15))*.08-len(tag)*2,2),j))
V=json.load(open('kurz/wahl.json')) if os.path.exists('kurz/wahl.json') else {}
V.update({k:max(x)[1] for k,x in W.items()});json.dump(V,open('kurz/wahl.json','w'));print(V)
