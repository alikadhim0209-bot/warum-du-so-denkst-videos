"""Film „Die Tuer“: Menschen mit Skelett aus dem Baukasten. Mensch('Lehrer',sp,...) -> Koerper, Kopf mit gezeichnetem Gesicht, Kleidung, Pose"""
from held2 import *; from m_welt import *
import gesicht as Z, figuren as FI
from pose import Pose
MT={"muscle":.62,"weight":0.55,"proportions":1.0,"height":0.66}
RUMPF=('spine_01','spine_02','spine_03','clavicle_l','clavicle_r','pelvis','neck_01')
def umbenennen(D,name):
    for d,N in D:
        for n in N:
            if n in d: d[n].name=f'{name}_{n}'
class Mensch:
    """kleid: Farben dict(aermel,weste,hose,stiefel,binde); teile='alles' oder 'arme' (Ich-Perspektive: nur Arme)"""
    def __init__(s,name,sp,kleid,macro=None,ziele=None,teile='alles',kopf=True,hand=1.0,altern=0.):
        s.name=name; s.sp=sp; src=make_body({**MT,**(macro or {})},{'hands/*-hand-scale-incr':.30,**(ziele or {})}); TargetService.bake_targets(src); rig=HumanService.add_builtin_rig(src,'game_engine'); rig.name=name+'_Rig'; s.rig=rig; bones={b.name for b in rig.data.bones}
        vg={g.name:g.index for g in src.vertex_groups}; ids=[v.index for v in src.data.vertices if any(x.group==vg['body'] and x.weight>.5 for x in v.groups)]; ko=sub_mesh(src,name+'_Koerper',ids); hals_formen(ko); cut_faces(ko,lambda c:c.z>1.762)
        for g in list(ko.vertex_groups):
            if g.name not in bones: ko.vertex_groups.remove(g)
        sk=Skin(ko,rig); D=sk.dom; s.T=[]; cols=sp['haut']; st=lambda k,c,**q: cloth_mat(f'{name}_{k}',*c,**q)
        lo={q:(Vector(rig.data.bones['lowerarm_'+q].head_local),Vector(rig.data.bones['hand_'+q].head_local)) for q in 'lr'}
        def am_arm(i,c): q='l' if c.x>0 else 'r'; a,b=lo[q]; return (c-a).dot(b-a)/(b-a).length_squared        # 0 Ellbogen, 1 Handgelenk
        arm=lambda i: D[i].startswith(('upperarm','lowerarm'))
        # Aermel (weit, mit Falten) bis kurz vor das Handgelenk, darunter gewickelte Binden
        sa=kleid.get('saum',.72); aer=shell(sk,name+'_Aermel',lambda i,c: (arm(i) and am_arm(i,c)<sa) or (teile=='alles' and D[i] in RUMPF and c.z>.98 and (c.z<1.60 or abs(c.x)>.13)) or (teile!='alles' and D[i].startswith('clav') and abs(c.x)>.12),lambda c: .016+.018*sst(abs(c.x),.20,.50)+.006*math.sin(c.z*40+c.x*9),5,.016,7.5,(1,1,.9)); aer.data.materials.append(st('Aermel',kleid['aermel'],sc=1.1,rim=.5,lid=.50,amt=.5,dirt=kleid['aermel'][1])); thick(aer,.007); s.T.append((aer,.0022))
        bd=shell(sk,name+'_Binde',lambda i,c: D[i].startswith(('lowerarm','hand')) and sa-.14<am_arm(i,c)<1.0,lambda c:.0045,2,.001,30.); bm_=st('Binde',kleid['binde'],sc=2.5,rim=.4,lid=.62,amt=.45,dirt=kleid['binde'][1]); bd.data.materials.append(bm_); thick(bd,.003); s.T.append((bd,.0014))
        for q in 'lr':    # einzelne Wickel stehen etwas vor
            a,b=lo[q]; u=(b-a).normalized()
            for k in range(5):
                t=sa-.05+(1.0-sa+.03)*k/4; P,N_,ax=ring_path(sk,a+(b-a)*t,(u+Vector((0,.25*(-1)**k,.18))).normalized(),30,.0055,.12); w=band(f'{name}_Wickel',P,N_,ax,.021,.0028,True,bm_); w.vertex_groups.clear(); sk.bind(w,4,('lowerarm_'+q,'hand_'+q)); s.T.append((w,.0011))
        if teile=='alles':
            weg_=lambda i,c: D[i] in RUMPF
            we=shell(sk,name+'_Weste',lambda i,c: D[i] in RUMPF and 1.02<c.z<1.585 and abs(c.x)<.185 and not(c.y<-.02 and abs(c.x)<.016+.05*sst(c.z,1.30,1.58)),lambda c:.044,7,.010,5.); we.data.materials.append(st('Weste',kleid['weste'],sc=.9,rim=.6,lid=.56,amt=.6,dirt=kleid['weste'][1])); thick(we,.010); s.T.append((we,.0024))
            ho=shell(sk,name+'_Hose',lambda i,c: D[i].startswith(('thigh','calf','pelvis')) and .30<c.z<1.10,lambda c:.016+.016*sst(c.z,.75,.45)+.012*sst(c.z,.95,.80)*sst(c.z,.5,.8),4,.016,5.,(1,1,.55)); ho.data.materials.append(st('Hose',kleid['hose'],sc=1.,rim=.4,lid=.42,amt=.6,dirt=kleid['hose'][1])); s.T.append((ho,.0022))
            sl=shell(sk,name+'_Stiefel',lambda i,c: D[i].startswith(('calf','foot','ball')) and c.z<.42,lambda c:.013+.006*sst(c.z,.32,.42),3,.004,9.); sl.data.materials.append(st('Stiefel',kleid['stiefel'],sc=1.6,rim=.5,lid=.72,amt=.5,dirt=kleid['stiefel'][1])); thick(sl,.008); s.T.append((sl,.0022))
            P,N_,ax=ring_path(sk,(0,-.01,1.075),(0,0,1),64,.055,.5); g=band(name+'_Gurt',P,N_,ax,.075,.012,True,st('Gurt',kleid['stiefel'],sc=1.6,rim=.5,lid=.70)); sk.bind(g,6,('pelvis','spine_01')); s.T.append((g,.0016))
        # Haut nur dort, wo man sie sieht
        zeig=lambda i: D[i].startswith(('hand','index','middle','ring','pinky','thumb')) or (D[i].startswith('lowerarm') and am_arm(i,sk.co[i])>sa-.20) or (teile=='alles' and (D[i]=='neck_01' or D[i]=='head' or sk.co[i].z>1.50))
        haut=sub_mesh(ko,name+'_Haut',[i for i in range(len(sk.co)) if zeig(i)]); dichter(haut,2 if teile!='alles' else 1); hm=toon(f'{name}_HautM',*cols,t1=.34,t2=.05,soft=.018,brush=0,rim=.35,line_id=.15); haut.data.materials.append(hm); sk.arm(haut); haut.data.shade_smooth(); s.haut=haut; s.T.append((haut,.0015 if teile!='alles' else .0019)); bpy.data.objects.remove(ko)
        s.p=Pose(rig); s.S=None; s.bild_={}
        if kopf:
            k,augen,S=baue_kopf({**sp,'haaransatz':sp.get('ansatz',ANSATZ),'kappe':sp.get('kappe',sp['haar'][1])}); s.S=S; s.kopf=k; s.augen=augen; an_knochen(k,rig); s.T.append((k,.0012)); [an_knochen(o,rig) for o in augen]; o=ohren(src,rig,S,cols); o.name=name+'_Ohren'
            h,A=baue_haare(S,sp['stil'],sp['haar'],sp.get('seed',3),name=name+'_Haare'); haar_vom_koerper(h,haut,A); an_knochen(h,rig); outline(h,.0015,vg='strich'); s.haar=h
            if sp.get('bart'): b=bart(S,sp['haar'],float(sp['bart']),True,sp.get('wange',False)); b.name=name+'_Bart'; an_knochen(b,rig); outline(b,.0012,vg='strich')
            umbenennen([(bpy.data.images,('GesichtBild','AugenBild','LochBild')),(bpy.data.materials,('Gesichtshaut','Auge','Ohrhaut')),(bpy.data.objects,('Kopf','Auge_l','Auge_r'))],name)
        for o,d in s.T:
            if 'rest' not in o.data.attributes: store_rest(o)
            outline(o,d)
        bpy.data.objects.remove(src)
        s.alles=[o for o in bpy.data.objects if o.name.startswith(name+'_') and o.type=='MESH']
    def gesicht(s,**k):
        """Gesicht neu zeichnen (nur wenn sich etwas geaendert hat)"""
        q=repr(sorted(k.items()));
        if s.bild_.get('k')==q: return
        s.bild_['k']=q; sp={**s.sp}; sp['nachher']=list(s.sp.get('nachher',()))+list(k.pop('extra',()))
        c,a,e,ir,l=Z.male(sp,**k); bild(s.name+'_GesichtBild',c,a,False); bild(s.name+'_AugenBild',e,ir,False); lochbild(s.name+'_LochBild',l,False)
    def stelle(s,ort,yaw=0.,nick=0.): s.rig.matrix_world=T_(*ort)@Matrix.Rotation(rad(yaw),4,'Z')@Matrix.Rotation(rad(nick),4,'X'); s.M=s.rig.matrix_world.copy(); s.Mi=s.M.inverted(); s.Ri=s.Mi.to_3x3()
    def an(s): s.p.apply()
    def zeigen(s,ja):
        for o in s.alles: o.hide_render=not ja
