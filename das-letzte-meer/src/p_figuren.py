"""Film „Kein MONSTER frisst sie“: die Putzerin (blauer Bob mit schwarzem Streif, gelbes Halstuch, weisse Schuerze, gelbe Stiefel), die Falsche (gleich angezogen, schmale Augen, geschlossene Lippen) und die Falsche ohne Maske (Hauer unten, Kiemen, Fischaugen). Dazu die Riesenzahnbuerste"""
from e_figuren import *
import kopf as KO; import e_figuren as EF; from s_figuren import _n,_eigen,_mb
BLAU=('#2f9be0','#1c4f9c','#14205a','#a8e6ff','#141026')
def f_putz(f):
    """runder blauer Bob; vorn links ein breiter schwarzer Streif wie beim Putzerfisch, hinten herum noch einer"""
    K=(176,66)
    for el,n,L in((-8,9,.34),(6,11,.44),(22,11,.56),(38,10,.68),(52,9,.78)): f.reihe(el,92,268,n,(.10,1,0),L,.170,(0,-.06,-1.25),seg=15,auf=.010,ab=.032,flach=.34,jit=.015,tip=5,zacken=0,ton=1.0 if el==22 else 0.)
    for q in(1,-1):
        for el,L in((20,.50),(36,.66),(52,.80)): f.reihe(el,q*66,q*92,3,(.14,1,0),L,.155,(-q*.16,-.06,-1.3),seg=15,auf=.014,ab=.040,flach=.34,jit=.015,tip=4,zacken=0,ton=1.0 if el==36 else 0.)
    for i,az in enumerate(np.linspace(-62,62,13)): f.str(az*1.08,76,(.02+.10*sn(az),1,-.02),.585+.15*(az/60)**2+.022*math.cos(i*2.3+1),.145,(sn(az)*.12,-.02,-1.0),auf=.032,ab=.048,seg=18,jit=.010,tip=3.2,flach=.32,kleb=.80,zacken=0,ton=1.0 if i in(9,10) else 0.)
    for az in range(-170,180,20): zug(f,az,44 if abs(az)>70 else 62,K,.13,hoch=.030,auf=.040,ab=.046,flach=.30,zacken=0,tip=6,ton=1.0 if az in(30,50) else 0.)
    for az,d in((-10,-.25),(25,.2),(170,.1)): f.str(az,80,vv_(d,-.15 if abs(az)<90 else .3,1.),.20,.050,(d*1.2,0,-.5),auf=.03,ab=.10,seg=10,zacken=0,tip=2.2)
FR.STIL.update(putz=f_putz); FR.GLANZ.update(putz=.7)
import l_figuren as LF; import copy; _r=random.Random(21)
PUTZ=copy.deepcopy(MILA); PUTZ.update(nr=901,name='Putz',stil='putz',seed=11,haar=BLAU,kappe='#1c4f9c',haut=('#f7cba6','#cc8470','#6e3a50'))
PUTZ['auge'].update(farbe=('#0c3a6a','#2fa8ea','#d0f6ff')); PUTZ['braue'].update(farbe='#1a2f66')
FALS=copy.deepcopy(PUTZ); FALS.update(nr=902,name='Fals')                       # auf den ersten Blick gleich: etwas blasser, Augenringe, Blick schmaler
FALS['haut']=('#efc4ac','#b87a80','#5c3458')
FALS['vorher']=[FI.flaechen([[(.066,.330),(.110,.314),(.170,.314),(.228,.334),(.212,.292),(.160,.276),(.100,.288)]],'#8a5a8e',.46,True,None,.008)]+list(PUTZ['vorher'][2:])
FISC=copy.deepcopy(FALS); FISC.update(nr=903,name='Fisc',haut=('#a9d6dc','#5a86ae','#2c3568'))
FISC['auge'].update(farbe=('#7a5a00','#ffd21f','#fff6b0'),pupille=.20,hu=.088,iris=(.062,.083)); FISC['braue'].update(farbe='#1a2f66')
FISC['vorher']=[FI.flaechen([[(.066,.336),(.110,.314),(.170,.314),(.232,.338),(.214,.280),(.160,.262),(.100,.280)]],'#4a3a86',.72,True,None,.008)]+[FI.flaechen([[(.166,.110+.046*k),(.184,.142+.046*k),(.222,.160+.046*k),(.216,.138+.046*k),(.188,.118+.046*k)] for k in range(3)],'#d02a4c',1.,True,None,.0020)]+[FI.flaechen([[(s_*_r.uniform(.05,.25)+a*q_,z+b*q_) for a,b in((0,.010),(.008,.002),(0,-.010),(-.008,.002))] for s_ in(1,-1) for z in np.linspace(.20,.56,13) for q_ in(_r.uniform(.5,1.1),)],'#e8fbff',.45,False,None,.0012)]
KL_P=dict(aermel=('#fdf6e6','#c0b0bc','#665a78'),weste=('#2f7fd0','#1e3f86','#121c4a'),hose=('#2b4a8e','#1b2856','#0e1430'),stiefel=('#ffcf2e','#c07a20','#5c3018'),binde=('#fdf6e6','#c0b0bc','#665a78'),saum=.62)
import anime_kopf as _AK; from kopf import augen_platte as _ap_alt
def _ap_tief(S,q,nx=40,nz=34,tief=.006):
    """Augapfel-Platte fuer grosse Kinderaugen: reicht weit genug nach unten und oben und liegt dicht hinter der Haut, sonst sieht man unter dem Auge ins Leere"""
    V=[];F=[]
    for j in range(nz+1):
        for i in range(nx+1):
            x=.030+.232*i/nx; z=.272+.262*j/nz; p=S.vorn(q*x,z); m=S.vorn(q*.145,.400); y=(p.y*.80+m.y*.20) if p else m.y; V.append((q*x,max(y,p.y if p else y)+tief,z))
    for j in range(nz):
        for i in range(nx): a=j*(nx+1)+i; f=(a,a+1,a+nx+2,a+nx+1); F.append(f if q>0 else f[::-1])
    return V,F
