"""Mischt Stimme, Geräusche und leise Musik. Ab Film 41 nur gespeicherte ElevenLabs-Klänge (Ordner: Umgebungsvariable KLAENGE), Filme 01 bis 40 behalten ihren alten Ton.
python3 ton.py <id> ton.json aus.wav   |  python3 ton.py --liste (gespeicherte Klänge)"""
import sys,json,os,subprocess,zlib
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000
def T(d):return np.arange(int(d*SR))/SR
def bp(x,lo,hi,o=2):return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def fade(x,a=.004,b=.02):
    n=int(a*SR);m=int(b*SR);x=x.copy();x[:n]*=np.linspace(0,1,n);x[len(x)-m:]*=np.linspace(1,0,m);return x
def sweep(f0,f1,d,k=1):
    t=T(d);f=f0*(f1/f0)**((t/d)**k);return np.sin(2*np.pi*np.cumsum(f)/SR)
R=np.random.default_rng(7);N=lambda d:R.standard_normal(int(d*SR))
def hall(x,d=.5,m=.18):
    t=T(d);ir=N(d)*np.exp(-t/(d/5));ir=lp(ir,5000);y=fftconvolve(x,ir)[:len(x)+len(ir)];y=y/(np.abs(y).max()+1e-9)*np.abs(x).max();x=np.pad(x,(0,len(y)-len(x)));return x*(1-m)+y*m
def moden(fs,ds,amps,d):
    t=T(d);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/q) for f,q,a in zip(fs,ds,amps))
G={}
def g(n):
    def w(f):G[n]=f;return f
    return w
@g('plopp')
def _():t=T(.16);return sweep(320,1050,.16,.6)*np.exp(-t/.035)
@g('blubb')
def _():
    o=np.zeros(int(.55*SR))
    for i,(p,f) in enumerate([(0,300),(.13,420),(.24,350),(.36,520)]):
        t=T(.12);s=sweep(f,f*2.1,.12)*np.exp(-t/.04)*(1-.15*i);a=int(p*SR);o[a:a+len(s)]+=s
    return o
@g('whoosh')
def _():
    d=.42;t=T(d);x=N(d);y=np.zeros_like(x);e=np.sin(np.pi*(t/d)**.8)**2
    for lo,hi,c in [(250,900,.25),(700,2600,.5),(2000,6000,.75)]:y+=bp(x,lo,hi)*np.exp(-((t/d-c)/.28)**2)
    return y*e
@g('wumms')
def _():t=T(.9);return hall(sweep(130,38,.9,.35)*np.exp(-t/.22)+lp(N(.9),900)*np.exp(-t/.05)*.7,.7,.2)
@g('schlag')
def _():t=T(.25);return sweep(220,70,.25,.4)*np.exp(-t/.05)+bp(N(.25),400,3500)*np.exp(-t/.018)*.8
@g('klick')
def _():t=T(.05);return hp(N(.05),1800)*np.exp(-t/.004)+np.sin(2*np.pi*2300*t)*np.exp(-t/.006)*.6
@g('klack')
def _():return np.concatenate([G['klick']()*.7,np.zeros(int(.045*SR)),moden([780,1650,2900],[.03,.02,.012],[1,.7,.5],.14)])
@g('metall')
def _():return hall(moden([410,1130,1970,2890,4310],[.5,.36,.25,.18,.1],[1,.75,.6,.4,.3],1.3)+np.pad(hp(N(.02),2000),(0,int(1.3*SR)-int(.02*SR)))*.8,.6,.2)
@g('klirr')
def _():return moden([2100,3350,4720,6100,7900],[.25,.2,.16,.1,.07],[1,.8,.7,.5,.3],.8)
@g('knack')
def _():t=T(.09);return bp(N(.09),900,6500)*np.exp(-t/.007)*1.2+np.sin(2*np.pi*520*t)*np.exp(-t/.014)
@g('holz')
def _():return moden([390,820,1480],[.05,.03,.018],[1,.6,.35],.2)
@g('huf')
def _():return moden([260,610,1100],[.06,.035,.02],[1,.7,.4],.22)+np.pad(lp(N(.03),1500),(0,int(.22*SR)-int(.03*SR)))*.5
@g('kratzen')
def _():
    d=.7;t=T(d);return bp(N(d),1500,5200)*(.35+.65*np.abs(np.sin(2*np.pi*11*t)))*np.sin(np.pi*t/d)
