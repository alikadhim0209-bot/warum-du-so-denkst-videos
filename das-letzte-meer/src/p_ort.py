"""Ort „Kein MONSTER frisst sie“: der Putzplatz im trockenen Korallengarten. Das Maul des Riesen oeffnet sich bei (0,-3) nach -y, die Schlange der Wartenden steht rechts (x 1..1.6) und reicht bis y=-17, links laeuft die Gasse der Kamera"""
from j_ort import *; import j_ort as JO, s_ort as SO, l_ort as LO, e_ort as EO
def bodenP(x,y):
    n=lambda s,k: noise.noise(Vector((x*s,y*s,k))); fern=sst(math.hypot(x,y+3),45,130); g=max(0.,abs(x)-.0); d=sst(g,3.9,13.)*(1 if -19<y<11 else 1); d=max(d,sst(-y,19.,32.),sst(y,10.,22.)); z=d*(.75+1.5*n(.10,5.)+.55*n(.27,8.))*(1+1.6*fern); return max(z,-.05)+.030*n(.9,1.)*sst(math.hypot(x,(y+6)*.3),1.,2.5)+.010*n(3.1,2.)
def nassP(x,y): return 1.02+.75*max(0.,min(1.5,min(math.hypot((x-.1)/1.9,(y+3.9)/1.1),math.hypot((x+1.5)/.9,(y+4.5)/.6))))
JO.bodenJ=bodenP; JO.rr=nassP
_d=os.path.dirname(os.path.abspath(__file__)); _s=open(_d+'/j_ort.py').read(); _a=_s.index('def boden():'); exec(_s[_a:_s.index('class Meerauge',_a)].replace('bodenJ','bodenP').replace('rr(x,y)','nassP(x,y)').replace('(-7,15)','(-17,8)').replace('#cfae86','#e0bb84').replace('#b08f72','#c89a70').replace('#e6cda0','#f2d8a4'))
def faecher(x,y,z,g,dr,mat,seed):
    """Faecherkoralle: flach verzweigt"""
    q=random.Random(seed); M=T_(x,y,z)@Matrix.Rotation(rad(dr),4,'Z'); O=[]
    def ast(p,a,l,r,n):
        e=p+V(math.sin(a),q.uniform(-.12,.12),math.cos(a))*l; O.append(rohr([tuple(M@p),tuple(M@(p.lerp(e,.5)+V(.03*l*math.cos(a),0,0))),tuple(M@e)],[r,r*.88,r*.74],mat,7))
        if n:
            for da in((-.42,.02,.44) if n%2 else (-.34,.36)): ast(e,a+da+q.uniform(-.12,.12),l*q.uniform(.72,.9),r*.70,n-1)
    ast(V(0,0,-.1),q.uniform(-.1,.1),.34*g,.055*g,5); return O
def schwamm(x,y,z,g,mat,seed):
    """Roehrenschwaemme: Buendel aus offenen Roehren"""
    q=random.Random(seed); O=[]
    for k in range(5):
        a=k*1.257+q.uniform(-.3,.3); r=.17*g*(k>0); h=g*q.uniform(.55,1.25); R=g*q.uniform(.085,.125); o=dreh('S',[(R*.75,-.1),(R*.88,h*.3),(R,h*.75),(R*1.12,h*.96),(R*1.02,h),(R*.80,h*.97),(R*.66,h*.72),(R*.6,h*.55),(.001,h*.52)],mat,16); O.append(bewegt(o,T_(x+r*math.cos(a),y+r*math.sin(a),z)@Matrix.Rotation(.16*math.sin(a),4,'X')@Matrix.Rotation(.20*math.cos(a),4,'Y')))
    return O
def zahnschild(M):
    """geschnitzter Backenzahn als Zunftzeichen"""
    o=dreh('Z',[(.001,-.02),(.10,0),(.15,.08),(.165,.20),(.14,.30),(.06,.335),(.001,.325)],toon('PZahnholz','#fff6e0','#c0a4b4','#6a5478',rim=.5,brush=.16,brush_scale=12,line_id=.57),26,None); 
    for v in o.data.vertices:
        if v.co.z<.06: v.co.z-=.20*max(0,abs(v.co.x)/.10-.35)*(1-v.co.z/.06); v.co.x*=.9
    o.data.transform(Matrix.Diagonal((1.05,.45,1.1,1))); return bewegt(ton_(o),M)
