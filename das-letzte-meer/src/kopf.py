"""Eigener Anime-Kopf: Querschnitte werden zu einer glatten Kopfform gestapelt.
Masse in Kopfhoehen (z=0 Kinn, z=1 Scheitel; -y vorn). Skala und Ort: HOCH, NULL"""
import bpy, math, numpy as np
from scipy.interpolate import PchipInterpolator as PC
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from look import *
from head import mesh_ob, sub_mesh
HOCH=0.262; NULL=(0.0,-0.052,1.655)
def curve(d): k=sorted(d); return PC(k,[d[i] for i in k])
FORM=dict(
 w={0:.050,.012:.086,.035:.112,.07:.141,.11:.177,.15:.214,.185:.240,.23:.258,.30:.273,.40:.288,.50:.301,.60:.307,.70:.301,.79:.278,.87:.236,.93:.180,.97:.120,.99:.070,1:.004},
 f={0:-.325,.015:-.362,.045:-.386,.085:-.384,.115:-.378,.15:-.388,.185:-.391,.24:-.392,.30:-.394,.37:-.390,.43:-.383,.49:-.394,.55:-.404,.64:-.401,.73:-.372,.81:-.322,.88:-.255,.94:-.168,.975:-.092,.992:-.040,1:.016},
 b={0:-.285,.02:-.235,.05:-.170,.09:-.100,.13:-.030,.17:.030,.21:.075,.25:.120,.31:.235,.38:.335,.46:.395,.56:.430,.66:.438,.75:.418,.83:.368,.90:.290,.955:.190,.982:.112,.994:.066,1:.024},
 yc={0:-.305,.05:-.255,.10:-.185,.15:-.105,.20:-.040,.26:-.010,.35:.0,.5:.015,.7:.03,1:.02},
 n={0:2.1,.1:2.15,.2:2.2,.35:2.35,.5:2.4,.65:2.3,.8:2.15,1:2.0},
 # Nase: Vorsprung und halbe Breite
 np={.225:0,.243:.018,.257:.046,.270:.066,.285:.070,.315:.059,.36:.043,.41:.028,.46:.014,.51:.004,.55:0},
 ns={.225:.046,.255:.044,.275:.036,.30:.029,.36:.023,.44:.023,.55:.030},
 lip=.008, wange=.006, hohl=.012, auge=.020, braue=.008, kinn=.008)
def kopf_netz(form,nz=230,nt=224):
    F={k:(curve(v) if isinstance(v,dict) else v) for k,v in form.items()}
    zz=np.linspace(0,1,nz); zz=np.concatenate([[0],0.012*np.linspace(0.08,1,8)**1.4,zz[zz>0.014]]); zz=np.concatenate([zz[zz<.95],1-.05*np.linspace(1,0,26)**2.2]); zz=np.unique(np.clip(zz,0,1))
    u=np.linspace(-1,1,nt,endpoint=False); th=math.pi*(np.sign(u)*(0.62*np.abs(u)+0.38*np.abs(u)**2.2))   # 0 = vorn, dichter vorn
    V=[]
    for z in zz:
        w,f,b,yc,n=[float(F[k](z)) for k in('w','f','b','yc','n')]; s,c=np.sin(th),np.cos(th)
        x=w*np.sign(s)*np.abs(s)**(2/n); nb=2.25 if z>.3 else 2.6
        y=np.where(c>0,yc-(yc-f)*np.abs(c)**(2/n),yc+(b-yc)*np.abs(c)**(2/nb))
        V.append(np.stack([x,y,np.full_like(x,z)],1))
    V=np.array(V); x,y,z=V[...,0],V[...,1],V[...,2]; front=np.clip((-y-0.05)/0.12,0,1); ax=np.abs(x)
    G=lambda cx,cz,sx,sz: np.exp(-((ax-cx)/sx)**2-((z-cz)/sz)**2)
    d=np.zeros_like(x); zc=np.clip(z,.225,.55); pn=np.where((z>.225)&(z<.55),F['np'](zc),0); sn=F['ns'](zc); d+=pn*np.exp(-(ax/sn)**2*1.15)
    d+=form['lip']*(G(0,.172,.050,.012)+G(0,.132,.040,.011)-1.1*G(0,.152,.060,.007)-.5*G(0,.104,.05,.012))
    d+=form['kinn']*G(0,.045,.055,.030)+form['wange']*G(.200,.335,.055,.045)-form['hohl']*G(.215,.205,.050,.060)-form['auge']*G(.140,.425,.062,.040)+form['braue']*G(.13,.515,.09,.022)
    V[...,1]-=d*front; V[...,0]+=np.sign(x)*(form['wange']*.6*G(.24,.335,.08,.05)-form['hohl']*.5*G(.235,.20,.05,.06))*front
    R,C=V.shape[:2]; vs=V.reshape(-1,3); fs=[]
    for i in range(R-1):
        for j in range(C): k=(j+1)%C; fs.append((i*C+j,i*C+k,(i+1)*C+k,(i+1)*C+j))
    bot=len(vs); vs=np.concatenate([vs,[V[0].mean(0)-[0,0,.002],V[-1].mean(0)+[0,0,.001]]]); 
    for j in range(C): k=(j+1)%C; fs.append((k,j,bot)); fs.append(((R-1)*C+j,(R-1)*C+k,bot+1))
    return vs,fs
def welt(p): return np.asarray(p)*HOCH+np.array(NULL)
def lokal(p): return (np.asarray(p)-np.array(NULL))/HOCH
class Schaedel:
    """Flaeche fuer Haare und Augen abfragen (lokale Masse)"""
    def __init__(s,V,F): s.b=BVHTree.FromPolygons([tuple(v) for v in V],F); s.C=Vector((0,.03,.60))
    def vorn(s,x,z): h=s.b.ray_cast(Vector((x,-2,z)),Vector((0,1,0))); return h[0]
    def at(s,az,el):
        a,e=math.radians(az),math.radians(el); d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e))); h=s.b.ray_cast(s.C+d*2,-d); return h[0],h[1]
    def raus(s,p,off):
        """Punkt aus dem Schaedel schieben"""
        c,n,i,d=s.b.find_nearest(p)
        if c is None: return p
        sd=(p-c).dot(n)
        return c+n*off if sd<off else p
def augen_platte(S,q,nx=40,nz=28,tief=.012):
    V=[];F=[]
    for j in range(nz+1):
        for i in range(nx+1):
            x=.040+.212*i/nx; z=.345+.185*j/nz; p=S.vorn(q*x,z); m=S.vorn(q*.145,.435); y=(p.y*.55+m.y*.45) if p else m.y; V.append((q*x,max(y,p.y if p else y)+tief,z))
    for j in range(nz):
        for i in range(nx): a=j*(nx+1)+i; f=(a,a+1,a+nx+2,a+nx+1); F.append(f if q>0 else f[::-1])
    return V,F
