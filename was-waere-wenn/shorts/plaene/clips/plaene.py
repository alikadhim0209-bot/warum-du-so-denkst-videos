# aus A<F>.txt + E<F>.json + clips.py die Schnittplaene bauen und pruefen
import json,sys
sys.path.insert(0,'.')
from clips import C,N
k={}; fehler=0
for f,T,z1,z2 in C:
    k[f]=k.get(f,0)+1; n=k[f]
    try: E=json.load(open(f'E{f}.json')); A={int(q[0]):(q[1],[float(v) for v in q[2:]]) for q in (l.split() for l in open(f'A{f}.txt')) if q}
    except FileNotFoundError: continue
    X=[];S=[]
    for i,(s,e) in enumerate(E):
        if not any(e>a+.02 and s<b-.02 for a,b in T): continue
        if i not in A: print('FEHLT',f,n,i); fehler+=1; continue
        m,v=A[i]; cl=lambda x,b:round(min(max(x,b/2),1-b/2),3)
        q={'s':lambda:[s,cl(v[0],.382)],'f':lambda:[s,cl(v[0],.382),cl(v[1],.382)],'w':lambda:[s,{'weit':cl(v[0],.5625)}],'g':lambda:[s,{'ganz':cl(v[0],.75)}],'v':lambda:[s,{'voll':.5}],'z':lambda:[s,{'oben':cl(v[0],.656),'unten':cl(v[1],.656)}]}[m]()
        X.append(q); S.append(s)
    if f==1:   # zwei lange Einstellungen mit Ueberblendungen von Hand geteilt
        Z=[(471.85,'w',.5),(473.13,'g',.48),(476.8,'s',.61),(479.9,'w',.42),(482.43,'s',.4),(484.07,'g',.42),(485.87,'g',.47),(488.03,'g',.42),(490.77,'g',.47),(492.33,'g',.42),(493.83,'g',.48),(494.93,'g',.42),(498.43,'s',.42),(499.27,'s',.58),(501.37,'w',.38)]
        if any(a<=471.833 and b>=505.9 for a,b in T):
            X=[q for q in X if not 471.8<q[0]<505.9]+[[t,{'s':lambda:x,'w':lambda:{'weit':x},'g':lambda:{'ganz':x}}[m]()] for t,m,x in Z]; X.sort(key=lambda q:q[0]); S=sorted([v for v in S if not 471.8<v<505.9]+[q[0] for q in Z])
    letzt=n==N[f]
    # Ab Folge 5: nur Teil 1 bis 3 bauen (N[f]=3), dann steht "VON 3" und beim letzten der Hinweis auf die ganze Folge
    P={'film':f'f{f}.mp4','srt':f'f{f}.srt','titel':[z1,f'*{z2}*'],'teil':f'TEIL {n} VON {N[f]}','schluss':'GANZE FOLGE AUF DEM KANAL' if letzt else f'WEITER GEHT ES IN TEIL {n+1}','text_y':1455,'crf':21,'preset':'veryfast','teile':T,'schnitte':S,'x':X}
    json.dump(P,open(f'plan_f{f}_{n}.json','w'),ensure_ascii=False)
print('Plaene fertig, Luecken:',fehler)
