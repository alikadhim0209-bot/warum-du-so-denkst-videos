"""Film „Papa hat sie VERGESSEN. Fuer einen Eimer Wasser“: eine Kamerafahrt im Leuchtturm der Erinnerungen.  Aufrufe siehe kern.start()"""
import sys,os
from e_figuren import *; from e_ort import *; import e_ort as EO, gesicht as GZ, narben_an as NA
from k2_wirkung import Strom,Splitter,staub_stoff; import kampf_lib as KL
import kern; from kern import *; from kern import _gr,_trim; from e_tanz import *
_d=os.path.dirname(os.path.abspath(__file__)); _s=open(_d+'/s_film.py').read(); _a=_s.index('class Kettenteil'); exec(_s[_a:_s.index('class Sand',_a)].replace("'SKette'","'EKette'"))
_s=open(_d+'/l_film.py').read(); _a=_s.index('class Stern_'); exec(_s[_a:_s.index('class Film',_a)]); _a=_s.index('def schau('); exec(_s[_a:_s.index('def spur_',_a)]); _a=_s.index('def kern_baelle'); exec(_s[_a:_s.index('FA={',_a)])
_a=_s.index('    def P_('); _b=_s.index('    def _blick('); exec('class Gesten:\n'+_s[_a:_s.index('    # ---',_a)]+_s[_b:_s.index('    def wirtin_gesicht',_b)])
FREI=eval(os.environ.get('FREI','None')); _KA=Kurve(KAM); GOLDF=(('#ff9a2a',1.2),('#ffd25a',1.6),('#fff6cf',2.0)); NACHT=(('#0a0514',1.),('#3a1466',1.1),('#a05cf0',1.35))
from fahrt import fahrt
def stell_kamera(t):
    t=spiel(t); k=_KA(t); fo,fz=fahrt('e',t,k[:3],k[3:6]); o=Vector(fo)+Vector((.007*ruhe(t,1),.006*ruhe(t,2),.006*ruhe(t,3))); z=Vector(fz)+Vector((.008*ruhe(t,6),0,.008*ruhe(t,8))); r=k[7]+.25*ruhe(t,5); q=an_aus(t,47.3,48.2,55.8,56.6)
    for a,f in STOSS:
        u=t-a
        if 0<=u<.9: e=f*math.exp(-u*6.); z.z+=.026*e*math.sin(u*44); z.x+=.016*e*math.sin(u*37+1); r+=.5*e*math.sin(u*31)
    z+=q*Vector((.010*math.sin(t*13),0,.010*math.sin(t*17+1))); f=k[6]
    if FREI: o,z,f,r=Vector(FREI[:3]),Vector(FREI[3:6]),FREI[6],0
    kamera(o,z,f,r); return o
def kp(m,v,g=1.):
    """Punkt am Kopf (Koerpermass ab Kopfknochen); g: Groesse des Kopfes"""
    return m.M@(m.p.P['head']+m.p.D['head']@(Vector(v)*g))
def sch_stoff(name,C):
    """Schattenhaut: dunkel, violetter Rand, loest sich mit 'Da' in Fetzen auf"""
    m=mat_new(name); n=NT(m.node_tree); lw=n.add('ShaderNodeLayerWeight',i={'Blend':.5}).outputs['Facing']; ge=n.add('ShaderNodeNewGeometry').outputs['Position']; nz=n.add('ShaderNodeTexNoise',i={'Vector':ge,'Scale':5.,'Detail':3.}).outputs[0]; f=n.math('ADD',lw,n.math('MULTIPLY',n.math('SUBTRACT',nz,.5),.7)); c=n.mix(n.step(f,.52,.55,0,1),hexc(C[0]),hexc(C[1])); c=n.mix(n.step(f,.80,.83,0,1),c,hexc(C[2])); e=n.add('ShaderNodeEmission',i={'Color':c,'Strength':1.05}); da=n.add('ShaderNodeValue'); da.name='Da'; da.outputs[0].default_value=1.; t=n.add('ShaderNodeBsdfTransparent'); mx=n.add('ShaderNodeMixShader',i={0:n.math('LESS_THAN',n.math('MULTIPLY',nz,.999),n.math('ADD',.18,n.math('MULTIPLY',da.outputs[0],.70))),1:t.outputs[0],2:e.outputs[0]}); n.add('ShaderNodeOutputMaterial',i={0:mx.outputs[0]}); m.surface_render_method='DITHERED'; a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.33; return m,da
class Schatten(KL.Monster):
    """das Ungeheuer als Schatten: waechst aus dem Glas, der Hals laeuft duenn in die Oeffnung"""
    K=.170
    def __init__(s):
        vor=set(bpy.data.objects); super().__init__(s.K); s.O=[o for o in bpy.data.objects if o not in vor]; A,a=sch_stoff('ESchattenM',('#0b0616','#241040','#7a3ad0')); B,b=sch_stoff('ESchattenZ',('#6a5a90','#a48ad0','#e0ccff')); s.da=(a,b)
        for o in s.O:
            if o.type!='MESH': continue
            for m_ in [m_ for m_ in o.modifiers]: o.modifiers.remove(m_)
            for i,m_ in enumerate(o.data.materials):
                if m_ and m_.name.startswith(('LevAuge','LevLicht')): continue
                o.data.materials[i]=B if m_ and m_.name.startswith('LevZahn') else A
            o.name='EMon_'+o.name; o.visible_shadow=False
        s.rmax=float(np.abs(s.off[:,:2]).max())
    def zeig(s,ja):
        for o in s.O: o.hide_render=o.hide_viewport=not ja
    def stelle2(s,H,R,jaw,B,k,da,g):
        s.k=k; f=k/s.K; s.stelle(tuple(H),R,jaw,tuple(B),(1.5*f+.1,.55)); tp=np.interp(s.u0,(0,.12,.45,.8,1.),(1.,.86,.50,.24,min(1.,.046/(s.rmax*max(k,.01))))); P=s.C; Q=(Matrix.Rotation(rad(R[2]),4,'Z')@Matrix.Rotation(rad(R[0]),4,'X')@Matrix.Rotation(rad(R[1]),4,'Y')); F=s.rahmen(P,np.array((Q.to_3x3()@Vector(s.F0[0][:,1])))); w=.02*np.sin(s.u0*26-g*5)*np.minimum(1,s.u0*6)*np.minimum(1,(1-s.u0)*6)*f; P=P+np.stack([w,0*w,0*w],1); co=P[s.i]+np.einsum('nij,nj->ni',F[s.i],s.off)*(k*tp[s.i])[:,None]; netz(s.nk,co); s.jaw.update_tag()
        for d in s.da: d.outputs[0].default_value=da
        s.glut(9.*da if da>.15 else 0.)
