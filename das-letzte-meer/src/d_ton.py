"""Ton von 'Mach die Tuer nicht auf'. Alle Klaenge aus der gemeinsamen ElevenLabs-Sammlung, hier nur gesetzt und gemischt. Zeiten = Skriptzeit (d_text.py); mit echter Stimme verschiebt ft() alles mit.
Stimme: stimme_d/d_01.mp3 .. d_11.mp3 (erst `d_text.py bauen`). Joss spricht durch Tuch und Holz: leicht dumpf, Lehrer nah."""
import numpy as np, sys, os, re, subprocess, math, types
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from d_text import TEXT,ft,LANG,datei,DAUER
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DF=LANG
def schrittzeiten():
    """Skriptzeiten, zu denen in der Kamerafahrt ein Fuss aufsetzt (aus KAM gelesen, gleiche Formel wie d_film.kam)"""
    from scipy.interpolate import PchipInterpolator as PC
    q=open(WD+'/src/d_film.py').read(); a=q.index('KAM=['); b=q.index('\ndef winkel'); r=open(WD+'/src/d_raum.py').read(); TY=float(re.search(r'\bTY=(-?[\d.]+)',r)[1]); ns=dict(TY=TY,KP=(-1.2,-1.45,1.55)); exec(q[a:b],ns); K=ns['KAM']; t=[k[0] for k in K]; c=PC(t,[k[1] for k in K],axis=0); x=np.arange(0,DAUER+.05,.02); P=c(x); w=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,:2],axis=0),axis=1))]; v=np.gradient(w,.02); k=(w/.60).astype(int); return [(float(x[i]),float(min(1,v[i]/.45))) for i in np.where(np.diff(k)>0)[0] if v[i]>.10]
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
    # ============================================================ Kajuete: Sandsturm am Rumpf, Laterne, Holz arbeitet. Kein Loch
    flaeche('sturmwind',0,E+.3,.30,.80,0,.01,.05,-.15,.15,1500,[(0,.8),(11,.8),(12,1.1),(13,.8),(30,.75),(33,.55),(44,.8),(54,1.1),(56.4,1.7),(58.5,1.2),(60,.7),(63.4,.5),(64.3,.8),(E+.3,.8)],AMB); flaeche('magen_raum',0,E+.3,.16,.7,0,.01,.05,0,.2,500,None,AMB); flaeche('feuer_glimmt',0,E+.3,.07,1.,0,.01,.05,.3,.05,0,None,AMB); flaeche('dunkles_grollen',28.5,E,.32,.7,0,1.5,.3,0,.2,700,[(28.5,.4),(33,1.),(38,.6),(44,1.),(50,.4),(54,1.1),(58.5,1.2),(60,.3),(63.4,.6),(E,.5)],AMB)
    for i,(t,n) in enumerate(((6.6,'holzstufe_knarrt_1'),(14.1,'diele_knarrt'),(25.0,'holz_biegt'),(36.2,'holzstufe_knarrt_2'),(47.3,'stuhl_knarrt'))): an(n,t,.13,_z(i,.7,.85),(-.5,.5)[i%2],.3,d=1.,aus=.4,tp=2600)
    for i,(t,v) in enumerate(schrittzeiten()): an('landung',t,.20+.16*v,_z(i,1.15,1.35),(-.12,.12)[i%2],.08,d=.35,tp=2200); an('holzstufe_knarrt_%d'%(i%3+1),t+.03,.10+.05*v,_z(i+9,.9,1.15),(-.12,.12)[i%2],.12,d=.5,aus=.25)
    # ============================================================ 1 der Lehrer packt dich, gibt dir das Schwert (0 bis 12)
    an('klaps_stoff',.06,1.0,.8,-.1,.10); an('held_atem',.10,.42,1.05,-.2,.05,d=.8); an('stoff_jacke',.14,.5,.9,-.1,.08,d=.7); bis('mond_sog',.50,.5,.22)
    an('stoff_jacke',1.75,.28,1.05,-.2,.08,d=.6); an('stoff_jacke_2',3.55,.55,.85,.15,.1); flaeche('stoff_wolle',3.8,5.0,.45,.85,0,.08,.3,.05,.1); an('holz_treffer',4.95,.45,.62,0,.15,tp=900); an('wucht',4.97,.42,.8,0,.12); an('kette',5.0,.10,1.3,0,.1,d=.35); an('held_atem',5.15,.34,.95,0,.04,d=.7); flaeche('summen',4.95,12.,.16,.62,0,.6,.5,0,.3)
    an('stoff_jacke_2',8.35,.4,.8,-.25,.1,d=.8); flaeche('stoff_wolle',8.6,10.6,.50,.7,0,.15,.4,-.35,.1); an('atem_geruehrt',8.75,.42,.82,-.35,.08); an('landung',10.72,.75,.8,-.35,.15,tp=1800)
    an('holzklotz',9.66,.30,.9,-.3,.2,d=.4); an('laterne_bong',10.34,.85,.95,-.3,.25,d=1.6,aus=.8); an('holz_treffer',10.35,.5,1.0,-.3,.15,d=.5); an('laterne_bong',10.60,.25,1.25,-.25,.2,d=.6,aus=.4); flaeche('kiste_rollt',10.55,12.0,.34,1.35,.6,.05,.25,-.15,.12); an('fass' if 0 else 'holz_klopf',11.72,.4,.75,-.1,.2)
    # ============================================================ 2 drei Schlaege, du faehrst herum (12 bis 14)
    for i,t in enumerate((12.0,12.45,12.9)): an('faust_tuer',t,1.25+.10*i,.72,.05,.35,d=1.0,aus=.5); an('wucht',t,1.0,.75,.05,.3,tp=1500); an('tuerkrach',t+.01,.38,.9,.1,.25,d=.5,aus=.25); flaeche('sand_schieben',t+.08,t+.9,.14,1.5,0,.03,.4,.1,.1)
    an('whoosh2',12.25,.45,.9,.1,.1); an('held_atem',13.15,.40,1.05,0,.04,d=.8)
    # ============================================================ 3 Joss im Spalt, du gehst zum Riegel, das Schwert wird warm (14 bis 29)
    an('stoff_jacke',14.25,.25,1.1,.1,.2,d=.6,tp=1800); an('hauch',14.55,.25,.9,.1,.25,tp=2000)
    flaeche('glut_wachs',18.0,24.9,.13,.9,0,.8,.5,.15,.1); flaeche('summen',18.0,29.,.26,.72,0,1.4,.8,.1,.3); an('stoff_jacke_2',18.5,.22,.95,-.1,.05,d=.7)
    an('schloss_klick',25.88,.9,.75,-.1,.2); an('eisenriegel_1',25.95,.30,.9,-.1,.2,d=.5,aus=.25); an('klang_klavier_a',26.55,.30,.75,0,.6)
    # ============================================================ 4 zwoelf Fuesse unter der Tuer (29 bis 34)
    flaeche('stoff_jacke_2',28.9,30.2,.22,.8,0,.1,.3,0,.05); bis('anstieg',31.35,1.9,.42); flaeche('herzschlag_laut',28.6,47.8,1.15,1.,0,.8,.5,0,.1,2200,[(28.6,.25),(31.2,1.3),(33.6,1.1),(36,.55),(41.8,.7),(43.0,1.1),(47.6,.8)])
    for i in range(5): t=31.38+.18*i; an('landung',t,.55-.03*i,_z(i+3,.78,.95),(-.4,.35,-.15,.5,.1)[i],.3,d=.6,aus=.3,tp=1300); an('sprint_erde' if 0 else 'sand_schieben',t+.03,.22,1.3,(-.4,.35,-.15,.5,.1)[i],.2,d=.5)
    an('klang_klavier_a',31.36,.45,.5,0,.7); an('held_atem',32.2,.36,1.15,0,.03,d=.6); flaeche('feuer_gross' if 0 else 'feuer_glimmt',31.5,E,.20,.8,1.,1.5,.1,.2,.25,1600)
    # ============================================================ 5 die Hand mit dem Brandzeichen (36 bis 43)
    flaeche('stoff_wolle',36.5,38.2,.28,1.,0,.2,.4,.1,.15,2400); an('holzstufe_knarrt_3',37.45,.22,1.1,.1,.15,d=.6); an('glut_wachs',38.05,.55,1.15,.05,.25,d=1.5,aus=.7); an('wucht',38.05,.35,.7,0,.4,tp=800)
    flaeche('stoff_wolle',41.9,42.9,.24,1.05,0,.1,.3,.1,.15,2400)
    # ============================================================ 6 die Klinge an seinem Hals (43 bis 48)
    an('ring_klang',43.0,.85,.9,.25,.4); an('hieb_schnell',42.93,.45,1.1,.2,.2); an('hauch',43.2,.5,1.1,.1,.2); an('kette',43.35,.12,1.,.3,.25,d=.4); flaeche('menge_murmelt',43.4,47.6,.10,.72,0,.5,.6,.2,.4,900)
    # ============================================================ 7 die Schnur reisst, das Tuch verglueht, Joss als Kind in der Klinge (48 bis 54)
    bis('aufladen',48.15,.9,.45); an('seil_ziehen',48.0,.5,1.3,0,.1,d=.4); an('schnitte_platzen',48.16,.60,1.25,0,.3); flaeche('glut_wachs',48.2,50.1,.75,.85,0,.1,.5,0,.2); flaeche('feuerstoss',48.25,50.0,.42,.8,0,.2,.8,0,.25,3500); an('ring_klang',49.35,.55,.62,0,.7); flaeche('warmer_klang',49.3,53.9,.42,1.,0,.9,.9,0,.5); an('klang_klavier_a',49.55,.55,1.0,0,.7); an('klang_klavier_a',51.0,.35,1.26,0,.7)
    an('hauch',51.45,.35,.8,-.3,.1); an('atem_geruehrt',53.55,.42,.68,-.3,.15,d=1.4,aus=.9)
    # ============================================================ 8 die Tuer bebt, das Brett bricht (54 bis 59)
    for i,(t,g) in enumerate(((54.3,1.25),(55.3,1.4))): an('faust_tuer',t,g,.62,0,.35,d=1.,aus=.5); an('wucht',t,1.15,.7,0,.35); an('tuerkrach',t,.7,.85,(-.1,.1)[i],.3,d=.9,aus=.4); an('eisenriegel_2',t+.03,.45,1.1,-.1,.2,d=.5,aus=.3); flaeche('sand_schieben',t+.08,t+.95,.2,1.4,0,.03,.4,.1,.1)
    bis('anstieg',56.34,.8,.5); ein(ft(56.35),1.05,5); an('faust_tuer',56.35,1.3,.6,0,.35,d=1.,aus=.5); an('holzkiste_zerfaellt',56.38,1.25,.95,0,.3,d=2.2,aus=.8); an('tuerkrach',56.35,1.1,.75,0,.3); an('steinboden_bricht',56.36,.35,1.35,0,.2,d=.9,aus=.5); an('held_atem',56.75,.5,1.2,0,.03,d=.5)
    for i,t in enumerate((56.98,57.08,57.28,57.45)): an('holz_klopf',t,.45-.07*i,_z(i,.75,1.1),(-.4,.2,-.2,.3)[i],.15,d=.35)
    an('stoff_jacke_2',58.1,.3,1.,-.1,.05,d=.6); an('schloss_klick',58.72,.95,.7,-.1,.2); an('klaps_stoff',58.3,.35,.9,.15,.08); flaeche('herzschlag_laut',54.0,63.5,1.35,1.08,0,.4,.1,0,.1,2400,[(54,.9),(56.3,1.2),(58.6,1.2),(60.,.75),(62.3,.85),(63.5,1.5)])
    for i,t in enumerate((58.2,60.6,62.6)): an('wucht',t,.45,.7,.1,.4,tp=700)
    # ============================================================ 9 „Ist gut." Was machst du? Der Riegel knackt, die Hand packt zu, Schleife (59.5 bis 64.6)
    an('klang_klavier_a',59.45,.42,.8,0,.7); flaeche('warmer_klang',59.3,62.2,.28,.89,0,.9,.8,0,.5)
    bis('anstieg',63.54,1.3,.55); flaeche('holz_biegt',62.3,63.6,.45,1.2,1.4,.4,.05,0,.15); an('eisenriegel_1',63.66,1.25,.85,-.05,.25,d=1.,aus=.5); an('schloss_klick',63.56,1.1,.6,-.05,.2); an('klaps_stoff',63.92,1.25,.78,0,.12); an('wucht',63.93,.9,.9,0,.2); an('whoosh2',64.22,.8,1.,-.2,.1,d=.5); an('stoff_jacke',64.05,.5,1.,-.1,.05,d=.5); bis('sturzflug',E-.02,.55,.35)
    # ============================================================ Musik: leise Spannung, setzt vor den grossen Momenten aus
    mus('spannung_1',0,11.95,0.,.50,.01,.04); mus('spannung_1',13.5,28.9,12.,.40,1.2,.8); mus('spannung_2',33.0,43.0,0.,.46,1.0,.1); mus('spannung_2',43.3,48.1,10.,.60,.3,.05); mus('traurig_1',49.2,54.2,2.,.52,.7,.1); mus('kampf_trommeln',54.3,58.6,6.06,.55,.02,.8); mus('traurig_1',59.3,62.4,14.,.40,.6,.6); mus('spannung_1',E-.45,E+.3,29.5,.50,.3,.01)
    # ============================================================ Stimme
    S_=[]
    for i,(w,a,b,t) in enumerate(TEXT):
        if not os.path.exists(datei(i)): continue
        _K['v%d'%i]=None; o=f'/dev/shm/dv_{i}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',datei(i),'-ac','1','-ar','48000','-c:a','pcm_f32le',o],check=True); x=norm(wavfile.read(o)[1].astype(np.float64)); x=.55*x+.45*norm(lp(x,2400)) if w=='J' else x; put(VO,x,ft(a),1.,.06 if w=='J' else -.08,.10 if w=='J' else .04); S_.append((i,ft(a),len(x)/sr))
    # ============================================================ Hall und Mischung
    nh=int(1.1*sr); th_=np.arange(nh)/sr; IR=np.stack([lp(rs.randn(nh),4200,1)*np.exp(-th_*6.5)*np.minimum(1,th_/.006) for _ in range(2)],1); IR=hp(IR.T,160,1).T; IR/=np.sqrt((IR**2).sum(0)); na=np.stack([sg.fftconvolve(HALL[:,c],IR[:,c])[:N] for c in range(2)],1)*.45      # kleiner Holzraum
    e=np.abs(VO).max(1); w=int(.05*sr); e=np.convolve(e,np.ones(w)/w,'same'); e=sg.sosfiltfilt(sg.butter(2,4,'low',fs=sr,output='sos'),e).clip(0); e=np.minimum(1,e/.10); dm=np.ones(N)
    for t,tief,dd in((12.0,.1,1.2),(31.38,.3,1.),(43.0,.4,.7),(54.3,.4,.5),(56.35,.3,.8)): i=int(ft(t)*sr); m=int(dd*sr); dm[i:i+m]=np.minimum(dm[i:i+m],tief+(1-tief)*np.linspace(0,1,m)**2)
    st=np.ones(N)
    for a,b_,g in((11.80,11.97,.35),(42.80,42.92,.4),(56.22,56.32,.2),(63.38,63.52,.25)): st[int(ft(a)*sr):int(ft(b_)*sr)]=g
    st=sg.sosfiltfilt(sg.butter(1,25,'low',fs=sr,output='sos'),st)
    print('Musik/Geraeusch je Sekunde',[(i,P_(MU[i*sr:(i+1)*sr]),P_(FX[i*sr:(i+1)*sr]),P_(AMB[i*sr:(i+1)*sr])) for i in range(int(DF))])
    def misch(stimme):
        ev=e if stimme else 0*e; M=(FX*.95*(1-.40*ev)[:,None]+AMB*(1-.35*ev)[:,None]+MU*((1-.5*ev)*dm)[:,None]*.9+na*(1-.35*ev)[:,None])*st[:,None]; M=hp(M.T,30,2).T; M=M-.30*lp(M.T,95,1).T+.40*hp(M.T,1500,1).T; M=M/np.percentile(np.abs(M),99.7)*.60
        if stimme:
            V_=hp(VO.T,85,2).T; V_=V_+.28*hp(V_.T,2200,1).T; V_=V_/np.percentile(np.abs(V_[np.abs(V_).max(1)>.02]),99)*.80; bd=lambda x: sg.sosfiltfilt(sg.butter(3,(300,4000),'band',fs=sr,output='sos'),x.mean(1)); R=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); ve=np.convolve(np.abs(V_).max(1),np.ones(2880)/2880,'same'); vb,mb=bd(V_),bd(M); gm=np.ones(N)
            for i_,a,l_ in S_: i,j=int(a*sr),int((a+l_)*sr); ab=R(vb[i:j][ve[i:j]>.018])-R(mb[i:j]); hm=min(9.,max(0,11-ab)); gm[max(0,i-1500):j+1500]=np.minimum(gm[max(0,i-1500):j+1500],10**(-hm/20)); print(f'Zeile {i_+1}: Abstand {ab:.1f} dB, Rest -{hm:.1f}')
            M=M*np.convolve(np.pad(gm,2400,mode='edge'),np.hanning(4801)/np.hanning(4801).sum(),'valid')[:,None]+V_
        M=np.tanh(M*1.12)*.93; e_=int(DF*sr); M=M[:e_]; j=int(.012*sr); M[-j:]*=np.linspace(1,.0,j)[:,None]**.5
        wavfile.write('/dev/shm/tmd.wav',sr,M.astype(np.float32)); r_=subprocess.run(['ffmpeg','-hide_banner','-i','/dev/shm/tmd.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; L_=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r_)[-1]); gq=10**((-14-L_)/20); M=np.where(np.abs(M*gq)>.70,np.sign(M)*(.70+.17*np.tanh((np.abs(M*gq)-.70)/.17)),M*gq); print('LUFS vorher',L_,'Spitze',np.abs(M).max()); return M
    def raus(M,n): wavfile.write(WD+'/'+n,sr,(np.clip(M,-1,1)*32767).astype(np.int16)); print(n,'Lautheit je halbe Sekunde',[int(P_(M[int(i*sr/2):int((i+1)*sr/2)])) for i in range(int(DF*2))])
    raus(misch(False),'d_ton_ohne.wav')
    if S_: raus(misch(True),'d_ton.wav')
