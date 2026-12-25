import numpy as np, cv2, sys
def hexv(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (4,2,0)],np.float32)/255   # BGR
def vnoise(w,h,cx,cy,rs):
    g=rs.rand(cy+4,cx+4).astype(np.float32); X=np.linspace(1,cx+1,w,dtype=np.float32)[None].repeat(h,0); Y=np.linspace(1,cy+1,h,dtype=np.float32)[:,None].repeat(w,1); return cv2.remap(g,X,Y,cv2.INTER_CUBIC)
def fbm(w,h,cx,cy,rs,o=6,p=0.5):
    a=1;t=0;s=np.zeros((h,w),np.float32)
    for i in range(o): s+=a*vnoise(w,h,int(cx*2**i),int(cy*2**i),rs); t+=a; a*=p
    return s/t
def warp(im,dx,dy):
    h,w=im.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); return cv2.remap(im,X+dx,Y+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def sm(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ramp(v,stops):
    out=np.zeros(v.shape+(3,),np.float32); xs=[s[0] for s in stops]; cs=[hexv(s[1]) for s in stops]
    for c in range(3): out[...,c]=np.interp(v,xs,[k[c] for k in cs])
    return out
def storm(w,h,pal,seed=1,light=(0.5,0.62),hole=0.22,steps=7):
    """Sturmwolken wie gemalt: verwirbeltes Rauschen, Licht von hinten, Tonstufen"""
    rs=np.random.RandomState(seed); X,Y=np.meshgrid(np.linspace(0,1,w,dtype=np.float32),np.linspace(0,1,h,dtype=np.float32)); asp=h/w
    n1=fbm(w,h,3,4,rs,5); n2=fbm(w,h,3,4,rs,5); f=fbm(w,h,4,9,rs,7,0.55); k=w*0.16
    d=warp(f,(n1-0.5)*k*2,(n2-0.5)*k*1.2); d2=warp(d,(n2-0.5)*k*1.4,(d-0.5)*k)
    # Lichtkante: Ableitung zur Lichtquelle
    lx,ly=light; gx=cv2.Sobel(cv2.GaussianBlur(d2,(0,0),w/260),cv2.CV_32F,1,0); gy=cv2.Sobel(cv2.GaussianBlur(d2,(0,0),w/260),cv2.CV_32F,0,1)
    vx,vy=lx-X,(ly-Y)*asp; r=np.sqrt(vx**2+vy**2)+1e-3; e=(gx*vx+gy*vy)/r; e=-e/(np.abs(e).std()*3+1e-6)
    glow=np.exp(-(r/hole)**1.3); cover=sm(d2,0.36,0.60)
    v=0.16+0.46*(d2-0.35)+0.30*np.clip(e,-0.6,1)*(0.35+glow*1.3)+0.85*glow*(1-cover*0.75)+0.10*sm(Y,0.35,0.9)
    q=v*steps; fl=np.floor(q); v=(fl+sm(q-fl,0.42,0.58))/steps*0.75+v*0.25
    im=ramp(np.clip(v,0,1),pal); im+= (rs.rand(h//2,w//2).astype(np.float32).repeat(2,0).repeat(2,1)[:h,:w,None]-0.5)*0.012; return np.clip(im,0,1)
def cumulus(w,h,seed=2,horizon=0.60):
    """Heller Sommerhimmel mit Haufenwolken im Anime-Stil"""
    rs=np.random.RandomState(seed); Y=np.linspace(0,1,h,dtype=np.float32)[:,None].repeat(w,1)
    im=ramp(np.clip(Y/horizon,0,1),[(0,'#0a3fae'),(0.35,'#1766d8'),(0.7,'#3f9df0'),(0.92,'#9fdcfb'),(1,'#d9f4ff')])
    # Schleierwolken oben
    f=fbm(w,h,2,9,rs,6,0.5); f=warp(f,(fbm(w,h,2,2,rs,2)-0.5)*w*0.35,(fbm(w,h,2,2,rs,2)-0.5)*w*0.22); a=sm(f,0.54,0.74)*(1-sm(Y,0.25,0.5))*0.75; im=im*(1-a[...,None])+a[...,None]*hexv('#f4fbff')
    XX,YY=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); nz=fbm(w,h,40,60,rs,4,0.6)-0.5; nz2=fbm(w,h,14,22,rs,4,0.6)-0.5
    def cloud(cx,by,W_,H_,n,hz):
        nonlocal im
        P=[]
        for i in range(n):
            t=rs.rand()*2-1; top=(1-abs(t)**1.6); u=rs.rand()**0.75; r=(0.10+0.13*rs.rand())*W_*(0.55+0.5*top); P.append((cx+t*W_*0.5,by-u*top*H_,r,u))
        P.sort(key=lambda p:p[1]); D=np.zeros((h,w),np.float32); S=np.zeros((h,w),np.float32)
        x0,x1=int(max(0,cx-W_*0.8)),int(min(w,cx+W_*0.8)); y0,y1=int(max(0,by-H_*1.25-W_*0.32)),int(min(h,by+H_*0.35))
        if x1<=x0 or y1<=y0: return
        xx=XX[y0:y1,x0:x1]+nz[y0:y1,x0:x1]*W_*0.16+nz2[y0:y1,x0:x1]*W_*0.14; yy=YY[y0:y1,x0:x1]+nz2[y0:y1,x0:x1]*W_*0.12; Dl=D[y0:y1,x0:x1]; Sl=S[y0:y1,x0:x1]
        for (x,y,r,u) in P:
            d=np.sqrt((xx-x)**2+((yy-y)*1.08)**2)/r; m=sm(d,1.0,0.965); l=((xx-x)*-0.45+(yy-y)*-0.85)/r; val=0.40+0.50*l+0.10*u+nz[y0:y1,x0:x1]*0.5
            Sl[:]=Sl*(1-m)+val*m; Dl[:]=np.maximum(Dl,m)
        base=sm(YY[y0:y1,x0:x1]+nz2[y0:y1,x0:x1]*H_*0.3,by+H_*0.05,by-H_*0.05); Dl*=base; Sl-=0.45*sm(YY[y0:y1,x0:x1],by-H_*0.55,by)
        q=Sl*4; fl=np.floor(q); vv=(fl+sm(q-fl,0.40,0.60))/4; col=ramp(np.clip(vv,0,1),[(0,'#6c9fd8'),(0.25,'#8dbbe9'),(0.5,'#bfdcf6'),(0.75,'#f1f8ff'),(1,'#ffffff')]); col=col*(1-hz)+hexv('#cfeeff')*hz
        im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-Dl[...,None])+col*Dl[...,None]
    H=h*horizon
    for i in range(9): cloud(rs.rand()*w,H-0.004*h,w*(0.18+0.16*rs.rand()),h*0.035,16,0.45)
    for cx,s in ((0.12,0.62),(0.93,0.75),(0.55,0.40)): cloud(cx*w,H-0.02*h,w*s,h*0.23*s*1.5,70,0.12)
    cloud(0.80*w,H*0.42,w*0.5,h*0.07,34,0.0); cloud(0.16*w,H*0.25,w*0.42,h*0.05,28,0.0)
    return np.clip(im,0,1)
PAL=dict(tot=[(0,'#070b18'),(0.15,'#0f1a2d'),(0.32,'#1b3346'),(0.5,'#2f5c66'),(0.68,'#5b9a92'),(0.85,'#b5dcc0'),(1,'#f3fbe0')],
 rot=[(0,'#0a0510'),(0.15,'#1c0a1c'),(0.32,'#3a1024'),(0.5,'#6e1a2a'),(0.68,'#b8372c'),(0.85,'#f2843c'),(1,'#ffe7a0')],
 gold=[(0,'#0a0b1c'),(0.15,'#161a35'),(0.32,'#2c3056'),(0.5,'#5a4a68'),(0.68,'#b0705f'),(0.85,'#f5b867'),(1,'#fff6d0')])
if __name__=='__main__':
    W=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/sky/'; o=sys.argv[1]; sc=float(sys.argv[2]) if len(sys.argv)>2 else 0.5; w,h=int(1620*sc),int(2600*sc)
    im=dict(tag=lambda:cumulus(w,h,5),tot=lambda:storm(w,h,PAL['tot'],11,(0.55,0.60),0.20),rot=lambda:storm(w,h,PAL['rot'],21,(0.5,0.55),0.24),gold=lambda:storm(w,h,PAL['gold'],33,(0.46,0.42),0.23))[o]()
    cv2.imwrite(W+o+'.png',(im*255).astype(np.uint8))
