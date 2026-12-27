import numpy as np,subprocess,soundfile as sf,re,sys
SR=48000;rng=np.random.default_rng(3);db=lambda d:10**(d/20)
def load(p,af='anull'):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ar','48000','-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
def fade(x,a=.01,b=.05):
    x=x.copy();n=min(int(a*SR),len(x));m=min(int(b*SR),len(x))
    if n:x[:n]*=np.sin(np.linspace(0,np.pi/2,n))[:,None]
    if m:x[-m:]*=np.cos(np.linspace(0,np.pi/2,m))[:,None]
    return x
C={}
def klang(n):
    import os
    if n not in C:C[n]=load(f'sfx/{n}.mp3' if os.path.exists(f'sfx/{n}.mp3') else f'samml/{n}.mp3')
    return C[n]
def spitze(x,w=.1):
    h=int(w*SR);return max(np.sqrt((x[i:i+h]**2).mean()) for i in range(0,max(1,len(x)-h+1),h//4))+1e-9
def loop(x,n,cf=1.0):
    c=min(int(cf*SR),len(x)//3);o=x.copy();w=np.linspace(0,np.pi/2,c)[:,None]
    while len(o)<n:o=np.concatenate([o[:-c],o[-c:]*np.cos(w)+x[:c]*np.sin(w),x[c:]])
    return o[:n]
def ab(x,d=-24):
    e=np.abs(x).max(1);i=int(np.argmax(e>e.max()*db(d)));return x[max(0,i-int(.004*SR)):]
def lufs(x):
    sf.write('t.wav',x.astype(np.float32),SR,subtype='FLOAT');e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i','t.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;return float(re.findall(r'I:\s+(-?[\d.]+)',e)[-1])
A='alltag-';M='mensch-'
def mische(vo,END,bett,einzel,musik,ofs=0):
    N=len(vo);fx=np.zeros((N,2));mu=np.zeros((N,2))
    def put(z,x,t,g):
        i=int(round((t-ofs)*SR))
        if i<0:x=x[-i:];i=0
        n=min(len(x),N-i)
        if n>0:z[i:i+n]+=x[:n]*db(g)
    for n,a,b,l,o in bett:   # Raumklang: mittlerer Pegel auf l
        x=klang(n);x=x[int(o*SR):] if o else x;x=loop(x,int((b-a+.3)*SR));x=x/np.sqrt((x**2).mean());put(fx,fade(x,.12,.3),a,l)
    for n,t,l,*k in einzel:  # Einzelklang: lautestes Fenster auf l
        k=k[0] if k else {};x=ab(klang(n)) if not k.get('roh') else klang(n)
        if 'von' in k:x=x[int(k['von']*SR):]
        if 'd' in k:x=x[:int(k['d']*SR)]
        x=fade(x,k.get('ein',.002),k.get('aus',.06));put(fx,x/spitze(x),t,l)
    for n,a,b,l,fi,fo in musik:
        x=klang(n);x=loop(x,int((b-a)*SR),3.0);x=x/np.sqrt((x**2).mean());put(mu,fade(x,fi,fo),a,l)
    hop=480;e=np.sqrt(np.add.reduceat((vo**2).mean(1),np.arange(0,N,hop))/hop);act=(e>.012).astype(float);g=np.zeros_like(act);x=0
    for i in range(len(act)):
        t=act[i:i+12].max();x+=(t-x)*(.12 if t>x else .02);g[i]=x
    g=np.interp(np.arange(N),np.arange(len(g))*hop,g)
    mu*=db(-7*g)[:,None];fx*=db(-3*g)[:,None];return mu,fx,vo+mu+fx,np.repeat(act,hop)[:N]>0
AF="highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2"
BETT=[('raum-einkaufsstrasse',0,17.1,-38,3),(A+'amb_altstadt',0,17.1,-44,0),('raum-menge_murmelt',0,17.1,-38,0),(A+'amb_wohnung',17.1,24.4,-46,0),(A+'amb_altstadt',24.4,37.2,-41,2),('raum-voegel_garten',37.2,51.6,-42,0),(A+'amb_altstadt',51.6,82.45,-41,1),('raum-einkaufsstrasse',51.6,64.6,-42,8),(A+'amb_supermarkt',82.45,95.1,-43,0),(A+'amb_flur',95.1,107.5,-44,0),(M+'klasse_murmelt',95.1,102.7,-41,0),(A+'amb_wohnung',107.5,137.5,-46,1),(A+'uhr_tickt',116.2,119.24,-38,0),(A+'amb_flur',137.5,155.72,-42,0),(A+'amb_wohnung',155.72,161.05,-46,0),(A+'amb_altstadt',161.05,168,-41,3),('raum-regen_draussen',168.0,169.55,-33,2),(A+'regen_fenster',169.55,171.5,-34,0),('raum-voegel_garten',171.5,180.95,-42,6),(A+'amb_altstadt',180.95,185.35,-41,0),('raum-regen_draussen',185.35,187.2,-40,5),(A+'amb_buero',187.2,190.25,-42,0),(A+'amb_flur',190.25,193.11,-45,0),('raum-regen_draussen',193.11,194.42,-40,7),(A+'amb_wohnung',194.42,214.9,-46,0),(A+'uhr_tickt',208.3,213.2,-39,0),('raum-regen_draussen',214.9,218.6,-32,2),(A+'regen_fenster',218.6,224.0,-41,0),(A+'amb_wohnung',218.6,224.0,-46,0),(A+'amb_altstadt',224.0,227.87,-42,0),(A+'amb_flur',227.87,231.15,-44,0),(A+'amb_wohnung',231.15,233.2,-46,0),(A+'amb_altstadt',233.2,235.34,-42,4),(A+'regen_fenster',235.34,246.1,-43,0),(A+'amb_altstadt',246.1,251.76,-39,2),('raum-voegel_garten',246.1,251.76,-40,3),
 ('rad_faehrt',4.85,8.1,-33,1),('rad_faehrt',24.4,31.15,-35,3),('rad_faehrt',180.95,185.35,-34,2),('rad_faehrt',246.1,248.65,-33,5)]
E=[('effekt-applause',0,-30,{'d':1.9,'aus':.5}),(M+'lachen_leise_mann',.35,-29,{'d':1.2}),(A+'fahrradklingel',4.95,-28),(M+'brueder_lachen',14.2,-27),(M+'mann_schluchzer',23.05,-28),
 (A+'treffer_tief',17.12,-31),(M+'brueder_lachen',42.3,-32),('effekt-applause',42.1,-34,{'d':3.4,'aus':.8}),(M+'seufzer_frau',52.2,-31),(M+'lachen_leise_frau' if 0 else 'effekt-applause',55.0,-40,{'d':.6,'aus':.3}),
 ('luftpumpe',58.44,-31,{'von':0,'d':2.3,'roh':1,'aus':.15}),(A+'stoff_jacke',62.4,-32),(A+'stoff_jacke_2',68.3,-32),
 *[(A+'taste_klick',70.35+t,-31) for t in(.3,1.0)],('effekt-ding',74.95,-30,{'d':1.2,'aus':.4}),*[(A+'klick_trocken',76.1+.45+i*.17,-32) for i in range(15)],
 (A+'handy_ablegen',86.9,-32),(A+'kasse_piep',87.49,-28,{'d':.3}),*[(A+'schein',88.72+.45+i*.92,-29) for i in range(4)],
 (A+'papier_leicht',95.5,-34),(A+'papier_leicht',103.0,-33),(A+'stuhl_knarrt',105.0,-35),(A+'tippen_tastatur',107.55,-31),(A+'tippen_tastatur',110.0,-34),(A+'taste_klick',112.6,-30),(A+'ablegen_leicht',115.6,-28),(A+'stoff_jacke',116.3,-35),
 (A+'klick_trocken',119.75,-32),(A+'ablegen_weich',124.2,-29),(A+'stoff_jacke',125.6,-32),*[(A+'papier_schieben',129.25+.3*i,-33,{'d':.4}) for i in range(3)],
 (A+'stoff_jacke_2',138.6,-33),*[(A+'muenzen_kasse',149.15+1.15+i*.86,-31) for i in range(6)],(A+'schein',159.2,-29),
 (A+'papier_leicht',174.2,-34),(A+'stift_schreibt',174.8,-35,{'d':1.6}),('pfeifen',181.4,-31,{'d':3.7,'aus':.3}),
 (A+'schritte_stein',185.4,-34,{'d':1.8}),(A+'schritte_teppich',187.3,-34,{'d':2.7}),*[(A+'treffer_tief',t,-25) for t in(190.65,192.15,193.5)],
 (A+'papier_schieben',198.6,-34),('dose_auf',204.95,-27,{'roh':1,'von':1.45,'d':.9}),('effekt-ding',203.75,-34,{'d':1,'aus':.4}),('effekt-ding',206.05,-32,{'d':1.2,'aus':.4}),
 (A+'tuerklingel',213.55,-24),(A+'tuer_auf',214.92,-26),(M+'zaehneklappern',215.6,-34,{'d':2.6}),(A+'tasse_ab',219.38,-26),(A+'karton_muenzen',220.75,-26),
 (A+'papier_schieben',228.6,-34),(A+'stift_schreibt',229.3,-36,{'d':1.2}),(A+'muenze',232.3,-26),(A+'muenzen_kasse',232.33,-30),
 ('dose_auf',238.0,-26,{'roh':1,'von':1.45,'d':.9}),(A+'papier_schieben',239.35,-29),(M+'aufatmen_mann',242.0,-31),(M+'atem_geruehrt',244.4,-31,{'d':1.6}),
 (A+'fahrradklingel_2',246.35,-28),(A+'fahrradklingel',251.0,-31),
 *[('effekt-whoosh_sanft',c-.35,-36,{'d':1.0,'aus':.3}) for c in(31.24,60.77,82.51,107.58,133.9,161.09,194.5)]]
MU=[('musik-verspielt_1',0,17.5,-27,.05,.6),('musik-traurig_1',17.0,24.8,-28,.4,.6),('musik-verspielt_2',24.3,61.5,-28,.3,1.2),('musik-verspielt_1',60.6,108.2,-28,1.0,1.2),('musik-verspielt_2',107.3,131.2,-28,1.0,.7),('musik-spannung_2',130.6,156.2,-28,.6,1.0),('musik-warm_2',155.4,161.8,-28,.8,.9),('musik-verspielt_1',161.0,186.0,-28,.8,1.0),('musik-traurig_1',185.2,214.4,-27,.8,1.2),('musik-spannung_1',213.2,237.9,-28,1.0,1.2),('musik-warm_1',237.0,251.767,-25,1.2,1.8)]
def master(x,ziel=-14):
    L=lufs(x);sf.write('t.wav',x.astype(np.float32),SR,subtype='FLOAT');return load('t.wav',f"volume={ziel-L+.05}dB,aresample=192000,alimiter=limit=0.79:attack=3:release=60:level=disabled,aresample=48000")
if __name__=='__main__':
    END=7553/30;N=int(round(END*SR));v=load('voice.wav',AF);v*=db(-15-lufs(v));vo=np.zeros((N,2));n=min(N,len(v));vo[:n]=v[:n]
    mu,fx,mix,sp=mische(vo,END,BETT,E,MU);r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
    print('Stimme %.1f Musik %.1f Klang %.1f'%(r(vo[sp]),r(mu[sp]),r(fx[sp])),'Spitze fx',20*np.log10(np.abs(fx).max()))
    sf.write('vo.wav',vo.astype(np.float32),SR,subtype='FLOAT');sf.write('bett.wav',(mu+fx).astype(np.float32),SR,subtype='FLOAT')
    m=master(mix);sf.write('mix.wav',m.astype(np.float32),SR,subtype='FLOAT');print('LUFS',lufs(m),len(m)/SR)
    for a in np.arange(0,250,10):
        i,j=int(a*SR),int((a+10)*SR);print('%d: v%.0f m%.0f f%.0f'%(a,r(vo[i:j]),r(mu[i:j]),r(fx[i:j])),end=' | ')
