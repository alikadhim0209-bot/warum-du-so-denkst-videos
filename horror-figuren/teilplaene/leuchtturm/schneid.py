import sys;sys.path.insert(0,'lib')
import cv2,numpy as np
cv2.setNumThreads(2)
def gc(name,H,fg,pf,bgm):
    im=cv2.imread(f'k/{name}.png')[:H]; m=cv2.imread(f'k/{name}-m.png',0)[:H]
    b=(np.power(im/255.,.45)*255).astype('uint8')
    M=np.full(m.shape,cv2.GC_PR_BGD,'uint8'); fg_,pf_=fg(im,m),pf(im,m); M[pf_]=cv2.GC_PR_FGD; M[fg_]=cv2.GC_FGD; M[bgm(im,m)]=cv2.GC_BGD
    cv2.grabCut(b,M,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    r=((M==1)|(M==3)).astype('uint8')
    n,l,s,_=cv2.connectedComponentsWithStats(r); k=1+np.argmax(s[1:,4]); r=(l==k).astype('uint8')
    r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((9,9)));r=cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((7,7)))
    # Loecher fuellen
    inv=1-r;n,l,s,_=cv2.connectedComponentsWithStats(inv)
    for i in range(1,n):
        x,y,w,h,a=s[i]
        if x>0 and y>0 and x+w<r.shape[1] and y+h<r.shape[0]: r[l==i]=1
    a=cv2.GaussianBlur(cv2.erode(r,np.ones((3,3)))*255,(0,0),1.3)
    cv2.imwrite(f'k/{name}-a.png',a)
    g=np.zeros_like(im);g[:]=(0,255,0);A=a[...,None]/255.;cv2.imwrite(f'k/{name}-p.jpg',(np.clip(im*1.6,0,255)*A+g*(1-A)).astype('uint8'))
def hsv(im): return cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
def gelb(im):
    h=hsv(im);return (h[...,0]>12)&(h[...,0]<34)&(h[...,1]>120)&(h[...,2]>50)
def rot(im):
    h=hsv(im);return ((h[...,0]<12)|(h[...,0]>174))&(h[...,1]>120)&(h[...,2]>45)
yy,xx=np.mgrid[0:1920,0:1080]
def oval(cx,cy,rx,ry): return lambda s:(((xx-cx)/rx)**2+((yy-cy)/ry)**2<1)[:s[0]]
if 'jette' in sys.argv:
    gc('jette',1250,lambda i,m:(m>200),lambda i,m:gelb(i)|rot(i)|(m>90),lambda i,m:(yy[:1250]<60)|((yy[:1250]<800)&~gelb(i)&~rot(i)&(m<20)&((xx[:1250]<130)|(xx[:1250]>930))))
if 'enno' in sys.argv:
    haar=oval(475,600,270,310)
    gc('enno',1380,lambda i,m:(m>215),lambda i,m:(m>60)|haar(i.shape)|(yy[:1380]>1200),lambda i,m:(yy[:1380]<270)|((yy[:1380]<1000)&((xx[:1380]<90)|(xx[:1380]>830))))
