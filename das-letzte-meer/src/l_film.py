from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d,minimum_filter1d
"""Film „Bei jeder LUEGE wird es GROESSER. Dann luegt ER“: eine Kamerafahrt in der Schiffskneipe.  Aufrufe siehe kern.start()"""
import sys,os
from l_figuren import *; from l_ort import *; import l_ort as LO, s_ort as SO, gesicht as GZ, narben_an as NA
from l_wesen import Wesen; from k2_wirkung import Strom,Splitter,staub_stoff
import kern; from kern import *; from kern import _gr,_trim; from l_tanz import *
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'s_film.py')).read(); _a=_s.index('class Kettenteil'); exec(_s[_a:_s.index('class Sand',_a)].replace("'SKette'","'LKette'"))
FREI=eval(os.environ.get('FREI','None')); _KA=Kurve(KAM)
from fahrt import fahrt
def stell_kamera(t):
    k=_KA(t); fo,fz=fahrt('l',t,k[:3],k[3:6]); o=Vector(fo)+Vector((.007*ruhe(t,1),.006*ruhe(t,2),.006*ruhe(t,3))); z=Vector(fz)+Vector((.008*ruhe(t,6),0,.008*ruhe(t,8))); r=k[7]+.25*ruhe(t,5); q=an_aus(t,26.2,27.2,41.5,42.0)
    for a,f in STOSS:
        u=t-a if t>=a else t-a+DAUER if a>DAUER-1 else -1
        if 0<=u<.9: e=f*math.exp(-u*6.); z.z+=.026*e*math.sin(u*44); z.x+=.016*e*math.sin(u*37+1); r+=.5*e*math.sin(u*31)
    z+=q*Vector((.010*math.sin(t*13),0,.010*math.sin(t*17+1))); f=k[6]
    if FREI: o,z,f,r=Vector(FREI[:3]),Vector(FREI[3:6]),FREI[6],0
    kamera(o,z,f,r); return o
def schau(t,K,d=.34):
    """Blickziel: [(Zeit, Ort oder Funktion)], weicher Wechsel"""
    i=max([j for j,k in enumerate(K) if k[0]<=t] or [0]); f=lambda p: Vector(p() if callable(p) else p); a=f(K[i][1])
    return mix3(f(K[i-1][1]),a,ez((t-K[i][0])/d)) if i and t-K[i][0]<d else a
def spur_(K): return Kurve(K)
WT={n:spur_(K) for n,K in dict(
 auf=[(-1,.30),(-.30,.55),(0,.62),(.35,.34),(.8,.10),(2.4,.07),(2.9,.16),(3.6,.10),(4.6,.16),(5.4,.05),(6.0,.20),(6.55,.62),(7.0,.66),(7.12,.0),(7.33,.0),(7.42,.60),(7.8,.34),(8.5,.10),(9.6,.12),(10.3,.55),(11.0,.70),(11.11,.0),(11.45,.0),(11.55,.66),(11.8,.30),(12.3,.06),(13.5,.08),(14.9,.22),(15.3,.62),(15.85,.72),(15.97,.0),(16.22,.0),(16.35,.72),(16.8,.24),(17.6,.34),(18.6,.22),(20.4,.06),(22.8,.06),(24.5,.20),(24.9,.72),(25.4,.80),(25.52,.0),(25.78,.0),(25.95,.55),(27.4,.66),(28.4,.24),(30.6,.18),(31.5,.05),(32.4,.05),(33.7,.06),(34.05,.10),(34.35,.80),(34.62,1.0),(34.82,.60),(34.95,.06),(35.3,.16),(35.9,.50),(36.3,.30),(36.6,.48),(36.9,.26),(37.3,.44),(37.8,.14),(40.9,.10),(41.2,.30),(41.32,.34),(41.95,.30),(42.1,.05),(43.8,.06),(44.05,.25),(44.16,.34),(44.7,.3),(44.85,.05),(46.4,.05),(46.6,.3),(47.3,.3),(47.5,.03),(49,.02),(51.5,.04),(54.3,.05),(54.5,.34),(55.8,.34),(56.0,.05),(56.8,.14),(58.5,.10),(59.6,.05),(60.0,.20),(60.35,.66),(60.78,.70),(60.87,.0),(61.02,.0),(61.10,.55),(61.4,.62)],
 pust=[(-1,0),(41.24,0),(41.30,1),(41.95,1),(42.06,0),(44.08,0),(44.14,1),(44.72,1),(44.82,0),(46.60,0),(46.66,1),(47.28,1),(47.36,0),(54.44,0),(54.5,1),(55.75,1),(55.9,0),(62,0)],
 breit=[(-1,.7),(.3,.75),(1,.62),(5,.55),(7.2,.5),(7.5,.9),(8.6,.6),(11,.7),(12,.5),(15,.8),(16.4,1.),(18.8,.9),(20.5,.55),(24.5,.7),(25.9,1.),(29.5,.95),(31.5,.5),(34.1,.55),(34.6,.72),(35,.6),(36,.95),(38,.7),(41,.6),(47.4,.4),(52,.35),(56,.5),(57,.7),(59,.5),(60.4,.7),(62,.7)],
 laecheln=[(-1,.9),(.5,1.),(2.4,.9),(5.2,.8),(6.4,.5),(7.5,1.),(9.5,.6),(11.0,.5),(11.6,.9),(12.6,.5),(14.9,.6),(16.3,.3),(17.1,1.),(20.4,.6),(24.6,.6),(25.8,.9),(27.5,1.),(30.5,.9),(31.4,.25),(33.6,.2),(34.4,-.3),(35.1,.6),(36,1.),(38.5,.8),(41.1,.2),(42.1,-.5),(44,-.5),(45,-.7),(46.5,-.5),(47.5,-.2),(50,0.),(53.4,.0),(54.4,.5),(56.2,1.),(58,.8),(59,.0),(59.9,.5),(61.1,.9),(62,.9)],
 lid=[(-1,.1),(.2,.05),(.9,.45),(2.3,.40),(2.8,.05),(3.9,.35),(4.9,.35),(5.3,.0),(7.1,.0),(7.25,.7),(7.4,.0),(7.9,.30),(8.9,.15),(9.6,.0),(11.0,.0),(11.15,.7),(11.5,.0),(12.3,.10),(14.5,.0),(15.9,.0),(16.05,.7),(16.28,.0),(16.45,.95),(16.8,.75),(17.2,.15),(20.4,.05),(25.4,.0),(25.6,.6),(25.8,.0),(27.5,.10),(31.3,.15),(31.45,.45),(32.9,.52),(33.9,.5),(34.3,.92),(34.7,.95),(34.95,.25),(35.3,.1),(35.9,.55),(37.6,.4),(38.2,.1),(41.1,.0),(41.4,.35),(42.1,.25),(43.9,.3),(44.1,.0),(44.3,.4),(44.9,.35),(46.5,.2),(47.0,.0),(47.45,.5),(47.8,.05),(54.3,.0),(54.5,.35),(55.8,.2),(56.1,.0),(59.5,.1),(59.8,.0),(60.85,.0),(60.95,.6),(61.1,.1),(62,.1)],
 boese=[(-1,.15),(.4,.25),(2.4,.35),(5.2,0),(7.5,.3),(9.5,0),(11.6,.3),(12.5,0),(16.9,.45),(20.4,.1),(24,0),(26,.55),(30.9,.75),(31.5,.3),(34,.1),(35,.5),(36,.3),(40.9,.2),(41.3,0),(62,.15)],
 traurig=[(-1,0),(41.3,0),(42.1,.8),(46.5,1.),(47.6,.9),(49.5,.6),(53.4,.9),(54.6,.3),(56.2,0),(58.9,.5),(59.7,0),(62,0)],
 staun=[(-1,.3),(.6,0),(5.3,0),(5.8,1),(7.1,1),(7.6,0),(9.5,.8),(11.1,.8),(11.7,0),(13.4,.5),(15.9,.9),(16.6,0),(20.5,.3),(23.1,.9),(25.5,1),(26.5,0),(41.15,.3),(41.3,1),(42.1,.2),(44.1,.6),(45,.1),(47.7,.5),(51,.7),(54.4,1),(55.9,.4),(59.6,.3),(59.8,1),(60.8,1),(61.2,.3),(62,.3)],
 weit=[(-1,.5),(.6,.35),(5.3,.35),(5.7,1),(7.1,1),(7.5,.4),(9.5,.9),(11.1,1),(11.6,.35),(13.2,.8),(15.9,1),(16.4,.1),(17.2,.35),(23.,.4),(24.3,.9),(25.5,1),(26,.15),(31.3,.3),(34,.6),(41.1,.3),(41.4,.05),(42.3,.5),(47.0,.2),(48,.75),(54.4,1.),(59.5,.9),(59.8,1.),(60.8,1.),(61.2,.5),(62,.5)],
 ohr=[(-1,.1),(.5,.15),(5.0,.18),(5.4,-.12),(7.1,-.12),(7.6,.15),(8.7,-.1),(11.1,-.12),(11.6,.25),(12.6,-.1),(15.9,-.12),(16.28,.1),(16.45,.95),(17.3,.35),(19.,.1),(22.9,.05),(23.3,-.12),(25.5,-.12),(25.9,.3),(26.4,.90),(41.15,.86),(41.22,.75),(41.30,1.05),(42.2,1.),(43.2,.88),(44.02,.72),(44.12,1.05),(44.9,1.),(45.9,.80),(46.55,.7),(46.64,1.05),(47.5,.95),(48.4,.45),(49.6,.05),(51.6,-.12),(54.3,-.10),(54.46,.9),(55.8,.8),(56.3,.1),(59.0,.45),(59.68,.4),(59.82,-.15),(60.8,-.12),(61.1,.1),(62,.1)],
 neig=[(-1,0),(.6,-5),(1.7,5),(2.6,0),(5.2,0),(5.7,9),(7.1,4),(7.5,0),(9.4,8),(11.1,0),(12.6,-10),(15.2,-12),(16.2,0),(17.4,6),(19,-5),(20.5,5),(23,10),(25.4,4),(26,0),(28,4),(30,-3),(33,4),(34.5,-4),(35.2,5),(36.3,-6),(37,6),(38,0),(41.2,0),(43,-6),(45.5,6),(47.5,0),(48.6,12),(50.5,9),(52.5,-7),(54.4,0),(56.4,8),(57.6,-6),(59,0),(59.8,7),(60.9,0),(62,0)],
 nick=[(-1,0),(.8,-2),(2.6,5),(3.0,-4),(3.4,5),(3.8,-3),(4.6,2),(5.6,-3),(6.9,5),(7.3,0),(10,-4),(11,5),(11.6,0),(13,4),(15.6,8),(16.3,0),(17.3,15),(20,13),(22,10),(25.3,15),(26,4),(28,14),(31,20),(33.6,18),(34.2,4),(34.6,-6),(35.0,18),(36,8),(38,14),(41.1,12),(41.4,-6),(42.2,8),(44,8),(44.2,-4),(45,9),(46.6,0),(47.5,4),(49,8),(51.5,11),(54.3,8),(54.6,-4),(56.2,-8),(57.2,-4),(59.7,-6),(60.8,4),(61.1,0),(62,0)],
 dreh=[(-1,0),(1.1,-8),(2.6,-10),(3.4,0),(5.1,6),(5.8,42),(6.9,40),(7.3,4),(9.0,8),(9.7,42),(10.9,30),(11.3,0),(12.4,-34),(15.6,-36),(16.3,0),(17.6,-18),(18.8,-26),(20.3,-20),(21.2,36),(25.3,38),(26,10),(27.6,0),(28.6,24),(30,26),(31.2,0),(36,8),(37,-10),(39,-4),(42.3,10),(44.5,-8),(46.4,0),(62,0)],
 augx=[(-1,0),(.7,-.3),(1.4,.3),(2.5,-.4),(3.3,0),(5.2,0),(5.6,.7),(6.9,.6),(7.5,0),(9.5,.7),(10.9,.5),(11.5,0),(12.6,-.5),(15.8,-.4),(16.3,0),(18,-.3),(20.6,-.2),(21.1,.6),(25.3,.4),(26,.1),(28.5,.3),(31,-.05),(36.2,.2),(38.9,-.05),(42.5,.2),(44.8,-.2),(47.4,.25),(54,.25),(56.2,0),(57.5,-.4),(58.9,.4),(60.8,.5),(61.2,0),(62,0)],
 augy=[(-1,0),(2.5,.3),(3.3,0),(5.6,.4),(7.2,.1),(9.6,.4),(11.2,0),(12.6,.3),(16.2,.1),(17.2,-.5),(25.3,-.4),(26,-.3),(28,-.6),(33.7,-.7),(34.6,0),(35.1,-.6),(38,-.5),(42.4,-.4),(46,-.3),(47.5,-.15),(54,-.2),(56.2,.5),(58,.5),(61,.2),(62,0)],
 glut=[(-1,1),(.4,.55),(5.3,.35),(5.8,.8),(7.1,.9),(7.35,1.3),(8.2,.5),(9.8,.9),(11.1,1),(11.5,1.3),(12.5,.5),(15,1),(16.25,1.4),(17.5,.6),(23.2,.7),(25.5,1.1),(25.8,1.5),(28,.9),(35.9,.9),(41.2,.7),(41.3,1.3),(42.1,.35),(44.1,1.2),(44.9,.3),(46.6,1.2),(47.5,.2),(50,.25),(54.4,.5),(54.5,1.3),(56,.9),(59.6,.6),(59.9,.9),(61.05,1.3),(62,.9)],
 farbe=[(-1,0),(41.15,0),(41.26,1),(41.9,1),(42.3,0),(44.02,0),(44.1,1),(44.7,1),(45.1,0),(46.5,0),(46.6,1),(47.3,1),(47.8,.2),(54.3,.3),(54.45,1),(59.7,1),(59.85,0),(62,0)],
 bauch=[(-1,.3),(.5,.1),(6.9,0),(7.12,1.3),(7.34,1.),(7.5,.1),(10.95,0),(11.11,1.3),(11.5,1),(11.7,.1),(15.8,0),(15.97,1.3),(16.24,1.),(16.5,.15),(25.35,0),(25.52,1.3),(25.8,1.),(27.4,.3),(41.1,.2),(41.3,1.2),(42.,.1),(44.08,.1),(44.14,1.),(44.8,0),(46.6,.1),(46.66,1.),(47.3,0),(54.45,.1),(54.5,1.),(55.8,0),(60.75,0),(60.87,1.3),(61.04,1.),(61.3,.3),(62,.3)],
 brei=[(-1,0),(-.34,.12),(-.2,-.08),(0,.03),(.2,0),(7.12,.0),(7.3,.14),(7.36,.10),(7.46,-.10),(7.7,.05),(7.95,0),(11.0,0),(11.12,.26),(11.18,.24),(11.26,-.12),(11.6,-.06),(11.78,0),(11.86,.30),(12.05,-.08),(12.3,.05),(12.6,0),(16.1,.10),(16.24,.12),(16.34,-.07),(16.55,.14),(16.9,0),(25.55,.10),(25.8,.12),(26.1,-.04),(27.7,.05),(28.1,0),(31.48,0),(31.58,.07),(31.85,-.03),(32.15,0),(32.24,.07),(32.5,-.03),(33.05,0),(33.2,.08),(33.5,-.03),(33.9,0),(34.6,-.05),(35.0,.04),(35.3,0),(41.3,-.04),(42.0,.08),(42.3,0),(44.14,-.04),(44.8,.06),(45.1,0),(46.50,0),(46.62,.14),(46.75,-.10),(47.3,-.06),(47.40,.28),(47.62,-.07),(47.9,.03),(48.2,0),(54.4,.04),(54.55,-.1),(55.9,-.05),(56.15,.16),(56.4,0),(60.87,.10),(61.04,.14),(61.14,-.10),(61.3,.02),(61.4,.03),(62,0)]).items()}
