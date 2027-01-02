"""Film „Kein MONSTER frisst sie, aber heute hat eins GEBLUTET“: eine Kamerafahrt am Putzplatz im Korallengarten.  Aufrufe siehe kern.start()"""
import sys,os
from p_figuren import *; from p_ort import *; import p_ort as PO, gesicht as GZ, narben_an as NA
from s_figuren import held_arena
from p_maul import Maul; from p_blase import Blase,Fisch; from l_wesen import Wesen,Z0M; from j_drache import Drache
import k2_wirkung as KW; from k2_wirkung import Strom,Splitter,staub_stoff; import kampf_lib as KLB; from kampf_lib import ball_stoff,MONDF,SONNEF
import kern; from kern import *; from kern import _gr,_trim; from p_tanz import *
_d=os.path.dirname(os.path.abspath(__file__)); _s=open(_d+'/s_film.py').read(); _a=_s.index('class Kettenteil'); exec(_s[_a:_s.index('class Sand',_a)].replace("'SKette'","'PKette'"))
_s=open(_d+'/l_film.py').read(); _a=_s.index('class Stern_'); exec(_s[_a:_s.index('class Film',_a)]); _a=_s.index('def schau('); exec(_s[_a:_s.index('def spur_',_a)])
_a=_s.index('    def P_('); _b=_s.index('    def _blick('); _e=open(_d+'/e_film.py').read(); _g=_e.index('    def traene('); exec('class Gesten:\n'+_s[_a:_s.index('    # ---',_a)]+_s[_b:_s.index('    def wirtin_gesicht',_b)]+_e[_g:_e.index('    def vater_gesicht(',_g)])
_q=open(_d+'/j_film.py').read(); _a=_q.index('def klarhaut('); exec(_q[_a:_q.index('class Qualle',_a)])
FL_WEG=63.6          # Blut am Boden: verschwindet, waehrend die Stelle nicht im Bild ist (Schleife)
FREI=eval(os.environ.get('FREI','None')); _KA=Kurve(KAM)
from fahrt import fahrt
def in_blase(t): return an_aus(t,11.15,11.7,17.30,17.44) if t<20 else an_aus(t,31.4,31.9,37.95,38.16)
def stell_kamera(t):
    k=_KA(t); fo,fz=fahrt('p',t,k[:3],k[3:6]); nah=1-.965*in_blase(t); o=Vector(fo)+Vector((.011*ruhe(t,1),.009*ruhe(t,2),.009*ruhe(t,3)))*nah; z=Vector(fz)+Vector((.013*ruhe(t,6),0,.013*ruhe(t,8)))*nah; r=k[7]+.35*ruhe(t,5)
    for a,f in STOSS:
        u=t-a
        if 0<=u<.9 and f>0: e=f*math.exp(-u*6.); z.z+=.030*e*math.sin(u*44); z.x+=.019*e*math.sin(u*37+1); r+=.5*e*math.sin(u*31)
    f=k[6]
    if FREI: o,z,f,r=Vector(FREI[:3]),Vector(FREI[3:6]),FREI[6],0
    kamera(o,z,f,r).data.clip_start=.008 if nah<.9 else .05; return o
# Licht: Sonne Welt (Nicken, Drehung, Kraft, Farbe), Figur (Kraft, Farbe), Kante (Kraft, Farbe), Himmelslicht (Farbe, Staerke)
LICHT=dict(morgen=(46,36,3.2,'#ffe6b4',2.8,'#fff0d6',2.1,'#9fe0ff','#7a90b8',.56),blase=(44,30,2.7,'#cfeeff',2.5,'#e4f6ff',2.4,'#9fe8ff','#5a92b8',.60),ernst=(64,-38,1.75,'#b0a8f0',2.15,'#e0d8f4',3.0,'#66f0e0','#403c6c',.50),biss=(62,-60,1.5,'#a8b4ff',2.2,'#ffe6cc',3.4,'#ffb45a','#38305c',.50))
def licht_wert(t):
    T=tag(t); A=[LICHT[n] for n,_ in T]; g=[w for _,w in T]; f=lambda i: sum(w*a[i] for a,w in zip(A,g)); c=lambda i: np.array(sum(w*np.array(hexc(a[i])[:3]) for a,w in zip(A,g))); return f(0),f(1),f(2),c(3),f(4),c(5),f(6),c(7),c(8),f(9)
class Lauf_:
    """Blut oder Traene auf der Haut des Luegenwesens: laeuft vom Mund (Auge) hinab und hoert auf"""
    def __init__(s,name,farbe,rand,W,wege):
        s.W=W; s.w=wege; s.n=26; m=toon(name+'M',farbe,rand,rand,rim=.5,spec=.7,line_id=.97,emit=farbe,emit_strength=.25); s.O=[mesh_ob(f'{name}{i}',[(0,0,-90)]*(s.n*3),[(j*3+a,j*3+a+1,(j+1)*3+a+1,(j+1)*3+a) for j in range(s.n-1) for a in(0,1)]) for i in range(len(wege))]
        for o in s.O: o.data.materials.append(m); o.visible_shadow=False
    def setze(s,t):
        k=s.W.k; au=k.get('auf',0); w_=.20+.62*k.get('breit',.55); la=k.get('laecheln',.5)
        for o,(a0,z0,L,br,t0,t1,w0,w1) in zip(s.O,s.w):
            if z0 is None: x=abs(a0)/w_; z0=max(.10,Z0M+.075*la*(min(x,1.4)**2-.35)-.030*au-(.010+.155*au)*max(0,1-x**2.5)**.4-.006); L=min(L,z0-.045)      # gleich unter der Unterlippe
            u=th(t,t0,t1)**.8; weg_=th(t,w0,w1); aus=u<=.01 or weg_>=.99; weg(o,aus)
            if aus: continue
            P=[]
            for j in range(s.n):
                q=j/(s.n-1); z=max(.05,z0-L*u*q); a=a0+.05*math.sin(q*5+a0*9); p,tt,nn,up=s.W.punkt(a,z,s.W.k,.005); b=br*(.55+.45*math.sin(q*7+a0*5)**2)*(1+1.1*math.exp(-((1-q)*L*u/.030)**2))*min(1,(1-q)*L*u/.012+.15)*(1-weg_)
                P+=[p-tt*b,p+nn*b*.75,p+tt*b]
            netz(o,[tuple(p) for p in P]); o.matrix_world=s.W.M
def _weich_quelle():
    q=open(_d+'/k2_wirkung.py').read(); a=q.index('def staub_stoff('); q=q[a:q.index('class Strom',a)]; z="n.math('SUBTRACT',a,.5),1.3)"; assert z in q
    return q.replace('def staub_stoff(','def weich_staub(').replace(z,"n.math('SUBTRACT',a,.5),.50)").replace("f,-.12,-.09,0,1","f,-.30,-.22,0,1").replace("f,.24,.27,0,1","f,.10,.16,0,1")
exec(_weich_quelle(),vars(KW)); weich_staub=KW.weich_staub      # Staub wie Anime-Wolken: weniger Flecken, sanfter Rand
class Flecken:
    """Blut, das vom Mund auf den Sand tropft: Spritzer, die beim Auftreffen breiter werden und liegen bleiben (x,y,Groesse,Zeit)"""
    def __init__(s,name,L,mat):
        s.L=L; q=np.random.RandomState(8); s.O=[]
        for i,(x,y,r,t0) in enumerate(L):
            a=np.linspace(0,2*np.pi,29)[:-1]; f=1+.16*np.sin(a*3+i*1.7)+.10*np.sin(a*5+i)+.22*(q.rand(28)>.86); V_=[(0,0,.004)]+[(math.cos(b)*g*.72,math.sin(b)*g*.72,.005) for b,g in zip(a,f)]+[(math.cos(b)*g,math.sin(b)*g,0.) for b,g in zip(a,f)]; F=[(0,1+j,1+(j+1)%28) for j in range(28)]+[(1+j,29+j,29+(j+1)%28,1+(j+1)%28) for j in range(28)]
            o=mesh_ob(f'{name}{i}',V_,F); o.data.materials.append(mat); o.visible_shadow=False; store_rest(o); n=V(PO.bodenP(x-.05,y)-PO.bodenP(x+.05,y),PO.bodenP(x,y-.05)-PO.bodenP(x,y+.05),.1).normalized(); s.O.append((o,T_(x,y,PO.bodenP(x,y)+.006)@V(0,0,1).rotation_difference(n).to_matrix().to_4x4(),r,t0))
    def setze(s,t):
        for o,M,r,t0 in s.O: u=min(1,max(0,(t-t0)/.16))*(1-th(t,FL_WEG,FL_WEG+.5)); weg(o,u<=0); o.matrix_world=M@Matrix.Diagonal((r*(.3+.7*u**.5),r*(.3+.7*u**.5)*.9,1,1))
