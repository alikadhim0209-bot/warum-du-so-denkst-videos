"""Ton von „Papa hat sie VERGESSEN. Fuer einen Eimer Wasser“. Alle Klaenge aus der gemeinsamen ElevenLabs-Sammlung, hier nur gesetzt und gemischt. Zeiten = Skriptzeit (e_text.py); mit echter Stimme verschiebt ft() alles mit.
Stimme: stimme_e/e_01.mp3 .. e_21.mp3 (erst `e_text.py bauen`). Alle stehen in einem hohen runden Turm, weicher Hall."""
import numpy as np, sys, os, re, subprocess, math, types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from e_text import TEXT,ft,LANG,datei,DAUER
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
    from e_tanz import GH,GV,GM,GG,zerplatzt,lupe_r as U
    # ============================================================ der Turm: Wind draussen, Kerzen, Holz, die Glaeser summen leise. Ende = Anfang
    flaeche('wind',0,E+.3,.13,.8,0,.01,.05,0,.3,900,[(0,1),(47,1),(47.6,2.6),(53,2.8),(55.6,2.2),(57.5,1.),(E+.3,1.)],AMB); flaeche('kerzen_flackern',0,E+.3,.06,1.,0,.01,.05,-.2,.1,0,None,AMB); flaeche('holz_biegt',0,E+.3,.06,.65,0,.01,.05,.2,.3,1400,[(0,1),(46.5,1),(48,3.2),(55,3.),(57,1),(E+.3,1)],AMB); flaeche('summen',0,53.2,.030,1.5,0,.01,.3,.1,.5,0,None,AMB)
    for t_,n_ in((3.4,'holzstufe_knarrt_2'),(12.9,'diele_knarrt'),(26.9,'holzstufe_knarrt_1'),(36.0,'creak'),(62.2,'holzstufe_knarrt_3')): an(n_,t_,.18,.8,(-.4,.4)[int(t_)%2],.35,d=1.2,aus=.5)
    for i_,t_ in enumerate((2.5,7.9,13.3,19.1,26.1,31.6,36.9,42.8)): an('gluehbirnen_klirren',t_,.10,_z(i_,.9,1.2),(-.5,.5)[i_%2],.6)
    # ============================================================ Schritte aus dem Ablauf, auf Holz; nach 54 liegen Splitter
    for G_,g_,r_,p_ in((GH,.44,.82,.25),(GV,.34,.90,0.),(GM,.20,1.30,.15),(GG,.34,.98,-.2)):
        for q_ in 'lr':
            for i_,(a_,b_,o_,z_,h_) in enumerate(G_.S[q_]):
                if math.dist(o_[:2],z_[:2])>.05 and b_-a_<.9 and b_<66: x_=U(b_); an('stiefel',x_-.03,g_,_z(i_+ord(q_),r_*.94,r_*1.07),p_,.16,d=.3,aus=.12); an('holzklotz',x_-.02,g_*.35,_z(i_*3+ord(q_),.6,.75),p_,.16,d=.2,aus=.1,tp=1400); (an('gluehbirnen_klirren',x_,.16,_z(i_*5+ord(q_),1.1,1.5),p_,.2,d=.3,aus=.15) if b_>54 else None)
    def stoff(t,g=.32,r=1.,p=0.,d=.6,n=''): an('stoff_jacke'+n,t,g,r,p,.08,d=d)
    def faden(a,b,g,r,p=0.,schwarz=False):
        if schwarz: flaeche('mond_sog',a,b,g,r,0,.25,.35,p,.5); flaeche('unheimlich',a,b,g*.8,r*.9,0,.3,.3,-p,.5); flaeche('faden_sirren',a,b,g*.35,r*.5,0,.2,.3,p,.4)
        else: flaeche('faden_sirren',a,b,g,r,0,.15,.25,p,.5); flaeche('leuchten',a,b,g*.7,r*1.1,0,.15,.3,p,.5); an('glitzer',a+.12,g*.7,r,p,.5)
    def deckel(t,zu,g=.5,p=0.): an('glas_umdrehen',t-.02,g,1.15 if zu else 1.3,p,.25); an('glas_abstellen',t,g*(1. if zu else .5),1.25 if zu else 1.5,p,.25)
    # ============================================================ 1 die Erinnerung laeuft aus Papas Kopf ins Glas (0 bis 1.6)
    faden(0,.95,.55,.95,-.15); an('faden_schnappt',.34,.34,1.2,-.05,.4); an('warmer_klang',0.,.22,1.,0,.5,d=1.2,aus=.8); deckel(1.60,1,.6,-.25); flaeche('herzrasen',.5,5.2,.36,1.15,0,.3,.6,.15,.05)
    an('einatmen_schreck_frau',.72,.30,1.35,.2,.1,d=.5,aus=.2); stoff(1.15,.30,.9); flaeche('fluessig_schwappt',.9,1.7,.16,1.,0,.1,.3,.05,.1); stoff(1.9,.26,1.4,.2,.4)
    # ============================================================ 2 „Ich bin's doch!“, „Er hat dich vergessen.“ (1.9 bis 7.1)
    an('kind_schnieft',3.62,.40,1.,.2,.1); stoff(4.05,.34,.9,-.25); stoff(5.55,.30,1.05,-.2); an('kind_seufzt',5.38,.24,1.,.2,.12); flaeche('fluessig_schwappt',5.7,6.7,.26,1.05,0,.1,.3,.08,.12); an('tropfen_blecheimer',6.35,.22,1.1,.08,.2); an('tropfen_blecheimer',7.35,.16,1.25,.08,.2); an('kind_schnieft',7.25,.34,1.08,.2,.1)
    # ============================================================ 3 er bietet ihr Wasser an, sie schiebt es weg, der Eimer kommt auf den Boden (7.7 bis 11.6)
    stoff(7.9,.36,.85,0); flaeche('korb_knarzen',8.0,10.9,.16,.9,0,.1,.2,.05,.1); flaeche('fluessig_schwappt',8.1,9.0,.32,1.,0,.1,.2,.08,.12); stoff(8.75,.28,1.35,.2); an('klaps_stoff',9.02,.26,1.2,.15,.08,d=.2); flaeche('fluessig_schwappt',9.0,10.1,.44,1.15,.5,.05,.3,.08,.12); an('kind_seufzt',9.35,.28,1.1,.2,.1)
    stoff(10.25,.36,.8); an('eimer_abstellen',10.97,.72,.95,.05,.25); flaeche('fluessig_schwappt',10.98,11.9,.26,.9,.3,.02,.4,.05,.12); an('metal',11.53,.16,1.5,.05,.25,d=.5,aus=.3)
    # ============================================================ 4 „Gib ihm alles zurueck!“ (11.3 bis 15.3)
    an('swish',11.45,.30,1.2,.15,.1); stoff(11.5,.28,1.35,.2); an('kind_schnieft',13.35,.34,1.,.2,.1); stoff(13.4,.34,.95,-.15); an('glas_abstellen',14.14,.40,1.1,-.1,.2); flaeche('glas_wischen',14.2,14.7,.16,.9,0,.05,.15,-.05,.2); stoff(15.2,.36,.85,0.)
    # ============================================================ 5 er will ihre Erinnerung, das leere Glas vor ihr (15.3 bis 21.2)
    deckel(15.55,0,.34,.05); flaeche('herzschlag_laut',16.0,23.3,.62,1.05,0,.8,.4,.1,.06,2200,[(16,.4),(18,.8),(20.5,1.1),(22.9,1.2),(23.3,.5)]); an('kind_schnieft',18.0,.36,.95,.2,.1); stoff(18.2,.22,1.3,.2); an('atem_geruehrt',19.05,.30,1.25,.2,.12,d=.9,aus=.4); stoff(18.5,.26,.9,-.15); an('wassertropfen',20.95,.34,1.3,.2,.4)
    # ============================================================ 6 der goldene Faden aus ihrer Schlaefe (21.3 bis 23.4)
    faden(21.45,23.05,.62,1.18,.12); an('einatmen_schreck_frau',21.50,.30,1.4,.2,.1,d=.5,aus=.2); an('faden_schnappt',22.45,.42,1.35,.2,.4); flaeche('glas_wischen',21.95,23.0,.10,1.4,0,.1,.2,.05,.4); bis('anstieg',23.40,1.1,.16)
    # ============================================================ 7 Kling! Die Deckel tauschen, Papas Erinnerung fliesst zurueck (23.4 bis 25)
    an('ring_klang',23.42,.85,1.25,0,.7,d=2.2,aus=1.4); an('glas_abstellen',23.42,.9,1.,0,.4); deckel(23.52,1,.55,.1); an('glas_umdrehen',23.5,.4,1.3,-.1,.3); faden(23.72,24.68,.62,1.35,-.1); an('leuchten',24.08,.5,1.2,0,.5,d=1.2,aus=.6); an('erschrecken_mann',24.0,.28,1.05,0,.12,d=.5,aus=.25); deckel(25.18,1,.34,-.15)
    an('holzklotz',25.02,.55,.7,0,.2,d=.35); an('klaps_stoff',25.05,.45,.75,0,.12,d=.25); stoff(24.75,.42,.9); an('atem_geruehrt',25.9 if 0 else 26.65,.40,.85,0,.1,d=1.,aus=.4); flaeche('herzrasen',24.5,27.9,.40,.95,0,.3,.1,0,.05)
    # ============================================================ 8 „Wer bist du?“ (27 bis 31)
    stoff(27.25,.30,1.35,.2); an('bass_einschlag',28.05,.34,.7,0,.4,d=1.8,aus=1.2); flaeche('herzschlag_laut',28.6,31.3,.85,.72,0,.1,.5,0,.06,1800); an('mann_schluchzer',29.55,.62,1.,0,.15); stoff(28.4,.26,.85); an('mann_schluchzer',36.35,.30,.94,.1,.2)
    # ============================================================ 9 ab ins Regal: 41 und 42 (29 bis 36)
    stoff(29.5,.30,.9,-.1); an('glas_abstellen',31.12,.72,1.,-.2,.25); stoff(31.75,.28,1.,-.1); an('glas_abstellen',32.95,.72,1.08,0.,.25)
    for k_,t_ in enumerate((33.35,33.62,33.9,34.18)): an('gluehbirnen_klirren',t_,.24,1.+.12*k_,-.25+.12*k_,.3,d=.35,aus=.2); an('glas_wischen',t_+.05,.18,1.2,-.25+.12*k_,.15,d=.3)
    for t_ in (34.90,35.20,35.50): an('glas_abstellen',t_,.42,1.7,0.,.2,d=.15,aus=.08)
    an('mann_lacht_tief',35.75,.28,1.1,-.1,.3,d=1.2,aus=.5)
    # ============================================================ 10 auf der Treppe sitzt einer: „Nimm meine.“ (36 bis 39.4)
    an('ring_klang',36.55,.24,.7,.3,.6,d=1.9,aus=1.2); an('kette',36.95,.26,.9,.3,.3,d=.8,aus=.4); an('held_atem',36.65,.36,.85,.3,.1,d=.7); stoff(37.3,.40,.8,.3,n='_2'); an('holzstufe_knarrt_1',37.35,.50,.75,.3,.3,d=1.2,aus=.5); an('treffer_tief',37.95,.26,.8,.2,.3)
    # ============================================================ 11 „Ist sie stark?“ „Meine schlimmste.“ (39 bis 43.6)
    flaeche('haende_abklopfen',39.3,40.4,.12,1.3,0,.1,.3,-.1,.08); stoff(39.25,.28,1.1,-.1); an('glas_abstellen',40.72,.5,.95,-.1,.25); stoff(40.9,.30,.95,-.1); stoff(41.55,.32,.85,.2)
    for t_ in (42.25,42.70,43.10): an('klaps_stoff',t_,.30,1.1,.2,.08,d=.15)
    deckel(43.45,0,.55,0.); bis('klang_anstieg_am' if 0 else 'anstieg',44.0,.9,.12)
    # ============================================================ 12 das Schwarze laeuft aus der Narbe ins Glas (43.9 bis 47.2)
    faden(43.9,46.98,.85,.8,.1,True); an('held_kraft',44.1,.42,.75,.25,.12,d=.9,aus=.3); flaeche('dunkles_grollen',44.1,47.15,.70,.8,0,.8,.05,0,.4,0,[(44.1,.3),(46,.9),(47.1,1.2)]); flaeche('knurren_tief',44.8,47.1,.42,.6,0,.5,.1,0,.4); flaeche('geschirr_bebt',44.9,47.1,.34,1.25,0,.8,.05,0,.3); flaeche('herzrasen',43.9,47.15,.62,1.1,0,.3,.05,0,.05); an('zaehneklappern',45.0,.10,.8,.25,.05,d=.7)
    deckel(47.10,1,.95,0.); an('einatmen_schreck_frau',47.22,.20,.9,-.1,.08,d=.4,aus=.1)
    # ============================================================ 13 der Deckel springt auf: das Ungeheuer der Erinnerung (47.3 bis 53)
    an('ballonknall',47.34,.7,.6,0,.4); an('haki-faust',47.36,.9,.8,0,.4,d=1.6,aus=1.); an('bass_einschlag',47.36,1.,.85,0,.3,d=1.8,aus=1.2); flaeche('sturmwind',47.3,56.6,.50,.9,0,.1,1.2,0,.3,0,[(47.3,.5),(48.4,1.),(51.9,.7),(52.1,.45),(53,.5),(54.2,1.),(55.6,1.),(56.6,.3)]); an('boss-gebruell',48.35,1.05,.78,0,.5,d=2.6,aus=1.2); an('loewe_bruellt',48.40,.8,.55,0,.5,d=2.2,aus=1.); an('dunkles_grollen',48.1,.7,.7,0,.4,d=3.,aus=1.5)
    flaeche('geschirr_bebt',47.5,53.0,.52,.95,0,.3,.05,0,.35,0,[(47.5,.6),(48.5,1.2),(50,.7),(51.9,.7),(52.1,.4),(53,.6)]); flaeche('gluehbirnen_klirren',47.6,53.0,.34,1.,0,.3,.05,.2,.4); flaeche('knurren_laut',49.4,51.95,.48,.62,0,.3,.3,0,.4); flaeche('knurren_tief',51.9,53.05,.46,.55,0,.2,.05,0,.4); flaeche('herzrasen',47.4,53.05,.85,1.2,0,.1,.05,0,.05); flaeche('zaehneklappern',48.6,52.0,.16,1.05,0,.3,.3,-.2,.1)
    an('einatmen_schreck_frau',47.50,.55,1.3,.2,.12); an('erschrecken_mann_2',47.62,.6,.95,-.2,.15); stoff(48.0,.34,.85,.1); stoff(48.5,.30,.9,.1); an('schnauben_wut',49.5,.30,1.1,-.2,.12,d=.6); stoff(50.0,.42,.95,-.1); stoff(51.9,.50,.8,.25,n='_2'); an('kette',52.0,.34,.95,.25,.25,d=.6,aus=.3)
    # ============================================================ 14 das Glas platzt: Zeitlupe, dann bersten alle Regale von unten nach oben (53.1 bis 57)
    an('vase_bricht',53.10,1.15,.95,0,.4,d=1.6,aus=.9); an('autoscheibe_bricht',53.10,1.,.8,0,.4,d=1.4,aus=.8); an('bass_einschlag',53.10,1.,.7,0,.3,d=1.6,aus=1.); flaeche('mond_sog',53.25,54.15,.42,.5,0,.1,.1,0,.6); flaeche('vase_bricht',53.3,54.1,.34,.35,.5,.1,.1,.1,.6); an('herzschlag_laut',53.62,.95,.62,0,.1,d=.5,aus=.2,tp=1500); bis('anstieg',54.02,.7,.4)
    for k_ in range(18): t_=U(zerplatzt(k_,2)); p_=(-.6,.6,-.3,.3,0.)[k_%5]; an('vase_bricht' if k_%2 else 'autoscheibe_bricht',t_,.80-.022*k_,_z(k_,.85,1.0)+.022*k_,p_,.45,d=1.3,aus=.8)
    an('explosion_riesig',54.05,.55,1.05,0,.35,d=2.2,aus=1.4); an('mehlsack_plumps',U(54.05),.6,.9,-.2,.2); an('erschrecken_mann_3',U(53.5),.55,1.,-.2,.15); flaeche('glitzer',54.1,56.9,.46,1.,0,.3,.6,-.3,.6); flaeche('leuchten',54.2,57.0,.50,1.1,0,.4,.6,.3,.6); bis('klang_anstieg_am' if 0 else 'metall_anstieg',55.5,1.5,.20); an('monster_schmerz',U(53.75),.62,.8,0,.5,d=1.6,aus=.8); an('monster_tod',56.5,.50,.8,0,.6,d=2.,aus=1.3)
    an('eisenriegel_1',55.45,.34,.8,0,.5); an('laterne_bong',55.55,.55,.8,0,.6,d=2.,aus=1.3); an('warmer_klang',55.6,.60,1.,0,.6,d=3.,aus=1.8)
    for i_ in range(12): an('gluehbirnen_klirren',55.6+.17*i_,.22-.012*i_,_z(i_*7,1.,1.6),_z(i_*3,-.7,.7),.4,d=.4,aus=.25)
    # ============================================================ 15 zwei Lichter kommen heim, „Papa!“ „Mila!“ (57 bis 60.2)
    faden(56.95,57.85,.60,1.1,0.); an('ring_klang',57.78,.50,1.5,0,.7,d=2.,aus=1.3); an('leuchten',57.80,.60,1.2,0,.6,d=1.4,aus=.8); an('einatmen_schreck_frau',57.95,.30,1.35,.15,.1,d=.5,aus=.2); stoff(58.1,.42,.85); an('holzklotz',58.33,.50,.7,0,.2,d=.35); an('klaps_stoff',58.42,.62,.8,.05,.12,d=.3); flaeche('stoff_wolle',58.45,59.6,.18,1.,0,.1,.3,.05,.08); an('atem_geruehrt',60.15,.44,.85,0,.12,d=1.2,aus=.5); an('kind_schnieft',59.98 if 0 else 60.3,.26,1.1,.15,.1); flaeche('herzschlag_laut',58.5,60.6,.40,1.,0,.2,.5,0,.05,1800)
    # ============================================================ 16 das Schwarze gehoert ihm, er nimmt es zurueck (59.9 bis 61.6)
    faden(60.1,61.5,.44,1.1,.2,True); an('treffer_tief',61.45,.50,.8,.2,.3); an('held_atem',61.62,.44,.85,.2,.1,d=.8); an('kette',62.2,.18,1.,.3,.3,d=.6,aus=.3)
    # ============================================================ 17 „Gehoert die dir?“ das staubige Glas (61 bis 67)
    an('glas_abstellen',61.44,.40,1.2,-.2,.2); flaeche('glas_wischen',61.6,62.1,.14,1.,0,.05,.1,-.15,.15); stoff(62.4,.24,1.35,.1); an('aufatmen_mann',62.2 if 0 else 64.05,.24,1.1,-.2,.12,d=.8,aus=.4); an('glas_wischen',64.55,.46,.85,-.15,.15); an('hauch',64.85,.34,1.3,-.1,.15,d=.6,aus=.3); an('gluehbirnen_klirren',64.4,.14,1.3,-.1,.3); deckel(65.32,0,.55,-.1); an('leuchten',65.45,.55,1.05,-.1,.6,d=1.6,aus=.8); an('glitzer',65.55,.50,1.,0,.6); an('atem_geruehrt',66.0,.42,.95,-.1,.12,d=.9,aus=.3); bis('klang_anstieg_am' if 0 else 'anstieg',66.66,1.1,.24); an('warmer_klang',66.45,.5,1.,0,.6,d=.8,aus=.3); faden(66.55,E+.25,.5,.95,-.1)
    # ============================================================ Musik: traurig, kurze Hoffnung, Stille; dunkel bis zum Knall; dann auf
    mus('traurig_1',0,10.9,2.,.48,.03,.5); mus('spannung_1',11.3,17.9,4.,.34,.4,.5); mus('traurig_1',17.7,23.38,14.,.56,.5,.03); mus('warm_1',23.8,27.75,2.,.62,.25,.03); mus('traurig_1',29.9,36.2,6.,.36,1.,.4); mus('spannung_2',36.9,43.9,2.,.46,.5,.3); mus('boss_dunkel',43.9,47.16,3.,.52,.3,.02); mus('kampf_trommeln',47.38,51.9,0.,.62,.02,.10); mus('segeln_triumph',54.05,57.75,9.,.66,.05,.5); mus('warm_2',57.65,64.6,2.,.60,.25,.6); mus('warm_1',64.3,E-.02,8.,.56,.5,.05); mus('traurig_1',E-.04,E+.3,1.9,.40,.02,.01)
    # ============================================================ Stimme
    S_=[]
    for i,(w,a,b,t) in enumerate(TEXT):
        if not os.path.exists(datei(i)): continue
        _K['v%d'%i]=None; o=f'/dev/shm/ev_{i}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',datei(i),'-ac','1','-ar','48000','-c:a','pcm_f32le',o],check=True); x=norm(wavfile.read(o)[1].astype(np.float64)); put(VO,x,ft(a),1.,dict(H=.14,V=.0,M=.10,G=-.12)[w],.10); S_.append((i,ft(a),len(x)/sr))
    # ============================================================ Hall und Mischung
    nh=int(2.0*sr); th_=np.arange(nh)/sr; IR=np.stack([lp(rs.randn(nh),3600,1)*np.exp(-th_*4.2)*np.minimum(1,th_/.006) for _ in range(2)],1); IR=hp(IR.T,160,1).T; IR/=np.sqrt((IR**2).sum(0)); na=np.stack([sg.fftconvolve(HALL[:,c],IR[:,c])[:N] for c in range(2)],1)*.45      # hoher runder Turm
    e=np.abs(VO).max(1); w=int(.05*sr); e=np.convolve(e,np.ones(w)/w,'same'); e=sg.sosfiltfilt(sg.butter(2,4,'low',fs=sr,output='sos'),e).clip(0); e=np.minimum(1,e/.10); dm=np.ones(N)
    for t,tief,dd in((23.42,.3,.7),(47.34,.2,1.),(48.35,.35,1.),(54.05,.5,.8)): i=int(ft(t)*sr); m=int(dd*sr); dm[i:i+m]=np.minimum(dm[i:i+m],tief+(1-tief)*np.linspace(0,1,m)**2)
    st=np.ones(N)
    for a,b_,g in((27.80,27.98,.35),(47.18,47.32,.12),(52.95,53.07,.30)): st[int(ft(a)*sr):int(ft(b_)*sr)]=g
    st=sg.sosfiltfilt(sg.butter(1,25,'low',fs=sr,output='sos'),st)
    print('Musik/Geraeusch je Sekunde',[(i,P_(MU[i*sr:(i+1)*sr]),P_(FX[i*sr:(i+1)*sr]),P_(AMB[i*sr:(i+1)*sr])) for i in range(int(DF))])
    def misch(stimme):
        ev=e if stimme else 0*e; M=(FX*.95*(1-.40*ev)[:,None]+AMB*(1-.35*ev)[:,None]+MU*((1-.5*ev)*dm)[:,None]*.9+na*(1-.35*ev)[:,None])*st[:,None]; M=hp(M.T,30,2).T; M=M-.30*lp(M.T,95,1).T+.40*hp(M.T,1500,1).T; M=M/np.percentile(np.abs(M),99.7)*.60
        if stimme:
            V_=hp(VO.T,85,2).T; V_=V_+.28*hp(V_.T,2200,1).T; V_=V_/np.percentile(np.abs(V_[np.abs(V_).max(1)>.02]),99)*.80; bd=lambda x: sg.sosfiltfilt(sg.butter(3,(300,4000),'band',fs=sr,output='sos'),x.mean(1)); R=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); ve=np.convolve(np.abs(V_).max(1),np.ones(2880)/2880,'same'); vb,mb=bd(V_),bd(M); gm=np.ones(N)
            for i_,a,l_ in S_: i,j=int(a*sr),int((a+l_)*sr); ab=R(vb[i:j][ve[i:j]>.018])-R(mb[i:j]); hm=min(9.,max(0,11-ab)); gm[max(0,i-1500):j+1500]=np.minimum(gm[max(0,i-1500):j+1500],10**(-hm/20)); print(f'Zeile {i_+1}: Abstand {ab:.1f} dB, Rest -{hm:.1f}')
            M=M*np.convolve(np.pad(gm,2400,mode='edge'),np.hanning(4801)/np.hanning(4801).sum(),'valid')[:,None]+V_
        M=np.tanh(M*1.12)*.93; e_=int(DF*sr); M=M[:e_]; j=int(.012*sr); M[-j:]*=np.linspace(1,.0,j)[:,None]**.5
        wavfile.write('/dev/shm/tme.wav',sr,M.astype(np.float32)); r_=subprocess.run(['ffmpeg','-hide_banner','-i','/dev/shm/tme.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; L_=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r_)[-1]); gq=10**((-14-L_)/20); M=np.where(np.abs(M*gq)>.70,np.sign(M)*(.70+.17*np.tanh((np.abs(M*gq)-.70)/.17)),M*gq); print('LUFS vorher',L_,'Spitze',np.abs(M).max()); return M
    def raus(M,n): wavfile.write(WD+'/'+n,sr,(np.clip(M,-1,1)*32767).astype(np.int16)); print(n,'Lautheit je halbe Sekunde',[int(P_(M[int(i*sr/2):int((i+1)*sr/2)])) for i in range(int(DF*2))])
    raus(misch(False),'e_ton_ohne.wav')
    if S_: raus(misch(True),'e_ton.wav')
