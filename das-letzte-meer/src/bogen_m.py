"""bogen_m.py ordner ziel.jpg von bis schritt [breite] : Kontaktbogen aus fertigen Bildern"""
import cv2,sys,os,numpy as np
d,z,a,b,s=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:6]); w=int(sys.argv[6]) if len(sys.argv)>6 else 220; R=[]
for i in range(a,b,s):
    f=f'{d}/{i:04d}.jpg'
    if not os.path.exists(f): continue
    im=cv2.imread(f); im=cv2.resize(im,(w,w*16//9),interpolation=cv2.INTER_AREA); cv2.putText(im,f'{i/30:.1f}',(4,16),0,.5,(255,255,255),2); cv2.putText(im,f'{i/30:.1f}',(4,16),0,.5,(0,0,0),1); R.append(im)
n=10; R+=[np.zeros_like(R[0])]*((-len(R))%n); cv2.imwrite(z,np.vstack([np.hstack(R[k:k+n]) for k in range(0,len(R),n)]),[1,88])
