"""DER KAMPF: elf Einstellungen.  kampf_film.py sim F1 ..|  test F1 i,j,k [gross] | render k n F1 .. | plan"""
from kampf_lib import *
import sys, time, post, os
EX=WD+'/exr_k'; os.makedirs(EX,exist_ok=True); RES=(810,1440); SMP=2; FPS=30
def th(t,a,b): return ez((t-a)/(b-a))
def puls(t,m,b): return max(0.,1-abs(t-m)/b)
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
def shake(t,a,f=17): return a*(math.sin(t*f)+0.6*math.sin(t*f*1.9+1)),a*(math.sin(t*f*1.3+2)+0.6*math.sin(t*f*2.3))
def rund(a,b): d=dict(a); d.update(b); return d
NACHT=dict(sky='gold',fog=60,fog0=8,fogmax=.84,fogmul=.80,bloom=.8,parts=[dict(wind=(1.8,-.6,.3),n=240,col=(.62,.52,.50),size=.004)],mist=dict(h=2.2,amt=.75,d=22,near=6,v=-5,mul=1.15,add=(.05,.02,.03)),grade=dict(sh=(.045,.0,.01),sat=1.10,con=1.10),sun=dict(dir=(0,1,.30),col=(.60,.74,.95),rays=.5,halo=.14),line=.9)
ROT=dict(sky='rot',fog=62,fog0=9,fogmax=.80,fogmul=.72,bloom=.95,parts=[dict(wind=(-2.4,-1.,.9),n=260,col=(.12,.42,1.),size=.004)],mist=dict(h=3.0,amt=.8,d=22,near=6,v=-6,mul=1.15,add=(0.,.02,.05)),grade=dict(sh=(.03,0.,.015),sat=1.1),sun=dict(dir=(0,1,.22),col=(.30,.55,1.),rays=.5,halo=.12),line=.9)
def lichter(art='nacht'):
    if art=='nacht': amb('#434672',.52); sun((-64,0,8),3.2,'#c4ceff',name='Kante'); sun((55,0,-35),1.7,'#ffcfa0',name='Front')
    else: amb('#5a3040',.56); sun((-64,0,8),3.6,'#ff8a4a',name='Kante'); sun((55,0,-35),1.5,'#ffa888',name='Front'); sun((-50,0,-60),1.3,'#ffb070',name='Rand3')
def vorn(art='nacht'):
    from held2 import gesichtslicht
    if art=='nacht': amb('#3a3c66',.40); a=sun((56,0,-40),2.5,'#ffe0b8',name='Haupt'); gesichtslicht(a,(64,0,-34),2.6,'#ffe6c8'); sun((-62,0,-28),3.0,'#ffb060',name='Kante')
    else: amb('#3a1a34',.36); a=sun((52,0,-30),1.7,'#ffb08a',name='Haupt'); gesichtslicht(a,(60,0,-28),2.1,'#ffd0b0'); sun((-66,0,-26),3.6,'#ff6a30',name='Kante'); sun((-66,0,26),3.0,'#ff8a40',name='Kante2')
class F:
    dur=2.; warm=22; wd=(-2.4,-1.4,.4); hold=1; welt=True; wloc=(15,44,.8); mon=True; fahrt=.8; kern_an=True
    K=Keys([(0,dict(RUHE))])
    def a(s,t):
        a=s.K(t); q=math.sin(t*2.6+.5); z=math.cos(t*2.1); a['py']+=.006*z; a['drop']+=.006*q; a['lean']+=.8*q
        for n,k in(('ro',1),('lo',-1)): o=a[n]; a[n]=(o[0]+.006*k*z,o[1]+.004*q,o[2]+.010*q)
        a['kz']+=.018*math.sin(t*3.1); a['auf']+=t*.9; return a
    def wind(s,t): return s.wd
    def kl(s,t,a,rel): return None
    lhand=None; straff=False
    def bau(s): pass
    def fx(s,t): pass
    def start(s,sim=False):
        s.H=Held(); s.sim_=sim
        if sim: return
        if s.welt: dead_world(False,False,90,11,3.2); o=ship(True); outline(o,.02); o.location=s.wloc; o.rotation_euler=[math.radians(x) for x in (20,-5,-20)]
        if s.mon: s.G=Monster()
        s.bau()
    def held(s,t,rel=False): a=s.a(t); s.H.stelle(a,rel,s.lhand if s.lhand else None,s.kl(t,a,rel)); return a
    def spur(s,sp,q,t,dauer=.22,tt=.66,aus=1.25,inn=-.9,min_=.10,amt=1.):
        n=sp.n; pk=[]
        for i in range(n):
            t2=t-dauer*i/(n-1); a=s.a(t2); M=s.kl(t2,a,False) if q=='l' else None; M=M if M is not None else s.H.klinge(a,q); pk.append((M@s.H.D.pkt(q,tt,aus),M@s.H.D.pkt(q,tt,inn)))
        j=min(n-1,int(round((1/24)/dauer*(n-1)))); v=(pk[0][0]-pk[j][0]).length; k=max(0,min(1,(v-min_)/.22))*amt
        sp.setze(pk,bpy.context.scene.camera.location,k,t=t) if k>.02 else sp.aus()
    def look(s,t): return dict(NACHT,skyp=dict(yaw0=.02,hspan=1.3,vh=.62,vspan=1.30,spin=.03*t,center=(.5,.55))),(1.02,)+shake(t,.0008)
    def nr(s): return int(round(s.dur*FPS))
H0=V(-.9,31,16.5)
class F1(F):   # Das Ungeheuer erhebt sich und bruellt
    dur=3.0; K=Keys([(0,rund(dict(RUHE,yaw=180,drop=.07,fl=(.33,-.14,.082),fr=(-.31,.12,.082),kopfx=-10,kk=0.),UNTEN)),(2.0,dict(lean=0.,drop=.07)),(2.25,dict(lean=9.,drop=.13)),(3.0,dict(lean=7.,drop=.12))]); kk0=.8
    def wind(s,t): k=th(t,1.95,2.15); return (-2.6-1.*k,-1.8-9*k,.5+1.2*k)
    def bau(s): lichter('nacht'); s.st=Baelle('Staub1',ball_stoff('StaubS',(('#2a2438',1.),('#5a4c5c',1.),('#8a7478',1.)),rauch=('#3a3048','#1e1a2c')),16,4); s.li=punktlicht('Maul','#8fffe0',2.)
    def fx(s,t):
        r=ez(t/2.0); b=th(t,1.85,2.15); G=s.G; H=(L(1.2,-.9,r),L(34,29,r)-4.5*b,L(-9,16.8,r)-5.2*b+.4*math.sin(t*1.9)); z=b*.5*math.sin(t*43)
        G.stelle(H,(L(-30,12,r)+1*b+z,3*math.sin(t*1.3)+z,L(12,-6,r)),L(4,7,r)+27*b*(1-.12*abs(math.sin(t*31))),(3,46,-14)); G.glut(6+8*b)
        s.st.setze([(V(-9+i*1.25+.5*math.sin(i*7.1),21+3*math.sin(i*3.3),.2+1.6*r+.7*math.sin(i*2.+t)),(1.1+.7*math.sin(i*4.4)**2)*min(1,t*2.5+.35)*(1-.35*r)) for i in range(16)]); s.li.location=G.pkt(0,-5,0); s.li.data.energy=1500*b
    def kam(s,t): k=ez(t/3.); return kamera(V(-.95,-5.7,.42).lerp(V(-.75,-4.6,.38),k),V(.75,6,5.0).lerp(V(.45,6,5.7),k),25,1.5-3*th(t,1.8,2.2))
    def look(s,t):
        b=th(t,1.85,1.95); P=dict(NACHT,skyp=dict(yaw0=.02,hspan=1.3,vh=.66,vspan=1.30,spin=.04*t,center=(.5,.55)),flash=.7*max(0,1-t/.16)+.8*puls(t,.62,.10)+.6*puls(t,.80,.08)+.9*puls(t,1.95,.12),flashcol=(.62,.45,.55))
        for x,y,q in((.56,.72,dict(x0=.14,y0=-.02,x1=.30,y1=.52,seed=3)),(.76,.88,dict(x0=.93,y0=-.02,x1=.78,y1=.5,seed=8)),(1.9,2.06,dict(x0=.62,y0=-.02,x1=.12,y1=.55,seed=12))):
            if x<=t<y: P['bolt']=dict(q,amt=1-.6*(t-x)/(y-x))
        if b>0: P['speed']=(.52,.36,.55*b*nach(t,1.85,1.3)+.12*b,int(t*15+.01),(.80,.95,.86))
        return P,(1.03+.02*b,)+shake(t,.0014+.0080*b*nach(t,1.9,1.4)+.0012*ez(t))