TUCH=('#ffcf2e','#c07a24','#5a2c24')
def _kind(name,F,kl=KL_P):
    DF.make_body=kindkoerper
    try: _AK.augen_platte=_ap_tief; m=_eigen(Mensch(name,F,kl,dict(gender=0.,weight=.47,muscle=.32,height=.6,age=.17,cupsize=.05,firmness=.5),{'hands/*-hand-scale-incr':.0001}))
    finally: DF.make_body=_mb; _AK.augen_platte=_ap_alt
    weg_teile(m,'Binde','Wickel','Ohren'); schal(m,TUCH,1.580,(.100,.098),.026,2,8); rock(m,'Rock',kl['weste'],1.12,.60,.100,9,.09,saumfarbe=('#ffcf2e',.89,.95),dreck='#1e3f86'); LF.halbschuerze(m,('#fffaf0','#bdb0c4','#6a5f84'),56,.84); m.mass=.66; KopfGroesse(m.p,1.42); return m
def putzerin():
  with Beiseite(): return _kind('Putz',PUTZ)
def hauer(m):
    """zwei grosse gebogene Hauer aus dem Unterkiefer und spitze kleine Zaehne; Formschluessel raus 0..1"""
    S=m.S; V_=[];F=[];W=[]; k=10
    def zahn(x,z,L,r,aus,vor,unten=True):
        g=len(V_); n=9; w=S.vorn(x,z); sg=1 if unten else -1
        for j in range(n):
            u=j/(n-1); c=Vector((x+math.copysign(aus*math.sin(u*2.2),x),w.y+.022-vor*math.sin(min(1,u*1.3)*math.pi/2)+.030*max(0,u-.55),z+sg*L*u)); q=r*(1-u**1.8)+.0006
            for i in range(k): a=2*math.pi*i/k; V_.append(c+Vector((math.cos(a)*q,math.sin(a)*q,0))); W.append(Vector((x*.8,w.y+.055,z-.004*sg)))
        F.extend([(g+j*k+i,g+j*k+(i+1)%k,g+(j+1)*k+(i+1)%k,g+(j+1)*k+i) for j in range(n-1) for i in range(k)])
    for s_ in(1,-1):
        zahn(s_*.052,.116,.140,.0195,.030,.046)
        for x,L in((.011,.030),(.058,.026)): zahn(s_*x,.132,L,.0062,.002,.026)
        for x,L in((.008,.026),(.024,.032),(.046,.030)): zahn(s_*x,.166,L,.0062,.002,.026,False)
    o=mesh_ob(m.name+'_Hauer',KO.welt(np.array([tuple(v) for v in V_])),F); fix_normals(o); o.data.materials.append(toon(m.name+'_HauerM','#fffbe8','#c9b2c4','#705684',rim=.5,spec=.4,brush=.05,line_id=.79)); o.shape_key_add(name='Basis'); store_rest(o); q=o.shape_key_add(name='drin'); w=KO.welt(np.array([tuple(v) for v in W])); [setattr(q.data[i],'co',Vector(w[i])) for i in range(len(V_))]; an_knochen(o,m.rig); outline(o,.0011); m.alles.append(o); m.raus=lambda u: (setattr(q,'value',1-max(0,min(1,u))),setattr(o,'hide_render',u<.02),setattr(o,'hide_viewport',u<.02)); m.raus(0.); return o