@g('schnitt')
def _():d=.22;t=T(d);return hp(N(d),2500)*np.sin(np.pi*t/d)**2+moden([3200,5100],[.06,.04],[.3,.2],d)
@g('spritz')
def _():d=.5;t=T(d);return bp(N(d),700,5500)*np.exp(-t/.11)+.5*np.pad(G['blubb'](),(0,0))[:len(t)]*.6
@g('platsch')
def _():d=1.1;t=T(d);return bp(N(d),250,4200)*np.exp(-t/.24)*(1-np.exp(-t/.01))+sweep(160,60,d,.3)*np.exp(-t/.12)*.8
@g('matsch')
def _():d=.45;t=T(d);return lp(N(d),1400)*np.exp(-((t-.12)/.09)**2)*(.6+.4*np.sin(2*np.pi*28*t))
@g('zisch')
def _():d=.9;t=T(d);return hp(N(d),3200)*np.exp(-t/.28)*(1-np.exp(-t/.015))
@g('puff')
def _():d=.4;t=T(d);return lp(N(d),1800)*np.exp(-t/.07)*(1-np.exp(-t/.006))+sweep(150,55,d,.4)*np.exp(-t/.07)
@g('knall')
def _():d=1.4;t=T(d);return hall(np.tanh(3*(lp(N(d),5200)*np.exp(-t/.09)+sweep(120,32,d,.3)*np.exp(-t/.3))),1.0,.25)
@g('boing')
def _():d=.6;t=T(d);return np.sin(2*np.pi*(190*t+7*np.sin(2*np.pi*13*t)*np.exp(-t/.2)))*np.exp(-t/.18)
@g('ding')
def _():return moden([1318,2637,3951,5274],[.55,.35,.2,.1],[1,.45,.2,.1],1.4)
@g('falsch')
def _():t=T(.42);return np.tanh(2.5*np.sin(2*np.pi*150*t))*(((t<.16)|(t>.21)).astype(float))*.7
@g('richtig')
def _():a=moden([880,1760],[.18,.1],[1,.3],.12);b=moden([1318,2637],[.4,.2],[1,.3],.7);return np.concatenate([a,b])
@g('alarm')
def _():t=T(.9);return np.tanh(2*np.sin(2*np.pi*np.where((t*4%1)<.5,760,980)*t))*.5
@g('herz')
def _():
    s=sweep(75,42,.18,.5)*np.exp(-T(.18)/.06);o=np.zeros(int(.6*SR));o[:len(s)]+=s;a=int(.2*SR);o[a:a+len(s)]+=s*.75;return o
@g('tick')
def _():t=T(.04);return np.sin(2*np.pi*3100*t)*np.exp(-t/.005)
@g('spannung')
def _():d=1.4;t=T(d);return (sweep(110,440,d,1.3)*.4+bp(N(d),500,3500)*.5)*(t/d)**2.2
@g('grollen')
def _():d=2.2;t=T(d);return lp(N(d),140,3)*np.sin(np.pi*t/d)*(1+.4*np.sin(2*np.pi*6*t))
@g('bohren')
def _():d=1.1;t=T(d);return (np.tanh(3*np.sin(2*np.pi*95*t+2*np.sin(2*np.pi*37*t)))*.5+bp(N(d),800,3000)*.4)*np.minimum(1,np.minimum(t/.08,(d-t)/.1))
@g('trommeln')
def _():
    o=np.zeros(int(.8*SR));h=G['holz']()
    for i in range(14):a=int(i*.044*SR);o[a:a+len(h)]+=h[:len(o)-a]*(.7+.3*np.sin(i))
    return o