class F2(F):   # Ring zu: der Kern entzuendet sich
    dur=2.2; mon=False; wloc=(9,46,.6); ruhig=False; wd=(2.8,1.4,.4)
    K=Keys([(0,rund(dict(RUHE,kopfx=-4,kk=0.,kz=.18,glow=.4,schlitz=.05,braue=.7,byaw=0.),UNTEN)),(.55,dict(ro=UNTEN['ro'],ra=UNTEN['ra'],rf=UNTEN['rf'],rp=UNTEN['rp'],rn=UNTEN['rn'],lo=UNTEN['lo'],la=UNTEN['la'],lf=UNTEN['lf'],lp=UNTEN['lp'],ln=UNTEN['ln'],glow=.4),'s'),(.75,dict(glow=3.2)),(1.08,dict(ro=(-.72,-.20,1.34),lo=(.72,-.20,1.34),ra=(-.55,.05,.9),la=(.55,.05,.9),rf=(-.35,-.90,-.1),lf=(.35,-.90,-.1),rn=(.1,1,0),ln=(-.1,1,0)),'i'),(1.36,dict(OBEN),'o'),(1.30,dict(kk=0.),'o'),(1.52,dict(kk=1.12)),(1.75,dict(kk=.92,lean=0.)),(2.2,dict(glow=2.2))])
    def wind(s,t): k=nach(t,1.36,.6); return (2.8+3*k,1.4+5*k,.4+3*k)
    def bau(s): vorn('nacht'); s.fu=Funken('F2F',n=34); s.ri=Ring('F2R','#ffb040',1.7); s.rb=Ring('F2B','#dfe4f5',1.1); s.li=punktlicht('KernL','#ffb060',.4)
    def fx(s,t):
        c=bpy.context.scene.camera.location; K=s.H.kern_; s.fu.setze(K,t-1.34,c,2.6,.55,.05); u=(t-1.34)/.45
        if 0<u<1: s.ri.setze(T_(K.x,K.y+.45,K.z),.4+2.9*raus(u),.20*(1-u),.10,t); s.rb.setze(T_(0,0,.05)@Matrix.Rotation(math.pi/2,4,'X'),.5+7*raus(u),.7*(1-u))
        else: s.ri.aus(); s.rb.aus()
        s.li.location=K+V(0,-.5,0); s.li.data.energy=90*th(t,1.3,1.5)*(1+.25*math.sin(t*40))
    def kam(s,t):
        k=th(t,.55,1.45); return kamera(V(.16,-1.55,1.58).lerp(V(.38,-5.0,.50),k)+V(0,.12*t*(1-k),0),V(0,-.05,1.70).lerp(V(0,0,1.86),k),58-10*k,-4+4*k)
    def look(s,t):
        k=puls(t,1.36,.09); P=dict(sky='gold',skyp=dict(yaw0=0.,hspan=1.15,vh=.60,vspan=1.30,spin=.03*t,center=(.46,.42)),fog=55,fog0=6,sun=dict(dir=(-.05,1,.33),col=(.50,.78,1.),rays=.75),bloom=.8+.8*nach(t,1.34,.5),parts=[dict(wind=(1.4,.3,.25),n=220,col=(.25,.6,1.),size=.004)],grade=dict(sh=(.035,0.,.01),hi=(-.02,.01,.03)),flash=.8*k,flashcol=(.5,.8,1.),haar=True)
        return P,(1.03+.03*nach(t,1.34,.3),)+shake(t,.0008+.0060*nach(t,1.34,.45))
def strahl_pfad(a,b,n=24,w=0.,t=0.,ph=0.):
    a,b=V(*a),V(*b); d=(b-a); q=d.cross(V(0,0,1)).normalized(); r=q.cross(d).normalized(); return [a+d*u+(q*math.sin(u*9+t*13+ph)+r*math.cos(u*7+t*11+ph*2))*w*math.sin(math.pi*u) for u in [i/(n-1) for i in range(n)]]
class F3(F):   # Tiefenstrahl gegen den Ring
    dur=2.3; wd=(-2.,-2.4,.4)
    K=Keys([(0,rund(dict(RUHE,yaw=180,pos=(0,.2,.026),drop=.10,lean=2.,fl=(.34,-.30,.082),fr=(-.30,.34,.082),kk=.95,kz=.12),OBEN),'s'),(.30,dict(ro=OBEN['ro'],lo=OBEN['lo'],ra=OBEN['ra'],la=OBEN['la'],rf=OBEN['rf'],lf=OBEN['lf'],rp=OBEN['rp'],lp=OBEN['lp'],rn=OBEN['rn'],ln=OBEN['ln'],pos=(0,.2,.026),drop=.10,lean=2.),'s'),(.52,dict(SCHILD,drop=.20,lean=8.)),(.62,dict(pos=(0,.2,.026),kk=.95),'o'),(.85,dict(kk=1.1)),(1.9,dict(pos=(0,-1.7,.026),drop=.25,lean=13.,kk=1.05)),(2.3,dict(pos=(0,-1.8,.026),drop=.23))])
    def a(s,t):
        a=super().a(t); k=th(t,.58,.66)*(1-th(t,2.0,2.25)); z=.012*k
        for n in('ro','lo'): o=a[n]; a[n]=(o[0]+z*math.sin(t*71),o[1]+z*math.sin(t*83+1),o[2]+z*math.sin(t*97+2))
        return a
    def wind(s,t): k=th(t,.55,.65)*(1-th(t,2.0,2.2)); return (-2.,-2.4-9*k,.4+2.*k)
    def bau(s):
        lichter('nacht'); s.b=Schweif('Tief',GEIST,120,(1.,.62,.30)); s.sp=[Schweif(f'Teil{i}',GEIST,50,(1.,.55,.20)) for i in range(8)]; s.sch=[Ring(f'Sch{i}',c,x) for i,(c,x) in enumerate((('#15131f',1.),('#8f96b8',1.05),('#f4f6ff',1.5)))]; s.li=punktlicht('Tiefl','#7dffe0',1.2); s.lm=punktlicht('MaulL','#7dffe0',2.); s.fu=Funken('F3F','#dffff2',1.6,30,5); s.st=Baelle('Staub3',ball_stoff('StaubS',(('#2a2438',1.),('#5a4c5c',1.),('#8a7478',1.)),rauch=('#3a3048','#1e1a2c')),14,6)
    def fx(s,t):
        G=s.G; l=th(t,0,.5); on=th(t,.52,.60)*(1-th(t,2.02,2.16)); z=on*math.sin(t*60)*.4; G.stelle((.2,30+1.5*l-1.5*on,13.2+1.*l-2.2*on),(4-10*l+6*on+z,2*math.sin(t*2)+z,-2),10+22*l+on*2*math.sin(t*50),(3,46,-14)); G.glut(7+10*on); c=bpy.context.scene.camera.location
        p=V(*s.a(t)['pos']); Z=p+V(0,1.02,2.02); m=G.pkt(0,-2.2,.1); s.lm.location=G.pkt(0,-5.2,-.25); s.lm.data.energy=6000*max(on,l*.35)
        if on>.02:
            q=min(1,(t-.52)/.09); e=m.lerp(Z,q); s.b.setze(strahl_pfad(e,m,30,.10,t),1.25*on*(1+.12*math.sin(t*57)),c,t,.20,.05,(27,41),34.,lambda u:.80+.45*(1-u)**3+.5*u**4)
            for i,x in enumerate(s.sp):
                f=2*math.pi*i/8+.3+.25*math.sin(t*9+i); d=V(math.cos(f),0,math.sin(f)); R=1.02; w=max(.15,(q-.3)/.7); K=[Z+d*(R*(.25+.75*min(1,u*3))+.75*u**1.4*(1+.2*math.sin(t*23+i)))+V(0,-(.10+5.2*u**1.5)*w,0)+V(0,0,.06*math.sin(u*14+t*30+i)) for u in [j/19 for j in range(20)]]; x.setze(K,.17*on,c,t,.35,.02,(17,29),26.,lambda u:(1-u)**.6*min(1,.25+u*6))
            for j,x in enumerate(s.sch): x.setze(T_(*(Z-V(0,.10+.02*j,0))),1.16+.03*math.sin(t*50)-.02*j,(.17,.11,.05)[j]*on,.10,t+j)
        else: s.b.aus(); [x.aus() for x in s.sp]; [x.aus() for x in s.sch]
        s.li.location=Z+V(0,.7,.1); s.li.data.energy=700*on*(1+.3*math.sin(t*61)); s.fu.setze(Z+V(0,.2,0),t-.60,c,4.5,.45,.09)
        s.st.setze([(p+V((-1)**i*(.35+.10*(i%5))+.25*math.sin(i*5.),.1-.0+.9*((t*1.7+i*.13)%1.)*-1,.10+.35*((t*1.7+i*.13)%1.)),.17*on*math.sin(math.pi*((t*1.7+i*.13)%1.)),.5*((t*1.7+i*.13)%1.)) for i in range(14)])
    def kam(s,t): k=ez(t/2.3); y=s.a(t)['pos'][1]*.75; return kamera(V(3.6,-5.0+y,.70).lerp(V(3.0,-4.7+y,.55),k),V(.10,3.5+y,2.75),25,-3+5*k)
    def look(s,t):
        on=th(t,.52,.58)*(1-th(t,2.0,2.2)); P=dict(NACHT,skyp=dict(yaw0=-.10,hspan=1.35,vh=.64,vspan=1.30,spin=.05*t,center=(.5,.55)),flash=.8*puls(t,.60,.10),flashcol=(.7,.9,.6)); 
        if on>.05: P['speed']=(.48,.40,.50*on,int(t*15+.01),(.90,1.,.86))
        return P,(1.03+.03*on,)+shake(t,.0008+.0062*on)