class Kleinblasen:
    """kleine Seifenblasen steigen aus dem Eimer und treiben durch die Gasse"""
    def __init__(s,n=16):
        s.m=klarhaut('PKleinM','#bfe8ff','#ffe0fa',1.15,.55,.95,.04,.80); q=random.Random(12); s.O=[]; s.D=[]
        for i in range(n):
            bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1.); me=bpy.data.meshes.new('PKlein'); bm.to_mesh(me); bm.free(); me.shade_smooth(); o=bpy.data.objects.new(f'PKlein{i}',me); bpy.context.scene.collection.objects.link(o); me.materials.append(s.m); store_rest(o); o.visible_shadow=False; s.O.append(o); s.D.append((q.random(),q.uniform(.020,.055),q.uniform(-.9,1.3),q.uniform(-2.3,.9),q.uniform(2.2,3.6),q.uniform(0,6)))
    def setze(s,t,cam,an=True):
        for o,(ph,r,dx,dy,h,w) in zip(s.O,s.D):
            T=11.; u=(t/T+ph)%1.; P=V(EIMER[0]+dx*u+.10*math.sin(t*1.1+w),EIMER[1]+dy*u+.08*math.cos(t*.9+w),.62+h*u**.9+.05*math.sin(t*1.7+w)); g=r*min(1,u*14)*(1 if u<.97 else 0); weg(o,not an or g<.002 or (P-Vector(cam)).length<.45); o.matrix_world=T_(*P)@Matrix.Diagonal((g*(1+.05*math.sin(t*6+w)),g,g*(1-.05*math.sin(t*6+w)),1))
def lw_k(t,s_,auf,breit,laech,**x):
    k=dict(auf=auf,breit=breit,laecheln=laech,glut=.45,lid=blinzeln(t,s_),ohrt=1.4*math.sin(t*3.1+s_),atem=t*2.4+s_,schwanz=.7*math.sin(t*2.1+s_),neig=2.5*math.sin(t*1.7+s_),nick=1.6*math.sin(t*2.1+s_)); k.update(x); return k