@g('wind')
def _():d=2.5;t=T(d);return bp(N(d),200,900)*np.sin(np.pi*t/d)*(.7+.3*np.sin(2*np.pi*.9*t))
@g('schritt')
def _():d=.14;t=T(d);return lp(N(d),1100)*np.exp(-t/.025)
@g('naehen')
def _():
    o=np.zeros(int(1.0*SR))
    for i in range(11):k=G['klack']()[:int(.08*SR)];a=int(i*.088*SR);o[a:a+len(k)]+=k*.8
    return o
@g('motor')
def _():d=1.6;t=T(d);return lp(np.tanh(2*np.sin(2*np.pi*(62*t+9*t*t))+.6*np.sin(2*np.pi*(124*t+18*t*t))),900)*np.sin(np.pi*t/d)**.5
@g('flamme')
def _():d=1.8;t=T(d);return bp(N(d),90,1300)*(.75+.25*lp(N(d),12)*20)*np.minimum(1,np.minimum(t/.12,(d-t)/.4))
@g('lachen')
def _():
    o=np.zeros(int(.75*SR))
    for i in range(5):
        d=.09;t=T(d);f=310-14*i;s=sum(np.sin(2*np.pi*f*k*t)/k**1.2 for k in range(1,9));s=bp(s,500,2600)*np.sin(np.pi*t/d);a=int(i*.135*SR);o[a:a+len(s)]+=s
    return o
@g('summen')
def _():
    # Biene/Fliege: Flügelschlag um 225 Hz mit Obertönen, Tonhöhe und Lautstärke schwanken leicht. Eigener Zufall, damit die anderen Geräusche unverändert bleiben
    d=1.8;t=T(d);r=np.random.default_rng(225);w=lambda f:(lambda y:y/np.abs(y).max())(lp(np.pad(r.standard_normal(len(t)),(SR,0)),f)[SR:])
    f=225*(1+.035*np.sin(2*np.pi*1.7*t+.6)+.03*w(5)+.008*np.sin(2*np.pi*23*t));p=2*np.pi*np.cumsum(f)/SR
    s=sum(a*np.sin(k*p+k*k*.7) for k,a in enumerate([1,.62,.5,.3,.22,.13,.09,.06,.04,.025],1))*(1+.10*np.sin(p/2))+.10*bp(r.standard_normal(len(t)),500,3500)
    return lp(s,4200)*(1+.16*np.sin(2*np.pi*2.3*t+1)+.12*w(9))*np.sin(np.pi/2*np.clip(np.minimum(t/.25,(d-t)/.45),0,1))**2