def staender(L):
    """Gestell mit Riesenzahnbuersten"""
    import p_figuren as PF; x,y,dr=L; M=T_(x,y,bodenP(x,y))@Matrix.Rotation(rad(dr),4,'Z'); h=hm('nbalk'); O=[]
    for s_ in(-1,1): O.append(rohr([tuple(M@V(s_*.55,0,-.1)),tuple(M@V(s_*.53,0,1.0))],[.045,.036],h,9)); O.append(rohr([tuple(M@V(s_*.55,-.25,-.05)),tuple(M@V(s_*.54,0,.45))],.026,h,7))
    for z in(.32,.88): O.append(brett(1.25,.10,.035,hm('nacht'),M@lage(0,0,z,(1,0,0),(0,0,1)),(.03,.03)))
    for o in O: ton_(o)
    bund(O,'PGestell',.004)
    for k,c in enumerate((('#2fae6a','#1a5a58','#102a3a'),('#ffb52e','#b0622a','#4c2430'),('#a65ae0','#5a2c90','#2a1446'))): b=PF.buerste(f'PBuerste{k}',c); b.matrix_world=M@T_(-.34+.34*k,-.075,.48)@Matrix.Rotation(rad((-4,3,6)[k]),4,'Y')@Matrix.Rotation(rad(-5),4,'X')
def schaum(name='PSchaum',L=(),mat=None,seed=3):
    """Schaumkugeln als festes Netz: (x,y,z,r)"""
    m=mat or toon(name+'M','#ffffff','#b8d4f4','#7a90cc',rim=.9,spec=.25,brush=.04,line_id=.90); V_=[];F=[]; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1); b=[tuple(v.co) for v in bm.verts]; f=[tuple(v.index for v in q.verts) for q in bm.faces]; bm.free()
    for x,y,z,r in L: g=len(V_); V_+=[(x+r*a,y+r*c,z+r*d) for a,c,d in b]; F+=[tuple(g+i for i in q) for q in f]
    o=mesh_ob(name,V_,F); o.data.materials.append(m); store_rest(o); outline(o,.0035); return o
