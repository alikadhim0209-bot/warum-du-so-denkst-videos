import sys,cv2,numpy as np
o=sys.argv[1]; n=int(sys.argv[2]); fs=sys.argv[3:]
ims=[cv2.imread(f) for f in fs]; h=max(i.shape[0] for i in ims); ims=[cv2.resize(i,(int(i.shape[1]*h/i.shape[0]),h)) for i in ims]
rows=[np.hstack(ims[k:k+n]) for k in range(0,len(ims),n)]; w=max(r.shape[1] for r in rows)
rows=[cv2.copyMakeBorder(r,0,0,0,w-r.shape[1],cv2.BORDER_CONSTANT) for r in rows]; cv2.imwrite(o,np.vstack(rows))