def huellen(t,a,v,n,b): return min(1,max(0,(t-a)/(v-a))),min(1,max(0,(t-n)/(b-n)))
# goldene und schwarze Faeden: (Vorn los, vorn an, hinten los, hinten an)
F1,F2,F3,F45,F6,F7=(-1.2,-.6,.35,.95),(21.45,21.95,22.45,23.05),(23.72,24.0,24.3,24.68),(56.95,57.72,57.5,58.02),(43.95,44.55,46.15,46.95),(59.9,60.75,60.85,61.5)
class Film(Gesten):
    def __init__(s,welt=True):
        t0=time.time(); H=held_arena(); s.held=H; O=bpy.data.objects; s.H=Fig(H.h.rig,H.p,1.,GH); m=vater(); s.v=m; s.V=Fig(m.rig,m.p,m.mass,GV); m=mila(); s.m=m; s.M=Fig(m.rig,m.p,m.mass,GM); m=haendler(); s.g=m; s.G=Fig(m.rig,m.p,m.mass,GG); print('FIGUREN',round(time.time()-t0),flush=True)
        for m in(s.H,s.V,s.M,s.G): m.hs=m.p.b['head']['h'].z/1.75
        s.O=EO.bauen() if welt else {}; s.A=Glas('EA',41,'mila'); s.B=Glas('EB',42,'vater'); s.C=Glas('EC',None,'auge','schwarz'); s.D=Glas('ED',1,None,'gold',True); s.R39=Glas('EE',39,'mila'); s.R40=Glas('EF',40,'vater'); s.mo=Schatten() if welt else None
        D=H.D; D.teil['l'].matrix_world=W0['l']; D.teil['r'].matrix_world=W0['r']; bpy.context.view_layer.update(); f=D.focus('l'); D.kern(f,1.); D.glutlicht(); s.kt=Kettenteil(D.T.st); s.kt.setze(KT)
        s.licht(); s.wirkung(); festigen(('E','Fass','LFass','LKiste','NKiste','LLatern','LSchild','LKerze','LSeil'),{}); print('GEBAUT',round(time.time()-t0),len(O),sum(len(o.data.polygons) for o in O if o.type=='MESH'),flush=True)
    # ---------------------------------------------------------------- Licht
    def licht(s):
        O=bpy.data.objects; setup(RES,2,'#433d66',.50); rig=(s.held.h.rig,s.v.rig,s.m.rig,s.g.rig); gl=tuple(g.name for g in(s.A,s.B,s.C,s.D,s.R39,s.R40)); fg=[o for o in O if o.type=='MESH' and (o.parent in rig or o.name.startswith(('Vater_','Mila_','Haendler_','Mondklinge','Sonnenklinge','EKette','EEimer'))) or o.name in [g+p for g in gl for p in('Ring','Deckel')]]; ge=[o for o in fg if o.name in('Kopf','Auge_l','Auge_r') or o.name.endswith(('_Kopf','_Auge_l','_Auge_r'))]; hr=[o for o in fg if any(w in o.name for w in('Haar','Bart','Brille','Glas'))]; wn=[o for o in O if o.type=='MESH' and o not in fg]
        s.li={}
        for n,f,r in(('mitte','#ffb060',.25),('regal','#ffa050',.2),('oben','#ffb060',.3),('gold','#ffc24a',.12),('nacht','#8a4af0',.3)): s.li[n]=punktlicht('ELi_'+n,f,r)
        of=_gr('EOhneFig',fg,'EXCLUDE'); L0=sun((38,0,-28),.8,'#7f9be0',name='EMondL'); L5=sun((70,0,25),.50,'#ffb880',name='EAuf'); L5.data.use_shadow=False; L6=sun((-62,0,-20),.9,'#8fa8f0',name='EKanteWelt'); L6.data.use_shadow=False
        for n in('mitte','regal','oben'): s.li[n].light_linking.receiver_collection=of
        for l in(L0,L5,L6): l.light_linking.receiver_collection=of
        L1=sun((50,0,-36),2.75,'#ffd6a4',name='EFigur'); L1.light_linking.receiver_collection=_gr('ENurFig',[o for o in fg if o not in ge],'INCLUDE'); L1.light_linking.blocker_collection=_gr('EOhneWand',wn,'EXCLUDE'); L2=sun((58,0,-24),2.5,'#ffe2c0',name='EGesicht'); L2.light_linking.receiver_collection=_gr('ENurGesicht',ge,'INCLUDE'); L2.light_linking.blocker_collection=_gr('EOhneHaar',wn+hr,'EXCLUDE')
        L3=sun((-62,0,28),2.1,'#9fb4ff',name='EKante'); L3.data.use_shadow=False; L3.light_linking.receiver_collection=_gr('ENurFig2',fg,'INCLUDE'); L1.data.shadow_maximum_resolution=.0016; L2.data.shadow_maximum_resolution=.0012; L0.data.shadow_maximum_resolution=.006; s.li.update(mond=L0,fig=L1,ges=L2,kante=L3,auf=L5); s.li['mitte'].data.shadow_maximum_resolution=.006
        for n in('regal','oben','gold','nacht'): s.li[n].data.use_shadow=False
    def licht_setzen(s,t):
        f=lambda a,b: 1+.05*math.sin(t*a)+.04*math.sin(t*b+1)+.03*math.sin(t*(a+b)); g=an_aus(t,47.35,47.8,55.9,57.0); zu=1-g*(.62+.20*(math.sin(t*23)*math.sin(t*31+1)>.25)); s.dunkel=g; L=s.li; an_=th(t,55.3,56.2)
        L['mitte'].location=(0,1.0,2.6); L['mitte'].data.energy=70*f(11.3,23.)*zu; L['regal'].location=(-.72,2.45,1.95); L['regal'].data.energy=40*f(9.1,19.)*zu; L['oben'].location=(0,1.2,5.5); L['oben'].data.energy=90*f(10.2,21.)*zu*(1-.6*th(t,53.5,55.5))+220*an_
        L['mond'].data.energy=.8+.35*g; L['fig'].data.energy=2.75*(1-.34*g)+.15*an_; L['ges'].data.energy=2.5*(1-.24*g); L['kante'].data.energy=2.1+1.5*g; L['kante'].data.color=hexc('#9fb4ff')[:3] if g<.01 else tuple(a*(1-g)+b*g for a,b in zip(hexc('#9fb4ff')[:3],hexc('#a078ff')[:3]))
        p,e=(0,1,1),0.
        if t<1.2: p,e=s.schl(s.V,'r'),5*(1-th(t,.3,1.2))+10*(1-th(t,-.3,.25))
        elif 21.4<t<23.3: p,e=s.B.mund(),3.*an_aus(t,21.5,21.9,22.9,23.3)
        elif 23.3<t<25: p,e=s.A.mund(),4.*an_aus(t,23.5,23.9,24.5,24.9)
        elif 53.2<t<56.6: z=max(.3,min(8.,(t-53.42)/.112*.44+.4)); p,e=(0,1.2,z),160*an_aus(t,53.4,53.9,55.4,56.5)
        elif 56.9<t<58.6: p,e=(.55,.1,1.5),6*an_aus(t,57.3,57.7,58.0,58.6)
        elif t>64.9: p,e=s.D.mund()+V(0,0,.05),14*th(t,65.1,66.4)
        L['gold'].location=p; L['gold'].data.energy=e; L['nacht'].location=s.mon_kopf(t)+V(0,-.9,-.3); L['nacht'].data.energy=75*mon_da(t)+(6*an_aus(t,44.0,44.5,46.6,47.1) if t<47.2 else 0)
        W=EO.WERT; W['zeit'].outputs[0].default_value=t; W['hell'].outputs[0].default_value=1.-.45*g+.25*math.sin(t*1.3)*.1; W['linse'].outputs[0].default_value=an_*(1.+.06*math.sin(t*9)); W['wasser'].outputs[0].default_value=t
        if 'licht' in s.O: w=g*math.sin(t*3.1); s.O['licht'].setze(t,(.9*w,-.5*g+.3*w,0),1-.35*g)
    def mon_kopf(s,t): k=MON(t); return V(*k[:3])
    # ---------------------------------------------------------------- Stellen am Koerper
    def schl(s,m,q,g=1.): return kp(m,((.082 if q=='l' else -.082),-.050,.104),1.34 if m is s.M else 1.)
    def narbe(s): return kp(s.H,(.036,-.118,.120))
    # ---------------------------------------------------------------- Griffe an den Glaesern
    def unter(s,m,q,G_,dx=0.,dz=0.):
        """Glas steht auf der offenen Hand"""
        def f():
            k=1 if q=='l' else -1; o=G_.M@V(0,0,-.004*m.S+dz); d=o-m.sch(q); d.z=0; d.normalize(); e=Z.cross(d)*k; return (o+e*dx-d*.012,(e+Z*.10).normalized(),d,m.R@V(k*.75,.5,-.8),F4((12,16,10)),(2,4,4))
        return f
    def seit(s,m,q,G_,h=.100,ab=None,dr=.25):
        """Hand liegt seitlich am Glas, Finger greifen herum"""
        def f():
            k=1 if q=='l' else -1; C=G_.M@V(0,0,h); d=C-m.sch(q); d.z=0; d.normalize(); e=Z.cross(d)*k; return (C+e*(ab or .072+.027*m.S),Z,(d-e*dr).normalized(),m.R@V(k*.85,.35,-.7),F4((30,40,24)),(16,20,16))
        return f
    def deckel(s,m,q,G_,auf):
        """flache Hand auf dem Deckel"""
        def f():
            k=1 if q=='l' else -1; R,H=G_.R,G_.H; h=V(0,R*.98,H*.985); M=G_.M@T_(*h)@Matrix.Rotation(rad(-118*auf()),4,'X'); o=M@V(0,-h.y*1.0,.072); d=o-m.sch(q); d.z=0; d.normalize(); return (o,-Z.cross(d)*k,(d+V(0,0,-.10)).normalized(),m.R@V(k*.9,.2,-.5),F4((16,22,14)),(10,12,10))
        return f
    def zupf(s,m,q,ort,ab=.085):
        """Zeigefinger und Daumen halten den Faden"""
        def f():
            k=1 if q=='l' else -1; P=ort(); d=(P-m.sch(q)).normalized(); return (P-d*ab*m.S,(Z+m.R@V(-k*.3,0,0)).normalized(),d,m.R@V(k*.8,.3,-.8),F4((34,40,22),(44,50,30),(50,58,34),(56,64,38)),(26,26,22))
        return f
    def faden1(s,u):
        P=s.schl(s.V,'r'); E=s.A.mund()+V(0,0,-.01); C=P.lerp(E,.45)+V(-.10,-.05,.14); return P*(1-u)**2+C*2*u*(1-u)+E*u*u
    def deck(s,n,t):
        """Deckel offen 0..1"""
        if n=='A': return (1-th(t,1.25,1.60))+an_aus(t,23.42,23.55,24.95,25.2)
        if n=='B': return 1-th(t,23.42,23.55)
        if n=='C': return th(t,43.15,43.55)-th(t,46.96,47.16)+th(t,47.34,47.42)
        return th(t,65.05,65.45)
    def glaeser(s,t,cam):
        a=s.A; fa=.5+.5*th(t,-.3,.95); z=.25+.75*(1-th(t,23.75,24.62)); s.fa=min(fa,z); da=1-.45*th(t,23.8,24.6); zk=.03*math.sin(t*2.)
        a.setze(glas_M('A',t),s.deck('A',t),s.fa,t,cam,da,1+zk,sicht=t<PV); fb=th(t,21.9,23.05); s.B.setze(glas_M('B',t),s.deck('B',t),fb,t+9,cam,th(t,22.3,23.05),1-zk,sicht=t<PV)
        an=an_aus(t,44.45,46.9,999,1000); s.C.setze(glas_M('C',t),s.deck('C',t),an,t*1.6,cam,th(t,46.35,46.8),1.+.5*an_aus(t,47.1,47.35,52.8,53.1)*math.sin(t*29),sicht=t<53.10)
        s.D.setze(glas_M('D',t),s.deck('D',t),.82,t*.8,cam,0,.80+1.2*th(t,64.9,66.4)); s.D.v['staub'].outputs[0].default_value=1-.85*th(t,64.35,65.0)
        for g,k,f in((s.R39,39,0),(s.R40,40,5)): g.setze(T_(*SLOT[k]),0,.25,t+f,cam,.55,.96+zk,sicht=t<PV)
    # ---------------------------------------------------------------- Vater
    def vater_(s,t): s.V.loese(s._vater_,t)
    def _vater_(s,t):
        m=s.V; A=m.arm; an=an_aus; kn=an(t,24.62,25.06,46.95,47.45)+th(t,57.95,58.36); weg=nach(t,-.4,1.2)+nach(t,.55,.9); hell=an(t,23.9,24.15,24.5,24.8); warm=an(t,8.0,8.5,10.0,10.4)+an(t,15.5,16,21,21.5); ab=an(t,10.15,10.95,11.05,11.6); umarm=th(t,58.3,58.5)*(1-th(t,59.95,60.35)); schutz=an(t,48.0,48.5,56.2,57.0)
        fz={'l':((.10,.40,.13+.512),(.16,-1,-.9),-62,4,kn),'r':((-.10,.40,.13+.512),(-.16,-1,-.9),-62,-4,kn)} if kn>0 else None
        m.gang(t,hock=.512*kn+.125*ab+.05*schutz,vor=-5*weg+7*an(t,7.8,8.3,10.,10.3)+28*ab+6*an(t,18.1,18.5,20.8,21.4)-7*hell+8*an(t,25.0,25.3,27.6,28.4)+5*an(t,28.2,28.8,47,47.4)+16*schutz+9*umarm+6*an(t,60.2,60.8,66,67),dreh=-7*weg+5*an(t,1.0,1.4,3.4,3.9)+10*an(t,18.0,18.6,21,21.6),fuss=fz); m.atmen(t,.3,1+.5*an(t,24,24.5,27,28)+.8*schutz)
        Mi=lambda: s.M.auge() if hasattr(s.M,'M') else V(.36,.36,1.05); G_=lambda: s.G.auge() if hasattr(s.G,'M') else V(-.5,.75,1.8); cam=V(.1,-2.0,1.3); E=lambda: eimer_M(t)@V(0,0,.2); mo=lambda: s.mon_kopf(t)
        z=schau(t,[(-1,V(-.10,-1.6,1.05)),(.22,Mi),(3.8,G_),(5.0,cam),(5.9,E),(7.45,Mi),(10.2,E),(11.1,Mi),(12.0,G_),(13.0,Mi),(13.5,V(-1.2,-.6,1.0)),(14.3,Mi),(15.9,G_),(16.9,Mi),(21.7,lambda: s.B.mund()),(23.3,lambda: s.A.mund()),(23.9,V(.1,-1.3,1.9)),(24.55,Mi),(29.6,Mi),(47.35,mo),(48.35,Mi),(48.9,mo),(50.5,Mi),(51.6,mo),(53.25,Mi),(54.6,V(0,.8,4.5)),(57.75,Mi),(58.25,V(.62,-.9,.98)),(60.15,Mi)],.36); m.kopf(z,an=.78,neig=3*ruhe(t,11)*.6+13*an(t,.20,.55,1.7,2.4)-7*an(t,2.4,2.9,3.6,4.0)+6*an(t,18.3,18.8,20.6,21.3)+9*umarm*0,nick=-5*weg-5*hell+3*an(t,18,18.5,21,21.5))
        P=s.P_; G=s.gesten(m,t); k5=F4((34,44,26))
        def henkel():
            M=eimer_M(t); return (M@V(0,0,EH),-(M.to_3x3()@X),(-Z+m.R@V(0,-.12,0)).normalized(),m.R@V(.75,.75,-.35),FAUST,(24,30,34))
        sl=lambda: (kp(m,(-.122,-.070,.092)),m.R@V(-.15,.25,1),m.R@V(.60,.30,.72),m.R@V(-1,.15,-.55),F4((20,26,16)),(12,14,12)); weit=lambda q:P(m,q,((.50 if q=='l' else -.50),-.34+.012*math.sin(t*7),1.34),((.35 if q=='l' else -.35),-.20,1),((.55 if q=='l' else -.55),-1,.20),OFFEN,(6,8,8),((.9 if q=='l' else -.9),.5,-.5)); reck=P(m,'r',(-.12,-.56,1.22),(-.35,-.1,1),(.10,-1,.08),OFFEN,(8,10,10)); herz=P(m,'r',(.035,-.205,1.33),(.25,-.1,1),(.95,-.15,.25),F4((12,16,10)),(8,10,8),(-.8,.1,-.9))
        MM_=rahmen(GM,MM,t)[0]; K_=s.M
        def rk(q):
            def f(): x=(.045,.140,1.06) if q=='r' else (-.05,.135,1.30); k=-1 if q=='r' else 1; W=lambda v: K_.haut('spine_02' if q=='r' else 'spine_03',V(x[0]+v[0]*.1,x[1]+v[1]*.1,x[2]+v[2]*.1))-K_.haut('spine_02' if q=='r' else 'spine_03',V(*x)); return m.punkt(q,K_.haut('spine_02' if q=='r' else 'spine_03',V(*x)),W((0,.05,1)).normalized(),W((k,.05,.22)).normalized(),F4((16,20,12)),(10,12,10),None,True)
            return f
        nah_=lambda q:P(m,q,((.44 if q=='l' else -.44),-.26,1.06),((.2 if q=='l' else -.2),-.2,1),((-.1 if q=='l' else .1),-1,.1),OFFEN,(6,8,8),((.9 if q=='l' else -.9),.4,-.6))
        halt=lambda q:(lambda: m.punkt(q,MM_@(V(.175,.03,1.24) if q=='l' else V(-.175,.03,1.24)),(0,0,1),(m.R@V((-.25 if q=='l' else .25),-1,-.15)).normalized(),F4((24,30,18)),(14,16,14),None,True)); dach=lambda q:P(m,q,((.16 if q=='l' else -.16),-.52,1.40+.01*math.sin(t*17)),((-.9 if q=='l' else .9),-.2,.1),((-.15 if q=='l' else .15),-1,-.25),OFFEN,(8,10,10)); augen=P(m,'r',(-.055,-.175,1.66),(.1,-.1,1),(.85,-.05,.45),F4((20,26,14)),(10,12,10),(-.8,-.2,-.7))
        A('l',t,[(-9,henkel),(11.02,henkel),(11.7,G['lol']),(15.3,G['lol']),(16.0,G['griffl']),(18.0,G['griffl']),(18.6,G['bittel']),(20.4,G['bittel']),(21.3,G['griffl']),(23.7,G['griffl']),(24.2,G['lol']),(24.62,G['lol']),(24.98,weit('l')),(27.6,weit('l')),(29.0,G['lol']),(47.3,G['lol']),(48.1,G['bittel']),(48.6,halt('l')),(53.1,halt('l')),(53.4,dach('l')),(56.3,dach('l')),(57.1,halt('l')),(58.05,nah_('l')),(58.42,rk('l')),(59.95,rk('l')),(60.35,halt('l')),(61.2,G['lol'])])
        A('r',t,[(-9,G['lor']),(.9,G['lor']),(1.45,sl),(2.35,sl),(3.0,G['lor']),(7.7,G['lor']),(8.3,G['bitter']),(9.6,G['bitter']),(10.2,G['lor']),(15.3,G['lor']),(16.0,G['griffr']),(18.0,G['griffr']),(18.6,herz),(20.4,herz),(21.3,G['griffr']),(23.7,G['griffr']),(24.2,G['lor']),(24.62,G['lor']),(24.98,weit('r')),(27.6,weit('r')),(28.5,reck),(29.8,reck),(30.6,herz),(46.9,herz),(47.5,G['lor']),(48.1,G['bitter']),(48.6,halt('r')),(53.1,halt('r')),(53.4,dach('r')),(56.3,dach('r')),(57.1,halt('r')),(58.05,nah_('r')),(58.42,rk('r')),(59.95,rk('r')),(60.35,halt('r')),(61.2,herz)]); m.fertig()
    # ---------------------------------------------------------------- Mila
    def mila_(s,t): s.M.loese(s._mila_,t)
    def _mila_(s,t):
        m=s.M; A=m.arm; an=an_aus; schreck=an(t,.9,1.1,1.9,2.6)+an(t,47.4,47.6,49,50)+an(t,53.1,53.3,56,57); wut=an(t,11.3,11.6,13.3,13.8); mut=an(t,19.6,20.,21.4,21.9); zit=.5*an(t,2.0,2.5,7.5,8.5)+.5*wut+an(t,21.5,21.8,23.0,23.3)+.7*an(t,47.5,48,53,57); umarm=th(t,58.2,58.45)*(1-th(t,59.95,60.3)); duck=an(t,53.15,53.35,56.2,57.2); hock=.05*schreck+.10*duck; rueck=an(t,27.0,27.5,29.2,30.)
        m.gang(t,hock=hock+.02*zit*abs(math.sin(t*14)),vor=-6*schreck*(1-duck)+18*duck+8*wut+5*an(t,2.0,2.4,3.4,3.8)-6*rueck-5*an(t,8.4,8.8,10,10.4)+10*umarm+7*an(t,61.3,61.55,61.75,62.1)+5*an(t,62.3,62.7,64.2,64.7),dreh=2.5*math.sin(t*19)*zit*.35-8*an(t,8.5,8.9,10,10.4)+6*an(t,18.0,18.5,19.7,20.1)); m.atmen(t,1.7,1+.9*zit)
        for q,k in(('l',1),('r',-1)): m.p.rot('clavicle_'+q,Y,-k*(8*zit+9*schreck)*.7)
        Va=lambda: s.V.auge(); G_=lambda: s.G.auge() if hasattr(s.G,'M') else V(-.5,.75,1.8); cam=V(0,-1.9,1.1); E=lambda: eimer_M(t)@V(0,0,.25); mo=lambda: s.mon_kopf(t)
        z=schau(t,[(-1,Va),(3.75,G_),(5.0,Va),(5.9,E),(6.8,G_),(7.6,Va),(8.5,E),(9.7,Va),(11.1,G_),(13.4,lambda: s.B.mund()),(14.6,G_),(15.9,lambda: s.B.mund()),(16.9,G_),(18.15,Va),(19.75,G_),(20.6,lambda: s.B.mund()),(23.25,cam),(24.3,Va),(26.6,V(.5,-1.6,1.0)),(27.1,Va),(29.3,V(-.2,2,1.3)),(30.5,Va),(47.45,mo),(50.4,Va),(51.5,mo),(53.25,V(.5,-.2,.5)),(54.7,V(0,.6,4.)),(56.5,V(.3,.4,3.)),(57.85,Va),(58.3,V(.25,-.9,1.06)),(60.0,lambda: s.D.M@V(0,0,.12)),(62.3,G_),(64.3,lambda: s.D.M@V(0,0,.15)),(65.7,G_)],.30); m.kopf(z,an=.78,neig=4*ruhe(t,21)*.6+3*math.sin(t*19)*zit*.25-7*an(t,18.4,18.9,19.7,20)+8*an(t,27.7,28.1,29.2,29.6)+9*an(t,62.4,62.8,64.2,64.6),nick=-4*schreck+7*an(t,20.5,20.9,21.4,21.9)-9*an(t,21.5,21.8,22.9,23.2)+4*math.sin(t*9)*an(t,9.0,9.2,9.8,10.0)*0)
        if 8.9<t<10.3: m.p.rot('head',Z,11*math.sin((t-8.9)*9.)*an(t,8.9,9.1,9.9,10.2))      # schuettelt den Kopf
        P=s.P_; G=s.gesten(m,t); EL,HA=s.V.w('lowerarm_l'),s.V.w('hand_l')
        aerm=lambda q:(lambda: m.punkt(q,EL.lerp(HA,.62 if q=='l' else .28)+V(.058,-.006,.0),((HA-EL)*-1).normalized(),(V(-1,-.10,.05) if q=='l' else V(-1,.10,.05)),F4((44,56,34)),(20,26,24),None,True)); zg=lambda: m.zeigt('l',s.A.M@V(0,0,.12),.95); brust=G['brustr']; faust=lambda q:P(m,q,((.30 if q=='l' else -.30),-.10,.92+.01*math.sin(t*23)),((.2 if q=='l' else -.2),-1,.15),((-.12 if q=='l' else .12),-.15,-1),FAUST,(24,30,34)); stoss=lambda q:P(m,q,((.12 if q=='l' else -.12),-.50-.03*math.sin((t-9)*9)*an(t,9,9.2,9.8,10),1.24),((-.9 if q=='l' else .9),.1,.1),((.10 if q=='l' else -.10),-.30,1),OFFEN,(8,10,10))
        F_=s.V; ha=lambda q:(lambda: m.punkt(q,F_.haut('spine_03',V((-.19 if q=='l' else .17),.045,(1.24 if q=='l' else 1.42))),F_.R@V(0,.1,1),F_.R@V((.25 if q=='l' else -.25),1,.12),F4((16,20,12)),(10,12,10),m.R@V((.8 if q=='l' else -.8),-.2,-.6),True)); kopfh=lambda q:P(m,q,((.17 if q=='l' else -.17),-.12,1.90),((-.3 if q=='l' else .3),.3,1),((-.6 if q=='l' else .6),.55,.45),F4((20,26,14)),(10,12,10),((.9 if q=='l' else -.9),-.4,-.1)); D_=s.D
        A('l',t,[(-9,aerm('l')),(4.6,aerm('l')),(5.2,G['griffl']),(8.3,G['griffl']),(8.75,stoss('l')),(9.95,stoss('l')),(10.5,G['lol']),(11.2,G['lol']),(11.5,zg),(13.2,zg),(13.8,G['griffl']),(17.9,G['griffl']),(18.5,G['lol']),(19.8,G['lol']),(20.2,faust('l')),(21.3,faust('l')),(22.0,G['lol']),(27.2,G['lol']),(27.7,G['abl']),(29.0,G['abl']),(29.7,G['kinnl']),(47.4,G['kinnl']),(47.7,G['abl']),(48.6,G['kinnl']),(53.1,G['kinnl']),(53.32,kopfh('l')),(56.0,kopfh('l')),(57.0,G['lol']),(57.95,G['lol']),(58.15,G['bittel']),(58.42,ha('l')),(59.95,ha('l')),(60.3,G['lol']),(61.3,G['lol']),(61.9,G['lol']),(62.25,s.unter(m,'l',D_)),(64.62,s.unter(m,'l',D_)),(65.15,G['lol']),(67,G['lol'])])
        A('r',t,[(-9,aerm('r')),(1.7,aerm('r')),(2.1,brust),(3.5,brust),(4.1,aerm('r')),(4.6,aerm('r')),(5.2,G['griffr']),(8.3,G['griffr']),(8.75,stoss('r')),(9.95,stoss('r')),(10.5,G['lor']),(11.2,G['lor']),(11.5,faust('r')),(13.3,faust('r')),(13.9,G['griffr']),(17.9,G['griffr']),(18.5,G['lor']),(19.8,G['lor']),(20.2,faust('r')),(21.3,faust('r')),(22.0,G['lor']),(27.2,G['lor']),(27.7,G['abr']),(29.0,G['abr']),(29.7,G['kinnr']),(47.4,G['kinnr']),(47.7,G['abr']),(48.6,G['kinnr']),(53.1,G['kinnr']),(53.32,kopfh('r')),(56.0,kopfh('r')),(57.0,G['lor']),(57.95,G['lor']),(58.15,G['bitter']),(58.42,ha('r')),(59.95,ha('r')),(60.3,G['lor']),(61.05,G['lor']),(61.42,s.seit(m,'r',D_)),(64.55,s.seit(m,'r',D_)),(65.1,G['lor']),(67,G['lor'])]); m.fertig()
    # ---------------------------------------------------------------- Glashaendler
    def haendler_(s,t): s.G.loese(s._haendler_,t)
    def _haendler_(s,t):
        m=s.G; A=m.arm; an=an_aus; kn=th(t,53.70,54.12); gier=an(t,-9,-8,.95,1.5)+an(t,21.4,21.8,23.0,23.3)+an(t,39.2,39.5,40.5,40.9)+an(t,44,44.5,46.9,47.3); neig=an(t,15.3,15.8,17.9,18.5); pan=an(t,47.35,47.55,53.7,54.0); schlag=nach(t,53.10,.5)*(t>=53.10); zus=th(t,54.0,54.6)*(1-th(t,61.7,62.3)); weich=th(t,64.5,65.3)
        fz={'l':((.10,.40,.13+.512),(.16,-1,-.9),-62,4,kn),'r':((-.10,.40,.13+.512),(-.16,-1,-.9),-62,-4,kn)} if kn>0 else None
        m.gang(t,hock=.512*kn+.05*neig+.06*pan+.03*gier,vor=9*an(t,-9,-8,1.0,1.6)+13*neig-5*an(t,4.0,4.4,5.2,5.6)+5*an(t,5.6,6.0,7.0,7.4)+12*an(t,21.2,21.6,23.0,23.3)+5*an(t,31.,31.3,35.8,36.2)+9*an(t,39.2,39.5,40.4,40.6)-9*pan*(1-an(t,49.7,50.0,51.4,51.7))+15*an(t,49.8,50.05,51.4,51.8)-20*schlag+26*zus*(1-.4*th(t,57,58))+9*an(t,62.5,63,66.5,67),dreh=8*an(t,4.2,4.6,7.0,7.5)-10*an(t,26.0,26.4,28.4,28.9)+6*math.sin(t*23)*pan*.25,fuss=fz); m.atmen(t,2.2,1+.8*pan+.5*zus)
        for q,k in(('l',1),('r',-1)): m.p.rot('clavicle_'+q,Y,-k*(6*an(t,26.0,26.5,28.3,28.8)+10*pan+6*gier+7*zus))
        Mi=lambda: s.M.auge(); Va=lambda: s.V.auge(); H=lambda: s.H.auge() if hasattr(s.H,'M') else V(1.4,3.1,1.4); cam=V(0,-1.9,1.5); mo=lambda: s.mon_kopf(t)
        Mi=lambda: s.M.auge()+V(-.05,-.35,.42)
        z=schau(t,[(-1,lambda: s.schl(s.V,'r').lerp(s.A.mund(),.3)+V(.05,-.35,.12)),(.95,lambda: s.A.M@V(0,0,.1)),(2.2,Mi),(3.9,V(.25,-1.6,1.45)),(5.6,lambda: eimer_M(t)@V(0,-.5,.75)),(6.9,Mi),(8.2,Va),(9.9,Mi),(13.3,V(-.84,1.84,.95)),(14.45,Mi),(17.9,Va),(19.2,Mi),(21.5,lambda: s.schl(s.M,'l').lerp(s.B.mund(),.4)),(23.1,lambda: s.B.M@V(0,0,.1)),(23.75,Va),(25.2,cam),(26.4,Va),(28.1,Mi),(29.3,V(-.7,3.6,1.45)),(31.2,V(-.6,1.5,1.6)),(32.0,lambda: s.B.M@V(0,0,.1)),(32.95,V(-.6,1.5,1.6)),(33.5,V(-.85,3.6,1.42)),(34.0,V(-.6,1.5,1.6)),(34.8,V(-.52,3.6,1.42)),(35.25,V(-.55,1.6,1.5)),(36.5,H),(40.55,V(-.1,3.6,1.4)),(41.4,H),(44.3,lambda: s.C.M@V(0,0,.15)),(46.1,s.narbe),(46.9,lambda: s.C.M@V(0,0,.1)),(47.75,mo),(49.85,H),(52.0,mo),(52.35,H),(53.05,lambda: s.C.M@V(0,0,.1)),(53.45,mo),(54.9,V(-.2,2,.2)),(56.6,V(-.4,1.9,2.6)),(58.2,V(.1,.7,1.0)),(60.5,V(-.3,2.,.1)),(62.0,lambda: s.D.M@V(0,0,.1)),(62.8,Mi),(64.3,lambda: s.D.M@V(0,0,.12))],.30); m.kopf(z,an=.78,neig=3*ruhe(t,31)*.6+10*an(t,4.0,4.5,5.3,5.8)-8*an(t,26,26.5,28.3,28.8)+7*an(t,31.5,32,33.2,33.7)-7*an(t,33.9,34.3,35.5,36)+8*an(t,15.5,16,17.7,18.2)+6*weich,nick=-4*schlag+6*gier*0)
        P=s.P_; G=s.gesten(m,t); u_=lambda: .30+.62*th(t,-.1,.92); fd=s.zupf(m,'l',lambda: s.faden1(u_()),.088); dA=s.deckel(m,'l',s.A,lambda: s.deck('A',t)); fingerhoch=P(m,'l',(.235,-.27,1.70+.01*math.sin(t*8)),(-.35,-.1,1),(-.05,-.15,1),ZEIG,(52,46,38)); hin=P(m,'l',(.24,-.46,1.16),(.55,0,.8),(-.10,-1,-.05),OFFEN,(8,10,10)); schlr=P(m,'l',(.44,-.30,1.24+.02*math.sin(t*6)),(.85,-.2,.35),(.50,-.85,.25),OFFEN,(6,8,8))
        zx=lambda: float(np.interp(t,(33.3,34.35),(-1.10,-.60))); glt=lambda: m.punkt('r',V(zx(),3.415+.012*math.sin((zx()+1.2)*28),1.395),(.1,.15,1),(-.55,1,.05),F4((10,16,10),(16,22,12),(24,32,18),(30,40,22)),(14,16,14),(.3,-.5,-.9),True); tp=lambda: .030*max(nach(t,34.72,.16)*(t<34.9),nach(t,35.04,.16)*(t<35.2),nach(t,35.34,.16)); tap=lambda: m.punkt('r',V(-.480,3.405-.035+tp(),1.40),(.1,.1,1),(-.35,1,.02),ZEIG,(52,46,38),(.3,-.5,-.9),True)
        krib=lambda q:P(m,q,((.12 if q=='l' else -.12),-.36,1.27+.012*math.sin(t*11+(q=='l')*2)),((-.25 if q=='l' else .25),-.2,1),((-.55 if q=='l' else .55),-.8,.35),np.array([(22+20*math.sin(t*17+i*1.5),30+16*math.sin(t*17+i*1.5+.5),18) for i in range(4)],float),(14+8*math.sin(t*15),16,14)); CL=s.seit(m,'l',s.C); dC=s.deckel(m,'r',s.C,lambda: s.deck('C',t)); dD=s.deckel(m,'l',s.D,lambda: s.deck('D',t)); knie=lambda q:P(m,q,((.150 if q=='l' else -.150),-.215,.985),((-.5 if q=='l' else .5),.3,1),((-.15 if q=='l' else .15),-.45,-1),F4((22,28,16)),(12,14,12),((.8 if q=='l' else -.8),.3,-.5)); abw=lambda q: G['schirm'+q]
        A('r',t,[(-9,s.unter(m,'r',s.A)),(28.9,s.unter(m,'r',s.A)),(29.6,s.seit(m,'r',s.A)),(31.13,s.seit(m,'r',s.A)),(31.55,s.seit(m,'r',s.B)),(32.96,s.seit(m,'r',s.B)),(33.28,glt),(34.3,glt),(34.66,tap),(35.6,tap),(36.3,G['lor']),(38.9,G['lor']),(39.35,krib('r')),(40.45,krib('r')),(41.2,G['lor']),(42.7,G['lor']),(43.12,dC),(43.58,dC),(43.95,s.unter(m,'r',s.C)),(46.6,s.unter(m,'r',s.C)),(46.92,dC),(47.18,dC),(47.5,s.unter(m,'r',s.C)),(53.09,s.unter(m,'r',s.C)),(53.28,G['aufr']),(53.9,abw('r')),(55.6,abw('r')),(56.5,knie('r')),(64.1,knie('r')),(64.5,s.unter(m,'r',s.D)),(67,s.unter(m,'r',s.D))])
        A('l',t,[(-9,fd),(.92,fd),(1.24,dA),(1.62,dA),(2.2,G['lol']),(3.7,G['lol']),(4.15,fingerhoch),(5.25,fingerhoch),(5.7,hin),(6.9,hin),(7.6,G['lol']),(13.5,G['lol']),(14.10,s.seit(m,'l',s.B)),(15.0,s.seit(m,'l',s.B)),(15.5,s.unter(m,'l',s.B)),(28.9,s.unter(m,'l',s.B)),(32.02,s.unter(m,'l',s.B)),(32.4,G['lol']),(38.9,G['lol']),(39.35,krib('l')),(40.3,krib('l')),(40.56,CL),(53.09,CL),(53.28,G['aufl']),(53.9,abw('l')),(55.6,abw('l')),(56.5,knie('l')),(64.0,knie('l')),(64.35,s.seit(m,'l',s.D)),(64.85,s.seit(m,'l',s.D)),(65.08,dD),(65.46,dD),(65.9,G['brustl']),(67,G['brustl'])]); m.fertig()
    # ---------------------------------------------------------------- Held
    def held_(s,t): s.H.loese(s._held_,t)
    def _held_(s,t):
        m=s.H; an=an_aus; si=1-th(t,37.15,37.95); zieh=an(t,43.95,44.4,46.7,47.2); wind=an(t,53.1,53.3,55.5,56.2); zur=an(t,60.5,60.8,61.5,62.0); r_=V(math.cos(rad(55)),math.sin(rad(55)),0)*.36*si
        fz={'l':((.20,-.50,.335+m.az),(.45,-1,.3),0,12,si),'r':((-.20,-.42,.335+m.az),(-.45,-1,.3),0,-12,si)} if si>0 else None
        m.gang(t,hock=.335*si+.03*an(t,37.1,37.3,37.5,37.9),vor=13*si*(1-.5*th(t,36.0,36.5))+14*an(t,37.1,37.35,37.6,38.0)-7*zieh-4*wind+4*an(t,41.5,41.8,43.1,43.5)-5*zur,pel=-8*si,dreh=-6*an(t,41.5,41.9,43.2,43.6)+5*an(t,52.0,52.3,53.0,53.2),verl=(r_.x,r_.y,0),fuss=fz); m.atmen(t,0.,1+.5*zieh)
        Mi=lambda: s.M.auge(); Va=lambda: s.V.auge(); G_=lambda: s.G.auge(); mo=lambda: s.mon_kopf(t)
        z=schau(t,[(-1,V(.7,1.9,.2)),(3.,Mi),(5.5,V(.6,1.8,.3)),(11.6,Mi),(14.,V(.6,1.8,.3)),(20.2,Mi),(22.5,V(.6,1.9,.3)),(24.8,Va),(28.2,Mi),(30.5,V(.5,1.9,.25)),(33.4,G_),(36.3,V(-.1,1.,1.2)),(36.9,G_),(42.0,G_),(44.2,lambda: s.C.mund()),(46.2,G_),(47.8,mo),(49.9,G_),(52.9,mo),(56.8,V(.4,.9,1.2)),(60.0,V(.1,1.5,2.8)),(61.7,G_),(63.2,Mi),(65.,G_)],.34); m.kopf(z,an=.76,neig=3*ruhe(t,41)*.6+5*an(t,41.7,42.1,43.2,43.6)-4*an(t,52.2,52.5,53,53.2),nick=5*an(t,37.0,37.1,37.5,37.8)-5*zieh-6*zur)
        P=s.P_; lo=lambda q:(lambda: m.lose(q)); zr_=.045*th(t,36.,36.5); kn=lambda q:P(m,q,((.20 if q=='l' else -.20),-.47+zr_,.905+.25*zr_),((-.45 if q=='l' else .45),.1,1),((-.55 if q=='l' else .55),-1,-.25),F4((30,40,24)),(14,16,14),((.8 if q=='l' else -.8),.2,-.6)); T=s.narbe if hasattr(m,'M') else None; ti=.016*max(nach(t,42.05,.2)*(t<42.3),nach(t,42.5,.2)*(t<42.75),nach(t,42.9,.2))
        ab_=.075*max(0,1-max(an(t,42.02,42.10,42.18,42.36),an(t,42.42,42.50,42.58,42.80),th(t,42.86,42.94))); tipp=P(m,'l',(.060,-.232-ab_,1.445-.45*ab_),(.06,1,.10),(-1,.06,.42),FAUST,(24,30,34),(.85,-.35,-.75))
        faust=lambda q:P(m,q,((.30 if q=='l' else -.30),-.16,.96),((.2 if q=='l' else -.2),-1,.2),((-.12 if q=='l' else .12),-.25,-1),FAUST,(24,30,34)); kl=P(m,'l',(-.145,-.215,1.265),(.10,-.35,1),(-1,.15,.18),F4((26,30,18)),(10,12,10),(.9,-.25,-.6)); kr=P(m,'r',(.135,-.165,1.215),(-.1,-.3,1),(1,.20,.10),F4((26,30,18)),(10,12,10),(-.9,-.25,-.6))
        m.arm('l',t,[(-9,kn('l')),(37.1,kn('l')),(37.9,lo('l')),(41.45,lo('l')),(41.95,tipp),(43.2,tipp),(43.75,lo('l')),(44.2,faust('l')),(46.8,faust('l')),(47.4,lo('l')),(51.55,lo('l')),(52.15,kl),(56.6,kl),(57.3,lo('l'))]); m.arm('r',t,[(-9,kn('r')),(37.1,kn('r')),(37.9,lo('r')),(43.8,lo('r')),(44.2,faust('r')),(46.8,faust('r')),(47.4,lo('r')),(51.5,lo('r')),(52.1,kr),(56.6,kr),(57.3,lo('r'))]); m.fertig(); s.held.h.M=m.M.copy()
    # ---------------------------------------------------------------- Gesichter
    def traene(s,x,y,u,weg_,k=1.,zw=.30):
        """Traene laeuft vom Auge (x,y) die Wange hinab und verschwindet"""
        def f(F):
            if u<=0 or weg_>=1: return
            W=GZ.weich([(x,y),(x*1.06,y-.05*zw/.30),(x*1.02,y-.11*zw/.30),(x*.86,y-.17*zw/.30)],40); m_=max(4,int(40*min(1,u))); w_=[(.0066*(1+.15*math.sin(i*.6))+.0062*math.exp(-((i-m_+4)/3.)**2))*k for i in range(m_)]; F.strich(W[:m_],[q*1.35 for q in w_],'#8fb4cc',.55*(1-weg_)); F.strich(W[:m_],w_,'#eaf7ff',.95*(1-weg_))
        return f
    def nass(s,A,st_):
        def f(F):
            for a_ in(1,-1): F.strich(GZ.weich([(a_*p,q) for p,q in A],24),GZ.anschwell(24,.3,.3,.0090),'#e6f5ff',.85*st_)
        return f
    def vater_gesicht(s,t):
        an=an_aus; of,br=mund('V',t); leer_=an(t,-9,-8,.25,1.)+.45*an(t,1.,1.2,6.5,7.5); frag=an(t,.2,.45,1.5,3.6)+.5*an(t,11.2,11.6,14,15); warm=an(t,7.9,8.4,10.,10.5)+.9*an(t,15.8,16.3,21.2,21.8); hell=an(t,23.85,24.1,24.5,24.8); froh=an(t,24.5,24.75,27.2,28.)+an(t,57.8,58.1,66,67); leid=an(t,28.1,28.6,47.3,47.6); angst=an(t,47.35,47.5,57.3,57.9); zu=max(blinzeln(t,21,((-.5,.9),(23.7,24.8))),.5*an(t,23.75,23.85,23.95,24.05),.92*an(t,58.5,58.7,59.05,59.2),.85*an(t,59.95,60.1,60.9,61.2)); of=max(of,.030*hell,.032*min(1,angst)*(t<50),.016*leer_*(t<.35)); e=.010*warm+.012*froh-.009*leid-.005*angst
        ex=[]; T1=(t-24.9)/1.2 if t<30 else (t-58.55)/1.1; w1=th(t,27.,27.8) if t<30 else th(t,61,61.6); n_=an(t,24.5,24.9,28.5,29.5)+an(t,58.0,58.4,61,61.6)+.8*an(t,29.,29.5,46,47)
        if n_>.02: ex.append(s.nass(((.080,.398),(.146,.384),(.214,.402)),min(1,n_)))
        if T1>0 and w1<1: ex+=[s.traene(.190,.392,T1,w1),s.traene(-.176,.390,T1-.35,w1)]
        s._ges(s.v.gesicht,'g1',dict(o=round(max(.03,(1-zu)*(.95+.22*min(1,angst+hell)-.10*warm-.12*froh-.10*leer_)),2),runter=round(-.25*warm-.25*froh+.15*angst,2),brauehoch=round(.10+.45*frag+.6*hell+.45*min(1,angst)+.25*warm+.3*froh+.25*leid,2),hoch=round(.30*frag+.55*froh+.95*leid+.5*min(1,angst)+.2*warm,2),blick=(round(s._blick(s.V,t,31)[0]*(1-.8*leer_),3),round(.002*ruhe(t*1.3,32),3)),mundart=dict(P=s._mundform(1.,br*(1+.14*warm+.16*froh),e),offen=round(of,3) if of>.004 else 0,rund=.8,zahn=.45)),ex)
    def mila_gesicht(s,t):
        an=an_aus; of,br=mund('M',t); schock=an(t,.55,.9,3.6,4.2)+.4*an(t,-9,-8,.3,.6); weh=an(t,3.3,3.9,11.2,11.5)+an(t,13.3,13.8,19.6,20.2); wut=an(t,11.2,11.5,13.2,13.7); mut=an(t,19.7,20.,21.3,21.6); zieh=an(t,21.4,21.6,22.9,23.2); leer_=an(t,23.0,23.3,26.9,27.3)+.5*an(t,27.,27.4,30,31); angst=an(t,27.0,27.4,29.6,30.5)+an(t,47.4,47.55,57.2,57.8); froh=an(t,57.9,58.15,60.2,60.8); lieb=an(t,62.2,62.6,66.5,67); zu=max(blinzeln(t,22,((.3,1.9),(20.8,23.4),(23.6,24.9))),.96*an(t,20.55,20.85,22.95,23.2),.95*an(t,58.5,58.65,59.7,59.95),.9*an(t,53.15,53.3,54.5,54.8)); of=max(of,.030*max(0,schock-.5)*2,.045*an(t,47.45,47.6,48.6,49.2),.040*an(t,53.15,53.3,54.6,55),.02*zieh); e=-.008*weh-.007*wut-.004*min(1,schock)+.012*froh+.008*lieb; zi=.0016*math.sin(t*25)*min(1,weh+mut+.6*wut)
        ex=[]; n_=an(t,2.6,3.4,23.1,23.8)+an(t,57.9,58.3,60.9,61.6)
        if n_>.02: ex.append(s.nass(((.090,.322),(.155,.304),(.222,.324)),min(1,n_)))
        for a,w,x in((3.9,(7.0,7.8),.200),(5.0,(8.2,9.),-.190),(11.8,(14.6,15.4),.204),(12.3,(15.2,16.),-.196),(20.75,(23.2,23.8),.198),(21.3,(23.3,23.9),-.190),(58.6,(60.6,61.4),.200),(58.9,(60.8,61.6),-.190)):
            u=(t-a)/1.3; w_=th(t,*w)
            if 0<u and w_<1: ex.append(s.traene(x,.312,u,w_,1.1,.26))
        s._ges(s.m.gesicht,'g2',dict(o=round(max(.03,(1-zu)*(.98+.20*min(1,schock+angst)-.10*wut-.08*froh-.06*leer_)),2),runter=round(.75*wut+.25*mut-.2*froh,2),brauehoch=round(.10+.65*min(1,schock+angst)+.35*weh+.3*froh+.25*lieb,2),hoch=round(.95*min(1,weh+zieh)+.6*min(1,schock+angst)+.6*froh+.35*lieb+.5*mut-.3*wut,2),blick=(round(s._blick(s.M,t,41)[0]*(1-.6*leer_),3),round(.0025*ruhe(t*1.3,42),3)),mundart=dict(P=s._mundform(.92,br*(1+.12*froh),e,zi,-.0025*min(1,weh+mut)),offen=round(of,3) if of>.004 else 0,rund=.78,zahn=.35 if wut<.5 else .6)),ex)
    def haendler_gesicht(s,t):
        an=an_aus; of,br=mund('G',t); gier=an(t,-9,-8,1.3,1.8)+an(t,15.2,15.6,17.9,18.4)+an(t,21.4,21.7,23.2,23.6)+an(t,38.9,39.2,41,41.4)+an(t,44.,44.4,46.9,47.2); frech=an(t,3.8,4.1,7.3,8.)+.6*an(t,8.,8.4,13,13.4)+.6*an(t,23.5,24,28.8,29.4)+an(t,31.,31.3,35.7,36.2); ueb=an(t,36.3,36.5,37.6,38.2)+an(t,42.9,43.1,43.6,44); pan=an(t,47.05,47.25,55.4,56.2); schrei=an(t,49.85,50.0,51.4,51.7)+.8*an(t,53.10,53.18,54.0,54.5); klein_=th(t,55.5,56.4)*(1-.4*th(t,65,65.6)); ruehr=th(t,62.6,63.2); zu=max(blinzeln(t,23),.25*frech,.30*klein_*(t<62.3),.55*an(t,65.9,66.2,67,68)); of=max(of,.050*an(t,47.1,47.3,49.4,49.8),.055*schrei,.018*ruehr*(t>64.8)); e=.010*frech+.011*gier-.008*pan-.010*klein_*(1-ruehr)+.008*th(t,65.1,65.6); zi=.0015*math.sin(t*23)*(pan+ruehr)
        ex=[]; n_=an(t,63.4,64.,67,68); T1=(t-64.9)/1.2
        if n_>.02: ex.append(s.nass(((.080,.400),(.146,.388),(.212,.410)),n_))
        if T1>0: ex+=[s.traene(.176,.392,T1,0.),s.traene(-.170,.392,T1-.4,0.)]
        SW=max(0.,min(1.,(t-50.4)/1.2))*(1-th(t,53.0,53.1))
        if SW>0:
            def sw(F): x=-.205-.030*SW; y=.60-.19*SW; F.strich(GZ.weich([(x,y+.035),(x,y+.012),(x,y)],12),[.003,.004,.005,.007,.009,.0105,.012,.0125,.012,.010,.007,.004],'#e9f8ff',.95)
            ex.append(sw)
        s._ges(s.g.gesicht,'g3',dict(o=round(max(.03,(1-zu)*(.92+.16*gier+.34*min(1,pan+ueb)+.05*ruehr)),2),runter=round(.55*gier+.25*frech-.3*ruehr,2),brauehoch=round(.12+.35*frech+.7*min(1,pan+ueb)+.45*ruehr,2),hoch=round(.9*min(1,pan)+.8*klein_+.5*ruehr-.15*gier,2),blick=s._blick(s.G,t,51),mundart=dict(P=s._mundform(1.16,br*(1+.14*frech+.14*gier),e,zi),offen=round(of,3) if of>.004 else 0,rund=.72,zahn=.55)),ex)
    def held_gesicht(s,t):
        an=an_aus; of,br=mund('H',t); hart=an(t,36.9,37.1,41.3,41.8)+.6*an(t,47.6,48,52,52.4); schmerz=an(t,43.95,44.3,46.9,47.3)+.9*an(t,60.85,61.,61.5,62.); dr=an(t,41.5,41.8,43.3,43.7)+an(t,52.1,52.3,53.0,53.3); weich=an(t,24.8,25.5,29,30)+an(t,57.5,58.2,60.2,60.8)+an(t,62.8,63.3,67,68); zu=max(blinzeln(t,24),.75*schmerz*an(t,44.0,44.2,45.0,45.6),.9*an(t,60.9,61.0,61.45,61.8),.30*an(t,-9,-8,2.6,3.2),.12*dr); of=max(of,.022*schmerz); e=.005*dr+.006*weich-.006*schmerz
        k=dict(o=round(max(.03,(1-zu)*(.90-.10*hart-.05*dr)),2),runter=round(.10+.5*min(1,hart)+.7*schmerz-.35*weich,2),brauehoch=round(.10+.25*weich+.25*dr,2),hoch=round(.5*weich+.1,2),blick=s._blick(s.H,t,61),mundart=dict(P=s._mundform(1.,br,e),offen=round(of*.95,3) if of>.004 else 0,rund=.72,zahn=.80 if schmerz>.3 else .4)); NA.EXTRA[:]=[]; q=repr(sorted(k.items()))
        if q!=getattr(s,'hg_',None): s.hg_=q; NA.gesicht(s.held.wahl['g'],luecke=False,**k)
    # ---------------------------------------------------------------- Wirkung
    def wirkung(s):
        s.g1=None; s.GA=[Schweif('EGoldA',GOLDF,80),Schweif('EGoldB',GOLDF,80)]; s.GB=[Schweif('EGoldC',GOLDF,80),Schweif('EGoldD',GOLDF,80)]; s.NA_=[Schweif('ENachtA',NACHT,80),Schweif('ENachtB',NACHT,80),Schweif('ENachtC',NACHT,80)]; s.go=kern_baelle('EFunkel',leuchtstoff('EFunkelM','#ffd25a',2.2),26,5,.05); s.nk=kern_baelle('ENachtball',staub_stoff('ENachtM','#7a44c8','#241040','#0a0514',.955,1.5),44,3,.05)
        s.s1=Stern_('EStern',(('#ff9a2a',1.3),('#ffd25a',1.8),('#fffbe6',2.4))); s.s2=Stern_('ESternB',(('#ff9a2a',1.3),('#ffd25a',1.8),('#fffbe6',2.4))); s.s3=Stern_('ESternN',(('#3a1466',1.1),('#a05cf0',1.5),('#ffffff',2.2))); s.fk=Splitter('EFunk','#ffe9a0',[],2,26); s.fn=Splitter('EFunkN','#b070ff',[],2,26); [setattr(n_.inputs[1],'default_value',.99) for S_ in(s.fk,s.fn) for o_ in S_.O for n_ in o_.o.data.materials[0].node_tree.nodes if n_.bl_idname=='ShaderNodeOutputAOV']; s.kr=Ring('EKreis','#c090ff',1.3); s.kg=Ring('EKreisG','#ffe08a',1.5)
        st_=staub_stoff('EStaubM','#d8c0a4','#9a7c78','#5a4560',.95,2.6); s.st=Strom('EStaub',st_,60,-.3,1)
        for z,x,y,n,v,g in((54.05,-.80,2.45,18,1.3,.12),(24.98,-.44,.48,8,.8,.07),(58.30,.40,.42,8,.8,.07),(11.02,.06,.15,7,.7,.05)): s.st.stoss(z,(x,y,.05),n,v,g,.9,.25,1.,.25)
        # Scherben und Lichter aller Glaeser, Ring fuer Ring
        q=np.random.RandomState(7); J=[(c[0],c[1],c[2],r,h,zerplatzt(k,j)+q.uniform(0,.04)) for c,r,h,k,j,_ in EO.GL]+[(*SLOT[k],.072,.235,PV+.03*i) for i,k in enumerate((39,40,41,42))]; s.J=np.array(J); n=len(J); N5=5; E=[]
        for x,y,z,r,h,z0 in J:
            a=math.atan2(y-CY,x)
            for _ in range(N5): w=a+math.pi+q.uniform(-1.1,1.1); v=q.uniform(.4,2.0); E.append((z0,x+q.uniform(-r,r),y+q.uniform(-r,r),z+h*q.uniform(.1,.9),math.cos(w)*v,math.sin(w)*v,q.uniform(-.3,1.7),q.uniform(.012,.034),q.uniform(.006,.016),q.uniform(0,6.28),q.uniform(-16,16)))
        for _ in range(120): a=q.uniform(0,6.28); v=q.uniform(.6,3.4); E.append((53.10,.13+.07*math.cos(a),2.46+.07*math.sin(a),1.20+q.uniform(.02,.2),math.cos(a)*v,math.sin(a)*v,q.uniform(-.4,2.6),q.uniform(.014,.042),q.uniform(.008,.020),q.uniform(0,6.28),q.uniform(-16,16)))
        s.E=np.array(E); N=len(E); m=mat_new('ESplitterM'); nn=NT(m.node_tree); lw=nn.add('ShaderNodeNewGeometry').outputs['Normal']; x,y,z=nn.add('ShaderNodeSeparateXYZ',i={0:lw}).outputs; e=nn.add('ShaderNodeEmission',i={'Color':nn.mix(nn.step(nn.math('ABSOLUTE',nn.math('ADD',x,nn.math('MULTIPLY',z,.6))),.50,.54,0,1),hexc('#5a78b0'),hexc('#f2faff')),'Strength':1.15}); nn.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); a=nn.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.46; s.tr=mesh_ob('ESplitter',[(0,0,-90)]*(N*3),[(i*3,i*3+1,i*3+2) for i in range(N)]); s.tr.data.materials.append(m); s.tr.visible_shadow=False
        s.ph=q.uniform(0,6.28,n); s.q1=q.uniform(0,1,n); s.q2=q.uniform(0,1,n); s.SL=[]
        for j,(c,w) in enumerate(GOLDF): o=mesh_ob(f'ELichter{j}',[(0,0,-90)]*(n*9),[(i*9,i*9+1+k,i*9+1+(k+1)%8) for i in range(n) for k in range(8)]); o.data.materials.append(leuchtstoff(f'ELichter{j}M',c,w*1.05)); o.visible_shadow=False; s.SL.append(o)
        s.sw=mesh_ob('ELichtschweif',[(0,0,-90)]*(n*3),[(i*3,i*3+1,i*3+2) for i in range(n)]); s.sw.data.materials.append(leuchtstoff('ELichtschweifM','#ffb23a',1.3)); s.sw.visible_shadow=False
    def flug(s,t):
        """Ort der freien Lichter: erst aus dem Regal zur Mitte, dann als Wirbel zur Kuppel hinaus"""
        J=s.J; u=np.maximum(0,t-J[:,5]); a=np.arctan2(J[:,1]-CY,J[:,0]); r0=np.hypot(J[:,0],J[:,1]-CY); z0=J[:,2]+J[:,4]*.5; f=np.clip(u/.9,0,1); f=f*f*(3-2*f); z=z0+.10*np.sin(u*6+s.ph)+.35*u+.5*(3.0+1.2*s.q2)*u*u; hoch=np.clip((z-5.)/3.4,0,1); r=(r0*(1-f)+(1.15+1.15*s.q1)*f)*(1-.82*hoch**1.5); w=a+(.9+.7*s.q2)*u*(1+.5*u); return np.stack([r*np.cos(w),CY+r*np.sin(w),z],1),u
    def faden(s,S,f_,a,b,r,cam,t,form=None,wob=1.,zahl=(4,6)):
        """Faden zwischen den Anteilen a (hinten) und b (vorn) auf der Bahn f_"""
        if b-a<.02: [q.aus() for q in S]; return
        fo=form or (lambda q: np.clip(q*6,.0,1)**.55*np.clip((1-q)*5,0,1)**.55)
        for i,S_ in enumerate(S):
            ph=i*2.1+.4
            def win(u): w_=u*12-t*7+ph; k=min(1,u*6)*min(1,(1-u)*6); return f_(u)+V(math.cos(w_),.5*math.sin(w_),.6*math.sin(w_))*r*(1.15 if i else .35)*k*wob
            S_.setze([win(a+(b-a)*q) for q in np.linspace(1,0,60)],r*(1.,.55,.5)[i],cam,t+ph,.10,.004,zahl,5.,fo)
    def bahn(s,P,E,bogen,wel=.05):
        def f(t): return lambda u: P*(1-u)**2+(P.lerp(E,.5)+bogen)*2*u*(1-u)+E*u*u+V(.9*math.sin(u*9-t*6),.5*math.cos(u*8-t*5),.9*math.sin(u*11-t*7+1))*wel*math.sin(math.pi*u)
        return f
    def wirkung_setzen(s,t,cam):
        L_=[]; A=B=N_=False; s.kr.aus(); s.kg.aus(); st1=st2=st3=None
        def stern(P,r,w=0.): return (Vector(P),r,w)
        if t<F1[3]:      # Vaters Erinnerung laeuft ins Glas
            v,h=huellen(t,*F1); s.faden(s.GA,s.faden1,h,v,.030,cam,t,lambda q: np.clip((1-q)*14+.35*(h<=0),0,1)**.5*np.clip(q*6,0,1)**.5,.6); A=True; st1=stern(s.faden1(h),(.20+.03*math.sin(t*21)+1.5*(1-th(t,-.5,.06)))*(1-.45*h),t*30); st2=stern(s.A.mund(),.07+.015*math.sin(t*17),-t*40)
            for i in range(16): u=(i/16+t*.9)%1; P=s.faden1(h+(1-h)*u); w_=i*2.4+t*4; L_.append((P+V(math.cos(w_),.5*math.sin(w_*1.3),math.sin(w_))*(.045+.03*(i%3)),.004+.003*(i%4)/3))
        if F2[0]<=t<F2[3]:
            P=s.schl(s.M,'l'); E=s.B.mund(); f_=s.bahn(P,E,V(.0,-.10,.16),.022)(t); v,h=huellen(t,*F2); s.faden(s.GA,f_,h,v,.024,cam,t,None,.7); A=True; st1=stern(f_(h),.12+.02*math.sin(t*19),t*30); st2=stern(E,(.06+.015*math.sin(t*17))*(v>=1),-t*40)
            for i in range(14): u=(i/14+t*.9)%1; w_=i*2.4+t*4; L_.append((f_(h+(v-h)*u)+V(math.cos(w_),.5*math.sin(w_*1.3),math.sin(w_))*(.040+.025*(i%3)),.004+.003*(i%4)/3))
        if F3[0]<=t<F3[3]+.3:
            P=s.A.mund(); E=s.schl(s.V,'l'); f_=s.bahn(P,E,V(.10,-.06,.16),.02)(t); v,h=huellen(t,*F3)
            if t<F3[3]: s.faden(s.GA,f_,h,v,.028,cam,t,None,.7); A=True
            st1=stern(E,.24*an_aus(t,23.95,24.1,24.5,24.95)*(1+.1*math.sin(t*23)),t*30)
            for i in range(14): u=(i/14+t*1.1)%1; w_=i*2.4+t*4; L_.append((f_(h+(v-h)*u)+V(math.cos(w_),.5*math.sin(w_*1.3),math.sin(w_))*(.045+.03*(i%3)),(.004+.003*(i%4)/3)*(t<F3[3])))
        if 23.42<=t<23.75: u=(t-23.42)/.33; st2=stern(s.A.M.translation.lerp(s.B.M.translation,.5)+V(0,-.05,.10),.34*math.sin(math.pi*min(1,u*1.2+.15))**.7 if u<.72 else .0,t*90)
        if F45[0]<=t<F45[3]+.35:      # Erinnerungen kommen heim
            v,h=huellen(t,*F45)
            for S,Q,E,bo,pl in((s.GA,V(-.35,1.35,4.6),s.schl(s.V,'r'),V(-.25,-.55,-.3),0),(s.GB,V(.45,1.15,4.9),s.schl(s.M,'l'),V(.35,-.70,-.5),1)):
                f_=s.bahn(Q,E,bo,.07)(t+pl)
                if t<F45[3]: s.faden(S,f_,h,v,.038,cam,t+pl,None,1.2)
                for i in range(9): u=(i/9+t*1.3)%1; w_=i*2.4+t*4; L_.append((f_(h+(v-h)*u)+V(math.cos(w_),.5*math.sin(w_*1.3),math.sin(w_))*(.07+.04*(i%3)),(.006+.004*(i%4)/3)*(t<F45[3])))
                r_=.34*an_aus(t,57.68,57.8,58.05,58.36)*(1+.1*math.sin(t*23))
                if pl: st2=stern(E,r_,-t*30)
                else: st1=stern(E,r_,t*30)
            A=B=t<F45[3]
        if not A: [q.aus() for q in s.GA]
        if not B: [q.aus() for q in s.GB]
        # die schlimmste Erinnerung des Helden
        R_=[]; fo=lambda q: np.clip(q*6,0,1)**.55*np.clip((1-q)*9+.30,0,1)**.5
        if F6[0]<=t<F6[3]:
            P=s.narbe(); E=s.C.mund(); f_=s.bahn(P,E,V(-.02,-.14,.26),.030)(t); v,h=huellen(t,*F6); s.faden(s.NA_,f_,h,v,.050,cam,t,fo,1.); N_=True; st3=stern(f_(h),.13+.03*math.sin(t*27),t*30)
            for i in range(20): u=(i/20+t*.55)%1; w_=i*2.4+t*3; R_.append((f_(h+(v-h)*u)+V(math.cos(w_),.5*math.sin(w_*1.3),math.sin(w_))*(.06+.03*(i%3)),.016+.010*(i%3),.35+.2*(i%3)))
        if F7[0]<=t<F7[3]:
            P=V(.05,1.7,4.4); E=s.narbe(); f_=s.bahn(P,E,V(.1,-.55,-.2),.06)(t); v,h=huellen(t,*F7); s.faden(s.NA_,f_,h,v,.050,cam,t,fo,1.2); N_=True; st3=stern(E,.16*th(v,.9,1)*(1+.2*math.sin(t*27)),t*30)
            for i in range(14): u=(i/14+t*.8)%1; w_=i*2.4+t*3; R_.append((f_(h+(v-h)*u)+V(math.cos(w_),.5*math.sin(w_*1.3),math.sin(w_))*(.07+.03*(i%3)),.018+.010*(i%3),.35+.2*(i%3)))
        if not N_: [q.aus() for q in s.NA_]
        # der Schatten
        if s.mo:
            da=mon_da(t) if 47.3<t<58 else 0.; s.mo.zeig(da>.02)
            if da>.02:
                k=.170*(.10+.90*th(t,47.35,48.75)); z=MON(t); B_=glas_M('C',min(t,53.09)).translation+V(0,0,.20)
                if t>53.1: B_=B_.lerp(V(*z[:3])+V(.5,.5,-1.6),th(t,53.1,53.9))
                s.mo.stelle2(z[:3],(float(z[3])+1.2*math.sin(t*23)*an_aus(t,53.1,53.2,55,55.4),float(z[4]),float(z[5])),float(MAUL(t)[0]),B_,k,da*(1-.25*(.5+.5*math.sin(t*7))*.3),t); C=s.mo.C
                for i in range(44): j=int((i/44+t*.10)%1*(len(C)-1)); w_=i*2.399+t*1.7; r_=(.10+.34*(1-j/len(C)))*k/.17; R_.append((Vector(C[j])+V(math.cos(w_),math.sin(w_),.4*math.sin(w_*1.7))*r_,(.05+.09*(i%4)/3)*(1-.6*j/len(C))*k/.17*da,.30+.25*(i%3)))
        s.nk.setze(R_[:44]); s.go.setze(L_[:26])
        # Ringe, Funken
        for P,z,r0,f in((s.C.M.translation+V(0,0,.12),47.36,.9,s.kr),(s.C.M.translation+V(0,0,.12) if t<53.2 else V(.13,2.46,1.3),53.10,1.1,s.kr),(s.A.M.translation.lerp(s.B.M.translation,.5)+V(0,-.05,.1),23.43,.5,s.kg),(s.M.auge() if hasattr(s.M,'M') else V(0,0,0),57.78,.55,s.kg)):
            u=((s.tf if 53<t<53.5 else t)-z)/.40
            if 0<u<1: bl=(cam-P).normalized(); f.setze(T_(*(P+bl*.15))@bl.to_track_quat('Y','Z').to_matrix().to_4x4(),r0*(.15+.85*(1-(1-u)**2.5)),.10*r0*(1-u)**1.3,.05,t)
        s.fk.E=[(23.42,s.A.M.translation.lerp(s.B.M.translation,.5)+V(0,-.05,.10),.55,.35,.075),(57.78,V(.5,.80,1.25),.75,.45,.075),(65.42,s.D.mund(),.5,.45,.075),(65.9,s.D.mund(),.8,.6,.065)]; s.fk.setze(t,cam); s.fn.E=[(47.36,V(.10,2.48,1.45),1.2,.4,.06),(61.45,s.narbe(),.6,.35,.07)]; s.fn.setze(t,cam); s.st.setze(t,cam)
        if t>65.05: u=t-65.05; st1=stern(s.D.mund()+V(0,-.02,.03),.10+.16*u+.95*max(0,u-.45)**2.2,t*22); [L_.append(0) for _ in ()]
        for S,x in((s.s1,st1),(s.s2,st2),(s.s3,st3)):
            if x and x[1]>.004: S.setze(x[0],x[1],cam,x[2])
            else: S.aus()
        # Glaeser platzen Ring fuer Ring, Lichter steigen auf
        for (k,j),(g,b) in s.O.get('felder',{}).items():
            w=t>=zerplatzt(k,j); 
            if g.hide_render!=w: g.hide_render=g.hide_viewport=w; b.hide_render=b.hide_viewport=not w
        N=len(s.E); V_=np.full((N,3,3),-90.); n=len(s.J)
        if 53.05<t<66.6:
            e=s.E; u=t-e[:,0]; m_=u>0; zb=e[:,3]+e[:,6]*u-4.905*u*u; tb=(e[:,6]+np.sqrt(np.maximum(0,e[:,6]**2+19.62*(e[:,3]-.008))))/9.81; lie=u>tb; w=np.minimum(u,tb); z=np.where(lie,.008,zb); rr=w; x=e[:,1]+e[:,4]*rr; y=e[:,2]+e[:,5]*rr; a=e[:,9]+e[:,10]*w; ca,sa=np.cos(a),np.sin(a); d=np.stack([ca,.5*sa,np.where(lie,0,sa)],1)*e[:,7:8]; f=np.stack([-sa*.6,ca,np.where(lie,0,.8*ca)],1)*e[:,8:9]; p=np.stack([x,y,z],1); nah=np.linalg.norm(p-np.array(cam),axis=1)>.45; m_&=nah; V_[m_]=np.stack([p-d-f,p+d-f*.3,p+f*1.4],1)[m_]
        netz(s.tr,V_.reshape(-1,3)); L3=[np.full((n,9,3),-90.) for _ in range(3)]; W3=np.full((n,3,3),-90.)
        if 53.4<t<58.5:
            p,u=s.flug(t); p0,_=s.flug(t-.11); c=np.array(cam); d=p-c; D_=np.linalg.norm(d,axis=1); m_=(u>0)&(p[:,2]<8.9)&(D_>.5); nn=d/D_[:,None]; xa=np.cross(np.array((0,0,1.)),nn); xa/=np.linalg.norm(xa,axis=1)[:,None]+1e-9; ya=np.cross(nn,xa); r=(.050+.035*s.q1)*np.minimum(1,u/.10)*(1+.25*np.sin(t*15+s.ph))*np.minimum(1,D_/1.6)*(1+.10*np.maximum(0,D_-2))
            for j in range(3):
                q=p-nn*(.01+.008*j); L3[j][:,0]=q
                for i in range(8): w=rad(45*i)+.6*s.ph; rr=(r*(1. if i%2==0 else .34)*(1.,.72,.44)[j])[:,None]; L3[j][:,1+i]=q+(xa*np.cos(w)[:,None]+ya*np.sin(w)[:,None])*rr
                L3[j][~m_]=-90.
            tl=p0-p; si=np.cross(tl,nn); si/=np.linalg.norm(si,axis=1)[:,None]+1e-9; W3=np.stack([p+si*(r*.42)[:,None],p-si*(r*.42)[:,None],p0],1); W3[~(m_&(u>.10))]=-90.
        for o,q in zip(s.SL,L3): netz(o,q.reshape(-1,3))
        netz(s.sw,W3.reshape(-1,3))
    # ---------------------------------------------------------------- alles
    def setze(s,T):
        t=min(st(T),DAUER-1e-4); s.cam=stell_kamera(t); s.tf=spiel(t); t=lupe(s.tf); s.t=t
        for f in(s.H,s.V,s.M,s.G):
            if not hasattr(f,'M'): f.gang(t)
        s.glaeser(t,s.cam); s.vater_(t); s.mila_(t)
        if 58.<t<60.6: s.vater_(t); s.mila_(t)      # Umarmung: seine Haende liegen auf ihrem Ruecken
        s.haendler_(t); s.held_(t); s.vater_gesicht(t); s.mila_gesicht(t); s.haendler_gesicht(t); s.held_gesicht(t)
        if 'eimer' in s.O: eimer_setze(s.O['eimer'],eimer_M(t),eimer_kipp(t) if t>11.2 else 0.)
        g=an_aus(t,47.35,47.8,56,57)
        for i,l in enumerate(s.O.get('laternen',())): l.rotation_euler=(rad(2.2*math.sin(t*1.6+i)+9*g*math.sin(t*4.1+i)),rad(2.*math.sin(t*1.3+i*2)+7*g*math.sin(t*3.3+i*2)),0)
        s.licht_setzen(t); s.wirkung_setzen(t,s.cam)
    def reich(s,a=0,b=None,d=.1):
        R=[]
        for t in np.arange(a,b or SPRUNG-.1,d):
            t=float(t); s.glaeser(t,V(0,-1,1.2)); s.vater_(t); s.mila_(t); s.haendler_(t); s.held_(t)
            for n,f in(('H',s.H),('V',s.V),('M',s.M),('G',s.G)):
                for q,v in f.kurz.items():
                    if v>.014: R.append((n+q,round(t,1),int(v*1000)))
        return '\n'.join(n+': '+' '.join(f'{t}:{f}' for m_,t,f in R if m_==n) for n in sorted({r[0] for r in R}))
