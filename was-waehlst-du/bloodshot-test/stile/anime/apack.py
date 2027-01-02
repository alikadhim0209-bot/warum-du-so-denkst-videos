# Anime-Rohdaten -> target/anime.bin.  apack.py <an> <aus> <licht|kennung> <i,...>
import numpy as np,struct,sys,pickle,math,colorsys
D,aus,mod,L=sys.argv[1],sys.argv[2],sys.argv[3],[int(x) for x in sys.argv[4].split(',')]
ST=pickle.load(open(D+'/stoffe.pkl','rb')); NM=ST['namen']
CA=D+'/karten.pkl'; import os
if os.path.exists(CA): KA,MAPS=pickle.load(open(CA,'rb')); HAAR=dict(Nio_Gesichtshaut=(.107,.03,.034),Gesichtshaut=(.01,.008,.014))
else:
    BI=pickle.load(open(D+'/bilder.pkl','rb')); SR=lambda c: np.where(c>.0031308,1.055*np.maximum(c,1e-6)**(1/2.4)-.055,12.92*c)
    KA=[np.full((4,4,4),255,np.uint8)]; MAPS={}; u8=lambda a: (np.clip(a,0,1)*255+.5).astype(np.uint8)
    HAUT=dict(Nio_Gesichtshaut=(.694,.347,.188),Gesichtshaut=(.716,.381,.202)); HAAR=dict(Nio_Gesichtshaut=(.107,.03,.034),Gesichtshaut=(.01,.008,.014))
    def karte(a): KA.append(a); return len(KA)-1
    for k in HAUT:
        g=BI[k][0][1]; a=g[...,3:4]; c=g[...,:3]*a+SR(np.array(HAUT[k],np.float32))*(1-a); l=1-(BI[k][1][1][...,:1]>.5)*1.
        MAPS[k]=(karte(u8(np.dstack([c,np.ones_like(a)]))),karte(u8(np.dstack([l,l,l,np.ones_like(a)]))))
    for k in('Nio_Auge','Auge'): MAPS[k]=(karte(u8(np.dstack([BI[k][0][1][...,:3],np.ones(BI[k][0][1].shape[:2])]))),-1)
    MAPS['Sand']=(karte(u8(np.dstack([BI['Sand'][1][1][...,:3],np.ones((4096,4096))]))),-1)
    pickle.dump((KA,MAPS),open(CA,'wb'),4)
def yup(a): return np.stack([a[:,0],a[:,2],-a[:,1]],1)
def idf(nam):
    k=NM.index(nam) if nam in NM else 0; return np.array([(k%13+1)/16,(k//13+1)/16,.5],np.float32)
def teile(N):
    gr={}
    for on,nam,a in N:
        if on.startswith('WFlamme') : pass
        if nam in MAPS:
            r=a[:,10:13]
            if nam=='Sand': uv=np.stack([r[:,0]*.071,-r[:,1]*.071],1); q=np.ones(len(a)//3,bool)
            else:
                uv=np.stack([(r[:,0]/.262+.36)/.72,((r[:,2]-1.655)/.262+.03)/.75],1); q=((r[:,1]<-.082)&(uv>0).all(1)&(uv<1).all(1)).reshape(-1,3).all(1)
                if nam in HAAR: q&=(np.abs(a[:,6:9]-np.array(HAAR[nam],np.float32)).max(1)>.03).reshape(-1,3).all(1)
                elif nam not in HAAR: q[:]=True
            q=q.repeat(3); gr.setdefault((nam,1),[]).append(np.hstack([a[q],uv[q].astype(np.float32)])); a=a[~q]
        if len(a): gr.setdefault((nam,0),[]).append(a)
    out=[]
    for (nam,bild),A in gr.items():
        a=np.concatenate(A); a=a[np.isfinite(a).all(1).reshape(-1,3).all(1).repeat(3)]; 
        if not len(a): continue
        if mod=='kennung': f=np.tile(idf(nam),(len(a),1)); f[:,2]=.2+.8*np.clip(a[:,9],0,1)
        elif bild: f=np.full((len(a),3),.25 if 'Auge' in nam else 1.,np.float32)
        elif nam=='Kontur': f=np.full((len(a),3),.5,np.float32)
        else:
            f=a[:,6:9]; 
            if nam in ST['flach'] and np.abs(f-.5).max()<1e-4: f=np.tile(np.array(ST['flach'][nam][0],np.float32)*ST['flach'][nam][1],(len(f),1))
            if ST['par'].get(nam,{}).get('art')=='flach' or nam not in ST['par']: f=f/4   # Leuchtfarben gehen ueber 1
            f=np.clip(f,.004,1)
        w=np.hstack([yup(a[:,:3]),yup(a[:,3:6]),a[:,13:15] if bild else np.zeros((len(a),2),np.float32),f]).astype(np.float32)
        u,inv=w,np.arange(len(w))
        out.append(struct.pack('<IiifffII',0,MAPS[nam][0] if bild and mod!='kennung' else 0,MAPS[nam][1] if bild else -1,1,0,1,len(u),len(inv))+u.tobytes()+inv.astype(np.uint32).tobytes())
    return out
PB={i:pickle.load(open(f'{D}/{i:04d}.pkl','rb')) for i in L}; PF=pickle.load(open(D+'/fest.pkl','rb')); beide=mod=='beide'; A0=aus
for mod in(['licht','kennung'] if beide else [mod]):
    aus=A0+('.'+mod if beide else '')
    fest=teile(PF)
    y1=lambda v: (v[0],v[2],-v[1])
    with open(aus,'wb') as f:
        f.write(struct.pack('<II',0,len(KA)))
        for a in KA: f.write(struct.pack('<II',a.shape[1],a.shape[0])+a.tobytes())
        f.write(struct.pack('<I',len(fest))+b''.join(fest)+struct.pack('<I',len(L)))
        for i in L:
            B=PB[i]; R=B['R']; p=B['p']; d=-R[:,2]; up=R[:,1]; r=R[:,0]; z=p+d*4; r0=np.cross(d,(0,0,1)); r0/=np.linalg.norm(r0); u0=np.cross(r0,d); rolle=math.degrees(math.atan2(-(r@u0),r@r0))
            li=sorted([l for l in B['licht'] if l[0] in('Mond','Haupt') and mod=='licht'],key=lambda l:l[0]!='Mond'); q=teile(B['netze'])
            f.write(struct.pack('<8f',*y1(p),*y1(z),2*math.degrees(math.atan(960/B['f'])),rolle)+struct.pack('<I',len(li)))
            for l in li: f.write(struct.pack('<6f',*y1(l[4]),*[c*l[2] for c in l[3]]))
            f.write(struct.pack('<I',len(q))+b''.join(q)); print(i,'rolle',round(rolle,2),len(q),flush=True)
