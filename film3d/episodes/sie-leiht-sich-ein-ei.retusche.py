# nach film.py actors, vor lib/ruhe.py ausfuehren (aus film3d)
# small bright shirt specks inside Karim's dark jacket (s20 layer): fill them from the cloth around
import cv2,glob,numpy as np
for f in sorted(glob.glob('cache/work/sie-leiht-sich-ein-ei/s20/[0-9]*.png')):
    im=cv2.imread(f,-1); mx=65535. if im.dtype==np.uint16 else 255.; b=(im[...,:3]/mx*255).astype('u1'); g=b.max(2); M=np.zeros(g.shape,'u1')
    y0,y1,x0,x1=580,870,590,720; hell=(g>95).astype('u1'); n,l,st,_=cv2.connectedComponentsWithStats(hell[y0:y1,x0:x1]); k=0
    for i in range(1,n):
        x,y,w,h,A=st[i]
        if A>90 or x==0 or y==0 or x+w==x1-x0 or y+h==y1-y0: continue
        r=(l==i).astype('u1'); ring=cv2.dilate(r,np.ones((9,9),'u1'))-cv2.dilate(r,np.ones((5,5),'u1')); R=ring>0
        if np.median(g[y0:y1,x0:x1][R])<80 and im[y0:y1,x0:x1,3][R].min()>.98*mx: M[y0:y1,x0:x1]|=cv2.dilate(r,np.ones((5,5),'u1')); k+=1
    q=cv2.inpaint(b,M,3,cv2.INPAINT_TELEA); im[M>0,:3]=(q[M>0]/255.*mx).astype(im.dtype); cv2.imwrite(f,im); print(k,end=' ')
