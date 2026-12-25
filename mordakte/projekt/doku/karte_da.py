# python3 karte_da.py : Karten für „Die Schwarze Dahlie“ -> dahlie/bilder/k_kal.jpg, k_la.jpg (Straßennetz in k_la schematisch von Hand, Stand der 1940er ohne Autobahnen)
import os,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
src=open('/home/user/doku/karte_f.py').read().split("import sys\nA=")[0]
src=src.replace(",'ne_10m_rivers_europe','ne_10m_rivers_north_america')}",")}").replace("('ne_10m_rivers_lake_centerlines','ne_10m_rivers_europe','ne_10m_rivers_north_america')","('ne_10m_rivers_lake_centerlines',)")
exec(src)
os.chdir('/home/user/doku');os.makedirs('dahlie/bilder',exist_ok=True)
KAL=(-120.4,32.2,-115.1,34.7);LA=(-118.45,33.96,-118.18,34.13)
def netz(n,B):
    im=Image.open(n).convert('RGB');W,H=im.size;S=2
    f=lambda p:((p[0]-B[0])/(B[2]-B[0])*W*S,(my(B[3])-my(p[1]))/(my(B[3])-my(B[1]))*H*S)
    a=np.array(im).astype(float);a=np.array([22,30,42])*.55+a*.45  # ruhiger, dunkler Grund
    L=lambda:Image.new('L',(W*S,H*S))
    fein,haupt,wasser=L(),L(),L();df,dh,dw=map(ImageDraw.Draw,(fein,haupt,wasser))
    # Innenstadt: gedrehtes Raster um das Biltmore
    u=(.00285,.00420);v=(.00455,-.00262);o=(-118.2539,34.0498)  # u entlang Olive (NO), v quer dazu (SO)
    q=lambda i,j:(o[0]+u[0]*i*.42+v[0]*j*.30,o[1]+u[1]*i*.42+v[1]*j*.30)
    inn=[q(-14,-6),q(6,-6),q(6,9),q(-14,9)]
    # feines Raster: Ost-West und Nord-Süd
    x=B[0]
    i=0
    while x<B[2]:
        if x<-118.2: df.line([f((x,B[1])),f((x+.0002*math.sin(i),B[3]))],fill=150,width=5)
        x+=.00218;i+=1
    y=B[1]
    while y<34.105: df.line([f((B[0],y)),f((-118.2,y+.0004))],fill=150,width=5);y+=.00182
    ms=L();ImageDraw.Draw(ms).polygon([f(p) for p in inn],fill=255)
    fa=np.array(fein);fa[np.array(ms)>0]=0;fein=Image.fromarray(fa);df=ImageDraw.Draw(fein)
    for i in range(-14,7): df.line([f(q(i,-6)),f(q(i,9))],fill=190,width=6)
    for j in range(-6,10): df.line([f(q(-14,j)),f(q(6,j))],fill=190,width=6)
    OW=[(33.9746,-118.18),(33.9890,-118.18),(34.0037,-118.225),(34.0108,-118.225),(34.0183,-118.235),(34.0255,-118.235),(34.0328,-118.235),(34.0400,-118.25),(34.0445,-118.25),(34.0478,-118.25),(34.0528,-118.25),(34.0617,-118.25),(34.0690,-118.25),(34.0762,-118.26),(34.0836,-118.285),(34.0908,-118.285),(34.0981,-118.30),(34.1016,-118.29)]
    for la,e in OW: dh.line([f((B[0],la-.001)),f((-118.36,la)),f((e,la))],fill=255,width=15)
    NS=[(-118.4170,34.11),(-118.3965,34.10),(-118.3762,34.1016),(-118.3610,34.1016),(-118.3440,34.1016),(-118.3351,34.0617),(-118.3176,34.1016),(-118.3090,34.115),(-118.3003,34.115),(-118.2916,34.115),(-118.2826,34.045),(-118.2782,34.045),(-118.2740,34.045),(-118.2652,34.045),(-118.2564,34.045),(-118.2390,34.058)]
    for lo,n2 in NS: dh.line([f((lo,B[1])),f((lo,n2))],fill=255,width=15)
    fa=np.array(haupt);fa[np.array(ms)>0]=0;haupt=Image.fromarray(fa);dh=ImageDraw.Draw(haupt)
    for j in(-4,-1,1,3): dh.line([f(q(-14,j)),f(q(6,j))],fill=255,width=15)
    for i in(-9,-3,1,5): dh.line([f(q(i,-6)),f(q(i,9))],fill=255,width=15)
    dh.line([f((-118.2435,34.058)),f((-118.262,34.079)),f((-118.284,34.0915)),f((-118.30,34.0981))],fill=255,width=15,joint='curve')  # Sunset
    dw.line([f(p) for p in[(-118.262,34.13),(-118.240,34.105),(-118.226,34.083),(-118.2265,34.055),(-118.2290,34.035),(-118.222,34.018),(-118.195,33.995),(-118.180,33.96)]],fill=255,width=26,joint='curve')
    dw.line([f(p) for p in[(-118.45,33.985),(-118.42,34.0),(-118.39,34.017),(-118.365,34.028)]],fill=170,width=12,joint='curve')
    # Hügel im Norden ohne Raster
    hu=np.array(Image.fromarray((np.array(im.convert('L'))).astype('uint8')))
    h=area(12,B);h=np.array(Image.fromarray(h.astype('f')).resize((W,H),3));sm=np.array(Image.fromarray(h).resize((W//24,H//24),4).resize((W,H),3));steil=np.hypot(*np.gradient(sm));frei=np.clip(1-(steil-.35)/.5,0,1)
    frei=np.array(Image.fromarray((frei*255).astype('uint8')).filter(ImageFilter.GaussianBlur(9)))/255.
    k=lambda m:np.array(m.resize((W,H),1))/255.
    F_,H_,W_=k(fein)*frei,k(haupt)*np.maximum(frei,.25),k(wasser)
    gl=np.array(haupt.resize((W,H),1).filter(ImageFilter.GaussianBlur(9)))/255.*frei
    rg=np.random.default_rng(4);bl=np.array(Image.fromarray((rg.random((H//32,W//42))*255).astype('uint8')).resize((W,H),0))/255.
    a=a+(np.array([58,66,78])-a)*(frei*(.12+.34*bl))[...,None]  # Baublöcke verschieden hell
    a=a+(np.array([112,124,140])-a)*(F_*.6)[...,None]
    a=a+np.array([60,46,22])*(gl*1.0)[...,None]
    a=a+(np.array([186,176,150])-a)*(H_*.8)[...,None]
    a=a+(np.array([20,62,104])-a)*(W_*.9)[...,None]
    Image.fromarray(np.clip(a,0,255).astype('uint8')).save(n,quality=92)
import sys
if 'la' not in sys.argv:make(9,KAL,3200,.006,'dahlie/bilder/k_kal.jpg',0)
if "kal" in sys.argv:sys.exit()
make(13,LA,3400,.05,'dahlie/bilder/k_la.jpg',2)
netz('dahlie/bilder/k_la.jpg',LA)
