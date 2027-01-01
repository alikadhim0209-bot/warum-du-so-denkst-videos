"""Ton von 'Sie zaehlt seine Narben'. Alle Klaenge aus der gemeinsamen ElevenLabs-Sammlung, hier nur gesetzt und gemischt. Zeiten = Skriptzeit (n_text.py); mit echter Stimme verschiebt ft() alles mit.
Stimme: stimme_n/n_01.mp3 .. n_13.mp3 (erst `n_text.py bauen`). Beide sitzen nah am Ohr, kleiner weicher Raum."""
import numpy as np, sys, os, re, subprocess, math, types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from n_text import TEXT,ft,LANG,datei,DAUER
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
    # ============================================================ Zelt: Wind am Segel, Lampe, Holz. Kein Loch, Ende = Anfang
    flaeche('sturmwind',0,E+.3,.20,.72,0,.01,.05,-.15,.2,1200,[(0,.8),(2.9,.8),(4.6,2.4),(6.3,2.7),(7.2,1.1),(15,.8),(28,.7),(33,.45),(38,.9),(42,1.4),(46,1.3),(52,.6),(60,.7),(E,.8),(E+.3,.8)],AMB); flaeche('feuer_glimmt',0,E+.3,.13,1.,0,.01,.05,.05,.05,0,[(0,1),(28.6,1),(29.0,1.8),(29.6,.9),(37.8,.9),(38.2,1.7),(39,.8),(E+.3,1)],AMB); flaeche('waesche_flattert',0,E+.3,.085,.62,0,.01,.05,-.2,.25,1800,[(0,1),(3.2,1),(5,2.2),(7,1),(30,.7),(42,1.5),(47,1),(E+.3,1)],AMB); flaeche('magen_raum',0,E+.3,.10,.7,0,.01,.05,0,.2,420,None,AMB)
    for i,(t,n) in enumerate(((13.9,'holzstufe_knarrt_1'),(20.1,'diele_knarrt'),(31.3,'seil_spannt'),(40.3,'holz_biegt'),(55.9,'seil_spannt'))): an(n,t,.13,_z(i,.8,.95),(-.5,.5)[i%2],.25,d=1.,aus=.4,tp=2600)
    # ============================================================ 1 ihr Finger auf seiner Stirn, er zuckt (0 bis 3)
    an('stoff_jacke',.02,.34,1.15,-.15,.06,d=.5); an('held_atem',.33,.44,1.05,.2,.05,d=.7); an('stoff_jacke_2',.38,.26,.9,.15,.06,d=.5); flaeche('stoff_wolle',2.0,2.9,.30,1.05,0,.08,.3,-.1,.08)
    # ============================================================ 2 sein Schatten wird ein Schiff, Blitz, der Mast bricht (3 bis 7)
    bis('mond_sog',3.4,.7,.30); flaeche('sturm',3.1,7.1,.52,.9,0,.5,.7,0,.35,3200); flaeche('bugwelle_ruhig',3.2,7.0,.42,.85,0,.5,.6,.15,.3); flaeche('holz_biegt',3.9,6.2,.34,.8,0,.3,.2,.1,.25); an('splash',4.35,.40,.8,.3,.3,tp=3000); an('splash',5.35,.45,.72,-.2,.3,tp=3000)
    an('iai_blitz',5.74,.70,.8,.15,.3,d=.5,aus=.3); an('donner',5.76,1.15,.95,.1,.4,d=2.2,aus=1.2); an('kiefer_krachen',6.28,.9,.9,.1,.25,d=.8,aus=.3); an('holzkiste_zerfaellt',6.33,.75,.8,.15,.3,d=1.2,aus=.6); an('splash',6.62,.55,.65,.1,.35,tp=2600)
    # ============================================================ 3 der Finger faehrt die Naht entlang (7 bis 10)
    flaeche('stoff_wolle',6.9,7.7,.26,1.,0,.08,.25,-.1,.08); flaeche('stoff_wolle',7.95,9.75,.20,1.5,0,.1,.25,.05,.03,5200)
    for i,t in enumerate(np.linspace(8.1,9.6,7)): an('klopf_innen',t,.10,_z(i,1.5,1.8),.05,.03,d=.12,aus=.06,tp=2600)
    an('stoff_jacke',10.0,.26,1.,-.15,.06,d=.6)
    # ============================================================ 4 das Maul waechst und klappt zu (10 bis 14.5)
    bis('mond_sog',10.9,.7,.30); flaeche('knurren_tief',10.6,13.2,.62,.62,0,.5,.25,.1,.45); flaeche('dunkles_grollen',10.5,14.4,.50,.65,0,.6,.8,0,.3,800); flaeche('fluessig_gurgelt',11.1,12.9,.16,.6,0,.3,.2,.15,.3,1500); bis('anstieg',12.95,1.5,.45)
    an('zaehne_schnappen',12.94,1.15,.62,.05,.35,d=.9,aus=.5); an('kiefer_krachen',12.95,1.0,.7,0,.3,d=.8,aus=.4); an('einschlag',12.95,.62,.75,0,.4,d=1.6,aus=1.); an('beben',12.97,.30,.8,0,.2,d=1.2,aus=.9); flaeche('kette',13.0,13.6,.07,.8,0,.05,.4,-.3,.2)
    # ============================================================ 5 sie lacht kurz, drei Kratzer, Tipp Tipp Tipp (14.5 bis 21)
    an('lachen_frau',14.50,.55,1.06,-.2,.06,d=1.3,aus=.4); flaeche('stoff_jacke_2',15.0,15.6,.30,1.,0,.05,.2,-.1,.06)
    for i,t in enumerate((15.57,16.34,17.04)): an('klopf_innen',t,.34,(1.25,1.4,1.55)[i],.1,.05,d=.18,aus=.1,tp=3200); an('klang_klavier_a',t,.20,(1.,1.122,1.26)[i],.05,.5,d=1.4,aus=.9)
    an('stoff_jacke',18.6,.24,1.05,-.15,.06,d=.6); an('stoff_jacke',20.5,.3,.85,.2,.06,d=.7)
    # ============================================================ 6 kleine Menschen laufen ueber seine Hand (21 bis 28)
    flaeche('warmer_klang',20.9,28.3,.34,1.,0,1.,.9,0,.5); flaeche('menge_murmelt',21.6,27.7,.08,1.15,0,.8,.7,.1,.4,2000)
    for i,t in enumerate(np.arange(21.8,27.5,.255)): an('landung',t,.11+.03*(i%3==0),_z(i,1.9,2.3),-.35+.11*(t-21.8),.25,d=.16,aus=.08,tp=3000); an('sand_schieben',t+.02,.05,_z(i+4,1.6,1.9),-.35+.11*(t-21.8),.15,d=.2,aus=.1) if i%2 else None
    for t,h in((21.9,.75),(23.3,1.),(24.7,.89),(26.1,1.19)): an('klang_klavier_a',t,.30,h,0,.7)
    # ============================================================ 7 „Und die am Auge?“ Die Lampe flackert, er schaut weg (28 bis 34)
    flaeche('stoff_wolle',28.1,28.9,.28,1.,0,.06,.2,-.05,.06); an('funken',28.95,.20,1.2,0,.15,d=.5,aus=.3); an('hauch',29.0,.25,.8,0,.15); an('held_atem',31.0,.36,.85,.2,.05,d=1.); an('stoff_jacke_2',31.1,.30,.85,.2,.06,d=.7); flaeche('dunkles_grollen',28.8,38,.22,.6,0,2.,.3,-.1,.3,600); an('klang_klavier_a',31.6,.34,.6,0,.7); an('klang_klavier_a',33.3,.24,.63,0,.7)
    # ============================================================ 8 ihre Finger passen genau auf die Narbe (34 bis 38.5)
    flaeche('stoff_wolle',33.6,34.6,.26,1.05,0,.08,.25,-.05,.06); flaeche('stoff_wolle',35.2,37.2,.16,1.6,0,.1,.2,.05,.03,5200); bis('anstieg',37.88,1.6,.40); an('wucht',37.9,1.0,.55,0,.4,tp=900); an('ring_klang',37.9,.28,.5,0,.6,d=1.8,aus=1.2); flaeche('herzschlag_laut',37.9,52.2,1.15,.95,0,.1,.8,0,.1,2200,[(37.9,.8),(40,1.),(42.2,1.25),(46.5,1.2),(48,1.),(52,.5)])
    # ============================================================ 9 sie dreht sich um: das Ungeheuer hebt dieselbe Hand (38.5 bis 47)
    an('stoff_jacke',39.0,.32,.95,-.15,.08,d=.9); an('atem_geruehrt',38.3,.42,1.35,-.2,.06,d=1.1,aus=.5); flaeche('knurren_tief',39.6,46.8,.55,.5,0,1.4,.9,-.1,.5,1500); flaeche('dunkles_grollen',38.0,47.0,.60,.6,0,1.8,.8,-.1,.4,700); bis('mond_sog',41.98,1.2,.6)
    ein(ft(42.0),.70,4); an('monster_bruellt',42.02,.62,.55,-.1,.7,d=2.6,aus=1.4,tp=1700); an('koenigshaki-welle' if 0 else 'beben',42.0,.5,.7,0,.3,d=2.,aus=1.2); flaeche('seil_spannt',42.9,44.0,.24,.55,0,.2,.3,-.1,.3)
    an('klang_klavier_a',43.55,.42,.5,0,.8); an('hauch',45.8,.30,1.1,-.2,.08)
    # ============================================================ 10 sie weicht zurueck, er packt ihr Handgelenk, Blut am Auge (47 bis 51)
    an('atem_geruehrt',46.85,.55,1.5,-.2,.05,d=.6); an('stoff_jacke_2',46.9,.6,1.1,-.2,.08,d=.7); an('whoosh2',47.45,.55,.85,.1,.12,d=.4); an('klaps_stoff',47.76,1.25,.85,-.05,.12); an('wucht',47.76,.75,.85,0,.25,tp=1600); flaeche('stoff_wolle',47.9,48.5,.3,.9,0,.05,.25,-.1,.06)
    for i,t in enumerate((49.9,50.9)): an('wassertropfen',t,.24,.8,.15,.25,d=.4)
    # ============================================================ 11 er legt ihre Hand an seine Wange (51 bis 56)
    flaeche('stoff_wolle',51.1,52.3,.34,.9,0,.1,.3,0,.08); an('klaps_stoff',52.3,.22,1.2,.1,.05,d=.25); an('held_atem',52.05,.30,.8,.2,.04,d=.9); flaeche('warmer_klang',51.8,62.9,.36,.89,0,1.2,.5,0,.5); an('klang_klavier_a',52.3,.5,.75,0,.8); an('klang_klavier_a',54.0,.34,.89,0,.8); an('klang_klavier_a',55.5,.3,1.,0,.8)
    # ============================================================ 12 der Schatten schrumpft, nur die Hoerner bleiben (55 bis 60)
    flaeche('dunkles_grollen',52,58.5,.26,.55,0,.5,1.6,-.1,.4,500); bis('mond_sog',58.9,2.6,.42); flaeche('sand_schieben',55.2,58.8,.12,.7,0,.6,.8,-.1,.4,1600); an('kind_schnieft' if 0 else 'atem_geruehrt',56.35,.38,1.4,-.2,.05,d=.7,aus=.3); an('klang_klavier_a',58.9,.36,1.19,0,.8)
    # ============================================================ 13 „Dann zaehlst du weiter.“ Ihr Finger hebt sich, Schleife (60 bis 63.5)
    flaeche('stoff_wolle',59.9,60.8,.26,1.,0,.08,.25,-.05,.06); an('klang_klavier_a',60.45,.44,1.,0,.8); an('klang_klavier_a',61.9,.34,1.5,0,.8); an('stoff_jacke',62.35,.34,1.1,-.15,.06,d=.7); bis('anstieg',E-.02,1.1,.26); an('atem_geruehrt',62.7,.26,1.5,-.2,.04,d=.6,aus=.2)
    # ============================================================ Musik: leise und traurig, setzt vor den grossen Momenten aus
    mus('traurig_1',0,5.7,0.,.34,.01,.05); mus('spannung_2',7.1,12.9,2.,.36,.6,.03); mus('traurig_1',14.6,30.6,8.,.42,.8,1.); mus('spannung_1',33.6,37.86,4.,.40,.8,.02); mus('spannung_2',39.0,41.95,12.,.48,1.0,.05); mus('spannung_2',42.1,47.6,18.,.60,.15,.05); mus('traurig_1',51.6,E-.05,2.,.58,1.0,.06); mus('traurig_1',E-.06,E+.3,0.,.34,.01,.01)
    # ============================================================ Stimme
    S_=[]
    for i,(w,a,b,t) in enumerate(TEXT):
        if not os.path.exists(datei(i)): continue
        _K['v%d'%i]=None; o=f'/dev/shm/nv_{i}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',datei(i),'-ac','1','-ar','48000','-c:a','pcm_f32le',o],check=True); x=norm(wavfile.read(o)[1].astype(np.float64)); put(VO,x,ft(a),1.,-.10 if w=='M' else .10,.05); S_.append((i,ft(a),len(x)/sr))
    # ============================================================ Hall und Mischung
    nh=int(1.1*sr); th_=np.arange(nh)/sr; IR=np.stack([lp(rs.randn(nh),3000,1)*np.exp(-th_*5.5)*np.minimum(1,th_/.006) for _ in range(2)],1); IR=hp(IR.T,160,1).T; IR/=np.sqrt((IR**2).sum(0)); na=np.stack([sg.fftconvolve(HALL[:,c],IR[:,c])[:N] for c in range(2)],1)*.45      # weicher kleiner Raum: Tuch ringsum
    e=np.abs(VO).max(1); w=int(.05*sr); e=np.convolve(e,np.ones(w)/w,'same'); e=sg.sosfiltfilt(sg.butter(2,4,'low',fs=sr,output='sos'),e).clip(0); e=np.minimum(1,e/.10); dm=np.ones(N)
    for t,tief,dd in((5.75,.3,1.),(12.95,.1,1.4),(37.9,.15,1.),(42.0,.35,.8),(47.76,.2,1.)): i=int(ft(t)*sr); m=int(dd*sr); dm[i:i+m]=np.minimum(dm[i:i+m],tief+(1-tief)*np.linspace(0,1,m)**2)
    st=np.ones(N)
    for a,b_,g in((5.62,5.73,.35),(12.80,12.92,.25),(37.76,37.88,.3),(41.84,41.97,.2),(47.66,47.74,.45)): st[int(ft(a)*sr):int(ft(b_)*sr)]=g
    st=sg.sosfiltfilt(sg.butter(1,25,'low',fs=sr,output='sos'),st)
    print('Musik/Geraeusch je Sekunde',[(i,P_(MU[i*sr:(i+1)*sr]),P_(FX[i*sr:(i+1)*sr]),P_(AMB[i*sr:(i+1)*sr])) for i in range(int(DF))])
    def misch(stimme):
        ev=e if stimme else 0*e; M=(FX*.95*(1-.40*ev)[:,None]+AMB*(1-.35*ev)[:,None]+MU*((1-.5*ev)*dm)[:,None]*.9+na*(1-.35*ev)[:,None])*st[:,None]; M=hp(M.T,30,2).T; M=M-.30*lp(M.T,95,1).T+.40*hp(M.T,1500,1).T; M=M/np.percentile(np.abs(M),99.7)*.60
        if stimme:
            V_=hp(VO.T,85,2).T; V_=V_+.28*hp(V_.T,2200,1).T; V_=V_/np.percentile(np.abs(V_[np.abs(V_).max(1)>.02]),99)*.80; bd=lambda x: sg.sosfiltfilt(sg.butter(3,(300,4000),'band',fs=sr,output='sos'),x.mean(1)); R=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); ve=np.convolve(np.abs(V_).max(1),np.ones(2880)/2880,'same'); vb,mb=bd(V_),bd(M); gm=np.ones(N)
            for i_,a,l_ in S_: i,j=int(a*sr),int((a+l_)*sr); ab=R(vb[i:j][ve[i:j]>.018])-R(mb[i:j]); hm=min(9.,max(0,11-ab)); gm[max(0,i-1500):j+1500]=np.minimum(gm[max(0,i-1500):j+1500],10**(-hm/20)); print(f'Zeile {i_+1}: Abstand {ab:.1f} dB, Rest -{hm:.1f}')
            M=M*np.convolve(np.pad(gm,2400,mode='edge'),np.hanning(4801)/np.hanning(4801).sum(),'valid')[:,None]+V_
        M=np.tanh(M*1.12)*.93; e_=int(DF*sr); M=M[:e_]; j=int(.012*sr); M[-j:]*=np.linspace(1,.0,j)[:,None]**.5
        wavfile.write('/dev/shm/tmn.wav',sr,M.astype(np.float32)); r_=subprocess.run(['ffmpeg','-hide_banner','-i','/dev/shm/tmn.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; L_=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r_)[-1]); gq=10**((-14-L_)/20); M=np.where(np.abs(M*gq)>.70,np.sign(M)*(.70+.17*np.tanh((np.abs(M*gq)-.70)/.17)),M*gq); print('LUFS vorher',L_,'Spitze',np.abs(M).max()); return M
    def raus(M,n): wavfile.write(WD+'/'+n,sr,(np.clip(M,-1,1)*32767).astype(np.int16)); print(n,'Lautheit je halbe Sekunde',[int(P_(M[int(i*sr/2):int((i+1)*sr/2)])) for i in range(int(DF*2))])
    raus(misch(False),'n_ton_ohne.wav')
    if S_: raus(misch(True),'n_ton.wav')
