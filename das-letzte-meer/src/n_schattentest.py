"""Schattenspiel ohne 3D pruefen"""
import sys; from n_schatten import *
def puppe(u,ri,hoch=0.):
    M=leer(); ko=(u,2.18); kreis(M,*ko,.30); zug(M,[(u,1.95),(u-ri*.05,1.2),(u-ri*.1,.3)],[.12,.42,.5]); sr=(u+ri*.18,1.72); e=(u+ri*.45,1.45+hoch*.3); h=(u+ri*.85,1.75+hoch*.6); zug(M,[sr,e,h],[.14,.10,.07]); F=[]
    for i in range(5): a=math.radians((-30+i*16)*ri*1.+(0 if ri>0 else 180)+hoch*60); b=(h[0]+math.cos(a)*.10,h[1]+math.sin(a)*.10); s=(h[0]+math.cos(a)*.26,h[1]+math.sin(a)*.26); zug(M,[h,b,s],[.05,.035,.022]); F.append((b,s))
    return M,dict(kopf=ko,r=.30,schulter_r=sr,schulter_l=(u-ri*.30,1.70),ell_r=e,hand_r=h,finger_r=F,becken=(u-ri*.1,.5))
def farbe(T): g=np.linspace(0,1,BH)[:,None,None]; c=np.array((.62,.40,.20))*(1.5-.7*abs(g-.55)*2); return (np.clip(T*c,0,1)[...,::-1]*255).astype(np.uint8)
def bild(fall,t):
    H,_=puppe(.78,-1); 
    if fall=='sturm': hi,mi,vo,fr,bl=sturm(t); k=float(sst(0,.5,t)); V_=morph(H,np.maximum(vo,fr),k); B=blitz(leer(),t) if bl>.1 else None; return licht([(hi,(.66,.60,.66),.8*k),(mi,(.36,.30,.42),k),(V_,DUNKEL,1),(B,(2.2,2.1,1.9),bl)])*(1+.6*bl)
    if fall=='maul':
        T_,R_,m=maul(t); N=None
        if t>2.5: N=naht(leer(),(.3,1.2),(1.5,2.5),(t-2.5)/1.2)
        return licht([(R_,(.85,.20,.12),.85),(T_,DUNKEL,1),(m,DUNKEL,1),(N,(1.3,1.1,.8),1)])
    if fall=='leute':
        M=H.copy(); [mensch(M,-1.6+i*.42,1.0,.55*(.6 if i==2 else 1),t*5+i,1,[0,1,0,2,3,4][i]) for i in range(6)]; return licht([(M,DUNKEL,1)])
    M,J=puppe(-.78,1,.3); M,au=ungeheuer(M,J,t,t*.8,0.,max(0,t-.5)); return licht([(H,DUNKEL,1),(M,DUNKEL,1),(au,(1.5,.9,.5),1)])
if __name__=='__main__':
    R=[]
    for f,T_ in(('sturm',(.2,1.2,2.9,3.5)),('maul',(.5,1.6,2.3,3.4)),('mara',(.15,.4,.7,1.)),('leute',(0,.3,.6,.9))): R.append(np.hstack([cv2.resize(farbe(bild(f,t)),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA) for t in T_]))
    cv2.imwrite('../out/ns1.jpg',np.vstack(R))
