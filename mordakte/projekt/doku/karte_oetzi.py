# Karten für „Der Mord an Ötzi“: Kopie von karte_isdal.py. Aufruf in /home/user/doku: python3 karte_oetzi.py [europa] [joch]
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
def make(z,B,W,k,ks,name,res='10m',gb=3,gs=.35,grenzen=True):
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
    for ft in (nat(f'ne_{res}_admin_0_boundary_lines_land')['features'] if grenzen else []):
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

# Hochgebirge rund um das Tisenjoch: Relief in 10-m-Stufen, Schnee oben, Staatsgrenze als Linie
def joch(name,B=(10.70,46.68,11.00,46.90),W=3000,z=13):
    import heapq
    a=weich(area(z,B));H=round(W*a.shape[0]/a.shape[1]);a=np.array(Image.fromarray(a.astype('f')).resize((W,H),3));mpp=(B[2]-B[0])*111320*math.cos(math.radians(46.79))/W
    f=lambda p:((p[0]-B[0])/(B[2]-B[0])*W,(my(B[3])-my(p[1]))/(my(B[3])-my(B[1]))*H)
    k=1.25/mpp;gy,gx=np.gradient(a);s=np.clip(shade(a,k),0,1.2)[...,None];sl=np.sqrt(gx**2+gy**2)/mpp
    mix=lambda u,v,t:u*(1-t)+v*t;st=lambda x,p,q:np.clip((x-p)/(q-p),0,1)[...,None]
    wald=np.array([62,84,54]);wiese=np.array([112,122,78]);fels=np.array([128,120,110]);schnee=np.array([232,238,245])
    c=mix(wald,wiese,st(a,1750,2250));c=mix(c,fels,st(a+sl*260,2450,2850));r=np.random.default_rng(3).normal(size=(H//24+2,W//24+2));r=np.array(Image.fromarray(r.astype('f')).resize((W,H),3))
    c=mix(c,schnee,st(a-sl*620+r*45,2620,2860));o=c*(.36+.80*s)
    # Grenze: Verlauf auf dem Hauptkamm zwischen Stützpunkten aus Natural Earth; an der Fundstelle 92,56 m Abstand
    q=4;h=np.array(Image.fromarray(a).resize((W//q,H//q),1));ke=np.exp(-(np.arange(-27,28)/9.)**2/2);ke/=ke.sum();g=np.pad(h,27,mode='edge');g=np.apply_along_axis(lambda v:np.convolve(v,ke,'valid'),0,g);g=np.apply_along_axis(lambda v:np.convolve(v,ke,'valid'),1,g);kost=np.exp(-(h-g)/22.)+.06
    # Natural Earth teilt die Grenze Österreich–Italien in viele Stücke: an den Endpunkten zusammensetzen
    T0=[]
    for ft in nat('ne_10m_admin_0_boundary_lines_land')['features']:
        G=ft['geometry'];pr=ft['properties']
        if not G or {pr.get('ADM0_LEFT'),pr.get('ADM0_RIGHT')}!={'Austria','Italy'}:continue
        for L in(G['coordinates'] if G['type']=='MultiLineString' else [G['coordinates']]):
            if any(10.6<p[0]<11.12 and 46.6<p[1]<46.95 for p in L):T0.append([tuple(p[:2]) for p in L])
    nah=lambda p,r:abs(p[0]-r[0])+abs(p[1]-r[1])<2e-3
    K=T0.pop(0)
    while T0:
        for i,L in enumerate(T0):
            if nah(K[-1],L[0]):K=K+L[1:];break
            if nah(K[-1],L[-1]):K=K+L[-2::-1];break
            if nah(K[0],L[-1]):K=L[:-1]+K;break
            if nah(K[0],L[0]):K=L[:0:-1]+K;break
        else:print('nicht angeschlossen:',len(T0));break
        T0.pop(i)
    if K[0][0]>K[-1][0]:K=K[::-1]
    P=[]
    for p0,p1 in zip(K,K[1:]):
        n=max(1,int(math.hypot(p1[0]-p0[0],p1[1]-p0[1])/.002));P+=[(p0[0]+(p1[0]-p0[0])*i/n,p0[1]+(p1[1]-p0[1])*i/n) for i in range(n)]
    P=[p for p in map(f,P) if 0<=p[0]<W and 0<=p[1]<H]
    print('Stützpunkte',len(P));F=f((10.8405,46.7794));N=[]
    for p in P[::9]+[P[-1]]:
        x,y=int(p[0]/q),int(p[1]/q);R=26;y0,x0=max(0,y-R),max(0,x-R);w=(h-g)[y0:y+R,x0:x+R];j=np.unravel_index(w.argmax(),w.shape);N.append((y0+j[0],x0+j[1]))
    hh,ww=h.shape
    def weg(A,Z):
        D={A:0};V={};Q=[(0,A)]
        while Q:
            d,u=heapq.heappop(Q)
            if u==Z:break
            if d>D[u]:continue
            for i in(-1,0,1):
                for j in(-1,0,1):
                    v=(u[0]+i,u[1]+j)
                    if(i or j) and 0<=v[0]<hh and 0<=v[1]<ww:
                        e=d+kost[v]*math.hypot(i,j)
                        if e<D.get(v,1e18):D[v]=e;V[v]=u;heapq.heappush(Q,(e,v))
        R=[Z]
        while R[-1]!=A:R.append(V[R[-1]])
        return R[::-1]
    L=[];[L.extend(weg(N[i],N[i+1])[:-1]) for i in range(len(N)-1) if N[i]!=N[i+1]];L=[(x*q+q/2,y*q+q/2) for y,x in L]
    d=[math.hypot(x-F[0],y-F[1])*mpp for x,y in L];i=int(np.argmin(d));print('Kamm an der Fundstelle, Abstand m:',round(d[i]),'Bildpunkte je 92,56 m:',round(92.56/mpp,1))
    # nächster Punkt liegt 92,56 m nördlich (Vermessung 1991); Übergang weich
    z=(F[0]+.45*92.56/mpp,F[1]-.893*92.56/mpp);dx,dy=z[0]-L[i][0],z[1]-L[i][1];n=26;L=[(x+dx*math.exp(-((j-i)/n)**2),y+dy*math.exp(-((j-i)/n)**2)) for j,(x,y) in enumerate(L)]
    for _ in range(5):L=[L[0]]+[tuple((L[j-1][e]+2*L[j][e]+L[j+1][e])/4 for e in(0,1)) for j in range(1,len(L)-1)]+[L[-1]]
    print('Abstand danach m:',round(min(math.hypot(x-F[0],y-F[1]) for x,y in L)*mpp))
    S=2;m=Image.new('L',(W*S,H*S));u=Image.new('L',(W*S,H*S));ImageDraw.Draw(u).line([(x*S,y*S) for x,y in L],fill=255,width=20,joint='curve');dr=ImageDraw.Draw(m);t=0;T0=[]
    for p0,p1 in zip(L,L[1:]):
        t+=math.hypot(p1[0]-p0[0],p1[1]-p0[1])
        if t%46<31:dr.line([(p0[0]*S,p0[1]*S),(p1[0]*S,p1[1]*S)],fill=255,width=11)
    m,u=[np.array(i.resize((W,H),1).filter(ImageFilter.GaussianBlur(e)))[...,None]/255. for i,e in((m,.6),(u,5))]
    o=o*(1-.45*u);o=o*(1-m)+np.array([226,58,44])*m;Image.fromarray(np.clip(o,0,255).astype('uint8')).save(name,quality=93);print(name,W,H,round(W/H,2))
if 'europa' in sys.argv or len(sys.argv)<2:make(7,(-3,31,47,53),3200,.013,.004,'oetzi/bilder/k_europa.jpg',grenzen=False)
if 'joch' in sys.argv or len(sys.argv)<2:joch('oetzi/bilder/k_joch.jpg')