EIMER=(-1.42,-4.55)
def bauen():
    s={}; s['boden']=boden(); bpy.data.objects['JBoden'].name='PBoden'; fe=felsstoff('JFelsM',('#a0889c','#5a4a7a','#2a2450')); q=random.Random(5); L=[]
    for sx in(-1,1):
        for k in range(17): y=-18+1.55*k+q.uniform(-.5,.5); g=q.uniform(.35,1.05); x=sx*(4.3+.9*g+q.uniform(0,2.)+(1.1 if sx<0 and y>-5 else 0)+(1.6 if y>1 else 0)); L.append((x,y,bodenP(x,y)+.02,g,q.uniform(.6,1.35)))
        for k in range(7): y=-21+5.6*k+q.uniform(-1,1); g=q.uniform(1.3,2.6); x=sx*(8.6+g+q.uniform(0,2.)); L.append((x,y,bodenP(x,y)-.1,g,q.uniform(.9,1.9)))
    L+=[(x,y,bodenP(x,y),g,h) for x,y,g,h in((-3.5,-6.8,.34,.7),(3.6,-9.,.30,.7),(-3.3,-12.5,.42,.8),(3.5,-15.,.45,.8),(-3.9,-3.0,.40,.6),(3.5,-3.4,.36,.7))]; s['steine']=steine(fe,L)
    KF=(('#ff5f4a','#a02a50','#46123a'),('#ff9a3c','#b04e3c','#50203c'),('#e85aa8','#862f80','#3a154c'),('#ffd84a','#c07a3a','#5a2c38'),('#8a5ae8','#4a2c96','#22144a'),('#38c0a8','#1c6a80','#122c4c')); ck=[toon(f'JKoralle{i}',*c,rim=.7,brush=.10,brush_scale=8,line_id=.52+.01*i) for i,c in enumerate(KF)]; O=[]; A=[]
    for i in range(26): sx=1 if i%2 else -1; y=-17.5+.82*i+q.uniform(-.4,.4); x=sx*(3.75+q.uniform(0,1.7)+(.8 if sx<0 and y>-4.5 else 0)+(1.6 if y>.5 else 0)); A.append((x,y,q.uniform(.8,1.7),i))
    for x,y,g,i in A:
        z=bodenP(x,y)
        if i%3==0: O+=koralle(x,y,z,g*1.15,ck[(i//3)%4],i+2)
        elif i%3==1: O+=faecher(x,y,z,g*.95,q.uniform(-35,35),ck[(2,4,0,1)[(i//3)%4]],i+9)
        else: O+=schwamm(x,y,z,g*.85,ck[(3,4,5,1)[(i//3)%4]],i+4)
    fertig(O,'PKorallen',.006); TL=[(sx*(3.5+q.uniform(0,2.6)+(1.6 if y>.5 else 0)),y+q.uniform(-.5,.5)) for y in np.arange(-18,7,1.5) for sx in(-1,1)]; s['tang']=tang([(x,y,bodenP(x,y)-.02,q.uniform(.4,1.0)) for x,y in TL],toon('JTangM','#58b04e','#226a5c','#12324c',rim=.5,brush=.15,brush_scale=7,line_id=.50),'PTang')
    # Seil fuer die Schlange: Pfosten aus Knochen, Laternen
    kn=bpy.data.materials.get('PKnochen') or toon('PKnochen','#f6e8cc','#b89aa8','#64506e',rim=.5,brush=.12,line_id=.49); O=[]; PY=np.arange(-3.9,-17.5,-1.72); PX=lambda y: 2.95+.10*math.sin(y*1.3)
    for i,y in enumerate(PY): x=PX(y); z=bodenP(x,y); O.append(rohr([(x,y,z-.1),(x+.02,y,z+.35),(x,y+.02,z+.72),(x,y,z+.93),(x,y,z+1.0)],[.058,.040,.038,.055,.035],kn,10)); O+=[bewegt(dreh('K',[(.001,-.06),(.055,-.03),(.06,.02),(.03,.06),(.001,.065)],kn,10),T_(x+s_*.045,y,z+1.0)) for s_ in(-1,1)]
    for a,b in zip(PY[:-1],PY[1:]): O.append(rohr([(PX(a)+(PX(b)-PX(a))*u,a+(b-a)*u,bodenP(2.95,a)+.88-.20*4*u*(1-u)) for u in np.linspace(0,1,12)],.020,toon('PSeil','#ff5a4a','#96284a','#40123a',rim=.5,brush=.3,brush_scale=22,line_id=.51),7))
    for o in O: ton_(o)
    bund(O,'PSeile',.005); s['laternen']=[laterne(None,(PX(y)-.16,y,bodenP(2.95,y)+1.02),None,f'PLaterne{i}') for i,y in enumerate(PY[1::3])]
    # Schild am Putzplatz, Zunftzahn, Fass, Kiste, Eimer, Gestell
    x,y=-2.55,-3.95; z=bodenP(x,y); D=Matrix.Rotation(rad(16),4,'Z'); h=hm('nbalk'); O=[rohr([tuple(T_(x,y,z)@D@V(sx*.66,.05,-.2)),tuple(T_(x,y,z)@D@V(sx*.62,.05,2.35))],[.060,.048],h,10) for sx in(-1,1)]+[rohr([tuple(T_(x,y,z)@D@V(-.82,.05,2.24)),tuple(T_(x,y,z)@D@V(.82,.05,2.24))],.042,h,9)]
    for o in O: ton_(o)
    bund(O,'PSchildpfosten',.005); LO.schild('PSchild',T_(x,y,z)@D@Matrix(((1,0,0,0),(0,0,-1,-.03),(0,1,0,1.70),(0,0,0,1))),1.05); zs=fertig([zahnschild(T_(x,y,z)@D@T_(0,-.02,2.34)@Matrix.Scale(1.25,4))],'PZunftzahn',.005)
    f=DR.fass(-3.25,-5.15); f.location.z=bodenP(-3.25,-5.15); z_=DR.fass_zeichen(f,-3.25,-5.15,az=300,bild='hell',B=.46); z_.location.z=f.location.z; k=kiste(0,0); k.location=(-3.45,-5.95,bodenP(-3.45,-5.95)); k.rotation_euler=(0,0,rad(24)); staender((-3.35,-2.55,38))
    s['eimer']=EO.eimer('PEimer'); E_=T_(*EIMER,bodenP(*EIMER)+.005)@Matrix.Rotation(rad(150),4,'Z')@Matrix.Scale(1.9,4); EO.eimer_setze(s['eimer'],E_,62); q2=random.Random(2); s['schaum']=schaum('PSchaumEimer',[(EIMER[0]+r*math.cos(a),EIMER[1]+r*math.sin(a),bodenP(*EIMER)+.44+.06*(1-(r/.24)**2)+q2.uniform(-.01,.05),q2.uniform(.03,.072)) for r,a in((.24*math.sqrt(q2.random()),q2.uniform(0,6.28)) for _ in range(46))])
    HF=[(.1+r*1.9*math.cos(a),-4.0+r*.9*math.sin(a),q2.uniform(.5,1.15)) for r,a in((.35+.65*math.sqrt(q2.random()),q2.uniform(2.6,6.9)) for _ in range(34))]; KL=[(x+.085*g*ro*math.cos(a),y+.070*g*ro*math.sin(a),.030*g*(1-ro*ro),g*q2.uniform(.011,.032)*(1-.45*ro)) for x,y,g in HF for ro,a in((math.sqrt(q2.random()),q2.uniform(0,6.28)) for _ in range(15))]      # kleine Schaumhaeufchen aus vielen Blaeschen
    s['pfuetze']=schaum('PSchaumBoden',[(x,y,bodenP(x,y)+z,r) for x,y,z,r in KL],bpy.data.materials['PSchaumEimerM'])
    s['wimpel']=Wimpel([((-3.2,-3.75,2.3),(-5.2,-9.5,2.9),.55,10),((-5.2,-9.5,2.9),(-4.9,-16.,2.9),.6,10),((4.9,-5.,2.9),(4.8,-12.,2.9),.6,11)]); O=[]
    for x,y in((-5.2,-9.5),(-4.9,-16.),(4.9,-5.),(4.8,-12.)): O.append(rohr([(x,y,bodenP(x,y)-.3),(x+.05,y,1.5),(x,y,3.0)],[.07,.058,.045],h,9))
    for o in O: ton_(o)
    bund(O,'PMasten',.006)
    s['rippen']=rippenwald([(sx*(7.4+.35*(k%3)),-20+5.*k,4.8+.7*(k%3),sx) for k in range(6) for sx in(-1,1)]); w=ship(True); outline(w,.02); w.location=(-15.5,-34,2.4); w.rotation_euler=[rad(a) for a in(14,-5,62)]; s['wrack']=w; w2=kopie(w); w2.location=(20,26,2.2); w2.rotation_euler=[rad(a) for a in(-12,4,-28)]; s['nadeln']=nadeln(toon('JNadelM','#9a86a8','#5a4c8a','#2c2858',brush=.3,rim=.2,line_id=.10)); return s
def setze(S,t):
    S['tang'](t); S['wimpel'].setze(t)
    for i,l in enumerate(S['laternen']): l.rotation_euler=(rad(4*math.sin(t*1.6+i)),rad(5*math.sin(t*1.3+i*2)),0)
    for z in ZEIT: z.default_value=t
if __name__=='__main__':
    import cv2,time; t0=time.time(); sc=bpy.context.scene; FM='mit' in sys.argv
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    setup((432,768),1,'#7a90b8',.55); S=bauen()
    if FM: from p_maul import Maul; P=Maul(); P.setze(1.,dict(auf=44,sauber=[i%3*.5 for i in range(32)]))
    print('GEBAUT',round(time.time()-t0),len(bpy.data.objects),sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'),flush=True); so=sun((48,0,38),3.2,'#ffe6b8'); ka=sun((-62,0,-20),2.2,'#a0dcff',name='Kante'); ka.data.use_shadow=False; bpy.data.objects['PBoden'].visible_shadow=False; sc.eevee.shadow_step_count=2; sc.eevee.shadow_pool_size='256'; R=[]; setze(S,1.)
    for n,(loc,ziel,li) in enumerate([((.6,-9.5,1.6),(-.2,-1,1.9),24),((.2,-1.4,1.3),(.3,-9,1.2),20),((-.9,-15,1.9),(.6,-3,1.5),24),((1.6,-7.5,1.2),(-2.6,-3.6,1.2),28)]):
        kamera(V(*loc),V(*ziel),li); sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/dev/shm/po{n}.png'; bpy.ops.render.render(write_still=True); (bpy.ops.render.render(write_still=True) if n==0 else 0); R.append(cv2.imread(f'/dev/shm/po{n}.png')); print('BILD',n,round(time.time()-t0),flush=True)
    cv2.imwrite(sys.argv[1],np.hstack(R)); print('FERTIG',round(time.time()-t0)); os._exit(0)
