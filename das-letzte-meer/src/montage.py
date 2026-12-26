"""montage.py ziel hoehe datei datei ... ( | = neue Reihe )"""
import sys,cv2,numpy as np,os
z,h=sys.argv[1],int(sys.argv[2]); R=[[]]
for f in sys.argv[3:]:
    if f=='|': R.append([]); continue
    im=cv2.imread(f) if os.path.exists(f) else np.full((h,h,3),40,np.uint8); R[-1].append(cv2.resize(im,(round(im.shape[1]*h/im.shape[0]),h),interpolation=cv2.INTER_AREA))
R=[np.hstack(r) for r in R]; w=max(r.shape[1] for r in R); cv2.imwrite(z,np.vstack([cv2.copyMakeBorder(r,0,0,0,w-r.shape[1],cv2.BORDER_CONSTANT) for r in R]))
