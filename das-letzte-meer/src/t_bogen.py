"""t_bogen.py ziel.jpg schritt spalten F3 F4 ... -> Uebersicht der gerenderten Bilder mit Look"""
import sys,cv2,numpy as np,os
from concurrent.futures import ProcessPoolExecutor
import kampf_post as K
A=K.looks()
def eins(a):
    n,i=a; f=f'/dev/shm/bog_{n}_{i}.jpg'
    if not os.path.exists(f'{K.EX}/{n}_{i:04d}.json'): return np.zeros((480,270,3),np.uint8)
    K.do(A,n,i,f,(270,480)); q=cv2.imread(f); os.remove(f); cv2.putText(q,f'{n} {i}',(5,16),0,.5,(0,0,0),3); cv2.putText(q,f'{n} {i}',(5,16),0,.5,(255,255,255),1); return q
if __name__=='__main__':
    st,sp=int(sys.argv[2]),int(sys.argv[3]); L=[(n,i) for n in sys.argv[4:] for i in range(0,A[n]().nr(),st)]
    with ProcessPoolExecutor(3) as ex: R=list(ex.map(eins,L))
    R+=[np.zeros_like(R[0])]*((-len(R))%sp); cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[j:j+sp]) for j in range(0,len(R),sp)]),[1,90])
