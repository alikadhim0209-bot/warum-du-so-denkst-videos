"""Ton der Folge strafzettel: schreibt ../src/strafzettel.ton.json aus den Wortzeiten, mischt und begrenzt (auch der AAC-Ton hoechstens -1 dBTP).
Statt "neue_folge.sh strafzettel ton" in arbeit/strafzettel/ton: python3 strafzettel_ton.py
Zusaetzliche ElevenLabs-Geraeusche liegen in zusatz/ (aus Claude-AI zentrale/sounds, Namen im KAMERAPLAN). Der Ordner kommt NICHT ins Repo."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
F=os.path.relpath(H+'/zusatz',SA.O)+'/'
for n,f,a,b in [('rattert','alltag-bondrucker_klein',0.53,2.66),('elch','alltag-elch_roehrt',0.9,1.92),('brille','alltag-brille_auf_blech',0.09,0.55),('schneeschritte','alltag-schritte_schnee',1.95,3.1),('traktor','alltag-traktor',0,4),
 ('kuss2','mensch-kuss',.28,.6),('mannlacht','mensch-mann_lacht_tief',.45,1.5),('lacht2','mensch-lachen_leise_mann_2',0,1.45),('lacht1','mensch-lachen_leise_mann',0,.9),('schreck1','mensch-erschrecken_mann',0,.5),('schreck2','mensch-erschrecken_mann_2',0,.43),('schluckt','mensch-schlucken',0,.4),('schnaubt','alltag-kuh_schnaubt',0,.6),('schnaubt2','mensch-schnauben_wut',0,.5),
 ('zettel','alltag-papier_leicht',.2,.9),('zettel2','alltag-papier_schieben',0,.8),('schein','alltag-schein',0,.4),('sport','alltag-sportwagen_kommt',.9,3.95),('vorbei','alltag-auto_vorbei',2.3,4.9),('skid','effekt-skid',.3,1.3),('laub','alltag-laub_rascheln',0,.8),('landung','effekt-landung',.38,.9),('wucht','effekt-wucht',0,1.3),('knarrt','effekt-creak',.3,1.0),('klappt','alltag-platte_schieben',.45,1.5),('kippt','alltag-tuer_faellt_um',0,.7),('schreibt','alltag-stift_schreibt',0,2.6),
 ('locher','alltag-lochzange',.38,.65),('tauben','alltag-tauben_auf',0,1.5),('fluegel','effekt-flap',.7,1.7),('hupelang','alltag-autohupe_lang',.28,1.5),('hupekurz','alltag-autohupe_kurz',0,.45),('klingel','alltag-fahrradklingel',0,1.2),('herz2','mensch-herzschlag_laut',.15,11.8),('kassiert','jeder-geld_ist_da',0,.8),('glashell','alltag-tasse_laut',0,.5),
 ('anstieg','reel-metall_anstieg',1.3,2.62),('bass','reel-bass_einschlag',.45,2.4),('bumm','reel-bumm_witz',0,1.4),('falsch','reel-falsch',0,.62),('moewen','raum-meer_moewen',0,29),
 ('m_frech','musik-froehlich_ukulele',0,29.5),('m_spannung','musik-spannung_2',0,29.5),('m_schleich','musik-schleich',0,26)]:
    SA.T[n]=[((f if f=='alltag-tasse_laut' else F+f),a,b)]
SA.BETT.update({'traktor','moewen'})
Z=json.load(open('../src/strafzettel.zeit.json')); W=[(x['t'],x['w'].strip('.,!?:„“"').lower()) for x in Z['woerter']]; w=lambda n,i=1:[t for t,x in W if x==n.lower()][i-1]; E=Z['dauer']; L=[]
def nach(n,t0): return [t for t,x in W if x==n.lower() and t>t0][0]
def k(name,laut,t,d=None,art=None,h=None,**o):
    e={'name':name,'laut':laut,'t':round(max(0,t),3)}; op={}
    if d: e['dauer']=d
    if art: op['art']=art
    if h: op['hoehe']=h
    if op: e['optionen']=op
    e.update(o); L.append(e)
def b(name,von,bis,laut,art=None,**o):
    e={'name':name,'von':round(von,3),'bis':round(bis,3),'laut':laut}
    if art: e['optionen']={'art':art}
    e.update(o); L.append(e)
def m(name,von,bis,laut,**o): k(name,laut,von,d=round(bis-von,3),**o)
um=w('umdreht'); di=w('diesen'); hr=w('Henrik'); rast=w('Also'); im=w('Im'); dr=w('drückt'); z82=w('Zweiundachtzig'); sf=nach('fünfzig',z82); sog=w('Sogar'); sp=w('springt')+.02; land=sp+.62; pol=w('Eine'); ruhig=w('Ganz'); wed=w('wedelt'); sti=w('Stimmt'); fr=w('fragt'); vi=w('Villa'); j1=w('Jacht'); j2=w('Jacht',2); sb=w('schreibt'); dn=w('Dann'); r1=w('rattert'); r2=w('rattert',2); li=w('liest'); gr=w('Grinsen'); k1=w('kleiner'); k2=w('kleiner',2); zahl=w('Hunderteinundzwanzigtausend'); eu=nach('Euro',zahl); fi=nach('In',eu); wer=w('Wer'); zt=w('zahlt'); gen=w('Genau'); bek=w('bekam'); den=w('Den'); tr=w('trotzdem'); ein=w('eingerahmt'); nh=nach('nach',ein); hin=w('Hinter'); hu=w('hupt'); el=w('Elch',2)
schlag=[zahl+.06+d for d in (0,.3,.6,.86,1.06,1.32,1.58)]+[eu+.03]
# Betten je Ort
b('vogelzwitschern',0,hr-.1,-19); b('wind',im,pol,-21); b('vogelzwitschern',sog-.1,zahl-.9,-20,seed=2); b('moewen',vi,sb,-22); b('vogelzwitschern',eu+1.2,bek-.05,-21,seed=3); b('wind',bek-.05,den-.1,-15,seed=2); b('fahrgeraeusch',nh-.1,E,-20); b('vogelzwitschern',nh-.1,E,-20,seed=1)
# Musik: frech, Spannung, Stille vor der Zahl, schleichend, wieder frech
m('m_frech',.5,di+.5,-19,aus=.05); m('m_frech',hr-.05,pol-.1,-19,aus=.5,seed=1); m('m_spannung',pol,fr,-20,ein=.5,aus=.5); m('m_schleich',fr,dn-.1,-20,ein=.4,aus=.4); m('m_spannung',dn,k2+.1,-18,ein=.5,aus=.5,seed=2); m('m_schleich',fi,gen-.1,-20,ein=.3,aus=.3); m('m_frech',den-.05,E-.05,-20,aus=.06,seed=2)
# 1 Haken
k('wusch',-6,0); k('kuss2',0,.12,vorn=1); k('mannlacht',-4,.5); k('lacht2',-6,w('sammelt')-.05); k('zettel',-4,w('sammelt')+.15); k('zettel2',-1,di+.12,vorn=1); k('wusch',-7,di+.14); k('falsch',-5,di+.56,vorn=1)
for i,d in enumerate((.3,.44,.6)): k('klick',-12+i,di+.5+d,h=1.5)
# 2 Reich, Sofa, Garage
k('wusch',-4,hr-.1); k('glitzer',-10,w('steinreich'),d=1.0); k('schein',-2,w('findet')+.02); k('rascheln',-5,w('Sofaritze')-.1); k('kassiert',-6,w('Sofaritze')+.35); k('klappt',-8,rast-.05); k('sport',-3,w('wo')-.1,d=2.0,aus=.4); k('vorbei',-3,rast+.9,d=1.1,aus=.25,vorn=1)
# 3 Finnland
k('vorbei',-3,im-.05,d=1.7,aus=.3); k('sport',-1,dr-.05,d=2.6,aus=.3); k('wusch',-7,z82-.1); k('mannlacht',-7,z82+.2); k('vorbei',1,sf-.62,d=2.0,aus=.4,vorn=1); k('metall',-7,sf+.3); k('laub',-3,sog+.1); k('schritte',-5,sog+.22,art='stein'); k('schritte',-5,sog+.42,art='stein',seed=2); k('wusch',-3,sp,h=.85); k('landung',0,land-.02,vorn=1); k('wucht',-8,land); k('laub',-4,land+.05); k('vorbei',-5,w('Seite')-.5,d=1.0,aus=.3); k('elch',0,w('Seite')+.32,vorn=1)
# 4 Halt
k('klick',-6,w('winkt')); k('skid',-2,ruhig-1.1,vorn=1); k('bremsen',-7,ruhig-.2); k('lacht1',-5,wed-.1); k('schein',-3,wed+.1); k('schein',-5,wed+.5); k('schein',-4,sti-.15)
# 5 Kulissen: knarren, klappen, federn
for t,l in ((vi,-2),(j1,-2),(j2,0)): k('knarrt',l-5,t-.38,d=.4); k('kippt',l,t+.02,vorn=1); k('einschlag',l-7,t+.02,art='tief'); k('boing',l-9,t+.16)
k('platschen',-7,j1+.1); k('platschen',-5,j2+.12); k('mannlacht',-8,j2+.3); k('schreibt',-1,sb-.05,d=1.7,vorn=1); k('klick',-7,sb+1.35); k('glitzer',-10,w('denn')-.1,d=.7)
# 6 Drucker
k('klick',-4,dn+.12); k('rattert',-3,dn+.25,d=r2-dn-.35); k('rattert',0,r2-.05,d=li-r2-.05,vorn=1,seed=1); k('zettel2',-7,r2+.1,d=.8); k('locher',-3,li-.12); k('zettel',-6,li+.2); k('schluckt',-1,k1+.5,vorn=1); k('herz2',-3,gr+.2,d=zahl-gr-.75,aus=.15); k('anstieg',-7,zahl-1.72,aus=.03)
# 7 Die Zahl: acht Stempel, der letzte in drei Schichten, eingefrorene Zeit
for i,t in enumerate(schlag[:-1]): k('stempel',-1+i*.25,t,vorn=1,seed=i); k('einschlag',-9+i*.4,t,art='tief')
t=schlag[-1]; k('stempel',3,t,vorn=1); k('wucht',0,t,vorn=1); k('bass',-3,t); k('schreck1',-1,t+.12,vorn=1); k('tauben',-3,eu-.45); k('fluegel',-7,eu-.1); k('glitzer',-8,t+.38,d=1.3); k('wusch',-6,t+.4,h=.6); k('fluegel',-7,t+1.9); k('brille',-1,t+1.96+.12,vorn=1)
# 8 Antwort, Abschleppwagen
k('zettel2',-9,fi-.05); k('schluckt',-5,nach('was',fi)+.5); k('motor',-7,wer-.2,d=3.6,art='lkw',ein=.4,aus=.5); k('hupekurz',-8,w('hat',1) if w('hat',1)>wer else nach('hat',wer)); k('knarrt',-7,zt+.1,d=.6); k('schreck2',-2,nach('Jacht',zt)-.05); k('moewen',-16,zt-.2,d=1.2)
for i,q in enumerate((nach('was',fi)+.12,nach('verdienst',fi)+.02,nach('sagt',fi),nach('die',nach('sagt',fi))+.05)): k('boing',-8,q,h=1.35-.17*i)
# 9 Zeitung
k('schluckt',-4,gen+.9); k('wusch',-2,bek+.25); k('papier',-5,bek+.35,art='zeitung',d=.5); k('schneeschritte',-6,bek-.1,d=1.0); k('kippt',-2,bek+1.07,vorn=1); k('wucht',-10,bek+1.07); k('ding',-9,w('wirklich'))
# 10 Rahmen und Schlange
k('wusch',-4,den-.12); k('knarrt',-5,nach('Henrik',den)); k('abstellen',0,tr+.1,vorn=1); k('metall',-10,tr+.14); k('glitzer',-9,ein+.35,d=.9); k('emobil',-8,nh,d=1.8); k('klick',-5,nach('dreißig',nh)-.05); b('traktor',hin-.5,E,-13,ein=.5,aus=.1); k('klingel',-7,hin-.25); k('schnaubt2',-4,hin+.15); k('hupekurz',0,hu+.04,vorn=1); k('hupelang',-1,hu+.66,vorn=1,aus=.15); k('bumm',-4,el+.32,vorn=1)
json.dump(L,open('../src/strafzettel.ton.json','w'),ensure_ascii=False,indent=0); print(len(L),'Klaenge')
sys.argv=['mischen.py','strafzettel','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='strafzettel.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda s: float(r.split(s)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.8,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_z.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_z.wav','-c:a','aac','-b:a','224k','tmp_z.m4a'],check=True); i,p=miss('tmp_z.m4a')
    if p<=-1.0: break
os.replace('tmp_z.wav',M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