class F4(F):   # MOND: zieht das Ungeheuer zu Boden
    dur=2.7; wd=(-2.4,-1.6,.4)
    VOR=dict(ro=(-.14,-.64,1.42),ra=(0,-.12,1),rf=(.35,-1,.05),rp=(-.7,.2,-1),rn=(1,.15,0),lo=(.62,.24,1.18),la=(.62,.42,.62),lf=(.62,-.15,-.75),lp=(.5,1,-.3),ln=(-.4,.9,0)); ZUG=dict(ro=(-.52,-.20,1.02),ra=(-.12,-.55,.85),rf=(-.10,-.90,-.45),rp=(-.7,1,-.2),rn=(1,-.10,.1))
    K=Keys([(0,rund(dict(RUHE,yaw=180,byaw=-6.,drop=.10,kx=.5,kk=.95,fl=(.30,-.24,.082),fr=(-.28,.30,.082)),SCHILD),'s'),(.34,dict(VOR,kx=0.,kz=0.,kk=1.05,byaw=-30.,drop=.13,lean=5.,fl=(.24,-.34,.082),fr=(-.24,.44,.082)),'s'),(.98,dict(VOR,byaw=-30.,lean=3.,drop=.13,kk=1.05),'i'),(1.42,dict(ZUG,byaw=-52.,lean=-7.,drop=.24,dreh=-10.,kk=1.25,fr=(-.24,.58,.082)),'o'),(1.9,dict(kk=1.0,lean=-3.)),(2.7,dict(byaw=-46.,lean=0.,drop=.20))]); HIT=1.62
    def wind(s,t): k=nach(t,s.HIT,.8); z=th(t,.35,.6)*(1-th(t,1.3,1.5)); return (-2.4,-1.6+3.5*z-11*k,.4+3*k)
    def kopf(s,t):
        a=th(t,.85,1.05); f=rein((t-1.0)/(s.HIT-1.0)); H=V(.4,29.5,14.5).lerp(V(.1,28.4,13.6),a).lerp(V(.9,23.6,2.1),f); n=t-s.HIT
        if n>0: H=V(.9,23.6,2.1)+V(0,.0,.9*abs(math.sin(min(1,n/.42)*math.pi))*math.exp(-n*2.4))
        return H,(L(L(2,12,a),-3,f)+(5*math.sin(n*9)*math.exp(-n*3) if n>0 else 0),L(0,14,f),L(-3,3,f)),L(L(14,26,a),9,f)+(9*math.exp(-n*4) if n>0 else 0)
    def bau(s):
        lichter('nacht'); s.z=[Schweif(f'Zug{i}',(('#dfe6ff',1.3),('#5d6184',1.),('#17142a',1.)),90,(1.,.90,.70)) for i in range(5)]; s.st=Explosion('Staub4',ball_stoff('StaubS',(('#2a2438',1.),('#5a4c5c',1.),('#9a8480',1.)),rauch=('#3a3048','#1e1a2c')),46,5,(2,11),(.7,1.7),(0,0,.40),1.,(.7,1.4),-2.); s.tr=Truemmer('Tr4',44,7); s.rg=[Ring('W4a','#eef1ff',1.2),Ring('W4b','#5d6184',1.)]; s.li=punktlicht('MondL','#cdd6ff',.5); s.fu=Funken('F4F','#eef1ff',1.5,24,8)
    def fx(s,t):
        G=s.G; H,R,j=s.kopf(t); z=.35*th(t,.7,.9)*(1-th(t,1.4,1.6))*math.sin(t*55); G.stelle(H,(R[0]+z,R[1]+z,R[2]),j,(3,46,-14)); G.glut(6+6*nach(t,s.HIT,.6)); c=bpy.context.scene.camera.location; k0=s.H.kern_; an=th(t,.40,.72); los=th(t,s.HIT+.02,s.HIT+.35); st=th(t,.80,1.02)
        for i,x in enumerate(s.z):
            if an<=.02 or los>=.98: x.aus(); continue
            y=(-7.0,-6.2,-5.0,-3.6,-6.6)[i]; xx=(-.7,.9,-1.6,1.7,.1)[i]; zi=G.pkt(xx,y,G.oben(xx,y)*.98); d=zi-k0; q=d.cross(V(0,0,1)).normalized(); r=q.cross(d).normalized(); A=L(1.5,.38,st)*(1+.2*i)*.8; e=an*(1-.0*los); K=[k0+d*(u*e)+(q*math.sin(u*(5+i)+i*1.9-t*9)+r*math.cos(u*(4+i*.7)+i*2.6-t*8))*A*math.sin(math.pi*min(1,u))**.8 for u in [m/39 for m in range(40)]]
            x.setze(K[::-1],(.62-.05*i)*(1-los),c,-t,.20,.03,(23,31),22.,lambda u:.30+.85*(1-u)**.7*min(1,.35+4*u))
        s.li.location=k0+V(0,.4,.2); s.li.data.energy=160*an*(1-los); n=t-s.HIT; P0=V(.6,12.5,0)
        if n>0:
            s.st.setze(P0+V(0,0,.4),n,1.25); s.tr.setze(P0,n,8.,11.,4.); u=n/.7
            if u<1: s.rg[0].setze(T_(P0.x,P0.y,.35)@Matrix.Rotation(math.pi/2,4,'X'),2+10*raus(u),1.0*(1-u),.06,t); s.rg[1].setze(T_(P0.x,P0.y,.30)@Matrix.Rotation(math.pi/2,4,'X'),1+8.5*raus(u),1.8*(1-u),.10,t)
            else: [x.aus() for x in s.rg]
        s.fu.setze(k0,t-.36,c,2.4,.4,.05)
    def kam(s,t): k=ez(t/2.7); h=th(t,1.0,1.6); return kamera(V(-2.9,-5.4,.75).lerp(V(-2.3,-4.9,.55),k),V(.75,5.5,4.5).lerp(V(.70,5.5,2.9),h),25,3-4*k)
    def look(s,t):
        n=nach(t,s.HIT,.7); g=dict(NACHT['grade']); m=th(t,.35,.6)*(1-th(t,1.7,2.2)); g.update(sat=1.10-.42*m,sh=(.045+.03*m,.0,.01-.01*m)); P=dict(NACHT,skyp=dict(yaw0=.15,hspan=1.35,vh=.64,vspan=1.30,spin=.05*t,center=(.5,.55)),grade=g,flash=.55*puls(t,.38,.08)+.9*puls(t,s.HIT+.02,.10),flashcol=(.95,.88,.82))
        if 1.0<t<1.75: P['speed']=(.55,.60,.55*puls(t,1.5,.5),int(t*15+.01),(.95,.90,.88))
        return P,(1.03+.04*n,)+shake(t,.0010+.0022*th(t,.8,1.)+.0110*n)
