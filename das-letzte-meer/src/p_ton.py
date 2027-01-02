"""Ton von „Kein MONSTER frisst sie, aber heute hat eins GEBLUTET“. Alle Klaenge aus der gemeinsamen ElevenLabs-Sammlung, hier nur gesetzt und gemischt. Zeiten = Skriptzeit (p_text.py); mit echter Stimme verschiebt ft() alles mit.
Stimme: stimme_p/p_01.mp3 .. (erst `p_text.py bauen`). Draussen auf dem trockenen Meeresboden, weiter Hall; in den Seifenblasen dumpf wie unter Wasser."""
import numpy as np, sys, os, re, subprocess, math, types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from p_text import TEXT,ft,LANG,datei,DAUER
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
    from p_tanz import GH,GK,GF,HUPF,HUPF2,lupe_r as U
    # ============================================================ Umgebung: leichter Wind, Wimpel, Wasser im Eimer; in den Blasen fast weg. Ende = Anfang
    leise=[(0,1.1),(5,1),(11.5,.8),(11.9,.05),(17.4,.05),(17.5,.7),(21,1.1),(31.4,.8),(31.9,.05),(38.1,.05),(38.2,1.1),(44,1.3),(50.9,1.2),(51.0,.2),(53.0,.2),(53.2,1.3),(57.3,1.2),(58.6,.5),(61,.9),(E+.3,1.1)]
    flaeche('wind',0,E+.3,.16,1.,0,.01,.05,0,.2,1400,leise,AMB); flaeche('waesche_flattert',0,E+.3,.07,1.,0,.01,.05,.4,.25,0,leise,AMB); flaeche('bugwelle_ruhig',0,E+.3,.06,1.2,0,.01,.05,-.2,.2,0,leise,AMB)
    # ============================================================ Schritte aus dem Ablauf, auf Sand
    for G_,g_,r_,p_ in((GH,.36,.84,.15),(GK,.16,1.3,.05),(GF,.17,1.25,-.15)):
        for q_ in 'lr':
            for i_,(a_,b_,o_,z_,h_) in enumerate(G_.S[q_]):
                if math.dist(o_[:2],z_[:2])>.05 and b_-a_<.9 and 0<b_<65.9 and not(G_ is GF and 50.3<b_<52.3): x_=U(b_); an('stiefel' if G_ is GH else 'holzklotz',x_-.03,g_*(.6 if G_ is not GH else 1),_z(i_+ord(q_),r_*.92,r_*1.05),p_,.10,d=.25,aus=.12); an('sand_schieben',x_-.06,g_*.6,_z(i_*3+ord(q_),1.,1.4),p_,.05,d=.24,aus=.12)
    def stoff(t,g=.32,r=1.,p=0.,d=.6,n=''): an('stoff_jacke'+n,t,g,r,p,.08,d=d)
    def gummi(a,b,g,r,p=0.): flaeche('schlauchboot_quetscht',a,b,g,r,0,.08,.15,p,.2)
    for a_,c_,h_ in HUPF: an('luftballon_quietscht_1',a_,.10+.3*h_,1.25,.2,.12,d=.22,aus=.1); an('mehlsack_plumps',c_-.02,.16+.8*h_,1.5,.2,.12); an('splat',c_,.10,1.4,.2,.1,d=.16,aus=.08)
    for a_,c_,h_ in HUPF2: an('mehlsack_plumps',c_-.02,.35+1.1*h_,.75,.3,.25); an('landung',c_,.40,.8,.3,.25); gummi(a_-.05,a_+.3,.22,.7,.3)
    # ============================================================ 1 sie putzt im Maul: Buerste, Schaum, die Schnecke schnurrt (0 bis 2.6)
    for k0,t0_,t1_ in((0,0.,2.36),(66,-.05,0.)):
        for k_ in range(int((t1_-t0_)/.25)+1): t_=k0+t0_+.25*k_; an('besen_fegt',max(0,t_-.02),.62,_z(k_,1.25,1.5),.15,.08,d=.24,aus=.08); an('schaum',max(0,t_),.20,_z(k_*3,1.2,1.5),.15,.1,d=.22,aus=.1)
    flaeche('schnurren',0,2.7,.46,.55,0,.01,.3,0,.2); an('squeak',.62,.16,1.5,.15,.15); an('squeak',1.62,.16,1.6,.15,.15); an('glitzer',.05,.14,1.3,.2,.4,d=1.2,aus=.7)
    # ============================================================ 2 das Maul geht zu, tok tok, es geht wieder auf (2.5 bis 5)
    gummi(2.55,3.55,.44,.62); flaeche('dunkles_grollen',2.6,4.2,.26,.9,0,.2,.3,0,.3); stoff(2.9,.24,1.15); an('schlucken',3.25,.24,.6,0,.3); an('holz_klopf',3.685,.72,1.35,0,.35,d=.3,aus=.15); an('holz_klopf',3.925,.72,1.42,0,.35,d=.3,aus=.15); an('glas_abstellen',3.69,.22,1.3,0,.3); an('glas_abstellen',3.93,.22,1.35,0,.3); an('loewe_brummt_verlegen',4.15,.42,.75,0,.3,d=.9,aus=.4); gummi(4.25,4.85,.44,.75)
    # ============================================================ 3 die Schlange: Flug an allen vorbei (5 bis 7.7)
    an('whoosh_sanft',4.95,.34,1.,0,.3); an('mann_lacht_tief' if 0 else 'baby_brabbelt' if 0 else 'luftballon_quietscht_2',5.35,.16,1.3,.3,.2,d=.5,aus=.2); an('loewe_gaehnt',5.65,.46,.9,.25,.3,d=1.5,aus=.5); an('knurren_hell',5.95,.34,1.2,.1,.25,d=.9,aus=.3); flaeche('dunkles_grollen',6.5,8.1,.50,.62,0,.5,.5,.2,.4); an('kette',5.8,.20,1.,.2,.2,d=.5,aus=.2); an('whoosh2',7.55,.34,1.1,0,.2)
    # ============================================================ 4 Sprung hinaus, „Der Naechste, bitte!“, das Maul glaenzt (7.4 bis 10.2)
    an('hop',7.42,.34,1.2,0,.15); stoff(7.45,.34,1.2); an('landung',8.02,.36,1.5,0,.15); an('sand_schieben',8.02,.40,1.3,0,.1,d=.4,aus=.2); gummi(8.15,8.72,.40,.7); an('thud',8.72,.46,.8,0,.25); an('glitzer',8.90,.46,1.3,.1,.5,d=1.,aus=.5); an('ring_klang',8.92,.20,2.2,.1,.5,d=1.,aus=.8); an('glitzer',9.53,.34,1.5,-.1,.5,d=.8,aus=.4); an('loewe_brummt_verlegen',9.0,.24,.7,0,.3,d=.8,aus=.4)
    # ============================================================ 5 sie pustet die Seifenblase; hinein ins Riff (10.2 bis 17.4)
    an('hauch',10.20,.44,1.3,-.1,.12,d=.9,aus=.3); flaeche('luftballon_quietscht_1',10.3,11.2,.10,.7,0,.2,.3,-.1,.3); flaeche('blubbern_darm',10.3,11.4,.16,1.6,0,.1,.3,-.1,.2); flaeche('glitzer',10.9,11.9,.22,1.1,0,.3,.3,0,.4); an('plopp_2',11.72,.50,.6,0,.4); an('wassertropfen',11.75,.46,.6,0,.5)
    def riff(a,b): flaeche('magen_raum',a,b,.36,1.1,0,.15,.06,0,.4,900); flaeche('blubbern_darm',a,b,.15,1.5,0,.2,.05,.1,.3,2400); flaeche('leuchten',a+.1,b,.16,1.2,0,.5,.05,0,.6)
    riff(11.75,17.42); gummi(12.0,12.6,.22,.5,.15)
    for k_ in range(9): an('glas_wischen',13.5+.44*k_,.17,_z(k_,1.7,2.2),.05,.3,d=.15,aus=.07); an('wassertropfen',13.6+.44*k_,.09,_z(k_*3,1.4,2.),.05,.4)
    an('klang_klavier_a',15.6,.18,1.,0,.5); flaeche('schnurren',13.8,17.2,.20,.5,0,.5,.1,.2,.2,1200); bis('klang_anstieg_am',17.44,1.3,.16)
    # ============================================================ 6 PLATZ. Schrei, Blut (17.44 bis 20.5)
    an('ballonknall',17.44,1.05,.95,0,.25); an('bass_einschlag',17.45,.80,.95,0,.3,d=1.6,aus=1.1); an('monster_schmerz',17.46,.95,1.5,.1,.35,d=1.5,aus=.5); an('schwein_quiekt',17.50,.40,1.0,.1,.25,d=.9,aus=.3); an('splat',17.47,.55,1.,.1,.15); an('einatmen_schreck_frau',17.62,.30,1.25,-.15,.15,d=.5,aus=.2); stoff(17.5,.34,1.2,-.1)
    for k_,t_ in enumerate((18.0,18.42,18.84,19.26,19.9,20.5)): an('wassertropfen',t_+.3,.22,_z(k_,.7,.9),.1,.2)
    an('junge_weint',18.75,.30,1.35,.15,.2,d=1.9,aus=.6); an('kind_schnieft',20.55,.26,1.3,.15,.15)
    # ============================================================ 7 alle Koepfe drehen sich zu ihr (20.5 bis 26)
    an('menge_dreht',20.55,.34,.8,.2,.3,d=1.,aus=.4); flaeche('dunkles_grollen',20.6,30.,.46,.75,0,.6,.8,.1,.35); an('hiss',20.95,.46,.8,.15,.25,d=1.2,aus=.5); an('knurren_laut',21.35,.52,.8,.25,.35,d=1.4,aus=.5); an('monster_bruellt',21.9,.40,.5,.1,.5,d=2.2,aus=1.); an('bass_einschlag',20.9,.50,.75,0,.3,d=1.8,aus=1.2); flaeche('herzschlag_laut',21.8,25.2,.50,1.15,0,.5,.3,0,.05,1900); stoff(23.25,.20,1.3); an('kind_schnieft',24.65,.20,1.2,0,.12)
    an('metal',24.85,.44,.9,.2,.3,d=.8,aus=.4); an('saebel',24.95,.40,.9,.2,.3); an('kette',24.8,.30,1.,.2,.2,d=.6,aus=.3); an('knurren_laut',25.1,.40,.72,.1,.35,d=1.1,aus=.4)
    # ============================================================ 8 „Ich auch nicht.“ Es sind zwei (26 bis 30.3)
    an('menge_stoehnt',26.45,.30,1.1,.1,.3,d=1.3,aus=.6); an('gasp',26.5,.34,1.2,.1,.15,d=.7,aus=.3); stoff(26.9,.20,1.2); flaeche('uhr_tickt',26.4,30.2,.20,.8,0,.5,.4,0,.3); an('bass_einschlag',29.38,.62,.8,0,.35,d=1.8,aus=1.2); an('laterne_bong',29.38,.34,.6,0,.5,d=2.,aus=1.4); an('zaehneklappern',29.7,.16,1.3,.3,.15,d=.9,aus=.4)
    # ============================================================ 9 zweite Blase: der Doppelgaenger tanzt und beisst (30.2 bis 38.1)
    flaeche('blubbern_darm',30.2,31.6,.20,1.5,0,.1,.3,-.2,.2); an('plopp',30.25,.34,.9,-.2,.2); an('plopp_2',31.9,.50,.55,0,.4); an('wassertropfen',31.93,.46,.55,0,.5); riff(31.92,38.14)
    for k_ in range(9): an('wisch_schnell',32.5+.604*k_,.11,_z(k_,.6,.8),(-.15,.15)[k_%2],.3,d=.3,aus=.15); an('wassertropfen',32.6+.604*k_,.15,(1.2,1.5)[k_%2],(-.15,.15)[k_%2],.4)
    bis('anstieg',36.68,1.2,.18); an('zaehne_schnappen',36.66,.75,1.35,0,.35); an('bass_einschlag',36.68,.70,.9,0,.4,d=1.5,aus=1.); an('splat',36.70,.46,.9,0,.25); flaeche('fluessig_gurgelt',36.8,38.0,.24,.9,0,.1,.1,0,.3); an('monster_schmerz',36.78,.30,1.9,0,.4,d=.8,aus=.4,tp=1500)
    an('ballonknall',38.16,.95,1.05,0,.25); an('bass_einschlag',38.17,.50,1.,0,.3,d=1.3,aus=.9)
    # ============================================================ 10 „Sie ist die Falsche!“ Die Maeuler kommen naeher (38.3 bis 43.5)
    stoff(38.7,.34,1.2,-.1); stoff(38.75,.34,1.1,.1); an('swish',38.72,.40,1.1,0,.15); flaeche('dunkles_grollen',40.5,50.9,.56,.62,0,.8,.02,0,.4); an('knurren_laut',41.2,.62,.72,-.25,.35,d=1.5,aus=.5); an('hiss',41.8,.50,.7,.25,.3,d=1.3,aus=.5); an('monster_bruellt',42.1,.55,.48,0,.5,d=2.,aus=.9); flaeche('fluessig_schwappt',42.0,43.6,.16,.7,0,.3,.3,-.1,.2); flaeche('herzschlag_laut',41.2,43.7,.60,1.,0,.4,.1,0,.05,1900)
    # ============================================================ 11 „Lacht mal.“ Die eine lacht warm, die andere zeigt ihre Zaehne (43.8 bis 50.3)
    an('lachen_leise_frau_2',45.10,.42,1.25,-.05,.12,d=1.2,aus=.4); an('baby_lacht_kurz',45.3,.14,1.1,-.05,.1); an('glitzer',45.98,.34,1.4,0,.4,d=.8,aus=.4); an('warmer_klang',45.2,.28,1.,0,.5,d=1.5,aus=1.)
    flaeche('herzschlag_laut',46.7,50.3,.66,.8,0,.5,.1,0,.05,1900,[(46.7,.5),(48.,.9),(50.2,1.25)]); an('junge_kichert_gemein',47.05,.24,1.15,0,.25,d=.95,aus=.4); flaeche('kiefer_krachen',48.05,49.2,.34,1.15,0,.1,.1,0,.3); an('faden_sirren',48.1,.24,.8,0,.4,d=1.2,aus=.5); an('saebel',48.95,.34,1.3,0,.4); an('unheimlich',47.9,.40,1.,0,.4,d=2.3,aus=.8); bis('anstieg',50.92,1.9,.30)
    # ============================================================ 12 sie springt, beisst in die Mondklinge, die Zeit steht (50.2 bis 53)
    an('hiss',50.15,.62,1.15,-.1,.2,d=.7,aus=.15); an('zombie_biss',50.35,.60,1.2,-.1,.2,d=.6,aus=.1); stoff(50.35,.5,1.2); an('whoosh2',50.5,.60,1.1,-.1,.2); an('kette',50.5,.44,1.,.1,.2,d=.5,aus=.2); an('landung',50.42,.30,1.4,-.1,.15)
    an('klaue-gegen-schwert',50.935,1.0,1.05,0,.4); an('einschlag',50.935,.85,1.1,0,.3); an('bass_einschlag',50.94,1.05,.8,0,.35,d=2.1,aus=1.4); an('zaehne_schnappen',50.93,.8,1.,0,.25); an('koenigshaki-welle',50.95,.40,1.1,0,.4,d=1.6,aus=1.); flaeche('mond_sog',51.05,52.95,.44,.5,0,.15,.2,0,.5); flaeche('funken',50.97,52.8,.30,.55,0,.05,.5,0,.4); flaeche('leuchten',51.1,52.9,.24,.7,0,.4,.2,0,.5); an('herzschlag_laut',51.45,.85,.62,0,.1,d=.5,aus=.2,tp=1500); an('herzschlag_laut',52.25,.85,.62,0,.1,d=.5,aus=.2,tp=1500); an('glas_abstellen',51.35,.22,.5,.2,.5); an('knurren_laut',52.0,.30,1.1,-.1,.3,d=1.,aus=.5)
    # ============================================================ 13 er schleudert sie fort. „Zaehne putzen.“ (53 bis 55)
    an('held_kraft',52.95,.66,.95,.1,.12,d=.6,aus=.2); an('hieb_schwer',52.98,.90,.85,.1,.2); an('whoosh2',53.12,.75,.8,.1,.25); an('kette',53.05,.50,.9,0,.2,d=.7,aus=.3); an('monster_schmerz',53.28,.55,1.45,0,.4,d=.8,aus=.3); x_=U(52.20); an('landung',x_,.60,.9,0,.3); an('mehlsack_plumps',x_,.6,1.,0,.25); flaeche('sand_schieben',x_,x_+.9,.40,.9,0,.03,.5,0,.15)
    # ============================================================ 14 Alle Maeuler gehen auf. Sie rennt. SCHNAPP (54.8 bis 58.4)
    flaeche('dunkles_grollen',54.6,57.3,.72,.7,0,.5,.02,0,.4); an('knurren_laut',54.9,.66,.8,.35,.3,d=1.2,aus=.4); an('hiss',55.1,.50,.75,-.35,.3,d=1.,aus=.4); an('boss-gebruell',55.35,.90,.62,0,.45,d=2.,aus=.5); an('schreie_flucht',55.75,.42,1.25,0,.25,d=1.55,aus=.1); an('held_atem',56.2,.30,1.6,0,.1,d=.9,aus=.2); flaeche('beben_wuehlt',55.9,57.33,.70,.9,0,.4,.02,0,.25); bis('anstieg',57.33,1.1,.26)
    an('kiefer_krachen',57.345,1.15,.75,0,.3); an('zaehne_schnappen',57.34,1.0,.6,0,.3); an('explosion_riesig',57.36,.80,.85,0,.35,d=2.3,aus=1.6); an('bass_einschlag',57.36,1.15,.65,0,.3,d=2.1,aus=1.5); flaeche('sand_schieben',57.5,58.9,.26,.6,0,.1,.8,0,.15); an('schlucken',58.50,.80,.5,0,.35)
    # ============================================================ 15 Ruhe, das Ungeheuer stoesst auf, eine Seifenblase steigt (58.6 bis 62.5)
    an('hickser',60.03,.95,.42,0,.45); an('knurren_tief',60.05,.34,.9,0,.35,d=.5,aus=.2); an('fluessig_gurgelt',59.75,.30,.6,0,.3,d=.5,aus=.2); an('luftballon_quietscht_2',60.3,.08,.8,0,.3,d=.5,aus=.3); an('plopp',60.95,.40,.8,.1,.4); an('baby_kichert_1',59.1,.24,1.4,.3,.2,d=.9,aus=.3); an('schnurren',61.3,.30,1.5,.2,.1,d=1.6,aus=.6); stoff(60.0,.24,1.2)
    # ============================================================ 16 „Lach mal.“ Sie laechelt mit geschlossenem Mund, das Maul geht auf, hinein (62.5 bis 66)
    stoff(62.7,.26,.9,.15); an('kette',62.9,.22,.95,.15,.15,d=.5,aus=.2); an('laterne_bong',64.20,.30,.62,0,.5,d=1.6,aus=1.1); an('glitzer',64.22,.14,.7,0,.5,d=1.,aus=.6); gummi(64.12,64.85,.46,.7); an('loewe_brummt_verlegen',64.5,.30,.72,0,.3,d=.8,aus=.4); an('hop',65.00,.34,1.2,0,.15); stoff(65.0,.34,1.2); an('splat',65.60,.26,1.3,0,.15); an('mehlsack_plumps',65.58,.30,1.5,0,.15); flaeche('schnurren',65.2,E+.25,.46,.55,0,.5,.01,0,.2)
    # ============================================================ Musik: verspielt, warm im Riff, Spannung, dunkel vor dem Biss, Trommeln, warm, wieder verspielt
    mus('verspielt_1',0,10.3,0.,.50,.01,.6); mus('warm_2',10.4,17.42,2.,.42,.6,.02); mus('spannung_1',20.7,31.5,4.,.46,.6,.6); mus('spannung_2',31.7,38.1,2.,.48,.5,.03); mus('spannung_2',38.5,41.2,12.,.50,.2,.6); mus('boss_dunkel',41.0,50.9,3.,.58,.6,.02); mus('kampf_trommeln',53.05,57.32,8.,.56,.05,.03); mus('warm_1',58.9,64.1,2.,.48,.8,.2); mus('verspielt_1',64.35,E-.03,20.,.46,.3,.04); mus('verspielt_1',E-.03,E+.3,0.,.50,.005,.01)
    # ============================================================ Stimme
    S_=[]
    for i,(w,a,b,t) in enumerate(TEXT):
        if not os.path.exists(datei(i)): continue
        _K['v%d'%i]=None; o=f'/dev/shm/pv_{i}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',datei(i),'-ac','1','-ar','48000','-c:a','pcm_f32le',o],check=True); x=norm(wavfile.read(o)[1].astype(np.float64)); put(VO,x,ft(a),1.,dict(E=.0,K=.03,F=-.10,D=.0,H=.06)[w],.10); S_.append((i,ft(a),len(x)/sr))
    # ============================================================ Hall und Mischung
    nh=int(2.0*sr); th_=np.arange(nh)/sr; IR=np.stack([lp(rs.randn(nh),3600,1)*np.exp(-th_*4.2)*np.minimum(1,th_/.006) for _ in range(2)],1); IR=hp(IR.T,160,1).T; IR/=np.sqrt((IR**2).sum(0)); na=np.stack([sg.fftconvolve(HALL[:,c],IR[:,c])[:N] for c in range(2)],1)*.32      # weiter Korallengarten
    e=np.abs(VO).max(1); w=int(.05*sr); e=np.convolve(e,np.ones(w)/w,'same'); e=sg.sosfiltfilt(sg.butter(2,4,'low',fs=sr,output='sos'),e).clip(0); e=np.minimum(1,e/.10); dm=np.ones(N)
    for t,tief,dd in((17.45,.1,2.6),(36.68,.4,.8),(50.94,.15,1.8),(57.36,.1,1.6)): i=int(ft(t)*sr); m=int(dd*sr); dm[i:i+m]=np.minimum(dm[i:i+m],tief+(1-tief)*np.linspace(0,1,m)**2)
    st=np.ones(N)
    for a,b_,g in((17.34,17.43,.25),(38.07,38.15,.40),(43.55,43.95,.55),(50.84,50.925,.25),(57.25,57.335,.20),(57.95,58.45,.55)): st[int(ft(a)*sr):int(ft(b_)*sr)]=g
    st=sg.sosfiltfilt(sg.butter(1,25,'low',fs=sr,output='sos'),st)
    print('Musik/Geraeusch je Sekunde',[(i,P_(MU[i*sr:(i+1)*sr]),P_(FX[i*sr:(i+1)*sr]),P_(AMB[i*sr:(i+1)*sr])) for i in range(int(DF))])
    def misch(stimme):
        ev=e if stimme else 0*e; M=(FX*.95*(1-.40*ev)[:,None]+AMB*(1-.35*ev)[:,None]+MU*((1-.5*ev)*dm)[:,None]*.9+na*(1-.35*ev)[:,None])*st[:,None]; M=hp(M.T,30,2).T; M=M-.30*lp(M.T,95,1).T+.40*hp(M.T,1500,1).T; M=M/np.percentile(np.abs(M),99.7)*.60
        if stimme:
            V_=hp(VO.T,85,2).T; V_=V_+.28*hp(V_.T,2200,1).T; V_=V_/np.percentile(np.abs(V_[np.abs(V_).max(1)>.02]),99)*.80; bd=lambda x: sg.sosfiltfilt(sg.butter(3,(300,4000),'band',fs=sr,output='sos'),x.mean(1)); R=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); ve=np.convolve(np.abs(V_).max(1),np.ones(2880)/2880,'same'); vb,mb=bd(V_),bd(M); gm=np.ones(N)
            for i_,a,l_ in S_: i,j=int(a*sr),int((a+l_)*sr); ab=R(vb[i:j][ve[i:j]>.018])-R(mb[i:j]); hm=min(9.,max(0,11-ab)); gm[max(0,i-1500):j+1500]=np.minimum(gm[max(0,i-1500):j+1500],10**(-hm/20)); print(f'Zeile {i_+1}: Abstand {ab:.1f} dB, Rest -{hm:.1f}')
            M=M*np.convolve(np.pad(gm,2400,mode='edge'),np.hanning(4801)/np.hanning(4801).sum(),'valid')[:,None]+V_
        M=np.tanh(M*1.12)*.93; e_=int(DF*sr); M=M[:e_]; j=int(.012*sr); M[-j:]*=np.linspace(1,.0,j)[:,None]**.5
        wavfile.write('/dev/shm/tmp_p.wav',sr,M.astype(np.float32)); r_=subprocess.run(['ffmpeg','-hide_banner','-i','/dev/shm/tmp_p.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; L_=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r_)[-1]); gq=10**((-14-L_)/20); M=np.where(np.abs(M*gq)>.70,np.sign(M)*(.70+.17*np.tanh((np.abs(M*gq)-.70)/.17)),M*gq); print('LUFS vorher',L_,'Spitze',np.abs(M).max()); return M
    def raus(M,n): wavfile.write(WD+'/'+n,sr,(np.clip(M,-1,1)*32767).astype(np.int16)); print(n,'Lautheit je halbe Sekunde',[int(P_(M[int(i*sr/2):int((i+1)*sr/2)])) for i in range(int(DF*2))])
    raus(misch(False),'p_ton_ohne.wav')
    if S_: raus(misch(True),'p_ton.wav')
