"""Sucht einzelne Bilder, in denen etwas aufblitzt oder ein Arm springt.  python3 film/zuck.py <bilderordner> <von> <bis> <plan.json>   (ab 4 % ansehen, Lichtflackern ist erlaubt)"""
import sys,numpy as np,json
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
d=sys.argv[1]; a,b=int(sys.argv[2]),int(sys.argv[3])
def l(i):
    im=Image.open(f'{d}/{i:05d}.jpg'); im.draft('L',(270,480)); return np.asarray(im.convert('L').resize((90,160),2),np.int16)
with ThreadPoolExecutor(4) as p: B=list(p.map(l,range(a,b)))
sz=json.load(open(sys.argv[4]))['szenen']; out=[]
for i in range(1,len(B)-1):
    u,v,w=B[i-1],B[i],B[i+1]; h=(np.minimum(abs(v-u),abs(v-w))>26)&(abs(u-w)<14); n=h.sum()/h.size*100
    if n>.5: out.append((a+i,round(n,1)))
print(' '.join(f'{next(q[0] for q in sz if i/30+1e-3<q[2])}:{i/30:.2f}({n}%)' for i,n in out) or 'keine')