class F5(F):   # Sprung mit Salto ueber den Rachen
    dur=1.7; welt=False; warm=16; fahrt=.55; wd=(0,-1.,0)
    HOCH=dict(ro=(-.48,-.30,1.62),ra=(-.50,-.25,.95),rf=(-.35,-.95,.25),rp=(-1,.3,-.7),rn=(.25,.9,.2),lo=(.48,-.30,1.62),la=(.50,-.25,.95),lf=(.35,-.95,.25),lp=(1,.3,-.7),ln=(-.25,.9,.2))
    K=Keys([(0,rund(dict(RUHE,yaw=180,drop=0.,lean=10.,flip=8.,fl=(.22,.36,.42),fr=(-.22,-.18,.55),pl=(.2,-1,0),pr=(-.2,-1,0),flp=30.,frp=20.,kk=.9,kz=.05),WEIT),'s'),(.28,dict(flip=18.),'l'),(.40,dict(HOCH,lean=14.,fl=(.20,-.10,.62),fr=(-.20,.02,.58)),'s'),(1.15,dict(flip=378.,fl=(.20,-.10,.62),fr=(-.20,.02,.58),lean=14.),'o'),(1.45,dict(lean=2.,fl=(.26,.10,.30),fr=(-.26,.42,.42),flip=390.)),(1.7,dict(flip=394.))])
    def pos(s,t): return V(.0,1.0+7.2*t,4.2+7.4*t-3.1*t*t)
    def a(s,t): a=super().a(t); a['pos']=tuple(s.pos(t)); return a
    def bau(s): lichter('nacht'); s.sm=Spur('SpM',MONDF,44,(1.,.80,.50)); s.ss=Spur('SpS',SONNEF,44); s.li=punktlicht('KL','#ffb060',.5); s.l2=punktlicht('KL2','#cfd8ff',.6)
    def fx(s,t):
        G=s.G; p=s.pos(t); s.l2.location=p+V(-2.4,1.6,2.6); s.l2.data.energy=420; o=th(t,0,.5); z=th(t,.62,.74); H=V(7.4,p.y+L(17,14.,o)-1.5*z,p.z+L(-9.,-5.2,o)+1.2*z-1.6*th(t,.9,1.6)); G.stelle(H,(L(-34,-30,o)+8*z,6,L(-6,-2,o)),L(18,34,o)-30*z+7*nach(t,.76,.3)*abs(math.sin(t*40)),(3,p.y+34,p.z-34)); G.glut(9)
        s.spur(s.sm,'r',t,.20,inn=-.6); s.spur(s.ss,'l',t,.20,inn=-.6); s.li.location=s.H.kern_; s.li.data.energy=120
    def kam(s,t): p=s.pos(t); k=ez(t/1.7); return kamera(p+V(-5.6+.6*k,-4.0+2.2*k,.3+1.3*k),p+V(.55,.9,.55-.25*k),30,-9+14*k)
    def look(s,t): return dict(NACHT,mist=None,skyp=dict(yaw0=.95,hspan=1.6,vh=.52,vspan=1.6,spin=.22*t,center=(.5,.55),zoom=1+.08*t),fog=17,fog0=6.5,fogmax=.58,fogmul=1.05,speed=(.5,.45,.45,int(t*15+.01),(.96,.90,.86)),flash=.35*puls(t,.74,.06),vig=.6),(1.03,)+shake(t,.0022+.004*nach(t,.72,.3))
class F6(F):   # FEUERRAD: die Sonnenklinge kreist an der Kette und fraest
    dur=2.2; welt=False; warm=16; fahrt=.4; wd=(0,-3.,1.); straff=True; HT=[.55,.93,1.26,1.56]
    n_=V(.12,-.80,.62).normalized(); K=Keys([(0,dict(RUHE,yaw=180,drop=0.,lean=8.,flip=14.,byaw=4.,kopfx=0.,fl=(.24,.30,.36),fr=(-.24,-.10,.52),pl=(.25,-1,0),pr=(-.2,-1,0),flp=34.,frp=18.,ro=(-.24,-.26,1.96),ra=(-.72,.05,-.45),rf=(.35,-.5,1),rp=(-1,.1,-.2),rn=(.12,-.80,.62),kx=1.,kz=0.,kk=1.05)),(2.2,dict(flip=20.))])
    def pos(s,t): return V(0,3.+1.5*t-1.1*th(t,.45,.6),11.5-.9*t-.6*t*t)
    def w(s,t): return math.radians(40)-(2*math.pi)*(1.7*t+.45*t*t)
    def a(s,t): a=super().a(t); a['pos']=tuple(s.pos(t)); q=s.w(t); a['ra']=(-.72-.10*math.cos(q),.05+.05*math.sin(q),-.45-.12*math.sin(q)); a['ro']=(-.24-.03*math.cos(q),-.26,1.96-.03*math.sin(q)); return a
    def kl(s,t,a,rel):
        n=s.n_; e1=V(1,0,0); e1=(e1-n*e1.dot(n)).normalized(); e2=n.cross(e1); q=s.w(t); u=(e1*math.cos(q)+e2*math.sin(q)).normalized(); D=s.H.D; ax=V(*a['ra']).normalized(); E=V(*a['ro'])+ax*D.oese.z; e=E+u*.72; return s.H.rig_M(a,rel)@wh.weapon_matrix(e-u*D.oese.z,u,n,0.0)
    def lhand(s,p): arm_hang(p,'l',.46,.12,.50,(72,88,56))
    def bau(s): lichter('rot'); sun((60,0,28),2.2,'#ffc890',name='Rand2'); s.ss=Spur('Rad',SONNEF,72,(1.,.60,.26),.10,.55); s.fu=[Funken(f'Rf{i}','#ffe07a',1.8,30,i) for i in range(5)]; fm=ball_stoff('Feuer',FEUERB); s.ex=[Explosion(f'Rx{i}',fm,20,20+i,(2,7),(.5,1.35),(0,-.5,.4),1.,(.3,.6),-1.) for i in range(4)]; s.li=punktlicht('KL','#ff9a40',.6)
    def fx(s,t):
        G=s.G; c=bpy.context.scene.camera.location; n=sum(nach(t,h,.30) for h in s.HT); p0=s.pos(.5); on=th(t,.45,.6); H=V(1.9,p0.y+19.5-1.2*(1-on)+1.6*max(0,t-.5)+.5*n,p0.z-4.2-1.5*max(0,t-.5)); G.stelle(H,(-6+5*n+2*math.sin(t*60)*on,4*math.sin(t*7)+3*n,-3-7*sum(nach(t,h,.3)*(-1)**i for i,h in enumerate(s.HT))),16+16*on*abs(math.sin(t*9)),(3,p0.y+34,-20)); G.glut(8+4*n)
        s.spur(s.ss,'l',t,.31,.62,1.5,-1.5,.02); m=G.pkt(0,-8.0,.75)
        for i,h in enumerate(s.HT):
            q=m+V((-1)**i*.5,-.2,.3*(i%2)); s.ex[i].setze(q,t-h,1.); s.fu[i].setze(q,t-h,c,5.,.42,.10)
        s.fu[4].setze(m,((t-.5)%.16) if t>.5 else -1,c,3.6,.2,.06); s.li.location=s.pos(t)+V(0,1.4,1.6); s.li.data.energy=900*(1+.3*n)
    def kam(s,t): p=s.pos(t); k=ez(t/2.2); return kamera(p+V(1.9-1.0*k,-5.6+.5*k,1.35-.8*k),p+V(-.10,1.5,.95),28,5-9*k)
    def look(s,t):
        n=max(nach(t,h,.22) for h in s.HT); return dict(ROT,mist=None,skyp=dict(yaw0=-.05,hspan=1.6,vh=.54,vspan=1.55,spin=.3*t,center=(.5,.55),zoom=1+.05*t),fog=34,fogmax=.62,fogmul=.9,speed=(.5,.42,.42+.3*n,int(t*15+.01),(.70,.88,1.)),flash=.45*max(puls(t,h,.06) for h in s.HT),flashcol=(.3,.6,1.),vig=.6),(1.03+.02*n,)+shake(t,.0022+.0060*n)
