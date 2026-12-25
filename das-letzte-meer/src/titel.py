"""Schrift: Texteinblendungen, Titel mit Hieb, Treffer-Bilder"""
import numpy as np, cv2, math
from PIL import Image, ImageDraw, ImageFont
import os; WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FA=WD+'/fonts/anton-latin-400-normal.woff2'; FC=WD+'/fonts/cinzel-latin-700-normal.woff2'
W,H=1080,1920
def ez(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def zeile(txt,font,size,sperr=0):
    f=ImageFont.truetype(font,size); xs=[]; x=0
    for c in txt: xs.append(x); x+=f.getlength(c)+sperr
    asc,desc=f.getmetrics(); im=Image.new('L',(int(x-sperr)+80,asc+desc+40),0); d=ImageDraw.Draw(im)
    for c,q in zip(txt,xs): d.text((40+q,20),c,255,font=f)
    return np.asarray(im,np.float32)/255
def setz(m,cx,cy,W=W,H=H):
    o=np.zeros((H,W),np.float32); h,w=m.shape; x=int(cx-w/2); y=int(cy-h/2); x0,y0=max(0,x),max(0,y); x1,y1=min(W,x+w),min(H,y+h); o[y0:y1,x0:x1]=m[y0-y:y1-y,x0-x:x1-x]; return o
def rausch(seed,sc,o=4):
    r=np.random.RandomState(seed); s=np.zeros((H,W),np.float32); a=1
    for k in range(o): g=r.rand(max(2,int(H/sc)+2),max(2,int(W/sc)+2)).astype(np.float32); s+=a*cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC); a*=0.55; sc/=2.1
    return (s-s.min())/(s.max()-s.min())
_c={}
def untertitel(im,zeilen,t,d,y=1330,size=62):
    """ruhige Zeile, blendet mit leichtem Schweben ein und aus"""
    k=(tuple(zeilen),y,size)
    if k not in _c:
        m=np.zeros((H,W),np.float32)
        for i,z in enumerate(zeilen): m=np.maximum(m,setz(zeile(z,FC,size,3),W/2,y+i*size*1.42))
        _c[k]=(m,np.clip(cv2.GaussianBlur(cv2.dilate(m,np.ones((7,7))),(0,0),11)*1.25,0,1))
    m,s=_c[k]; a=ez(t/0.35)*ez((d-t)/0.30)
    if a<=0: return im
    f=im.astype(np.float32); f=f*(1-0.78*a*s[...,None]); f=f*(1-a*m[...,None])+np.array((236,244,248),np.float32)*a*m[...,None]; return np.clip(f,0,255).astype(np.uint8)
def _titel():
    if 'T' in _c: return _c['T']
    yM=386; gross=setz(zeile('MEER',FA,430,10),W/2,yM); klein=setz(zeile('DAS LETZTE',FA,118,25),W/2,142)
    # Hieb: Riss von links unten nach rechts oben, untere Haelfte verrutscht
    Y,X=np.mgrid[0:H,0:W].astype(np.float32); win=-0.20; z=np.repeat(np.random.RandomState(4).rand(1,90)*2-1,1,0).astype(np.float32); z=cv2.resize(z,(W,1),interpolation=cv2.INTER_LINEAR)[0]*7
    lin=(yM+30)+win*(X-W/2)+z[None]; ob=gross*(Y<lin-5); un=np.roll(np.roll(gross,14,1),6,0)*(Y>lin+6+3); m=np.maximum(ob,un)
    n=rausch(3,26,5); n2=rausch(9,9,3); frass=np.clip((n-0.70+0.20*np.clip((Y-yM-60)/170,0,1))*14,0,1)*(n2>0.36); m=m*(1-frass); k2=klein*(1-np.clip((rausch(5,14,4)-0.74)*14,0,1))
    riss=np.exp(-((Y-lin)/3.2)**2)*np.clip((X-60)/120,0,1)*np.clip((W-60-X)/120,0,1); _c['T']=(m,k2,riss,lin,n,Y,X); return _c['T']
