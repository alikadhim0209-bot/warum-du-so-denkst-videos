import numpy as np, cv2, math, os
import OpenEXR
def sm(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def srgb(x): x=np.clip(x,0,None); return np.where(x<=0.0031308,x*12.92,1.055*np.power(np.maximum(x,1e-8),1/2.4)-0.055)
def lin(x): return np.where(x<=0.04045,x/12.92,np.power((np.maximum(x,0)+0.055)/1.055,2.4))
def flicken(p,*K):
    """nachgerenderten Ausschnitt (Gesicht, Narben, Maul) einsetzen, falls es ihn gibt"""
    d,b=os.path.split(p); m=f"{d}/{os.environ.get('FLICKEN','m')}/{b}"; j=m[:-4]+'.json'
    if os.path.basename(d) in('m','mt') or not os.path.exists(j) or not os.path.exists(m): return K
    import json; J=json.load(open(j))
    if J.get('leer'): return K
    H,W=K[1].shape; e=3; r=slice(J['y0']+e*(J['y0']>0),J['y1']-e*(J['y1']<H)),slice(J['x0']+e*(J['x0']>0),J['x1']-e*(J['x1']<W)); N=_lesen(m)   # Randpixel weglassen: sie sind nur halb gerechnet
    for a,n in zip(K,N): a[r]=n[r]
    return K
def read_exr(p): return flicken(p,*_lesen(p))
def _lesen(p):
    with OpenEXR.File(p,separate_channels=True) as f:
        ch=f.parts[0].channels; g=lambda k:[np.asarray(ch[n].pixels,np.float32) for n in ch if n.endswith(k)][0]; nm=list(ch)
        def pick(pass_,c): return np.asarray(ch[[n for n in nm if pass_ in n and n.endswith('.'+c)][0]].pixels,np.float32)
        rgb=np.stack([pick('Combined','B'),pick('Combined','G'),pick('Combined','R')],-1); a=pick('Combined','A')
        z=np.asarray(ch[[n for n in nm if 'Depth' in n][0]].pixels,np.float32); nr=np.stack([pick('Normal',c) for c in 'XYZ'],-1); idc=np.asarray(ch[[n for n in nm if '.ID.' in n or n.endswith('ID')][0]].pixels,np.float32)
    return rgb,a,z,nr,idc
_sky={}
def sky_plate(name,W_):
    if name not in _sky: _sky[name]=cv2.imread(f'{W_}/sky/{name}.png').astype(np.float32)/255
    return _sky[name]
def sky_view(S,h,w,cam,yaw0,hspan,vh,vspan,spin=0,zoom=1.0,center=(0.5,0.6)):
    """Himmelsplatte passend zur Kameradrehung abtasten. cam: (R 3x3, fpx)"""
    R,f=cam; H,Wd=S.shape[:2]; X,Y=np.meshgrid((np.arange(w,dtype=np.float32)-w/2)/f,-(np.arange(h,dtype=np.float32)-h/2)/f); d=np.stack([X,Y,-np.ones_like(X)],-1)@R.T.astype(np.float32)
    yaw=np.arctan2(d[...,0],d[...,1])-yaw0; yaw=(yaw+np.pi)%(2*np.pi)-np.pi; pit=np.arctan2(d[...,2],np.hypot(d[...,0],d[...,1]))
    u=0.5+yaw/hspan; v=vh-pit/vspan
    if spin or zoom!=1:
        cu,cv_=center; du=(u-cu)*hspan; dv=(v-cv_)*vspan; c,s=math.cos(spin),math.sin(spin); r=np.hypot(du,dv); 
        u=cu+(c*du-s*dv)/zoom/hspan; v=cv_+(s*du+c*dv)/zoom/vspan
    return cv2.remap(S,(u*Wd).astype(np.float32),(v*H).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def blur(im,s):
    k=max(1,int(s/3)); 
    if k>1:
        h,w=im.shape[:2]; q=cv2.resize(im,(max(1,w//k),max(1,h//k)),interpolation=cv2.INTER_AREA); q=cv2.GaussianBlur(q,(0,0),s/k); return cv2.resize(q,(w,h),interpolation=cv2.INTER_LINEAR)
    return cv2.GaussianBlur(im,(0,0),s)
def lines(z,n,idc,a,strength=1.0,scale=1.0):
    d=np.where(a>0.02,z,1e4); iz=1.0/np.maximum(d,1e-3); e=np.zeros_like(z)
    for dx,dy in ((1,0),(0,1),(1,1),(1,-1)):
        s=lambda q: np.roll(np.roll(q,dx,1),dy,0); t=lambda q: np.roll(np.roll(q,-dx,1),-dy,0)
        lap=np.abs(s(iz)+t(iz)-2*iz)*d; e=np.maximum(e,sm(lap,0.05,0.13)); dn=1-(n*s(n)).sum(-1); e=np.maximum(e,sm(dn,0.42,0.85)*0.85*(d<40)*(np.abs(idc-0.35)>0.02)); e=np.maximum(e,sm(np.abs(idc-s(idc)),0.05,0.10)*0.9*(d<60))
    st=idc>.85; e=np.where(st,e*.0,np.where(cv2.dilate(st.astype(np.uint8),np.ones((3,3),np.uint8))>0,e*.45,e)); e=np.where(cv2.dilate((idc>.975).astype(np.uint8),np.ones((5,5),np.uint8))>0,e*.08,e); e[0]=e[-1]=0; e[:,0]=e[:,-1]=0; e=cv2.GaussianBlur(e.astype(np.float32),(0,0),0.65*scale)*1.35; return np.clip(e,0,1)*strength*(0.25+0.75*np.exp(-d/70))*(a>0.02)
def rays(m,cx,cy,n=6,decay=0.90,span=0.55):
    h,w=m.shape[:2]; q=4; s=cv2.resize(m,(w//q,h//q),interpolation=cv2.INTER_AREA); cx/=q; cy/=q; acc=s.copy(); 
    st=span/2
    for i in range(n):
        f=1-st; M=np.float32([[f,0,cx*(1-f)],[0,f,cy*(1-f)]]); acc=(acc+cv2.warpAffine(acc,M,(s.shape[1],s.shape[0]),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP))/2; st/=2
    return cv2.resize(acc,(w,h),interpolation=cv2.INTER_LINEAR)
def particles(im,z,cam,campos,t,wind,n,col,size,seed=1,box=(9,9,6),streak=0.03,add=True):
    """Asche/Glut/Staub, im Raum um die Kamera, mit Tiefentest"""
    R,f=cam; h,w=im.shape[:2]; rs=np.random.RandomState(seed); b=np.array(box,float); p0=rs.rand(n,3)*b; vel=np.array(wind)*(0.6+0.8*rs.rand(n,1))+rs.randn(n,3)*0.25; sz=size*(0.4+1.2*rs.rand(n)**2); ph=rs.rand(n)*6
    L=np.zeros((h,w),np.float32); streak=streak*0.6
    def proj(p): c=(p-campos)@R; return c
    pos=p0+vel*t+0.15*np.sin(t*2+ph)[:,None]; cen=campos-R[:,2]*b[1]*0.5; pos=(pos-(cen-b/2))%b+(cen-b/2); c=proj(pos); c2=proj(pos-vel*streak)
    for i in np.where(c[:,2]<-0.35)[0]:
        d=-c[i,2]; x,y=w/2+f*c[i,0]/d,h/2-f*c[i,1]/d
        if not(0<=x<w and 0<=y<h) or z[int(y),int(x)]<d: continue
        d2=max(0.2,-c2[i,2]); x2,y2=w/2+f*c2[i,0]/d2,h/2-f*c2[i,1]/d2; r=min(3.0*h/1920,max(0.6,sz[i]*f/d)); foc=1.0 if d>1.2 else 0.35; tmp=min(1,0.45+0.55*math.sin(ph[i]+t*3)**2)*foc
        cv2.line(L,(int(x*8),int(y*8)),(int(x2*8),int(y2*8)),float(tmp),max(1,int(round(r*2))),cv2.LINE_AA,3)
    L=L[...,None]*np.array(col,np.float32); return im+L if add else im*(1-L.max(-1,keepdims=True))+L
_gr=[None]
def entkoernen(q):
    """einzelne verirrte Bildpunkte (nur 1 Abtastung) durch den Mittelwert der Nachbarn ersetzen"""
    q=q.astype(np.float32); m=cv2.medianBlur(q[...,:3].copy(),3); d=np.abs(q[...,:3]-m).max(-1); aus=(d>.10).astype(np.float32); n=cv2.boxFilter(aus,-1,(3,3),normalize=False); w=np.clip((d-.10)/.10,0,1)*np.clip((5.5-n)/2,0,1); o=q.copy(); o[...,:3]=q[...,:3]*(1-w[...,None])+m*w[...,None]; return o
def finish(exr,W_,cam,campos,P,t):
    """P: Parameter der Einstellung"""
    rgb,a,z,n,idc=read_exr(exr); h0,w0=a.shape
    if P.get('korn1'): rgb=entkoernen(rgb)
    if P.get('haar'):   # Haare beruhigen
        hm=(np.abs(idc-0.35)<0.02).astype(np.uint8); hm=cv2.erode(cv2.morphologyEx(hm,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)),np.ones((3,3),np.uint8)); ys,xs=np.where(hm>0)
        if len(ys):
            y0,y1,x0,x1=max(0,ys.min()-8),ys.max()+9,max(0,xs.min()-8),xs.max()+9; q=rgb[y0:y1,x0:x1].copy(); f=np.dstack([cv2.medianBlur(q[...,i].astype(np.float32),5) for i in range(3)]); f=cv2.bilateralFilter(f,7,0.12,2.2); mm=cv2.GaussianBlur(hm[y0:y1,x0:x1].astype(np.float32),(0,0),0.8)[...,None]; rgb=rgb.copy(); rgb[y0:y1,x0:x1]=q*(1-mm)+f*mm
    w,h=P.get('res',(w0,h0)); cam=(cam[0],cam[1]*h); e0=lines(np.where(a>0.02,z,1e4),n,idc,a,P.get('line',0.85),1.0)
    if P.get('haar'): e0=e0*(1-0.75*cv2.GaussianBlur(cv2.erode(hm,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1.0))
    if (w,h)!=(w0,h0):
        rgb,a,e0=[cv2.resize(q,(w,h),interpolation=cv2.INTER_CUBIC) for q in (np.maximum(rgb,0),a,e0)]; z,idc=[cv2.resize(q,(w,h),interpolation=cv2.INTER_NEAREST) for q in (z,idc)]; rgb=np.maximum(rgb,0); e0=np.clip(e0,0,1)
    k=h/1920
    if P.get('pad'):   # Bild oben/unten verlaengern (Himmel), damit die Figur tiefer ruecken kann
        q=int(P['pad']*k); rgb=np.pad(rgb,((q,q),(0,0),(0,0))); a,e0,z,idc=[np.pad(v,((q,q),(0,0))) for v in (a,e0,z,idc)]; h=h+2*q
    P['_figur']=np.clip(a,0,1)*(z<P.get('figz',8))
    if P.get('haar_dunkel') and P.get('haar'): rgb=rgb*(1-P['haar_dunkel']*cv2.GaussianBlur((np.abs(idc-0.35)<0.02).astype(np.float32),(0,0),.8))[...,None]
    if P.get('haar_rand'):   # feine Lichtkante um die Haare, nur wo dahinter Ferne ist
        m_=(np.abs(idc-0.35)<0.02).astype(np.uint8); m_=cv2.morphologyEx(m_,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); fern=((z>12)|(a<.02)).astype(np.uint8); b_=cv2.dilate(fern,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))*m_; b_=cv2.GaussianBlur(b_.astype(np.float32),(0,0),1.3)[...,None]*np.clip(a,0,1)[...,None]; rgb=rgb*(1-b_)+np.array(P['haar_rand'],np.float32)*b_
    a=np.clip(a,0,1); im=srgb(rgb/np.maximum(a,1e-4)[...,None]*(a>1e-3)[...,None]); hot=np.clip(im-1,0,4); klar=P.get('klar',0)*cv2.GaussianBlur(P['_figur'].astype(np.float32),(0,0),1.2)[...,None]; hot=hot*(1-klar); im=np.clip(im,0,1); z=np.where(a>0.02,z,1e4)
    sk=sky_view(sky_plate(P['sky'],W_),h,w,cam,**P['skyp']) if P.get('sky') else np.zeros_like(im)+np.array(P.get('bg',(0,0,0)),np.float32); fl=P.get('flash',0)
    if fl: sk=np.clip(sk*(1+1.8*fl)+np.array(P.get('flashcol',(0.35,0.30,0.25)),np.float32)*fl*0.5,0,1.6)
    e=e0[...,None]; im=im*(1-e)+im*np.array((0.16,0.09,0.12),np.float32)*e
    fc=blur(sk,70*k); fc=fc*P.get('fogmul',1.0)+np.array(P.get('fogadd',(0,0,0)),np.float32); fd=P.get('fog',60); ff=1-np.exp(-np.maximum(0,z-P.get('fog0',3))/fd); ff=np.clip(ff*P.get('fogmax',0.96),0,1)[...,None]; im=im*(1-ff)+fc*ff; hot=hot*(1-ff*0.6)
    im=im*a[...,None]+sk*(1-a[...,None])
    if P.get('mist'):
        q=P['mist']; X,Y=np.meshgrid((np.arange(w,dtype=np.float32)-w/2)/cam[1],-(np.arange(h,dtype=np.float32)-h/2)/cam[1]); R=cam[0].astype(np.float32); zz=np.minimum(z,q.get('far',90)); wp=[campos[i]+zz*(X*R[i,0]+Y*R[i,1]-R[i,2]) for i in range(3)]
        N=noise_tile(); sc=N.shape[0]/q.get('scale',26.0); U=wp[0]+wp[1]*0.35+t*q.get('v',3.0); V_=wp[2]*2.2+wp[1]*0.22; f=cv2.remap(N,((U*sc)%N.shape[1]).astype(np.float32),((V_*sc)%N.shape[0]).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP); f2=cv2.remap(N,(((U*2.1+t*2)*sc)%N.shape[1]).astype(np.float32),((V_*2.3*sc)%N.shape[0]).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
        m=np.exp(-np.maximum(0,wp[2]-q.get('z0',0))/q.get('h',1.2))*(1-np.exp(-np.maximum(0,zz-q.get('near',2.0))/q.get('d',16.0))); m=np.clip(m*sm(f*0.65+f2*0.35,0.34,0.70)*q.get('amt',0.8),0,0.95); fl_=np.floor(m*5); m=(fl_+sm(m*5-fl_,0.35,0.65))/5*0.6+m*0.4; m=blur(m,2.5*k)[...,None]; mc=np.clip(fc*q.get('mul',1.5)+np.array(q.get('add',(0.03,0.03,0.03)),np.float32),0,1); im=im*(1-m)+mc*m
    if P.get('bolt'): im=bolt(im,z,**P['bolt'])
    if P.get('dof'):
        z0,am=P['dof']; c=np.clip(np.abs(1/np.maximum(z,0.1)-1/z0)*am,0,1)[...,None]; b=blur(im,9*k); im=im*(1-c)+b*c
    if P.get('sun'):   # Sonne/Lichtquelle in Weltrichtung
        d=np.array(P['sun']['dir'],float); d/=np.linalg.norm(d); c=d@cam[0]
        if c[2]<-0.05:
            sx,sy=w/2+cam[1]*c[0]/-c[2],h/2-cam[1]*c[1]/-c[2]; col=np.array(P['sun']['col'],np.float32); X,Y=np.meshgrid(np.arange(w,dtype=np.float32)-sx,np.arange(h,dtype=np.float32)-sy); r=np.hypot(X,Y)/(h*0.5); src=(np.exp(-(r/P['sun'].get('r',0.22))**2)*(1-a)); src=src*sm(sk.max(-1),0.25,0.8)
            g=rays(src.astype(np.float32),sx,sy,7,span=0.75); g2=np.exp(-r/0.35)*P['sun'].get('halo',0.22); im=1-(1-np.clip(im,0,1))*(1-np.clip((g*P['sun'].get('rays',1.0)+g2)[...,None]*col,0,0.97)*(1-klar))
    for q in P.get('parts',[]): im=particles(im,z,cam,campos,t,**q)
    br=np.clip(im-0.80,0,1)*1.0+hot*0.35; gl=blur(br,6*k)*0.6+blur(br,22*k)*0.65+blur(br,70*k)*0.55; im=1-(1-np.clip(im,0,1))*(1-np.clip(gl*P.get('bloom',1.0),0,1)*(1-klar))
    # Farbabstimmung
    gr=P.get('grade',{}); lum=im@np.array([0.11,0.59,0.30],np.float32); sh=np.array(gr.get('sh',(0,0,0)),np.float32); hi=np.array(gr.get('hi',(0,0,0)),np.float32); im=im+sh*(1-sm(lum,0,0.5))[...,None]+hi*sm(lum,0.4,1)[...,None]; im=(im-0.5)*gr.get('con',1.06)+0.5+gr.get('br',0); lum=(im@np.array([0.11,0.59,0.30],np.float32))[...,None]; im=lum+(im-lum)*gr.get('sat',1.08)
    if P.get('speed'): im=speedlines(im,*P['speed'])
    Y,X=np.mgrid[0:h,0:w].astype(np.float32); v=((X/w-0.5)**2*1.1+(Y/h-0.5)**2*1.0); im=im*(1-P.get('vig',0.55)*sm(v,0.12,0.62))[...,None]
    rs=np.random.RandomState(int(round(t*30))*7+3); g=rs.randn(h//2,w//2).astype(np.float32); g=cv2.resize(g,(w,h),interpolation=cv2.INTER_LINEAR); im=im+g[...,None]*0.011
    return (np.clip(im,0,1)*255+0.5).astype(np.uint8)
_nt=[None]
def noise_tile():
    if _nt[0] is None:
        N=1024; rs=np.random.RandomState(9); s_=np.zeros((N,N),np.float32); a=1;t=0
        for o in range(6):
            c=4*2**o; g=np.pad(rs.rand(c,c).astype(np.float32),2,mode='wrap'); X=(np.arange(N,dtype=np.float32)+0.5)/N*c+1.5; X,Y=np.meshgrid(X,X); s_+=a*cv2.remap(g,X,Y,cv2.INTER_CUBIC); t+=a; a*=0.55
        _nt[0]=s_/t
    return _nt[0]
def bolt(im,z,x0,y0,x1,y1,seed,amt,col=(1.0,0.86,0.92),far=60):
    h,w=im.shape[:2]; rs=np.random.RandomState(seed); L=np.zeros((h,w),np.float32)
    def seg(p,q,wd,dep):
        P=[p,q]
        for _ in range(6):
            N=[P[0]]
            for a,b in zip(P,P[1:]): m=(a+b)/2; d=b-a; m=m+np.array([-d[1],d[0]])*rs.uniform(-0.22,0.22); N+=[m,b]
            P=N
        for a,b in zip(P,P[1:]): cv2.line(L,tuple(int(v*8) for v in a),tuple(int(v*8) for v in b),1.0,max(1,int(wd)),cv2.LINE_AA,3)
        if dep<2:
            for i in range(3): j=rs.randint(8,len(P)-8); d=(q-p)*rs.uniform(0.22,0.45); an=rs.choice((-1,1))*rs.uniform(0.4,0.9); d=np.array([d[0]*math.cos(an)-d[1]*math.sin(an),d[0]*math.sin(an)+d[1]*math.cos(an)]); seg(P[j],P[j]+d,wd*0.55,dep+1)
    seg(np.array([x0*w,y0*h]),np.array([x1*w,y1*h]),6*h/1920,0); L*= (z>far); g=np.clip(L+blur(L,8*h/1920)*2.2+blur(L,40*h/1920)*3.0,0,1)[...,None]*amt; return 1-(1-np.clip(im,0,1))*(1-g*np.array(col,np.float32))
def speedlines(im,cx,cy,amt,seed,col=(1,1,1)):
    h,w=im.shape[:2]; rs=np.random.RandomState(seed); L=np.zeros((h,w),np.float32); D=math.hypot(w,h)
    for i in range(int(150*amt)):
        a=rs.rand()*2*math.pi; r0=D*(0.24+0.30*rs.rand()); wd=0.004+0.010*rs.rand(); c=(cx*w,cy*h); p=[(c[0]+math.cos(a)*r0,c[1]+math.sin(a)*r0*1.15),(c[0]+math.cos(a-wd)*D,c[1]+math.sin(a-wd)*D),(c[0]+math.cos(a+wd)*D,c[1]+math.sin(a+wd)*D)]; cv2.fillConvexPoly(L,np.int32(np.array(p)*8),float(0.4+0.6*rs.rand()),cv2.LINE_AA,3)
    L=L[...,None]*min(1,amt); return im*(1-L)+np.array(col,np.float32)*L
