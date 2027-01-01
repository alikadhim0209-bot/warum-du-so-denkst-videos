# Einzelbild-Zucker: Bild i weicht oertlich stark von i-1 und i+1 ab, die beiden aber kaum voneinander
import sys,os,numpy as np
from PIL import Image
from multiprocessing import Pool
S='/tmp/claude-0/s/731238916491/scratchpad'
def lade(p): return np.asarray(Image.open(p).convert('L').reduce(8),np.float32)
def lauf(a):
    k,f,old,neu=a; N=len(os.listdir(old)); R=[]; P=lambda i:(lambda n:n if neu and os.path.exists(n) else f'{old}/f_{i:05d}.jpg')(f'{S}/neu/{k}_{f}/f_{i:05d}.jpg')
    A=[lade(P(0)),lade(P(1))]
    for i in range(1,N-1):
        A.append(lade(P(i+1))); x,y,z=A[-3:]; e=np.minimum(np.abs(y-x),np.abs(y-z))-1.5*np.abs(z-x); n=int((e>25).sum()); 
        R.append((i,n))
        A=A[-2:]
    v=dict(R); Q=[]
    for i,n in R:
        m=[v.get(i+o,0) for o in(-3,-2,-1,1,2,3)]; h=max(m)
        if n>1.35*h+7: Q.append((i,n,h))
    return k,f,Q
J=[(k,'h',f'arbeit/{k}.de_fertig/bilder',1) for k in('kuchen','neid','hund','spur')]+[('freund','q','arbeit/freund.de_fertig/bilder',1),('freund','h','arbeit/freund_hoch/bilder',1)]
with Pool(6) as p:
    for r in p.imap(lauf,J): print(r[0],r[1],len(r[2]),r[2],flush=True)