class F7(F):   # SONNE: Hieb von oben quer durchs Gesicht
    dur=2.1; welt=False; warm=16; fahrt=.5; wd=(0,-2.6,1.4); HIT=1.0
    AUS=dict(lo=(.40,.02,2.02),la=(.10,.86,.62),lf=(.0,-.55,.85),lp=(1,.1,-.2),ln=(1,-.1,0),ro=(-.62,-.24,1.36),ra=(-.45,-.35,.90),rf=(-.65,-.75,-.1),rp=(-.5,.6,-1),rn=(.35,.9,.2)); DURCH=dict(lo=(.02,-.66,1.02),la=(-.30,-.62,-.74),lf=(-.10,-.80,-.60),lp=(1,.1,-.35),ln=(1,-.4,-.1),ro=(-.66,.30,1.30),ra=(-.22,.34,1),rf=(-.80,.50,-.35),rp=(-.2,.6,-1),rn=(.62,.80,0))
    MIT=dict(lo=(.26,-.62,1.62),la=(-.04,-.70,.72),lf=(.02,-.72,-.68),ln=(1,-.05,0))
    K=Keys([(0,rund(dict(RUHE,yaw=180,drop=0.,lean=-6.,flip=-14.,byaw=22.,dreh=8.,kx=1.,kz=0.,kk=1.05,fl=(.22,.40,.30),fr=(-.22,-.05,.62),flp=36.,frp=14.,pl=(.2,-1,0),pr=(-.25,-1,0)),AUS),'s'),(.78,dict(AUS,lean=-12.,flip=-20.,byaw=26.,dreh=12.,kk=1.25),'i'),(.96,dict(MIT,flip=2.,lean=6.),'l'),(1.10,dict(DURCH,lean=20.,flip=26.,byaw=-26.,dreh=-14.,kk=1.0),'o'),(2.1,dict(lo=(-.02,-.62,.98),lean=16.,flip=22.,byaw=-28.))])
    def pos(s,t): return V(0,2.+3.*t,15.-1.4*t-2.6*max(0,t-.78)**1.3)
    def a(s,t): a=super().a(t); a['pos']=tuple(s.pos(t)); return a
    def bau(s): lichter('rot'); s.ss=Spur('Hieb',SONNEF,60,(1.,.62,.30),.14,.8); s.wl=Sichelwelle('Welle',SONNEF[::-1]); s.ex=Explosion('Hx',ball_stoff('Feuer',FEUERB),40,31,(5,14),(.6,1.7),(0,-.3,.3),1.,(.5,1.),-2.); s.fu=Funken('Hf','#ffe9a0',1.9,44,4); s.li=punktlicht('KL','#ff9a40',.6); s.wu=[Schweif(f'Wunde{i}',SONNEF,60,(1.,.6,.3)) for i in range(2)]
    def fx(s,t):
        G=s.G; c=bpy.context.scene.camera.location; n=t-s.HIT-.10; k=th(n,0,.12); p0=s.pos(1.); H=V(-1.0,p0.y+20.5-1.5*th(t,0,.9)+3.2*k,p0.z-6.4+1.2*th(t,0,.9)-1.6*k-2.2*max(0,n)); r=k*math.exp(-max(0,n)*1.2); G.stelle(H,(-14+22*r+2*k*math.sin(t*50),16*r,-3+16*r),14+20*th(t,.1,.8)*(1-k)+20*k*abs(math.cos(n*7)),(3,p0.y+38,-18)); G.glut(9+10*r)
        s.spur(s.ss,'l',t,.19,.62,1.9,-1.8,.05); u=(t-s.HIT)/.16
        if 0<=u<2.2: q=s.pos(s.HIT)+V(0,1.6+6.5*u,.9-1.8*u); s.wl.setze(T_(*q)@Matrix.Rotation(math.radians(-38),4,'Y')@Matrix.Rotation(math.radians(-16),4,'X')@Matrix.Rotation(math.pi,4,'Z')@Matrix.Scale(1.8+2.2*u,4))
        else: s.wl.aus()
        for i,x in enumerate(s.wu):
            if n<0: x.aus(); continue
            K=[G.pkt(L(-2.0,1.9,v)+i*.45,L(-2.6,-6.9,v)+i*.5,G.oben(L(-2.0,1.9,v)+i*.45,L(-2.6,-6.9,v)+i*.5)+.12) for v in [m/23 for m in range(24)]]; x.setze(K,(.46-.16*i)*(1-.35*th(n,.3,1.)),c,t,.35,.05,(19,31),14.,lambda u:math.sin(math.pi*min(1,max(0,u)))**.6)
        m=G.pkt(0,-6.2,2.); s.ex.setze(m,n,1.35); s.fu.setze(m,n,c,11.,.5,.11); s.li.location=s.H.kern_; s.li.data.energy=500
    def kam(s,t): p=s.pos(t); k=th(t,.8,1.1); return kamera(p+V(2.3-.3*k,-4.9-.6*k,1.5+.5*k),p+V(-.30,2.0,1.15-1.25*k),27,-10+14*th(t,.7,1.15))
    def look(s,t):
        n=nach(t,s.HIT+.08,.5); return dict(ROT,mist=None,skyp=dict(yaw0=-.35,hspan=1.7,vh=.58,vspan=1.6,spin=.25*t,center=(.5,.55),zoom=1+.08*t),fog=26,fog0=7,fogmax=.50,fogmul=1.0,speed=(.5,.42,.30+.5*th(t,.75,1.)*(1-th(t,1.3,1.7)),int(t*15+.01),(.75,.90,1.)),flash=1.*puls(t,s.HIT+.12,.12),flashcol=(.3,.65,1.),treffer=(s.HIT+.085<=t<s.HIT+.20) and (1+int((t-s.HIT-.085)*24)),vig=.6),(1.03+.05*n,)+shake(t,.0025+.0120*n)
