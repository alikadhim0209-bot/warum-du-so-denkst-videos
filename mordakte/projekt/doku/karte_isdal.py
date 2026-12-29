# Karten für „Die Isdal-Frau": natürliche Farben, Meeresrelief. Kopie von flight19/karte_f19.py. Aufruf in /home/user/doku: python3 karte_isdal.py
import math,io,sys,requests,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from concurrent.futures import ThreadPoolExecutor as T
def tile(z,x,y):
    n=2**z
    for v in range(4):
        r=requests.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x%n}/{y}.png',timeout=30)
        if r.ok:break
    r.raise_for_status();a=np.array(Image.open(io.BytesIO(r.content)).convert('RGB')).astype(float);return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def area(z,B):
    n=2**z;fx=lambda l:(l+180)/360*n;fy=lambda a:(1-math.asinh(math.tan(math.radians(a)))/math.pi)/2*n
    x0,x1,y0,y1=fx(B[0]),fx(B[2]),fy(B[3]),fy(B[1]);xs=range(int(x0),int(math.ceil(x1)));ys=range(int(y0),int(math.ceil(y1)))
    r=list(T(16).map(lambda q:tile(z,*q),[(x,y) for y in ys for x in xs]));m=np.vstack([np.hstack(r[i*len(xs):(i+1)*len(xs)]) for i in range(len(ys))])
    c=lambda v,o:int(round((v-o)*256));return m[c(y0,ys[0]):c(y1,ys[0]),c(x0,xs[0]):c(x1,xs[0])]
def shade(a,k):
    gy,gx=np.gradient(a);return (-gx*k+gy*k+1)/np.sqrt((gx*k)**2+(gy*k)**2+1)/1.732
def weich(a):
    for x in(0,1):
        for _ in range(2):a=(np.roll(a,1,x)+2*a+np.roll(a,-1,x))/4
    return a
U='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';J={}
def nat(k):
    if k not in J:J[k]=requests.get(U+k+'.geojson',timeout=90).json()
    return J[k]
my=lambda a:math.log(math.tan(math.pi/4+math.radians(max(-84,min(84,a)))/2))
def make(z,B,W,k,ks,name,res='10m',gb=3,gs=.35):
    a=area(z,B);H=round(W*a.shape[0]/a.shape[1]);a=np.array(Image.fromarray(a.astype('f')).resize((W,H),3));S=2
    # eine Kopie je Verschiebung um 360 Grad
    f=lambda p,o:((p[0]+o-B[0])/(B[2]-B[0])*W*S,(my(B[3])-my(p[1]))/(my(B[3])-my(B[1]))*H*S)
    m=Image.new('L',(W*S,H*S));d=ImageDraw.Draw(m)
    for n in(f'ne_{res}_land',)+(('ne_10m_minor_islands',) if res=='10m' else ()):
        for ft in nat(n)['features']:
            g=ft['geometry']
            if not g:continue
            for P in(g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]):
                x=[p[0] for p in P[0]];y=[p[1] for p in P[0]]
                if max(y)<B[1] or min(y)>B[3]:continue
                for o in(0,360):
                    if max(x)+o<B[0] or min(x)+o>B[2]:continue
                    d.polygon([f(p,o) for p in P[0]],fill=255)
    b=Image.new('L',(W*S,H*S));d=ImageDraw.Draw(b)
    for ft in nat(f'ne_{res}_admin_0_boundary_lines_land')['features']:
        g=ft['geometry']
        if not g:continue
        for L in(g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]):
            for o in(0,360):d.line([f(p,o) for p in L],fill=130 if gs<.5 else 255,width=gb)
    m=np.array(m.resize((W,H),1))/255.;b=np.array(b.resize((W,H),1))/255.
    gl=np.array(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(12)))/255.
    h=np.maximum(a,0);s=np.clip(shade(h,k),0,1.2)[...,None];el=np.clip(h/2500,0,1)[...,None]
    la=np.degrees(2*np.arctan(np.exp(np.linspace(my(B[3]),my(B[1]),H)))-math.pi/2)[:,None,None]
    tr=np.clip(1-abs(la-30)/8,0,1) # Süden trocken, Europa grün
    gr=np.array([92,108,70])*(1-tr)+np.array([170,148,106])*tr;be=np.array([134,122,100])
    land=(gr*(1-el)+be*el)*(.42+.92*s);land=land+(np.array([225,220,205])-land)*b[...,None]*gs
    # Meeresboden: dunkel, mit leichtem Relief
    t=np.minimum(a,0);ss=np.clip(shade(weich(t),ks),0,1.2)[...,None];ti=np.clip(1+t/6500,0,1)[...,None]
    sea=(np.array([10,24,40])*(1-ti)+np.array([24,58,82])*ti)*(.62+.66*ss)+np.array([14,28,40])*gl[...,None]*.8
    fl=np.exp(np.minimum(weich(a),0)/14);fl=(np.array(Image.fromarray((fl*255).astype('uint8')).filter(ImageFilter.GaussianBlur(26)))/255.)[...,None];sea=sea+(np.array([52,122,132])-sea)*fl*.62 # flache Bänke hell
    o=land*m[...,None]+sea*(1-m[...,None]);Image.fromarray(np.clip(o,0,255).astype('uint8')).save(name,quality=93);print(name,W,H,round(W/H,2))
if 'reise' in sys.argv or len(sys.argv)<2:make(6,(-48.5,30,61.5,71.5),3000,.012,.003,'isdal/bilder/k_reise.jpg',res='50m')
if 'herkunft' in sys.argv or len(sys.argv)<2:make(8,(2,46.5,14,52.5),3000,.02,.004,'isdal/bilder/k_herkunft.jpg',gb=9,gs=.8)
