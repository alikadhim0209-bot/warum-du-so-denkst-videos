# d2-Rohdaten -> Szenendatei fuer spieler.blood:  pack.py <d2> <aus> <modus 0 Bild|1 Kennung> <b0> <b1> [schritt]
import numpy as np,struct,sys,json,glob,os
D,aus,mod,b0,b1=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); st=int(sys.argv[6]) if len(sys.argv)>6 else 1
kam=sum((json.load(open(f)) for f in glob.glob(D+'/kam_*.json')),[]); kam.sort(key=lambda k:k['t']); 
def lies(p):
    b=open(p,'rb').read(); nm,np_=struct.unpack_from('<II',b,0); o=8; M=[]; P=[]
    for _ in range(nm):
        w,h=struct.unpack_from('<II',b,o); M.append(np.frombuffer(b,np.uint8,w*h*4,o+8).reshape(h,w,4)); o+=8+w*h*4
    for _ in range(np_):
        fl,mp,ro,me,er,eg,eb,op,nv=struct.unpack_from('<IiffffffI',b,o); o+=36; P.append((fl,mp,ro,me,(er,eg,eb),op,np.frombuffer(b,np.float32,nv*12,o).reshape(-1,12))); o+=nv*48
    return M,P
def idfarbe(k):
    k=np.round(k).astype(np.int64); r=np.stack([((k*a+b)%251)/251. for a,b in((97,13),(163,71),(211,5))],1); r=r*.9+.05; r[k<0]=(.02,0,0); return r.astype(np.float32)
karten=[]; 
def karte(a): karten.append(a); return len(karten)-1
weiss=karte(np.full((4,4,4),255,np.uint8))
def passe(M,P,dyn):
    out=[]; ix={}
    gr={}
    for fl,mp,ro,me,em,op,v in P:
        if fl&2: continue
        g=[0,0,0,0]
        bild=alpha=-1
        if mp>=0:
            a=M[mp]
            if (fl&4) and mp not in ix:
                c=a.copy(); al=c[...,3:4]/255.; 
                # Farbe unter durchsichtigen Rand ziehen
                import cv2; k=cv2.GaussianBlur(c[...,:3]*al.astype(np.float32),(0,0),2); w=cv2.GaussianBlur(al.astype(np.float32),(0,0),2)[...,None]; f=np.where(al>.5,c[...,:3],k/np.maximum(w,1e-3)).clip(0,255).astype(np.uint8)
                c[...,:3]=f; A=np.dstack([a[...,3]]*3+[np.full(a.shape[:2],255,np.uint8)]); c[...,3]=255; ix[mp]=(karte(c),karte(A))
            elif mp not in ix: ix[mp]=(karte(a),-1)
            bild,alpha=ix[mp]
        if (fl&4) and mp<0 and op<.95 and mod: continue
        key=(fl&13,bild,alpha,round(ro,2),round(me,2),round(op,2)) if not(fl&4) else (fl,bild,alpha,ro,me,op,len(gr)); gr.setdefault(key,[]).append(v)
    for (fl,bild,alpha,ro,me,op,*_),vs in gr.items():
        v=np.concatenate(vs); 
        if (fl&4) and abs(v[0,4])>.9 and dyn: continue   # gemalter Bodenschatten: rechnet Bloodshot selbst
        if not np.isfinite(v).all(): v=v.copy(); bad=~np.isfinite(v).all(1).reshape(-1,3).all(1); v=v.reshape(-1,3,12)[~bad].reshape(-1,12)
        w=v[:,:11].astype(np.float32).copy()
        if mod and (fl&5)!=5: w[:,8:11]=idfarbe(v[:,11])
        u,inv=np.unique(w.view([('',np.float32)]*11).ravel(),return_inverse=True); u=u.view(np.float32).reshape(-1,11)
        out.append(struct.pack('<IiifffII',fl,bild,alpha,ro,me,op,len(u),len(inv))+u.tobytes()+inv.astype(np.uint32).tobytes())
    return out
M,P=lies(D+'/fest.bin'); fest=passe(M,P,False); bl=[]
for i in range(b0,b1,st):
    M,P=lies(f'{D}/b{i}.bin'); q=passe(M,P,True); k=kam[i]; z=[a+b*3 for a,b in zip(k['p'],k['d'])]; bl.append(struct.pack('<7f',*k['p'],*z,k['fov'])+struct.pack('<I',len(q))+b''.join(q))
with open(aus,'wb') as f:
    f.write(struct.pack('<II',mod,len(karten)))
    for a in karten: f.write(struct.pack('<II',a.shape[1],a.shape[0])+a.tobytes())
    f.write(struct.pack('<I',len(fest))+b''.join(fest)+struct.pack('<I',len(bl))+b''.join(bl))
print(len(karten),'Karten',len(fest),'feste Netze',len(bl),'Bilder',os.path.getsize(aus)/1e6,'MB')