# ---- Steckbriefe
BARTW=lambda c: FI.BARTGRUND3(c)
V7=[g for g in FI.G if g['nr']==7][0]; V10=[g for g in FI.G if g['nr']==10][0]
LEHRER=dict(nr=201,name='Der Lehrer',stil='zurueck',haar=('#f1ece6','#b3adbf','#5d5674','#ffffff'),haut=FI.HELL,form=dict(w=FI.kin(1.03,1.0),hohl=.020,wange=.012),bart=.72,wange=True,kappe='#a89a9c',vorher=[BARTW('#c9c2cc')],
 auge=dict(xi=.064,xo=.228,hu=.036,hl=.018,zi=.420,zo=.428,iris=(.0265,.0315),farbe=('#2a3c34','#7aa88a','#e6f8dc'),wimper=.0120,spitzen=0,iz=0,licht=1.2),braue=dict(P=((.036,.470),(.100,.490),(.178,.494),(.262,.462)),d=.036,farbe='#dcd6de',zacken=5),tief=.9,hoehle=.45,
 mund=dict(P=((-.056,.149),(-.03,.1515),(0,.1500),(.03,.1515),(.056,.149)),d=.0060,lippe=.3),nachher=[FI.linien([[(.082,.262),(.112,.222),(.118,.180)],[(.236,.412),(.266,.400)],[(.238,.424),(.268,.424)],[(.236,.402),(.262,.382)],[(.02,.585),(.09,.592),(.16,.580)],[(.02,.625),(.08,.632),(.14,.622)],[(.03,.552),(.08,.556),(.13,.548)]],.0034)])
