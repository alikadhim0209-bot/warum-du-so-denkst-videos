# Nimmt den losen Haken der Oeljacke (sets/e11_leuchtturm.py, frueher Zeile 208) aus fertigen Stuetzbildern der Ansicht s, ohne neu zu rechnen. Aufruf im Ordner was-waere-wenn:
#   python3 engine/retusche.py --zeigen e11_leuchtturm_s_sitz ...   nur ansehen: vorher und nachher in /tmp/ret.jpg
#   python3 engine/retusche.py e11_leuchtturm_s_sitz ...            schreiben, je Fahrt einmal (Merkdatei 'retusche'), danach gelten alte Zwischenbilder als veraltet
import sys,os,json,hashlib,time
sys.path.insert(0,'engine')
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation,gaussian_filter
from fahrt import blick,W
A,B=np.array((1.45,.3,1.8)),np.array((1.45,.1,1.82));zeig='--zeigen' in sys.argv;crops=[]
for n in [a for a in sys.argv[1:] if a[0]!='-']:
    d='build/fahrten/'+n;F=json.load(open(d+'/fahrt.json'));neu=0
    if os.path.exists(d+'/retusche') and not zeig: continue
    for i,k in enumerate(F['stuetzen']):
        if n.endswith('s_ruettel') and i in (0,1): continue
        U=np.linspace(.86,1.12,40) if n.endswith('s_ruettel') else np.linspace(-.12,1.12,60)
        p=f'{d}/k{i}.png';im=np.asarray(Image.open(p).convert('RGB')).astype(float);h,w=im.shape[:2]
        c,r,f=np.array(k['pos'],float),np.array(blick(k['pos'],k['ziel'])),k['linse']/36*W*F['mass']
        M=np.zeros((h,w),bool);rad=0
        for u in U:
            q=r@(A+(B-A)*u-c)
            if q[2]<.2: continue
            x,y=w/2+q[0]/q[2]*f,h/2+q[1]/q[2]*f;rad=max(3,.014*f/q[2]*1.7+2)
            if not(-40<x<w+40 and -40<y<h+40): continue
            Y,X=np.ogrid[:h,:w];M|=(X-x)**2+(Y-y)**2<rad**2
        if not M.any(): continue
        ys,xs=np.where(M);b=(max(0,xs.min()-60),max(0,ys.min()-60),min(w,xs.max()+60),min(h,ys.max()+60));alt=im[b[1]:b[3],b[0]:b[2]].copy()
        if k.get('felder') and not any(x0<xs.max() and x1>xs.min() and y0<ys.max() and y1>ys.min() for x0,y0,x1,y1 in k['felder']): continue
        a=alt.copy();m=M[b[1]:b[3],b[0]:b[2]];a[m]=alt[~m].mean(0);
        kern=np.zeros_like(m);kern[:]=m
        from scipy.ndimage import binary_erosion
        ke=binary_erosion(m,iterations=max(1,int(rad*.45)));ring=binary_dilation(m,iterations=8)&~m
        if k.get('felder') and (not ke.any() or np.median(alt[ring].sum(1))-np.median(alt[ke].sum(1))<45): continue
        for s in (24,12,6,3,1.5):
            for _ in range(30):
                g=np.stack([gaussian_filter(a[...,j],s) for j in range(3)],-1);a[m]=g[m]
        if n.endswith('s_dreht'):
            v=int(m.any(1).sum()+6);ya,xa=np.where(m);fe=gaussian_filter(m.astype(float),2)[...,None];o=im[np.minimum(h-1,b[1]+np.arange(a.shape[0])+v)][:,b[0]:b[2]];tief=np.stack([gaussian_filter(o[...,j],10) for j in range(3)],-1);a=alt*(1-np.clip(fe*2,0,1))+(a+o-tief)*np.clip(fe*2,0,1)
        if n.endswith('s_ruettel'):
            hi=alt[:,-40:].mean(1);S=alt.sum(2);him=hi.sum(1)[:,None];q=binary_dilation(m,iterations=4)&(S<him*.86);q&=np.arange(a.shape[1])[None,:]>np.where(m)[1].min();q=binary_dilation(q,iterations=2)&(S<him*1.15);fe=gaussian_filter(q.astype(float),.7)[...,None];a=alt*(1-fe)+hi[:,None]*fe
        crops.append((n[17:],i,alt,a))
        if not zeig: im[b[1]:b[3],b[0]:b[2]]=a;Image.fromarray(im.clip(0,255).astype('uint8')).save(p);neu+=1
    if not zeig:
        F['stand']=hashlib.md5((n+str(time.time())).encode()).hexdigest()[:8];json.dump(F,open(d+'/fahrt.json','w'),indent=1);open(d+'/retusche','w').write(str(neu));print(n,neu)
if crops:
    B_=Image.new('RGB',(6*320,((len(crops)+2)//3)*170))
    from PIL import ImageDraw
    g=ImageDraw.Draw(B_)
    for j,(n,i,a,b) in enumerate(crops):
        for q,z in enumerate((a,b)):
            t=Image.fromarray(z.clip(0,255).astype('uint8'));t.thumbnail((315,165));B_.paste(t,((j%3)*640+q*320,j//3*170))
        g.text(((j%3)*640+4,j//3*170+2),f'{n} {i}',fill='yellow')
    B_.save('/tmp/ret.jpg')
print(len(crops))
