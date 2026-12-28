"""Schriftzeichen der Techniken: echte Pinselschrift (Yuji Boku), jedes Zeichen schlaegt mit seiner Silbe ein.
Attacke 1 wird von einem Schnitt zerteilt, 2 verbrennt, 3 wird beim Spalthieb in zwei Haelften geschlagen."""
import os,math,glob,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W,H=1080,1920
_F={}
def _font(z,s,n='yuji-boku'):
    from fontTools.ttLib import TTFont
    if n not in _F: _F[n]=[(f,set(TTFont(f).getBestCmap())) for f in glob.glob(f'{WD}/fonts/jp/{n}/*.ttf')]
    for f,c in _F[n]:
        if ord(z) in c: return ImageFont.truetype(f,s)
    raise KeyError(z)
_c={}
def zeichen(z,s):
    """Maske eines Zeichens mit trockenem Pinselrand"""
    k=(z,s)
    if k in _c: return _c[k]
    s0=s; s=s*3; q=int(s0*1.35)*3; im=Image.new('L',(q,q)); d=ImageDraw.Draw(im); f=_font(z,s);      # dreifach gross bauen, dann verkleinern
    b=d.textbbox((0,0),z,font=f); d.text(((q-b[2]-b[0])/2,(q-b[3]-b[1])/2),z,font=f,fill=255); m=np.asarray(im,np.float32)/255
    m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(max(3,s//46|1),)*2)); r=np.random.RandomState(ord(z)); n=cv2.resize(r.rand(q//12,q//78).astype(np.float32),(q,q),interpolation=cv2.INTER_CUBIC); fein=cv2.resize(r.rand(q//9,q//9).astype(np.float32),(q,q),interpolation=cv2.INTER_CUBIC); inn=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,3)/(s*.030)
    loch=np.clip((n*.75+fein*.35-.80-.10*np.minimum(1,inn))*7,0,1); m=m*(1-loch*.9); dx=(cv2.resize(r.rand(q//21,q//21).astype(np.float32),(q,q))-.5)*s*.012; X,Y=np.meshgrid(np.arange(q,dtype=np.float32),np.arange(q,dtype=np.float32)); m=cv2.remap(m,X+dx,Y+dx.T,cv2.INTER_LINEAR); m=cv2.resize(cv2.GaussianBlur(m,(0,0),1.6),(q//3,q//3),interpolation=cv2.INTER_AREA); _c[k]=m; return m
def kleks(s,seed):
    """Tuschespritzer hinter dem Zeichen"""
    k=('kl',s,seed)
    if k in _c: return _c[k]
    q=int(s*1.9); m=np.zeros((q,q),np.float32); r=np.random.RandomState(seed); c=q/2
    for i in range(46):
        a=r.rand()*6.283; d=s*(.34+.60*r.rand()**1.6); g=max(1.2,s*.055*r.rand()**2.4*(1.3-d/s)); l=g*(1+2.4*r.rand()); p=(c+math.cos(a)*d,c+math.sin(a)*d); cv2.ellipse(m,((p[0],p[1]),(l*2,g*2),math.degrees(a)),1.,-1,cv2.LINE_AA)
    _c[k]=m; return m
def _leg(M,m,x,y,z=1.,w=0.):
    q=m.shape[0]; c,s=math.cos(w)*z,math.sin(w)*z; A=np.float32([[c,-s,x-c*q/2+s*q/2],[s,c,y-s*q/2-c*q/2]]); np.maximum(M,cv2.warpAffine(m,A,(W,H),flags=cv2.INTER_CUBIC),out=M)
def verlauf(o,u):
    Y=np.linspace(0,1,H,dtype=np.float32)[:,None,None]*np.ones((1,W,1),np.float32); return np.array(o,np.float32)*(1-Y)+np.array(u,np.float32)*Y
FARB=dict(mond=dict(f=((255,252,246),(228,206,184)),rand=(34,14,18),gluh=(255,190,150)),   # BGR
          sonne=dict(f=((150,240,255),(20,72,236)),rand=(14,8,46),gluh=(30,110,255)),
          schwarz=dict(f=((16,8,14),(14,6,30)),rand=(70,190,255),gluh=(16,70,250)))
def schrift(im,T,Z,x,y0,s,art,ab,aus,ende,ex=0.):
    """Z=[(Zeichen, Einsatz in Filmzeit)], senkrecht ab (x,y0), s=Groesse; ab: 'schnitt'|'brand'|'spalt' ab Zeitpunkt aus, weg bei ende"""
    if T<Z[0][1] or T>=ende: return im
    F=FARB[art]; m=np.zeros((H,W),np.float32); k=np.zeros((H,W),np.float32); st=0.; ab_=s*1.04
    for i,(z,t) in enumerate(Z):
        d=T-t
        if d<0: continue
        e=min(1,d/.085); zo=1+1.35*(1-e)**2-.05*math.exp(-((d-.11)/.035)**2)+.035*min(1,d); st=max(st,math.exp(-d*9)); q=.010*W*math.exp(-d*8); yy=y0+i*ab_
        _leg(m,zeichen(z,s)*min(1,.35+d/.06),x+q*math.sin(d*95),yy+q*math.cos(d*83),zo,.035*math.sin(i*2.1+1)-.10*(1-e))
        if d>.03: _leg(k,kleks(s,i+7)*min(1,(d-.03)/.05),x,yy,.72+.36*min(1,d/.10)+.05*min(1,d))
    k=np.maximum(k*(1-m),0)*.95; al=1.; G=verlauf(*F['f']); g=im.astype(np.float32); glut=None
    if T>=aus:
        u=(T-aus)/(ende-aus)
        if ab in('schnitt','spalt'):     # zwei Haelften rutschen an der Schnittlinie auseinander
            yc=y0+(len(Z)-1)*ab_/2; w=-.62 if ab=='schnitt' else 1.5708-.04; nx,ny=-math.sin(w),math.cos(w); X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); sd=(X-x)*nx+(Y-yc)*ny; v=(1-(1-min(1,u*1.15))**2.2)*s*(.62 if ab=='schnitt' else .55); fx,fy=math.cos(w)*v*.35+nx*v,math.sin(w)*v*.35+ny*v; N=[]
            for q in(m,k):
                kn=np.clip(sd+.5,0,1).astype(np.float32); a_=cv2.warpAffine(q*kn,np.float32([[1,0,fx],[0,1,fy]]),(W,H)); b_=cv2.warpAffine(q*(1-kn),np.float32([[1,0,-fx],[0,1,-fy]]),(W,H)); N.append(np.maximum(a_,b_))
            m,k=N; al=1-max(0,(u-.45)/.55)**1.4; li=np.exp(-(sd/(3+9*(1-u)))**2)*np.clip(1.25-np.abs((X-x)*math.cos(w)+(Y-yc)*math.sin(w))/(s*(2.0 if ab=='schnitt' else 2.6)),0,1)*max(0,1-u*1.5); glut=li
        else:                            # verbrennt von unten nach oben
            r=np.random.RandomState(4); n=cv2.resize(r.rand(60,34).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)*.6+cv2.resize(r.rand(190,107).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)*.4; yo,yu=y0-s*.6,y0+(len(Z)-.4)*ab_; Y=(np.arange(H,dtype=np.float32)[:,None]-yo)/(yu-yo); f=(1-Y)*.72+n*.42-u*1.25; m0=m; m=m*np.clip(f*16,0,1); k=k*np.clip(f*16-.5,0,1); glut=np.exp(-np.abs(f)*13)*m0
    ra=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15))); sc=cv2.GaussianBlur(np.maximum(ra,k),(0,0),30); gl=cv2.GaussianBlur(m,(0,0),26)
    if art=='schwarz': g=g+np.array(F['gluh'],np.float32)*(gl*1.25*al*(1+.12*math.sin(T*31)))[...,None]
    else: g=g*(1-.46*al*sc)[...,None]+np.array(F['gluh'],np.float32)*(gl*.42*al)[...,None]
    g=g*(1-al*k*.92)[...,None]+np.array(F['rand'],np.float32)*(al*k*.92)[...,None]; ra=np.clip((cv2.GaussianBlur(ra,(0,0),2.2)-.30)/.40,0,1)*al; g=g*(1-ra)[...,None]+np.array(F['rand'],np.float32)*ra[...,None]; mm=(m*al)[...,None]; g=g*(1-mm)+G*mm; g+=255*(m*al*st*.55)[...,None]
    if glut is not None: g+=np.array((255,250,240) if art=='mond' else (70,190,255),np.float32)*np.clip(glut*1.5,0,1.4)[...,None]
    return np.clip(g,0,255).astype(np.uint8)