def titel(im,t,figur=None):
    """t = Sekunden seit dem Titelschlag"""
    if t<0: return im
    m,k2,riss,lin,n,Y,X=_titel(); f=im.astype(np.float32)/255
    ein=ez(t/0.10); sc=1+0.10*(1-min(1,t/0.16))**2
    def zo(q): 
        if sc==1: return q
        M=np.float32([[sc,0,W/2*(1-sc)],[0,sc,314*(1-sc)]]); return cv2.warpAffine(q,M,(W,H))
    a=zo(m)*ein; b=zo(k2)*ez((t-0.18)/0.25); r=riss*ez(t/0.05)*(0.55+1.6*math.exp(-t*5)+0.10*math.sin(t*7))
    al=np.clip(np.maximum(a,b),0,1); sh=cv2.GaussianBlur(cv2.dilate(al,np.ones((9,9))),(0,0),16); f*=1-0.72*np.clip(sh*1.2,0,1)[...,None]
    band=np.exp(-((Y-314)/250)**2)*0.30*ein; f*=1-band[...,None]
    g=np.clip((Y-204)/400,0,1)[...,None]; ob=np.array((0.97,0.97,0.95),np.float32); un=np.array((0.66,0.72,0.80),np.float32); col=(ob*(1-g)+un*g)[...,::1]; col=col[:,:,[0,1,2]]; col=np.stack([ob[0]*(1-g[...,0])+0.93*g[...,0]*0.93,ob[1]*(1-g[...,0])+0.80*g[...,0],ob[2]*(1-g[...,0])+0.70*g[...,0]],-1); col*=(0.90+0.16*n)[...,None]
    f=f*(1-al[...,None])+col*al[...,None]
    gl=cv2.GaussianBlur(r,(0,0),10)*2.4+cv2.GaussianBlur(r,(0,0),34)*2.6; f+=gl[...,None]*np.array((0.95,0.86,0.16),np.float32)*0.55; f=f*(1-np.clip(r,0,1)[...,None])+np.array((1.0,1.0,0.86),np.float32)*np.clip(r,0,1)[...,None]
    if figur is not None: q=figur[...,None]; f=f*(1-q)+(im.astype(np.float32)/255+gl[...,None]*np.array((0.95,0.86,0.16),np.float32)*0.10)*q
    bl=math.exp(-t*9)*0.55; f=f*(1-bl)+bl*np.array((1,1,0.95),np.float32); return (np.clip(f,0,1)*255).astype(np.uint8)
def bald(im,t):
    if t<0: return im
    if 'B' not in _c: m=setz(zeile('BALD',FC,84,46),W/2,1500); _c['B']=(m,np.clip(cv2.GaussianBlur(cv2.dilate(m,np.ones((9,9))),(0,0),14)*1.3,0,1))
    m,s=_c['B']; a=ez(t/0.35); f=im.astype(np.float32); f*=1-0.7*a*s[...,None]; f=f*(1-a*m[...,None])+np.array((225,240,250),np.float32)*a*m[...,None]; return np.clip(f,0,255).astype(np.uint8)
def strahlen(cx,cy,seed,n=130,r0=0.25,dick=1.0):
    r=np.random.RandomState(seed); m=np.zeros((H,W),np.uint8)
    for _ in range(n):
        a=r.uniform(0,2*math.pi); d=r.uniform(0.0035,0.017)*dick; q=r.uniform(r0*0.75,r0*1.5)*H; p=[(cx+math.cos(a)*q,cy+math.sin(a)*q),(cx+math.cos(a-d)*2600,cy+math.sin(a-d)*2600),(cx+math.cos(a+d)*2600,cy+math.sin(a+d)*2600)]; cv2.fillConvexPoly(m,(np.array(p)*8).astype(np.int32),255,cv2.LINE_AA,3)
    return m.astype(np.float32)/255
