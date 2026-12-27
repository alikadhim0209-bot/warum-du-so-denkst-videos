"""Ton des zweiten Kampfes: alles von ElevenLabs (Stimmen, Geraeusche, Musik), hier nur gesetzt und gemischt.
Alle Zeiten kommen aus derselben Bewegung wie das Bild (Handlungszeit -> Filmzeit), auch jeder einzelne Schritt."""
import numpy as np, sys, os, re, subprocess, math, types, json, pickle
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from k2_kern import zeit
from k2_tanz import TEMPO,DAUER as DH,TREFFER,bodenF,PK,filmplan
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FB,f,_x,neu=filmplan(); f=(lambda g: lambda t: float(g(t)))(f); DAUER=len(FB)/30
_f,_N=f,len(FB); z=types.ModuleType('zeit'); z.DAUER=DAUER; z.T0={x:0. for x in ('S1','S2','S3','S4','S5','S6','S7','S8','S9','SW','S10')}; z.__all__=['DAUER','T0']; sys.modules['zeit']=z
k=open(WD+'/src/ton.py').read(); exec(compile(k[:k.index('# =================')],'ton','exec'),globals())
f=_f; VO=np.zeros((N,2),np.float32); AMB=np.zeros((N,2),np.float32)
exec(compile(open(WD+'/src/klang.py').read(),'klang','exec'),globals())
q=open(WD+'/src/ton_kampf.py').read(); exec(compile(q[q.index('def stimme('):q.index('SP=[]')],'stimme','exec'),globals())
def an(name,t,g=1.,rate=1.,pan=0.,hall=.2,d=None,start=0.,aus=.12,tp=0.,bus=None):
    """Klang so setzen, dass sein Schlag (erste Spitze) genau auf t liegt; tp>0: dumpfer"""
    x=kl(name,d,rate,start,aus); e=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same')); i=int(np.argmax(e>e.max()*.72))
    if tp: x=norm(lp(x,tp))
    put(FX if bus is None else bus,x,t-i/sr,g,pan,hall)
def bis(name,t,d,g=1.,rate=1.,pan=0.,hall=.2):
    """Anstieg, der genau auf t endet"""
    x=_steig(name,d,1.6); put(FX,x,t-d,g,pan,hall)
def flaeche(name,a,b,g=1.,rate=1.,start=0.,ein_=.15,aus=.25,pan=0.,hall=.2,tp=0.,kurve=None,bus=None):
    """liegender Klang von a bis b"""
    x=kl(name,b-a,rate,start,aus,ein_)
    if tp: x=norm(lp(x,tp))
    if kurve: x=x*np.interp(np.arange(len(x))/sr+a,[c[0] for c in kurve],[c[1] for c in kurve])
    put(FX if bus is None else bus,x,a,g,pan,hall)
def mus(name,a,b,o,g=1.,ein_=.02,aus=.05,tp=0.):
    """Musik von a bis b (Filmzeit), im Stueck ab Sekunde o"""
    x=KL('musik_'+name); x=x/np.percentile(np.abs(x),99); n=int((b-a)*sr); y=x[(int(o*sr)+np.arange(n))%len(x)].copy()
    if tp: y=lp(y,tp)
    e=min(n,int(ein_*sr)); y[:e]*=np.linspace(0,1,e)**.7; e=min(n,int(aus*sr)); y[-e:]*=np.linspace(1,0,e)**1.3; put(MU,np.tanh(y*1.35),a,.62*g,0,.05)
# ================================================================ Schritte aus der Bewegung
A=pickle.load(open(PK,'rb')); tt=np.asarray(A['t']); SCHR=[]
for s_ in 'lr':
    F=np.asarray(A['fuss'][s_]); h=F[:,2]-np.array([bodenF(x,y) for x,y in F[:,:2]]); unten=h<.035
    for i in np.flatnonzero(unten[1:]&~unten[:-1])+1:
        v=(h[max(0,i-6)]-h[i])/max(1e-6,tt[i]-tt[max(0,i-6)]); ho=h[max(0,i-60):i].max()
        if ho>.05: SCHR.append((float(tt[i]),s_,float(v),float(ho)))
