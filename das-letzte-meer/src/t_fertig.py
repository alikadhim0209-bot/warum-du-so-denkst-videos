"""t_fertig.py ziel.jpg F11 0,4,8 [x0 y0 x1 y1 zoom] -> Ausschnitte aus fertigen Bildern (fr_k) nebeneinander, 6 je Zeile"""
import sys,cv2,numpy as np,os
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); z,s,I=sys.argv[1:4]; x0,y0,x1,y1,f=[float(v) for v in (sys.argv[4:9] or (0,0,1080,1920,.3))]; R=[]
for i in I.split(','):
    p=f'{WD}/fr_k/{s}_{int(i):04d}.jpg'; q=cv2.imread(p)
    if q is None: continue
    q=cv2.resize(q[int(y0):int(y1),int(x0):int(x1)],None,fx=f,fy=f,interpolation=cv2.INTER_AREA if f<1 else cv2.INTER_CUBIC); cv2.putText(q,i,(6,22),0,.7,(0,0,0),4); cv2.putText(q,i,(6,22),0,.7,(255,255,255),1); R.append(q)
sp=min(6,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%sp); cv2.imwrite(z,np.vstack([np.hstack(R[j:j+sp]) for j in range(0,len(R),sp)]),[1,90])