class Film(Gesten):
    def __init__(s,welt=True):
        t0=time.time(); H=held_arena(); s.held=H; O=bpy.data.objects; s.H=Fig(H.h.rig,H.p,1.,GH); s.k=putzerin(); s.K=Fig(s.k.rig,s.k.p,s.k.mass,GK); s.f=falsche(); s.F=Fig(s.f.rig,s.f.p,s.f.mass,GF); s.x=fischin(); s.X=Fig(s.x.rig,s.x.p,s.x.mass,GF); print('FIGUREN',round(time.time()-t0),flush=True)
        for m in(s.H,s.K,s.F,s.X): m.hs=m.p.b['head']['h'].z/1.75
        s.BK,s.BF=buerste('PBuersteK'),buerste('PBuersteF'); s.welt=welt; s.O=PO.bauen(); s.PM=Maul(); s.L1=Wesen('LA'); s.L2=Wesen('LB'); s.farbe2(); s.D=Drache('JD'); s.U=KLB.Monster(UK); s.B=Blase(); s.kb=Kleinblasen(); print('MONSTER',round(time.time()-t0),flush=True)
        D=H.D; D.teil['l'].matrix_world=klinge('l',0.); D.teil['r'].matrix_world=klinge('r',0.); D.kern(V(0,0,-50),1.); D.glutlicht(); s.kt=Kettenteil(D.T.st); s.wirkung(); s.licht()
        for o in s.D.teile+s.PM.teile+s.L1.teile+s.L2.teile: o.visible_shadow=True
        s.L1.la.visible_shadow=s.L2.la.visible_shadow=False
        festigen(('PKorallen','PSeile','PMasten','PSchildpfosten','PZunftzahn','PGestell','JNadeln','JRippen','JStein','LLatern','PLaterne','Fass','PBuerste0','PBuerste1','PBuerste2'))
        print('GEBAUT',round(time.time()-t0),len(O),sum(len(o.data.polygons) for o in O if o.type=='MESH'),flush=True)
    def farbe2(s):
        """das grosse Luegenwesen ist moosgruen mit gelben Punkten statt violett"""
        T={'#5a3f96':'#3f8a5a','#3b2a78':'#1f5a52','#a48be0':'#d8e08a','#bfe8ff':'#ffe27a','#4a3488':'#3f8a5a','#2b1c5c':'#1c4a4a','#170d36':'#0e2030','#ff8fb8':'#ffd27a','#b79cff':'#ff9a6a'}
        T={tuple(round(x,3) for x in hexc(a)[:3]):hexc(b) for a,b in T.items()}
        for m in bpy.data.materials:
            if m.name.startswith('LB') and m.node_tree:
                for n in m.node_tree.nodes:
                    for i in n.inputs:
                        if i.type=='RGBA' and not i.is_linked:
                            k=tuple(round(x,3) for x in i.default_value[:3])
                            if k in T: i.default_value=T[k]
    # ---------------------------------------------------------------- Licht
    def licht(s):
        O=bpy.data.objects; setup(RES,2,'#7a90b8',.55); s.bg=bpy.context.scene.world.node_tree.nodes['Background']; rig=(s.held.h.rig,s.k.rig,s.f.rig,s.x.rig); fg=[o for o in O if o.type=='MESH' and (o.parent in rig or o.name.startswith(('Putz_','Fals_','Fisc_','Mondklinge','Sonnenklinge','PKette','PBuersteK','PBuersteF')))]; ge=[o for o in fg if o.name in('Kopf','Auge_l','Auge_r') or o.name.endswith(('_Kopf','_Auge_l','_Auge_r','_Hauer'))]; hr=[o for o in fg if any(w in o.name for w in('Haar','Bart'))]; wn=[o for o in O if o.type=='MESH' and o not in fg]
        s.li={}; of=_gr('POhneFig',fg,'EXCLUDE'); L0=sun((60,0,40),2.9,name='PSonneWelt'); L0.light_linking.receiver_collection=of; L1=sun((52,0,36),2.7,name='PFigur'); L1.light_linking.receiver_collection=_gr('PNurFig',[o for o in fg if o not in ge],'INCLUDE'); L1.light_linking.blocker_collection=_gr('POhneWand',wn,'EXCLUDE'); L2=sun((58,0,24),2.5,name='PGesicht'); L2.light_linking.receiver_collection=_gr('PNurGesicht',ge,'INCLUDE'); L2.light_linking.blocker_collection=_gr('POhneHaar',wn+hr,'EXCLUDE'); L3=sun((-62,0,-24),2.2,name='PKante'); L3.data.use_shadow=False
        L0.data.shadow_maximum_resolution=.005; L1.data.shadow_maximum_resolution=.0016; L2.data.shadow_maximum_resolution=.0012; s.li.update(welt=L0,fig=L1,ges=L2,kante=L3); O['PBoden'].visible_shadow=False; [(setattr(w_.li.data,'use_custom_distance',True),setattr(w_.li.data,'cutoff_distance',d_)) for w_,d_ in((s.L1,.55),(s.L2,.9))]
        for n in('JNadeln',):
            if n in O: O[n].visible_shadow=False
    def licht_setzen(s,t,tf,cam):
        nx,dz,e0,c0,e1,c1,e3,c3,cw,ew=licht_wert(tf); L=s.li; a=_KA(tf); az=math.degrees(math.atan2(a[3]-a[0],a[4]-a[1]))
        L['welt'].rotation_euler=(rad(nx),0,rad(dz)); L['welt'].data.energy=e0; L['welt'].data.color=c0; L['fig'].rotation_euler=(rad(52),0,rad(-az+38)); L['ges'].rotation_euler=(rad(60),0,rad(-az+26)); L['fig'].data.energy=e1; L['ges'].data.energy=e1*.90; L['fig'].data.color=L['ges'].data.color=c1; L['kante'].rotation_euler=(rad(-62),0,rad(-az-24)); L['kante'].data.energy=e3; L['kante'].data.color=c3; s.bg.inputs[0].default_value=(*cw,1); s.bg.inputs[1].default_value=ew
    # ---------------------------------------------------------------- Monster
    def maul_(s,t,tf):
        an=an_aus; K=lambda: s.K.auge() if hasattr(s.K,'M') else V(0,-3.7,1.); L=lambda: V(.64,-4.6,.9); H=lambda: s.H.auge() if hasattr(s.H,'M') else V(0,-5,1.7); z=schau(t,[(-9,K),(4.9,V(1.,-7,1.2)),(7.3,K),(9.5,V(-.8,-7,1.5)),(17.55,L),(20.5,K),(24.9,V(1.,-7,1.3)),(26.3,V(-2,-4,1)),(28.2,K),(29.6,V(-1.1,-3.8,1)),(39.2,K),(41.8,V(0,-8,3)),(43.6,H),(45.1,K),(46.9,V(-1.05,-3.8,1)),(50.6,BISS),(51.5,V(-.9,-11,1)),(56.3,V(-1.,-9,1)),(57.5,V(-1,-12,2.5)),(59.9,K),(62.8,H),(64.1,K)],.4)
        ern=an(t,20.5,21.5,31,31.5)+an(t,41.0,41.8,56,57.5); ang=an(t,17.5,17.7,20,21)+an(t,57.36,57.44,58.3,59); au=float(AUF(t)[0]); ge=an(t,-9,-8,2.5,2.9)+an(t,4.7,5.0,7.3,7.6); tk=an(t,3.66,3.72,3.8,3.9)+an(t,3.9,3.96,4.05,4.2)
        fr=an(t,8.5,8.9,11,12); sau=s.sauber(t); dr=[(f[0],f[1],.045) for f in (GK.fuss(q,t) for q in 'lr')] if t<7.5 or t>65.5 else []
        s.PM.setze(t,dict(auf=au+1.2*math.sin(t*1.4)*(au>20)-2.5*tk,vor=.10*ang-.15*fr*0,heb=.04*math.sin(t*1.3)*(au<15),blick=tuple(z),lid=max(blinzeln(t,55),.45*ge*(.6+.4*math.sin(t*.9)),.50*fr),boese=min(1,.75*ern),weit=.42+.30*min(1,ang)+.15*ge,staun=min(1,ang),traurig=.5*min(1,ang),zunge=.35*ge+.15,zheb=0.,druck=dr,sauber=sau))
    def sauber(s,t):
        a=np.array([.25+.35*((i*7)%5)/5 for i in range(32)]); g=th(t,8.3,8.9)*(1-th(t,45,50)); a=a*(1-g)+g; a[20]=max(a[20],.45+.5*th(t,-.5,2.3)*(t<60)); return a
    def wesen_(s,t,tf):
        an=an_aus; x,y,w=WL1(t); hz=hupf(t); M=T_(x,y,hz)@Matrix.Rotation(rad(float(w)),4,'Z'); ah=an(t,9.9,10.3,17.2,17.44); weh=an(t,17.44,17.50,20.6,22)+.6*an(t,20.6,22,41,42); ang=an(t,26.6,27,31,32)+.8*an(t,41,41.5,57,58); froh=an(t,57.9,58.6,64.5,65.3)
        q_=min(1,weh); zi=math.sin(t*33)*an(t,17.44,17.5,18.6,19.4); lauf_=sum(math.exp(-(t-a)*5)*math.sin((t-a)*26)*.10 for a in(9.75,10.16,17.8,18.14,18.5,28.9,29.25,29.58,59.25,59.65,60.05,61.5) if 0<t-a<1); da=.95*an(t,17.44,17.5,18.9,19.4)+.18*an(t,19.2,19.6,22,24)*(.6+.4*math.sin(t*6))
        K=s.K.auge() if hasattr(s.K,'M') else V(0,-3.7,1); z=schau(t,[(-9,V(0,-2,1)),(9.5,K),(17.45,V(-1,-5.2,1.3)),(19.6,K),(26.4,V(-1.6,-3.6,1)),(29.9,V(0,-3.9,1)),(41.5,V(0,-8,3)),(45,K),(50.5,BISS),(51.6,V(-.9,-11,1)),(56.5,V(-1,-9,1)),(58.3,K),(62.9,V(.2,-5,1.6)),(64,V(0,-2,1))],.35); d=(M.inverted()@Vector(z))-V(0,-.3,.56*GL1); ax=max(-1,min(1,math.atan2(d.x,-d.y)*1.5)); ay=max(-1,min(1,-math.atan2(d.z,math.hypot(d.x,d.y))*1.5))
        h0=V(.17,-.335,.30); k=lw_k(t,31,min(1,.10+.72*ah+da+.55*froh*(.5+.5*math.sin(t*9)*an(t,60.95,61.1,62,62.3))*.7+.10*ang),.55+.25*ah+.35*q_*(t<20)+.25*froh,.45-.95*min(1,q_)*(t<57)+.5*froh-.5*ang*(1-froh),auge=(ax,ay),staun=min(1,an(t,17.44,17.55,18.5,20)+.7*ang),traurig=min(1,q_+ang),weit=.35+.35*min(1,ang+q_),brei=lauf_+.03*zi,wob=.03*abs(zi)+.012*ang,wph=t*34,dreh=5*zi,ohr=.8*min(1,q_+ang),glut=.45-.25*min(1,ang)+.35*froh,farbe=froh,zunge=.5*ah)
        # Haende: reibt sich die Backe (Zahnweh), haelt nach dem Biss das Maul, zittert, winkt am Ende
        A={q:V((1 if q=='l' else -1)*.43,-.12,.17) for q in 'lr'}; Hd={}
        def zu(q,p,g,h):
            if g>0: A[q]=A[q].lerp(V(*p),g)
            if g>.35: Hd[q]=h
        zu('l',(.36,-.30,.47+.012*math.sin(t*8)),an(t,-9,-8,9.3,9.7),(-.5,.3,1)); ha=an(t,18.5,18.85,41,42.5); zi2=.010*math.sin(t*27)*ang
        for q,c in(('l',1),('r',-1)): zu(q,(c*(.50+.06*math.sin(t*31+c)),-.16,.70),an(t,17.44,17.52,18.5,18.8),(c*.4,-.2,1)); zu(q,(c*.15+zi2,-.37,.33+.010*math.sin(t*5)),ha,(-c*.75,-.3,.7)); zu(q,(c*.11+zi2,-.37,.26),an(t,42,42.6,57.4,57.9),(-c*.6,-.5,.5)); zu(q,(c*.50,-.10,.68+.05*math.sin(t*14+c)),an(t,57.9,58.3,64.3,65.2),(c*.3,-.1,1))
        k['arm']={q:tuple(v) for q,v in A.items()}; k['hand']=Hd; k['fuss']={q:(0,.03*min(1,hz*8),.05*min(1,hz*8),35*min(1,hz*8)) for q in 'lr'}; s.L1.setze(k,M,GL1); s.L1.li.data.energy=min(30,s.L1.li.data.energy); s.bl.setze(t); s.fl.setze(t); s.tr.setze(t)
        # das grosse gruene
        x,y,w=WL2(t); hz=hupf(t,HUPF2); M=T_(x,y,hz)@Matrix.Rotation(rad(float(w)),4,'Z'); b=an(t,20.6,21.2,31,32)+an(t,38.4,39,57.2,57.6); gi=an(t,41.6,42.5,44.0,45)*.75+an(t,54.9,55.3,57.1,57.35)+.25*an(t,24.2,25,28,29); sat=an(t,57.4,57.9,60,61); lf=sum(math.exp(-(t-a)*4)*math.sin((t-a)*22)*.10 for _,a,_ in HUPF2 if 0<t-a<1.2); ga=.45*an(t,5.6,6.1,6.9,7.4)
        z=schau(t,[(-9,V(-.6,-6,1)),(20.6,K),(26.5,V(-1.2,-3.7,1)),(28.5,K),(41.5,V(-.5,-3.9,1)),(50.5,BISS),(51.6,V(-.9,-11.,.9)),(56.2,V(-1.,-9.5,1)),(58,V(0,-4,1))],.4); d=(M.inverted()@Vector(z))-V(0,-.3*GL2,.56*GL2); ax=max(-1,min(1,math.atan2(d.x,-d.y)*1.5)); ay=max(-1,min(1,-math.atan2(d.z,math.hypot(d.x,d.y))*1.5))
        k=lw_k(t,37,min(1,.14+ga+gi),.72+.25*gi,.62-.5*min(1,b),auge=(ax,ay),boese=min(1,b),weit=.34,brei=lf+.04*gi,nick=9*min(1,b)+5*gi+1.5*math.sin(t*1.3),glut=.5+.4*min(1,b),farbe=0.,laecheln_=0,zunge=.5*gi+.5*sat*max(0,math.sin(t*5)),bauch=.15+.3*sat); k.pop('laecheln_'); k['arm']={q:tuple(V(c*.43,-.14,.20).lerp(V(c*.34,-.30,.52+.02*math.sin(t*4+c)),min(1,gi))) for q,c in(('l',1),('r',-1))}; k['fuss']={q:(0,.03*min(1,hz*5),.05*min(1,hz*5),30*min(1,hz*5)) for q in 'lr'}; s.L2.setze(k,M,GL2); s.L2.li.data.energy=min(60,s.L2.li.data.energy)
    def drache_(s,t,tf):
        an=an_aus; H=dkopf(t); b=an(t,20.5,21,31,32)+an(t,38.5,39,57.2,57.6); gi=.6*an(t,20.9,21.15,21.8,22.3)+.55*an(t,42.0,42.6,44.2,45)+.9*an(t,54.9,55.3,57.2,57.4)+.45*an(t,5.9,6.2,6.9,7.3); K=s.K.auge() if hasattr(s.K,'M') else V(0,-3.7,1); z=schau(t,[(-9,V(-.6,-6.2,1.2)),(20.5,K),(26.6,V(-1.1,-3.7,1)),(28.6,K),(41.4,V(-.6,-3.8,1)),(50.5,BISS),(51.6,V(-.9,-11,.8)),(56.3,V(-1.,-9,.8)),(58,V(0,-4,1))],.4); d=H.inverted()@Vector(z); ax=max(-.8,min(.8,math.atan2(d.x,-d.y)*.9)); ay=max(-.5,min(.5,math.atan2(d.z,math.hypot(d.x,d.y))*.6)); wk=6*math.sin(t*5)
        s.D.setze(dleib(t),H,dict(alter=DA,gross=DG,auf=min(1,.05+gi+.03*math.sin(t*2)),zunge=.5*gi,lid=blinzeln(t,77),boese=min(1,.15+.8*b),auge=(ax,ay),weit=.45,staun=.5*an(t,5.6,6,6.8,7.4),traurig=0.,faecher=min(1,.45+.5*b),flosse=dict(l=(20+wk,.2,0),r=(20-wk,.2,0)),puls=.3+.2*math.sin(t*2.4),glut=.25*b),t)
    def ungeheuer_(s,t,tf):
        an=5.0<t<10 or 20.5<t<26.5 or 38<t<63; O=(s.U.nk,s.U.jaw,*[c for c in s.U.hp.children_recursive if c.type=='MESH' and c is not s.U.jaw]); [weg(o,not an) for o in O]
        if an: k=UN(t); s.U.stelle((float(k[0])+.10*ruhe(t*.5,3),float(k[1]),float(k[2])+.12*ruhe(t*.45,5)),(float(k[4]),float(k[5]),float(k[3])),float(k[6])+1.5*math.sin(t*1.1)*(float(k[6])<15),UF,(6.,11.)); s.U.glut(3.+6*an_aus(t,20.5,21.5,57.4,58.2))
    # ---------------------------------------------------------------- Held
    def held_(s,t): s.H.loese(s._held_,t)
    def _held_(s,t):
        m=s.H; an=an_aus; P=s.P_; lo=lambda q:(lambda: m.lose(q)); bl=an(t,50.2,50.7,51.2,51.7); wf=an(t,51.12,51.38,51.9,52.9); G=s.gesten(m,t)
        m.zb=0.; m.gang(t,hock=.05*an(t,24.6,25,28,29)+.30*bl+.16*wf,vor=4*an(t,23,23.6,28,29)-5*bl-4*wf+7*an(t,62.9,63.2,64.0,64.4)+3*an(t,43.3,43.7,45,45.5),dreh=-10*an(t,24.5,25,28,29)-6*bl-34*wf,seit=5*wf); m.atmen(t,0.,1+.5*an(t,51,53,56,58))
        K=lambda: s.K.auge() if hasattr(s.K,'M') else V(0,-3.7,1.); F=lambda: s.F.auge() if hasattr(s.F,'M') else V(-1,-3.7,1.); z=schau(t,[(-9,V(.2,-2.5,1.3)),(5.55,V(-.6,-4.2,1.2)),(6.4,V(.5,-2.5,1.2)),(17.6,V(.62,-4.6,.8)),(20.3,K),(23.3,K),(24.7,V(.6,-8.5,2.2)),(26.5,V(-1.8,-3.6,1.)),(27.6,F),(28.9,K),(29.5,F),(30.4,V(-.5,-4.9,1.3)),(38.4,K),(39.9,F),(41.2,V(.2,-7,1.6)),(43.3,K),(44.3,F),(45.1,K),(46.6,F),(50.2,F),(51.55,V(-1.,-10.5,1.)),(53.9,V(-.5,-4.0,1.4)),(55.0,K),(58.9,K),(61.2,lambda: s.K.auge()),(64.5,V(1.,-8,1.7)),(65.5,V(.2,-2.5,1.3))],.34); m.kopf(z,an=.78,neig=3*ruhe(t,41)*.6-6*an(t,62.9,63.2,64.0,64.4)+5*an(t,43.6,43.9,44.8,45.2),nick=4*an(t,62.9,63.2,64.1,64.4))
        gr=lambda q:(lambda: m.griff(q,t,.02,um=True))
        for q in 'lr': m.arm(q,t,[(-9,gr(q)),(99,gr(q))])
        m.fertig(); s.held.h.M=m.M.copy()
    # ---------------------------------------------------------------- Putzerin und Falsche
    def greift(s,m,q,B,along,um=True):
        """Hand am Stiel der Buerste"""
        def f(): alt=getattr(m,'klinge',None); m.klinge=lambda q_,t_: B; r=m.griff(q,0.,along,um=um); m.klinge=alt; return r
        return f
    def putz_(s,t): s.K.loese(s._putz_,t)
    def _putz_(s,t):
        m=s.K; an=an_aus; P=s.P_; G=s.gesten(m,t); B=buerste_K(t); lo=lambda q:(lambda: m.lose(q)); b=an(t,-9,-8,2.5,2.9)+an(t,65.75,65.98,75,76); du=an(t,2.9,3.4,4.2,4.6); flug=an(t,7.44,7.56,7.84,8.0)+an(t,65.04,65.16,65.42,65.58); hk=.36*an(t,7.2,7.40,7.44,7.56)+.34*an(t,7.94,8.05,8.10,8.35)+.34*an(t,64.86,65.0,65.03,65.15)+.30*an(t,65.54,65.64,65.68,65.9); sch=an(t,17.46,17.6,19.5,20.5); ang=an(t,17.5,17.9,27,27.5)+an(t,41,41.5,44.5,45)+an(t,50.2,50.5,58,58.8); pu=an(t,10.15,10.6,11.1,11.5); ze=an(t,38.7,39.0,40.5,41.0); wi=math.sin(2*math.pi*2.*t)*b
        fz=None
        if flug>0: fz={'l':((.13,-.34,.44),(.25,-1,.25),-14,6,flug),'r':((-.13,.20,.36),(-.25,-1,-.35),-44,-8,flug)}
        m.zb=zbK(t); m.gang(t,hock=.05*b+.10*du+hk+.03*abs(wi)+.05*ang,vor=10*b+3*wi+24*an(t,7.2,7.38,7.44,7.6)+10*flug-7*sch+8*pu+9*ze+5*ang*(1-sch)+5*an(t,60.8,61,62,62.3)+16*an(t,64.85,65.0,65.05,65.2),dreh=4*wi-6*ze+5*math.sin(t*3.1)*an(t,8.2,8.5,9.3,9.6)*.5,seit=2.5*math.sin(2*math.pi*t)*b,fuss=fz); m.atmen(t,.7,1+.8*ang)
        D=lambda: s.F.auge() if hasattr(s.F,'M') else V(-1.1,-3.7,1.); H=lambda: s.H.auge() if hasattr(s.H,'M') else V(.3,-5,1.7); cam=lambda: V(*_KA(s.tf)[:3]); L=lambda: V(.63,-4.55,.75); zb_=lambda: V(.84,-2.58,1.0)
        z=schau(t,[(-9,zb_),(2.5,V(.1,-2.6,2.)),(3.4,V(.17,-2.5,1.7)),(4.3,V(.3,-5,1.1)),(5.5,V(1,-7,1.3)),(7.3,V(0,-5,.3)),(8.05,cam),(9.1,V(1.,-5.,.8)),(10.1,lambda: B_K(t)@V(0,-.25,.56)),(11.2,B1M),(17.46,L),(19.9,cam),(20.5,V(1.,-7.5,1.8)),(21.4,V(.3,-12,4.5)),(22.5,V(1.4,-7.,1.8)),(23.3,cam),(24.8,H),(25.6,V(1.,-7.8,2.2)),(26.6,D),(29.0,cam),(29.7,D),(30.6,B2M),(38.3,D),(41.1,V(0,-7,2.3)),(42.9,V(.8,-7,2.)),(43.7,H),(45.15,cam),(46.9,D),(50.2,BISS),(51.5,V(-.9,-10.5,1.)),(56.2,V(-1.1,-9,1.)),(57.5,V(-1.,-12,2.)),(59.2,L if t<50 else V(.98,-4.42,.8)),(60.8,H),(62.4,H),(64.1,cam),(64.6,V(0,-2.5,1.4)),(65.5,zb_)],.30); m.kopf(z,an=.80,neig=3.5*ruhe(t,19)*.7+7*an(t,45.2,45.5,46.5,47)-6*an(t,64.0,64.2,64.5,64.7)+5*pu*0,nick=3*b+5*flug)
        re=s.greift(m,'r',B,.25); re2=s.greift(m,'r',B,-.12); rt=s.greift(m,'r',B,.25,False); lb=s.greift(m,'l',B,-.10,False); lt=s.greift(m,'l',B,.08,False); rp=s.greift(m,'r',B,.05); win=P(m,'l',(.40,-.30,1.62+.0*t),(-.5+.25*math.sin(t*9),.2,1),(.20+.20*math.sin(t*9),-.45,1),OFFEN,(6,8,8)); ruf=P(m,'l',(.34,-.52,1.34),(-.6,.0,.8),(.30,-1,.35+.25*math.sin(t*8)),F4((14,20,12)),(8,10,8)); sch_=G['abl']; nein=G['neinl']; mu=P(m,'l',(.02,-.235,1.52),(-.3,-.1,1),(-.75,-.45,.35),F4((18,24,14)),(10,12,10),(.8,.1,-.9)); zei=lambda: m.zeigt('l',D(),.92); hl=s.greift(m,'l',B,-.02) ; lk=P(m,'l',(.16,-.25,1.30),(-.3,-.1,1),(-.8,-.35,.35),F4((20,28,16)),(12,14,10)); dk=P(m,'l',(.20,-.30,1.36),(-.6,.1,1),(-.25,-.5,1),F4((12,18,12)),(8,10,8))
        m.arm('r',t,[(-9,re),(2.45,re),(3.05,rt),(4.35,rt),(5.5,rt),(6.0,rp),(6.5,re2),(7.0,re2),(9.6,re2),(10.1,rp),(11.15,rp),(11.7,re2),(17.3,re2),(64.9,re2),(65.55,re2),(65.95,re),(99,re)])
        m.arm('l',t,[(-9,lb),(2.45,lb),(3.05,lt),(4.35,lt),(4.9,lo('l')),(5.3,win),(6.9,win),(7.3,lo('l')),(7.55,sch_),(7.95,lo('l')),(8.2,ruf),(9.2,ruf),(9.7,lo('l')),(17.44,lo('l')),(17.60,sch_),(18.5,sch_),(19.1,mu),(20.6,mu),(21.4,lk),(22.9,lk),(23.25,nein),(24.7,nein),(25.3,lk),(26.6,lk),(27.3,mu),(29.2,mu),(30.1,lo('l')),(38.45,lo('l')),(38.85,zei),(40.5,zei),(41.1,lk),(44.6,lk),(45.2,dk),(46.5,dk),(47.2,lk),(49.9,lk),(50.25,hl),(57.3,hl),(57.55,sch_),(58.2,lk),(59.2,lk),(60.0,win),(60.7,win),(61.0,ruf),(62.0,ruf),(62.5,lo('l')),(64.6,lo('l')),(65.1,sch_),(65.5,lo('l')),(65.95,lb),(99,lb)]); m.fertig()
    def maul_ort(s,m,A):
        """Mitte des Mundes in der Welt"""
        S=m.S; q=KO.welt(np.array([(0,S.vorn(0,.150).y-.02,.150)]))[0]; return A.M@(A.p.P['head']+A.p.D['head']@(Vector(q)-A.p.b['head']['h']))
    def falsch_(s,t):
        A,m=(s.X,s.x) if t>=50.935 else (s.F,s.f); s.A=A; A.loese(lambda t_: s._falsch_(t_,A,m),t) if not 50.4<t<52.25 else s._falsch_(t,A,m)
    def _falsch_(s,t,m,mm):
        an=an_aus; P=s.P_; G=s.gesten(m,t); B=buerste_F(t); lo=lambda q:(lambda: m.lose(q)); ha=an(t,50.72,50.93,51.34,51.5); flug=an(t,50.42,50.6,52.08,52.2); hk=.38*an(t,49.9,50.3,50.38,50.5)+.50*an(t,52.12,52.3,52.8,53.5)+.16*an(t,53.4,53.8,55,55.6); ze=an(t,38.7,39.0,40.5,41.0); lau=an(t,55.5,55.8,57.5,57.6); lug=an(t,-9,-8,25.9,26.3); ang=an(t,54.0,54.5,57.6,58)
        fz=None
        if flug>0: a=t-50.93; fz={'l':((.10,.16,.72),(.2,-1,.1),-62,4,flug),'r':((-.12,.34,.60),(-.2,-1,-.2),-74,-4,flug)} if t<51.44 else {'l':((.14,-.34,.34),(.25,-1,.3),12,6,flug),'r':((-.14,-.22,.30),(-.25,-1,.3),8,-6,flug)}
        v=(0,0,0)
        for rd in(0,1):
            m.zb=zbF(t); m.gang(t,hock=hk+.05*lug,vor=9*ze+22*an(t,49.9,50.3,50.4,50.6)+30*an(t,50.45,50.75,51.3,51.5)-14*an(t,51.44,51.6,52.05,52.2)+26*an(t,52.12,52.3,53.0,53.7)+15*lau-8*ang*(1-lau),dreh=-6*ze+8*lug+6*math.sin(t*17)*lau,seit=10*lug,verl=v,fuss=fz); m.atmen(t,2.4,1+.6*ang)
            K=lambda: s.K.auge() if hasattr(s.K,'M') else V(0,-3.7,1.); H=lambda: s.H.auge() if hasattr(s.H,'M') else V(-.4,-6,1.7); cam=lambda: V(*_KA(s.tf)[:3])
            z=schau(t,[(-9,V(-.6,-5,.9)),(8.3,cam),(10.4,V(.6,-4.6,.8)),(26.2,V(-.6,-4.5,1)),(27.3,cam),(28.9,K),(30.6,B2M),(38.3,K),(41.1,V(0,-7,2.3)),(42.9,V(.8,-7,2.)),(43.7,H),(45.3,K),(46.7,cam),(50.1,BISS+V(0,-.2,0)),(51.2,H),(53.5,H),(54.3,V(1.9,-9.5,2.)),(54.75,V(-3.,-9.3,1.9)),(55.15,V(-.9,-15,4.4)),(55.62,cam),(56.3,V(-.6,-13,2.6)),(56.62,cam)],.30); m.kopf(z,an=.82,neig=3.*ruhe(t,29)*.7+8*lug+9*an(t,46.8,47.2,49.4,49.9),nick=-16*ha)
            if 50.88<t<51.46 and not rd: d=klinge('r',t)@(klinge('r',51.0).inverted()@BISS)-s.maul_ort(mm,m); g=an(t,50.88,50.93,51.36,51.46); v=tuple(d*g); m.zb+=0; continue
            break
        if v!=(0,0,0): pass
        re=s.greift(m,'r',B,-.12); gk=[lambda q=q,c=c: (klinge('r',t)@(klinge('r',51.0).inverted()@(BISS+V(.0,0,c)))+m.R@V(0,.03,0),klinge('r',t).to_3x3()@V(0,0,1),m.R@V(0,-1,-.1),m.R@V((1 if q=='l' else -1)*.8,.3,-.6),F4((40,56,34)),(24,28,30)) for q,c in(('l',.22),('r',-.24))]; kr=lambda q: P(m,q,((.42 if q=='l' else -.42),-.56,1.10),((-.4 if q=='l' else .4),-.3,1),((.1 if q=='l' else -.1),-1,.35),F4((30,44,30)),(18,20,14)); fa=lambda q: P(m,q,((.52 if q=='l' else -.52),-.10,1.46+.05*math.sin(t*16+(q=='l'))),((-.2 if q=='l' else .2),.2,1),((.8 if q=='l' else -.8),-.3,.5),OFFEN,(8,10,10)); bo=lambda q: P(m,q,((.26 if q=='l' else -.26),-.40,.74),((-.8 if q=='l' else .8),-.2,.2),((.3 if q=='l' else -.3),-.9,-.45),F4((20,26,14)),(10,12,10)); zei=lambda: m.zeigt('l',K(),.92); lk=P(m,'l',(.16,-.25,1.30),(-.3,-.1,1),(-.8,-.35,.35),F4((20,28,16)),(12,14,10)); nein=G['neinl']; la=lambda q:(lambda: m.lose(q,vor=.75*math.sin(t*19+(3.14 if q=='r' else 0)),raus=.3)); kin=P(m,'l',(.10,-.24,1.44),(-.2,.0,1),(-.75,-.45,.5),F4((24,34,22)),(12,16,14),(.8,.1,-.9))
        m.arm('r',t,[(-9,re),(49.85,re),(50.02,re),(50.3,kr('r')),(50.72,kr('r')),(50.92,gk[1]),(51.34,gk[1]),(51.5,fa('r')),(52.05,fa('r')),(52.3,bo('r')),(53.1,bo('r')),(53.6,lo('r')),(54.3,G['abr']),(55.5,G['abr']),(55.75,la('r')),(99,la('r'))])
        m.arm('l',t,[(-9,lo('l')),(27.1,lo('l')),(27.35,nein),(28.5,nein),(29.0,lk),(30.1,lo('l')),(38.45,lo('l')),(38.85,zei),(40.5,zei),(41.1,lk),(44.6,lk),(46.4,lo('l')),(47.1,kin),(49.5,kin),(50.0,lo('l')),(50.3,kr('l')),(50.72,kr('l')),(50.92,gk[0]),(51.34,gk[0]),(51.5,fa('l')),(52.05,fa('l')),(52.3,bo('l')),(53.1,bo('l')),(53.6,lo('l')),(54.3,G['abl']),(55.5,G['abl']),(55.75,la('l')),(99,la('l'))]); m.fertig()
    # ---------------------------------------------------------------- Gesichter
    def held_gesicht(s,t,tf):
        an=an_aus; of,br=mund('H',tf); hart=.5*an(t,17.6,18,23,23.5)+.7*an(t,24.5,24.9,31,32)+.6*an(t,38.5,39,50,50.3)+.5*an(t,62.8,63.1,64.2,64.6); wild=an(t,50.3,50.6,52.5,53.5); trocken=an(t,53.5,53.8,56,57)+.5*an(t,59,60,62.5,63); zu=max(blinzeln(t,24),.30*trocken); w=min(1.,wild+hart); skep=an(t,62.8,63.1,64.3,64.6)+an(t,43.5,43.9,45.5,46); of=max(of,.030*wild)
        k=dict(o=round(max(.03,(1-zu)*(.90-.10*w)),2),runter=round(.10+.70*w,2),brauehoch=round(.10+.30*skep-.05*w,2),hoch=round(.25*skep,2),blick=s._blick(s.H,t,61),mundart=dict(P=s._mundform(1.,br,-.005*w+.006*trocken),offen=round(of*.95,3) if of>.004 else 0,rund=.72,zahn=.85 if wild>.3 else .4)); NA.EXTRA[:]=[]; q=repr(sorted(k.items()))
        if q!=getattr(s,'hg_',None): s.hg_=q; NA.gesicht(s.held.wahl['g'],luecke=False,**k)
    def putz_gesicht(s,t,tf):
        an=an_aus; of,br=mund('K',tf); o2,b2=mund('D',tf); of,br=(o2,b2) if o2>of else (of,br); froh=an(t,-9,-8,2.7,3.1)+an(t,4.3,4.7,17.3,17.44)+an(t,58.6,59.4,62.9,63.3)+an(t,64.7,65,75,76); lach=an(t,45.05,45.3,46.6,47.0); zul=an(t,63.95,64.15,64.55,64.75); schreck=an(t,17.44,17.5,19.5,21)+.7*an(t,26.4,26.7,29,30)+.8*an(t,41.2,41.6,43.6,44.2)+an(t,50.3,50.5,53,54.5)+an(t,57.34,57.4,58.2,58.8); weh=an(t,19.6,20.6,24.8,25.6)+.6*an(t,25.5,26,38,38.6)+.7*an(t,41.5,42,45.0,45.2)+.6*an(t,47,47.5,50.2,50.4); wut=an(t,38.5,38.8,40.6,41.2); pu=an(t,10.25,10.55,11.1,11.35); sch=min(1,schreck)
        zu=max(blinzeln(t,22),.92*an(t,45.45,45.6,46.25,46.45),.55*zul,.35*pu); of=max(of,.034*sch*(t<30 or t>49)*(1-th(t,18.6,19.4)*(t<25)),.050*lach,.010*pu); e=.011*min(1,froh)+.018*lach+.010*zul-.008*weh-.007*wut; b0=br*(1+.10*min(1,froh)+.28*lach+.15*zul-.34*pu); ex=[]
        for a,w,x in((21.2,(25.2,26.),.200),(22.3,(25.8,26.6),-.190)):
            u=(t-a)/1.4; w_=th(t,*w)
            if 0<u and w_<1: ex.append(s.traene(x,.312,u,w_,1.0,.26))
        s._ges(s.k.gesicht,'g2',dict(o=round(max(.03,(1-zu)*(.98+.20*sch-.10*wut-.05*min(1,froh))),2),runter=round(.75*wut-.2*min(1,froh),2),brauehoch=round(.10+.65*sch+.30*weh+.30*min(1,froh+lach),2),hoch=round(.9*min(1,weh)+.5*sch+.5*min(1,froh+lach)-.3*wut,2),blick=s._blick(s.K,t,41),mundart=dict(P=s._mundform(.95,b0,e,.0014*math.sin(t*25)*min(1,weh)),offen=round(of,3) if of>.004 else 0,rund=.78+.15*pu,zahn=.35+.55*lach+.3*wut)),ex)
    def falsch_gesicht(s,t,tf):
        an=an_aus; fis=t>=50.935; of,br=mund('F',tf); o2,b2=mund('D',tf); of,br=(o2,b2) if o2>of else (of,br); wut=an(t,38.5,38.8,40.6,41.2); lue=an(t,8.2,8.8,10.2,10.6)+an(t,27,27.3,31,32); la=an(t,46.7,47.4,48.1,48.5); auf=an(t,48.0,48.75,50.3,50.5); weh=.7*an(t,41.5,42,46.3,46.8); bi=an(t,50.3,50.6,51.15,51.3); ang=an(t,51.3,51.6,57.5,58); r=th(t,48.05,49.15); zu=max(blinzeln(t,47),.18*lue+.30*la+.18*auf); mm=s.x if fis else s.f
        of=max(of,.046*auf,.062*bi,.040*ang); e=.004*lue+.024*la+.020*auf-.007*wut-.006*weh-.010*ang-.004*bi; b0=br*(1+.34*la+.36*auf+.25*bi+.12*ang); mm.raus(1. if fis else r)
        s._ges(mm.gesicht,'gx' if fis else 'gf',dict(o=round(max(.03,(1-zu)*(.92-.18*wut-.34*auf+.25*ang-.06*bi)),2),runter=round(.25*lue+1.3*wut+.9*la+2.3*auf*(not fis)+2.2*bi-.3*ang,2),brauehoch=round(.06+.30*weh+.7*ang,2),hoch=round(.9*weh+.9*ang-.2*wut+.22*auf,2),blick=s._blick(s.A,t,43),mundart=dict(P=s._mundform(.95,b0,e,.0016*math.sin(t*23)*ang),offen=round(of,3) if of>.004 else 0,rund=.70,zahn=.55)))
    # ---------------------------------------------------------------- Wirkung
    def wirkung(s):
        s.bl=Lauf_('PBlut','#e01c34','#7a0c26',s.L1,[(a,None,L,b,17.44+d,18.9+d*2,57.9,58.5) for a,L,b,d in((-.10,.25,.0200,.0),(.13,.17,.0160,.20),(-.34,.13,.0130,.40),(.31,.20,.0145,.10))]); s.fl=Flecken('PBlutF',[(.22,-4.40,.050,18.34),(.15,-4.53,.030,18.52),(.29,-4.29,.042,18.76),(.19,-4.40,.085,19.16),(.08,-4.36,.024,19.30),(.34,-4.47,.030,19.58),(.20,-4.41,.105,20.10),(.27,-4.20,.022,20.4),(.04,-4.48,.018,20.8)],toon('PBlutFM','#d0142c','#8a0c26','#5a0820',rim=.0,spec=.0,brush=.02,line_id=.97)); s.tr=Lauf_('PTraene','#dff4ff','#8fc0e4',s.L1,[(a,.49,L,.0085,t0,t0+1.3,w0,w0+.8) for a,L,t0,w0 in((.50,.20,18.2,21.5),(-.52,.24,18.5,22.),(.46,.25,20.4,24.),(-.48,.20,21.0,24.5))])
        rot=staub_stoff('PBluttM','#e2203a','#8a1230','#4a0a1e',.97,1.5); weiss=staub_stoff('PSchaumB','#ffffff','#c4dcf6','#8aa4d8',.90,1.6); wa=ball_stoff('PTropfB',(('#7ad0f0',1.),('#d8f6ff',1.3),('#ffffff',1.5)),rauch=('#5aa8d0','#3a78a8')); sta=weich_staub('PStaubM','#f6e6c6','#e2c8a2','#c0a092',.98,.55)
        s.sr=Strom('PBlutS',rot,70,-9.81,4); s.sw=Strom('PSchaumS',weiss,130,-2.2,3); s.st=Strom('PTropf',wa,120,-6.,5); s.sa=Strom('PStaub',sta,130,-.7,1); s.fk=Splitter('PFunk','#fff0a8',[],3,36); [setattr(n_.inputs[1],'default_value',.99) for o_ in s.fk.O for n_ in o_.o.data.materials[0].node_tree.nodes if n_.bl_idname=='ShaderNodeOutputAOV']; s.ri=[KLB.Ring('PRingB','#d8f8ff',1.3),KLB.Ring('PRingF','#ffe6a0',1.4)]; s.s1=Stern_('PStern',(('#ffd25a',1.3),('#fff0b0',1.8),('#ffffff',2.4))); [setattr(n_.inputs[1],'default_value',.99) for o_ in s.s1.O for n_ in o_.data.materials[0].node_tree.nodes if n_.bl_idname=='ShaderNodeOutputAOV']; q=random.Random(8)
        Cz=V(ZAHN.x,ZAHN.y+.01,ZAHN.z)
        for k0 in(0,66):
            for t_ in np.arange(-1.4,2.45,.030):
                if k0 and t_>1.3: continue
                z=V(*_wisch(float(t_))[0])@V(1,0,0) if 0 else V(Cz.x+q.uniform(-.14,.10),Cz.y+q.uniform(-.02,.08),Cz.z+.08*math.sin(2*math.pi*2*t_)+q.uniform(-.12,.14)); s.sw.dazu(k0+float(t_),z,(q.gauss(-.15,.35),q.gauss(-.1,.3),q.uniform(.2,1.1)),q.uniform(.022,.062),q.uniform(.45,.95))
        for z,x,y,n in((8.03,KB[0],KB[1],14),(65.60,KZ[0],KZ[1],0),(50.42,-1.05,-3.8,10),(52.2,-.90,-11.3,16),(52.4,-.90,-11.5,10)):
            if n: s.sa.stoss(z,(x,y,.05),n,1.6,.14,1.0,.25,1.,.2)
        for a,c,h in HUPF: s.sa.stoss(c,(float(WL1(c)[0]),float(WL1(c)[1]),.04),7,1.0,.09,.8,.25,1.,.3)
        for a,c,h in HUPF2: s.sa.stoss(c,(float(WL2(c)[0]),float(WL2(c)[1]),.06),14,2.4,.28,1.2,.25,1.,1.)
        for t_ in np.arange(55.75,57.3,.085): x,y,w=GF.wurzel(float(t_)); s.sa.dazu(float(t_),(x+q.uniform(-.1,.1),y-.1,.05),(q.gauss(0,.3),-.6,q.uniform(.2,.6)),q.uniform(.06,.12),.8)
        for n_,v_,r_ in((64,5.2,.19),(44,3.4,.13)): s.sa.stoss(57.37,(-1.1,-8.3,.15),n_,v_,r_,1.5,.55,1.,1.3)
        for i in range(34): a=q.uniform(0,6.283); s.sr.dazu(17.44+q.uniform(0,.10),V(.44,-4.64,.62)+V(q.uniform(-.06,.06),q.uniform(-.06,.06),0),(-1.1*q.random()+.7*math.cos(a)*.6,.8*math.sin(a),q.uniform(.4,2.4)),q.uniform(.012,.034),q.uniform(.5,1.0))
        for t_ in np.arange(18.,24.,.42): s.sr.dazu(float(t_),V(float(WL1(float(t_))[0])-.34,float(WL1(float(t_))[1])+.02+q.uniform(-.05,.05),.36),(0,0,-.1),q.uniform(.012,.018),.42)
        for z,P,r in PLATZ:
            for i in range(54): d=V(q.gauss(0,1),q.gauss(0,1),q.gauss(.1,1)).normalized(); s.st.dazu(z+q.uniform(0,.02),P+d*r*.96,d*q.uniform(.5,2.3),q.uniform(.010,.030)*(1 if r<.45 else 2.),q.uniform(.30,.60))
        s.blach=[]; m=rot; L=[(float(WL1(20.)[0])-.38+q.uniform(-.14,.10),float(WL1(20.)[1])+.06+q.uniform(-.14,.14),q.uniform(.025,.075),18.3+q.uniform(0,4.)) for _ in range(11)]; bm=toon('PLacheM','#c8182e','#7a0c22','#4a0818',rim=.3,spec=.8,line_id=.97)
        for i,(x,y,r,t0) in enumerate(L): o=mesh_ob(f'PLache{i}',[(r*(1+.22*math.sin(3*a+i))*math.cos(a),r*(1+.2*math.cos(2*a+i))*math.sin(a)*.8,0) for a in np.linspace(0,6.283,25)[:-1]],[tuple(range(24))]); o.data.materials.append(bm); o.visible_shadow=False; store_rest(o); s.blach.append((o,x,y,t0))
        o=s.zs=dreh('PZahnstueck',[(.001,0),(.011,.003),(.0155,.02),(.012,.05),(.006,.075),(.001,.088)],bpy.data.materials['Fals_HauerM'],10); store_rest(o); outline(o,.0011); o.visible_shadow=False
        for o in bpy.data.objects:
            if o.name.startswith(('PBlut','PSchaumS','PTropf','PStaub','PFunk','PStern','PRing')) and o.type=='MESH': o.visible_shadow=False
    def wirkung_setzen(s,t,tf,cam):
        for S in(s.sr,s.sw,s.st,s.sa): S.setze(t if S is not s.st else tf,cam)
        s.fk.E=[(50.935,BISS+V(.02,.02,.02),1.5,.55,.030),(50.96,BISS+V(-.05,0,0),.9,.5,.020),(51.13,BISS,1.1,.4,.024)]; s.fk.setze(t,cam)
        for r in s.ri: r.aus()
        for z,P,g in PLATZ:
            u=(tf-z)/.30
            if 0<u<1: bl=(Vector(cam)-P).normalized(); s.ri[0].setze(T_(*P)@bl.to_track_quat('Y','Z').to_matrix().to_4x4(),g*(1.+.9*u),.10*g*(1-u)**1.3,.06,t)
        u=(tf-50.935)/.30
        if 0<u<1: bl=(Vector(cam)-BISS).normalized(); s.ri[1].setze(T_(*(BISS+bl*.05))@bl.to_track_quat('Y','Z').to_matrix().to_4x4(),1.0*(.15+.85*(1-(1-u)**2.5)),.09*(1-u)**1.3,.06,t)
        st1=None
        for z,P,g,d in((8.92,lambda: s.PM.O@V(.66,-2.84,-.14),.34,.60),(9.55,lambda: s.PM.O@V(-.30,-2.96,-.14),.26,.55),(46.0,lambda: s.maul_ort(s.k,s.K)+V(.02,-.03,.01),.16,.45),(50.935,lambda: BISS+V(0,0,.02),.62,.16)):
            tt=tf; u=(tt-z)/d
            if 0<=u<1: P_=P(); st1=(P_+(Vector(cam)-P_).normalized()*(.30 if z<20 else .06),g*math.sin(math.pi*min(1,u*.85+.15))**.8,tt*40)
        s.s1.setze(Vector(st1[0]),st1[1],cam,st1[2]) if st1 else s.s1.aus()
        for o,x,y,t0 in s.blach: u=th(t,t0,t0+.5); weg(o,u<.02 or t>58); o.matrix_world=T_(x,y,PO.bodenP(x,y)+.012)@Matrix.Scale(max(.01,u),4)
        u=t-50.935; an_=0<=u<1.15; weg(s.zs,not an_)
        if an_: s.zs.matrix_world=T_(*(BISS+V(-.05,.06,.0)+V(-.75*u,.55*u,1.9*u-.5*9.81*u*u)))@Matrix.Rotation(u*17,4,'X')@Matrix.Rotation(u*9,4,'Y')@Matrix.Scale(.95,4)
    # ---------------------------------------------------------------- alles
    def riff(s,tf):
        """Fische in der Blase: erst die Putzerei, dann der Doppelgaenger. (Ort,Richtung,Nicken,Laenge,Schlag,Maul) in Blasenhalbmessern"""
        t=tf; an=an_aus; w=lambda a,f,p=0: a*math.sin(t*f+p)
        if t<20:
            b=(.14+w(.006,1.1),.02,-.10+w(.010,1.4)); au=.10+.90*an(t,12.0,12.6,17.,17.4); r=Kurve([(10,-.62,-.10,.10),(12.3,-.60,-.08,.06),(13.0,-.42,-.03,-.04),(13.6,-.27,.01,-.10),(14.1,-.22,.03,-.12),(14.5,-.25,-.02,-.08),(15.0,-.31,.0,-.12),(15.6,-.24,.03,-.10),(16.3,-.27,-.01,-.13),(17.5,-.24,.02,-.10)])(t); pk=.018*abs(math.sin(t*7.))*an(t,13.5,13.7,17.3,17.5); d=Kurve([(10,20),(12.4,16),(13.4,2),(14.4,-14),(15,10),(15.8,-8),(17.5,6)])(t)[0]
            return dict(ba=(b,w(2,1.1),0,.95,.35,au),pu=((r[0]+pk,r[1],r[2]),d,8+w(5,3.),.19,1.2,0),ge=((-.30+w(.015,1.2),.40+w(.01,1.6),.14+w(.012,1.9)),-62+w(6,.9),0,.24,.7,0),ha=((.20+w(.02,.8),.58,.34+w(.012,1.1)),12+w(5,.7),0,.62,.8,0)),None
        tz=.5+.5*math.cos(t*5.2); y=.085*math.sin(t*5.2); hz=.06*math.sin(t*10.4); na=an(t,35.9,36.45,36.75,37.1); z2=th(t,37.0,37.7); a=V(-.34,-.14,.12+y+hz*.3); c=V(-.30,.10,-.02+y+hz*.3); bi=V(-.02,-.145,-.22); c2=c.lerp(bi,na).lerp(V(-.44,-.05,-.28),z2); ru=an(t,36.66,36.72,36.95,37.5)
        return dict(ba=((.16+.05*ru,.06,-.10+w(.010,1.4)+.03*ru),w(2,1.1)-10*ru,-6*ru,.90,.35+2.2*ru,.12+.5*ru),pu=(tuple(a),14*math.sin(t*5.2+.6),24*math.cos(t*5.2),.22,1.3,0),fa=(tuple(c2),14*math.sin(t*5.2+.6)*(1-na)+(-18)*na+150*z2,24*math.cos(t*5.2)*(1-na)*(1-z2)+20*na,.22,1.3,0),ge=((-.10+w(.015,1.2),.52,.34+w(.012,1.9)),-20+w(6,.9),0,.22,.7,0)),((-.02,-.13,-.20),t-36.70) if t>36.7 else None
    def setze(s,T):
        for o in getattr(s,'zu',()): weg(o,False)
        s.zu=[]; tf=min(st(T),DAUER-1e-4); s.cam=stell_kamera(tf); t=lupe(tf); s.t,s.tf=t,tf; D=s.held.D; s.H.klinge=klinge
        for q in 'lr': D.teil[q].matrix_world=klinge(q,t)
        for f in(s.H,s.K,s.F,s.X):
            if not hasattr(f,'M'): f.zb=0.; f.gang(t)
        b=blase(tf); drin=b is not None and (Vector(s.cam)-b[1]).length<b[2]*1.02; s.drin=drin
        s.putz_(t); s.held_(t); fw=t>=FWEG; fis=t>=50.935
        for m,an in((s.f,not fis and not fw),(s.x,fis and not fw)): [weg(o,not an) for o in m.alles if not o.name.endswith('_Hauer')]; m.raus(0.)
        if not fw: s.falsch_(t); s.falsch_gesicht(t,tf)
        s.maul_(t,tf); s.wesen_(t,tf); s.drache_(t,tf); s.ungeheuer_(t,tf); s.held_gesicht(t,tf); s.putz_gesicht(t,tf); s.kt.setze(kette(T)); s.BK.matrix_world=buerste_K(t); s.BF.matrix_world=buerste_F(t); weg(s.BF,t>59.3)
        if b: F,bi=s.riff(tf); s.B.setze(b[1],b[2],tf,s.cam,b[3],riff=b[2]>.30,F=F,biss=bi)
        else: s.B.aus()
        s.kb.setze(tf,s.cam,not drin); PO.setze(s.O,t); s.licht_setzen(t,tf,s.cam); s.wirkung_setzen(t,tf,s.cam)
        if drin and b[2]>.30:            # Kamera in der Blase: draussen ist nichts zu sehen, also alles andere aus (sonst malen die Linien Geister)
            if not hasattr(s,'innen'): s.innen={o.name for o in [s.B.o]+s.B.klein}
            s.zu=[o for o in bpy.context.scene.objects if o.type=='MESH' and not o.hide_render and o.name not in s.innen]; [weg(o,True) for o in s.zu]
    def reich(s,a=0,b=None,d=.1):
        R=[]; s.H.klinge=klinge; s.cam=V(0,-5,1)
        for t in np.arange(a,b or DAUER-.05,d):
            t=float(t); s.tf=t; s.putz_(t); s.held_(t); (s.falsch_(t) if t<FWEG else 0)
            for n,f in(('H',s.H),('K',s.K))+((('F',s.A),) if t<FWEG else ()):
                for q,v in f.kurz.items():
                    if v>.014: R.append((n+q,round(t,1),int(v*1000)))
        return '\n'.join(n+': '+' '.join(f'{t}:{f}' for m_,t,f in R if m_==n) for n in sorted({r[0] for r in R}))
