"""t_sehen.py ziel.jpg F5:34 F9:30 ...  -> fertige Bilder (mit Look) nebeneinander, ohne fr_k anzufassen"""
import sys,cv2,numpy as np
from concurrent.futures import ProcessPoolExecutor
import kampf_post as K
def eins(a): n,i=a.split(':'); A=K.looks(); f=f'/dev/shm/seh_{n}_{i}.jpg'; K.do(A,n,int(i),f); return f
if __name__=='__main__':
    with ProcessPoolExecutor(2) as ex: B=[cv2.imread(f) for f in ex.map(eins,sys.argv[2:])]
    cv2.imwrite(sys.argv[1],np.hstack(B),[1,92])
