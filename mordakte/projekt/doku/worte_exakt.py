# python3 -I worte_exakt.py <status.json> <film>... : exakte Wortzeiten aus creative_transcribe_audio (kostet rund 200 Credits pro Minute Ton, nicht mehr benutzen) -> stimme/worte.json, prueft gesprochene Regie-Woerter
import json,sys,subprocess,re,numpy as np
X=[t for t in json.load(open(sys.argv[1]))['transcripts']]
for d in sys.argv[2:]:
    P=json.load(open(d+'/teile_text.json'));O=[];alt=json.load(open(d+'/stimme/worte.json'))
    for i,p in enumerate(P):
        k=re.sub(r'\s+',' ',p)[:300];t=[x for x in X if re.sub(r'\s+',' ',x['text']).startswith(k)];assert len(t)==1,(d,i,len(t));w=t[0]['words']
        a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f'{d}/stimme/{i+1}.mp3','-ar','16000','-ac','1','-f','f32le','-']),np.float32)
        lv=lambda s,e:20*np.log10(np.sqrt((a[int(s*16000):max(int(s*16000)+160,int(e*16000))]**2).mean())+1e-7)
        o=[];tag=None;mx=[]
        for q in w:
            x=q['text']
            if x.startswith('['):tag=[x,q['start']]
            if tag is None:o.append([x,q['start'],q['end']])
            elif x.endswith(']'):
                L=q['end']-tag[1];mx.append(L)
                n=1e9
                if L>.45 and lv(tag[1],q['end'])>-45:print('  Regie lang?',d,i+1,tag[0],x,round(tag[1],2),round(L,2),round(lv(tag[1],q['end'])),'dB')
                tag=None
        u=re.sub(r'\[[^\]]*\]',' ',p).split();assert [z[0] for z in o]==u,(d,i,next((g for g in zip([z[0] for z in o],u) if g[0]!=g[1]),None),len(o),len(u))
        D=[abs(m[1]-n[1]) for m,n in zip(alt[i],o)];print(d,i+1,'Wörter',len(o),'Ende',o[-1][2],'von',round(len(a)/16000,2),'| Abweichung alt p50 %.2f p95 %.2f max %.2f'%(np.median(D),np.percentile(D,95),max(D)),'| Regie max',round(max(mx),2));O.append(o)
    json.dump(O,open(d+'/stimme/worte.json','w'),ensure_ascii=False)
