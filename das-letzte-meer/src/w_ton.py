"""Ton von 'Er jagt den Wasserdieb'. Alle Klaenge aus der gemeinsamen ElevenLabs-Sammlung, hier nur gesetzt und gemischt. Zeiten = Skriptzeit (w_text.py); mit echter Stimme verschiebt ft() alles mit.
Stimme: stimme_w/w_01.mp3 .. w_17.mp3 (erst `w_text.py bauen`). Draussen trocken und nah, im Wrack hallt es wie in einer hoelzernen Halle."""
import numpy as np, sys, os, re, subprocess, math, types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from w_text import TEXT,ft,LANG,datei,DAUER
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
    Z=np.load(WD+'/w_kamera.npz'); pan=lambda x,y,T: float(np.clip(np.interp(T,np.arange(len(Z['p']))/30,((np.array((x,y,1.))-Z['p'])*Z['R'][:,:,0]).sum(1))/4,-.7,.7)); nah=lambda x,y,T: float(np.clip(1.5/max(.9,np.linalg.norm(np.array((x,y,1.))-Z['p'][min(len(Z['p'])-1,int(ft(T)*30))])),.15,1.2)); KT=60.229
    # ============================================================ Nacht ueber dem trockenen Meer, dann Wrack, dann Regen. Kein Loch, Ende = Anfang
    flaeche('sturmwind',0,E+.3,.24,.72,0,.01,.05,-.15,.2,1500,[(0,1.1),(9.5,1.1),(13,.55),(22,.5),(24.8,.35),(30,.3),(42,.35),(51,.3),(52.3,.9),(55,.6),(57,.35),(59.5,.9),(60.4,1.1),(E+.3,1.1)],AMB); flaeche('magen_raum',24.4,60.2,.14,.75,0,.8,.6,0,.3,600,None,AMB); flaeche('waesche_flattert',13,24.5,.07,.62,0,.6,.8,-.25,.25,1800,None,AMB)
    for i,(t,n) in enumerate(((16.4,'holz_biegt'),(26.2,'holzstufe_knarrt_1'),(29.9,'holz_biegt'),(35.7,'diele_knarrt'),(39.6,'seil_spannt'),(45.9,'holzstufe_knarrt_3'),(50.4,'holz_biegt'))): an(n,t,.16,_z(i,.62,.8),(-.5,.5)[i%2],.5,d=1.2,aus=.5,tp=2400)
    for k,n0,g in(('sh',0,.52),('sn',5,.36)):                                                # jeder Schritt aus der Bewegung, er schwer, Nio leicht
        for i,(t,x,y) in enumerate(Z[k]):
            a=nah(x,y,t); lauf=t<11.5 or t>58.6 or 24.2<t<27 or 40.9<t<42.1 or 52<t<55; an('landung',t,g*a*(1. if lauf else .55),_z(i+n0,1.0,1.2) if k=='sh' else _z(i+n0,1.35,1.6),pan(x,y,t),.10 if t<24 else .30,d=.35,aus=.12,tp=2600); an('sand_schieben',t+.03,.13*a,_z(i+n0+3,1.3,1.6),pan(x,y,t),.10,d=.3,aus=.12)
    for i,t in enumerate(np.r_[np.arange(.55,9.9,.52),np.arange(59.3,60.9,.52)]): an('atem_geruehrt' if i%2 else 'hauch',t,.13,_z(i,1.25,1.4),-.25,.04,d=.35,aus=.12)        # Nio keucht im Lauf
    flaeche('fluessig_schwappt',0,10.9,.42,1.25,0,.01,.2,-.15,.06,0,[(0,1),(2.3,.9),(2.55,1.7),(3.4,.8),(6.3,1.),(6.5,.2),(7.1,.3),(7.2,1.9),(8.2,1.),(10.9,1.)]); flaeche('kette',0,10.9,.045,1.1,0,.01,.2,.3,.1)
    # ============================================================ 1 der Hieb faellt den Pfahl, Nio duckt sich (2.3 bis 4)
    bis('mond_sog',2.46,.5,.35); an('held_kraft',2.44,.55,.9,.2,.1,d=.6); an('hieb_schwer',2.52,1.05,1.,.1,.15,d=1.,aus=.5); an('holz_treffer',2.58,1.05,.8,-.1,.15); an('ring_klang',2.58,.30,.8,.1,.4,d=.9,aus=.6); an('funken',2.62,.22,1.1,-.1,.15,d=.6,aus=.3); an('holz_biegt',2.75,.45,.9,-.4,.2,d=1.,aus=.4); an('wucht',3.75,.50,.8,-.55,.25); an('holzklotz',3.77,.45,.7,-.5,.25,d=.5)
    # ============================================================ 2 das Wasser springt aus dem Eimer, er faengt es (6.3 bis 7.3)
    an('held_atem',6.36,.42,1.5,-.2,.05,d=.4); an('splash',6.46,.45,1.35,-.1,.12,d=.5,aus=.3); bis('anstieg',7.06,.58,.40); an('wasser_platsch',7.12,.95,1.05,-.1,.12,d=.9,aus=.4); an('tropfen_blecheimer',7.35,.28,1.1,-.1,.15,d=.8,aus=.3)
    # ============================================================ 3 Salto ueber ihn, Nio rutscht, Klinge vor den Fuessen (9.8 bis 13)
    an('held_kraft',9.95,.55,.85,.2,.15,d=.7); an('sprint_erde',9.92,.40,1.1,.2,.15,d=.5,aus=.2); an('whoosh2',10.2,.55,.9,.2,.2,d=.6); an('kette',10.35,.22,1.1,.1,.2,d=.7); an('whoosh2',10.62,.70,.75,0,.2,d=.7); bis('anstieg',11.44,.95,.55); flaeche('sand_schieben',10.95,12.35,.75,.95,0,.03,.5,-.15,.12); an('schuh_bremst' if 0 else 'stoff_jacke_2',11.0,.35,.9,-.15,.06,d=.7)
    an('einschlag',11.47,1.05,1.,.1,.35,d=1.8,aus=1.1); an('wucht',11.47,1.1,.75,.1,.3); an('beben',11.50,.30,.85,0,.2,d=1.2,aus=.8); an('hieb_schwer',11.70,.45,.8,.15,.2,d=.7,aus=.3); an('ring_klang',11.74,.55,.9,.1,.45,d=1.6,aus=1.1); an('fluessig_schwappt',11.9,.50,1.3,-.2,.08,d=1.6,aus=.8); an('atem_geruehrt',12.15,.45,1.35,-.2,.05,d=.9)
    # ============================================================ 4 kein Tropfen verschuettet, rissige Lippen (13 bis 22)
    an('stoff_jacke',13.9,.34,.85,.2,.08,d=.8); an('wassertropfen',14.75,.34,1.,-.15,.25,d=.5); an('stoff_jacke',17.9,.24,1.15,-.2,.06,d=.6); an('hauch',18.55,.28,1.2,-.2,.06,d=.8); an('klang_klavier_a',15.3,.30,.75,0,.7); an('klang_klavier_a',17.0,.24,.89,0,.7); an('klang_klavier_a',19.0,.34,.67,0,.8); flaeche('fluessig_schwappt',15.5,20.5,.08,1.3,0,.6,.6,-.2,.08)
    # ============================================================ 5 der Ruf aus dem Wrack (22.4)
    wal=lambda t,g,r,pa,ha,d=3.2,tp=2600: an('woelfe-heulen',t,g,r,pa,ha,d=d,aus=1.3,tp=tp)
    ein(ft(22.40),.75,4); flaeche('woelfe-heulen',22.30,25.0,.80,.52,.10,.30,1.5,-.05,.75,2400); flaeche('woelfe-heulen',22.36,24.6,.42,.78,.10,.3,1.3,.05,.8,3200); an('beben',22.45,.40,.6,0,.3,d=1.6,aus=1.); flaeche('sand_schieben',22.45,23.6,.34,.8,0,.05,.7,0,.2); an('stoff_jacke_2',23.3,.34,1.1,-.2,.08,d=.6); an('kette',23.6,.14,1.,.2,.15,d=.5)
    # ============================================================ 6 im Wrack, die Wand atmet, das Auge geht auf (25 bis 33)
    flaeche('dunkles_grollen',25.2,33.2,.36,.6,0,1.2,1.,0,.4,700); flaeche('knurren_tief',29.3,30.9,.30,.38,0,.5,.5,-.1,.6,900); an('hauch',30.1,.50,.5,-.1,.7,d=1.6,aus=.8); bis('anstieg',31.05,1.2,.40); an('fluessig_gurgelt',31.1,.42,.7,-.1,.3,d=.8,aus=.4); an('wucht',31.10,.55,.5,0,.6,tp=700); flaeche('herzschlag_laut',30.8,36.5,1.0,.62,0,.2,1.2,0,.25,1500)
    an('whoosh2',31.65,.45,.75,.2,.3,d=.6); an('ring_klang',31.9,.28,.85,.2,.5,d=1.,aus=.7); an('stoff_jacke',32.75,.38,1.1,-.1,.15,d=.6); an('woelfe-heulen',33.25,.20,.95,-.2,.7,d=.9,aus=.5,tp=2200); an('kette',34.6,.10,.8,.2,.3,d=.6); an('stoff_jacke_2',35.7,.28,.85,.2,.15,d=.7); an('klang_klavier_a',34.65,.34,.5,0,.8)
    # ============================================================ 7 die Leute kommen mit Feuer (36.5 bis 51)
    flaeche('menge_murmelt',36.6,52.3,.34,.82,0,1.5,.6,.2,.45,1600,[(36.6,.3),(42,.55),(46,.5),(51,1.),(52.3,1.1)]); flaeche('stiefel',36.8,51.2,.20,.86,0,1.5,.3,.2,.45,1100,[(36.8,.3),(44,.6),(51,1.)]); flaeche('feuer_glimmt',37,53.6,.18,1.,0,2.,.4,.25,.3,2600)
    an('stoff_jacke',38.1,.24,1.1,-.1,.1,d=.6); an('kind_schnieft',39.9,.40,.85,-.1,.15,d=1.2); an('klang_klavier_a',38.0,.30,.6,0,.8); an('klang_klavier_a',39.5,.28,.56,0,.8)
    # ============================================================ 8 „Nein!“, beide Klingen, der Mast bricht (40.9 bis 45)
    an('kette',41.0,.20,.9,.2,.2,d=.5); flaeche('sprint_erde',40.95,42.05,.40,1.05,0,.05,.15,.15,.25); an('held_kraft',42.25,.75,.85,.1,.3,d=.7); flaeche('glut_wachs',41.9,42.7,.35,.9,0,.1,.1,.1,.2); bis('mond_sog',42.70,.55,.5); an('hieb_schwer',42.68,1.15,.9,0,.3,d=1.2,aus=.7); an('iai_blitz',42.74,.55,.9,0,.3,d=.6,aus=.4); an('holz_treffer',42.75,1.15,.62,0,.3); an('tuerkrach',42.76,.85,.7,.1,.35); an('wucht',42.76,1.0,.7,0,.3)
    an('landung',43.0,.55,.8,.1,.3,tp=2200); an('holz_biegt',42.95,.55,.7,-.2,.35,d=.8,aus=.3); an('einschlag',43.55,.62,.9,-.25,.45,d=1.6,aus=1.,tp=2600); an('holzkiste_zerfaellt',43.56,.50,.8,-.2,.35,d=1.6,aus=.8); an('holzklotz',43.95,.28,.7,.2,.35,d=.5)
    # ============================================================ 9 „Giess.“: das Wasser faellt, Sterne laufen ueber die Haut (45 bis 50)
    an('stoff_jacke_2',46.1,.34,1.1,-.1,.12,d=.6); flaeche('wasser_platsch',46.92,47.8,.50,1.,0,.05,.3,0,.25); flaeche('brunnen',46.95,49.25,.60,1.1,0,.12,.4,0,.25,0,[(46.95,.8),(47.6,1.),(48.6,.7),(49.2,.2)]); flaeche('warmer_klang',46.9,51.2,.62,1.,0,.9,.25,0,.6); flaeche('glitzer',47.3,49.1,.34,.8,0,.2,.6,.1,.6); flaeche('glitzer',48.7,50.6,.34,.67,0,.2,.6,-.1,.6)
    for i,(t,hh) in enumerate(((47.0,.75),(47.6,1.),(48.2,1.19),(48.8,1.5),(49.4,1.78))): an('klang_klavier_a',t,.34+.03*i,hh,(-.2,.2)[i%2],.8)
    an('hauch',49.55,.62,.45,0,.6,d=1.6,aus=.9); wal(50.15,.30,.9,0,.7,1.3)
    # ============================================================ 10 die Fontaene durchs Dach, Regen (50.8 bis 57.5)
    bis('anstieg',51.17,1.1,.65); ein(ft(51.2),1.0,5); an('explosion_riesig',51.22,.62,1.15,0,.4,d=2.,aus=1.3); flaeche('wasserstrahl',51.19,54.3,1.05,.75,0,.03,.9,0,.3,0,[(51.2,1.2),(52.,1.),(53.2,.6),(54.3,.2)]); an('splash',51.25,1.0,.7,0,.35,d=1.6,aus=.9); an('holzkiste_zerfaellt',51.27,1.1,.9,.1,.35,d=2.2,aus=.9); flaeche('woelfe-heulen',51.5,54.4,.62,.70,.10,.25,1.3,0,.8,3400)
    for i,t in enumerate((52.5,52.72,52.95,53.3)): an('holzklotz',t,.34-.05*i,_z(i,.6,.9),(-.5,.4,-.2,.6)[i],.3,d=.45)
    flaeche('dorfregen',51.9,57.9,.62,1.,0,.5,1.1,0,.2,0,[(51.9,.4),(52.6,1.1),(54.8,1.1),(55.3,.75),(57.4,.5)]); flaeche('regen_offen',51.9,55.4,.42,1.,0,.4,.5,0,.2)
    for i in range(6): an('glut_wachs',52.95+.22*i,.30,_z(i,.8,1.1),-.5+.2*i,.3,d=.9,aus=.5,tp=3400)
    flaeche('crew-jubel',53.5,55.3,.20,.92,.2,.5,.7,0,.5,2200); flaeche('tropfen_blecheimer',55.15,57.4,.50,1.,0,.2,.4,-.1,.15); flaeche('fluessig_gurgelt',55.3,57.3,.18,1.2,0,.3,.4,-.1,.1)
    # ============================================================ 11 weit weg ruft noch eins (57) und sie rennen los, in den Anfang hinein
    ein(ft(57.0),.45,3); flaeche('woelfe-heulen',56.95,59.4,.44,.60,.10,.35,1.2,.45,1.1,1300); an('klang_klavier_a',57.1,.34,.5,0,.9); an('stoff_jacke',58.45,.45,1.15,-.1,.1,d=.5); an('kette',58.65,.22,1.1,.2,.15,d=.6); flaeche('fluessig_schwappt',58.7,E+.2,.42,1.25,0,.3,.01,-.15,.06); flaeche('kette',59.2,E+.2,.045,1.1,0,.2,.01,.3,.1); bis('anstieg',E-.02,1.6,.38)
    # ============================================================ Musik: treibt in der Jagd, traurig im Gespraech, gross beim Regen
    mus('kampf_trommeln',0,9.9,6.06,.50,.01,.04); mus('kampf_trommeln',10.05,11.42,16.0,.48,.02,.03); mus('traurig_1',13.1,22.3,2.,.44,1.2,.06); mus('spannung_1',25.0,31.0,0.,.40,1.2,.05); mus('spannung_2',31.2,37.0,12.,.42,.3,1.); mus('spannung_2',36.6,42.6,2.,.54,1.,.04); mus('traurig_1',46.6,51.1,14.,.58,1.,.06); mus('segeln_triumph',51.45,57.0,0.,.56,.05,.5); mus('kampf_trommeln',58.75,E-.03,3.9,.48,.25,.02); mus('kampf_trommeln',E-.06,E+.3,6.06,.50,.01,.01)
    # ============================================================ Stimme
    S_=[]
    for i,(w,a,b,t) in enumerate(TEXT):
        if not os.path.exists(datei(i)): continue
        _K['v%d'%i]=None; o=f'/dev/shm/wv_{i}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',datei(i),'-ac','1','-ar','48000','-c:a','pcm_f32le',o],check=True); x=norm(wavfile.read(o)[1].astype(np.float64)); put(VO,x,ft(a),1.,-.10 if w=='N' else .10,.05); S_.append((i,ft(a),len(x)/sr))
    # ============================================================ Hall und Mischung
    nh=int(1.7*sr); th_=np.arange(nh)/sr; IR=np.stack([lp(rs.randn(nh),4200,1)*np.exp(-th_*3.6)*np.minimum(1,th_/.006) for _ in range(2)],1); IR=hp(IR.T,160,1).T; IR/=np.sqrt((IR**2).sum(0)); na=np.stack([sg.fftconvolve(HALL[:,c],IR[:,c])[:N] for c in range(2)],1)*.45      # grosse hoelzerne Halle
    e=np.abs(VO).max(1); w=int(.05*sr); e=np.convolve(e,np.ones(w)/w,'same'); e=sg.sosfiltfilt(sg.butter(2,4,'low',fs=sr,output='sos'),e).clip(0); e=np.minimum(1,e/.10); dm=np.ones(N)
    for t,tief,dd in((2.58,.35,.7),(11.47,.1,1.2),(22.4,.1,2.4),(31.08,.2,1.),(42.745,.15,1.),(51.2,.25,1.),(57.0,.1,2.)): i=int(ft(t)*sr); m=int(dd*sr); dm[i:i+m]=np.minimum(dm[i:i+m],tief+(1-tief)*np.linspace(0,1,m)**2)
    st=np.ones(N)
    for a,b_,g in((11.34,11.45,.25),(22.20,22.36,.2),(42.60,42.71,.35),(51.03,51.17,.15),(56.75,56.93,.35)): st[int(ft(a)*sr):int(ft(b_)*sr)]=g
    st=sg.sosfiltfilt(sg.butter(1,25,'low',fs=sr,output='sos'),st)
    print('Musik/Geraeusch je Sekunde',[(i,P_(MU[i*sr:(i+1)*sr]),P_(FX[i*sr:(i+1)*sr]),P_(AMB[i*sr:(i+1)*sr])) for i in range(int(DF))])
    def misch(stimme):
        ev=e if stimme else 0*e; M=(FX*.95*(1-.40*ev)[:,None]+AMB*(1-.35*ev)[:,None]+MU*((1-.5*ev)*dm)[:,None]*.9+na*(1-.35*ev)[:,None])*st[:,None]; M=hp(M.T,30,2).T; M=M-.30*lp(M.T,95,1).T+.40*hp(M.T,1500,1).T; M=M/np.percentile(np.abs(M),99.7)*.60
        if stimme:
            V_=hp(VO.T,85,2).T; V_=V_+.28*hp(V_.T,2200,1).T; V_=V_/np.percentile(np.abs(V_[np.abs(V_).max(1)>.02]),99)*.80; bd=lambda x: sg.sosfiltfilt(sg.butter(3,(300,4000),'band',fs=sr,output='sos'),x.mean(1)); R=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); ve=np.convolve(np.abs(V_).max(1),np.ones(2880)/2880,'same'); vb,mb=bd(V_),bd(M); gm=np.ones(N)
            for i_,a,l_ in S_: i,j=int(a*sr),int((a+l_)*sr); ab=R(vb[i:j][ve[i:j]>.018])-R(mb[i:j]); hm=min(9.,max(0,11-ab)); gm[max(0,i-1500):j+1500]=np.minimum(gm[max(0,i-1500):j+1500],10**(-hm/20)); print(f'Zeile {i_+1}: Abstand {ab:.1f} dB, Rest -{hm:.1f}')
            M=M*np.convolve(np.pad(gm,2400,mode='edge'),np.hanning(4801)/np.hanning(4801).sum(),'valid')[:,None]+V_
        M=np.tanh(M*1.12)*.93; e_=int(DF*sr); M=M[:e_]; j=int(.012*sr); M[-j:]*=np.linspace(1,.0,j)[:,None]**.5
        wavfile.write('/dev/shm/tmw.wav',sr,M.astype(np.float32)); r_=subprocess.run(['ffmpeg','-hide_banner','-i','/dev/shm/tmw.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; L_=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r_)[-1]); gq=10**((-14-L_)/20); M=np.where(np.abs(M*gq)>.70,np.sign(M)*(.70+.17*np.tanh((np.abs(M*gq)-.70)/.17)),M*gq); print('LUFS vorher',L_,'Spitze',np.abs(M).max()); return M
    def raus(M,n): wavfile.write(WD+'/'+n,sr,(np.clip(M,-1,1)*32767).astype(np.int16)); print(n,'Lautheit je halbe Sekunde',[int(P_(M[int(i*sr/2):int((i+1)*sr/2)])) for i in range(int(DF*2))])
    raus(misch(False),'w_ton_ohne.wav')
    if S_: raus(misch(True),'w_ton.wav')