SCHR.sort(); print('Schritte',len(SCHR),[round(f(x[0]),2) for x in SCHR])
for n_,(t,s_,v,ho) in enumerate(SCHR):
    if 11.6<t<18.7: continue
    g=np.clip(.22+.10*v,.25,.75); an('landung',f(t),g,_z(n_,1.05,1.35),(-.12,.12)[s_=='r'],.12,d=.5,aus=.25); an('stoff_jacke',f(t)-.02,.10,_z(n_+9,.95,1.2),0,.05,d=.35)
# ================================================================ Umgebung: Regen, Wind, ferner Donner, leise und durchgehend
flaeche('regen_offen',0,DAUER+.3,.085,.96,0,.02,.1,bus=AMB); x=wind(DAUER+.3,3); put(AMB,x*np.interp(np.arange(len(x))/sr,[0,f(8),f(8.2),f(9),f(14.7),f(15.4),f(17.4),f(18),f(19.5),DAUER],[.8,.7,.4,.7,.8,1.7,1.5,.8,.8,.9])[:,None],0,.20)
for t,g,sd in((0.05,.30,3),(f(3.9),.34,5),(f(10.9),.30,8),(f(13.7),.30,2),(f(20.6),.28,6)): put(AMB,donner(3.,0.,sd),t,g,(-.3,.3)[sd%2],.4)
# ================================================================ A Jagd: das Ungeheuer pfluegt hinter ihm durch den Boden
flaeche('beben_wuehlt',0,f(3.45),.62,1.0,.1,.01,.4,0,.15,1800,[(0,.75),(f(1.6),.8),(f(2.1),1.),(f(3.3),.8)]); flaeche('sprint_erde',0,f(3.2),.22,1.05,1.7,.02,.2)
an('einschlag',f(2.05),.70,.9,0,.3); an('monster_faellt',f(2.05),.45,.8,0,.3,d=1.4,tp=900); an('monster_schmerz',f(2.10),.30,.72,.1,.3)
for t in(.55,1.45,2.62): an('hieb_schwer',f(t),.16,.75,(-.2,.2)[t>1],.1)
# ================================================================ B Vollbremsung, Kehrtwende; das Ungeheuer baeumt sich auf und bruellt
an('landung',f(3.46),1.25,.8,0,.25); flaeche('sprint_erde',f(3.46),f(4.02),1.15,.9,2.45,.01,.25,0,.2); an('hieb_schwer',f(3.42),.5,.9,.1,.2); an('ring_klang',f(3.60),.42,1.05,.2,.4); an('kette',f(3.55),.35,1.05,-.1,.2)
flaeche('beben_wuehlt',f(3.45),f(4.6),.55,.8,2.2,.1,.2,0,.2,1500); an('monster_bruellt',f(4.12),1.55,.86,0,.45); an('monster_tod',f(4.05),.75,.72,0,.4,d=1.6,tp=1100)
# ================================================================ C der Biss: Sturzflug, Aufprall, er wirbelt vorbei
bis('sturzflug',f(4.62),.55,.55); an('sturzflug',f(4.45),.55,1.25,0,.2,d=.7); an('hieb_schnell',f(4.52),.8,.9,-.3,.2); ein(f(4.63),1.05,11); an('treffer',f(4.66),.7,.8,.1,.3); an('explosion_riesig',f(4.64),.40,1.15,0,.3,d=1.6,aus=.9); an('funken',f(4.72),.3,.9,.3,.2)
# ================================================================ D drei Hiebe
def hiebton(t,art,pan,g=1.,schmerz=0):
    b=f(t); an('hieb_schwer',b-.035,.85*g,1.0,-pan,.2); an('hieb_schnell',b-.02,.7*g,1.1 if art=='mond' else .95,pan,.2); an('schnitte_platzen',b+.02,.75*g,1.05,pan,.3,d=.9,aus=.4); an('treffer',b+.01,.75*g,1.,pan,.25); an('ring_klang',b+.01,.38*g,1.25 if art=='mond' else .85,pan,.4,d=1.2)
    if art!='mond': an('feuerstoss',b+.03,.70*g,1.1,pan,.25,d=1.3,aus=.6)
    an('trommel',b,.55*g,1.,0,.25,d=.9)
    if schmerz: an('monster_schmerz',b+.12,.55*g,schmerz,.1,.35)