FA={'EBoden':(.45,.38,.36),'EWand':(.40,.36,.42),'ERegal':(.48,.34,.30),'EGlas_':(.95,.72,.34),'EBruch':(.55,.62,.75),'ETreppe':(.52,.42,.40),'EVitrine':(.52,.36,.30),'ETheke':(.52,.36,.30),'ETisch':(.60,.42,.32),'ESchild':(.85,.75,.55),'EEimer':(.62,.42,.28),'EEimerWasser':(.3,.65,.9),'EEimerBuegel':(.35,.37,.42),'Vater_':(.76,.42,.30),'Vater_Haut':(.93,.74,.6),'Vater_Kopf':(.93,.74,.6),'Vater_Haare':(.42,.26,.22),'Vater_Hose':(.34,.33,.42),'Vater_Weste':(.38,.36,.30),'Vater_Schal':(.93,.72,.24),'Vater_Stiefel':(.36,.26,.24),'Mila_':(.98,.94,.86),'Mila_Haut':(.96,.79,.66),'Mila_Kopf':(.96,.79,.66),'Mila_Haare':(.42,.26,.22),'Mila_Kleid':(.32,.58,.82),'Mila_Weste':(.32,.58,.82),'Mila_Schal':(.93,.72,.24),'Mila_Hose':(.42,.32,.42),'Mila_Stiefel':(.62,.30,.25),'Haendler_':(.16,.42,.38),'Haendler_Haut':(.90,.82,.76),'Haendler_Kopf':(.90,.82,.76),'Haendler_Haare':(.20,.28,.30),'Haendler_Hose':(.24,.22,.32),'Haendler_Brille':(.9,.7,.3),'Haendler_Glas':(1.,.95,.7),'Haendler_Licht':(1.,.8,.3),'Koerper':(.85,.66,.5),'Kopf':(.85,.66,.5),'Haare':(.12,.11,.16),'Bart':(.12,.11,.16),'Mondklinge':(.55,.6,.8),'Sonnenklinge':(.95,.5,.15),'Sonnenkern':(1.,.8,.3),'EKette':(.45,.48,.55),'EGold':(1.,.85,.3),'EFunk':(1.,.9,.5),'EStern':(1.,.93,.55),'ESternN':(.7,.4,1.),'ENacht':(.16,.06,.30),'EMon_':(.14,.08,.26),'ELicht':(1.,.86,.35),'ESplitter':(.8,.9,1.),'EAInhalt':(1.,.72,.25),'EBInhalt':(1.,.72,.25),'EDInhalt':(1.,.72,.25),'EEInhalt':(1.,.72,.25),'EFInhalt':(1.,.72,.25),'ECInhalt':(.12,.05,.2),'ECBild':(.8,.2,.3),'EAKlar':(.8,.88,1.),'EStaub':(.75,.65,.55)}
kern.ein('e',TEXT,DAUER,st,LANG,Film,stell_kamera,FA,(.16,.16,.30),('EGold','ENacht','EFunk','EStern','ELicht','EMon_','ESplitter','EStaub','EKreis','EGlas_','EBruch'),(),('EOhneWand','EOhneHaar'))
if __name__=='__main__': kern.start()
