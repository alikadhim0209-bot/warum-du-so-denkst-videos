"""Ton von 'Bei jeder Luege wird es groesser. Dann luegt ER'. Alle Klaenge aus der gemeinsamen ElevenLabs-Sammlung, hier nur gesetzt und gemischt. Zeiten = Skriptzeit (l_text.py); mit echter Stimme verschiebt ft() alles mit.
Stimme: stimme_l/l_01.mp3 .. l_15.mp3 (erst `l_text.py bauen`). Alle stehen in der Schiffskneipe, kurzer warmer Hall vom Holz."""
import numpy as np, sys, os, re, subprocess, math, types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from l_text import TEXT,ft,LANG,datei,DAUER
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
    from l_tanz import GH,GW,GF,GK,BLITZ,gross
    AU=.25        # Sturm vor dem Dach: solange es zu ist, dumpf und leise
    # ============================================================ Sturm draussen, Schiff knarrt, Regen am Fenster. Ende = Anfang
    flaeche('sturm',0,E+.3,.17,.85,0,.01,.05,0,.3,520,None,AMB); flaeche('regen_fenster',0,26.6,.10,1.,0,.01,.6,.15,.3,3400,None,AMB); flaeche('regen_fenster',41.9,E+.3,.10,1.,1.,.3,.05,.15,.3,3400,None,AMB); flaeche('holz_biegt',0,E+.3,.10,.7,0,.01,.05,-.2,.3,1400,[(0,.8),(3,1.2),(9,.6),(14,1.2),(20,.7),(26,2.2),(30,2.),(41.5,2.4),(43,.8),(50,.6),(E+.3,.8)],AMB); flaeche('kerzen_flackern',0,E+.3,.05,1.,0,.01,.05,.2,.1,0,None,AMB)
    flaeche('sturmwind',26.3,41.95,.58,.95,0,1.2,.10,.1,.3,0,[(26.3,.3),(27.7,1.),(30,.75),(33.6,.8),(36.3,.6),(41.4,.7),(41.9,1.)],AMB); flaeche('regen_offen',26.4,41.9,.36,1.,0,1.,.08,0,.3,0,None,AMB); flaeche('waesche_flattert',26.8,41.8,.14,.9,0,.6,.1,.3,.3,2600,None,AMB)
    for i_,b_ in enumerate(BLITZ): an('donner',b_+.16,(.85,.5,.5,.45,.42)[i_],(.9,1.,1.1,.95,.85)[i_],(-.3,.3,-.2,.3,0.)[i_],.4,d=2.6,aus=1.4)
    for t_,n_ in((3.9,'holzstufe_knarrt_2'),(9.4,'diele_knarrt'),(19.6,'holzstufe_knarrt_1'),(29.8,'creak'),(45.2,'holzstufe_knarrt_3'),(50.6,'diele_knarrt'),(56.2,'holzstufe_knarrt_2')): an(n_,t_,.22,.8,(-.4,.4)[int(t_)%2],.35,d=1.2,aus=.5)
    # ============================================================ Schritte aller Figuren aus dem Ablauf, auf Holz
    for G_,g_,r_,p_ in((GH,.44,.82,.15),(GW,.24,1.22,-.25),(GF,.30,1.02,.2),(GK,.34,.88,-.05)):
        for q_ in 'lr':
            for i_,(a_,b_,o_,z_,h_) in enumerate(G_.S[q_]):
                if math.dist(o_[:2],z_[:2])>.05 and b_-a_<.9: an('stiefel',b_-.03,g_,_z(i_+ord(q_),r_*.94,r_*1.07),p_,.14,d=.3,aus=.12); an('holzklotz',b_-.02,g_*.35,_z(i_*3+ord(q_),.6,.75),p_,.14,d=.2,aus=.1,tp=1400)
    def plopp(t,g,r,tief=0.):
        an('plopp',t,g,r,0,.15); an('plopp_2',t+.02,g*.7,r*.8,0,.15); an('boing',t+.05,g*.34,r*.9,.05,.15,d=.8,aus=.4)
        if tief: an('bass_einschlag',t,tief,1.05,0,.25,d=1.3,aus=.9); an('wumms',t,tief*.8,.9,0,.25)
    def schlurf(a,b,g,r,pan=0.): flaeche('sip',a,b-.02,g,r,.1,.08,.04,pan,.12); an('schluck_tasse',b+.06,g*1.1,r*.85,pan,.1); flaeche('fluessig_gurgelt',b+.03,b+.28,g*.4,r,0,.03,.1,pan,.1)
    def luege(t,g=.24): an('hauch',t,g,.62,0,.4); flaeche('unheimlich',t,t+1.1,g*.8,1.25,0,.2,.4,0,.5)
    def wahr(a,b,ton_): an('leuchten',a+.05,.30,1.1,0,.5,d=1.3,aus=.6); an('glitzer',a+.12,.36,1.,0,.5); an('klang_klavier_a',b,.44,ton_,0,.8)
    def luft(a,b,g,r): flaeche('hiss',a,b,g*.55,r,0,.02,.12,0,.25); flaeche('luftballon_quietscht_1',a,b,g*.5,r*.8,0,.02,.1,-.1,.2); flaeche('balloon',a,b+.1,g*.6,r*.7,0,.02,.15,.1,.2); flaeche('tuete_aufblasen',a,b,g*.4,r*.8,0,.05,.1,0,.2)
    # ============================================================ 1 es ist eben gewachsen, alle reissen die Haende hoch (0 bis 2.4)
    plopp(E-.35,1.,1.); an('boing',0.,.20,.95,0,.3,d=.5,aus=.4); an('dorf_erschrickt',.06,.62,1.05,0,.35,d=1.5,aus=.7); an('einatmen_schreck_frau',.10,.42,1.,-.2,.1); an('geschirr_bebt',.05,.22,1.1,.1,.2,d=.9,aus=.5); an('baby_kichert_1',.75,.42,.82,0,.15,d=1.3,aus=.4); flaeche('bauch_knurren',.95,2.2,.16,.9,0,.1,.3,0,.1); flaeche('zaehneklappern',1.1,5.0,.13,1.05,0,.3,.3,.25,.1)
    # ============================================================ 2 die Kelle zeigt, die Hand waechst mit (2.4 bis 5)
    an('swish',2.42,.34,.95,-.25,.1); an('stoff_jacke',2.45,.28,1.2,-.25,.08,d=.6); bis('anstieg',4.25,1.15,.16)
    # ============================================================ 3 der Fischer luegt: Rauch, Schlurf, Plopp (5 bis 8.4)
    an('klaps_stoff',5.33,.4,1.,.2,.08,d=.25); an('klaps_stoff',5.38,.4,1.05,.2,.08,d=.25); an('holz_klopf' if 0 else 'hop',5.42,.16,1.4,0,.1,d=.4,aus=.2); flaeche('herzrasen',5.0,7.2,.55,1.05,0,.3,.05,.1,.05); luege(5.95); schlurf(6.35,7.10,.62,1.12,.05); plopp(7.35,1.,.86); an('dorf_erschrickt',7.42,.42,1.12,0,.35,d=1.2,aus=.6); an('geschirr_bebt',7.36,.26,1.,.1,.2,d=.8,aus=.5); an('baby_kichert_2',7.75,.42,.76,0,.15,d=1.2,aus=.4)
    # ============================================================ 4 zweite Luege, es springt vom Tisch und knallt auf den Boden (8.4 bis 12.4)
    flaeche('stoff_wolle',8.7,10.7,.14,1.2,0,.1,.2,.2,.06); flaeche('herzrasen',8.8,11.3,.62,1.12,0,.3,.05,.1,.05); luege(9.95); schlurf(10.35,11.10,.68,1.,.1); an('luftballon_quietscht_2',11.17,.34,1.1,0,.15); an('hop',11.25,.42,.9,0,.15,d=.5,aus=.2); an('whoosh2',11.38,.5,.95,0,.2); plopp(11.52,1.1,.72,.35); an('metal',11.62,.3,.8,0,.4,d=.9,aus=.5); flaeche('seil_spannt',11.6,13.0,.16,.6,0,.02,.6,0,.3)
    an('haki-faust',11.80,.95,.84,.05,.35,d=1.5,aus=.9); an('bass_einschlag',11.80,.9,.95,0,.2,d=1.6,aus=1.); an('holz_treffer',11.80,.8,.7,0,.25); an('geschirr_bebt',11.82,.62,.95,0,.3,d=2.2,aus=1.); an('dorf_erschrickt',11.6,.62,1.,0,.4,d=1.5,aus=.7); an('tuer_auf',12.15,.5,.9,.5,.3); flaeche('alle_rennen_raus',11.75,14.3,.55,1.,0,.1,.5,.4,.35); an('tuerkrach',14.0,.28,1.1,.5,.4,d=.9,aus=.5)
    # ============================================================ 5 „Ich hab alles im Griff“ (12.4 bis 18.4)
    an('stoff_jacke',12.9,.34,.85,-.1,.08,d=.6); flaeche('schnueffeln',12.9,14.6,.24,.62,0,.2,.3,.1,.15); an('klaps_stoff',14.4,.42,.85,-.05,.1,d=.25); flaeche('knurren_hell',13.6,15.0,.14,.55,0,.3,.4,.1,.2); luege(14.85); schlurf(15.2,15.95,.78,.84,.1); flaeche('herzrasen',15.3,18.6,.70,1.1,0,.3,.5,0,.05); plopp(16.25,1.15,.58,.8); an('ballonknall',16.25,.35,.6,0,.3); an('erschrecken_mann',16.34,.5,.95,-.1,.15); an('dorf_erschrickt',16.36,.5,.95,0,.35,d=1.4,aus=.7)
    an('holz_treffer',16.42,.7,.8,0,.3); an('gefaengnis-ketten',16.44,.5,.8,0,.35,d=1.2,aus=.7); an('geschirr_bebt',16.36,.55,.85,0,.3,d=1.8,aus=.8); an('crack',16.46,.45,.8,0,.4); flaeche('seil_spannt',16.5,18.4,.24,.5,0,.05,.8,0,.35); an('mann_lacht_tief',17.0,.42,.78,0,.35,d=1.8,aus=.7)
    # ============================================================ 6 „Kann denn keiner helfen?“ Schwenk zur Ecke: einer isst Suppe (18.4 bis 23)
    an('stoff_jacke',18.45,.32,1.15,-.2,.08,d=.6); flaeche('menge_dreht',19.9,20.9,.22,1.2,0,.2,.3,0,.25); an('whoosh_sanft',20.45,.30,1.,.2,.3,d=.9); flaeche('sip',20.42,21.25,.72,.8,.1,.06,.1,.25,.15); an('schluck_tasse_2',21.3,.5,.85,.25,.12); an('holzklotz',21.74,.55,.95,.25,.15,d=.35); an('aufatmen_mann_2',21.8,.30,.85,.25,.1); an('stoff_jacke_2',21.92,.34,.9,.25,.08,d=.5); an('stuhl_knarrt_2',22.25,.42,.9,.25,.2)
    an('saebel',22.24,.5,.8,.25,.35,d=1.2,aus=.7); an('ring_klang',22.5,.42,.8,.25,.6,d=1.9,aus=1.2); flaeche('kette',22.2,23.9,.34,1.,0,.05,.4,.2,.2); an('feuerstoss',22.55,.22,1.2,.25,.3,d=.8,aus=.4)
    # ============================================================ 7 „Ich kann es toeten.“ Rauch kommt auch aus SEINEM Mund (23 bis 28.2)
    flaeche('kette',23.9,24.9,.16,.9,0,.1,.3,.15,.2); flaeche('unheimlich',24.25,25.5,.36,1.1,0,.2,.2,0,.5); luege(24.25,.34); schlurf(24.75,25.50,.95,.64,.05); plopp(25.80,1.2,.46,1.); flaeche('luftpumpe' if 0 else 'tuete_aufblasen',25.85,27.5,.42,.45,0,.05,.3,0,.3); flaeche('schlauchboot_quetscht',25.9,27.6,.34,.5,0,.1,.3,0,.3); bis('anstieg',27.7,1.8,.5); flaeche('beben',25.9,28.6,.62,.75,0,.3,.9,0,.3)
    an('holz_biegt',26.3,.8,.7,0,.35,d=1.6,aus=.5); an('crack',26.75,.55,.75,-.2,.4); an('holzkiste_zerfaellt',27.15,.50,.75,.2,.4,d=1.4,aus=.7); an('tuerkrach',27.72,.85,.7,0,.4,d=1.4,aus=.8); an('bass_einschlag',27.72,.8,.85,0,.25,d=1.6,aus=1.); an('dorf_erschrickt',26.0,.6,1.,0,.4,d=1.6,aus=.7); flaeche('herzrasen',26.0,30.3,.72,1.15,0,.4,.4,0,.05); an('mann_lacht_tief',27.5 if 0 else 28.05,.0001,.6)
    # ============================================================ 8 „Du luegst?“ Er schaut weg (28.2 bis 30.2)
    an('swish',28.3,.4,.9,-.05,.1); an('stoff_jacke',28.35,.34,.9,0,.08,d=.5); an('schlucken',29.0,.72,.9,.2,.06); an('kette',29.55,.34,1.1,.2,.2,d=.5,aus=.2)
    # ============================================================ 9 der Kampf: drei Schnitte, alle gehen wieder zu (30.2 bis 35)
    an('held_kraft',30.45,.7,.85,.15,.12,d=.8,aus=.2); flaeche('kette',30.2,33.9,.26,1.15,0,.05,.4,.1,.2); an('whoosh2',31.0,.75,.9,.1,.25); an('landung',31.24,.7,.95,.05,.2,d=.5); an('holzklotz',31.24,.6,.6,.05,.2)
    an('hieb_schwer',31.45,1.,.9,0,.3); an('mond_sog' if 0 else 'saebel',31.47,.7,.9,.1,.4,d=1.1,aus=.6); an('schnitte_platzen',31.52,.6,.9,0,.3,d=.7,aus=.3); an('luftballon_quietscht_2',31.98,.30,.8,0,.2)
    an('hieb_schwer',32.12,1.,1.,0,.3); an('feuerstoss',32.14,.8,1.1,-.1,.35,d=1.,aus=.5); an('schnitte_platzen',32.20,.6,1.,0,.3,d=.7,aus=.3); an('luftballon_quietscht_2',32.68,.30,.72,0,.2)
    an('held_kraft',32.95,.8,.95,0,.12,d=.7,aus=.2); an('iai_blitz',33.1,.8,1.,0,.35,d=1.1,aus=.6); an('feuerrad',33.12,.7,1.1,0,.3,d=.8,aus=.3); an('hieb_schnell',33.28,.9,1.,0,.3); an('landung',33.5,.65,.95,0,.2,d=.5); an('schlauchboot_quetscht' if 0 else 'luftballon_quietscht_1',33.78,.34,.7,0,.2); an('held_atem',33.9,.45,.9,0,.08,d=.8)
    flaeche('loewe_gaehnt',34.02,34.95,.85,.95,0,.05,.1,0,.35); an('pfeil_brummen' if 0 else 'klaps_stoff',35.01,1.,.7,0,.2,d=.3); an('treffer',35.02,1.,.8,0,.3,d=.9,aus=.5); an('bass_einschlag',35.02,.6,1.2,0,.2,d=1.,aus=.7)
    # ============================================================ 10 er fliegt quer durch die Kneipe (35 bis 36.4)
    an('sturzflug' if 0 else 'whoosh2',35.25,.9,.85,.1,.3); an('erschrecken_mann_2',35.08,.6,.8,.1,.15); flaeche('kette',35.1,36.5,.50,1.1,0,.02,.4,.2,.25); an('mehlsack_plumps',35.74,1.1,.72,.1,.2); an('haki-faust',35.74,.7,.95,.1,.3,d=1.2,aus=.7); an('holz_treffer',35.75,.7,.85,.1,.25); flaeche('schuh_bremst',35.78,36.2,.28,.7,0,.02,.15,.1,.15); an('klaue-gegen-schwert',36.0,.42,.9,.1,.4,d=1.2,aus=.8); an('metal',36.05,.5,.7,.2,.3,d=.9,aus=.5); an('aufatmen_mann',36.45,.34,.8,.1,.1)
    # ============================================================ 11 „Sagt ihm was Wahres!“ (36.4 bis 38.4)
    an('swish',36.42,.36,1.,-.2,.1); flaeche('herzrasen',36.2,41.2,.62,1.05,0,.4,.3,0,.05); flaeche('knurren_tief',36.4,41.2,.20,.7,0,.5,.1,0,.4)
    # ============================================================ 12 der Fisch: die Haende rutschen zusammen, Licht, die Ohren klappen zu (38.4 bis 42.6)
    an('stoff_jacke',38.95,.34,1.05,0,.08,d=.6); flaeche('luftballon_quietscht_2' if 0 else 'stoff_wolle',39.3,40.8,.24,1.2,0,.1,.2,0,.06); wahr(40.3,41.22,.75)
    an('klaps_stoff',41.28,.95,.6,-.15,.25,d=.35); an('klaps_stoff',41.30,.95,.62,.15,.25,d=.35); luft(41.32,42.05,1.,.62); an('schweres' if 0 else 'tuba',41.95,.30,.9,0,.3,d=1.,aus=.5)
    an('tuerkrach',41.81,1.1,.62,0,.45,d=1.8,aus=1.); an('bass_einschlag',41.81,1.1,.8,0,.25,d=1.8,aus=1.2); an('haki-faust',41.81,.9,.72,0,.4,d=1.6,aus=1.); an('geschirr_bebt',41.83,.7,.85,0,.3,d=2.2,aus=1.); an('holzkiste_zerfaellt',41.9,.4,.9,.2,.4,d=1.2,aus=.6); an('donner',41.9,.3,.7,0,.4,d=2.,aus=1.2)
    # ============================================================ 13 der Kapitaen kann nicht schwimmen (42.1 bis 44.4)
    for k in range(4): an('swish',42.25+.36*k,.26,_z(k,.75,.95),(-.15,.15)[k%2],.1); an('stoff_jacke',42.3+.36*k,.22,.9,(-.15,.15)[k%2],.08,d=.35)
    wahr(43.3,44.08,.89); an('klaps_stoff',44.12,.8,.75,0,.2,d=.3); luft(44.14,44.82,.85,.82)
    # ============================================================ 14 die Suppe ist von letzter Woche (44.6 bis 47.2)
    an('klaps_stoff',45.1,.42,1.1,-.1,.08,d=.25); an('swish',45.95,.24,1.1,-.1,.1); wahr(45.9,46.60,1.); an('klaps_stoff',46.62,.8,.85,0,.2,d=.3); luft(46.66,47.35,.8,1.02); an('fluessig_gurgelt',46.15,.26,1.2,.3,.15,d=.5,aus=.2)
    # ============================================================ 15 es huepft ueber den Tisch vor den Helden: „Und du?“ (46.8 bis 51.4)
    an('hop',46.86,.5,.8,0,.2,d=.5,aus=.2); an('whoosh2',47.0,.55,.85,0,.25); an('haki-faust',47.38,.75,.95,.05,.3,d=1.2,aus=.7); an('holz_treffer',47.38,.7,.8,.05,.25); an('geschirr_bebt',47.4,.38,1.,0,.25,d=1.2,aus=.6); an('luftballon_quietscht_2',47.52,.26,.75,.05,.15); flaeche('bauch_knurren',48.0,49.2,.20,.7,0,.1,.3,.05,.12); an('klaps_stoff',48.6,.24,1.2,-.1,.06,d=.25)
    flaeche('herzschlag_laut',49.8,54.5,.95,.88,0,.8,.3,.1,.06,2200,[(49.8,.4),(51.5,.9),(53.4,1.1),(54.4,.7)]); an('stoff_jacke',50.6,.36,.85,.15,.08,d=.8); an('held_atem',51.1,.5,.85,.15,.06,d=.8); an('klaps_stoff',51.35,.30,.8,.15,.06,d=.25)
    # ============================================================ 16 „Ich hab Angst. Jeden Tag.“ das Licht geht aus ihm heraus (51.6 bis 56.4)
    an('hauch',53.4,.34,.8,.15,.2); wahr(53.5,54.42,1.19); luft(54.5,55.3,.8,1.35); flaeche('luftballon_quietscht_1',55.0,55.9,.34,1.5,0,.05,.15,.2,.2); [an('swish',t,.34,r,p,.15) for t,r,p in((54.62,1.1,.3),(54.95,1.2,-.3),(55.3,1.35,.3),(55.62,1.5,-.15))]; an('plopp_2',56.12,.5,1.5,.1,.15); an('klaps_stoff',56.12,.34,1.2,.1,.08,d=.2); an('baby_kichert_2',56.3,.42,1.35,.05,.1,d=1.,aus=.4); an('mann_lacht_tief' if 0 else 'lachen_leise_mann_2',56.45,.30,1.,.1,.1)
    # ============================================================ 17 er setzt es auf den Tisch, „Kommst du mal wieder?“ (56.3 bis 59.4)
    an('stoff_jacke_2',56.4,.34,.85,.05,.08,d=.8); an('holz_klopf',57.3,.30,1.2,0,.1,d=.25); flaeche('stoff_wolle',56.0,57.2,.12,1.1,0,.1,.2,-.3,.1); an('baby_kichert_1',58.05,.26,1.5,0,.1,d=.9,aus=.3); flaeche('kette',57.9,59.4,.26,1.05,0,.1,.3,.3,.2); an('ring_klang',58.7,.24,.9,.3,.5,d=1.5,aus=1.); an('lachen_leise_frau_2',56.9,.26,1.,-.2,.12)
    # ============================================================ 18 „Klar.“ Rauch. Schlurf. Plopp. (59.5 bis 61.4)
    luege(59.98,.3); schlurf(60.2,60.85,.62,1.5,0.)
    # ============================================================ Musik: lustig schleichend, steigt mit jedem Plopp, bricht ab, wenn der Held luegt
    mus('verspielt_1',0,5.0,2.,.34,.05,.3); mus('schleich',5.0,7.22,0.,.34,.1,.03); mus('verspielt_1',7.7,9.6,9.,.34,.1,.3); mus('schleich',9.6,11.1,6.,.38,.2,.03); mus('spannung_2',12.3,16.12,2.,.36,.5,.03); mus('spannung_1',16.9,20.3,6.,.46,.3,.5); mus('segeln_triumph',22.15,25.42,1.,.52,.15,.03); mus('boss_dunkel',25.86,28.15,2.,.58,.02,.12); mus('kampf_trommeln',30.15,34.0,0.,.62,.05,.10); mus('spannung_2',36.3,40.6,10.,.46,.5,.5); mus('warm_1',40.5,41.25,2.,.30,.3,.05); mus('verspielt_2',42.3,47.3,3.,.40,.3,.2); mus('traurig_1',48.3,54.4,2.,.52,1.,.25); mus('warm_2',54.6,60.75,2.,.52,.3,.04); mus('verspielt_1',E-.30,E+.3,0.,.30,.05,.01)
    # ============================================================ Stimme
    S_=[]
    for i,(w,a,b,t) in enumerate(TEXT):
        if not os.path.exists(datei(i)): continue
        _K['v%d'%i]=None; o=f'/dev/shm/lv_{i}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',datei(i),'-ac','1','-ar','48000','-c:a','pcm_f32le',o],check=True); x=norm(wavfile.read(o)[1].astype(np.float64)); put(VO,x,ft(a),1.,dict(H=.12,W=-.12,F=.10,K=.0)[w],.10); S_.append((i,ft(a),len(x)/sr))
    # ============================================================ Hall und Mischung
    nh=int(1.5*sr); th_=np.arange(nh)/sr; IR=np.stack([lp(rs.randn(nh),3600,1)*np.exp(-th_*6.0)*np.minimum(1,th_/.006) for _ in range(2)],1); IR=hp(IR.T,160,1).T; IR/=np.sqrt((IR**2).sum(0)); na=np.stack([sg.fftconvolve(HALL[:,c],IR[:,c])[:N] for c in range(2)],1)*.45      # Holzraum
    e=np.abs(VO).max(1); w=int(.05*sr); e=np.convolve(e,np.ones(w)/w,'same'); e=sg.sosfiltfilt(sg.butter(2,4,'low',fs=sr,output='sos'),e).clip(0); e=np.minimum(1,e/.10); dm=np.ones(N)
    for t,tief,dd in((0.,.4,.8),(7.35,.35,.8),(11.52,.3,.9),(11.80,.3,.9),(16.25,.25,1.1),(25.80,.15,1.2),(27.72,.35,.9),(35.02,.1,1.1),(35.74,.3,.9),(41.81,.15,1.2),(47.38,.3,.9),(61.05,.3,.6)): i=int(ft(t)*sr); m=int(dd*sr); dm[i:i+m]=np.minimum(dm[i:i+m],tief+(1-tief)*np.linspace(0,1,m)**2)
    st=np.ones(N)
    for a,b_,g in((7.20,7.33,.35),(11.38,11.50,.4),(16.10,16.23,.35),(25.60,25.78,.2),(31.34,31.45,.4),(34.90,35.0,.3),(60.92,61.04,.3)): st[int(ft(a)*sr):int(ft(b_)*sr)]=g
    st=sg.sosfiltfilt(sg.butter(1,25,'low',fs=sr,output='sos'),st)
    print('Musik/Geraeusch je Sekunde',[(i,P_(MU[i*sr:(i+1)*sr]),P_(FX[i*sr:(i+1)*sr]),P_(AMB[i*sr:(i+1)*sr])) for i in range(int(DF))])
    def misch(stimme):
        ev=e if stimme else 0*e; M=(FX*.95*(1-.40*ev)[:,None]+AMB*(1-.35*ev)[:,None]+MU*((1-.5*ev)*dm)[:,None]*.9+na*(1-.35*ev)[:,None])*st[:,None]; M=hp(M.T,30,2).T; M=M-.30*lp(M.T,95,1).T+.40*hp(M.T,1500,1).T; M=M/np.percentile(np.abs(M),99.7)*.60
        if stimme:
            V_=hp(VO.T,85,2).T; V_=V_+.28*hp(V_.T,2200,1).T; V_=V_/np.percentile(np.abs(V_[np.abs(V_).max(1)>.02]),99)*.80; bd=lambda x: sg.sosfiltfilt(sg.butter(3,(300,4000),'band',fs=sr,output='sos'),x.mean(1)); R=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); ve=np.convolve(np.abs(V_).max(1),np.ones(2880)/2880,'same'); vb,mb=bd(V_),bd(M); gm=np.ones(N)
            for i_,a,l_ in S_: i,j=int(a*sr),int((a+l_)*sr); ab=R(vb[i:j][ve[i:j]>.018])-R(mb[i:j]); hm=min(9.,max(0,11-ab)); gm[max(0,i-1500):j+1500]=np.minimum(gm[max(0,i-1500):j+1500],10**(-hm/20)); print(f'Zeile {i_+1}: Abstand {ab:.1f} dB, Rest -{hm:.1f}')
            M=M*np.convolve(np.pad(gm,2400,mode='edge'),np.hanning(4801)/np.hanning(4801).sum(),'valid')[:,None]+V_
        M=np.tanh(M*1.12)*.93; e_=int(DF*sr); M=M[:e_]; j=int(.012*sr); M[-j:]*=np.linspace(1,.0,j)[:,None]**.5
        wavfile.write('/dev/shm/tml.wav',sr,M.astype(np.float32)); r_=subprocess.run(['ffmpeg','-hide_banner','-i','/dev/shm/tml.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; L_=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r_)[-1]); gq=10**((-14-L_)/20); M=np.where(np.abs(M*gq)>.70,np.sign(M)*(.70+.17*np.tanh((np.abs(M*gq)-.70)/.17)),M*gq); print('LUFS vorher',L_,'Spitze',np.abs(M).max()); return M
    def raus(M,n): wavfile.write(WD+'/'+n,sr,(np.clip(M,-1,1)*32767).astype(np.int16)); print(n,'Lautheit je halbe Sekunde',[int(P_(M[int(i*sr/2):int((i+1)*sr/2)])) for i in range(int(DF*2))])
    raus(misch(False),'l_ton_ohne.wav')
    if S_: raus(misch(True),'l_ton.wav')
