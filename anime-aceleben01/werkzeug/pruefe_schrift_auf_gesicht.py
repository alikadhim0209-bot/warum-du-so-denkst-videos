"""Findet Untertitel-Gruppen, die auf einem Gesicht liegen.
Vorher messen (aus anime_tusche_plus/code), 12 Abschnitte zu je 1078 Bildern, je i:
  node render/render.mjs film/aceleben01 --bild A --param "o=q:PREVIEW;mess:A-E-3" --bericht ORDNER/m_i.json --aus ORDNER/mm_i.png
Dann: python3 pruefe_schrift_auf_gesicht.py ORDNER      Abhilfe: utGruppe: { 'Text der Gruppe': 'unten' } in der Szene.
Achtung: Treffer immer im Bild ansehen, auch Figuren außerhalb des sichtbaren Bildes zählen mit."""
import json,glob,collections,sys
S=sys.argv[1]
Y={'oben':1920-425,'mitte':1920-900,'unten':1920-1275}
D=[]
for i in range(12): D+=json.load(open(f'{S}/m_{i}.json')) or []
D.sort(key=lambda d:d['n'])
G=collections.OrderedDict()
def ov(a,b): return max(0,min(a[2],b[2])-max(a[0],b[0]))*max(0,min(a[3],b[3])-max(a[1],b[1]))
for d in D:
    s=d['schrift']
    if not s or not s['woerter']: continue
    G.setdefault(s['nr'],[]).append(d)
print(len(D),'Bilder gemessen,',len(G),'Gruppen')
aus={}
for nr,L in G.items():
    alle=[w for d in L for w in d['schrift']['woerter']]
    ym=(min(w[1] for w in alle)+max(w[3] for w in alle))/2
    # voller Block im letzten Bild
    lage=min(Y,key=lambda k:abs(Y[k]-ym))
    erg={}
    for k in Y:
        schl=[]
        for d in L:
            m=0
            for f in d['figs']:
                g=f.get('gesicht')
                if not g or g[2]-g[0]<90: continue
                g=[max(0,g[0]),max(0,g[1]),min(1080,g[2]),min(1920,g[3])]
                fl=(g[2]-g[0])*(g[3]-g[1])
                if g[2]<=g[0] or g[3]<=g[1]: continue
                m=max(m,sum(ov([w[0],w[1]+Y[k]-Y[lage],w[2],w[3]+Y[k]-Y[lage]],g) for w in d['schrift']['woerter'])/fl)
            schl.append(m)
        erg[k]=(sum(x>0.10 for x in schl)/len(schl), max(schl))
    if erg[lage][0]>0:
        b=min(Y,key=lambda k:(round(erg[k][0],2),round(erg[k][1],2),k!=lage))
        print(nr,L[0]['id'],f"{L[0]['n']}-{L[-1]['n']}",L[0]['schrift']['text'],'|',lage,{k:(round(v[0],2),round(v[1],2)) for k,v in erg.items()},'->',b)
        aus[nr]=(lage,b,L[0]['n'],L[-1]['n'],erg)
json.dump(aus,open(S+'/ausw.json','w'))
