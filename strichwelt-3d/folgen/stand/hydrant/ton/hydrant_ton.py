"""Ton der Folge hydrant: schreibt ../src/hydrant.ton.json aus den Wortzeiten, mischt und begrenzt (auch der AAC-Ton hoechstens -1 dBTP).
Statt "neue_folge.sh hydrant ton" in arbeit/hydrant/ton: python3 hydrant_ton.py
Zusaetzliche ElevenLabs-Geraeusche liegen in zusatz/ (aus Claude-AI zentrale/sounds, Namen im KAMERAPLAN). Der Ordner kommt NICHT ins Repo."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
F=os.path.relpath(H+'/zusatz',SA.O)+'/'
for n,f,a,b in [('scheibe','alltag-autoscheibe_bricht',0.14,1.5),('loeschwagen','alltag-loeschwagen_bremst',0,3.9),('prall','alltag-feuerwehrschlauch_prall',0.03,2.2),('fett','alltag-fett_brutzelt',0,3.6),
 ('scherben','alltag-vase_bricht',.2,1.3),('klirren','alltag-gluehbirnen_klirren',.18,.9),('glashell','alltag-tasse_laut',0,.5),('bass','reel-bass_einschlag',.45,2.4),('anstieg','reel-metall_anstieg',1.3,2.62),('bumm','reel-bumm_witz',0,1.4),('falsch','reel-falsch',0,.62),
 ('mannschrei','mensch-erschrecken_mann',0,.5),('mannschrei2','mensch-erschrecken_mann_2',0,.43),('mannlacht','mensch-mann_lacht_tief',.45,1.4),('schluchzer','mensch-mann_schluchzer',.08,.5),('klopfen','alltag-klopf_innen',.05,.55),('kurbel','alltag-fensterkurbel',.1,1.1),('handy','alltag-klingelton',0,1.05),('sportwagen','alltag-sportwagen_kommt',.5,3.9),
 ('feuer','effekt-feuer_gross',.2,29),('glimmt','alltag-feuer_glimmt',.05,5.5),('stoss','effekt-feuerstoss',.3,1.8),('sturm','eigene-feuersturm',0,2.4),('sirene2','effekt-sirene_kurz',.2,.95),('seil','effekt-seil_ziehen',.25,2.9),('druck','alltag-schlauchboot_quetscht',.9,2.9),('strahl','effekt-wasserstrahl',0,4.2),('gurgel','effekt-fluessig_gurgelt',.3,2.6),('schwapp','effekt-fluessig_schwappt',.65,1.7),('zisch','effekt-hiss',0,2.7),('band','alltag-klebeband',0,.4),('tropf','alltag-tropfen_blecheimer',0,.6),('tuerauf','alltag-tuer_auf',0,1.0),('plaetscher','raum-brunnen_plaetschert',0,8),('luftbremse','effekt-luftbremse',0,1.48),
 ('m_spannung','musik-spannung_2',0,29.5),('m_frech','musik-froehlich_ukulele',0,29.5),('m_trommel','musik-kampf_trommeln',0,29.5),('m_schleich','musik-schleich',0,26)]:
    SA.T[n]=[((f if f=='alltag-tasse_laut' else F+f),a,b)]
SA.BETT.update({'feuer','glimmt','plaetscher'})
Z=json.load(open('../src/hydrant.zeit.json')); W=[(x['t'],x['w'].strip('.,!?:„“"').lower()) for x in Z['woerter']]; w=lambda n,i=1:[t for t,x in W if x==n.lower()][i-1]; E=Z['dauer']; L=[]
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
def glas(t,laut,seed=0): k('scheibe',laut,t,vorn=1,h=1-.06*seed); k('klirren',laut-9,t+.55,h=1.25)
tag=w('Das')-.1; ab=w('Abend')-.55; fl=w('Flammen'); k1=w('klirr'); k2=w('klirr',2); wm=w('marsch'); sp=w('spritzt')-.12; ob=w('oben')-.3; aus=[t for t,x in W if x=='aus' and t>ob][0]; am=w('Amerika')-.3; mk=w('Marko',5) if sum(x=='marko' for _,x in W)>=5 else w('Marko',4)
# Betten je Ort
b('stadtbett',0,tag,-19); b('feuer',0,tag,-21); b('vogelzwitschern',tag,ab,-20); b('stadtbett',tag,ab,-21,seed=2); b('glimmt',ab,w('Hinter')-.3,-19); b('feuer',w('Hinter')-.3,fl,-14,ein=1.2); b('feuer',fl,w('unten')-.1,-8,seed=2); b('feuer',w('unten')-.1,aus,-16,seed=4); b('stadtbett',w('unten')-.1,am,-21); b('stadtbett',am,mk-.1,-15,seed=3); b('stadtbett',mk-.1,E,-21); b('plaetscher',sp+.3,ob,-12); b('plaetscher',mk-.1,E,-20)
# Musik
m('m_trommel',.9,tag-.1,-20,aus=.3); m('m_frech',tag+.05,w('Hinter')-.35,-20,aus=.5); m('m_spannung',w('Hinter'),w('Passt')+.1,-18,ein=.6,aus=.35); m('m_trommel',w('Der',2) if sum(x=='der' for _,x in W)>1 and w('Der',2)>k2 else k2+1.6,aus+.1,-17,aus=.4,seed=1); m('m_schleich',mk,[t for t,x in W if x=='einen'][-1]-.05,-20,aus=.12)
# 1 Haken
k('wusch',-4,.12); glas(.3,1); k('bass',-7,.3); k('mannschrei',-3,.62,vorn=1); k('mannschrei2',-3,1.82); k('klirren',-9,2.6); k('falsch',-9,w('bedanken')+.12)
# 2 Rueckblende
k('wusch',-4,tag+.1); k('ding',-9,w('Nagelneuer')+.5); k('ding',-10,w('Nagelneuer')+.85,h=1.25); k('rascheln',-7,w('weißes')+.05); k('sportwagen',-7,w('er')-.1 if False else w('parkt')-.35,d=2.0,aus=.5); k('reifenquietschen',-9,w('Platz')-.3,d=.5); k('tuerauf',-4,w('Platz')-.05); k('rascheln',-9,w('direkt')+.35); k('boing',-9,w('Hydranten')+.15)
# 3 Klopfen
k('klopfen',-1,w('klopft')-.05,vorn=1); k('mannlacht',-6,w('grinst')+.1); k('kurbel',-4,w('längeren')-.27)
# 4 Kueche
k('wusch',-4,ab+.05); k('fett',-11,w('Pommes')-.3,d=1.8,aus=.3); k('metall',-10,w('Pommes')+.25); k('handy',-3,w('klingelt')-.18,vorn=1); k('klick',-7,w('klingelt')+.9); k('fett',-9,w('Hinter')+.4,d=1.9,h=1.05,aus=.3)
# 5 Feuer
k('stoss',0,fl-.1,vorn=1); k('sturm',-3,fl-.05); k('bass',-7,fl); k('mannschrei',-2,fl+.72); k('mannschrei2',-4,w('Balkon')-.35)
k('sirene2',-6,w('unten')+.1,fern=.6); k('sirene2',-5,w('Feuerwehr')+.1,fern=.3); k('loeschwagen',-4,w('Ecke')-1.0,d=2.8,aus=.5); k('sirene2',-5,w('Ecke')-.3)
# 6 Kein Weg
for i in range(4): k('schritte',-5,w('Jule',2)-.02+i*.24 if w('Jule',2)>30 else 33.8+i*.24,art='stein',seed=i)
k('metall',-10,w('Hydranten',2)); k('wusch',-4,w('Drüber')); k('glibber',-5,w('knickt'),art='druck',d=.7); k('wusch',-4,w('Drunter')); k('falsch',-5,[t for t,x in W if x=='nicht' and t>w('Passt')][0]+.02)
# 7 Die zwei Schlaege: Anstieg, Stille, Treffer, eingefrorene Zeit
k('anstieg',-6,k1-1.42,aus=.03); k('wusch',-4,k1-.12); glas(k1,4); k('bass',-1,k1,vorn=1); k('glitzer',-9,k1+.25,d=1.0)
k('wusch',-3,k2-.13); glas(k2,4,1); k('metall',-8,k2+.02); k('bass',-4,k2)
s1=[t for t,x in W if x=='schlauch' and t>k2][0]-.28
k('wusch',-2,s1+.05,h=.8); k('seil',-4,s1+.2,d=2.1); k('metall',-5,wm-.72); k('klick',-6,wm-.5); k('prall',-2,wm-.25,d=1.3,aus=.2); k('einschlag',-4,wm+.2,art='tief')
# 8 Wasser
k('strahl',-2,sp,d=ob-sp,aus=.25); k('gurgel',-5,sp+.9,d=2); k('platschen',-4,sp+.75); k('schwapp',-3,w('weiße')-.05); k('strahl',0,ob,d=aus-ob+.35,aus=.3,seed=1); k('zisch',-3,ob+.55,d=2.0,aus=.8); k('platschen',-3,ob+.45)
# 9 Wahrheit, Amerika
k('ding',-8,w('erfunden')+.1); k('wusch',-4,am+.05); k('hupe',-11,am+.5,fern=.6); k('zisch',-15,am+.2,d=2.4); wi=w('wirklich')-.05; k('luftholen',-5,wi-.55,d=.5); k('stempel',-5,wi+.44); k('platschen',-7,wi+.47)
# 10 Danke
k('wusch',-4,mk-.05); k('tropf',-3,mk+.55); k('tropf',-5,mk+1.5,seed=1); k('schluchzer',-4,w('flüstert')+.5); k('rascheln',-6,w('Jule',3)-.02 if sum(x=='jule' for _,x in W)>2 else 64.8); k('papier',-4,w('klebt')+.15); k('wusch',-7,w('Scheibe',3)-.1,h=1.3); k('boing',-7,w('Scheibe',3)+.35)
k('band',0,w('Rahmen')-.1,vorn=1); k('stempel',-2,w('Rahmen')+.05,vorn=1); k('bumm',-2,w('Strafzettel')+.72,vorn=1); k('tropf',-4,E-.45)
json.dump(L,open('../src/hydrant.ton.json','w'),ensure_ascii=False,indent=0); print(len(L),'Klaenge')
sys.argv=['mischen.py','hydrant','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='hydrant.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda s: float(r.split(s)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.8,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_z.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_z.wav','-c:a','aac','-b:a','224k','tmp_z.m4a'],check=True); i,p=miss('tmp_z.m4a')
    if p<=-1.0: break
os.replace('tmp_z.wav',M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
