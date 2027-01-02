# anach.py <ordner L> <ordner LA aov> <ordner KA aov> <an> <aus> <i,...> : Bloodshot-Licht -> Dreiton, dann die vorhandene Nachbearbeitung
import sys,pickle,json,os,numpy as np,cv2,OpenEXR
import post, w_post as WP
L,LA,KA,D,AUS=sys.argv[1:6]; I=[int(x) for x in sys.argv[6].split(',')]; ST=pickle.load(open(D+'/stoffe.pkl','rb')); NM=ST['namen']; os.makedirs(AUS,exist_ok=True)
def ex(p):
    with OpenEXR.File(p) as f: return np.asarray(next(iter(f.channels().values())).pixels)[...,:3].astype(np.float32)
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
GES=('Nio_Gesichtshaut','Nio_Auge','Gesichtshaut','Auge')
BF=D+'/relief.npy'
if not os.path.exists(BF): np.save(BF,pickle.load(open(D+'/bilder.pkl','rb'))['Sand'][0][1][...,:3].astype(np.float32))
BN=np.load(BF,mmap_mode='r')   # oberste Zeile zuerst: v laeuft schon nach unten
def eins(j,i):
    B=pickle.load(open(f'{D}/{i:04d}.pkl','rb')); c,c2,al=ex(f'{L}/f{2*j}.exr'),ex(f'{L}/f{2*j+1}.exr'),ex(f'{LA}/f{j}_albedo.exr'); idr,n,z=ex(f'{KA}/f{j}_albedo.exr'),ex(f'{KA}/f{j}_normal.exr'),ex(f'{KA}/f{j}_depth.exr')[...,0]
    h,w=z.shape; da=(z>0)&(z<4e3)&(idr[...,2]>.15); k=(np.round(idr[...,0]*16-1)+13*np.round(idr[...,1]*16-1)).astype(int); k=np.where(da,np.clip(k,0,len(NM)-1),-1)
    n=np.stack([n[...,0],-n[...,2],n[...,1]],-1); R=B['R'].astype(np.float32); f=B['f']*h/1920; X,Y=np.meshgrid((np.arange(w,dtype=np.float32)+.5-w/2)/f,-(np.arange(h,dtype=np.float32)+.5-h/2)/f); ray=np.stack([X*R[a,0]+Y*R[a,1]-R[a,2] for a in range(3)],-1); ln=np.linalg.norm(ray,axis=-1,keepdims=True); ray/=ln; nv=-(n*ray).sum(-1); n=n*np.where(nv<0,-1,1)[...,None]; nv=np.abs(nv)
    amb=np.array(B['welt'][0],np.float32)*B['welt'][1]; li={l[0]:l for l in B['licht']}; lm,lh=c/np.maximum(al,.002),c2/np.maximum(al,.002); ra=(idr[...,2]-.2)/.8-.5
    def sonne(nm): l=li[nm]; return np.maximum(0,-(n@np.array(l[4],np.float32)))[...,None]*np.array(l[3],np.float32)*l[2]/np.pi
    sa=k==NM.index('Sand')   # Bodenrelief: Schatten kommt aus Bloodshot, die feine Neigung aus der Reliefkarte
    if sa.any():
        P_=ray*z[...,None]+np.array(B['p'],np.float32); u=np.mod(P_[...,0]*.071,1)*4096; v_=np.mod(P_[...,1]*.071,1)*4096; t_=BN[np.clip(v_.astype(int),0,4095),np.clip(u.astype(int),0,4095)]; vm=(lm.max(-1)>.25*sonne('Mond').max(-1))&(lm.max(-1)>.002); vh=(lh.max(-1)>.25*sonne('Haupt').max(-1))&(lh.max(-1)>.002)
        n2=n.copy(); n2[...,0]+=t_[...,0]*2-1; n2[...,1]+=1-t_[...,1]*2; n2/=np.linalg.norm(n2,axis=-1,keepdims=True); n=np.where(sa[...,None],n2,n); lm[sa]=(sonne('Mond')*vm[...,None])[sa]; lh[sa]=(sonne('Haupt')*vh[...,None])[sa]
    licht=lm+lh+amb
    if 'Kante' in li: licht=licht+sonne('Kante')
    g=np.isin(k,[NM.index(x) for x in GES if x in NM]) 
    if 'Gesichtslicht' in li: licht[g]=(sonne('Gesichtslicht')+lm+amb+(sonne('Kante') if 'Kante' in li else 0))[g]
    V=licht.max(-1); no=licht/np.maximum(V,1e-5)[...,None]; out=np.zeros((h,w,3),np.float32); lid=np.zeros((h,w),np.float32)
    for q in np.unique(k):
        if q<0: continue
        nm=NM[q]; p=ST['par'][nm]; m=k==q; lid[m]=p['id']
        if nm=='Kontur': out[m]=(.003,.002,.005); continue
        b=al[m]
        if p['art']=='flach': out[m]=b*4; continue
        v=V[m]+ra[m]*p.get('brush',0); N_=no[m]; lit=sm(v,p['t1']-p['s1'],p['t1']+p['s1'])[:,None]; mid=sm(v,p['t2']-p['s2'],p['t2']+p['s2'])[:,None]; t=lambda x: np.array(x[1],np.float32)*(b if x[0]=='mal' else 1)
        q_=t(p['deep'])*(1-mid)+t(p['schatten'])*mid; lc=b*.45+b*N_*.55; q_=q_*(1-lit)+lc*lit
        if p['rim']>0: r=sm(1-nv[m]**.64,.56,.66)*p['rim']*sm(v,p['t2']+.02,p['t1']+.2); q_=q_*(1-r[:,None])+(1-(1-q_)*(1-(.5+.5*N_)))*r[:,None]
        out[m]=q_
    W_,H_=1080,1920; a=da.astype(np.float32); ar=lambda x: cv2.resize(x,(W_,H_),interpolation=cv2.INTER_AREA); nr=lambda x: cv2.resize(x,(W_,H_),interpolation=cv2.INTER_NEAREST)
    zz=np.where(da,z/ln[...,0],1e4).astype(np.float32); E=(ar(out*a[...,None])[...,::-1].copy(),ar(a),nr(zz),nr(n.astype(np.float32)),nr(lid)); d=AUS+'/js'; os.makedirs(d,exist_ok=True)
    json.dump(dict(R=B['R'].tolist(),f=B['f']/1920,p=[float(x) for x in B['p']],t=float(i/30),tau=float(i/30),i=i,held=B['held']),open(f'{d}/{i:04d}.json','w')); post.read_exr=lambda *_: tuple(x.copy() for x in E); WP.post.read_exr=post.read_exr
    im=WP.do(i,None,(1080,1920),d); cv2.imwrite(f'{AUS}/{i:04d}.png',cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA)); print('fertig',i,flush=True)
for j,i in enumerate(I): eins(j,i)