class F8(F):   # SONNENWURF in den Rachen
    dur=2.6; wd=(-2.6,-2.,.5); WU=.62; REIN=1.46; BUMM=1.98
    HOL=dict(ro=(-.44,-.02,1.52),lo=(.44,-.02,1.52),ra=(.05,.42,.90),la=(-.05,.42,.90),rf=(.30,-.95,.45),lf=(-.30,-.95,.45),rp=(-1,.4,-.4),lp=(1,.4,-.4),rn=(0,.9,-.4),ln=(0,.9,-.4))
    K=Keys([(0,rund(dict(RUHE,yaw=180,byaw=0.,drop=.10,fl=(.34,-.20,.082),fr=(-.30,.22,.082),kk=1.,kz=.14),OBEN),'s'),(.46,dict(HOL,lean=-9.,drop=.16,kk=1.35),'i'),(.66,dict(WEIT,lean=12.,drop=.12),'o'),(1.95,dict(WEIT,lean=8.,drop=.11)),(2.15,dict(lean=-3.,drop=.18)),(2.6,dict(lean=0.,drop=.16))])
    def wind(s,t): k=nach(t,s.BUMM,.8); return (-2.6,-2.-10*k,.5+3*k)
    def bahn(s,t):
        u=max(0,min(1,(t-s.WU)/(s.REIN-s.WU))); A,B,C=V(0,.55,2.35),V(-4.2,8.,8.),s.maul(t); return A*(1-u)**2+B*2*u*(1-u)+C*u*u,u
    def maul(s,t): return V(*s.kopf(t)[0])+V(.15,-8.0,-.9)
    def kopf(s,t):
        o=th(t,0,.7); z=th(t,s.REIN-.02,s.REIN+.12); w=th(t,s.REIN+.15,s.BUMM); b=nach(t,s.BUMM,.7); j=.35*w*math.sin(t*70); H=V(L(3.2,1.6,o),L(31,27.5,o)+2.*z+1.5*b,L(15.5,11.6,o)+1.6*w); return H,(L(8,1,o)-8*z-18*w+10*b+j,j*2,L(-12,-4,o)+j),L(10,34,o)-28*z+4*w*abs(math.sin(t*37))+31*th(t,s.BUMM-.03,s.BUMM+.06)
    def a(s,t):
        a=super().a(t)
        if t>s.WU-.02: p,u=s.bahn(t); a['kw']=tuple(p); a['frei']=th(t,s.WU-.02,s.WU+.05); a['kk']=L(1.2,6.4,ez(u*1.4)) if u<1 else 0.
        return a
    def bau(s):
        lichter('rot'); s.k=Schweif('Wurf',SONNEF,110,(1.,.66,.34)); s.li=punktlicht('KL','#ff8a30',1.5); s.ex=Explosion('Bx',ball_stoff('Feuer',FEUERB),60,41,(2,17),(1.2,3.0),(0,-.7,.25),1.,(.5,.62),-1.); s.fu=Funken('Bf','#ffe9a0',1.9,90,6); s.fa=Funken('Wf','#ffe07a',1.8,30,9); s.rg=Ring('Br','#ffb040',1.6); s.st=[Schweif(f'Str{i}',SONNEF,24,(1.,.6,.3)) for i in range(6)]
        D=s.H.D
        for i_,m_ in enumerate(D.sonne.data.materials):
            if m_ and m_ in D.glut:
                q=m_.copy(); D.sonne.data.materials[i_]=q
                for n in q.node_tree.nodes:
                    if n.type in('TEX_VORONOI','TEX_NOISE'): n.inputs['Scale'].default_value/=2.2
                    if n.type=='VECT_MATH' and n.operation=='SCALE': n.inputs[3].default_value*=2.2
    def fx(s,t):
        G=s.G; H,R,j=s.kopf(t); G.stelle(H,R,j,(3,46,-14)); w=th(t,s.REIN+.10,s.BUMM); G.glut(8+45*w); c=bpy.context.scene.camera.location; p,u=s.bahn(t)
        if s.WU+.03<t<s.REIN+.22: s.k.setze([s.bahn(t-min(.40,t-s.WU+.01)*v)[0] for v in [m/29 for m in range(30)]],L(.42,2.0,ez(u*1.4))*(1-th(t,s.REIN,s.REIN+.2)),c,t,.26,.05,(31,47),20.,lambda v:(1-v)**1.15)
        else: s.k.aus()
        s.li.location=p+V(0,-2.,-.5) if t<s.REIN else G.pkt(0,-6,0); s.li.data.energy=(300+9000*u) if s.WU<t<s.REIN else 200 if t<s.WU else 14000*w
        s.fa.setze(V(0,.6,2.35),t-s.WU,c,3.2,.35,.07); m=G.pkt(0,-5.5,.4); n=t-s.BUMM
        for i,x in enumerate(s.st):
            if w<.12 or n>.16: x.aus(); continue
            f=(-2.5,-1.9,-1.2,-.5,.35,2.9)[i]+.08*math.sin(t*20+i); d=V(math.cos(f)*1.,-.75,math.sin(f)+.25).normalized(); x.setze([m+d*(1.6+34*w*v*(1+.1*math.sin(t*31+i))) for v in [q/11 for q in range(12)]],(.22+.75*w),c,t,.12,.05,(7,11),20.,lambda v:.25+2.2*v)
        s.ex.setze(m,n,1.3); s.fu.setze(m,n,c,17.,.55,.13); q=n/.5
        s.rg.setze(T_(*m)@Matrix.Rotation(.2,4,'X'),2+9*raus(q),1.6*(1-q),.06,t) if 0<q<1 else s.rg.aus()
    def kam(s,t): k=ez(t/2.6); return kamera(V(-.55,-5.7,.45).lerp(V(-.35,-5.0,.42),k),V(.50,6,4.5),27-1.*k,-1.5+3*k)
    def look(s,t):
        n=nach(t,s.BUMM,.6); w=nach(t,s.WU,.25); P=dict(ROT,skyp=dict(yaw0=.02,hspan=1.3,vh=.66,vspan=1.30,spin=.05*t,center=(.5,.55)),flash=.4*puls(t,s.WU+.03,.07)+1.1*puls(t,s.BUMM+.04,.13),flashcol=(.3,.65,1.),bloom=.95+.6*n)
        if s.BUMM-.02<=t<s.BUMM+.06: P['treffer']=1+int((t-s.BUMM+.02)*24)
        if n>0 or w>0: P['speed']=(.52,.34 if n else .55,.7*max(n,w*.7),int(t*15+.01),(.75,.90,1.))
        return P,(1.03+.05*n,)+shake(t,.0010+.0035*w+.0030*th(t,s.REIN,s.BUMM)*(1-th(t,s.BUMM,s.BUMM+.1))+.0130*n)
class F9(F):   # FINSTERNIS
    dur=2.8; mon=False; wloc=(17,40,.6); ruhig=False; wd=(1.6,.8,1.4); TOT=1.55
    K=Keys([(0,rund(dict(RUHE,byaw=0.,drop=.12,lean=5.,fl=(.33,-.10,.082),fr=(-.31,.08,.082),kk=.62,kz=.16,kopfx=6.,glow=.6,schlitz=.1,zu=1.),WEIT),'s'),(.55,dict(zu=1.),'s'),(.80,dict(zu=0.,kopfx=0.)),(.70,dict(WEIT,drop=.12,lean=5.),'s'),(1.45,dict(OBEN,drop=.06,lean=0.,ro=(-.50,-.25,1.38),lo=(.50,-.25,1.38)),'o'),(1.50,dict(kk=.62,glow=1.),'o'),(1.72,dict(kk=1.12,glow=5.)),(2.8,dict(kk=.98))])
    def wind(s,t): k=nach(t,s.TOT,.7); return (1.6+2*k,.8+6*k,1.4+2.5*k)
    def bau(s):
        vorn('rot'); s.sc=[]
        for n,c,x in(('Mond9','#0c0a14',1.),('Kor1','#ffc766',1.25),('Kor2','#ff8a2e',1.4),('Kor3','#d8230f',1.1),('Rand','#aab4dc',1.2)): o=mesh_ob(n,[(0,0,-90)]*901,[(0,1+i,1+(i+1)%900) for i in range(900)]); o.data.materials.append(leuchtstoff(n,c,x)); s.sc.append(o)
        s.li=punktlicht('KL','#ffb060',.4); s.fu=Funken('F9F','#ffe9a0',1.8,40,2); s.rb=Ring('F9R','#ff9a3a',1.4)
    def scheibe(s,i,m,r,zack,sd,t):
        w=np.arange(900)*2*np.pi/900; f=lambda k,e,ph: np.abs(np.sin(w*k/2+ph+.35*np.sin(w*3+ph)))**e; q=r*(1+zack*(.42*f(23,5,sd+t*1.1)+.34*f(41,4,sd*2.3-t*1.7)+.30*f(11,9,sd*1.7+t*.7)*(1+.6*np.sin(w*2+sd))+.10*f(67,3,sd+t*3))); e1,e2=np.array(s.e1),np.array(s.e2); V_=np.empty((901,3)); V_[0]=m; V_[1:]=np.array(m)+(np.cos(w)*q)[:,None]*e1+(np.sin(w)*q)[:,None]*e2; netz(s.sc[i],V_)
    def fx(s,t):
        c=bpy.context.scene.camera.location; ri=(V(0,0,2.35)-c).normalized(); s.e1=ri.cross(V(0,0,1)).normalized(); s.e2=s.e1.cross(ri); m=c+ri*44; R=10.6; k=ez(t/s.TOT); b=nach(t,s.TOT,.35); vor=L(2.0,0.,k); an=th(t,s.TOT-.12,s.TOT+.10); f=1+.03*math.sin(t*9)+.10*b
        s.scheibe(0,m-ri*.6+(s.e1*.92+s.e2*.38)*vor*R,R*1.005,0,0,t); s.scheibe(4,m-ri*.3+(s.e1*.92+s.e2*.38)*vor*R,R*1.022,0,0,t) if an<.95 else netz(s.sc[4],[(0,0,-90)]*901)
        s.scheibe(1,m,R*(1.0+.014*an)*f,.02+.04*an,1,t); s.scheibe(2,m+ri*.3,R*(1.015+.025*an)*f,.05+.13*an+.1*b,2,t); s.scheibe(3,m+ri*.6,R*(1.03+.04*an)*f,.08+.36*an+.2*b,3,t)
        K=s.H.kern_; s.li.location=K+V(0,-.5,0); s.li.data.energy=70+140*an; s.fu.setze(K,t-s.TOT,c,3.6,.6,.06); u=(t-s.TOT)/.5
        s.rb.setze(T_(0,0,.06)@Matrix.Rotation(math.pi/2,4,'X'),.5+10*raus(u),1.*(1-u)) if 0<u<1 else s.rb.aus()
    def kam(s,t): k=ez(t/2.8); return kamera(V(.0,-7.4,.30).lerp(V(0,-5.7,.36),k),V(0,0,2.20).lerp(V(0,0,2.0),k),46,2-2*k)
    def look(s,t):
        k=ez(t/s.TOT); b=nach(t,s.TOT,.5); return dict(haar_rand=tuple(c*th(t,.6,1.3) for c in (.05,.24,.75)) if t>.6 else None,sky='rot',skyp=dict(yaw0=.02,hspan=1.5,vh=.62,vspan=1.45,spin=.06*t,center=(.5,.55)),fog=300,fog0=14,bloom=1.+.7*b,vig=.60+.2*k,grade=dict(sh=(.02,0.,.02),sat=1.15,br=.04-.09*k+.06*b,con=1.06+.06*k),sun=dict(dir=(0,1,.42),col=(.35,.65,1.),rays=.8-.4*k,halo=.22),parts=[dict(wind=(.2,.1,2.6),n=420,col=(.15,.5,1.),size=.005)],flash=.8*puls(t,s.TOT+.03,.11),flashcol=(.4,.7,1.),haar=True),(1.03+.04*b,)+shake(t,.0010+.0014*k+.0090*b)