def wesen_k(t):
    k={n:float(f(t)[0]) for n,f in WT.items()}; k['auge']=(max(-1,min(1,k.pop('augx')+.06*ruhe(t*1.4,5))),-k.pop('augy')+.05*ruhe(t*1.2,7)); g=gross(t); la=1/(1+.16*g); k['lid']=max(0,min(1,max(k['lid'],lid(t,(1.9,4.2,8.6,13.3,14.2,18.2,19.9,22.2,23.9,29.1,38.9,40.1,43.0,45.4,48.9,50.3,52.2,53.2,57.0,58.2),.20+.03*g)))); k['neig']+=2.2*math.sin(t*1.9*la+1); k['nick']+=1.6*math.sin(t*2.3*la); k['atem']=t*(2.6*la+.5); k['schwanz']=.7*math.sin(t*2.1*la); k['ohrt']=1.5*math.sin(t*3.1)*(1 if t<41 else .3)+sum(3.5*math.exp(-(t-a)*7)*math.sin((t-a)*40) for a in(5.42,8.75,13.0,23.35,48.7,51.8,59.8) if 0<t-a<.8)
    zi=an_aus(t,41.3,41.4,41.95,42.1)+an_aus(t,44.14,44.2,44.7,44.8)+an_aus(t,46.66,46.7,47.3,47.4)+an_aus(t,54.5,54.55,55.8,55.95); wo=sum(a*math.exp(-(t-b)*4.5) for b,a in((-.35,.05),(7.35,.05),(11.8,.05),(16.25,.045),(25.8,.03),(31.48,.035),(32.14,.035),(33.1,.045),(61.05,.05)) if 0<=t-b<1.4); k['wob']=wo+.018*zi; k['wph']=t*30
    # Arme
    ruh={'l':V(.43,-.12,.17),'r':V(-.43,-.12,.17)}; A={q:v.copy() for q,v in ruh.items()}; H={}
    def zu(q,p,g_,h=None):
        if g_>0: A[q]=A[q].lerp(V(*p),g_); 
        if g_>.35 and h: H[q]=h
    wi=.02*math.sin(t*2.4); A['l'].z+=wi; A['r'].z-=wi
    for a,b,c,d in((-.36,-.3,.4,.9),(61.05,61.1,62,63),(7.36,7.42,7.9,8.3),(16.27,16.34,16.9,17.3)): g_=an_aus(t,a,b,c,d); zu('l',(.50,-.14,.62),g_,(.45,-.1,1)); zu('r',(-.50,-.14,.62),g_,(-.45,-.1,1))
    for a,b in((.9,2.4),(8.0,9.2),(56.4,57.4)): g_=an_aus(t,a,a+.3,b-.3,b); p=.012*math.sin(t*9); zu('l',(.17,-.36+p,.15),g_,(-.5,-.6,-.5)); zu('r',(-.17,-.36-p,.15),g_,(.5,-.6,-.5))      # reibt den Bauch
    g_=an_aus(t,12.7,13.2,15.0,15.4); zu('r',(-.40,-.16,.66),g_,(.1,-.25,1))                                     # Hand ans Ohr: horcht
    g_=an_aus(t,23.3,23.7,24.8,25.2); zu('l',(.40,-.16,.66),g_,(-.1,-.25,1)); g_=an_aus(t,26.5,27.3,30.5,31.5); zu('l',(.56,-.10,.50),g_,(.5,-.1,1)); zu('r',(-.56,-.10,.50),g_,(-.5,-.1,1))
    g_=an_aus(t,34.0,34.3,34.75,34.92); zu('l',(.16,-.40,.40),g_,(-.6,-.5,.5))
    g_=an_aus(t,34.55,34.85,35.25,35.7); st_=an_aus(t,34.95,35.02,35.16,35.3); zu('r',V(-.10,-.33,.33).lerp(V(-.02,-.47,.275),st_),g_,(.12,-1,-.10))
    for a,b in((41.35,44.0),(44.3,46.5),(46.7,48.3)): g_=an_aus(t,a,a+.2,b-.4,b); zu('l',(.37,-.08,.66),g_,(-.3,.1,1)); zu('r',(-.37,-.08,.66),g_,(.3,.1,1))      # haelt sich die Ohren zu
    g_=an_aus(t,49.5,50.4,54.2,54.4); zu('l',(.12,-.37,.17),g_,(-.7,-.5,-.1)); zu('r',(-.12,-.37,.19),g_,(.7,-.5,-.1))
    g_=an_aus(t,54.5,54.6,55.9,56.1); zu('l',(.46,.06,.45),g_,(.8,.3,.2)); zu('r',(-.46,.06,.45),g_,(-.8,.3,.2)); g_=an_aus(t,57.9,58.2,59.2,59.5); zu('l',(.44+.05*math.sin(t*11),-.12,.66),g_,(.1+.4*math.sin(t*11),-.1,1))
    k['arm']={q:tuple(v) for q,v in A.items()}; k['hand']=H; f=an_aus(t,11.2,11.3,11.72,11.82)+an_aus(t,46.68,46.8,47.28,47.4)+an_aus(t,54.5,54.6,55.95,56.1); k['fuss']={q:(0,.02*f,.05*f,40*f*(.7+.3*math.sin(t*20+(q=='r')))) for q in 'lr'}
    if k['auf']>.5 and t<62: k['zunge']=.5*min(1,(k['auf']-.5)*4)
    return k
GP=[((-1.42,3.05),22,1.),((1.50,3.0),-24,.97),((-.78,3.62),8,1.),((.92,3.80),-10,.95),((2.35,2.35),-38,1.)]
class Stern_:
    """Lichtstern mit vier langen und vier kurzen Strahlen, schaut immer zur Kamera"""
    def __init__(s,name,farben):
        s.O=[]
        for j,(c,st) in enumerate(farben): o=mesh_ob(f'{name}{j}',[(0,0,-90)]*17,[(0,1+i,1+(i+1)%16) for i in range(16)]); o.data.materials.append(leuchtstoff(f'{name}_{j}',c,st)); o.visible_shadow=False; s.O.append(o)
    def setze(s,P,r,cam,w=0.):
        n=(Vector(cam)-Vector(P)).normalized(); x=Z.cross(n).normalized(); y=n.cross(x)
        for j,o in enumerate(s.O):
            V_=[P+n*(.01+.006*j)]
            for i in range(16): a=rad(22.5*i+w*.3); q=(1,.16,.42,.16)[i%4]*r*(1.,.80,.52)[j]; V_.append(V_[0]+(x*math.sin(a)+y*math.cos(a))*q)
            netz(o,[tuple(v) for v in V_])
    def aus(s): [netz(o,[(0,0,-90)]*17) for o in s.O]