def falsche():
  with Beiseite(): m=_kind('Fals',FALS); hauer(m); return m
def fischin():
  """ohne Maske: zwei gebogene Hauer aus dem Unterkiefer, blaue Haut"""
  with Beiseite():
    m=_kind('Fisc',FISC); hauer(m); m.raus(1.); return m
def buerste(name='Buerste',farbe=('#ff5a3c','#a8283a','#4a1230')):
    """Zahnbuerste, so lang wie das Maedchen. Ursprung: Griffmitte, z zum Kopf, Borsten nach -y"""
    g=toon(name+'GriffM',*farbe,rim=.7,spec=.35,brush=.05,line_id=.71); w=toon(name+'WeissM','#fdfdf6','#b6bcd8','#66709e',rim=.5,spec=.2,line_id=.72); b=toon(name+'BorstM','#f4fbff','#8fb8e0','#40609c',rim=.4,brush=.20,brush_scale=30,line_id=.74); c=toon(name+'BorstBM','#3aa6ec','#1e5aa8','#142c62',rim=.4,brush=.20,brush_scale=30,line_id=.74)
    O=[dreh('G',[(.001,-.475),(.020,-.470),(.027,-.44),(.0285,-.30),(.0255,-.12),(.0260,.10),(.0225,.28),(.0205,.42),(.001,.425)],g,18),dreh('W',[(.001,-.480),(.024,-.478),(.0275,-.465),(.0290,-.445),(.0285,-.440)],w,18),dreh('R',[(.0215,.395),(.0245,.400),(.0245,.428),(.0215,.433)],w,16)]
    ko=dreh('K',[(.001,.415),(.020,.42),(.036,.45),(.046,.50),(.046,.60),(.036,.645),(.016,.664),(.001,.667)],g,20); ko.data.transform(Matrix.Diagonal((1,.58,1,1))); O.append(ko)
    for j in range(7):
        for i in range(3): x=(i-1)*.026; z=.468+.0265*j; O.append(rohr([(x,-.016,z),(x*1.05,-.055,z+.001),(x*1.12,-.096-.007*((i+j)%2),z+.002)],[.0125,.0130,.0136],c if j in(0,1,5,6) else b,9))
    for o in O: store_rest(o) if 'rest' not in o.data.attributes else None
    o=join(O,name); outline(o,.0019); return o
if __name__=='__main__':
    import time,cv2,sys; t0=time.time(); sc=bpy.context.scene; W=sys.argv[1].split(','); F=dict(putz=putzerin,fals=falsche,fisc=fischin)
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((400,600),2,'#5a6a90',.58); sun((52,0,-35),3.,'#ffe8c8'); sun((-60,0,-30),3.,'#9fd4f0',name='Kante'); R=[]
    def bild_(n,loc,ziel,li=50): kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/p_{n}.png'; bpy.ops.render.render(write_still=True); return cv2.imread(f'/dev/shm/p_{n}.png')
    bu=buerste()
    for w in W:
        m=F[w](); print(w,time.time()-t0,flush=True); p=m.p; p.reset(); k=1.34
        for q,s_ in(('r',-1),('l',1)): p.ik('upperarm_'+q,'lowerarm_'+q,(s_*.38,-.14,.95),(0,1,.1)); p.curl(q,(18,24,16),(8,10,10))
        bu.matrix_world=T_(.62,0,.75); m.an(); m.stelle((0,0,0)); m.gesicht(o=.95,blick=(0,0)); a=bild_('a',(.25*k,-.95*k,1.80),(0,0,1.80),50); a=bild_('a',(.25*k,-.95*k,1.80),(0,0,1.80),50); m.gesicht(o=.70,runter=.5,mundart=dict(offen=.05,zahn=.5,rund=.7)); (m.raus(1.) if hasattr(m,'raus') else 0); R.append(np.hstack([a,bild_('b',(-.95*k,-.70*k,1.80),(0,0,1.72),45),bild_('c',(.9,-3.1,1.3),(.1,0,.98),38),bild_('d',(-2.0,2.4,1.5),(0,0,1.1),42)])); [setattr(o,'hide_render',True) for o in m.alles]
    cv2.imwrite(sys.argv[2],np.vstack(R)); print('FERTIG',time.time()-t0,flush=True); os._exit(0)