hiebton(5.00,'mond',-.15,.95,.95); hiebton(5.30,'sonne',.15,1.,.86); an('hieb_schwer',f(5.66),.5,.8,0,.2); an('kette',f(5.7),.3,1.1,0,.2); hiebton(5.93,'beide',0,1.25); ein(f(5.93),1.0,21); an('monster_bruellt',f(6.05),.75,1.02,.1,.4,d=1.4,aus=.5); an('funken',f(6.0),.4,1.,.2,.3)
# ================================================================ E Gegenschlag: Block, er rutscht quer ueber den Platz
an('sturzflug',f(6.24),.5,1.3,0,.2,d=.6); ein(f(6.36),1.25,33); an('strahl_schild',f(6.36),.75,.9,0,.35); an('ring_klang',f(6.365),.7,.7,0,.45); an('funken',f(6.42),.6,1.1,-.2,.3); flaeche('sprint_erde',f(6.40),f(7.14),.80,.88,2.3,.01,.35,-.1,.2); flaeche('funken',f(6.5),f(7.1),.28,1.2,.1,.05,.3,-.2,.2); an('landung',f(7.14),.5,.8,0,.2)
# ================================================================ F Oboro Issen: Stille, Anspannung, ein Strich, dann erst der Schnitt
FI=f(8.30); bis('mond_sog',FI,1.35,.50); flaeche('summen',f(7.5),FI-.03,.20,.8,0,.5,.02,0,.35,1400,[(f(7.5),.2),(FI,1.)]); an('ring_klang',f(7.55),.35,1.35,.1,.5); an('stoff_jacke',f(7.6),.2,.9)
an('iai_blitz',FI+.03,1.35,1.,0,.45); an('hieb_schwer',FI+.02,.9,.8,.2,.4); an('sturzflug',FI+.05,.55,1.5,.2,.3,d=.5); an('donner',FI+.05,.5,1.15,0,.4,d=1.4,aus=.8)
an('landung',f(8.50),.55,.9,.2,.3); flaeche('sprint_erde',f(8.50),f(8.92),.40,1.,2.5,.01,.3,.1,.3); an('ring_klang',f(8.62),.30,1.5,0,.6)
T9=f(9.02); an('schnitte_platzen',T9,1.15,.92,.1,.4); an('treffer',T9,.8,.8,0,.3); ein(T9+.03,1.05,44); an('monster_bruellt',f(9.16),.95,1.0,.1,.45); an('explosion_riesig',T9+.03,.35,1.2,0,.3,d=1.5,aus=.9)
# ================================================================ G Tiefenstrahl: er rennt im Bogen, dicht dahinter platzt der Boden
bis('aufladen',f(9.80),.62,.55); S0,S1=f(9.80),f(12.42); flaeche('feuerstoss',S0,S1,1.0,.72,.30,.02,.2,0,.25); flaeche('summen',S0,S1,.50,.55,0,.03,.2,0,.3); flaeche('beben_wuehlt',S0,f(11.7),.90,1.1,.1,.02,.3,0,.2,2200); an('strahl_schild',S0,.7,.75,0,.4)
for i,t in enumerate(np.arange(9.95,11.3,.27)): an('einschlag',f(t),.70+.11*i,_z(i+60,1.,1.25),(-.35,.35)[i%2],.25,d=1.1,aus=.5)
an('landung',f(11.54),.9,.8,0,.25); an('einschlag',f(11.56),.5,1.2,0,.25,d=.9); an('sturzflug',f(11.62),.6,1.35,0,.25,d=.8); an('hieb_schwer',f(11.62),.6,.8,0,.2)
# ================================================================ H Shakunetsu Rinbu: Feuerrad, Strahl zerteilt, ueber den Schaedel gefraest
R0,R1=f(11.78),f(13.46); an('feuerstoss',R0+.03,.95,.95,0,.3); flaeche('feuerrad',R0,R1,.95,1.,0,.05,.12,0,.25,0,[(R0,.5),(f(12.36),.95),(R1,1.)])
an('strahl_schild',f(12.40),.8,1.,0,.35); ein(f(12.44),.9,52); flaeche('funken',f(12.42),R1,.50,1.1,.05,.03,.1,.1,.2); flaeche('monster_schmerz',f(12.50),R1,.55,.9,.05,.05,.3,0,.35)
for i,t in enumerate(np.arange(12.45,13.40,.128)): an('hieb_schwer',f(t),.34,1.05+.03*i,(-.3,.3)[i%2],.15); an('schnitte_platzen',f(t)+.02,.34,1.15+.03*i,(.3,-.3)[i%2],.15,d=.45,aus=.25)
an('landung',f(13.49),.9,.85,0,.3); an('feuerstoss',f(13.50),.55,1.2,0,.3,d=1.2,aus=.7); an('kette',f(13.52),.35,1.,0,.2)
# ================================================================ I beide Klingen in den Schaedel; das Ungeheuer schleudert ihn hoch
an('hieb_schwer',f(14.06),.7,.85,0,.2); b=f(14.12); ein(b,1.25,63); an('schnitte_platzen',b+.01,.9,.8,0,.35); an('treffer',b,.9,.75,0,.3); an('feuerstoss',b+.05,.8,.9,0,.3,d=1.8); an('monster_tod',b+.10,.95,1.05,0,.45,d=1.7,aus=.4)
an('sturzflug',f(14.68),.75,1.15,0,.35,d=1.2,aus=.8); an('hieb_schwer',f(14.68),.8,.65,0,.3); an('monster_bruellt',f(14.72),.60,.9,0,.6,tp=2200)
# ================================================================ J hoch ueber den Wolken: Stille, Herzschlag, dann die Schwarze Sonne
H0,H1=f(15.2),f(16.95); flaeche('herzschlag_laut',H0+.05,H1+.1,1.5,1.,0,.1,.2,0,.2,2600); an('hieb_schwer',f(15.12),.75,.7,-.2,.3); an('hieb_schwer',f(15.62),.6,.8,.2,.3); flaeche('spannung_2',f(14.95),f(16.84),.60,1.,0,.3,.03,0,.35,0,[(f(14.95),.35),(f(16.84),1.2)]); an('trommel',f(16.86),1.1,.8,0,.4); an('ring_klang',f(16.86),.8,.75,0,.6); an('feuerstoss',f(16.88),.6,.8,0,.35,d=1.4,aus=.6); an('stoff_jacke',f(15.4),.25,.8); an('stoff_jacke',f(15.9),.2,.9); B1=f(18.0); bis('aufladen',B1,1.65,.70); bis('mond_sog',B1,1.75,.50); flaeche('summen',f(16.86),B1,.42,.62,0,.5,.02,0,.4,2600,[(f(16.86),.2),(B1,1.)]); an('ring_klang',f(17.35),.75,.6,0,.6); an('donner',f(17.38),.55,.85,0,.5); flaeche('feuerrad',f(17.3),B1,.40,.8,0,.4,.02,0,.3)
# ================================================================ K Kokuyo Ryodan: Sturz und Spalthieb
an('sturzflug',B1+.05,1.0,1.1,0,.3,d=1.0,aus=.3); an('iai_blitz',f(18.08),.8,.75,0,.4); C0,C1=f(18.10),f(18.44); flaeche('schnitte_platzen',C0,C1+.15,.9,.8,.05,.02,.2,0,.35); flaeche('feuerrad',C0,C1+.2,.7,1.2,0,.02,.25,0,.3); an('hieb_schwer',C0+.02,1.,.6,0,.3); an('ring_klang',f(18.42),.9,.5,0,.6)
an('monster_tod',f(18.30),.85,.92,0,.5); L=f(18.82); ein(L,1.7,71); an('explosion_riesig',L+.01,1.35,.95,0,.35); an('donner',L+.02,.7,.8,0,.4); an('feuerstoss',L+.06,.75,.8,0,.3); an('landung',L,1.,.7,0,.2)
flaeche('sprint_erde',L+.03,f(19.52),.45,.85,2.4,.02,.4)
# ================================================================ L die Haelften fallen, Truemmer, er geht
an('monster_faellt',f(19.95),1.05,.78,0,.5); an('einschlag',f(20.0),.75,.7,-.3,.4); an('einschlag',f(20.35),.6,.75,.3,.4); flaeche('beben_wuehlt',f(19.6),f(21.6),.45,.85,.1,.3,.8,0,.3,1400)
for i,t in enumerate((19.3,19.62,20.75,21.05)): an('funken',f(t),.26,_z(i+80,.7,.95),(-.4,.4)[i%2],.3)
an('ring_klang',f(20.4),.22,.9,.1,.5); an('kette',f(20.45),.28,.95,0,.2); an('feuerstoss',f(20.8),.30,.7,-.3,.4,tp=1600)
# ================================================================ Stimmen
S_=[]
for d_,t,a,b,tm,wer in json.load(open(WD+'/k2_rufe.json')): t=float(neu(t)); S_.append((d_,)+tuple(stimme(d_,t,a,b,1. if wer=='held' else .95,tm,1. if wer=='held' else .80,.22 if wer=='held' else .4)))
i=[j for j,x in enumerate(S_)]; an('held_kraft',f(14.12)-.02,.0); x=kl('held_kraft',None,1.); put(VO,x,16.05,.55,0,.25)
x=kl('held_atem',1.0,1.); put(VO,x,f(9.35),.22,0,.1); put(VO,kl('held_atem',1.1,1.,.0),f(19.75),.22,0,.15)
# ================================================================ Musik: treibt im Kampf, schweigt vor den grossen Hieben. 'boss dunkel' (130 Schlaege): die drei Hiebe liegen auf dem Takt
t1=f(5.00); mus('boss_dunkel',0,f(7.42),9.04-t1,.80,.01,.35); mus('kampf_trommeln',f(10.02),f(14.10),6.06-(f(11.56)-f(10.02))%.4286,.95,.10,.03); mus('kampf_trommeln',f(14.13),f(14.75),15.0,.95,.01,.5); L2=f(18.82)
mus('segeln_triumph',L2+.35,DAUER,8.91,.95,.5,.02)
# ================================================================ Hall und Mischung
nh=int(2.2*sr); th_=np.arange(nh)/sr; IR=np.stack([lp(rs.randn(nh),6500,1)*np.exp(-th_*2.9)*np.minimum(1,th_/.012) for _ in range(2)],1); IR=hp(IR.T,140,1).T; IR/=np.sqrt((IR**2).sum(0)); na=np.stack([sg.fftconvolve(HALL[:,c],IR[:,c])[:N] for c in range(2)],1)*.50
e=np.abs(VO).max(1); w=int(.02*sr); e=np.convolve(e,np.ones(w)/w,'same'); e=sg.sosfiltfilt(sg.butter(2,6,'low',fs=sr,output='sos'),e).clip(0); e=np.minimum(1,e/.12); du=1-.50*e; dm=np.ones(N)
for t,tief,dd in((f(4.63),.35,.5),(f(5.93),.45,.4),(f(6.36),.30,.6),(f(12.44),.55,.3),(f(14.12),.35,.6),(f(18.82),.2,.6)): i=int(t*sr); m=int(dd*sr); dm[i:i+m]=np.minimum(dm[i:i+m],tief+(1-tief)*np.linspace(0,1,m)**2)
st=np.ones(N)
for a,b,g in((f(7.5),FI-.02,.55),(FI-.05,FI+.0,.05),(f(18.45),L-.02,.55)):      # Luft anhalten vor dem Schlag
    i0,i1=int(a*sr),int(b*sr); st[i0:i1]=np.minimum(st[i0:i1],g)
