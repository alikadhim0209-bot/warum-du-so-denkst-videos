"""Ton von „Er toetet das MONSTER jeden Tag, aber es wird JUENGER“. Alle Klaenge aus der gemeinsamen ElevenLabs-Sammlung, hier nur gesetzt und gemischt. Zeiten = Skriptzeit (j_text.py); mit echter Stimme verschiebt ft() alles mit.
Stimme: stimme_j/j_01.mp3 .. (erst `j_text.py bauen`). Draussen auf dem trockenen Meeresboden, weiter Hall."""
import numpy as np, sys, os, re, subprocess, math, types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from j_text import TEXT,ft,LANG,datei,DAUER
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DF=LANG
if __name__=='__main__':
    z=types.ModuleType('zeit'); z.DAUER=DF; z.T0={x:0. for x in ('S1','S2','S3','S4','S5','S6','S7','S8','S9','SW','S10')}; z.__all__=['DAUER','T0']; sys.modules['zeit']=z
    k=open(WD+'/src/ton.py').read(); exec(compile(k[:k.index('# =================')],'ton','exec'),globals()); AMB=np.zeros((N,2),np.float32); VO=np.zeros((N,2),np.float32)
    q=open(WD+'/src/klang.py').read().replace("f'{WD}/sounds/{name}.mp3'","pfad(name)"); pf0=lambda n: next(p for p in(f'{WD}/sounds/{n}.mp3',f'{WD}/sounds_m/{n}.mp3') if os.path.exists(p)); pfad=lambda n: pf0(n[6:] if n.startswith('musik_') and not os.path.exists(f'{WD}/sounds/{n}.mp3') else n); exec(compile(q,'klang','exec'),globals())
    q=open(WD+'/src/k2_ton.py').read(); exec(compile(q[q.index('def an('):q.index('# ================================================================ Schritte')],'setzer','exec'),globals())
    # alle Setzer auf Skriptzeit umstellen
    _an,_bis,_fl,_mus,_ein=an,bis,flaeche,mus,ein; an=lambda n,t,*a,**k_: _an(n,ft(t),*a,**k_); bis=lambda n,t,*a,**k_: _bis(n,ft(t),*a,**k_)
    def flaeche(n,a,b,*r,**k_):
        if k_.get('kurve'): k_['kurve']=[(ft(c[0]),c[1]) for c in k_['kurve']]
        return _fl(n,ft(a),ft(b),*r,**k_)
    mus=lambda n,a,b,*r,**k_: _mus(n,ft(a),ft(b),*r,**k_); P_=lambda x: round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
    E=DAUER
    from j_tanz import GH,GA,GC,TAG,lupe_r as U
    # ============================================================ Umgebung: Wind im trockenen Meer, Fahnen, Wasser. Ende = Anfang
    flaeche('wind',0,E+.3,.20,.85,0,.01,.05,0,.2,1100,[(0,1.2),(5,1),(16.6,.9),(17.1,.05),(20.2,.05),(20.9,.8),(28,1),(33.1,.3),(35.5,.5),(38,1),(43,1.3),(46,1.2),(50,1.2),(55,.7),(61,.9),(E+.3,1.2)],AMB); flaeche('waesche_flattert',0,E+.3,.09,.9,0,.01,.05,.4,.25,0,[(0,1),(16.7,1),(17.1,.05),(20.2,.05),(20.9,1),(33,1),(33.1,.3),(35.5,.5),(38,1),(E+.3,1)],AMB); flaeche('fluessig_schwappt',3.9,13.4,.16,.7,0,.3,.6,-.2,.2,0,None,AMB); flaeche('bugwelle_ruhig',20.9,28,.12,1.1,0,.5,1.5,-.2,.2,0,None,AMB)
    for n_,(a_,_n) in enumerate(TAG[1:]):                 # Tage rasen vorbei
        if _n!='glas': an('whoosh2',a_-.58,.34,_z(n_,.8,1.),(-.4,.4)[n_%2],.4,d=1.,aus=.5); an('wisch_schnell',a_-.50,.20,_z(n_*3,.7,.9),(.4,-.4)[n_%2],.4)
    # ============================================================ Schritte aus dem Ablauf, auf Sand
    for G_,g_,r_,p_ in((GH,.42,.84,0.),(GA,.20,1.1,-.25),(GC,.22,1.,.4)):
        for q_ in 'lr':
            for i_,(a_,b_,o_,z_,h_) in enumerate(G_.S[q_]):
                if math.dist(o_[:2],z_[:2])>.05 and b_-a_<.9 and 0<b_<66: x_=U(b_); an('stiefel' if G_ is not GC else 'holzklotz',x_-.03,g_,_z(i_+ord(q_),r_*.92,r_*1.05),p_,.10,d=.3,aus=.12); an('sand_schieben',x_-.06,g_*.55,_z(i_*3+ord(q_),.9,1.3),p_,.05,d=.28,aus=.14)
    def stoff(t,g=.32,r=1.,p=0.,d=.6,n=''): an('stoff_jacke'+n,t,g,r,p,.08,d=d)
    def hieb(t,g,r,sonne=True):
        an('hieb_schwer',t-.16,.75*g,r,0,.25); an('iai_blitz',t-.03,.55*g,r*1.05,0,.35); an('feuerstoss' if sonne else 'mond_sog',t,.60*g,r,0,.3,d=1.3,aus=.8); an('bass_einschlag',t,.85*g,r*.95,0,.3,d=1.6,aus=1.); an('splat',t+.02,.5*g,r*.8,.05,.15); an('boss-getroffen',t+.02,.55*g,r*.9,0,.3)
    def brei(t,g,r,p=0.,d=.5): an('sand_schieben',t,g,r,p,.08,d=d,aus=d*.4)
    def platsch(t,g,r,p=0.): an('splash',t,g,r,p,.3); an('wasser_platsch',t+.02,g*.9,r,p,.3); an('schweres_aus_wasser',t+.05,g*.6,r,p,.3,d=1.6,aus=.8)
    # ============================================================ 1 Maul ueber ihm, Sprung, Hieb, die Zeit steht (0 bis 2.9)
    flaeche('knurren_laut',0,1.33,.70,.60,0,.01,.04,0,.3); an('boss-gebruell',0.,.95,.72,0,.4,d=1.35,aus=.25); flaeche('stoff_jacke',0,.45,.30,1.,0,.01,.1,0,.1); an('landung',.44,.85,.9,0,.25); an('brocken' if 0 else 'treffer_tief',.455,.6,.8,0,.2); brei(.46,.5,.8); stoff(.6,.4,.9); an('held_kraft',.95,.62,.95,0,.12,d=.6,aus=.2); an('kette',.72,.34,1.,-.1,.15,d=.5,aus=.2); flaeche('feuerrad',.85,1.36,.55,1.1,0,.2,.05,0,.2)
    hieb(1.335,1.15,.9); an('explosion_riesig',1.36,.50,.9,0,.4,d=2.2,aus=1.4); flaeche('mond_sog',1.48,2.35,.40,.5,0,.15,.25,0,.5); an('herzschlag_laut',1.72,.8,.7,0,.1,d=.5,aus=.2,tp=1500); flaeche('funken',1.4,2.6,.30,.7,0,.05,.5,.1,.3); an('monster_schmerz',1.95,.95,.72,0,.4,d=1.9,aus=.8); an('boss-gebruell',2.15,.55,1.05,0,.4,d=1.4,aus=.7)
    # ============================================================ 2 es schrumpft und faellt ins Wasser, naechster Tag (2.9 bis 5)
    flaeche('leuchten',2.5,4.3,.50,1.3,0,.5,.3,0,.5); flaeche('luftballon_quietscht_1' if 0 else 'klang_anstieg_am',2.9,4.1,.16,1.2,0,.3,.2,0,.4); an('monster_schmerz',3.05,.60,1.05,0,.4,d=1.2,aus=.6); flaeche('knochen' if 0 else 'kiefer_krachen',2.95,4.1,.30,.9,0,.2,.2,0,.3); platsch(4.30,.9,.72); stoff(3.5,.3,.9); an('kette',3.4,.26,.9,.1,.15,d=.6,aus=.3)
    platsch(4.98,.9,.85); an('boss-gebruell',5.25,.80,1.02,-.1,.35,d=1.4,aus=.6)
    # ============================================================ 3 Tag zwei: unten durch, Hieb nach oben (5 bis 7.4)
    stoff(5.0,.34,1.); stoff(5.6,.34,1.1); an('zaehne_schnappen',6.38,.70,.75,0,.25); flaeche('sand_schieben',6.15,6.95,.62,1.1,0,.05,.25,0,.1); hieb(6.62,.95,1.05); an('monster_schmerz',6.80,.72,1.1,0,.4,d=1.2,aus=.6); flaeche('leuchten',6.75,7.4,.40,1.5,0,.1,.3,-.1,.4); an('luftballon_quietscht_2',6.95,.10,.7,-.2,.3,d=.5,aus=.3)
    # ============================================================ 4 Tag vier: die Mondklinge fliegt an der Kette im Kreis (7.4 bis 9.6)
    an('landung',7.42,.5,1.15,-.3,.2); flaeche('sand_schieben',7.45,8.75,.50,.8,0,.08,.1,-.4,.1); flaeche('kette',7.75,9.7,.48,1.1,0,.1,.3,0,.2); flaeche('whoosh_sanft',7.86,8.8,.45,1.3,.5,.1,.1,0,.2); an('whoosh2',8.05,.5,1.1,.3,.2); an('whoosh2',8.45,.55,1.2,-.2,.2); an('loewe_bruellt',8.22,.62,1.0,-.35,.3,d=.9,aus=.4); hieb(8.80,.85,1.12,False); an('saebel',8.79,.5,.95,-.2,.35); an('monster_schmerz',8.95,.60,1.3,-.3,.35,d=.9,aus=.4); an('mehlsack_plumps',9.38,.62,.95,-.35,.15); brei(9.4,.5,.9,-.35); an('whoosh2',9.25,.35,1.3,.2,.2); an('metal',9.72,.34,1.1,-.1,.2,d=.5,aus=.3)
    # ============================================================ 5 Tag sechs: kurzer Schlag, ohne hinzusehen (9.6 bis 12.8)
    brei(9.75,.30,1.3,-.2,.6); brei(10.3,.30,1.4,-.1,.4); an('knurren_hell',10.0,.50,1.25,-.15,.15,d=.9,aus=.3); an('zaehne_schnappen',10.98,.45,1.35,-.05,.15); an('swish',10.96,.5,1.,0,.15); hieb(11.10,.55,1.35,False); an('klaps_stoff',11.10,.5,.9,-.05,.15); an('schwein_quiekt',11.16,.34,1.15,0,.25,d=.7,aus=.3); an('plopp',11.45,.30,.9,.05,.2); an('mehlsack_plumps',11.78,.30,1.5,.05,.15); brei(11.95,.26,1.6,.05,.6); platsch(12.60,.34,1.45,.05)
    # ============================================================ 6 die alte Fischerin und das Glas (12.2 bis 16.9)
    stoff(12.4,.28,1.1,-.25); an('glas_umdrehen',13.0,.34,1.1,-.15,.15); flaeche('fluessig_schwappt',12.2,14.4,.26,1.5,0,.2,.5,-.15,.1); stoff(13.1,.22,1.2,-.25); stoff(15.,.22,.9,.2); flaeche('glitzer',15.2,17.2,.26,1.2,0,.8,.3,0,.4); bis('klang_anstieg_am',17.0,1.4,.16)
    # ============================================================ 7 im Glas: die Qualle. Dumpf unter Wasser, ihr kleiner Magen pocht (16.9 bis 20.6)
    an('wassertropfen',16.95,.5,.7,0,.5); flaeche('magen_raum',16.9,20.5,.34,.9,0,.25,.35,0,.4,700); flaeche('blubbern_darm',17.0,20.4,.14,1.3,0,.3,.3,.1,.3,1800); flaeche('leuchten',17.0,20.3,.30,.9,0,.6,.4,0,.6)
    for k_ in range(4): an('herzschlag_laut',17.25+.87*k_,.46,1.3,0,.3,d=.4,aus=.15,tp=1400); an('glitzer',17.4+.87*k_,.20,_z(k_,1.1,1.4),(-.3,.3)[k_%2],.5,d=.6,aus=.4)
    an('klang_klavier_a',18.6,.20,1.,0,.5); an('glas_abstellen',20.05,.34,1.3,0,.3); an('splash',20.18,.28,1.3,0,.3)
    # ============================================================ 8 Tag sieben: das Baby (20.9 bis 28)
    platsch(20.95,.30,1.5,0.); an('plopp',21.55,.36,1.1,0,.25); an('tropfen_blecheimer' if 0 else 'wassertropfen',21.75,.36,1.2,.05,.3); an('baby_kichert_1',21.95,.40,1.35,0,.15,d=.9,aus=.3); an('squeak',22.45,.18,1.2,0,.15)
    for k_,t_ in enumerate((22.75,23.0,23.25,23.5,23.75,24.0,25.1,25.35,25.6)): brei(t_,.24,_z(k_,1.4,1.8),-.05,.22); an('splat',t_,.12,_z(k_*3,1.5,1.8),-.05,.1,d=.18,aus=.08)
    an('baby_lacht_kurz',24.35,.34,1.3,-.1,.12); stoff(24.0,.36,.85,.15); brei(24.45,.40,.8,.2); an('kette',24.3,.24,.95,.15,.15,d=.5,aus=.3); an('held_atem',25.1,.30,.9,.15,.08,d=.9,aus=.3); an('squeak',26.15,.16,1.35,0,.12); stoff(26.3,.22,1.,.1)
    an('ring_klang',27.0,.34,1.8,0,.6,d=1.8,aus=1.2); an('warmer_klang',27.0,.42,1.1,0,.5,d=1.8,aus=1.2); an('splat',27.0,.14,1.8,0,.1,d=.15,aus=.08); flaeche('schnurren',27.15,28.6,.34,1.5,0,.2,.4,0,.1); an('baby_kichert_2',27.45,.34,1.35,0,.12,d=.9,aus=.3)
    # ============================================================ 9 „Dann mach es!“ Die Klinge hebt sich (28 bis 33)
    an('menge_murmelt',28.0,.42,.95,.4,.3,d=2.4,aus=1.); flaeche('dunkles_grollen',28.3,32.98,.50,.8,0,1.2,.03,0,.3); stoff(28.15,.3,.9,.4); stoff(29.3,.42,.85,.1); an('metal',29.75,.55,.8,.1,.3,d=.9,aus=.5); flaeche('kette',29.7,31.0,.34,.9,0,.1,.3,.1,.15); an('held_atem',30.1,.36,.8,.1,.1,d=.9,aus=.3); flaeche('feuer_glimmt',29.6,32.95,.30,1.,0,.5,.03,.1,.1); an('tuscheln',30.0,.30,1.,.4,.25,d=2.,aus=.8)
    flaeche('herzschlag_laut',29.4,32.95,.95,.85,0,.4,.03,0,.06,2200,[(29.4,.5),(31,.9),(32.9,1.25)]); an('baby_lacht_kurz',31.25,.40,1.3,-.1,.12); stoff(31.2,.16,1.6,-.1); an('squeak',31.75,.16,1.3,-.1,.12); an('einatmen_schreck_frau',32.45,.26,1.,.4,.2,d=.5,aus=.2); an('held_kraft',32.66,.60,.85,.05,.12,d=.5,aus=.15); an('hieb_schwer',32.83,.85,.8,0,.2); bis('anstieg',32.92,1.5,.26)
    # ============================================================ 10 der Hieb geht daneben. Stille. „Nein.“ (33 bis 36)
    an('bass_einschlag',33.0,1.05,.8,0,.35,d=2.,aus=1.4); an('einschlag',33.0,.85,.9,0,.3); an('klaue-gegen-schwert',33.0,.42,.8,0,.4); an('dorf_erschrickt',33.12,.50,1.,.4,.35,d=1.2,aus=.6); flaeche('sand_schieben',33.05,34.0,.26,.7,0,.05,.5,0,.15); an('summen',33.1,.16,1.6,0,.3,d=1.6,aus=1.2); an('squeak',34.42,.26,1.25,-.1,.15); an('baby_kichert_1',34.62,.28,1.45,-.1,.15,d=.7,aus=.3); stoff(34.05,.3,.9,.1)
    # ============================================================ 11 es klettert auf seine Schulter. „Gut.“ (36 bis 40)
    an('menge_stoehnt',36.0,.34,1.,.4,.3,d=1.4,aus=.7); stoff(36.0,.3,.9,.1); stoff(36.2,.3,1.1,.4)
    for k_,t_ in enumerate((36.5,36.75,37.0,37.25,37.5,37.75,38.0,38.25)): an('klaps_stoff',t_,.16,_z(k_,1.4,1.8),.1-.02*k_,.05,d=.14,aus=.06); stoff(t_,.16,_z(k_*3,1.3,1.6),.1,.25)
    an('baby_lacht_kurz',37.35,.30,1.35,.1,.1); an('squeak',38.15,.20,1.3,0,.1); flaeche('schnurren',38.4,40.0,.46,1.35,0,.2,.3,0,.08); stoff(38.6,.24,1.,0)
    # ============================================================ 12 achter Tag: Fisch geklaut (39.7 bis 43)
    an('hop',39.75,.24,.9,.1,.15); brei(40.28,.36,1.2,.1); an('splat',40.4,.20,1.3,.05,.1); stoff(40.1,.4,.85); an('holzkiste_zerfaellt' if 0 else 'holzklotz',40.18,.42,.75,.1,.12,d=.35); an('schnueffeln',40.85,.40,1.3,-.2,.1,d=.5,aus=.2); an('zaehne_schnappen',41.50,.62,1.3,-.05,.12); an('luftballon_quietscht_1' if 0 else 'wisch_schnell',41.55,.4,1.2,-.1,.1); flaeche('sand_schieben',41.65,42.95,.42,1.3,0,.05,.2,0,.08); an('baby_kichert_2',41.95,.36,1.1,-.2,.15,d=.9,aus=.3); an('schlucken',42.60,.60,.85,.1,.12); stoff(41.7,.3,1.,.05); an('mann_lacht_tief',42.0,.20,1.15,.05,.12,d=.8,aus=.4)
    # ============================================================ 13 zehnter Tag: Regen, der Faecher wird ein Dach (43 bis 46.5)
    an('donner',43.15,.50,1.,-.3,.4,d=3.,aus=1.5); flaeche('regen_offen',42.95,46.5,.62,1.,0,.4,.6,0,.1,0,[(42.95,.5),(43.7,1.15),(44.2,.7),(45.8,.7),(46.5,.3)],AMB); flaeche('regen_fenster',43.95,46.2,.46,.8,0,.3,.4,0,.1,1500); brei(43.3,.4,.8,.2,.8); an('segel' if 0 else 'waesche_flattert',43.75,.60,.7,0,.2,d=.8,aus=.4); an('wumms',43.98,.34,.9,0,.25); flaeche('schnurren',44.2,46.0,.66,.85,0,.3,.3,0,.15); an('held_atem',44.9,.28,.85,0,.08,d=.9,aus=.3)
    for k_ in range(9): an('wassertropfen',44.1+.21*k_,.16,_z(k_,.9,1.5),_z(k_*3,-.5,.5),.15)
    # ============================================================ 14 vierzehnter Tag: wieder ein Monster, dasselbe Bild (46.3 bis 50.4)
    flaeche('dunkles_grollen',46.1,50.5,.60,.8,0,.5,.1,0,.3); platsch(46.45,.9,.75); flaeche('kiefer_krachen',46.3,47.1,.34,.7,0,.1,.2,0,.3); bis('anstieg',47.08,.8,.20); an('boss-gebruell',47.10,1.05,.75,0,.45,d=2.4,aus=1.); an('bass_einschlag',47.10,.7,.8,0,.3,d=1.6,aus=1.); flaeche('knurren_laut',48.3,50.5,.50,.62,0,.5,.1,0,.3); flaeche('herzschlag_laut',47.4,50.5,.62,.9,0,.4,.05,0,.05,1900); an('dorf_erschrickt',47.3,.34,.95,.4,.35,d=1.3,aus=.7); an('kette',47.05,.3,.9,0,.15,d=.6,aus=.3); stoff(46.6,.4,.85); stoff(49.3,.3,1.,.4)
    # ============================================================ 15 das Maul schlaegt zu. Nicht auf ihn! (50.4 bis 54.6)
    an('boss-gebruell',50.45,.95,.85,0,.3,d=.95,aus=.2); flaeche('beben_wuehlt',50.45,51.42,.80,.9,0,.1,.05,0,.25); flaeche('steinboden_bricht',50.55,51.4,.70,.8,0,.03,.1,0,.3); an('monster_bruellt',50.70,.85,.65,0,.35,d=.75,aus=.15); an('whoosh2',50.85,.8,.7,0,.2); an('sturzflug',50.75,.55,1.1,0,.2,d=.65,aus=.1); an('alle_rennen_raus' if 0 else 'dorf_erschrickt',50.9,.34,1.05,.4,.3,d=.6,aus=.2)
    an('kiefer_krachen',51.42,1.15,.7,0,.35); an('explosion_riesig',51.42,.90,.8,0,.35,d=2.8,aus=1.8); an('bass_einschlag',51.42,1.15,.65,0,.3,d=2.,aus=1.4); an('koenigshaki-welle',51.43,.60,.9,0,.4,d=2.,aus=1.2); flaeche('mond_sog',51.6,53.3,.46,.45,0,.2,.3,0,.6); an('herzschlag_laut',52.0,.85,.62,0,.1,d=.5,aus=.2,tp=1500); an('herzschlag_laut',52.75,.85,.62,0,.1,d=.5,aus=.2,tp=1500); flaeche('steinboden_bricht',51.8,53.3,.20,.4,.5,.2,.2,.2,.5); flaeche('leuchten',51.7,53.3,.30,.7,0,.4,.3,0,.5)
    an('knurren_laut',53.35,.7,.7,0,.3,d=.8,aus=.3); an('zaehne_schnappen',53.55,.8,.65,.1,.25); an('monster_schmerz',53.62,.85,.6,.2,.4,d=1.6,aus=.8); an('einschlag',53.90,1.,.7,.2,.3); an('explosion_riesig',53.9,.45,.7,.2,.3,d=1.8,aus=1.1); an('beben',54.5,.60,.8,.1,.3,d=1.4,aus=.9); an('monster_tod',54.5,.60,.7,.2,.4,d=2.4,aus=1.4); flaeche('sand_schieben',54.0,55.6,.34,.6,0,.1,.8,.1,.15)
    # ============================================================ 16 „Warum hilft es dir?“ „Ich hab einmal aufgehoert.“ (54.8 bis 61)
    an('menge_murmelt',55.0,.28,.9,.4,.3,d=2.2,aus=1.); flaeche('schnurren',56.6,61.2,.52,.55,0,.8,.3,-.1,.25); an('waesche_flattert',55.1,.40,.6,0,.25,d=1.,aus=.5); an('held_atem',57.6,.36,.85,0,.1,d=.9,aus=.3); stoff(56.8,.34,.9); an('metal',57.68,.36,.9,-.1,.2,d=.6,aus=.3); brei(57.7,.34,.9); an('hauch',59.5,.50,.6,-.1,.2,d=1.,aus=.5); stoff(59.6,.28,1.)
    an('ring_klang',60.10,.46,1.2,0,.6,d=2.,aus=1.3); an('warmer_klang',60.1,.55,.9,0,.5,d=1.6,aus=.9); an('klaps_stoff',60.1,.30,.8,0,.12)
    # ============================================================ 17 das naechste kommt. Beide drehen sich um, Sprung, Sekunde 0 (61 bis 66)
    flaeche('beben_wuehlt',61.25,62.2,.75,.85,0,.1,.3,.1,.25); flaeche('steinboden_bricht',61.6,62.4,.62,.75,0,.05,.3,.1,.3); an('monster_bruellt',61.85,.80,.62,.15,.4,d=1.8,aus=.8); an('kette',61.9,.42,1.,0,.15,d=.7,aus=.3); an('metal',62.15,.44,.85,0,.25,d=.7,aus=.4); stoff(61.9,.4,.9); flaeche('knurren_laut',62.3,65.0,.60,.6,0,.3,.1,0,.3); flaeche('herzschlag_laut',62.3,65.1,.60,1.,0,.3,.1,0,.05,1900); an('boss-gebruell',63.5,.85,.78,0,.4,d=2.1,aus=.5); an('held_kraft',64.85,.50,.95,0,.12,d=.5,aus=.2); brei(65.05,.5,.9); stoff(65.1,.4,1.); flaeche('feuerrad',64.9,E+.2,.34,1.,0,.4,.02,0,.2); bis('anstieg',65.98,1.2,.20); flaeche('knurren_laut',65.2,E+.25,.60,.60,0,.3,.01,0,.3)
    # ============================================================ Musik: Kampf; still bei der Qualle; warm beim Baby; dunkel bis zum Hieb; verspielt beim Wachsen; gross am Ende
    mus('kampf_trommeln',0,12.2,0.,.62,.01,1.2); mus('spannung_1',12.4,16.9,4.,.34,.8,.3); mus('warm_2',17.0,20.6,2.,.38,.4,.4); mus('warm_1',21.2,28.1,2.,.46,.6,.5); mus('spannung_2',28.1,32.97,2.,.58,.5,.02); mus('warm_1',35.6,40.0,12.,.44,.6,.3); mus('verspielt_1',40.1,42.95,0.,.46,.05,.2); mus('warm_2',43.0,46.2,8.,.50,.2,.3); mus('boss_dunkel',46.3,50.55,3.,.60,.2,.05); mus('kampf_trommeln',51.44,54.5,8.,.50,.02,.8); mus('warm_2',55.2,61.2,20.,.52,.8,.2); mus('segeln_triumph',61.7,E-.03,9.,.60,.1,.04); mus('kampf_trommeln',E-.03,E+.3,0.,.62,.005,.01)
    # ============================================================ Stimme
    S_=[]
    for i,(w,a,b,t) in enumerate(TEXT):
        if not os.path.exists(datei(i)): continue
        _K['v%d'%i]=None; o=f'/dev/shm/jv_{i}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',datei(i),'-ac','1','-ar','48000','-c:a','pcm_f32le',o],check=True); x=norm(wavfile.read(o)[1].astype(np.float64)); put(VO,x,ft(a),1.,dict(H=.0,E=.0,A=-.12,C=.16)[w],.10); S_.append((i,ft(a),len(x)/sr))
    # ============================================================ Hall und Mischung
    nh=int(2.0*sr); th_=np.arange(nh)/sr; IR=np.stack([lp(rs.randn(nh),3600,1)*np.exp(-th_*4.2)*np.minimum(1,th_/.006) for _ in range(2)],1); IR=hp(IR.T,160,1).T; IR/=np.sqrt((IR**2).sum(0)); na=np.stack([sg.fftconvolve(HALL[:,c],IR[:,c])[:N] for c in range(2)],1)*.32      # weites Tal
    e=np.abs(VO).max(1); w=int(.05*sr); e=np.convolve(e,np.ones(w)/w,'same'); e=sg.sosfiltfilt(sg.butter(2,4,'low',fs=sr,output='sos'),e).clip(0); e=np.minimum(1,e/.10); dm=np.ones(N)
    for t,tief,dd in((1.335,.2,.9),(33.0,.1,1.6),(51.42,.25,1.2),(61.72,.4,.7)): i=int(ft(t)*sr); m=int(dd*sr); dm[i:i+m]=np.minimum(dm[i:i+m],tief+(1-tief)*np.linspace(0,1,m)**2)
    st=np.ones(N)
    for a,b_,g in((1.24,1.325,.35),(32.90,32.99,.30),(34.0,35.1,.55),(51.33,51.41,.20)): st[int(ft(a)*sr):int(ft(b_)*sr)]=g
    st=sg.sosfiltfilt(sg.butter(1,25,'low',fs=sr,output='sos'),st)
    print('Musik/Geraeusch je Sekunde',[(i,P_(MU[i*sr:(i+1)*sr]),P_(FX[i*sr:(i+1)*sr]),P_(AMB[i*sr:(i+1)*sr])) for i in range(int(DF))])
    def misch(stimme):
        ev=e if stimme else 0*e; M=(FX*.95*(1-.40*ev)[:,None]+AMB*(1-.35*ev)[:,None]+MU*((1-.5*ev)*dm)[:,None]*.9+na*(1-.35*ev)[:,None])*st[:,None]; M=hp(M.T,30,2).T; M=M-.30*lp(M.T,95,1).T+.40*hp(M.T,1500,1).T; M=M/np.percentile(np.abs(M),99.7)*.60
        if stimme:
            V_=hp(VO.T,85,2).T; V_=V_+.28*hp(V_.T,2200,1).T; V_=V_/np.percentile(np.abs(V_[np.abs(V_).max(1)>.02]),99)*.80; bd=lambda x: sg.sosfiltfilt(sg.butter(3,(300,4000),'band',fs=sr,output='sos'),x.mean(1)); R=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); ve=np.convolve(np.abs(V_).max(1),np.ones(2880)/2880,'same'); vb,mb=bd(V_),bd(M); gm=np.ones(N)
            for i_,a,l_ in S_: i,j=int(a*sr),int((a+l_)*sr); ab=R(vb[i:j][ve[i:j]>.018])-R(mb[i:j]); hm=min(9.,max(0,11-ab)); gm[max(0,i-1500):j+1500]=np.minimum(gm[max(0,i-1500):j+1500],10**(-hm/20)); print(f'Zeile {i_+1}: Abstand {ab:.1f} dB, Rest -{hm:.1f}')
            M=M*np.convolve(np.pad(gm,2400,mode='edge'),np.hanning(4801)/np.hanning(4801).sum(),'valid')[:,None]+V_
        M=np.tanh(M*1.12)*.93; e_=int(DF*sr); M=M[:e_]; j=int(.012*sr); M[-j:]*=np.linspace(1,.0,j)[:,None]**.5
        wavfile.write('/dev/shm/tmj.wav',sr,M.astype(np.float32)); r_=subprocess.run(['ffmpeg','-hide_banner','-i','/dev/shm/tmj.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; L_=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r_)[-1]); gq=10**((-14-L_)/20); M=np.where(np.abs(M*gq)>.70,np.sign(M)*(.70+.17*np.tanh((np.abs(M*gq)-.70)/.17)),M*gq); print('LUFS vorher',L_,'Spitze',np.abs(M).max()); return M
    def raus(M,n): wavfile.write(WD+'/'+n,sr,(np.clip(M,-1,1)*32767).astype(np.int16)); print(n,'Lautheit je halbe Sekunde',[int(P_(M[int(i*sr/2):int((i+1)*sr/2)])) for i in range(int(DF*2))])
    raus(misch(False),'j_ton_ohne.wav')
    if S_: raus(misch(True),'j_ton.wav')