class Film:
    def __init__(s,welt=True):
        t0=time.time(); H=held_arena(); s.held=H; O=bpy.data.objects; s.H=Fig(H.h.rig,H.p,1.,GH); m=wirtin(); s.w=m; s.W=Fig(m.rig,m.p,m.mass,GW); m=fischer(); s.f=m; s.F=Fig(m.rig,m.p,m.mass,GF); m=kapitaen(); s.k=m; s.K=Fig(m.rig,m.p,m.mass,GK); s.kelle=kelle(); print('FIGUREN',round(time.time()-t0),flush=True)
        for n,m in((n_,m_) for n_,m_ in zip('HWFK',(s.H,s.W,s.F,s.K))): m.hs=m.p.b['head']['h'].z/1.75
        s.LW=Wesen(); s.O=LO.bauen() if welt else None
        if s.O is None: s.O=dict(schale=leer("LLeer"))
        D=H.D; D.teil['l'].matrix_world=klinge_M('l',0); D.teil['r'].matrix_world=klinge_M('r',0); bpy.context.view_layer.update(); f=D.focus('l'); D.kern(f,1.); D.glutlicht(); s.kt=Kettenteil(D.T.st); s.licht(); s.wirkung(); festigen(('LBoden','LRumpf','LSockel','LRueck','LTisch','LThek','LFlasch','LFass','Fass','LKrug','LHocker','LNetz','LAnker','LRuder','LRett','LVorder','SLeute','LSteuer','LLatern','LSupp','LKiste','NKiste','LRegal','LSeil','LTuer'),{'SLeuteKopf':.16,'SLeuteHaar':.45}); print('GEBAUT',round(time.time()-t0),len(O),flush=True)
    # ---------------------------------------------------------------- Licht
    def licht(s):
        O=bpy.data.objects; setup(RES,2,'#4a4468',.50); rig=(s.held.h.rig,s.w.rig,s.f.rig,s.k.rig); fg=[o for o in O if o.type=='MESH' and (o.parent in rig or o.name.startswith(('Wirtin_','Fischer_','Kapitaen_','LW','LKelle','Mondklinge','Sonnenklinge','LKette')))]; ge=[o for o in fg if o.name in('Kopf','Auge_l','Auge_r') or o.name.endswith(('_Kopf','_Auge_l','_Auge_r'))]; hr=[o for o in fg if any(w in o.name for w in('Haar','Bart','Hut','Tuch','Rosette'))]; wn=[o for o in O if o.type=='MESH' and o not in fg]
        s.li={}; P=[('leuchte','#ffb060',.25),('theke','#ff9a50',.15),('ecke','#ffa050',.12)]
        for n,f,r in P: l=punktlicht('LLi_'+n,f,r); s.li[n]=l
        of=_gr('LOhneFig',fg,'EXCLUDE'); L0=sun((38,0,-28),.9,'#7f9be0',name='LMond'); L5=sun((70,0,25),.55,'#ffb880',name='LAuf'); L5.data.use_shadow=False; L6=sun((-62,0,-20),1.1,'#8fa8f0',name='LKanteWelt'); L6.data.use_shadow=False
        for l in(L0,L5,L6,*s.li.values()): l.light_linking.receiver_collection=of
        s.li['mond']=L0; L1=sun((50,0,-36),2.75,'#ffd6a4',name='LFigur'); L1.light_linking.receiver_collection=_gr('LNurFig',[o for o in fg if o not in ge],'INCLUDE'); L1.light_linking.blocker_collection=_gr('LOhneWand',wn,'EXCLUDE'); L2=sun((58,0,-24),2.5,'#ffe2c0',name='LGesicht'); L2.light_linking.receiver_collection=_gr('LNurGesicht',ge,'INCLUDE'); L2.light_linking.blocker_collection=_gr('LOhneHaar',wn+hr,'EXCLUDE')
        L3=sun((-62,0,28),2.1,'#9fb4ff',name='LKante'); L3.data.use_shadow=False; L3.light_linking.receiver_collection=_gr('LNurFig2',fg,'INCLUDE'); L1.data.shadow_maximum_resolution=.0016; L2.data.shadow_maximum_resolution=.0012; L0.data.shadow_maximum_resolution=.006; s.li.update(fig=L1,ges=L2,kante=L3); b=sun((60,0,150),0.,'#cfe0ff',name='LBlitz'); b.data.use_shadow=False; s.li['blitz']=b
        s.li['leuchte'].data.shadow_maximum_resolution=.006; s.li['theke'].data.use_shadow=s.li['ecke'].data.use_shadow=False
    def licht_setzen(s,t):
        f=lambda a,b: 1+.05*math.sin(t*a)+.04*math.sin(t*b+1)+.03*math.sin(t*(a+b)); w=WETTER(t); aus=1-.45*w-.5*nach(t,41.81,.5)*.6; l=s.O['leuchter'].matrix_world@V(0,0,-1.25) if 'leuchter' in s.O else LEUCHTER; s.li['leuchte'].location=l+V(0,-.1,0); s.li['leuchte'].data.energy=95*f(11.3,23.)*aus; s.li['theke'].location=(-2.2,1.0,1.9); s.li['theke'].data.energy=40*f(9.1,19.)*aus; s.li['ecke'].location=(2.5,-.45,1.55); s.li['ecke'].data.energy=30*f(10.2,21.); b=blitz(t); s.li['blitz'].data.energy=5.*b; s.li['mond'].data.energy=.9+.9*w
        s.li['fig'].data.energy=2.75*(1-.10*w); s.li['kante'].data.energy=2.1+1.1*w+4*b
    # ---------------------------------------------------------------- Gesten
    def P_(s,m,q,o,ac,fi,fing=OFFEN,dau=(8,10,10),pol=None): h=m.hs; return lambda: m.punkt(q,(o[0]*h,o[1]*h,o[2]*h),ac,fi,fing,dau,pol)
    def gesten(s,m,t):
        P=s.P_; z=lambda f,p=0: math.sin(t*f+p); G={}
        for q,k in(('l',1),('r',-1)):
            G['lo'+q]=(lambda q=q: m.lose(q)); G['auf'+q]=P(m,q,(k*.40,-.30,1.66+.01*z(17,k)),(-k*.5,.2,1),(k*.25,-.35,1),OFFEN,(6,8,8)); G['ab'+q]=P(m,q,(k*.22,-.40,1.40+.012*z(19,k)),(-k*.95,.15,.15),(k*.12,-.10,1),OFFEN,(6,8,8),(k*.9,.1,-.8)); G['kinn'+q]=P(m,q,(k*.065,-.225,1.44+.004*z(23,k)),(-k*.25,.1,1),(-k*.70,-.45,.55),FAUST,(24,30,34),(k*.75,.1,-.9)); G['griff'+q]=P(m,q,(k*.25,-.36+.012*z(9),1.30),(-k*.25,-.15,1),(-k*.45,-.85,.15),FAUST,(24,30,34),(k*.8,.1,-.9)); G['huef'+q]=P(m,q,(k*.235,-.065,1.055),(k*.15,.75,.60),(-k*.60,-.72,-.20),F4((40,50,26)),(16,18,14),(k*1.,.45,-.2)); G['nein'+q]=P(m,q,(k*(.17+.09*z(13)),-.42,1.30),(-k*.95,.15,.15),(-k*.15*z(13),-.10,1),OFFEN,(8,10,10),(k*.9,.1,-.8)); G['ruhig'+q]=P(m,q,(k*.33,-.46,1.16+.045*z(6.)),(-k*.95,-.1,.05),(k*.18,-1,.10),OFFEN,(8,10,10),(k*.9,.3,-.5)); G['breit'+q]=P(m,q,(k*.56,-.26,1.36),(k*.45,.35,.8),(k*.85,-.45,.25),OFFEN,(8,10,10),(k*.6,.5,-.9)); G['brust'+q]=P(m,q,(-k*.02,-.19,1.36),(-k*.25,-.1,1),(-k*.95,-.15,.25),F4((12,16,10)),(8,10,8),(k*.8,.1,-.9)); G['schirm'+q]=P(m,q,(k*.10,-.34,1.66),(-k*.2,-.1,1),(-k*.85,-.15,.45),F4((20,26,14)),(10,12,10),(k*.8,-.3,-.5)); G['bitte'+q]=P(m,q,(k*.28,-.50,1.24),(k*.55,0,.8),(k*.15,-1,.10),OFFEN,(8,10,10))
        return G
    # ---------------------------------------------------------------- Wirtin
    def wirtin_(s,t): s.W.loese(s._wirtin_,t)
    def _wirtin_(s,t):
        m=s.W; A=m.arm; an=an_aus; sch=max(nach(t,0,.8)*1.,th(t,61.05,61.2)*1.)+an(t,7.38,7.45,7.7,8.3)+1.1*an(t,11.5,11.6,11.9,12.4)+an(t,16.28,16.4,17,17.6)+an(t,25.85,26.0,27.,28)+.8*an(t,35.,35.1,35.5,36)+.9*an(t,41.78,41.85,42.2,42.7); wind=WETTER(t); leh=an(t,57.2,57.8,61.0,61.15)
        m.gang(t,hock=.05*sch+.06*an(t,26,26.6,35.6,36.2)+.03*an(t,37.2,37.4,37.9,38.2),vor=-9*sch+6*an(t,2.6,3.0,4.6,5.0)+9*wind*an(t,26,27,35.8,36.2)+7*an(t,36.35,36.6,38,38.3)+8*an(t,45.0,45.3,46.3,46.6)+9*an(t,48.5,48.8,50,50.5)+13*leh,dreh=8*an(t,2.4,2.9,4.6,5.1)-10*an(t,36.3,36.6,38,38.3),pel=3*leh); m.atmen(t,.4,1+.6*wind)
        C=lambda: s.LW.M@V(0,-.25,.50); H=lambda: s.H.auge() if hasattr(s.H,'M') else V(1.5,-.9,1.7); cam=V(.1,-2.2,1.3); F=lambda: s.F.auge(); K=lambda: s.K.auge()
        z=schau(t,[(-1,C),(.9,F),(1.7,C),(2.9,cam),(3.9,C),(5.1,F),(7.3,C),(8.7,F),(10.9,C),(12.9,K),(15.6,C),(18.3,cam),(19.4,V(-1.5,-2,1.5)),(20.35,H),(25.7,C),(28.0,H),(30.2,H),(35.3,H),(36.2,F),(37.1,cam),(38.5,F),(41.2,C),(42.1,K),(44.05,C),(44.7,cam),(45.6,V(.3,-1.2,.3)),(46.5,C),(47.6,C),(48.35,H),(54.5,C),(56.9,C),(57.5,V(.4,-1.6,1.5)),(59.2,V(1.0,-1.5,1.6)),(60.6,C),(62,C)]); m.kopf(z,an=.78,neig=3*ruhe(t,11)*.6+5*an(t,57.4,57.9,59.,59.4),nick=-4*sch)
        P=s.P_; G=s.gesten(m,t); ha=FAUST; da=(24,30,34); zi=math.sin(t*3.)
        stopp=P(m,'r',(-.30,-.42,1.50),(-.30,-.40,1),(.25,-1,.10),ha,da); zg=P(m,'r',(-.12,-.52,1.26+.02*math.sin(t*6)),(.45,-.95,-.02),(.80,.25,.15),ha,da,(-.9,.2,-.5)); br=P(m,'r',(-.07,-.27,1.24),(.35,-.15,1),(.80,-.55,.1),ha,da,(-.8,.2,-.8)); hoch=P(m,'r',(-.34,-.12,1.80),(-.10,.45,.90),(-.10,-.50,1),ha,da,(-.9,.1,-.2)); weit_=P(m,'l',(.47,-.30,1.06),(.75,.15,.55),(.55,-.80,.20),OFFEN,(8,10,10),(.7,.5,-.9)); rat=P(m,'r',(-.46,-.32,1.36),(-.35,-.15,1),(-.35,-1,.1),ha,da); hal=P(m,'r',(-.24,-.42,1.20),(-.15,-.35,1),(.35,-1,.05),ha,da); tis=P(m,'r',(-.24,-.40,1.02),(.10,-.30,1),(.45,-1,-.1),ha,da)
        gr=P(m,'l',(.42,-.36,1.02+.66*th(t,3.15,4.15)),(-1,-.1,.0),(.35,-1,.02),OFFEN,(8,10,10)); hand=P(m,'l',(.10,-.25,1.14),(-.2,-.1,1),(-.85,-.45,.1),F4((34,44,26)),(16,18,16)); ruf=P(m,'l',(.115,-.235,1.56),(-.45,-.35,.8),(-.45,-.55,.70),F4((14,20,12)),(8,10,10),(.55,-.15,-1)); leg=lambda: m.punkt('l',(-.27,1.075,TISCH['h']+.022),(-1,0,.05),(.12,-1,-.03),F4((8,10,6)),(6,8,8),(.6,.6,-.3),True)
        A('r',t,[(-1,stopp),(1.9,stopp),(2.5,zg),(4.5,zg),(5.1,br),(7.3,br),(7.45,stopp),(8.0,stopp),(8.5,br),(11.45,br),(11.6,stopp),(12.1,br),(17.6,br),(18.4,rat),(20.2,rat),(20.8,br),(36.0,br),(36.4,hoch),(38.1,hoch),(38.7,br),(44.3,br),(44.8,hal),(46.5,hal),(47.0,br),(57.0,br),(57.5,tis),(60.95,tis),(61.12,stopp),(62,stopp)])
        A('l',t,[(-1,G['abl']),(1.9,G['abl']),(2.6,hand),(3.0,gr),(4.5,gr),(5.1,hand),(7.33,hand),(7.45,G['abl']),(8.0,G['abl']),(8.5,hand),(11.45,hand),(11.58,G['abl']),(12.1,hand),(17.6,hand),(18.4,weit_),(20.2,weit_),(20.8,hand),(26.0,hand),(26.5,G['schirml']),(27.7,G['schirml']),(28.3,hand),(36.0,hand),(36.4,ruf),(38.1,ruf),(38.7,hand),(44.5,hand),(45.1,G['brustl']),(45.7,G['brustl']),(45.95,weit_),(46.5,weit_),(47.1,hand),(48.2,hand),(48.6,G['bittel']),(50.0,G['bittel']),(50.6,G['brustl']),(54.8,G['brustl']),(55.4,hand),(57.1,hand),(57.6,leg),(60.95,leg),(61.12,G['abl']),(62,G['abl'])]); m.fertig()
        o,ac,fi=m.halt['r']; z_=ac.normalized(); y_=(-fi+z_*fi.dot(z_)).normalized(); x_=y_.cross(z_); M=Matrix((x_,y_,z_)).transposed().to_4x4(); M.translation=o; s.kelle.matrix_world=M
    # ---------------------------------------------------------------- Fischer
    def fischer_(s,t): s.F.loese(s._fischer_,t)
    def _fischer_(s,t):
        m=s.F; A=m.arm; an=an_aus; sch=max(nach(t,0,.9),th(t,61.05,61.2))+an(t,7.36,7.42,7.8,8.4)+1.2*an(t,11.5,11.6,12.,12.6)+an(t,16.28,16.4,17,17.6)+an(t,25.85,26.0,27,28)+.8*an(t,35.,35.1,35.5,36)+an(t,41.78,41.85,42.2,42.7); wind=WETTER(t); mut=an(t,5.0,5.35,6.6,7.1); zit=an(t,1.0,1.5,4.9,5.3)+.7*mut+an(t,8.3,8.8,10.8,11.1)+.6*an(t,19,20,25,26); kl=an(t,20.5,21,24.9,25.6)
        m.gang(t,hock=.06*sch+.05*zit*(.6+.4*abs(math.sin(t*15)))+.09*an(t,26,26.6,35.6,36.3)+.03*an(t,38.6,39,41,41.3),vor=-11*sch+10*zit*(1-mut)-7*mut+11*wind*an(t,26,27,35.8,36.2)+7*an(t,38.7,39.1,41.0,41.4)+8*an(t,57.4,58,61,61.1),dreh=3*math.sin(t*21)*zit*.4+14*an(t,9.6,9.9,10.5,10.9),seit=2*math.sin(t*17)*mut); m.atmen(t,1.9,1+.9*zit)
        for q,k in(('l',1),('r',-1)): m.p.rot('clavicle_'+q,Y,-k*(9*zit*(1-mut)+12*sch))
        C=lambda: s.LW.M@V(0,-.25,.50); H=lambda: s.H.auge() if hasattr(s.H,'M') else V(1.5,-.9,1.7); cam=V(-.1,-2.0,1.35); W_=lambda: s.W.auge(); K=lambda: s.K.auge(); tu=V(2.1,5,1.2)
        z=schau(t,[(-1,C),(1.0,W_),(2.2,C),(5.05,cam),(6.35,C),(8.6,cam),(9.55,tu),(10.15,cam),(10.75,C),(12.9,K),(15.6,C),(18.6,W_),(20.4,H),(25.7,C),(28.2,H),(30.1,H),(35.1,H),(36.3,W_),(38.0,C),(38.7,cam),(39.9,V(0,-1.2,1.1)),(40.7,cam),(41.2,C),(42.1,K),(44.05,C),(44.7,W_),(46.5,C),(47.6,C),(48.7,H),(54.5,C),(57,C),(58.0,W_),(59.0,C),(62,C)],.26); m.kopf(z,an=.78,neig=4*ruhe(t,21)*.6+3*math.sin(t*19)*zit*.3,nick=-5*sch-6*mut)
        G=s.gesten(m,t); w=.92-.80*ez((t-39.25)/1.55); fisch=lambda q:(lambda: m.punkt(q,((1 if q=='l' else -1)*(w/2+.022),-.44,1.24+.01*math.sin(t*5)),(0,.12,1),((.03 if q=='l' else -.03),-1,.05),F4((6,8,5)),(8,10,10),((.9 if q=='l' else -.9),.3,-.7)))
        for q in 'lr': A(q,t,[(-1,G['auf'+q]),(.5,G['ab'+q]),(1.2,G['ab'+q]),(1.8,G['kinn'+q]),(4.95,G['kinn'+q]),(5.35,G['huef'+q]),(6.9,G['huef'+q]),(7.3,G['kinn'+q]),(7.45,G['auf'+q]),(7.9,G['ab'+q]),(8.5,G['nein'+q]),(10.8,G['nein'+q]),(11.3,G['kinn'+q]),(11.55,G['auf'+q]),(12.2,G['lo'+q]),(12.9,G['kinn'+q]),(16.2,G['kinn'+q]),(16.42,G['auf'+q]),(17.4,G['lo'+q]),(19.8,G['lo'+q]),(20.5,G['kinn'+q]),(25.8,G['kinn'+q]),(26.1,G['schirm'+q]),(28.0,G['schirm'+q]),(28.8,G['kinn'+q]),(36.0,G['kinn'+q]),(36.8,G['lo'+q]),(38.5,G['lo'+q]),(39.05,fisch(q)),(41.15,fisch(q)),(41.6,G['schirm'+q]),(42.3,G['schirm'+q]),(42.9,G['lo'+q]),(46.5,G['lo'+q]),(46.85,G['ab'+q]),(47.5,G['ab'+q]),(48.2,G['kinn'+q]),(54.4,G['kinn'+q]),(55.2,G['lo'+q]),(57.3,G['lo'+q]),(57.9,G['brust'+q] if q=='r' else G['lol']),(60.95,G['brust'+q] if q=='r' else G['lol']),(61.15,G['auf'+q]),(62,G['auf'+q])])
        m.fertig()
    # ---------------------------------------------------------------- Kapitaen
    def kapitaen_(s,t): s.K.loese(s._kapitaen_,t)
    def _kapitaen_(s,t):
        m=s.K; A=m.arm; an=an_aus; sch=max(nach(t,0,.9),th(t,61.05,61.2))+an(t,7.38,7.45,7.7,8.2)+1.*an(t,11.5,11.6,12.,12.4)+1.2*an(t,16.27,16.35,16.9,17.5)+an(t,25.85,26.0,27,28)+.8*an(t,35.,35.1,35.5,36)+an(t,41.78,41.85,42.2,42.6); wind=WETTER(t); stolz=an(t,12.7,13.0,15.9,16.2); sch_=an(t,42.1,42.3,43.4,43.7); tr=an(t,43.5,43.9,44.2,44.6); su=math.sin((t-42.15)*2*math.pi/.72)
        m.gang(t,hock=.05*sch+.05*an(t,26,26.6,35.6,36.3)+.05*tr+.02*sch_*su,vor=-8*sch-6*stolz+9*wind*an(t,26,27,35.8,36.2)+10*tr+5*sch_*su+6*an(t,28.3,28.6,29.5,29.9)+7*an(t,57.4,58,61,61.1),dreh=10*an(t,14.0,14.4,15.6,15.9)); m.atmen(t,2.6,1.1)
        C=lambda: s.LW.M@V(0,-.25,.50); H=lambda: s.H.auge() if hasattr(s.H,'M') else V(1.5,-.9,1.7); cam=V(-.1,-2.0,1.4); W_=lambda: s.W.auge(); F=lambda: s.F.auge()
        z=schau(t,[(-1,C),(1.2,F),(2.0,C),(2.8,W_),(4.0,C),(5.3,F),(7.3,C),(8.9,F),(10.9,C),(12.6,cam),(13.9,W_),(14.5,cam),(15.75,V(.3,1.8,1.6)),(16.25,C),(18.4,W_),(20.4,H),(25.7,C),(28.1,H),(30.1,C),(31.2,H),(35.1,H),(36.4,W_),(38.8,F),(41.2,C),(42.0,cam),(43.6,V(.5,-1.3,.4)),(44.1,C),(44.8,W_),(46.5,C),(47.6,C),(48.7,H),(54.5,C),(57,C),(58.4,W_),(59.4,C),(62,C)]); m.kopf(z,an=.78,neig=3*ruhe(t,31)*.6,nick=-4*sch-5*stolz+8*tr)
        G=s.gesten(m,t); zg=lambda: m.zeigt('r',(s.H.auge() if hasattr(s.H,'M') else V(1.5,-.9,1.7))-V(0,0,.25),.90)
        schw=lambda q:(lambda: m.punkt(q,((1 if q=='l' else -1)*(.28-.20*su)*m.hs,(-.50-.06*su)*m.hs,1.34*m.hs),((-1 if q=='l' else 1)*.9,.1,.1+.5*(1-su)*.3),((.35 if q=='l' else -.35)*(1-su),-1,.05),OFFEN,(8,10,10),((1. if q=='l' else -1.),.1,-.1)))
        for q in 'lr':
            lg=zg if q=='r' else G['huefl']
            A(q,t,[(-1,G['auf'+q]),(.5,G['ab'+q]),(1.3,G['ab'+q]),(2.0,G['lo'+q] if q=='l' else G['brust'+q]),(7.3,G['lo'+q] if q=='l' else G['brust'+q]),(7.45,G['ab'+q]),(8.2,G['lo'+q]),(11.45,G['lo'+q]),(11.6,G['auf'+q]),(12.2,G['lo'+q]),(12.85,G['ruhig'+q]),(13.9,G['ruhig'+q]),(14.35,G['griff'+q] if q=='l' else G['brust'+q]),(15.7,G['griff'+q] if q=='l' else G['brust'+q]),(16.1,G['huef'+q]),(16.25,G['huef'+q]),(16.42,G['auf'+q]),(17.3,G['lo'+q]),(25.8,G['lo'+q]),(26.1,G['schirm'+q]),(27.8,G['schirm'+q]),(28.25,lg),(29.5,lg),(30.1,G['lo'+q]),(35.0,G['lo'+q]),(35.15,G['ab'+q]),(35.9,G['lo'+q]),(41.75,G['lo'+q]),(42.05,schw(q)),(43.45,schw(q)),(43.9,G['lo'+q]),(46.5,G['lo'+q]),(46.85,G['ab'+q]),(47.5,G['ab'+q]),(48.2,G['lo'+q]),(57.3,G['lo'+q]),(57.9,G['brust'+q] if q=='r' else G['lol']),(60.95,G['brust'+q] if q=='r' else G['lol']),(61.15,G['auf'+q]),(62,G['auf'+q])])
        m.fertig()
    # ---------------------------------------------------------------- Held
    def held_(s,t):
        s.H.zb=float(HOCH(t)[0]); s.H.spin=spin(t); s.H.loese(s._held_,t)
    def _held_(s,t):
        m=s.H; an=an_aus; u=t if t<61.25 else 0.; si=1-th(u,22.35,22.95); fl=th(u,34.98,35.12); bo=th(u,35.55,35.80); auf=th(u,56.25,56.85); sit=bo*(1-auf); flug=fl*(1-bo); fz=None; tuck=an(u,30.93,31.02,31.12,31.26)+.7*an(u,33.0,33.12,33.32,33.5); leh=an(u,57.05,57.3,57.42,57.7)
        hk=.40*si+.20*flug+.915*sit+.10*an(u,30.3,30.5,30.9,31.0)+.10*an(u,31.24,31.3,31.4,31.6)+.10*an(u,33.48,33.55,33.7,34.0)+.10*an(u,32.7,32.85,32.95,33.05)
        if si>0: fz={'l':((.30,-.40,.40+m.az),(.50,-1,.3),0,16,si),'r':((-.30,-.36,.40+m.az),(-.50,-1,.3),0,-16,si)}
        elif fl>0 and auf<1: w=bo; g_=max(fl*(1-auf),0); f_=lambda k,a,b:(V(*a).lerp(V(*b),w)); vr=th(u,50.6,51.4); fz={'l':(f_(1,(.16,-.66,.92),(.20,-.66+.10*vr,.915+m.az)),(.35,-.5,1),14*(1-w),10,g_),'r':(f_(-1,(-.20,-.58,.78),(-.18,-.80+.16*vr,.915+m.az)),(-.35,-.5,1),18*(1-w)-16*w*0,-10,g_)}
        elif tuck>0: fz={q:((k*.17,-.16-.10*(q=='l'),.52),(k*.3,-1,.2),-28,k*8,min(1,tuck)) for q,k in(('l',1),('r',-1))}
        vr=th(u,50.2,51.3)*(1-auf); m.gang(t,hock=hk,vor=10*si*(1-.6*th(u,19.5,20.3)+.4*th(u,21.3,21.7))+16*an(u,30.2,30.5,31.,31.3)+10*an(u,31.25,31.4,31.7,32.0)+12*an(u,32.0,32.15,32.4,32.7)+7*an(u,32.7,32.85,34.9,35.0)+20*flug-12*sit*(1-vr)+20*sit*vr+8*an(u,36.,36.2,36.5,37)-6*an(u,47.2,47.4,48.3,49)+26*leh-4*an(u,23.0,23.4,24.8,25.2),pel=-8*si-12*sit,dreh=(-26*an(u,30.95,31.2,31.36,31.44)+30*an(u,31.44,31.6,31.85,32.1)+26*an(u,31.95,32.02,32.08,32.14)-30*an(u,32.16,32.3,32.5,32.8))-6*an(u,59.2,59.5,60.3,60.6),fuss=fz); m.atmen(t,0.,1+.7*an(u,33.5,34,48,50)+.5*an(u,51,51.5,54,55))
        B=lambda: s.LW.M@V(0,-.25,.52); cam=V(.0,-1.9,1.4); W_=lambda: s.W.auge() if hasattr(s.W,'M') else V(-.5,-.5,1.5); K=lambda: s.K.auge() if hasattr(s.K,'M') else V(1,0,1.6)
        z=schau(u,[(-1,V(2.3,-.2,.9)),(20.95,V(1.,-1.2,1.3)),(21.5,V(2.5,-.2,.75)),(22.0,V(.4,1.5,2.0)),(23.0,V(.3,-1.9,1.5)),(24.0,V(.4,1.8,2.0)),(24.5,V(.3,-1.9,1.5)),(25.1,V(.9,-2.4,1.1)),(25.75,B),(28.0,K),(28.95,V(.2,-2.4,1.5)),(29.7,B),(31.2,V(.2,1.3,1.9)),(33.6,B),(35.1,B),(35.9,V(.8,-1.5,.6)),(36.8,B),(38.9,lambda: s.F.auge()),(41.2,B),(42.1,K),(44.1,B),(44.8,W_),(46.6,B),(48.6,W_),(49.4,V(.75,-1.9,.1)),(51.1,V(.6,-1.6,.4)),(51.55,B),(52.7,V(.5,-1.7,.55)),(53.2,B),(54.6,B),(57.45,W_),(58.0,V(.9,-2.3,.3)),(58.8,V(-.05,.2,1.35)),(60.3,V(1.4,-3,1.3))],.30); m.kopf(z,an=.76,neig=3*ruhe(t,41)*.6+4*an(u,51.6,52,54,54.5))
        # Schale mit Suppe: hebt, trinkt, stellt ab
        he=an(u,19.9,20.35,21.25,21.75); R0=V(HTISCH[0]+.20,HTISCH[1]-.04,s.O.get('hplatte',.735)); mu=m.M@(m.p.P['head']+m.p.D['head']@V(0,-.235,-.035)); S_=R0.lerp(mu,he)+V(0,0,.05*math.sin(math.pi*he)); kp=34*th(he,.75,1.); s.schale_M=T_(*S_)@Matrix.Rotation(rad(kp),4,'Y')@T_(.085*th(he,.6,1),0,-.055*th(he,.6,1)) if he>0 else T_(*R0); Bc=s.schale_M@V(0,0,.045)
        sch=lambda q:(lambda: m.punkt(q,Bc+V(.012,(-.118 if q=='l' else .118),0),(.12,0,1),(-1,(.10 if q=='l' else -.10),.05),F4((26,34,20)),(14,16,14),None,True)); gr=lambda q:(lambda: s.griff_(m,q,t)); wi=s.P_(m,'r',(-.02,-.215,1.735),(.25,-.1,1),(.95,-.05,.2),F4((26,34,20)),(14,16,14),(-.8,-.2,-.7)); lo=lambda q:(lambda: m.lose(q)); ar=lambda q:(lambda: m.punkt(q,((.25 if q=='l' else -.25),-.42,1.12),((-.4 if q=='l' else .4),.1,1),((-.2 if q=='l' else .2),-1,.05),F4((26,34,20)),(14,16,14)))
        fh=.915; stu=lambda q:(lambda: m.punkt(q,((.40 if q=='l' else -.40),.26,fh+.035),((.25 if q=='l' else -.25),-1,.1),((.55 if q=='l' else -.55),.75,-.10),F4((8,10,6)),(10,10,10),((.4 if q=='l' else -.4),1,.2))); kn=lambda q:(lambda: m.punkt(q,((.17 if q=='l' else -.17),-.47,fh+.40),((-.3 if q=='l' else .3),.2,1),((-.25 if q=='l' else .25),-1,-.35),F4((30,40,24)),(14,16,14),((.8 if q=='l' else -.8),.2,-.6))); brust=lambda: m.punkt('r',(.0,-.205,1.40),(.3,-.1,1),(.95,-.15,.25),F4((12,16,10)),(8,10,8),(-.8,.1,-.9))
        halt=lambda: m.punkt('r',s.hand_ort(t),(.90,.30,.06) if t<56.4 else (.95,.0,.05),(-.35,.9,.06) if t<56.4 else (.0,1,.0),F4((14,18,12)),(6,8,8),(-.7,-.1,-.9),True)
        m.arm('l',t,[(-1,sch('l')),(21.75,sch('l')),(21.95,ar('l')),(22.12,gr('l')),(35.68,gr('l')),(35.95,stu('l')),(50.3,stu('l')),(51.2,kn('l')),(56.2,kn('l')),(56.8,lo('l')),(57.85,lo('l')),(58.3,gr('l')),(61.24,gr('l')),(61.26,sch('l')),(62,sch('l'))])
        m.arm('r',t,[(-1,sch('r')),(21.72,sch('r')),(21.90,wi),(22.02,wi),(22.20,gr('r')),(35.72,gr('r')),(36.0,stu('r')),(50.3,stu('r')),(51.4,brust),(54.4,brust),(55.2,halt),(57.42,halt),(57.8,lo('r')),(57.95,lo('r')),(58.4,gr('r')),(61.24,gr('r')),(61.26,sch('r')),(62,sch('r'))]); m.fertig(); s.held.h.M=m.M.copy()
    def griff_(s,m,q,t):
        """Hand am Klingengriff; Klinge nach oben: Daumen zeigt zur Klinge"""
        k=1 if q=='l' else -1; M=klinge_M(q,t); up=M.to_3x3()@Z; o=M.translation.copy(); d=o-m.sch(q); d-=up*d.dot(up); f=(d.normalized()+m.R@V(-k*.30,0,0)).normalized(); f=(f-up*f.dot(up)).normalized(); return (o,up,f,m.R@V(k*.8,.45,-.7),FAUST,(24,30,34))
    def hand_ort(s,t):
        """offene Hand: am Boden, dann zum Tisch, legt das Wesen ab"""
        a=HAND; x,y,w=GH.wurzel(t); b=V(x-.16,y+.46,1.20); c=TI+V(0,-.07,.045); u=th(t,56.25,56.8); v=th(t,56.95,57.28); return a.lerp(b,u).lerp(c,v)
    # ---------------------------------------------------------------- Gesichter
    def _blick(s,f,t,ph): a=max(-.032,min(.032,f.aug*.00082)); return (round(a+.0035*ruhe(t*1.6,ph),3),round(.0025*ruhe(t*1.3,ph+1),3))
    def _mundform(s,b0,br,ecke,zitt=0.,bogen=0.):
        P=np.array([(-.050,.149),(-.026,.1510),(0,.1498),(.026,.1510),(.050,.149)]); P[:,0]*=b0*br; P[[0,-1],1]+=ecke+zitt; P[[1,3],1]+=ecke*.25+bogen*.72; P[2,1]+=bogen; return tuple(map(tuple,P.round(4)))
    def _ges(s,fn,key,k,ex=None):
        q=repr(sorted(k.items()))
        if q!=getattr(s,key,None) or ex: setattr(s,key,q if not ex else None); fn(**k,**({'extra':ex} if ex else {}))
    def wirtin_gesicht(s,t):
        an=an_aus; of,br=mund('W',t); angst=max(nach(t,-.4,1.5),th(t,61.05,61.15))+an(t,7.36,7.45,8.2,9)+an(t,11.5,11.6,12.3,13)+an(t,16.25,16.4,17.8,18.4)+an(t,25.8,26.,30,31)+.8*an(t,35,35.1,35.8,36.1)+an(t,41.75,41.85,42.2,42.8); streng=an(t,.5,.9,4.8,5.2)+.5*an(t,8.7,9,10.8,11)+.6*an(t,36.2,36.5,38,38.4); flehen=an(t,18.3,18.6,20.5,21.5); scham=an(t,44.5,44.9,46.5,46.8); warm=an(t,48.3,48.7,54,54.4)+an(t,54.9,55.6,60.6,61.0); zu=max(blinzeln(t,21),.65*scham*(t>45.2)*(1-th(t,45.8,46.)),.30*an(t,57.2,57.8,59.2,59.6)); of=max(of,.040*min(1,angst)); e=.010*warm-.006*min(1,angst+flehen)-.003*streng
        s._ges(s.w.gesicht,'g1',dict(o=round(max(.03,(1-zu)*(1.0+.14*min(1,angst)+.05*flehen-.10*warm)),2),runter=round(.26*min(1,streng)-.2*warm,2),brauehoch=round(.12+.5*min(1,angst)+.35*flehen+.25*warm,2),hoch=round(.75*flehen+.35*min(1,angst)+.45*warm+.6*scham,2),blick=s._blick(s.W,t,31),mundart=dict(P=s._mundform(.86,br*(1+.12*warm),e),offen=round(of,3) if of>.004 else 0,rund=.8,zahn=.40)))
    def fischer_gesicht(s,t):
        an=an_aus; of,br=mund('F',t); angst=max(nach(t,-.4,1.6),th(t,61.05,61.15))+.6*an(t,.8,1.4,4.9,5.2)+an(t,7.33,7.42,8.3,8.8)+.6*an(t,9.45,9.6,10.1,10.3)+an(t,11.45,11.6,18,19)+.6*an(t,19,20,25,25.5)+an(t,25.8,26.,35.8,37)+an(t,41.75,41.85,42.2,42.8)+.4*an(t,46.5,46.8,50,51); mut=an(t,5.0,5.3,6.5,6.9)+.7*an(t,8.4,8.7,9.4,9.6); scham=an(t,38.5,38.9,41.2,41.6); froh=an(t,54.9,55.6,60.6,61.0); zu=max(blinzeln(t,22,((0,.6),)),.25*mut,.45*scham*(t>40.6)); of=max(of,.038*max(0,angst-.6)*2.,.012*min(1,angst)*(.6+.4*abs(math.sin(t*16)))*(not of>.004)); e=.008*froh+.006*mut-.008*min(1,angst)-.007*scham; zi=.0018*math.sin(t*27)*min(1,angst)
        ex=[]; L1=max(0,min(1,(t-5.5)/1.4))*(1-th(t,11.5,12)); L2=max(0,min(1,(t-9.3)/1.3))*(1-th(t,11.5,12)); L3=max(0,min(1,(t-39.)/1.6))*(1-th(t,42.5,43))
        def schweiss(F):
            for (x0,y0,x1,y1),u_ in(((.205,.585,.238,.40),L1),((-.195,.60,-.236,.42),max(L2,L3))):
                if u_>0: x=x0+(x1-x0)*u_; y=y0+(y1-y0)*u_; F.strich(GZ.weich([(x,y+.035),(x,y+.012),(x,y)],12),[.003,.004,.005,.007,.009,.0105,.012,.0125,.012,.010,.007,.004],'#e9f8ff',.95)
        if L1+L2+L3>0: ex=[schweiss]
        s._ges(s.f.gesicht,'g2',dict(o=round(max(.03,(1-zu)*(.97+.24*min(1,angst)-.06*mut-.08*froh)),2),runter=round(.25*mut,2),brauehoch=round(.10+.6*min(1,angst)+.45*mut+.3*froh,2),hoch=round(.85*min(1,angst)+.85*scham+.2*froh,2),blick=s._blick(s.F,t,41),mundart=dict(P=s._mundform(.92,br*(1+.12*mut),e,zi),offen=round(of,3) if of>.004 else 0,rund=.72,zahn=.5)),ex)
    def kapitaen_gesicht(s,t):
        an=an_aus; of,br=mund('K',t); angst=max(nach(t,-.4,1.5),th(t,61.05,61.15))+.5*an(t,1,1.5,6,7)+an(t,7.36,7.45,8.2,8.8)+an(t,11.5,11.6,12.3,12.6)+an(t,16.2,16.35,18.2,19)+an(t,25.8,26.,28,28.4)+.8*an(t,29.8,30.2,35.8,36.5)+an(t,41.75,41.85,42.0,42.2); stolz=an(t,12.6,12.9,15.7,16.1); zweif=an(t,28.,28.3,29.6,30); scham=an(t,42.0,42.3,44.1,44.6); froh=an(t,54.9,55.6,60.6,61.0); zu=max(blinzeln(t,23),.35*stolz,.25*scham); of=max(of,.045*max(0,angst-.55)*2); e=.009*stolz+.008*froh-.006*min(1,angst)-.010*scham
        s._ges(s.k.gesicht,'g3',dict(o=round(max(.03,(1-zu)*(.92+.24*min(1,angst)-.06*zweif)),2),runter=round(.55*zweif-.2*stolz,2),brauehoch=round(.10+.6*min(1,angst)+.55*stolz+.3*froh,2),hoch=round(.9*scham+.35*min(1,angst)+.2*froh,2),blick=s._blick(s.K,t,51),mundart=dict(P=s._mundform(1.12,br*(1+.10*stolz),e),offen=round(of*1.1,3) if of>.004 else 0,rund=.8,zahn=.4)))
    def held_gesicht(s,t):
        an=an_aus; of,br=mund('H',t); u=t; hart=an(u,22.9,23.2,24.6,25.0)+an(u,30.,30.3,33.5,33.8); verl=an(u,28.9,29.2,29.9,30.1)+.6*an(u,25.0,25.2,25.6,25.8); schreck=an(u,25.8,26.0,27.9,28.3)+an(u,33.6,33.8,34.2,34.6)+an(u,34.98,35.05,36.2,36.8)+.7*an(u,46.9,47.2,48.3,48.9); weich=an(u,49.3,50.2,54.6,55.2); froh=an(u,55.3,55.9,58.3,58.8)+.9*an(u,59.3,59.6,61.,61.2); ekel=an(u,45.6,45.9,46.7,47.1); kraft=an(u,31.2,31.4,32.5,32.8)+an(u,32.9,33.05,33.4,33.6); zu=max(blinzeln(t,24),.9*an(u,20.3,20.5,21.2,21.4),.5*an(u,49.6,50.3,50.9,51.3),.35*an(u,52.4,52.7,53.1,53.4)); of=max(of,.045*min(1,schreck)*(u<47),.050*min(1,kraft),.02*ekel); e=.010*froh-.007*weich-.006*ekel-.004*schreck; zi=.0014*math.sin(t*19)*weich
        k=dict(o=round(max(.03,(1-zu)*(.90+.22*min(1,schreck)-.10*hart-.05*froh)),2),runter=round(.10+.55*min(1,hart+kraft)-.45*weich-.25*froh,2),brauehoch=round(.10+.6*min(1,schreck)+.35*weich+.2*froh+.3*verl,2),hoch=round(.85*weich+.2*froh+.3*verl,2),blick=s._blick(s.H,t,61),mundart=dict(P=s._mundform(1.,br*(1+.10*froh),e,zi),offen=round(of*.95,3) if of>.004 else 0,rund=.72,zahn=.75 if kraft>.3 else .4)); ex=[]; T1=max(0.,min(1.,(t-53.6)/1.6))*(1-th(t,56.6,57.2)); SW=max(0.,min(1.,(t-28.7)/1.1))*(1-th(t,30.3,30.8)); nass=an(t,51.8,52.8,56.4,57.2)
        if nass>.02 or SW>0:
            def tr(F):
                if nass>.02:
                    for a_ in(1,-1): F.strich(GZ.weich([(a_*.085,.326),(a_*.150,.312),(a_*.220,.332)],24),GZ.anschwell(24,.3,.3,.0090),'#e6f5ff',.85*nass)
                if T1>0: W=GZ.weich([(-.172,.316),(-.180,.270),(-.174,.215),(-.150,.165)],40); m_=max(4,int(40*T1)); w_=[.0070*(1+.15*math.sin(i*.6))+.0062*math.exp(-((i-m_+4)/3.)**2) for i in range(m_)]; F.strich(W[:m_],[q*1.35 for q in w_],'#8fb4cc',.55); F.strich(W[:m_],w_,'#eaf7ff',.95)
                if SW>0: x=.210+.030*SW; y=.60-.19*SW; F.strich(GZ.weich([(x,y+.035),(x,y+.012),(x,y)],12),[.003,.004,.005,.007,.009,.0105,.012,.0125,.012,.010,.007,.004],'#e9f8ff',.95)
            ex=[tr]
        NA.EXTRA[:]=ex; q=repr(sorted(k.items()))
        if q!=getattr(s,'hg_',None) or ex: s.hg_=q if not ex else None; NA.gesicht(s.held.wahl['g'],luecke=False,**k)
    # ---------------------------------------------------------------- Wesen
    def wesen(s,t):
        k=wesen_k(t); g=gross(t); p,w,ki,ro=wesen_ort(t)
        if p is None:
            h=s.H.halt['r'][0] if t<57.34 else None; b=TI.copy(); p=(h+V(0,0,.030)) if t<57.26 else b if t>57.42 else (h+V(0,0,.030) if h else b).lerp(b,ez((t-57.26)/.16)); w=9*(1-th(t,56.3,57.3))+18*an_aus(t,58.9,59.3,60.4,60.9)
        M=T_(*p)@Matrix.Rotation(rad(w),4,'Z')@T_(0,0,.35*g)@Matrix.Rotation(rad(ro),4,'X')@Matrix.Rotation(rad(ki),4,'Y')@T_(0,0,-.35*g); s.LW.setze(k,M,g); s.LW.li.data.energy=min(60,s.LW.li.data.energy)
    # ---------------------------------------------------------------- Rauch, Licht, Staub, Regen
    def wirkung(s):
        lu=staub_stoff('LLuegeM','#d09aff','#8236d8','#41147c',.955,1.5); s.lu=kern_baelle('LLuege',lu,26,3,.05); s.ls=Schweif('LLuegeS',(('#35106a',1.),('#7c30d4',1.1),('#cf9bff',1.4)),80); s.l2=Schweif('LLuegeT',(('#35106a',1.),('#a25cf0',1.25),('#e2c2ff',1.6)),80); s.l3=Schweif('LLuegeU',(('#35106a',1.),('#5f22b4',1.),('#9a50ec',1.2)),80); go=leuchtstoff('LGoldM','#ffd25a',2.2); s.go=kern_baelle('LGold',go,14,5,.05); s.gs=Schweif('LGoldS',(('#ff9a2a',1.2),('#ffd25a',1.6),('#fff6cf',2.0)),60); s.goz=Schweif('LGoldT',(('#ff9a2a',1.2),('#ffd25a',1.6),('#fff6cf',2.0)),60); s.au=Stern_('LAufprall',(('#5a2a8a',1.1),('#cfd6ff',1.6),('#ffffff',2.6))); s.gt=Stern_('LGoldStern',(('#ff9a2a',1.3),('#ffd25a',1.8),('#fffbe6',2.4))); s.fk=Splitter('LFunk','#ffe9a0',[(a,V(0,0,0),.9,.45,.05) for _,_,a,_ in WAHR],2,26); s.fp=Splitter('LPlopp','#e6b0ff',[(a,V(0,0,0),.9,.35,.05) for _,_,_,a in LUEGEN]+[(PL,V(0,0,0),.9,.35,.05)],2,26)
        st=staub_stoff('LStaubM','#d8c0a4','#9a7c78','#5a4560',.95,2.6); lf=staub_stoff('LLuftM','#ffffff','#cfd4f4','#9aa0d4',.95,3.2); s.st=Strom('LStaub',st,70,-.5,1); s.lf=Strom('LLuft',lf,80,.1,2); r=random.Random(4)
        for z,x,y,n,v,g in((11.80,.35,2.25,26,2.2,.17),(16.5,.35,2.8,14,1.6,.16),(31.24,.14,.44,6,.9,.08),(35.72,.84,-1.9,20,1.5,.14),(47.38,.56,-.95,26,2.0,.15),(57.0,0,0,0,0,0)):
            s.st.stoss(z,(x,y,.05 if z!=31.24 else .79),n,v,g,.9,.25,1.,.35)
        for a,b,n in((16.35,17.3,26),(25.95,27.9,44),(41.80,42.2,40)):
            for _ in range(n): x=r.uniform(-2.2,2.2); y=r.uniform(-.6,4.4); s.st.dazu(a+(b-a)*r.random(),(x,y,hoehe(x)-.15),(0,0,-.9),r.uniform(.05,.14),1.1)
        for a,b in((41.30,41.95),(44.14,44.7),(46.66,47.25),(54.5,55.85)):
            n=34 if b-a<1 else 60
            for i in range(n): z=a+(b-a)*i/n; s.LF_=getattr(s,'LF_',[]); s.LF_.append((z,r.uniform(-.25,.25),r.uniform(-.2,.2),r.uniform(.6,1.1)))
        s.lf_da=False; q=np.random.RandomState(3); s.tr=mesh_ob('LSpan',[(0,0,-90)]*(120*4),[(i*4,i*4+1,i*4+2,i*4+3) for i in range(120)]); s.tr.data.materials.append(hm('spant')); store_rest(s.tr); E=[]
        for a,n in((16.38,24),(26.2,22),(27.2,24),(41.81,50)):
            for _ in range(n): x=q.uniform(-2.2,2.2); E.append((a+q.uniform(0,.35),x,q.uniform(-.4,4.2),hoehe(x)-.1,q.uniform(-.6,.6),q.uniform(-.8,.3),q.uniform(-.5,.8),q.uniform(.02,.06),q.uniform(.004,.012),q.uniform(0,6),q.uniform(-14,14)))
        s.E=np.array(E); n=520; s.rg=mesh_ob('LRegen',[(0,0,-90)]*(n*4),[(i*4,i*4+1,i*4+2,i*4+3) for i in range(n)]); m=leuchtstoff('LRegenM','#b8c8f0',.9); s.rg.data.materials.append(m); s.rg.visible_shadow=False; s.RG=np.stack([q.uniform(-5.5,5.5,n),q.uniform(-4.,8.5,n),q.uniform(0,7,n),q.uniform(8,11,n),q.uniform(.25,.5,n)],1)
        s.sp=dict(r=Schweif('LSpM',(('#4a5286',1.),('#aab6ea',1.25),('#f6f8ff',1.8)),70,(1.,.74,.34)),l=Schweif('LSpS',SONNEF,70,(1.,.74,.34))); s.sw=[]
        for i,(fa) in enumerate((('#b9c4ee','#ffffff'),('#ff8a1c','#fff2b0'),('#b9c4ee','#ffffff'),('#ff8a1c','#fff2b0'))):
            O=[]
            for j,c in enumerate(('#1a0826',)+fa): o=mesh_ob(f'LSchnitt{i}{j}',[(0,0,-90)]*64,[(k*2,k*2+1,k*2+3,k*2+2) for k in range(31)]); o.data.materials.append(leuchtstoff(f'LSchnitt{i}{j}M',c,(.9,1.5,2.)[j])); o.visible_shadow=False; O.append(o)
            s.sw.append(O)
        s.kr=Ring('LKreis','#e6b0ff',1.3); s.kg=Ring('LKreisG','#ffe08a',1.5)
    def mundort(s,w,t):
        m={'F':s.F,'K':s.K,'H':s.H,'W':s.W}[w]; return m.M@(m.p.P['head']+m.p.D['head']@V(0,-.17,-.005))
    def wirkung_setzen(s,t,T,cam):
        L_=[]; rau=False; s.kr.aus(); s.kg.aus(); LW=s.LW; mo=LW.mund_ort(); g=gross(t)
        for w,a,b,c in LUEGEN:
            if a<=t<=b+.05:
                n=13; A=s.mundort(w,t); C=A.lerp(mo,.5)+V(0,-.12-.05*g,.16+.03*(mo-A).length)+(V(.66,-.10,-.16) if a==9.9 else V(0,0,0)); rau=True
                def weg_(u): e=ez(u)**1.1 if u<.5 else 1-(1-ez(u))**1.2; P=A*(1-e)**2+C*2*e*(1-e)+mo*e*e; wi=math.sin(math.pi*u)*(1+.2*g); return P+V(.045*math.sin(u*9-t*6),.03*math.cos(u*8-t*5),.045*math.sin(u*11-t*7+1))*wi
                kopf=max(0,min(1,(t-a)/((b-a)*.72))); ende=max(0,min(1,(t-a-(b-a)*.40)/((b-a)*.60))); br=(.050+.014*min(g,3.6))
                if kopf-ende>.02:
                    fo=lambda q: np.clip(q*5,0,1)**.55*np.clip((1-q)*2.2,0,1)**.8
                    for S_,ph,br_ in((s.ls,0.,1.05),(s.l2,2.1,.72),(s.l3,4.2,.60)):
                        def win(u,ph=ph): w_=u*13-t*7+ph; return weg_(u)+V(math.cos(w_),.5*math.sin(w_),.55*math.sin(w_))*br*(.95 if ph else .35)*min(1,u*5)*min(1,(1-u)*5)
                        S_.setze([win(ende+(kopf-ende)*q) for q in np.linspace(1,0,60)],br*br_,cam,t+ph,.10,.004,(4,6),5.,fo)
                else: [q_.aus() for q_ in(s.ls,s.l2,s.l3)]
                for i in range(5):      # kleine Fetzen, die sich vom Kopf loesen
                    u=max(ende,kopf-.05-.10*i); a_=i*2.4+t*4; L_.append((weg_(u)+V(math.cos(a_),.3,math.sin(a_))*br*(1.3+.5*i),br*(.34-.045*i)*min(1,(1-u)*6)*min(1,u*7+.1),.25+.12*i))
        if not rau: [q_.aus() for q_ in(s.ls,s.l2,s.l3)]
        s.lu.setze(L_[:26])
        # goldenes Licht
        L_=[]; an=False
        for w,a,b,c in WAHR:
            if a<=t<b:
                an=True; A=s.mundort(w,t)+V(0,-.05,0); Z_=LW.M@V(0,-.33,.40); u=(t-a)/(b-a); f_=lambda u: (A.lerp(Z_,ez(u)**1.6)+V(.16*math.sin(u*5.2)*(1-u),-.22*math.sin(math.pi*u),.30*math.sin(math.pi*u*.9))); P=f_(u); r=.040+.012*math.sin(t*13)+.030*u; fo=lambda q: min(1,q*12+.25)**.6*(1-q)**1.3
                s.gs.setze([f_(max(0,u-.62*q)) for q in np.linspace(0,1,40)],r*.55,cam,t,.05,.004,(5,8),6.,fo)
                def win2(u): w_=u*16-t*6; return f_(max(0,u))+V(math.cos(w_),.5*math.sin(w_),math.sin(w_))*r*1.5*min(1,max(0,u)*6)
                s.goz.setze([win2(u-.55*q) for q in np.linspace(0,1,50)],r*.24,cam,t,.05,.004,(5,8),6.,fo); s.gt.setze(P,r*(3.8+.8*math.sin(t*17))*min(1,.25+u*3),cam,t*25)
                for i in range(8): h=i*2.4+t*5; L_.append((P+V(math.cos(h),.6*math.sin(h*1.3),math.sin(h))*(.09+.04*math.sin(t*9+i)),.006+.003*math.sin(t*20+i)))
        if not an: [q_.aus() for q_ in(s.gs,s.goz,s.gt)]
        s.go.setze(L_)
        for S,mi in((s.fk,LW.M@V(0,-.36,.42)),(s.fp,LW.M@V(0,-.1,.45))): S.E=[(e[0],mi if abs(t-e[0])<1 else e[1],.9*max(.45,min(g,3.2)),e[3],.05+.02*min(g,3)) for e in S.E]; S.setze(t if t<61.0 or S is s.fk else t,cam)
        for a in(PL,61.05,7.35,11.52,16.25,25.80):
            u=(t-a)/.30
            if 0<u<1: bl=(cam-(LW.M@V(0,0,.45))).normalized(); q=bl.to_track_quat('Y','Z').to_matrix().to_4x4(); M=T_(*(LW.M@V(0,0,.45)-bl*.3*g))@q; s.kr.setze(M,g*(.45+.75*(1-(1-u)**2.5)),.10*g*(1-u)**1.3,.03,t)
        for a in(41.27,44.12,46.62,54.47):
            u=(t-a)/.45
            if 0<u<1: bl=(cam-(LW.M@V(0,0,.45))).normalized(); q=bl.to_track_quat('Y','Z').to_matrix().to_4x4(); M=T_(*(LW.M@V(0,0,.45)+bl*.3*g))@q; s.kg.setze(M,g*(.30+.75*(1-(1-u)**2.5)),.09*g*(1-u)**1.3,.06,t)
        # Luft aus dem Maul: Stoesse entlang der wirklichen Bahn, einmal ausgerechnet
        if not s.lf_da:
            s.lf_da=True; sa=(LW.k,LW.M.copy(),LW.gross)
            for z,a,b,r in s.LF_:
                p,w,ki,ro=wesen_ort(z); g_=gross(z); R=Matrix.Rotation(rad(w),3,'Z')
                if z>54: R=R@Matrix.Rotation(rad(ro),3,'X')
                o=p+V(0,0,.36*g_)+R@V(0,-.38*g_,0); d=R@V(a,-1,b+.05); s.lf.dazu(z,o,d*(2.4+1.1*g_**.5),(.030+.034*g_)*r,.5)
        s.lf.setze(t,cam); s.st.setze(t,cam)
        E=s.E; u=t-E[:,0]; m=(u>0)&(u<1.6); V_=np.full((120,4,3),-90.); n=min(120,int(m.sum()))
        if n: e=E[m][:n]; u=u[m][:n]; z=np.maximum(.012,e[:,3]+e[:,6]*u-4.905*u*u); p=np.stack([e[:,1]+e[:,4]*u,e[:,2]+e[:,5]*u,z],1); a=e[:,9]+e[:,10]*np.minimum(u,.9); d=np.stack([np.cos(a),.3*np.sin(a*.7),np.sin(a)*(z>.02)],1)*e[:,7:8]; b=np.stack([-np.sin(a),.4*np.cos(a),np.cos(a)*(z>.02)],1)*e[:,8:9]; V_[:n]=np.stack([p-d-b,p+d-b,p+d+b,p-d+b],1)
        netz(s.tr,V_.reshape(-1,3))
        w=WETTER(t); R=s.RG; n=len(R); V_=np.full((n,4,3),-90.)
        if w>.05:
            hz,hn,_=dach(t); z=7.-((R[:,2]+R[:,3]*T)%7.); x=R[:,0]+.18*(7-z); y=R[:,1]-.10*(7-z); hz_=np.array([hoehe(q) for q in np.clip(x,-3.5,3.5)])+hz+(5-y)*math.tan(rad(hn)); in_=(np.abs(x)<3.55)&(y>-4.4)&(y<5.05); ok=(z>0)&((~in_)|(z>90)); ok&=~(in_&(z<hz_)); L=R[:,4]; c=np.array(cam); p=np.stack([x,y,z],1); q=p+np.stack([-.18*L,.10*L,L],1); si=np.cross(q-p,p-c); si/=np.linalg.norm(si,axis=1)[:,None]+1e-9; b=.0016*np.linalg.norm(p-c,axis=1)[:,None]**.7; V2=np.stack([p-si*b,p+si*b,q+si*b*.3,q-si*b*.3],1); V_[ok]=V2[ok]
        netz(s.rg,V_.reshape(-1,3))
        # Hiebspuren
        D=s.held.D
        for q,E_ in(('r',((31.36,31.64),(33.02,33.52))),('l',((32.05,32.32),(33.02,33.52)))):
            z=next((e for e in E_ if e[0]<=t<e[1]+.16),None)
            if not z: s.sp[q].aus(); continue
            T0=min(z[1],t); PK=np.array([tuple(klinge_M(q,max(z[0]-.05,T0-.006*i))@V((.34 if q=='r' else -.34)*-1,0,1.16)) for i in range(36)]); PK=np.stack([np.convolve(np.pad(PK[:,a],4,'edge'),np.ones(9)/9,'valid') for a in range(3)],1)
            C_=np.array(tuple(cam)); KG=LW.form(LW.k).reshape(-1,3)@np.array(LW.M.to_3x3()).T+np.array(LW.M.translation); ri=lambda Q:np.stack([(Q[:,0]-C_[0])/np.maximum(.1,Q[:,1]-C_[1]),(Q[:,2]-C_[2])/np.maximum(.1,Q[:,1]-C_[1])],1); d_,n_=cKDTree(ri(KG)).query(ri(PK),8); yb=np.where(d_[:,0]<.05,KG[n_,1].min(1)-.16,99.); f_=gaussian_filter1d(minimum_filter1d(np.clip((yb-C_[1])/np.maximum(.2,PK[:,1]-C_[1]),.35,1.),5,mode='nearest'),2.,mode='nearest'); PK=C_+(PK-C_)*f_[:,None]      # die Spur bleibt vor dem Bauch sichtbar
            s.sp[q].setze(PK,.24*float(f_.mean())*min(1,max(0,1-(t-z[1])/.16)),cam,t,.03,.012,(9,13),20.,lambda u: min(1,u*5)**.8*(1-u)**1.05)
        # Schnitte auf der Haut: klaffen kurz auf, leuchten, schliessen sich
        for O,(a,d,A,B) in zip(s.sw,((31.45,.17,(-.58,.17),(.50,.29)),(32.14,.17,(.58,.15),(-.50,.28)),(33.10,.20,(-.66,.16),(.62,.28)),(33.24,.20,(.66,.15),(-.62,.27)))):
            u=t-a
            if not 0<u<1.0: [netz(o,[(0,0,-90)]*64) for o in O]; continue
            zu=min(1,u/d); auf=math.sin(math.pi*min(1,(u/.95)))**.6*(1-th(u,.45,.95)); PN=[LW.punkt(A[0]+(B[0]-A[0])*q,A[1]+(B[1]-A[1])*q+.03*math.sin(q*math.pi),LW.k,.004) for q in np.linspace(0,1,32)]
            for j,o in enumerate(O):
                V_=[]
                for i,(p,tt,nn,up) in enumerate(PN): q=i/31; f=max(0,math.sin(math.pi*min(1,q/max(zu,.02))))**.6 if q<zu else 0.; r=(.050,.034,.015)[j]*f*auf*(1+.25*math.sin(i*1.9+j)); c=p+nn*(.003+.004*j); V_+=[tuple(LW.M@(c+up*r)),tuple(LW.M@(c-up*r))]
                netz(o,V_)
        tr=next(((a,x,y) for a,x,y in((31.47,-.10,.24),(32.16,.10,.22),(33.14,-.05,.23),(33.28,.08,.22)) if 0<=t-a<.13),None)      # Aufprall
        if tr: a,x,y=tr; u=(t-a)/.13; s.au.setze(LW.M@Vector(LW.punkt(x,y,LW.k,.05)[0])+(cam-LW.M.translation).normalized()*.15,.95*(.55+.45*u)*(1-u**3),cam,a*90)
        else: s.au.aus()
    def gaeste_(s,t):
        L_=s.O.get('gast') or []; W1=[(.30,4.05),(2.02,4.35),(2.25,5.9)]
        for i,(a,b) in enumerate(L_):
            (x0,y0),yw,g=GP[i]; t1=11.55+.28*i; d1=1.5; t2=55.4+.42*(4-i); d2=1.9; Q=[(x0,y0)]+([W1[0]] if x0<0 else [])+W1[1:]; D=np.r_[0,np.cumsum([math.dist(p,q) for p,q in zip(Q,Q[1:])])]; f=lambda u:(float(np.interp(u*D[-1],D,[p[0] for p in Q])),float(np.interp(u*D[-1],D,[p[1] for p in Q])))
            u=ez((t-t1)/d1)**1.0 if t<40 else 1-ez((t-t2)/d2); lauf=math.sin(math.pi*((t-t1)/d1 if t<40 else (t-t2)/d2)) if 0<((t-t1)/d1 if t<40 else (t-t2)/d2)<1 else 0.; x,y=f(u); h=1e-2; x1,y1=f(min(1,u+h)); x2,y2=f(max(0,u-h)); ri=math.degrees(math.atan2(x1-x2,-(y1-y2)))+(180 if t>40 else 0); e=min(1,lauf*3); w=yw+((ri-yw+180)%360-180)*e; sch=max(nach(t,0,.9),th(t,61.05,61.2))+an_aus(t,7.36,7.45,7.9,8.6)
            M=T_(x,y+.10*sch,.045*abs(math.sin(t*13+i))*e)@Matrix.Rotation(rad(w+1.8*math.sin(t*.7+i)),4,'Z')@Matrix.Rotation(rad(12*e-5*sch),4,'X')@Matrix.Rotation(rad(5*math.sin(t*13+i)*e+.9*math.sin(t*1.3+i)),4,'Y')@Matrix.Scale(g,4); a.matrix_world=M; b.matrix_world=M@T_(0,0,1.44)@Matrix.Rotation(rad(7*math.sin(.6*t+i*3)*(1-e)),4,'Z')@Matrix.Rotation(rad(5-9*sch),4,'X')@T_(0,0,-1.44); weg_=14.4<t<54.9
            for o in(a,b,*b.children): o.hide_render=o.hide_viewport=weg_
    # ---------------------------------------------------------------- alles
    def setze(s,T):
        t=min(st(T),DAUER); s.t=t; s.cam=stell_kamera(t); D=s.held.D; O=s.O
        for q in 'rl': D.teil[q].matrix_world=klinge_M(q,t)
        bpy.context.view_layer.update(); f=D.focus('l'); D.kern(f,1.,D.teil['l'].matrix_world.to_3x3().normalized()); D.glutlicht(); s.kt.setze(kette(t) if t<61.25 else KT[0])
        for f in(s.H,s.W,s.F,s.K):
            if not hasattr(f,'M'): f.gang(t)
        if t<56.12 or t>57.42: s.wesen(t)
        s.held_(t)
        if 56.12<=t<=57.42: s.wesen(t); s.held_(t)
        s.wirtin_(t); s.fischer_(t); s.kapitaen_(t); s.held_gesicht(t); s.wirtin_gesicht(t); s.fischer_gesicht(t); s.kapitaen_gesicht(t); O['schale'].matrix_world=s.schale_M
        if 'huelle' in O:
            O['huelle'].matrix_world=dach_M(t); a,b=leuchter(t); O['leuchter'].rotation_euler=(rad(b),rad(a),0); w=WETTER(t); pf=nach(t,41.9,.9); wind=(.5*w*math.sin(t*2.1)+.35*w,-.9*w+(-1.2*an_aus(t,41.32,41.4,41.9,42.1)-1.0*an_aus(t,44.15,44.25,44.65,44.85)-.9*an_aus(t,46.68,46.75,47.1,47.4)),0); O['licht'].setze(t,wind,1.-.35*w); O['tuer'].rotation_euler=(0,0,rad(58+5*math.sin(t*1.7)+3*math.sin(t*2.9)+14*w*math.sin(t*3.7)+10*an_aus(t,12.1,12.6,13.6,14.6)))
            for i,l in enumerate(O['laternen']): l.rotation_euler=(rad(2.5*math.sin(t*1.6+i)+b*.35),rad(2.2*math.sin(t*1.3+i*2)+a*.3),0)
        s.gaeste_(t); s.licht_setzen(t); s.wirkung_setzen(t,T,s.cam)
    def reich(s,a=0,b=None,d=.1):
        R=[]
        for t in np.arange(a,b or DAUER-.2,d):
            t=float(t); s.wesen(t) if t<56.12 or t>57.42 else 0; s.held_(t); s.wirtin_(t); s.fischer_(t); s.kapitaen_(t)
            for n,f in(('H',s.H),('W',s.W),('F',s.F),('K',s.K)):
                for q,v in f.kurz.items():
                    if v>.014: R.append((n+q,round(t,1),int(v*1000)))
        return '\n'.join(n+': '+' '.join(f'{t}:{f}' for m_,t,f in R if m_==n) for n in sorted({r[0] for r in R}))
