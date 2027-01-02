"""Ton von 'Dieses Schwert findet jeden Moerder'. Alle Klaenge aus der gemeinsamen ElevenLabs-Sammlung, hier nur gesetzt und gemischt. Zeiten = Skriptzeit (s_text.py); mit echter Stimme verschiebt ft() alles mit.
Stimme: stimme_s/s_01.mp3 .. s_16.mp3 (erst `s_text.py bauen`). Alle stehen auf einem offenen Platz, kurzer Hall vom Gerippe."""
import numpy as np, sys, os, re, subprocess, math, types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from s_text import TEXT,ft,LANG,datei,DAUER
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
    from s_tanz import GH,GR,GB,GM,T0 as RUCK,LAND,T_AUF,T_AB
    # ============================================================ Dorfplatz im Gerippe: Wind in den Rippen, Wimpel, Leute. Ende = Anfang
    still=[(0,.5),(2,1.),(5,1.),(25.9,1.),(26.5,.45),(40.2,.35),(44,.5),(48.5,.9),(52.4,.8),(56.3,.6),(56.8,.3),(63,.35),(66,.3),(67.9,.5),(E+.3,.5)]
    flaeche('sturmwind',0,E+.3,.20,.80,0,.01,.05,-.15,.25,1500,still,AMB); flaeche('waesche_flattert',0,E+.3,.10,.85,0,.01,.05,.2,.25,2600,[(0,1),(20,1.2),(40.5,.6),(50,1.3),(E+.3,1)],AMB); flaeche('menge_murmelt',0,E+.3,.15,1.,0,.01,.05,.1,.35,3000,[(0,.6),(1.2,1.),(5,.6),(9.2,1.2),(11.8,1.8),(13.8,.8),(15.3,.3),(17.2,1.5),(20.5,.6),(25.5,.5),(26.3,.2),(29.3,1.6),(31.9,1.9),(33,.7),(36,.25),(44,.3),(46.2,.5),(49.4,.2),(50.2,1.8),(51.6,.7),(53.5,.8),(55.6,.3),(56.5,0.),(63.5,0.),(66.2,.2),(E+.3,.6)],AMB)
    # ============================================================ Schritte aller Figuren aus dem Ablauf
    for G_,n_,g_,r_,p_ in((GH,'stiefel',.34,.85,.15),(GR,'stiefel',.26,1.05,-.35),(GB,'landung',.55,.75,0.),(GM,'landung',.16,1.7,.05)):
        for q_ in 'lr':
            for i_,(a_,b_,o_,z_,h_) in enumerate(G_.S[q_]):
                if math.dist(o_[:2],z_[:2])>.06: an(n_,b_-.03,g_,_z(i_+ord(q_),r_*.94,r_*1.07),p_,.12,d=.35,aus=.15,tp=4200); an('sand_schieben',b_-.02,g_*.42,_z(i_*3+ord(q_),1.1,1.5),p_,.1,d=.3,aus=.16)
    # ============================================================ 1 das Schwert faehrt in den Sand, alle zucken (0 bis 2.7)
    for t,g in((0.,1.),(E,1.)): an('hieb_schwer',t-.30,.8*g,.9,0,.2,d=.5); an('haki-faust',t,.95*g,.82,0,.35,d=1.6,aus=.9); an('bass_einschlag',t,.85*g,1.,0,.2,d=1.6,aus=1.); an('klaue-gegen-schwert',t+.01,.32*g,.72,.05,.5,d=1.6,aus=1.1); an('sand_schieben',t+.02,.8*g,.85,0,.25,d=.9,aus=.5); flaeche('kette',t+.02,t+.95,.34*g,.95,0,.01,.5,-.25,.25)
    an('dorf_erschrickt',.10,.55,1.,.1,.35,d=1.5,aus=.7); an('stoff_jacke',1.35,.3,.9,.05,.08,d=.6)
    # ============================================================ 2 die Hand am Griff, das Schwert singt (2.7 bis 5.4)
    an('klaps_stoff',3.44,.55,.8,.05,.12,d=.3); an('ring_klang',3.5,.34,.55,0,.6,d=2.2,aus=1.4); flaeche('dunkles_grollen',3.3,8.6,.30,.7,0,.8,.7,0,.3,800); an('stoff_jacke_2',4.5,.28,.9,.1,.08,d=.6)
    # ============================================================ 3 „Es wiegt so viel wie jeder“: eine Geisterhand greift zu (5.4 bis 9)
    bis('mond_sog',6.84,1.1,.45); an('kruste' if 0 else 'stein_knirscht',6.82,.7,.8,.1,.25,d=.7,aus=.4); an('klaps_stoff',7.06,.95,.65,.1,.3,d=.5); an('gehauchter_ruf',7.10,.34,.6,.15,.7,d=1.5,aus=.8); flaeche('zombie_leise_duenn',6.95,8.7,.20,.7,0,.2,.6,.1,.6,1800); flaeche('seil_spannt',7.2,8.3,.22,.55,0,.1,.4,.05,.25); an('einatmen_schreck_frau',7.05,.40,1.,.4,.3); an('hauch',8.5,.28,.7,.1,.4)
    # ============================================================ 4 „Der da!“ der Baecker hebt die roten Haende (9 bis 12)
    an('whoosh_sanft' if 0 else 'swish',9.18,.34,.8,-.3,.1); an('stoff_jacke',9.2,.4,1.,-.3,.08,d=.6); an('menge_dreht',9.9,.34,1.,.1,.35,d=2.4,aus=1.); an('erschrecken_mann',10.15,.45,.78,0,.12); flaeche('tuscheln',10.6,13.6,.24,1.,0,.4,1.,.3,.35); flaeche('zaehneklappern',10.5,11.7,.10,.8,0,.1,.3,0,.1)
    # ============================================================ 5 er spuckt in die Haende und zieht, das Schwert ist federleicht (12 bis 17.2)
    an('fluessig_gurgelt' if 0 else 'hauch',13.52,.35,1.5,0,.08,d=.3); flaeche('haende_abklopfen',13.55,14.15,.42,.8,0,.05,.15,0,.08); an('klaps_stoff',14.5,.5,.85,-.05,.1,d=.25); an('klaps_stoff',14.62,.5,.8,.05,.1,d=.25); an('held_kraft',14.72,.75,.72,0,.15,d=.9,aus=.2); bis('anstieg',15.42,.9,.40); flaeche('seil_spannt',14.7,15.4,.30,.6,0,.1,.04,0,.12)
    an('schlamm_loest',15.38,.85,1.1,0,.15,d=.5); an('whoosh2',15.46,1.,.9,0,.25); an('sand_schieben',15.44,.6,1.,0,.15,d=.6,aus=.3); flaeche('kette',15.5,16.7,.40,1.15,0,.03,.3,-.2,.25); [an('swish',t,.45,r,0,.2) for t,r in((15.75,.8),(16.05,.9),(16.32,1.05))]; an('erschrecken_mann',15.56,.6,.72,0,.2); an('klaue-gegen-schwert',LAND,.55,.78,0,.45,d=1.5,aus=1.); an('haki-faust',LAND,.7,.9,0,.3,d=1.2,aus=.7); an('mehlsack_plumps',16.69,1.1,.72,.05,.15); an('treffer',16.69,.45,.5,0,.2,d=.6,aus=.3,tp=1400); an('dorf_erschrickt',16.74,.4,1.1,.2,.35,d=1.3,aus=.6)
    # ============================================================ 6 „Das ist Marmelade“ (17.2 bis 20.4)
    an('aufatmen_mann',17.25,.34,.75,0,.1); an('stoff_jacke',17.5,.3,.85,0,.08,d=.6); an('stoff_jacke_2',20.3,.3,.85,0,.08,d=.7); flaeche('lachen_leise_mann_2' if 0 else 'menge_murmelt',19.9,21.6,.22,1.1,3.,.3,.8,.1,.3)
    # ============================================================ 7 das Maedchen weint am Vater, steht auf, geht zum Schwert (bis 25)
    flaeche('junge_weint',18.9,21.0,.16,1.22,0,.5,.5,.45,.25); an('kind_schnieft',21.2,.5,1.15,.3,.1); an('stoff_jacke',20.1,.28,1.35,.4,.08,d=.7); flaeche('stoff_wolle',23.25,23.85,.30,1.1,0,.06,.15,0,.06); an('kind_schnieft',23.9,.45,1.1,0,.06); an('klaps_stoff',24.78,.34,1.3,0,.08,d=.25); an('klaps_stoff',24.93,.34,1.25,0,.08,d=.25); an('hauch',24.95,.3,1.3,0,.08)
    # ============================================================ 8 sie zieht, der Stiefel geht auf die Kette, es klemmt (25 bis 29.2)
    an('atem_geruehrt',25.2,.5,1.35,0,.08,d=.7); flaeche('sand_schieben',25.4,26.3,.24,1.3,0,.15,.05,0,.1); flaeche('kette',25.5,26.4,.20,1.05,0,.3,.05,-.2,.15); an('stiefel',T_AUF-.02,1.0,.72,-.45,.12,d=.4); an('metal',T_AUF,.40,.62,-.45,.2,d=.5,aus=.3); an('gefaengnis-ketten',26.42,.62,1.25,-.15,.25,d=.55,aus=.25); an('ring_klang',26.43,.30,.8,0,.5,d=1.,aus=.6); flaeche('seil_spannt',26.5,28.4,.34,.8,0,.05,.2,-.1,.15)
    for i,t in enumerate((26.9,27.35,27.8,28.2)): an('sand_schieben',t,.34,_z(i,1.2,1.5),0,.1,d=.35,aus=.2); an('metal',t+.05,.16,_z(i,.55,.7),-.2,.2,d=.3,aus=.2)
    an('atem_geruehrt',27.1,.45,1.5,0,.07,d=.7); flaeche('herzschlag_laut',26.5,34.4,.62,1.18,0,.5,.8,0,.05,2200); an('lachen_leise_mann',27.3,.26,.85,-.5,.12)
    # ============================================================ 9 „Sie war es!“ alle weichen zurueck (29.2 bis 34.5)
    an('swish',29.3,.36,.85,-.3,.1); an('stoff_jacke',29.25,.4,1.,-.35,.08,d=.6); an('dorf_erschrickt',29.62,.62,.95,.1,.4,d=1.6,aus=.7); flaeche('tuscheln',30.4,33.6,.26,1.05,0,.4,.9,.2,.35); an('einatmen_schreck_frau',29.5,.4,1.35,.05,.06); flaeche('junge_weint',32.0,35.4,.20,1.24,2.,.2,1.,.05,.12); an('klaps_stoff',32.34,.28,1.3,0,.06,d=.25)
    # ============================================================ 10 der Held kniet, leise Frage, „Es klemmt“ (34.5 bis 40.2)
    an('stoff_jacke',35.1,.42,.8,.25,.08,d=.9); an('landung',35.72,.36,.8,.25,.12,d=.4); flaeche('warmer_klang',34.6,40.6,.34,.95,0,1.2,1.2,0,.5); an('klang_klavier_a',34.9,.34,.75,0,.8); an('klang_klavier_a',37.5,.32,.89,0,.8); an('kind_schnieft',37.35,.4,1.15,0,.06); an('klaps_stoff',38.66,.34,1.3,0,.08,d=.25)
    for t in(39.02,39.26,39.52): an('gefaengnis-ketten',t,.42,1.35,-.15,.2,d=.28,aus=.12); an('metal',t,.34,.7,0,.2,d=.35,aus=.2)
    # ============================================================ 11 die Kamera folgt der Kette bis zum Stiefel, hoch zum Gesicht (40.2 bis 45)
    flaeche('kette',40.4,42.9,.13,.7,0,.5,.3,-.3,.25); flaeche('dunkles_grollen',40.2,49.0,.44,.62,0,1.2,.5,-.1,.35,900); bis('klang_anstieg_am',43.05,2.6,.46); an('stiefel',43.05,.50,.6,-.3,.3,d=.5); an('stein_knirscht',43.1,.4,.7,-.3,.15,d=.9,aus=.5); an('unheimlich',43.15,.5,.8,0,.5); an('lachen_leise_mann',44.35,.40,.82,-.15,.15); flaeche('herzschlag_laut',40.6,49.0,.90,.92,0,.6,.3,0,.08,2200,[(40.6,.5),(43,1.),(47,1.2),(49,.9)])
    # ============================================================ 12 „Nimm deinen Fuss von meiner Kette“ (45 bis 49.2)
    an('stoff_jacke',44.1,.42,.8,.25,.08,d=.9); an('swish',46.05,.3,.75,.2,.1); an('schlucken',47.25,.9,.9,-.15,.06); an('hauch',47.5,.4,.9,-.15,.08); an('stiefel',T_AB,.5,1.,-.4,.1,d=.35); flaeche('kette',T_AB,49.5,.50,1.1,0,.01,.3,-.25,.2); an('metal',T_AB+.02,.36,.9,-.3,.25,d=.5,aus=.3)
    # ============================================================ 13 sie hebt das Riesenschwert mit einer Hand (49.2 bis 51.6)
    an('schlamm_loest',49.38,.8,1.15,0,.15,d=.5); an('sand_schieben',49.42,.55,1.1,0,.15,d=.6,aus=.3); an('hieb_schwer',49.9,.75,.85,.15,.25); flaeche('kette',49.5,51.5,.30,1.15,0,.05,.4,-.15,.25); an('ring_klang',50.72,.62,1.,0,.7,d=2.2,aus=1.5); an('warmer_klang' if 0 else 'klang_klavier_a',50.75,.5,1.19,0,.8); an('glitzer',50.8,.30,.9,0,.5); an('dorf_erschrickt',50.45,.5,1.1,.1,.4,d=1.4,aus=.7); an('kind_schnieft' if 0 else 'hauch',50.9,.24,1.4,0,.06)
    # ============================================================ 14 „Jetzt du.“ sie pflanzt es vor den Richter, er lacht und greift zu (51.6 bis 56.4)
    an('hieb_schwer',52.05,.9,.95,-.2,.25); flaeche('kette',52.0,53.1,.36,1.1,0,.03,.4,-.3,.25); an('haki-faust',52.62,.9,.88,-.2,.35,d=1.4,aus=.8); an('bass_einschlag',52.62,.6,1.1,-.1,.2,d=1.2,aus=.8); an('klaue-gegen-schwert',52.63,.36,.8,-.2,.5,d=1.4,aus=1.); an('sand_schieben',52.64,.6,.9,-.2,.2,d=.7,aus=.4); an('erschrecken_mann',52.66,.4,1.,-.4,.1)
    an('lachen_leise_mann_2',53.48,.34,.95,-.15,.12); an('lachen_leise_mann',55.25,.42,.9,-.1,.12); an('klaps_stoff',55.8,.5,1.,-.1,.1,d=.25); an('klaps_stoff',55.95,.5,.95,-.1,.1,d=.25); an('stoff_jacke',55.5,.34,1.,-.15,.08,d=.6); bis('metall_anstieg',56.52,1.7,.55)
    # ============================================================ 15 die Haende der Toten reissen ihn hinunter (56.4 bis 60.6)
    for i,t in enumerate((56.55,57.38,58.25)):
        g=(1.,.9,1.15)[i]; an('haki-faust',t,.95*g,(.8,.86,.7)[i],-.1,.35,d=1.5,aus=.9); an('einschlag',t,.55*g,(.8,.85,.68)[i],0,.4,d=1.6,aus=1.); an('stein_knirscht',t-.22,.8*g,.8,-.1,.25,d=.9,aus=.5); an('sand_schieben',t,.8*g,.8,-.1,.25,d=.9,aus=.5); flaeche('kette',t,t+.6,.34*g,.9,0,.01,.3,-.3,.2)
        for k in range(5): an('klaps_stoff',t-.20+.055*k,.55,_z(i*7+k,.55,.8),-.3+.13*k,.25,d=.35,aus=.2)
    flaeche('zombies_gruppe_angriff',56.3,60.6,.34,.62,0,.15,.8,0,.6,2200); flaeche('zombie_leise_frau',56.5,64.2,.24,.65,0,.3,1.,.2,.7,2000); an('schmerzensschrei_alter_mann',56.62,.62,1.12,-.1,.22,d=3.4,aus=.8); flaeche('beben',56.4,59.8,.42,.7,0,.1,.9,0,.25); flaeche('herzrasen',56.6,60.8,.75,1.1,0,.2,.8,-.05,.08); an('dorf_erschrickt',56.72,.6,.9,.2,.45,d=1.7,aus=.8); an('mehlsack_plumps',58.27,.7,.8,-.1,.15)
    # ============================================================ 16 „So viele?“ er sinkt zusammen (59 bis 61)
    an('stoff_jacke_2',60.15,.4,.85,-.2,.1,d=.9); an('aufatmen_mann',60.5,.4,.8,-.25,.15); flaeche('schluchzen' if 0 else 'zaehneklappern',60.6,66.5,.07,.8,0,.3,.6,-.3,.15); an('klang_klavier_a',60.9,.4,.6,0,.8)
    # ============================================================ 17 „Und wie schwer ist es fuer dich?“ der Held hebt es (61 bis 66.5)
    flaeche('warmer_klang',60.9,64.2,.28,.84,0,.8,.8,0,.5); an('klaps_stoff',64.12,.6,.75,-.1,.1,d=.3); an('klaps_stoff',64.28,.6,.72,-.1,.1,d=.3); an('held_kraft',64.62,.8,.78,0,.15,d=1.,aus=.3); flaeche('seil_spannt',64.5,66.5,.40,.5,0,.2,.2,-.05,.2); flaeche('beben',64.5,67.2,.50,.6,0,.5,.5,0,.25); flaeche('zombies_gruppe_angriff',64.5,67.2,.32,.55,0,.5,.4,0,.7,1900); flaeche('zombie_leise_duenn',64.4,67.2,.30,.6,0,.4,.4,-.2,.7,1900); flaeche('herzschlag_laut',63.9,67.3,1.05,.8,0,.3,.4,0,.08,2000); an('held_atem',66.35,.45,.8,0,.08,d=.8)
    for k in range(22): an('klaps_stoff',64.62+.085*k,.34,_z(k*5,.5,.8),-.4+.8*((k*.618)%1),.3,d=.3,aus=.18)
    # ============================================================ 18 er schwingt es ueber den Kopf, Schleife (66.5 bis 68)
    an('stoff_jacke',66.6,.4,.85,0,.08,d=.8); flaeche('kette',66.7,67.9,.38,1.,0,.05,.15,-.2,.25); an('hauch',67.05,.35,.6,0,.5); bis('anstieg',E-.02,1.25,.45); an('held_kraft',67.45,.8,.9,0,.12,d=.55,aus=.1)
    # ============================================================ Musik: Trommeln erst bei der Kraft, Stille vor den grossen Schlaegen
    mus('kampf_trommeln',0,2.5,0.,.30,.01,.7); mus('spannung_1',2.6,15.4,2.,.44,.8,.03); mus('spannung_1',17.0,20.4,20.,.30,.6,.8); mus('traurig_1',20.4,26.38,6.,.46,1.,.03); mus('spannung_2',26.9,34.2,3.,.46,.4,.9); mus('traurig_1',34.4,40.3,22.,.42,.9,.9); mus('spannung_2',40.5,49.2,10.,.50,1.1,.1); mus('segeln_triumph',49.9,51.9,1.,.34,.25,.35); mus('spannung_1',52.9,56.4,10.,.42,.3,.03); mus('boss_dunkel',56.56,60.9,4.,.50,.02,1.); mus('traurig_1',60.9,64.3,2.,.44,.8,.5); mus('boss_dunkel',64.5,67.75,12.,.52,.7,.08); mus('kampf_trommeln',E-.06,E+.3,0.,.30,.01,.01)
    # ============================================================ Stimme
    S_=[]
    for i,(w,a,b,t) in enumerate(TEXT):
        if not os.path.exists(datei(i)): continue
        _K['v%d'%i]=None; o=f'/dev/shm/sv_{i}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',datei(i),'-ac','1','-ar','48000','-c:a','pcm_f32le',o],check=True); x=norm(wavfile.read(o)[1].astype(np.float64)); put(VO,x,ft(a),1.,dict(H=.12,R=-.22,B=0.,M=.0)[w],.10); S_.append((i,ft(a),len(x)/sr))
    # ============================================================ Hall und Mischung
    nh=int(1.5*sr); th_=np.arange(nh)/sr; IR=np.stack([lp(rs.randn(nh),4200,1)*np.exp(-th_*4.2)*np.minimum(1,th_/.006) for _ in range(2)],1); IR=hp(IR.T,160,1).T; IR/=np.sqrt((IR**2).sum(0)); na=np.stack([sg.fftconvolve(HALL[:,c],IR[:,c])[:N] for c in range(2)],1)*.45      # offener Platz, kurzer Widerhall vom Gerippe
    e=np.abs(VO).max(1); w=int(.05*sr); e=np.convolve(e,np.ones(w)/w,'same'); e=sg.sosfiltfilt(sg.butter(2,4,'low',fs=sr,output='sos'),e).clip(0); e=np.minimum(1,e/.10); dm=np.ones(N)
    for t,tief,dd in((0.,.3,1.2),(LAND,.3,.9),(26.42,.1,1.2),(43.05,.3,1.),(52.62,.3,1.),(56.55,.2,.7),(58.25,.4,.7)): i=int(ft(t)*sr); m=int(dd*sr); dm[i:i+m]=np.minimum(dm[i:i+m],tief+(1-tief)*np.linspace(0,1,m)**2)
    st=np.ones(N)
    for a,b_,g in((15.30,15.41,.35),(26.30,26.41,.4),(52.50,52.60,.35),(56.40,56.53,.2),(67.86,67.985,.35)): st[int(ft(a)*sr):int(ft(b_)*sr)]=g
    st=sg.sosfiltfilt(sg.butter(1,25,'low',fs=sr,output='sos'),st)
    print('Musik/Geraeusch je Sekunde',[(i,P_(MU[i*sr:(i+1)*sr]),P_(FX[i*sr:(i+1)*sr]),P_(AMB[i*sr:(i+1)*sr])) for i in range(int(DF))])
    def misch(stimme):
        ev=e if stimme else 0*e; M=(FX*.95*(1-.40*ev)[:,None]+AMB*(1-.35*ev)[:,None]+MU*((1-.5*ev)*dm)[:,None]*.9+na*(1-.35*ev)[:,None])*st[:,None]; M=hp(M.T,30,2).T; M=M-.30*lp(M.T,95,1).T+.40*hp(M.T,1500,1).T; M=M/np.percentile(np.abs(M),99.7)*.60
        if stimme:
            V_=hp(VO.T,85,2).T; V_=V_+.28*hp(V_.T,2200,1).T; V_=V_/np.percentile(np.abs(V_[np.abs(V_).max(1)>.02]),99)*.80; bd=lambda x: sg.sosfiltfilt(sg.butter(3,(300,4000),'band',fs=sr,output='sos'),x.mean(1)); R=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); ve=np.convolve(np.abs(V_).max(1),np.ones(2880)/2880,'same'); vb,mb=bd(V_),bd(M); gm=np.ones(N)
            for i_,a,l_ in S_: i,j=int(a*sr),int((a+l_)*sr); ab=R(vb[i:j][ve[i:j]>.018])-R(mb[i:j]); hm=min(9.,max(0,11-ab)); gm[max(0,i-1500):j+1500]=np.minimum(gm[max(0,i-1500):j+1500],10**(-hm/20)); print(f'Zeile {i_+1}: Abstand {ab:.1f} dB, Rest -{hm:.1f}')
            M=M*np.convolve(np.pad(gm,2400,mode='edge'),np.hanning(4801)/np.hanning(4801).sum(),'valid')[:,None]+V_
        M=np.tanh(M*1.12)*.93; e_=int(DF*sr); M=M[:e_]; j=int(.012*sr); M[-j:]*=np.linspace(1,.0,j)[:,None]**.5
        wavfile.write('/dev/shm/tms.wav',sr,M.astype(np.float32)); r_=subprocess.run(['ffmpeg','-hide_banner','-i','/dev/shm/tms.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; L_=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r_)[-1]); gq=10**((-14-L_)/20); M=np.where(np.abs(M*gq)>.70,np.sign(M)*(.70+.17*np.tanh((np.abs(M*gq)-.70)/.17)),M*gq); print('LUFS vorher',L_,'Spitze',np.abs(M).max()); return M
    def raus(M,n): wavfile.write(WD+'/'+n,sr,(np.clip(M,-1,1)*32767).astype(np.int16)); print(n,'Lautheit je halbe Sekunde',[int(P_(M[int(i*sr/2):int((i+1)*sr/2)])) for i in range(int(DF*2))])
    raus(misch(False),'s_ton_ohne.wav')
    if S_: raus(misch(True),'s_ton.wav')
