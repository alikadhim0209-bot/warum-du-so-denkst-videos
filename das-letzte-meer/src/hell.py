"""dunkles Filmbild fuer das Titelbild aufhellen: hell.py ein aus [gamma] [x,y,r,staerke]"""
import sys,cv2,numpy as np
im=cv2.imread(sys.argv[1]).astype(np.float32)/255; g=float(sys.argv[3]) if len(sys.argv)>3 else .8; x,y,r,s=[float(v) for v in sys.argv[4].split(',')] if len(sys.argv)>4 else (.5,.5,.4,.3)
h,w=im.shape[:2]; X,Y=np.meshgrid(np.arange(w)/w,np.arange(h)/h); d=np.exp(-(((X-x))**2+((Y-y)*h/w)**2)/(2*r*r))[...,None]
o=im**g; o=o*(1+s*d); k=.55+.45*d; o=o*k+o.mean(-1,keepdims=True)*np.float32([.20,.10,.12])*(1-d); cv2.imwrite(sys.argv[2],np.clip(o*255,0,255).astype(np.uint8),[1,95])
