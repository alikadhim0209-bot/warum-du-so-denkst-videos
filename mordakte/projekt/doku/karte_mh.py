# python3 karte_mh.py : Karten fuer MH370 -> mh370/bilder/k_*.jpg (Tiefenrelief des Meeres sichtbar) + k_erde.jpg (Kugel im 3D-Satellitenbild)
import numpy as np,math,os,re
from PIL import Image,ImageDraw,ImageFilter
src=open('/home/user/doku/karte_f.py').read().split("import sys\nA=")[0]
src=src.replace(",'ne_10m_rivers_europe','ne_10m_rivers_north_america')}",")}").replace("('ne_10m_rivers_lake_centerlines','ne_10m_rivers_europe','ne_10m_rivers_north_america')","('ne_10m_rivers_lake_centerlines',)")
src=src.replace("    sea=np.array([9,17,28])+np.array([16,30,46])*glow[...,None]\n","    sd=np.clip(shade(np.minimum(a,0),k*SEE),0,1.25)[...,None]; ti=np.clip(-a/6000,0,1)[...,None]; sea=(np.array([24,52,78])*(1-ti)+np.array([7,15,28])*ti)*(.55+.8*sd)+np.array([10,20,30])*glow[...,None]\n")
assert 'SEE' in src
SEE=.6
exec(src)
os.makedirs('mh370/bilder',exist_ok=True)
if __name__=='__main__':
    import sys
    A=dict(k_asien=(5,(84.0,-6.0,132.0,43.0),2600,.004,'mh370/bilder/k_asien.jpg',0),
           k_meer=(7,(92.0,0.0,109.0,11.0),3000,.008,'mh370/bilder/k_meer.jpg',0),
           k_sued=(4,(40.0,-46.0,126.0,16.0),2800,.0016,'mh370/bilder/k_sued.jpg',0))
    W=sys.argv[1:] or list(A)+['k_erde']
    for n in W:
        if n in A:make(*A[n])
    if 'k_erde' in W:
        B=(-180,-84,179.99,84);a=area(3,B);H,w=a.shape;O=np.zeros((1536,3072),np.float32);R=a[:, :]
        # Mercator -> Plattkarte
        la=90-(np.arange(1536)+.5)/1536*180;y=np.array([(my(84)-my(max(-84,min(84,l))))/(my(84)-my(-84))*(H-1) for l in la]);x=np.arange(3072)/3072*(w-1)
        y0=y.astype(int);x0=x.astype(int);O=np.array(Image.fromarray(R.astype('f')).resize((3072,H),1))[np.clip(np.round(y).astype(int),0,H-1)]
        m=Image.new('L',(6144,3072));d=ImageDraw.Draw(m)
        for ft in J['ne_10m_land']['features']:
            g=ft['geometry']
            for P in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]):d.polygon([((p[0]+180)/360*6144,(90-p[1])/180*3072) for p in P[0]],fill=255)
        m=np.array(m.resize((3072,1536),1))[...,None]/255.
        L=np.abs(la)[:,None,None];h=np.maximum(O,0)[...,None];s=np.clip(shade(np.maximum(O,0),.0011),0,1.25)[...,None];sd=np.clip(shade(np.minimum(O,0),.0006),0,1.2)[...,None]
        q=lambda c:np.array(c,float);lo=np.arange(3072)/3072*360-180
        gr=q([46,74,38]);sa=q([150,126,82]);ta=q([92,92,60]);ice=q([226,232,236])
        tro=np.exp(-(L/13)**2);wu=np.exp(-((L-24)/9)**2);land=ta+(gr-ta)*tro;G=lambda c,b:np.exp(-((lo-c)/b)**4)[None,:,None];W0=np.clip(G(25,52)+G(131,20)*(la[:,None,None]<0)+G(105,14)*(la[:,None,None]>30)*.7,0,1);W0=np.array(Image.fromarray((W0[...,0]*255).astype('uint8')).filter(ImageFilter.GaussianBlur(40)))[...,None]/255.;land=land+(sa-land)*np.clip(wu*1.1,0,1)*(.35+.65*W0)
        land=land+(q([120,108,92])-land)*np.clip(h/4500,0,1);land=land+(ice-land)*np.clip((L-66)/7,0,1);land=(land*.72+land.mean(2,keepdims=True)*.16)*(.5+.75*s)
        ti=np.clip(-O/5500,0,1)[...,None];sea=(q([34,92,128])*(1-ti)+q([9,30,62])*ti)*(.7+.5*sd)
        Image.fromarray(np.clip(land*m+sea*(1-m),0,255).astype('uint8')).save('mh370/bilder/k_erde.jpg',quality=92);print('k_erde')
