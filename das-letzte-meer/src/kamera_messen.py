"""Wo steht die Kamera? Verschiebung des Hintergrunds in Bildbreiten je Sekunde, aus <film>_kamera.npz"""
import sys,numpy as np
W=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
for n in sys.argv[1:]:
    z=np.load(f'{W}/{n}_kamera.npz',allow_pickle=True); print('==',n,{k:z[k].shape for k in z.files})
    R,p,f=z['R'],z['p'],z['f']; N=len(f); T=float(0)
    # drei Entfernungen: nah, mittel, fern; feste Punkte im Raum, gesehen von Bild i, wo liegen sie in Bild i+k
    g=np.array([(x,y) for x in(-.2,0,.2) for y in(-.35,0,.35)]); k=15; aus=np.zeros(N-k)
    fwd=-R[:,2] if np.allclose(R[0]@R[0].T,np.eye(3),atol=1e-3) else None
    for i in range(N-k):
        m=[]
        for d in(3.,7.):
            c=np.concatenate([g/f[i]*d,np.full((9,1),-d)],1); P=c@R[i].T+p[i]; q=(P-p[i+k])@R[i+k]; v=-q[:,2]
            if (v<.2).any(): m.append(9.); continue
            u=q[:,:2]/v[:,None]*f[i+k]; m.append(float(np.median(np.linalg.norm(u-g,axis=1)))*16/9)
        aus[i]=min(m)/(k/30)          # Bildbreiten je Sekunde
    t=np.arange(N-k)/30; lang=[]; i=0
    G=.035
    while i<N-k:
        if aus[i]<G:
            j=i
            while j<N-k and aus[j]<G: j+=1
            lang.append((i/30,(j-1+k)/30)); i=j
        else: i+=1
    L=[q for q in lang if q[1]-q[0]>=.8]
    print(f'   Dauer {N/30:.1f}s, Mittel {np.median(aus):.3f} Breiten/s, steht {sum(b-a for a,b in L):.1f}s in {len(L)} Stellen:',' '.join(f'{a:.1f}-{b:.1f}' for a,b in L))