_k=lambda n: {n+'_':(.20,.45,.80),n+'_Haut':(.96,.78,.64),n+'_Kopf':(.96,.78,.64),n+'_Haar':(.18,.58,.88),n+'_Schal':(1.,.80,.2),n+'_Schuerze':(1.,.97,.92),n+'_Aermel':(.97,.93,.86),n+'_Hauer':(1.,.98,.88),n+'_Stiefel':(1.,.80,.2)}
FA={**_k('Putz'),**_k('Fals'),**_k('Fisc'),'Fisc_Haut':(.62,.84,.86),'Fisc_Kopf':(.62,.84,.86),'Fals_Haut':(.93,.76,.68),'Fals_Kopf':(.93,.76,.68),'PBoden':(.88,.74,.52),'JFels':(.42,.38,.46),'JStein':(.60,.52,.64),'PKorallen':(.92,.45,.42),'PTang':(.38,.66,.34),'JNadeln':(.50,.44,.58),'PSeile':(.94,.82,.72),'PSchild':(.62,.46,.34),'PGestell':(.5,.36,.28),'PSchaum':(.97,.99,1.),'PM':(.24,.62,.62),'PMZunge':(.92,.46,.55),'PMZaehne':(1.,.97,.88),'PMRachen':(.45,.10,.25),'PMBacke':(.70,.24,.38),'PMGaumen':(.80,.32,.46),'LA':(.36,.26,.62),'LAZaehne':(1,.96,.86),'LAAuge':(1.,.75,.3),'LAOhr':(.85,.6,.9),'LB':(.24,.50,.36),'LBZaehne':(1,.96,.86),'LBAuge':(1.,.75,.3),'LBOhr':(1.,.72,.42),'JD':(.18,.52,.58),'JDFaecher':(.90,.48,.42),'JDZaehne':(1,.96,.86),'JDZunge':(.90,.40,.52),'JDRachen':(.50,.10,.28),'JDAuge':(1.,.85,.35),'Lev':(.40,.34,.50),'PBlase':(.55,.85,1.),'PKlein':(.9,.95,1.),'PBarsch':(.93,.32,.24),'PPutzer':(.30,.75,1.),'PFalscher':(.30,.75,1.),'PGelb':(1.,.82,.2),'PHai':(.45,.58,.70),'PRiff':(.85,.5,.7),'PBlut':(.88,.1,.2),'PLache':(.75,.08,.16),'PTraene':(.8,.95,1.),'PTropf':(.75,.93,1.),'PStaub':(.94,.86,.70),'PFunk':(1.,.95,.7),'PStern':(1.,.95,.7),'PBuerste':(.95,.34,.25),'Koerper':(.85,.66,.5),'Kopf':(.85,.66,.5),'Haare':(.12,.11,.16),'Bart':(.12,.11,.16),'Mondklinge':(.55,.6,.8),'Sonnenklinge':(.95,.5,.15),'PKette':(.45,.48,.55)}
kern.ein('p',TEXT,DAUER,st,LANG,Film,stell_kamera,FA,(.55,.78,.88),('PBlut','PSchaumS','PTropf','PStaub','PFunk','PStern','PRing','PBlase','PKlein','PBarsch','PPutzer','PFalscher','PGelb','PHai','PRiff','PPerle','PTraene'),(),('POhneWand','POhneHaar'))
if __name__=='__main__': kern.start()