class F10(F):   # Endhieb: Sichel aus Mond und Sonne geht durch
    dur=2.7; wd=(-2.6,-2.,.5); LOS=.52; HIT=.86; BUMM=1.55
    AUSH=dict(ro=(-.52,.10,1.66),ra=(-.42,.55,.85),rf=(-.35,-.55,.75),rp=(-1,.2,-.3),rn=(.7,.7,0),lo=(.52,.10,1.66),la=(.42,.55,.85),lf=(.35,-.55,.75),lp=(1,.2,-.3),ln=(-.7,.7,0)); HIEB=dict(ro=(-.60,-.42,.96),ra=(-.55,-.72,.25),rf=(-.35,-.65,-.75),rp=(-.7,.9,-.1),rn=(.6,-.3,.7),lo=(.60,-.42,.96),la=(.55,-.72,.25),lf=(.35,-.65,-.75),lp=(.7,.9,-.1),ln=(-.6,-.3,.7))
    K=Keys([(0,rund(dict(RUHE,yaw=180,byaw=0.,drop=.10,fl=(.34,-.20,.082),fr=(-.30,.22,.082),kk=1.,kz=.14),OBEN),'s'),(.36,dict(AUSH,lean=-10.,drop=.22,kk=1.3),'i'),(.56,dict(HIEB,lean=20.,drop=.26,kk=.9,fl=(.36,-.42,.082),fr=(-.30,.44,.082)),'o'),(1.5,dict(HIEB,lean=16.,drop=.24)),(1.75,dict(lean=6.,drop=.24)),(2.7,dict(lean=5.,drop=.20))])
    def wind(s,t): k=nach(t,s.BUMM,1.); j=nach(t,s.LOS,.3); return (-2.6,-2.+6*j-12*k,.5+3*k)
    def bau(s):
        lichter('rot'); s.wm=Sichelwelle('EndM',MONDF); s.ws=Sichelwelle('EndS',SONNEF[::-1]); s.sm=Spur('SpM',MONDF,44); s.ss=Spur('SpS',SONNEF,44); s.cut=Schweif('Schnitt',(('#ff7a14',1.5),('#ffe07a',1.8),('#ffffff',2.)),60,(1.,.55,.25)); s.ex=Explosion('Ex',ball_stoff('Feuer',FEUERB),76,51,(2,19),(1.6,4.4),(0,-.2,.35),1.,(.7,1.25),-1.5); s.em=Explosion('Em',ball_stoff('Dunkel',MONDF),34,52,(4,20),(1.,2.8),(0,0,.4),1.,(.8,1.3),-1.); s.fu=Funken('Ef','#fff0b8',2.,120,6); s.rg=[Ring('Er1','#ffe07a',1.8),Ring('Er2','#dfe4f5',1.3)]; s.tr=Truemmer('ETr',40,17,groesse=(.3,1.2)); s.li=punktlicht('EL','#ff9a40',3.); s.fr=Funken('Er','#eef1ff',1.6,30,3)
    def fx(s,t):
        G=s.G; c=bpy.context.scene.camera.location; n=t-s.HIT; z=th(t,0,.5); H=V(1.2,29.5-1.5*z,13.6-1.0*z); w=.5*math.sin(t*50)*(n<0)*z; R=(2-3*z+w,w,-5); G.stelle(H,R,14+18*z,(3,46,-14)); G.glut(8 if n<0 else max(0,20*(1-n/.7)))
        if n>0:   # Kopf rutscht auf der Schnittflaeche ab
            g=max(0,n-.10); v=V(-3.4*g-2.*g*g,-.6*g,-1.6*g-5.0*g*g); Q=T_(*v)@T_(*H)@Matrix.Rotation(math.radians(-26*g-14*g*g),4,'Y')@Matrix.Rotation(math.radians(10*g),4,'X')@T_(*(-H)); G.stelle(H,R,32,(3,46,-14),kopf_ab=Q@G.M)
        s.spur(s.sm,'r',t,.16); s.spur(s.ss,'l',t,.16); u=(t-s.LOS)/(s.HIT-s.LOS)
        if 0<=u<1.7:
            p=V(0,.8,1.3).lerp(V(1.2,30,13.4),u); g=1.0+13.*min(1.4,u)**1.25; Q=(p-V(0,-5,.5)).to_track_quat('Y','Z').to_matrix().to_4x4(); s.wm.setze(T_(*p)@Q@Matrix.Rotation(math.radians(-48),4,'Y')@Matrix.Scale(g,4)@T_(0,0,-.79)); s.ws.setze(T_(*(p-V(0,.5,0)))@Q@Matrix.Rotation(math.radians(48),4,'Y')@Matrix.Scale(g*.96,4)@T_(0,0,-.79))
        else: s.wm.aus(); s.ws.aus()
        if 0<n<s.BUMM-s.HIT+.1: d=V(math.cos(.42),0,math.sin(.42)); a=H+V(0,-17.,-2.2); s.cut.setze([a+d*(x*8.5*min(1,n/.08)) for x in [-1+2*m/19 for m in range(20)]],.20+.05*math.sin(t*40)+.25*max(0,1-n/.25),c,t,.2,.08,(17,23),20.,lambda v:math.sin(math.pi*min(1,max(0,v)))**.7)
        else: s.cut.aus()
        m=V(.6,25.5,11.); b=t-s.BUMM; s.ex.setze(m,b,1.35); s.em.setze(m,b-.10,1.35); s.fu.setze(m,b,c,26.,.7,.17); s.tr.setze(V(.5,24,8.),b,12.,10.,1.); s.fr.setze(V(0,1.,1.2),t-s.LOS,c,3.4,.35,.07)
        for i,x in enumerate(s.rg):
            q=(b-.05*i)/.75
            x.setze(T_(*m)@Matrix.Rotation(-.35+.2*i,4,'X')@Matrix.Rotation(.5*i,4,'Z'),2+24*raus(q),3.*(1-q),.05,t) if 0<q<1 else x.aus()
        s.li.location=m+V(0,-9,-2); s.li.data.energy=60000*nach(t,s.BUMM,1.2)
    def kam(s,t): k=ez(t/2.7); b=raus(max(0,t-s.BUMM)/1.1); return kamera(V(.75,-5.6,.42).lerp(V(.55,-5.0,.42),k)+V(0,-.5*b,0),V(.25,6,4.6),26,2-3*k)
    def look(s,t):
        l=nach(t,s.LOS,.3); h=nach(t,s.HIT,.35); b=nach(t,s.BUMM,1.); P=dict(ROT,skyp=dict(yaw0=.02,hspan=1.3,vh=.66,vspan=1.30,spin=.05*t,center=(.5,.55)),flash=.5*puls(t,s.LOS+.03,.07)+1.3*puls(t,s.BUMM+.05,.16),flashcol=(.35,.70,1.),bloom=.95+.8*b,grade=dict(sh=(.03,0.,.015),sat=1.1,br=-.05*(1-th(t,s.BUMM,s.BUMM+.1))))
        if s.HIT-.01<=t<s.HIT+.15: P['treffer']=1+int((t-s.HIT+.01)*24)
        if l or b>0: P['speed']=(.52,.36,.75*max(l,b),int(t*15+.01),(.75,.90,1.))
        return P,(1.03+.05*max(h,b),)+shake(t,.0012+.006*l+.007*h+.0140*b)
