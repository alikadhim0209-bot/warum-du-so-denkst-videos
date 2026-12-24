"""Gewebe-Kacheln (selbst gerechnet, 256x256x10, RGBA = Normale x, Normale y, Helligkeit, Rauheit) -> daten/kleidung/gewebe.bin.gz"""
import numpy as np,sys,os
from scipy.ndimage import gaussian_filter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import gemeinsam
n=256; y,x=np.mgrid[0:n,0:n]/n; tau=2*np.pi; rs=np.random.default_rng(7); W=lambda s,q=0:(lambda a:(a-a.mean())/a.std())(gaussian_filter(rs.standard_normal((n,n)),s,mode='wrap'))
L=[]
def lage(name,mass,h,hell,rau,st):
    """h Höhe (beliebig), st Normalenstärke, hell ~1, rau ~0 Abweichung"""
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2*st; gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2*st; l=np.sqrt(1+gx*gx+gy*gy); L.append((name,mass,np.stack([-gx/l*.5+.5,-gy/l*.5+.5,np.clip(hell*.5,0,1),np.clip(.5+rau,0,1)],-1)))
# 0 glatt
h=W(1.2)*.4+W(4); lage('glatt',.10,h,1+W(3)*.012,W(3)*.03,.12)
# 1 Jersey: feine Maschenreihen
def masche(nx,ny,scharf=1.):
    u=(x*nx)%1-.5; v=(y*ny); d=abs(u); s=(v+d*1.5)%1; return np.cos(u*tau)*.35+(np.sin(s*np.pi)**scharf)*np.exp(-((d-.24)/.20)**2)
h=masche(32,40); lage('jersey',.075,h+W(3)*.10,1+(h-h.mean())*.10+W(10)*.02,W(6)*.03,1.3)
# 2 Leinwand
def leinen(m,unr=.25):
    a=np.abs(np.sin(x*m*np.pi)); b=np.abs(np.sin(y*m*np.pi)); sch=np.sign(np.sin(x*m*np.pi)*np.sin(y*m*np.pi)); k=1+unr*W((6,.8)); s=1+unr*W((.8,6)); return np.where(sch>0,a*.8*s+.3,b*.8*k+.3)
h=leinen(48); lage('leinwand',.06,h,1+(h-h.mean())*.10+W((12,.7))*.018+W((.7,12))*.018,W(5)*.03,1.1)
# 3 Denim-Köper: schräge Grate, helle Schussfäden, Melierung
g=np.sin((x*44+y*44)*tau); f=np.sin((x*88)*tau); h=g*.7+f*.25*(g>0); weiss=np.clip(-g-.25,0,1)*(.5+.5*np.sin(y*88*tau))
lage('denim',.085,h+W(1)*.25,.93+weiss*.55+W((14,.8))*.055+W(1.2)*.045,W(6)*.04,1.0)
# 4 Strick grob
h=masche(12,16,.8)+W(1.0)*.10; lage('strick',.075,h,.90+np.clip(h,-.6,1.2)*.17+W(1.3)*.025,W(5)*.03,3.0)
# 5 Rippe
r=np.cos(x*10*tau); h=np.sign(r)*np.abs(r)**.6*1.5+masche(40,44)*.35; lage('rippe',.06,h,.92+.10*(r>-.2)*np.abs(r)+.03*W(2),W(5)*.02,1.5)
# 6 Cord
c=np.abs(np.sin(x*12*np.pi))**.55; h=c*4+W((3,1))*.18; lage('cord',.05,h,.72+.34*c+W((5,1.5))*.04,-.05+.06*c,1.7)
# 7 Leder: Narben (Voronoi)
p=rs.random((420,2)); from scipy.spatial import cKDTree
P=np.vstack([p+[i,j] for i in (-1,0,1) for j in (-1,0,1)]); d,_=cKDTree(P).query(np.c_[x.ravel()+W(6).ravel()*.004,y.ravel()+W(6).ravel()*.004],2); v=(d[:,1]-d[:,0]).reshape(n,n); v=np.clip(v/.018,0,1); h=gaussian_filter(v,1,mode='wrap')*1.6+W(8)*.3; lage('leder',.055,h,.92+.09*v+W(14)*.02,.05-.10*v,1.3)
# 8 Wolltuch / Tweed: Filz mit Noppen
h=W(1.1)*.5+W(2.4)*.6+leinen(26)*.8; lage('wolle',.075,h,1+W(1.0)*.075+W((1.1,2.2))*.05,W(4)*.03,.75)
# 9 Frottee / Fleece
h=W(1.6)+W(3.2)*.9; lage('fleece',.09,h,.97+h*.045,W(4)*.02,1.1)
# 10 Nylon, feines Karo
q=np.maximum(np.exp(-((((x*8)%1)-.5)/.05)**2),np.exp(-((((y*8)%1)-.5)/.05)**2)); lage('nylon',.05,q*.8+leinen(64,.05)*.3+W(6)*.25,1+q*.05,-q*.05,.7)
P=gemeinsam.Paket(namen=[a for a,_,_ in L],masse=[b for _,b,_ in L],groesse=n); P.feld('bild',np.round(np.stack([c for *_,c in L])*255).astype(np.uint8)); P.schreiben(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','daten','kleidung','gewebe.bin.gz'))
from PIL import Image
if len(sys.argv)>1: Image.fromarray(np.vstack([np.hstack([np.round(c[...,[2,2,2]]*255).astype(np.uint8) for *_,c in L]),np.hstack([np.round(np.dstack([c[...,0],c[...,1],c[...,0]*0+1])*255).astype(np.uint8) for *_,c in L])])).save(sys.argv[1])
