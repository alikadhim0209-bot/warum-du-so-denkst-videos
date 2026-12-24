"""CC0-Körper (MakeHuman hm08 / MPFB2) + 52 Mimik-Regler + Skelett -> daten/mensch/koerper.bin.gz
Aufruf: python3 koerper.py      Einheiten im Paket: Dezimeter wie im Original, y oben, Blick +z, links = +x."""
import glob,gzip,json,re,numpy as np
from PIL import Image
from gemeinsam import *
Image.MAX_IMAGE_PIXELS=None
V=[];VT=[];F=[];FT=[];GR=[];g=None;GN=[]
for l in open(f'{MPFB}/3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt': VT.append([float(x) for x in p[1:3]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f' and not g.startswith('joint') and g!='helper-genital':
        c=[q.split('/') for q in p[1:]]; assert len(c) in(3,4)
        if len(c)==3: c=c+[c[2]]
        if g not in GN: GN.append(g)
        F.append([int(q[0])-1 for q in c]); FT.append([int(q[1])-1 for q in c]); GR.append(GN.index(g))
V=np.array(V,np.float32);VT=np.array(VT,np.float32);F=np.array(F);FT=np.array(FT);GR=np.array(GR); N=len(V)
P=Paket(quelle='MakeHuman base mesh hm08 / MPFB2 / faceunits01, CC0',punkte=N,gruppen=GN)
P.feld('pos',V); P.feld('quads',F.astype(np.uint16)); P.feld('quadGruppe',GR.astype(np.uint8)); P.feld('uv',(np.clip(VT,0,1)*65535).round().astype(np.uint16)); P.feld('quadUV',FT.astype(np.uint16))
# ---- Masken je Punkt (aus den UV-Masken abgetastet)
uvv=np.zeros((N,2));cnt=np.zeros(N)
MASK=['lips','ears','eyelids','face','fingernails','toenails','inside-mouth']
W=[]
for m in MASK:
    im=np.asarray(Image.open(f'{MPFB}/textures/mpfb_{m}.jpg').convert('L'),np.float32)/255; h,w=im.shape
    a=np.zeros(N);n=np.zeros(N)
    u=VT[FT.ravel()]; x=np.clip((u[:,0]*w).astype(int),0,w-1);y=np.clip(((1-u[:,1])*h).astype(int),0,h-1); val=im[y,x]
    # nur Körperflächen
    ok=np.repeat(GR==GN.index('body'),4); np.add.at(a,F.ravel()[ok],val[ok]); np.add.at(n,F.ravel()[ok],1); a/=np.maximum(n,1); W.append((a*255).round().astype(np.uint8)); print(m,(a>.5).sum())
P.meta['maskenNamen']=MASK; P.feld('masken',np.stack(W,0))
# ---- Skelett: 163 Knochen -> handliche Kette. Name: (Elter, Ursprung, zusammengefasste Originalknochen)
vg=json.load(open(f'{MPFB}/mesh_metadata/basemesh_vertex_groups.json')); rig=json.load(open(f'{MPFB}/rigs/standard/rig.default.json')); wt=json.load(open(f'{MPFB}/rigs/standard/weights.default.json'))['weights']
G=[('huefte',None,'joint-pelvis',['root','spine05','pelvis.L','pelvis.R']),('bauch','huefte','joint-spine-4',['spine04']),('bauch2','bauch','joint-spine-3',['spine03']),('brust1','bauch2','joint-spine-2',['spine02','breast.L','breast.R']),('brust','brust1','joint-spine-1',['spine01']),
   ('hals','brust','joint-neck',['neck01']),('hals2','hals','@neck02',['neck02','neck03']),('kopf','hals2','joint-head',['head']+[k for k in rig if re.match('jaw|tongue|eye|oris|levator|orbicularis|oculi|risorius|temporalis|special',k)])]
FN=['dau','zei','mit','rin','kle']
for n,s in(('l','L'),('r','R')):
    j=f'joint-{n}-'
    G+=[(f'sb_{n}','brust',j+'clavicle',[f'clavicle.{s}']),(f'sg_{n}',f'sb_{n}',j+'scapula',[f'shoulder01.{s}']),
        (f'oa_{n}',f'sg_{n}',j+'shoulder',[]),*[(f'oa{i}_{n}',f'oa_{n}',j+'shoulder',[f'upperarm01.{s}',f'upperarm02.{s}'] if i==0 else []) for i in range(3)],
        (f'ua_{n}',f'oa_{n}',j+'elbow',[]),*[(f'ua{i}_{n}',f'ua_{n}',j+'elbow',[f'lowerarm01.{s}',f'lowerarm02.{s}'] if i==0 else []) for i in range(3)],
        (f'ha_{n}',f'ua_{n}',j+'hand',[f'wrist.{s}']+[f'metacarpal{i}.{s}' for i in range(1,5)])]
    for q,fn in enumerate(FN):
        for i in(1,2,3): G.append((f'{fn}{i}_{n}',f'{fn}{i-1}_{n}' if i>1 else f'ha_{n}',f'{j}finger-{q+1}-{i}',[f'finger{q+1}-{i}.{s}']))
    G+=[(f'os_{n}','huefte',j+'upper-leg',[]),*[(f'os{i}_{n}',f'os_{n}',j+'upper-leg',[f'upperleg01.{s}',f'upperleg02.{s}'] if i==0 else []) for i in range(3)],
        (f'us_{n}',f'os_{n}',j+'knee',[f'lowerleg01.{s}',f'lowerleg02.{s}']),(f'fu_{n}',f'us_{n}',j+'ankle',[f'foot.{s}']),(f'ze_{n}',f'fu_{n}',j+'toe-2-1',[k for k in rig if re.match(r'toe\d-\d\.'+s,k)])]
idx={b[0]:i for i,b in enumerate(G)}
used=set(sum((b[3] for b in G),[])); print('nicht zugeordnet:',[k for k in rig if k not in used])
D=np.zeros((N,len(G)))
for i,b in enumerate(G):
    for k in b[3]:
        for v,w in wt.get(k,[]): D[v,i]+=w
# Verdrehung über Unter-/Oberarm und Oberschenkel verteilen: Hutfunktionen entlang des Knochens
J=lambda n:V[vg[n][0][0]:vg[n][0][1]+1].mean(0)
for n in 'lr':
    for a,e0,e1 in(('oa','shoulder','elbow'),('ua','elbow','hand'),('os','upper-leg','knee')):
        A,B=J(f'joint-{n}-{e0}'),J(f'joint-{n}-{e1}'); d=B-A; t=np.clip(((V-A)@d)/(d@d),0,1); t=np.clip((t-.08)/.84,0,1)*2; w=D[:,idx[f'{a}0_{n}']].copy()
        for i in range(3): D[:,idx[f'{a}{i}_{n}']]=w*np.clip(1-abs(t-i),0,1)
s=D.sum(1); print('ohne Gewicht:',(s<.5).sum(), np.where(s<.5)[0][[0,-1]] if (s<.5).any() else ''); D[s<1e-6,idx['huefte']]=1
o=np.argsort(-D,1)[:,:4]; w=np.take_along_axis(D,o,1); w/=w.sum(1,keepdims=True)
P.feld('skinIndex',o.astype(np.uint8)); P.feld('skinWeight',(w*65535).round().astype(np.uint16))
def ref(x):  # Ursprung als Punktliste (Mittelwert)
    if x.startswith('@'):
        h=rig[x[1:]]['head']; print(x,h['strategy'],{k:v for k,v in h.items() if k!='default_position'})
        return [h['vertex_index']] if 'vertex_index' in h else h['vertex_indices']
    a,b=vg[x][0]; return list(range(a,b+1))
P.meta['knochen']=[[b[0],idx[b[1]] if b[1] else -1,ref(b[2])[0],len(ref(b[2]))] if not b[2].startswith('@') else [b[0],idx[b[1]],ref(b[2])] for b in G]
P.meta['gelenke']={k[6:]:vg[k][0] for k in vg if k.startswith('joint-')}
# ---- Verformungen, sparsam
names=[];off=[0];I=[];Q8=[];Q16=[];sk=[];art=[]
def ziel(name,f):
    o=gzip.open(f,'rt') if f.endswith('gz') else open(f); a=[l.split() for l in o if l.strip() and l[0]!='#']
    i=np.array([int(x[0]) for x in a]); d=np.array([[float(q) for q in x[1:4]] for x in a]).reshape(-1,3)
    keep=(abs(d).max(1)>5e-4) if len(i) else np.zeros(0,bool); i=i[keep]; d=d[keep]
    if len(i): u=np.argsort(i,kind='stable'); i,d=i[u],d[u]
    m=abs(d).max() if len(i) else 1.
    k8=m<.26; names.append(name); I.append(i); off.append(off[-1]+len(i))
    if k8: art.append(8);sk.append(m/127);Q8.append((d/m*127).round().astype(np.int8))
    else: art.append(16);sk.append(m/32767);Q16.append((d/m*32767).round().astype(np.int16))
nm=lambda f:os.path.basename(f).split('.target')[0]
T=f'{MPFB}/targets'
for d in ['cheek','chin','ears','eyebrows','eyes','forehead','head','mouth','nose','neck','asym','arms','feet','hands','hip','legs','stomach','torso','buttocks','pelvis']:
    for f in sorted(glob.glob(f'{T}/{d}/*.target.gz')): ziel(f'{d}/{nm(f)}',f)
for f in sorted(glob.glob(f'{T}/breast/breast-*.gz'))+sorted(f for f in glob.glob(f'{T}/breast/female-*-averagemuscle-averageweight-*cup-averagefirmness*') if '-child' in f or '-young' in f or '-old' in f): ziel(f'breast/{nm(f)}',f)
for f in sorted(glob.glob(f'{T}/macrodetails/*.target.gz')): ziel(f'makro/{nm(f)}',f)
for f in sorted(glob.glob(f'{MIMIK}/*.target')): ziel(f'mimik/{nm(f)}',f)
P.meta['ziele']=names; P.meta['zielBits']=art; P.meta['zielSkala']=[float(f'{x:.7g}') for x in sk]
P.feld('zielAb',np.array(off,np.uint32)); P.feld('zielIndex',np.concatenate(I).astype(np.uint16)); P.feld('d8',np.concatenate(Q8).ravel()); P.feld('d16',np.concatenate(Q16).ravel())
print(len(names),'Ziele',off[-1],'Einträge'); P.schreiben(f'{ZIEL}/koerper.bin.gz')