# Musikbett: ruhiges Zupfen + Fläche. stimmung: neugier | spannung | lustig | dunkel
STIM={'neugier':(98,[0,3,7,10,12,15],[0,-4,-2,-5]),'spannung':(84,[0,3,7,8,12],[0,0,-4,-1]),'lustig':(112,[0,4,7,9,12,16],[0,5,-3,-5]),'dunkel':(70,[0,3,7,12,14],[0,-2,-4,-4])}
def musik(d,st,saat):
    bpm,sk,ak=STIM.get(st,STIM['neugier']);r=np.random.default_rng(saat);o=np.zeros(int((d+3)*SR));b=60/bpm/2;grund=196*2**(r.integers(-3,3)/12);mu=[int(r.integers(0,len(sk))) if r.random()<.72 else -1 for _ in range(16)];mu[0]=0
    n=int(d/b)
    for i in range(n):
        ac=ak[(i//16)%4];p=int(i*b*SR);k=mu[i%16]
        if k>=0 and not(i//16%4==3 and i%16>11):
            f=grund*2**((sk[k]+ac)/12);t=T(.5);s=(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t/.06)+.12*np.sin(2*np.pi*f*3*t)*np.exp(-t/.03))*np.exp(-t/.16);o[p:p+len(s)]+=fade(s)*(.8 if i%4 else 1)
        if i%16==0:
            t=T(min(b*16+.4,d-i*b+2.5));e=np.minimum(1,np.minimum(t/.5,(t[-1]-t)/.5+1e-3))
            for h in (0,sk[1],7):f=grund/2*2**((h+ac)/12);s=(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*1.004*t))*e*.22;o[p:p+len(s)]+=s[:len(o)-p]
        if i%8==0:t=T(.3);s=sweep(95,45,.3,.4)*np.exp(-t/.08)*.9;o[p:p+len(s)]+=s
    return hall(lp(o,3800),.8,.2)[:int(d*SR)]
def pegel(x,rms):return x/(np.sqrt(np.mean(x**2))+1e-9)*rms
# ===== Ab Film 41: nur gespeicherte ElevenLabs-Klänge. Ordner in der Umgebungsvariable KLAENGE (nie in dieses öffentliche Repository legen)
# Eintrag im Film: {klang:'alltag-tuer_zu',ab:{satz,wort},versatz,vol,von,dauer|bis:{satz,wort},schleife,rein,raus,tempo}; Musik: film.musik='musik-verspielt_1'
# Sondereinträge: {stimme:'radio',ab:{satz:7},bis:{satz:8}} = diese Worte klingen aus Radio, Telefon oder Lautsprecher | {ende:.015,ab:0} = Ton läuft bis zum letzten Bild durch (Schleife), statt 0,3 s auszublenden
MUSIK={'neugier':'musik-verspielt_1','lustig':'musik-verspielt_2','spannung':'musik-spannung_1','dunkel':'musik-spannung_2'}
def ordner():
    o=os.environ.get('KLAENGE','')
    if not os.path.isdir(o):raise SystemExit('KLAENGE zeigt auf keinen Ordner mit den gespeicherten ElevenLabs-Klängen')
    return o
def lade(n,tempo=1):
    f=next((f'{ordner()}/{n}{e}' for e in ('.mp3','.ogg','.wav') if os.path.exists(f'{ordner()}/{n}{e}')),None)
    if not f:raise SystemExit(f"Klang '{n}' ist nicht gespeichert")
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(int(SR/tempo)),'-'],capture_output=True,check=True).stdout;return np.frombuffer(r,'<f4').astype(float)
def laut(x):  # lautestes Zehntel in Fenstern von 50 ms, damit kurze und lange Klänge vergleichbar sind
    k=int(.05*SR);w=np.sqrt(np.mean(np.pad(x,(0,-len(x)%k)).reshape(-1,k)**2,1));w=np.sort(w)[::-1];return w[:max(1,len(w)//10)].mean()+1e-9
def schleife(x,n):  # nahtlos wiederholen, mit weicher Überblendung
    f=min(int(.4*SR),len(x)//4);r=np.linspace(0,1,f);o=x.copy()
    while len(o)<n:o=np.concatenate([o[:-f],o[-f:]*np.sqrt(1-r)+x[:f]*np.sqrt(r),x[f:]])
    return o[:n]
def saetze_angleichen(i,v):  # leise gesprochene Sätze höchstens 7 dB anheben, laute bleiben, damit die Pointe auf dem Handy zu verstehen ist
    f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','videos',i,'timing.json');S=json.load(open(f))['saetze'];L=[];k=int(.05*SR)
    for q in S:
        a,b=q['woerter'][0]['start'],q['woerter'][-1]['ende'];x=v[int(a*SR):int(b*SR)];x=x[:len(x)//k*k].reshape(-1,k);e=np.mean(x**2,1) if len(x) else np.array([1e-9]);e=e[e>1e-4];L.append((a,b,10*np.log10(e.mean()) if len(e) else -99))
    mitte=np.median([l for _,_,l in L]);g=np.zeros(len(v))
    for a,b,l in L:
        if l>-60:g[max(0,int((a-.06)*SR)):int((b+.08)*SR)]=np.clip(mitte-1.5-l,0,7)
    m=int(.05*SR);g=np.convolve(np.pad(g,(m,m),'edge'),np.ones(2*m+1)/(2*m+1),'valid')[:len(v)];return v*10**(g/20)
def radio(x):  # enges Band, leicht übersteuert, gleich laut wie vorher
    y=bp(np.pad(x,(0,SR//10)),380,3100,4)[:len(x)];y=np.tanh(3.2*y/(np.abs(y).max()+1e-9));y=bp(y,300,3800);return y*np.sqrt(np.mean(x**2))/(np.sqrt(np.mean(y**2))+1e-9)
def neu(p,i,v,n):
    v=saetze_angleichen(i,v)
    for e in p['ton']:
        if e.get('stimme')=='radio':
            a,b=max(0,int(e['zeit']*SR)),min(n,int(e['bisZeit']*SR));m=int(.015*SR);h=np.ones(b-a);h[:m]=np.linspace(0,1,m);h[-m:]=np.linspace(1,0,m);v=v.copy();v[a:b]=v[a:b]*(1-h)+radio(v[a:b])*h
    fx=np.zeros(n+SR*8);bett=np.zeros(n)
    for e in p['ton']:
        if 'stimme' in e or 'ende' in e:continue
        if 'klang' not in e:raise SystemExit(f"Ab Film 41 nur gespeicherte Klänge (klang:'…'), gefunden: {e}")
        s=lade(e['klang'],e.get('tempo',1))[int(e.get('von',0)*SR):];a=max(0,int(e['zeit']*SR));d=e['bisZeit']-e['zeit'] if e.get('bisZeit') is not None else e.get('dauer');s=s/laut(s)
        if d:
            m=int(d*SR)
            s=schleife(s,m) if e.get('schleife') and m>len(s) else s[:m]
        raum=e['klang'].startswith('raum-') or '-amb_' in e['klang'];s=fade(s,min(e.get('rein',.35 if raum else .003),len(s)/SR/2),min(e.get('raus',.35 if raum else .04),len(s)/SR/2))
        if a>=n:continue
        s=s[:len(fx)-a]
        if raum:s=s[:n-a];bett[a:a+len(s)]+=s*e.get('vol',.5)*.045
        else:fx[a:a+len(s)]+=s*e.get('vol',.5)*.20
    st=p['stimmung'];env=lp(np.abs(v),4);env=np.clip(env/(env.max()+1e-9)*1.6,0,1);m=np.zeros(n)
    if st!='ohne':m=schleife(lade(MUSIK.get(st,st)),n);m=pegel(m,.022)*(1-.5*env)
    fx=fx[:n];spitze=np.abs(fx);fx=np.where(spitze>.55,np.sign(fx)*(.55+np.tanh((spitze-.55)*2)/4),fx)
    return v*.95+fx*(1-.45*env)+bett*(1-.5*env)+m
def endblende(p):return next((e['ende'] for e in p['ton'] if 'ende' in e),.3)
def schreibe(x,aus,blende=.3):
    ende=int(blende*SR);x[-ende:]*=np.linspace(1,0,ende);x=np.tanh(x*1.05)/1.05;x=x/max(1,np.abs(x).max()/.95);wavfile.write(aus,SR,(np.stack([x,x],1)*32767).astype(np.int16))
def main():
    if sys.argv[1]=='--liste':print(' '.join(sorted(os.path.splitext(f)[0] for f in os.listdir(ordner()) if f.endswith(('.mp3','.ogg','.wav')))) if '--alt' not in sys.argv else ' '.join(sorted(G)));return
    i,tj,aus=sys.argv[1:4];W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');p=json.load(open(tj));d=p['dauer'];n=int(d*SR)
    raw=subprocess.run(['ffmpeg','-v','error','-i',f'{W}/videos/{i}/stimme.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout;v=np.frombuffer(raw,'<f4').astype(float);v=np.pad(v,(0,max(0,n-len(v))))[:n]
    if int(i.split('-')[0])>40:x=neu(p,i,v,n);return schreibe(x,aus,endblende(p))
    fx=np.zeros(n+SR*4)
    for e in p['ton']:
        if e['sfx'] not in G:raise SystemExit(f"Geräusch '{e['sfx']}' gibt es nicht. Vorhanden: {' '.join(sorted(G))}")
        s=G[e['sfx']]();s=fade(s/np.abs(s).max(),.001,.01)*e.get('vol',.5)*.42;a=max(0,int(e['zeit']*SR))
        if a<n:fx[a:a+len(s)]+=s[:len(fx)-a]
    m=pegel(musik(d,p['stimmung'],zlib.crc32(i.encode())),.02);env=lp(np.abs(v),4);env=env/(env.max()+1e-9);m*=1-.45*np.clip(env*1.6,0,1)
    schreibe(v*.95+fx[:n]+m,aus)
if __name__=='__main__':main()
