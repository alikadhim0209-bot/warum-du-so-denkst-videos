"""Ton von 'Im Maul'. Alles aus der gemeinsamen ElevenLabs-Sammlung, hier nur gesetzt und gemischt; die Zeiten sind Filmsekunden (dieselbe Uhr wie m_tanz).
Stimme: je Zeile eine Datei stimme_m/m_01.mp3 .. m_14.mp3. Fehlt sie, bleibt die Zeile stumm. Zeiten in STIMME aendern = Ton UND Untertitel (m_schnitt.py) wandern mit."""
import numpy as np, sys, os, re, subprocess, math, types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DF=74.4; STI=WD+'/stimme_m'
STIMME=[(0.00,5.4,'Du stehst im Maul eines Ungeheuers. Und du bist … freiwillig hineingesprungen.'),
 (5.60,11.1,'In sechzig Sekunden ist die Sonne schwarz. Dann trinkt es den letzten Brunnen leer.'),
 (11.20,15.5,'Und oben am Wrack wartet dein ganzes Dorf. Mit leeren Eimern.'),
 (15.60,21.4,'Viele Krieger waren vor dir hier. Ihre Schwerter stecken noch im Gaumen. Keiner kam zurück.'),
 (22.00,29.9,'Du schlägst trotzdem zu. Die Glut brennt, der Panzer reißt. Aber es kommt kein Blut. Es kommt … Salzwasser.'),
 (30.20,35.9,'Da verstehst du es. Das Meer ist nie verschwunden. Es ist hier drin.'),
 (36.20,41.9,'Noch dreißig Sekunden. Spaltest du es jetzt, ertrinken alle, die du retten willst.'),
 (42.60,47.0,'Es schleudert dich fort. Die Sonne ist nur noch eine Sichel.'),
 (47.30,53.3,'Noch zwanzig. Zwei Klingen. Die Glut schneidet. Aber die Ebbe … zieht Wasser an.'),
 (53.60,57.3,'Also wirfst du sie weg. Weit hinter das Ungeheuer.'),
 (57.60,63.6,'Noch zehn. Es reißt das Maul auf. Und du … springst wieder hinein.'),
 (64.20,67.1,'Drei. Zwei. … Ein Schnitt.'),
 (68.20,71.4,'Und das Meer folgt dem Mond.'),
 (71.90,74.3,'Nur du … stehst noch unten.')]
def stimmen():
    """[(Zeile, Beginn, Dauer, Datei)] der vorhandenen Aufnahmen"""
    o=[]
    for i,(a,b,t) in enumerate(STIMME):
        p=f'{STI}/m_{i+1:02d}.mp3'
        if os.path.exists(p): o.append((i,a,float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout),p))
    return o