def hieb(k,dicke,win=-0.62,cy=900,seed=1):
    """Schnittlinie quer durchs Bild, laeuft an den Enden spitz zu"""
    Y,X=np.mgrid[0:H,0:W].astype(np.float32); c,s=math.cos(win),math.sin(win); u=(X-W/2)*c+(Y-cy)*s; v=-(X-W/2)*s+(Y-cy)*c; L=1000*k+1; b=dicke*np.clip(1-(u/L)**2,0,1); return np.clip(b-np.abs(v)+0.5,0,1)*(np.abs(u)<L),u,v
def treffer(j,bild,seed=0):
    """S9: 17 Bilder Einschlag, aus dem letzten Bild des Sprungs"""
    g=cv2.cvtColor(bild,cv2.COLOR_BGR2GRAY).astype(np.float32)/255; g=cv2.bilateralFilter(g,9,0.15,7); lok=cv2.GaussianBlur(g,(0,0),42); ink=(g>lok*0.92+0.02).astype(np.float32); ink=cv2.GaussianBlur(ink,(0,0),1.1); ink=np.clip((ink-0.5)*4+0.5,0,1); hell=np.array((0.98,0.99,1.0),np.float32); dkl=np.array((0.05,0.02,0.04),np.float32); cy_=np.array((1.0,0.95,0.35),np.float32); cx0,cy0=0.60*W,0.45*H
    if j<2:   f=ink[...,None]*hell+(1-ink[...,None])*dkl; r=strahlen(cx0,cy0,j,150,0.24); f=f*(1-r[...,None])+dkl*r[...,None]; h,_,_=hieb(1.4,30); f=f*(1-h[...,None])+hell*h[...,None]
    elif j<4: q=1-ink; f=q[...,None]*hell+(1-q[...,None])*dkl; r=strahlen(cx0,cy0,j,120,0.28); f=f*(1-r[...,None])+hell*r[...,None]; h,_,_=hieb(1.5,58); f=f*(1-h[...,None])+dkl*h[...,None]
    elif j<6: rot=np.array((0.10,0.06,0.80),np.float32); f=ink[...,None]*rot+(1-ink[...,None])*dkl; r=strahlen(cx0,cy0,j,110,0.30); f=f*(1-r[...,None])+hell*r[...,None]*1.0; h,_,_=hieb(1.6,95); f=f*(1-h[...,None])+hell*h[...,None]
    elif j==6: f=np.ones((H,W,3),np.float32)*hell
    else:
        u=(j-7)/9; f=np.ones((H,W,3),np.float32)*dkl*0.6; h,uu,v=hieb(1.7-0.5*u,max(0.8,34*(1-u)**2.2)); gl=np.exp(-np.abs(v)/(90*(1-u)+14))*np.clip(1-(uu/1500)**2,0,1)*(1-u)**0.8; f+=gl[...,None]*cy_*0.75; f=f*(1-h[...,None])+hell*h[...,None]
        rr=np.random.RandomState(40)
        for _ in range(46): a=rr.uniform(-1,1); sx=W/2+math.cos(-0.62)*a*900; sy=900+math.sin(-0.62)*a*900; vx,vy=rr.randn(2)*420; q=(j-7)/24*2.2; p=(int(sx+vx*q),int(sy+vy*q+160*q*q)); p2=(int(p[0]-vx*0.05),int(p[1]-vy*0.05)); cv2.line(f,p,p2,tuple(float(x) for x in (cy_*(1-u))),3,cv2.LINE_AA)
    return (np.clip(f,0,1)*255).astype(np.uint8)
if __name__=='__main__':
    a=cv2.imread(WD+'/out/g_S10_40.jpg'); f=cv2.imread(WD+'/out/g_S10_40_m.png',0).astype(np.float32)/255; cv2.imwrite(WD+'/out/m.jpg',cv2.resize(titel(a,1.0,f),(720,1280),interpolation=cv2.INTER_AREA))