def kern_baelle(name,mat,n,seed,grob_=.35):
    from kampf_lib import Baelle; b=Baelle(name,mat,n,seed,grob_); [setattr(o,'visible_shadow',False) for o in b.O]; return b
FA={'LW':(.36,.24,.62),'LWOhr':(.85,.55,.9),'LWAuge':(1.,.75,.25),'LWZahn':(1,.95,.85),'LWLampe':(1.,.2,.3),'LBoden':(.45,.36,.34),'LRumpf':(.42,.32,.36),'LTisch':(.68,.48,.32),'LThek':(.58,.38,.28),'Wirtin_':(.95,.9,.82),'Wirtin_Rock':(.45,.18,.24),'Wirtin_Haut':(.92,.72,.58),'Wirtin_Kopf':(.92,.72,.58),'Wirtin_Haare':(.62,.26,.16),'Wirtin_Tuch':(.2,.55,.58),'Wirtin_Mieder':(.22,.46,.32),'Fischer_':(.92,.68,.18),'Fischer_Haut':(.92,.74,.6),'Fischer_Kopf':(.92,.74,.6),'Fischer_Haare':(.75,.48,.22),'Fischer_Hose':(.2,.3,.48),'Fischer_Schal':(.82,.25,.2),'Fischer_Stiefel':(.2,.25,.25),'Kapitaen_':(.18,.24,.46),'Kapitaen_Haut':(.88,.6,.5),'Kapitaen_Kopf':(.88,.6,.5),'Kapitaen_Haare':(.96,.95,.95),'Kapitaen_Bart':(.96,.95,.95),'Kapitaen_Schal':(.95,.92,.88),'Kapitaen_Epau':(.9,.7,.25),'Koerper':(.85,.66,.5),'Kopf':(.85,.66,.5),'Haare':(.12,.11,.16),'Bart':(.12,.11,.16),'SLeute':(.5,.42,.5),'LLuege':(.7,.3,1.),'LGold':(1.,.85,.3),'LLuft':(.9,.9,1.),'LStaub':(.75,.65,.55),'LRegen':(.7,.8,1.),'LSp':(1.,.95,.8),'LSchnitt':(1.,.9,.5),'Mondklinge':(.55,.6,.8),'Sonnenklinge':(.95,.5,.15),'Sonnenkern':(1.,.8,.3),'LKette':(.45,.48,.55),'LKreis':(.9,.7,1.),'LFunk':(1.,.9,.6),'LPlopp':(.9,.7,1.)}
kern.ein('l',TEXT,DAUER,st,LANG,Film,stell_kamera,FA,(.16,.20,.36),('LLuege','LGold','LLuft','LStaub','LRegen','LSp','LSchnitt','LKreis','LFunk','LPlopp'),('SLeut',),('LOhneWand','LOhneHaar'))
if __name__=='__main__': kern.start()