st=sg.sosfiltfilt(sg.butter(1,25,'low',fs=sr,output='sos'),st)
for a,b,d_ in((3.35,f(4.10),4.),(f(9.95),f(11.6),1.5),(f(17.35),f(17.95),4.)):      # leise Stellen im Handlungsfluss anheben, damit nichts abreisst
    q=np.arange(N)/sr; st=st*10**(d_/20*np.clip(np.minimum((q-a)/.15+.5,(b-q)/.15+.5),0,1))
P_=lambda x: round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1); print('Musik/Geraeusch je Sekunde',[(i,P_(MU[i*sr:(i+1)*sr]),P_(FX[i*sr:(i+1)*sr])) for i in range(int(DAUER))])
M=(FX*.92*(1-.42*e)[:,None]+AMB*(1-.4*e)[:,None]+MU*(du*dm)[:,None]*.95+na*(1-.3*e)[:,None])*st[:,None]; M=hp(M.T,28,2).T; M=M-.38*lp(M.T,95,1).T+.45*hp(M.T,1500,1).T; M=M/np.percentile(np.abs(M),99.7)*.60
V_=hp(VO.T,85,2).T; V_=V_+.35*hp(V_.T,2200,1).T; V_=V_/np.percentile(np.abs(V_[np.abs(V_).max(1)>.02]),99)*.80
def band(x): return sg.sosfiltfilt(sg.butter(3,(300,4000),'band',fs=sr,output='sos'),x.mean(1))
ve=np.convolve(np.abs(V_).max(1),np.ones(2880)/2880,'same'); vb,mb=band(V_),band(M); gv=np.ones(N); gm=np.ones(N); R=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9)
for d_,a,l_ in S_:             # jeder Ruf liegt mindestens 8 dB ueber dem Rest (Sprachbereich)
    i,j=int(a*sr),int((a+l_)*sr); ab=R(vb[i:j][ve[i:j]>.018])-R(mb[i:j]); fehlt=max(0,8-ab); hv=min(5.,fehlt*.6,max(0,20*np.log10(.85/np.abs(V_[i:j]).max()))+2); hm=min(7.,fehlt-hv); gv[i:j]=10**(hv/20); gm[max(0,i-1500):j+1500]=np.minimum(gm[max(0,i-1500):j+1500],10**(-hm/20)); print(f'{d_} {a:.2f}-{a+l_:.2f}: Abstand {ab:.1f} dB, Stimme +{hv:.1f}, Rest -{hm:.1f}')