class F11(F):   # Abgang: der Kern kehrt zurueck, es regnet
    dur=4.2; wloc=(-10,40,.6); ruhig=False; mon=False; wd=(2.2,-1.4,.3)
    K=Keys([(0,rund(dict(RUHE,byaw=-4.,drop=.16,lean=8.,kopfx=9.,kk=.30,kz=.20,glow=1.6,schlitz=.15,zu=1.,fl=(.31,-.22,.082),fr=(-.29,.20,.082),frei=1.,kw=(-2.6,-1.0,4.6)),WEIT),'s'),(.95,dict(drop=.16,lean=8.,kopfx=9.),'s'),(.9,dict(zu=1.)),(1.12,dict(zu=0.)),(1.0,dict(WEIT),'s'),(1.9,dict(UNTEN,drop=.05,lean=0.,kopfx=0.),'s'),(.25,dict(kw=(-2.6,-1.0,4.6),kk=.30,frei=1.),'s'),(1.15,dict(kw=(.35,-.55,2.75),kk=.62),'s'),(1.9,dict(kw=(-.02,.10,2.42),kk=.72)),(3.0,dict(zu=0.)),(3.08,dict(zu=1.)),(3.18,dict(zu=0.)),(4.2,dict(kw=(0,.10,2.46),glow=1.2))])
    def a(s,t): a=super().a(t); a['frei']=1.; k=a['kw']; a['kw']=(k[0],k[1],k[2]+.03*math.sin(t*2.7)); return a
    def wind(s,t): k=nach(t,.0,1.2); return (2.2+1.*math.sin(t*1.7),-1.4*k-6*k,.3+2.*k)
    def bau(s): vorn('nacht'); s.ex=Explosion('Ax',ball_stoff('Feuer',FEUERB),44,61,(3,9),(2.,5.),(0,0,.5),1.,(1.3,2.4),-.5); s.er=Explosion('Ar',ball_stoff('RauchA',(('#1b1628',1.),('#3c3350',1.),('#6d5a68',1.)),rauch=('#2c2440','#1a1628')),40,62,(2,7),(2.5,5.5),(0,0,.8),1.,(2.4,4.4),.4); s.li=punktlicht('KL','#ffb060',.4); s.tr=Truemmer('ATr',26,27,groesse=(.15,.6)); s.k=Schweif('Heim',SONNEF,50,(1.,.66,.34)); s.lu=punktlicht('AL','#ff8a30',3.); s.lu.location=(2,26,7)
    def fx(s,t):
        c=bpy.context.scene.camera.location; s.ex.setze(V(2,33,6.),t+.25,1.3); s.er.setze(V(2,35,5.),t+.35,1.5); s.lu.data.energy=40000*nach(t,-.2,1.8); s.tr.setze(V(1,20,2.),t+.2,5.,12.,6.); K=s.H.kern_; s.li.location=K+V(0,-.5,-.1); s.li.data.energy=70
        w=nach(t,.0,1.9); K_=[V(*s.a(t-.30*v)['kw']) for v in [m/19 for m in range(20)]]; s.k.setze(K_,.20*w,c,t,.3,.01,(19,29),18.) if t<1.7 else s.k.aus()
    def kam(s,t): k=ez(t/4.2); return kamera(V(.55,-6.0,.46).lerp(V(.32,-4.0,.80),k),V(.0,0,1.62).lerp(V(0,0,1.58),k),42,1.5-1.5*k)
    def look(s,t):
        r=th(t,1.7,2.6); b=nach(t,-.1,1.4); P=dict(sky='gold',skyp=dict(yaw0=0.,hspan=1.15,vh=.60,vspan=1.30,spin=.02*t,center=(.46,.42)),fog=55,fog0=6,sun=dict(dir=(-.05,1,.33),col=(.50,.78,1.),rays=.70),bloom=.8+.5*b,mist=dict(h=.8,amt=.6,d=12,mul=1.2),parts=[dict(wind=(1.4,.3,.25),n=220,col=(.25,.6,1.),size=.0035)]+([dict(wind=(.5,.4,-9.),n=int(900*r),col=(.75,.66,.60),size=.0022,streak=.045,seed=5)] if r>.02 else []),grade=dict(sh=(.035+.02*r,0.,.01),hi=(-.02+.03*r,.01,.03-.03*r)),flash=1.2*max(0,1-t/.35),flashcol=(.5,.8,1.),haar=True)
        return P,(1.03,)+shake(t,.0008+.0050*b)
ALL={k:v for k,v in globals().items() if k[0]=='F' and k[1:].isdigit()}
FOLGE=['F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11']
def sim(name):
    s=ALL[name](); s.start(True); H=s.H; h=H.h; st=[]; se=[]; t0=time.time()
    def schritt(t,dt,sub,erst=False):
        a=s.held(t,True); z=-a['pos'][2]; v=(V(*s.a(t+.02)['pos'])-V(*s.a(t-.02)['pos']))/.04; w=np.array(s.wind(t))-np.clip(np.array(v)*s.fahrt,-9,9); h.sim(tuple(w),dt,sub=sub,it=9,ground=z+.036); return H.seil_schritt(300 if erst else 30,erst,s.straff,z+.05)
    schritt(0,1/20,4,True)
    for i in range(s.warm): schritt(0,1/20,4)
    for i in range(s.nr()): x=schritt(i/FPS,1/FPS,6); st.append(h.cloth_state()); se.append(x.copy())
    np.savez(f'{EX}/{name}_stoff.npz',_seil=np.stack(se).astype(np.float32),**{k:np.stack([x[k] for x in st]).astype(np.float32) for k in st[0]}); print('SIM',name,len(st),f'{time.time()-t0:.0f}s',flush=True)
def render(name,idx,res=RES,smp=SMP,out=None):
    s=ALL[name](); s.start(); sc=render_setup(res,smp); sc.eevee.shadow_step_count=2; C=dict(np.load(f'{EX}/{name}_stoff.npz')) if os.path.exists(f'{EX}/{name}_stoff.npz') else None; import lebendig as LB; LB.an(s,name); print('BAU',name,flush=True)
    for i in idx:
        dst=f'{out or EX}/{name}_{i:04d}'
        if os.path.exists(dst+'.json') and not out: continue
        t=i/FPS; t0=time.time(); s.kam(t); a=s.held(t); p=np.array(a['pos'])
        if C is not None: j=min(i,len(C['_seil'])-1); s.H.h.cloth_set({k:v[j]+p for k,v in C.items() if k!='_seil'}); s.H.seil_zeigen(C['_seil'][j]+p)
        s.t_=t; s.H.gesicht(a,t); s.fx(t); LB.setze(s,name,t,a); t1=time.time(); sc.render.filepath=dst+'.exr'; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); (R,f),cp=cam_info(sc.camera,sc); json.dump(dict(R=R.tolist(),f=f/res[1],p=cp.tolist(),t=t,neu=s.H.wahl),open(dst+'.json','w')); print(f'R {name} {i} {time.time()-t0:.1f}s bau {t1-t0:.1f}',flush=True)
if __name__=='__main__':
    m=sys.argv[1]
    if m=='sim': [sim(n) for n in sys.argv[2:]]
    if m=='test': os.makedirs(EX+'/t',exist_ok=True); g='gross' in sys.argv; render(sys.argv[2],[int(x) for x in sys.argv[3].split(',')],(540,960) if g else (270,480),3 if g else 1,EX+'/t')
    if m=='fein': os.makedirs(EX+'/g',exist_ok=True); render(sys.argv[2],[int(x) for x in sys.argv[3].split(',')],RES,SMP,EX+'/g')
    if m=='einer':   # eine Einstellung, vorwaerts oder rueckwaerts, nur fehlende Bilder
        nm=sys.argv[2]; I=[i for i in range(ALL[nm]().nr()) if not os.path.exists(f'{EX}/{nm}_{i:04d}.json')]
        if I: render(nm,(I[::-1] if sys.argv[3]=='rueck' else I)[:28])   # je Prozess hoechstens 28 Bilder, weil der Speicher mit jedem Bild waechst
    if m=='render':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for nm in sys.argv[4:]: render(nm,list(range(ALL[nm]().nr()))[k::n])
    if m=='plan': print(sum(ALL[n]().nr() for n in FOLGE))
    quit_()