JOSS=dict(nr=202,name='Joss',stil='jung',haar=('#8a5a3c','#4c2c2a','#22121a','#d09a66'),haut=FI.HELL,form=V10['form'],auge=dict(xi=.056,xo=.232,hu=.054,hl=.026,zi=.408,zo=.428,iris=(.040,.049),farbe=('#4a2408','#d88a2a','#ffe2a0'),wimper=.0140,ecke=.018,spitzen=2,licht=1.25,iz=.001,pupille=.36),braue=dict(P=((.036,.476),(.105,.512),(.178,.532),(.252,.512)),d=.026,farbe='#5a3626',zacken=3),hoehle=.3,mund=V10['mund'],nachher=[])
ICH=dict(haut=FI.HELL,haar=('#111','#111','#111','#111'))
KL_LEHRER=dict(aermel=('#8d8478','#4b4352','#231d30'),weste=('#4f5a52','#26303a','#10161f'),hose=('#4a4148','#271f2d','#120d18'),stiefel=('#5a3a2c','#2b1a20','#130b12'),binde=('#cfc2ac','#84727a','#453850'))
KL_JOSS=dict(aermel=('#7b3c34','#3d1a2a','#1b0c18'),weste=('#57493a','#2c2230','#140f1a'),hose=('#3a3644','#1e1a2a','#0e0b16'),stiefel=('#3c2a28','#1e131b','#0e080d'),binde=('#b8a98e','#6f5f6a','#3a2f44'))
KL_ICH=dict(aermel=('#39496a','#1c2342','#0c0f22'),weste=('#4f5a52','#26303a','#10161f'),hose=('#3a3644','#1e1a2a','#0e0b16'),stiefel=('#3c2a28','#1e131b','#0e080d'),binde=('#d6cab4','#8b7a80','#4a3d54'),saum=.66)