if __name__=='__main__':
    z=types.ModuleType('zeit'); z.DAUER=DF; z.T0={x:0. for x in ('S1','S2','S3','S4','S5','S6','S7','S8','S9','SW','S10')}; z.__all__=['DAUER','T0']; sys.modules['zeit']=z
    k=open(WD+'/src/ton.py').read(); exec(compile(k[:k.index('# =================')],'ton','exec'),globals()); AMB=np.zeros((N,2),np.float32); VO=np.zeros((N,2),np.float32)
    q=open(WD+'/src/klang.py').read().replace("f'{WD}/sounds/{name}.mp3'","pfad(name)"); pfad=lambda n: next(p for p in(f'{WD}/sounds/{n}.mp3',f'{WD}/sounds_m/{n}.mp3') if os.path.exists(p)); exec(compile(q,'klang','exec'),globals())
    q=open(WD+'/src/k2_ton.py').read(); exec(compile(q[q.index('def an('):q.index('# ================================================================ Schritte')],'setzer','exec'),globals())
    pf0=pfad; pfad=lambda n: pf0(n[6:] if n.startswith('musik_') and not os.path.exists(f'{WD}/sounds/{n}.mp3') else n); musik=mus
    P_=lambda x: round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1); INN=[(0,.0),(.01,1.)]
    # ============================================================ Umgebung: im Maul (dumpf, nass, atmet) und draussen (Wind), kein Loch
    im=[(0,1.),(2.9,1.),(3.7,.25),(14.2,.25),(15.2,1.),(20.4,1.),(20.9,.25),(21.3,0),(31.9,0),(32.1,.9),(34.8,.9),(35.,0),(61.,0),(61.5,1.1),(67.25,1.1),(67.4,0),(73.,0),(74.4,1.)]
    flaeche('dunkles_grollen',0,DF+.3,.55,.85,0,.01,.1,0,.2,900,[(t,.35+.65*g) for t,g in im],AMB); flaeche('magen_raum',0,DF+.3,.34,.9,0,.01,.1,0,.2,0,im,AMB)
    x=wind(DF+.3,3); put(AMB,x*np.interp(np.arange(len(x))/sr,[0,3,3.9,11,14.2,15.2,20.6,21.4,31.9,32.1,34.8,35.1,42,44,53,54.2,56.2,57,60.5,61.5,67.3,67.8,71,DF],[.25,.3,1.2,1.,.8,.25,.3,1.,.9,.1,.1,.9,1.1,.8,.9,1.6,1.3,1.,1.3,.25,.3,1.2,1.,.3])[:,None],0,.22)
    flaeche('waesche_flattert',3.4,6.9,.16,.75,0,.4,.6,.2,.1,0,None,AMB); flaeche('waesche_flattert',44.2,53,.10,.7,.2,.6,.6,-.3,.1,0,None,AMB)
    # ============================================================ 1 im Maul (0 bis 20.4)
    an('zaehne_schnappen',.10,.55,.8,0,.3); an('held_kraft',.22,.45,1.,0,.15); flaeche('knurren_tief',.15,2.9,.55,.62,0,.05,.4,0,.35,1500); an('kiefer_krachen',1.50,1.15,.85,0,.3); an('wucht',1.50,.85,.8,0,.25); an('ring_klang',1.50,.55,.8,.1,.4); an('kette',1.62,.3,1.05,-.1,.2); flaeche('seil_spannt',.4,1.4,.25,.7,0,.1,.1); flaeche('seil_spannt',1.9,3.2,.22,.65,.5,.1,.3); an('monster_bruellt',2.35,.34,.66,0,.5,tp=1300)
    for i,t in enumerate((.72,1.1,2.2,2.75,15.6,16.5,17.6,18.5,19.3,61.9,62.7,63.5,64.4)): an('wassertropfen',t,.20,_z(i,.8,1.3),(-.5,.5)[i%2],.45,d=.6,aus=.3)
    an('whoosh_sanft' if os.path.exists(WD+'/sounds_m/whoosh_sanft.mp3') else 'sturzflug',3.55,.30,.8,0,.3); flaeche('feuerstoss',3.9,7.9,.20,.5,.3,.8,.8,-.2,.3,1200); an('whoosh2',7.95,.35,.8,-.1,.25)
    flaeche('brunnen',8.3,10.9,.55,.9,2.,.4,.6,0,.4); flaeche('fluessig_schwappt',8.7,10.4,.4,.8,0,.2,.4,0,.35); an('whoosh2',10.75,.35,.95,.1,.25); flaeche('menge_murmelt',10.9,14.6,.34,1.,1.,.5,.6,0,.25); an('kette',11.72,.14,1.6,.1,.1,d=.4); flaeche('sand_schieben',12.0,13.25,.95,1.25,0,.06,.25,0,.08); an('tropfen_blecheimer',13.22,.42,.9,.05,.2,d=.5); an('kind_schnieft',13.75,.42,1.05,0,.1,d=1.2)
    bis('mond_sog',15.0,.9,.26); flaeche('knurren_tief',15.0,19.4,.42,.55,.0,.4,.4,0,.35,1200)
    for i,t in enumerate((16.6,17.2,17.75,18.4,19.05)): an('ring_klang',t,.16,_z(i+3,1.15,1.6),(-.5,.5)[i%2],.6,d=1.4,aus=.9)
    an('monster_bruellt',19.55,.55,.72,0,.5,tp=1800); flaeche('seil_spannt',19.5,20.4,.4,.7,1.,.1,.05); an('held_kraft',20.44,.55,1.06,0,.1)
    # ============================================================ 2 hinaus, Biss, Treffer, Strahl (20.4 bis 31.9)
    an('hieb_schwer',20.50,.8,.8,0,.2); an('whoosh2',20.72,.7,.8,0,.2); ein(20.98,1.0,11); an('kiefer_krachen',20.98,1.4,.75,0,.35); an('landung',21.62,1.0,.85,0,.2); flaeche('sprint_erde',21.63,22.05,.7,.9,2.4,.01,.25); an('boss-gebruell',21.95,.95,.85,0,.45); flaeche('beben_wuehlt',21.6,22.7,.5,.8,1.,.1,.2,0,.2,1400)
    an('sturzflug',22.72,.7,.95,0,.25,d=.8); ein(22.92,1.15,23); an('steinboden_bricht',22.94,.9,.9,0,.3,d=2.,aus=1.); an('kiefer_krachen',22.92,.9,.7,0,.3); an('landung',23.08,.6,1.,.1,.2)
    an('feuerstoss',23.72,.6,1.1,.1,.25,d=1.3,aus=.5); bis('aufladen',24.84,.8,.45); an('landung',24.36,.5,1.1,0,.1); an('held_kraft',24.62,1.05,.96,0,.25); b=24.90; ein(b,1.2,31); an('hieb_schwer',b-.04,1.0,.9,0,.2); an('schnitte_platzen',b+.02,.95,.9,.1,.35); an('feuerstoss',b+.03,.8,.95,0,.3,d=1.6); an('ring_klang',b+.01,.5,.75,0,.45); an('monster_schmerz',b+.16,1.0,.85,.1,.4); an('landung',25.55,.7,.95,0,.2)
    flaeche('steinboden_bricht',25.9,27.8,.38,1.25,3.,.3,.2,.1,.2); flaeche('fluessig_gurgelt',26.1,27.85,.55,.8,0,.5,.05,.1,.25); bis('mond_sog',27.88,.7,.35)
    flaeche('wasserstrahl',27.89,29.5,1.35,.95,0,.01,.5,.05,.25); an('splash',27.95,1.0,.85,0,.3); an('ring_klang',28.02,.6,1.3,0,.5); an('held_kraft',28.1,.35,1.1,0,.1); flaeche('sprint_erde',28.1,28.55,.45,.95,2.5,.01,.2)
    flaeche('wasserstrahl',29.4,31.9,.34,.8,2.5,.4,.1,.1,.2); flaeche('tropfen_blecheimer',29.6,32.,.14,1.1,0,.3,.2,-.1,.2); x=kl('held_atem',1.3,1.); put(FX,x,30.35,.34,0,.08)
    # ============================================================ 3 in die Wunde: das Meer (31.9 bis 35)
    bis('sturzflug',32.15,.55,.45); an('wasser_platsch',32.20,1.0,.8,0,.45); flaeche('flut',32.1,34.95,.95,.9,3.,.1,.12,0,.35); flaeche('bugwelle_ruhig',32.3,34.9,.45,.8,0,.3,.15,-.2,.3); an('monster_bruellt',33.1,.28,.55,0,.7,tp=700); an('donner',33.0,.22,.8,.3,.6,tp=900); an('wasser_platsch',34.95,.9,.95,0,.4)
    # ============================================================ 4 er holt aus, die Vision, haelt inne (35 bis 42)
    for i,t in enumerate((36.10,36.42)): an('landung',t,.28,1.25,0,.08,d=.4)
    an('hieb_schwer',36.72,.5,.8,0,.2); flaeche('summen',36.9,38.3,.24,.7,0,.3,.1,0,.3); flaeche('feuerrad',36.9,40.9,.26,.9,0,.4,.2,.1,.2); bis('mond_sog',38.4,.9,.5); an('whoosh2',38.40,.6,.7,0,.4)
    flaeche('flut',38.35,40.35,1.2,.78,6.,.08,.15,0,.4); flaeche('dorf_erschrickt',38.95,40.3,.50,1.,0,.05,.2,0,.4); an('koenigshaki-welle',39.4,.45,.7,0,.4,tp=1500); flaeche('herzrasen',38.5,41.9,.75,1.,0,.3,.1,0,.1,1800)
    an('hieb_schwer',40.72,.85,.85,0,.2); an('feuerstoss',40.74,.45,1.1,0,.2,d=.5,aus=.2); an('held_atem',41.0,.5,1.1,0,.05,d=.6); an('ring_klang',40.98,.30,1.5,.1,.5); an('knurren_laut',41.55,.7,.75,0,.3)
    # ============================================================ 5 der Schaedel trifft ihn (42 bis 47.3)
    an('sturzflug',41.9,.7,1.2,0,.2,d=.5); ein(42.03,1.4,42); an('wucht',42.03,1.2,.9,0,.35); an('haki-faust',42.04,.8,.8,0,.3); an('held_kraft',42.10,.6,.85,0,.2); an('boss-gebruell',42.5,.5,.9,.2,.5); an('whoosh2',42.45,.5,.8,0,.2); an('kette',42.5,.4,1.1,0,.2)
    an('landung',43.16,1.15,.75,0,.25); an('einschlag',43.18,.6,1.1,0,.25,d=1.1); flaeche('sprint_erde',43.17,43.85,.95,.85,2.3,.01,.35); flaeche('funken',43.2,43.75,.3,1.1,.1,.02,.25,.2,.2); flaeche('herzschlag_laut',43.6,53.0,1.25,1.,0,.3,.2,0,.12,2400,[(43.6,1.),(47,.9),(50,.75),(53,.9)]); x=kl('held_atem',1.3,.95); put(FX,x,44.1,.42,0,.06); put(FX,x,45.7,.34,0,.06); an('wassertropfen',44.75,.25,.7,0,.1,d=.5); an('wassertropfen',45.6,.2,.75,0,.1,d=.5); flaeche('fluessig_schwappt',43.9,45.,.25,.9,0,.1,.3)
    # ============================================================ 6 zwei Klingen (47.3 bis 53)
    an('ring_klang',48.15,.28,.9,.2,.4); flaeche('feuerstoss',48.9,50.35,.48,.62,.3,.25,.3,.3,.25,2600); flaeche('summen',50.4,52.9,.30,1.2,0,.3,.1,-.3,.4); flaeche('mond_sog',50.45,52.5,.30,.8,0,.4,.2,-.25,.4)
    for i in range(13): an('wassertropfen',50.5+.16*i,.24,1.1+.07*i,(-.5,-.1)[i%2],.35,d=.3,aus=.15)
    # ============================================================ 7 Anlauf, Wurf, Flug, steckt (52.6 bis 57.6)
    for i,t in enumerate((52.70,53.02,53.30,53.60)): an('landung',t,.42+.06*i,1.15,0,.1,d=.45)
    flaeche('sprint_erde',52.65,53.6,.4,1.05,1.7,.05,.1); an('held_kraft',53.40,.75,1.,0,.2); an('hieb_schwer',53.52,1.2,.75,0,.3); an('iai_blitz',53.54,.55,.9,0,.4)
    for i,t in enumerate(np.arange(53.75,56.15,.30)): an('hieb_schnell',t,.42,.75+.03*i,(-.6,.6)[i%2],.3)
    flaeche('sturzflug',53.6,56.2,.42,.8,0,.1,.1,0,.3); ein(56.26,1.0,57); an('ring_klang',56.27,.9,.6,0,.6); an('steinboden_bricht',56.3,.5,1.1,0,.3,d=1.2,aus=.6); flaeche('mond_sog',56.5,58.1,.45,.75,0,.4,.5,0,.4); flaeche('fluessig_gurgelt',56.7,58.,.35,.9,0,.3,.4,0,.3)
    # ============================================================ 8 Gebruell, Anlauf, wieder hinein (57.6 bis 66.8)
    an('boss-gebruell',58.75,1.35,.78,0,.5); an('monster_bruellt',58.85,1.15,.74,0,.45); flaeche('beben_wuehlt',58.6,60.4,.6,.8,.1,.2,.4,0,.2,1500)
    for i in range(7): an('landung',58.95+.235*i,.40+.05*i,_z(i+40,1.05,1.2),(-.12,.12)[i%2],.1,d=.4)
    flaeche('sprint_erde',58.95,60.45,.55,1.05,1.7,.1,.06); an('held_kraft',60.44,.95,.98,0,.2); an('landung',60.48,.7,1.,0,.15); an('whoosh2',60.75,.8,.75,0,.25); an('splash',61.42,.55,.75,0,.3); an('landung',61.42,.95,.8,0,.3); an('fluessig_schwappt',61.5,.4,.8,0,.3,d=1.)
    an('ring_klang',62.5,.42,.85,.1,.5); flaeche('knurren_tief',61.9,66.8,.5,.55,0,.3,.2,0,.35,1300); flaeche('herzschlag_laut',61.8,66.95,1.4,1.12,0,.3,.05,0,.15,2600,[(61.8,.6),(66.9,1.25)]); flaeche('seil_spannt',64.9,67.,.35,.7,0,.3,.05,.1,.2); flaeche('feuerrad',64.2,67.0,.5,.85,0,.8,.05,0,.3,0,[(64.2,.2),(67,1.)]); bis('aufladen',67.0,1.9,.6); bis('anstieg',67.02,2.3,.55)
    # ============================================================ 9 ein Schnitt, das Meer (67 bis 71.5)
    b=67.25; an('iai_blitz',b-.03,1.35,.95,0,.5); an('hieb_schwer',b-.05,1.1,.75,0,.3); an('held_kraft',b-.10,1.0,.95,0,.3); an('schnitte_platzen',b+.05,1.2,.8,0,.45); ein(67.40,1.5,71); an('monster_tod',67.50,.95,.8,0,.5,d=1.9,aus=.6); an('explosion_riesig',67.42,.9,.85,0,.35); an('wasser_platsch',67.45,1.3,.75,0,.4)
    flaeche('flut',67.42,74.5,1.35,.85,3.,.03,.1,0,.3,0,[(67.4,1.15),(69.5,1.),(71.2,.8),(72.4,.75),(73.4,1.05),(74.2,.9),(74.4,.5)]); flaeche('beben_wuehlt',67.5,71.4,.55,.8,.1,.1,.6,0,.25,1300); an('boss-getroffen',68.0,.5,.7,0,.5); an('monster_faellt',69.9,.9,.75,0,.5); an('splash',70.0,.8,.7,-.2,.4); an('whoosh2',70.45,.6,.8,0,.2)
    an('landung',71.55,1.1,.8,0,.2); an('steinboden_bricht',71.57,.35,1.2,0,.2,d=.9,aus=.5); flaeche('sprint_erde',71.57,72.0,.6,.9,2.4,.01,.25); an('ring_klang',72.54,.75,1.0,-.1,.5); an('kette',72.62,.35,1.1,0,.2); an('hieb_schnell',72.95,.6,.9,-.1,.2); an('ring_klang',73.42,.5,.85,0,.4); an('held_kraft',73.45,.55,1.0,0,.1); bis('sturzflug',74.35,1.0,.5)
    # ============================================================ Stimme
    S_=[]
    for i,a,d,p in stimmen(): _K['v%d'%i]=None; o=f'/dev/shm/v_{i}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-ac','1','-ar','48000','-c:a','pcm_f32le',o],check=True); x=norm(wavfile.read(o)[1].astype(np.float64)); put(VO,x,a,1.,0,.03); S_.append((i,a,len(x)/sr)); print('Zeile',i+1,a,round(len(x)/sr,2),'PASST' if a+len(x)/sr<=STIMME[i][1]+.25 else 'ZU LANG (bis %.1f)'%STIMME[i][1])
    # ============================================================ Musik: treibt, schweigt vor den grossen Schlaegen, oeffnet sich am Meer
    musik('spannung_1',0,15.0,0.,.62,.01,.5); musik('spannung_2',14.9,20.50,0.,.72,.3,.06); mus('kampf_trommeln',21.62,24.78,6.06,.95,.02,.03); mus('kampf_trommeln',24.92,27.86,15.0,.85,.01,.25); musik('traurig_1',29.6,38.4,2.0,.62,1.2,.1); musik('spannung_2',38.4,41.9,8.0,.8,.1,.03); musik('traurig_1',44.0,48.4,14.0,.40,.8,.6); musik('spannung_1',48.2,53.4,6.0,.58,.6,.05); mus('segeln_triumph',53.56,56.24,8.91,.62,.03,.04)
    mus('boss_dunkel',57.3,66.72,9.04,.90,.4,.04); mus('segeln_triumph',67.62,72.5,8.91,1.0,.25,.5); musik('spannung_1',72.1,DF+.2,26.5,.62,.4,.02)
    for i in range(10): an('trommel',57.6+i,.45+.05*i,.8,0,.3)                     # die letzten zehn Sekunden zaehlen hoerbar
    # ============================================================ Hall und Mischung
    nh=int(2.2*sr); th_=np.arange(nh)/sr; IR=np.stack([lp(rs.randn(nh),6500,1)*np.exp(-th_*2.9)*np.minimum(1,th_/.012) for _ in range(2)],1); IR=hp(IR.T,140,1).T; IR/=np.sqrt((IR**2).sum(0)); na=np.stack([sg.fftconvolve(HALL[:,c],IR[:,c])[:N] for c in range(2)],1)*.50
    e=np.abs(VO).max(1); w=int(.05*sr); e=np.convolve(e,np.ones(w)/w,'same'); e=sg.sosfiltfilt(sg.butter(2,4,'low',fs=sr,output='sos'),e).clip(0); e=np.minimum(1,e/.10); dm=np.ones(N)
    for t,tief,dd in((1.5,.5,.5),(20.98,.4,.6),(22.92,.4,.5),(24.9,.3,.6),(42.03,.15,.9),(56.26,.4,.6),(67.25,.0,.5)): i=int(t*sr); m=int(dd*sr); dm[i:i+m]=np.minimum(dm[i:i+m],tief+(1-tief)*np.linspace(0,1,m)**2)
    st=np.ones(N)
    for a,b_,g in((66.78,67.20,.10),(20.88,20.96,.25),(24.78,24.84,.25),(41.90,42.0,.25),(53.44,53.49,.4)): st[int(a*sr):int(b_*sr)]=np.minimum(st[int(a*sr):int(b_*sr)],g)     # Luft anhalten vor dem Schlag
    st=sg.sosfiltfilt(sg.butter(1,25,'low',fs=sr,output='sos'),st)
    print('Musik/Geraeusch je Sekunde',[(i,P_(MU[i*sr:(i+1)*sr]),P_(FX[i*sr:(i+1)*sr])) for i in range(int(DF))])
    def misch(stimme):
        """stimme=False: nur Geraeusche und Musik (fuer spaeter); True: mit Erzaehler, der Rest weicht aus"""
        ev=e if stimme else 0*e; M=(FX*.92*(1-.45*ev)[:,None]+AMB*(1-.4*ev)[:,None]+MU*((1-.55*ev)*dm)[:,None]*.95+na*(1-.35*ev)[:,None])*st[:,None]; M=hp(M.T,28,2).T; M=M-.38*lp(M.T,95,1).T+.45*hp(M.T,1500,1).T; M=M/np.percentile(np.abs(M),99.7)*.60
        if stimme:
            V_=hp(VO.T,85,2).T; V_=V_+.30*hp(V_.T,2200,1).T; V_=V_/np.percentile(np.abs(V_[np.abs(V_).max(1)>.02]),99)*.80; bd=lambda x: sg.sosfiltfilt(sg.butter(3,(300,4000),'band',fs=sr,output='sos'),x.mean(1)); R=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); ve=np.convolve(np.abs(V_).max(1),np.ones(2880)/2880,'same'); vb,mb=bd(V_),bd(M); gm=np.ones(N)
            for i_,a,l_ in S_: i,j=int(a*sr),int((a+l_)*sr); ab=R(vb[i:j][ve[i:j]>.018])-R(mb[i:j]); hm=min(9.,max(0,11-ab)); gm[max(0,i-1500):j+1500]=np.minimum(gm[max(0,i-1500):j+1500],10**(-hm/20)); print(f'Zeile {i_+1}: Abstand {ab:.1f} dB, Rest -{hm:.1f}')
            M=M*np.convolve(np.pad(gm,2400,mode='edge'),np.hanning(4801)/np.hanning(4801).sum(),'valid')[:,None]+V_
        M=np.tanh(M*1.12)*.93; e_=int(DF*sr); M=M[:e_]; j=int(.03*sr); M[-j:]*=np.linspace(1,.0,j)[:,None]**.5
        wavfile.write('/dev/shm/tm.wav',sr,M.astype(np.float32)); r_=subprocess.run(['ffmpeg','-hide_banner','-i','/dev/shm/tm.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; L_=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r_)[-1]); gq=10**((-14-L_)/20); M=np.where(np.abs(M*gq)>.70,np.sign(M)*(.70+.17*np.tanh((np.abs(M*gq)-.70)/.17)),M*gq); print('LUFS vorher',L_,'Spitze',np.abs(M).max()); return M
    def raus(M,n): wavfile.write(WD+'/'+n,sr,(np.clip(M,-1,1)*32767).astype(np.int16)); print(n,'Lautheit je halbe Sekunde',[int(P_(M[int(i*sr/2):int((i+1)*sr/2)])) for i in range(int(DF*2))])
    raus(misch(False),'m_ton_ohne.wav')
    if S_: raus(misch(True),'m_ton.wav')
