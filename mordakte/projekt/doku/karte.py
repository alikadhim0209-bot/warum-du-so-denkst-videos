import math,io,requests,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as T
def tile(z,x,y):
    r=requests.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=30); a=np.array(Image.open(io.BytesIO(r.content)).convert('RGB')).astype(float); return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def area(z,B):
    n=2**z; fx=lambda l:(l+180)/360*n; fy=lambda a:(1-math.asinh(math.tan(math.radians(a)))/math.pi)/2*n
    x0,x1,y0,y1=fx(B[0]),fx(B[2]),fy(B[3]),fy(B[1]); xs=range(int(x0),int(math.ceil(x1)));ys=range(int(y0),int(math.ceil(y1)))
    r=list(T(24).map(lambda q:tile(z,*q),[(x,y) for y in ys for x in xs])); m=np.vstack([np.hstack(r[i*len(xs):(i+1)*len(xs)]) for i in range(len(ys))])
    c=lambda v,o:int(round((v-o)*256)); return m[c(y0,ys[0]):c(y1,ys[0]),c(x0,xs[0]):c(x1,xs[0])]
def shade(a,k):
    gy,gx=np.gradient(a); s=(-gx*k+ -gy*k*-1+1)/np.sqrt((gx*k)**2+(gy*k)**2+1)/1.732; return s
import requests,numpy as np,math,json
from PIL import Image,ImageDraw,ImageFilter; 
U='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
J={k:requests.get(U+k+'.geojson',timeout=60).json() for k in('ne_10m_land','ne_10m_admin_0_boundary_lines_land','ne_10m_lakes','ne_10m_rivers_lake_centerlines','ne_10m_rivers_europe','ne_10m_rivers_north_america')}
my=lambda a:math.log(math.tan(math.pi/4+math.radians(max(-84,min(84,a)))/2))
def make(z,B,W,k,name,q):
    a=area(z,B); H=round(W*a.shape[0]/a.shape[1]); a=np.array(Image.fromarray(a.astype('f')).resize((W,H),3)); S=2
    f=lambda p:((p[0]-B[0])/(B[2]-B[0])*W*S,(my(B[3])-my(p[1]))/(my(B[3])-my(B[1]))*H*S)
    m=Image.new('L',(W*S,H*S)); d=ImageDraw.Draw(m)
    for n,c in(('ne_10m_land',255),('ne_10m_lakes',0)):
        for ft in J[n]['features']:
            g=ft['geometry']; 
            if not g: continue
            for P in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]):
                x=[p[0] for p in P[0]];y=[p[1] for p in P[0]]
                if max(x)<B[0] or min(x)>B[2] or max(y)<B[1] or min(y)>B[3]: continue
                d.polygon([f(p) for p in P[0]],fill=c)
    b=Image.new('L',(W*S,H*S)); d=ImageDraw.Draw(b)
    for ft in J['ne_10m_admin_0_boundary_lines_land']['features']:
        g=ft['geometry']
        for L in (g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]): d.line([f(p) for p in L],fill=150,width=4)
    fl=Image.new('L',(W*S,H*S)); d=ImageDraw.Draw(fl)
    for n in('ne_10m_rivers_lake_centerlines','ne_10m_rivers_europe','ne_10m_rivers_north_america'):
        for ft in J[n]['features']:
            g=ft['geometry']
            if not g: continue
            for L in (g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]):
                if len(L)>1 and any(B[0]<p[0]<B[2] and B[1]<p[1]<B[3] for p in L): d.line([f(p) for p in L],fill=255,width=9,joint='curve')
    fl=np.array(fl.resize((W,H),1))[...,None]/255.
    m=np.array(m.resize((W,H),1))/255.;
    if q==1: m=np.array(Image.fromarray(((a>.6)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)))/255.
    b=np.array(b.resize((W,H),1))/255.
    glow=np.array(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(14)))/255.
    h=np.maximum(a,0); s=np.clip(shade(h,k),0,1.2)[...,None]; el=np.clip(h/2500,0,1)[...,None]
    land=(np.array([44,56,72])*(1-el)+np.array([104,112,124])*el)*(.45+.95*s); land=land+(np.array([150,170,190])-land)*b[...,None]*.55
    land=land+(np.array([22,42,66])-land)*fl*(0 if q==2 else .9)
    sea=np.array([9,17,28])+np.array([16,30,46])*glow[...,None]
    o=land*m[...,None]+sea*(1-m[...,None]); Image.fromarray(np.clip(o,0,255).astype('uint8')).save(name,quality=94); print(name,W,H)
import sys
A=[(6,(5,45.5,17,55.5),3200,.004,'hk/bilder/k_de.jpg',0),(10,(10.6,48.1,12.1,49.0),3200,.02,'hk/bilder/k_bay.jpg',0),
(11,(-122.75,37.55,-122.15,38.05),3600,.02,'alca/bilder/k_bay.jpg',1),(5,(-128,24,-66,50),4200,.002,'alca/bilder/k_us.jpg',0),(6,(-90,-35,-30,36),2600,.002,'alca/bilder/k_am.jpg',0),
(7,(-128.5,43.6,-116.5,49.4),3600,.006,'cooper/bilder/k_nw.jpg',0),(11,(-123.0,45.5,-121.9,46.2),3400,.02,'cooper/bilder/k_col.jpg',0)]
for a in A:
    try:make(*a)
    except Exception as e:print(a[4],repr(e)[:200])