gl=lambda g: np.convolve(np.pad(g,2400,mode='edge'),np.hanning(4801)/np.hanning(4801).sum(),'valid'); V_=V_*gl(gv)[:,None]; M=M*gl(gm)[:,None]
M=np.tanh((M+V_)*1.12)*.93; ff=np.ones(N); j=int(.05*sr); e_=int(DAUER*sr); ff[e_-j:e_]=np.linspace(1,0,j)**1.3; ff[e_:]=0; M=(M*ff[:,None])[:e_]
wavfile.write('/dev/shm/tk2.wav',sr,M.astype(np.float32)); r_=subprocess.run(['ffmpeg','-hide_banner','-i','/dev/shm/tk2.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; L_=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r_)[-1]); gq=10**((-14-L_)/20); M=np.where(np.abs(M*gq)>.70,np.sign(M)*(.70+.19*np.tanh((np.abs(M*gq)-.70)/.19)),M*gq); print('LUFS vorher',L_,'Spitze',np.abs(M).max())
wavfile.write(WD+'/k2_ton.wav',sr,(np.clip(M,-1,1)*32767).astype(np.int16)); np.save('/dev/shm/vo2.npy',V_[:e_:48]); print('Dauer',round(e_/sr,2))
print('Lautheit je halbe Sekunde',[int(R(M[int(i*sr/2):int((i+1)*sr/2)])) for i in range(int(DAUER*2))])
