"""Wortzeiten selbst ausrichten, wenn die Statusdatei keine 'words' enthält:
LAUTMODELL=… python3 engine/wortzeiten.py status.json  -> ergänzt je Eintrag in media[] 'words' (Start/Ende je Wort, Regieangaben ausgelassen)."""
import sys,os,re,json,subprocess
sys.argv,ARG=[sys.argv[0]],sys.argv[1:]
import numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lautzeiten.py')).read().split('def eins(i):')[0].replace('__file__','"'+os.path.abspath(__file__)+'"'))
st=json.load(open(ARG[0]))
for m in st['media']:
    if m.get('words'):continue
    f='/tmp/wz.mp3';subprocess.run(['curl','-sS','-f','-m','90','-o',f,m['url']],check=True)
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout,'<f4');x=(a-a.mean())/(a.std()+1e-7)
    L=S.run(None,{S.get_inputs()[0].name:x[None].astype(np.float32),**({S.get_inputs()[1].name:np.ones((1,len(x)),np.int64)} if len(S.get_inputs())>1 else {})})[0][0].astype(np.float64);L-=np.logaddexp.reduce(L,1,keepdims=True);dt=len(x)/16000/len(L)
    W_=re.sub(r'\[[^\]]*\]',' ',m['prompt']).split();ziel=[TR];wo=[-1]
    for n,w in enumerate(W_):
        for c in w.lower():
            if c in V and V[c] not in(TR,LEER):ziel.append(V[c]);wo.append(n)
        ziel.append(TR);wo.append(-1)
    P,g=ausrichten(L,ziel);t0={};t1={}
    for t,s in enumerate(P):
        if s%2:
            n=wo[s//2]
            if n>=0:t0.setdefault(n,t);t1[n]=t
    for n in range(len(W_)):  # Wort ohne Buchstaben (einzelnes „…“): hängt ohne eigene Länge am Wort davor
        if n not in t0:t0[n]=t1[n]=t1.get(n-1,0)+1
    m['words']=[{'text':w,'type':'word','start':round(max(0,t0[n]*dt-.02),3),'end':round((t1[n]+1)*dt+.05,3)} for n,w in enumerate(W_)]
    for p,q in zip(m['words'],m['words'][1:]):p['end']=min(p['end'],q['start'])
    lang=[(p['text'],round(q['start']-p['end'],2)) for p,q in zip(m['words'],m['words'][1:]) if q['start']-p['end']>.5]
    print(m['prompt'][:30],'Güte',round(g,3),'Ende',m['words'][-1]['end'],'von',m.get('duration_secs'),'Pausen>0,5:',len(lang),round(sum(x[1]-.4 for x in lang),1),lang[:8])
json.dump(st,open(ARG[0],'w'),ensure_ascii=False)
