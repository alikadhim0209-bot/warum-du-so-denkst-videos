"""Ton der Folge gartenstuhl: schreibt ../src/gartenstuhl.ton.json aus den Wortzeiten, mischt und begrenzt (auch der AAC-Ton hoechstens -1 dBTP).
Statt "neue_folge.sh gartenstuhl ton" in arbeit/gartenstuhl/ton: python3 gartenstuhl_ton.py
Zusaetzliche ElevenLabs-Geraeusche liegen in zusatz/ (aus Claude-AI zentrale/sounds, Namen im KAMERAPLAN). Der Ordner kommt NICHT ins Repo."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
F=os.path.relpath(H+'/zusatz',SA.O)+'/'
for n,f,a,b in [('knall','alltag-ballonknall',0,0.5),
 ('funk2','alltag-funk',0,1.0),('knabbert','alltag-hund_knabbert',.1,2.9),('schnuppert','alltag-hund_schnuppert',.15,1.6),('fiept','alltag-hund_fiept',.45,1.15),('seil','alltag-seil_spannt',.1,2.9),('seil2','effekt-seil_ziehen',.1,2.6),('flattert','alltag-waesche_flattert',0,1.3),('surrt','effekt-haspel_surrt',0,2.8),('sirrt','effekt-schnur_sirrt',0,5.8),('flug','effekt-ueberflug',0,3.3),
 ('riss','effekt-schnur_reisst_fels',.7,2.2),('faser','alltag-naht_reissen',0,.5),('klatsch','alltag-handtuch_klatsch',.085,.46),('gummi1','alltag-luftballon_quietscht_1',0,.9),('gummi2','alltag-luftballon_quietscht_2',0,.9),('mhm','mensch-mann_mhm',0,.6),('jubelt','mensch-familie_jubelt',0,3.2),
 ('anstieg','reel-metall_anstieg',1.2,2.95),('bass','reel-bass_einschlag',.4,2.4),('bumm','reel-bumm_witz',0,1.4),('falsch','reel-falsch',0,.62),('achtung','reel-aufmerksamkeit_ruf',0,.9),
 ('r_kabine','raum-flugzeug_kabine',0,9.8),('r_moewen','raum-meer_moewen',0,29),('r_sturm','raum-sturmwind',0,11.8),('r_wind','effekt-wind',.5,19.5),('r_voegel','raum-voegel_garten',0,20),('r_menge','raum-menge_murmelt',0,10),
 ('m_schleich','musik-schleich',0,28),('m_verspielt','musik-verspielt_1',0,30),('m_spannung','musik-spannung_1',0,30),('m_froh','musik-froehlich_ukulele',0,29.9),('m_warm','musik-warm_1',0,30)]:
    SA.T[n]=[((F if os.path.exists('zusatz/'+f+'.mp3') else '')+f,a,b)]
SA.BETT.update({'r_kabine','r_moewen','r_sturm','r_wind','r_voegel','r_menge'})
Z=json.load(open('../src/gartenstuhl.zeit.json')); E=Z['dauer']; r=lambda s:''.join(c for c in s.lower() if c.isalnum()); W=[(r(x['w']),x['t']) for x in Z['woerter']]; L=[]
def w(s,n=1):
    q=[r(x) for x in s.split()]; return [W[i][1] for i in range(len(W)) if [a for a,_ in W[i:i+len(q)]]==q][n-1]
def k(name,laut,t,d=None,art=None,h=None,**o):
    e={'name':name,'laut':laut,'t':round(max(0,t),3)}; op={}
    if d: e['dauer']=round(d,3)
    if art: op['art']=art
    if h: op['hoehe']=h
    if op: e['optionen']=op
    e.update(o); L.append(e)
def b(name,von,bis,laut,**o): e={'name':name,'von':round(von,3),'bis':round(bis,3),'laut':laut}; e.update(o); L.append(e)
def m(name,von,bis,laut,**o): k(name,laut,von,d=bis-von,**o)
def geht(von,bis,laut,takt=.42):
    i=0; t=von
    while t<bis: k('schritte',laut+(i%3),t,seed=i); i+=1; t+=takt
pi=w('ein Mann')-.4; we=w('In fünf'); br=w('Mit einem'); za=w('Zwei Stunden'); z2=w('Horst will')+.62; ta=w('Zehn Meter'); me=w('Mehr nicht'); bi=w('Also bindet'); ze=w('Zehn',2); zw=w('Zwanzig'); al=w('Zweiundvierzig'); ig=w('Inge schaut'); kl=w('Klar'); sl=w('Nur ein'); ei=w('Ein einziges'); da=w('Und genau')+.3; zk=w('Zack')+.02; dach=w('Dach'); tu=w('Kirchturm'); vo=w('Vögeln'); pa=w('Seine Pantoffeln'); ob=w('Oben ist'); wa=w('Was würdest'); ho=w('Horst isst'); di=w('Dann nimmt'); gr=w('Grillgabel'); p1=w('Peng')+.04; p2=w('Peng',2)+.04; ab=w('Es geht'); ru=w('Da rutscht'); ga=w('Gabel aus'); am=w('In Amerika'); ja=w('1982'); uh=w('Und Horst'); s2=w('sinkt',2); pl=w('platsch')+.04; gh=w('Genau hinter'); po=w('Die Polizei') if [1 for a,_ in W if a=='polizei'] else gh+3; fe=w('Fernsehen'); wr=w('Warum'); ue=w('Horst überlegt'); na=w('Na ja'); mk=w('Man kann'); rs=w('rumsitzen')
# Betten je Ort
b('r_wind',0,pi,-20); b('r_kabine',pi,we,-18); b('r_wind',we,za-.05,-20,seed=1); b('r_voegel',za-.05,zk,-19); b('r_sturm',zk,ob,-16); b('r_wind',ob-.1,di,-17,seed=2); b('r_wind',di,ab,-20,seed=1); b('r_sturm',ab,am-.05,-16,seed=1); b('r_moewen',am-.05,ja-.1,-16); b('r_voegel',ja-.1,uh-.05,-20,seed=1); b('r_wind',uh-.05,pl,-18); b('r_voegel',pl,E,-19,seed=2); b('r_menge',gh,ue,-21)
# Musik: Ukulele, Spannung bis zum Seil, Stille ganz oben, verspielt, warm, Ukulele
m('m_schleich',.3,za-.1,-19,aus=.1); m('m_verspielt',za-.1,da,-19,ein=.1,aus=.2); m('m_spannung',da-.1,zk-.05,-16,ein=.1,aus=.05); m('m_froh',zk+.3,pa+.2,-17,ein=.15,aus=.5); m('m_verspielt',gr-.1,am-.1,-19,ein=.3,aus=.1,seed=1); m('m_warm',am-.1,uh-.1,-18,ein=.2,aus=.1); m('m_schleich',uh-.1,pl-.1,-18,aus=.05,seed=1); m('m_froh',gh-.1,wr-.05,-19,ein=.1,aus=.1,seed=1); m('m_froh',mk-.05,E-.05,-18,ein=.1,aus=.08,seed=2)
# 1 Haken im Himmel
k('achtung',-8,0,vorn=1); k('flug',-10,.05,d=2.0); k('gummi1',-8,.9); k('funk2',-4,pi-.05,vorn=1); k('mhm',-5,w('Gartenstuhl')+.55); k('wusch',-6,we-.1); k('flattert',-8,we+.4); k('kauen',-1,w('Käsebrot')+.35,d=.6,vorn=1)
# 2 Zaun und Plan
k('wusch',-5,za-.1); 
for t in (za+.42,za+1.18): k('rascheln',-5,t-.1,d=.3); k('schritte',0,t+.56,vorn=1); k('stuhl',-9,t+.5,d=.4)
k('platschen',-4,za+.12,vorn=1); k('platschen',-3,za+1.17,seed=1,vorn=1)
for i,t in enumerate((z2+.06,z2+.64,z2+1.2)): k('wusch',-9,t-.03,d=.35,h=1+.1*i); k('platschen',-3+i,t+.48,seed=i%2,vorn=1)
k('kichern',-4,z2+.62,vorn=1); k('kichern',-3,z2+1.35,h=.85,vorn=1)
k('malen',-3,ta-.05,d=.8,vorn=1); k('plopp',-4,w('ein Käsebrot')+.1); k('malen',-4,w('wieder runter'),d=.55,seed=1); k('bumm',-7,me+.05)
# 3 Ballons
k('wusch',-6,bi-.1); k('zischen',-5,bi+.02,d=1.15,vorn=1); k('gummi2',-3,bi+1.2,vorn=1); k('flattert',-7,bi+1.5)
for i in range(6): k('plopp',-3+i*.3,ze+.02+i*.05,h=.9+.04*i,vorn=1)
for i in range(0,10,2): k('plopp',-4+i*.2,zw+i*.05,h=1.05+.04*i,seed=i%2)
for i in range(0,22,3): k('plopp',-4+i*.1,al+i*.036,h=1.25+.03*i,seed=i%2)
k('gummi1',-4,al+.75); k('stuhl',-2,al+.55,vorn=1); k('seil2',-5,al+.6,d=.8); k('oma_hm',-3,ig+.35); k('loeffel',-7,w('Bist du')-.05)
k('wusch',-7,kl-.08); k('glitzer',-11,kl+.2,d=.6); k('seil',-2,sl,d=2.2,vorn=1); k('schnuppert',-3,ei+.05,d=.9)
# 4 Der Dackel
k('knabbert',1,da,d=zk-da-.1,vorn=1)
for i in range(6): k('faser',-5+i*.9,da+.22+i*.2,h=1+.05*i,d=.25)
k('anstieg',-7,zk-1.5,d=1.5,aus=.04)
k('riss',3,zk-.03,d=1.0,vorn=1); k('bass',-4,zk); k('wusch',0,zk+.02,d=.9); k('fiept',-4,zk+.7); k('schreck',-2,zk+.25,vorn=1)
k('wusch',-5,dach-.1); k('kirchenglocke',-4,tu-.05,d=1.6,aus=.4); k('wusch',-6,tu+.5); k('r_moewen',-4,vo-.35,d=1.3,aus=.3); k('flattert',-5,vo-.2); k('flattert',-6,vo+.3,h=1.1); k('plopp',-3,pa+.02,h=.9,vorn=1); k('sturzpfeifen',-10,pa+.75,d=1.0)
# 5 ganz oben: nur Wind, Schnuere, ein kalter Bissen
k('sirrt',-13,ob+.3,d=ho-ob,aus=.8); k('stuhl',-11,wa+.5,d=.6); k('knirschen',1,ho+.43,d=.4,vorn=1); k('knirschen',-3,ho+.55,d=.3,h=1.3,seed=1,vorn=1); k('kauen',0,ho+.78,d=.9,vorn=1)
# 6 Gabel, Peng, Peng
k('ding',-9,gr,h=1.3,d=.6)
for i,t in enumerate((p1,p2)): k('knall',3,t,h=1-.07*i,vorn=1); k('einschlag',-9,t,art='tief'); k('stuhl',-3,t+.12,d=.5,vorn=1); k('gummi2',-7,t+.2,h=1.2)
k('mhm',-4,p1+.55); k('wusch',-2,ab-.05,d=1.0); k('sturzpfeifen',-11,ab+.1,d=1.0); k('abstellen',-3,ru+.15); k('schreck',0,ru+.8,vorn=1); [k('plopp',-2-i*.4,ab+.18+i*.1,h=1.2+.05*(i%5),seed=i%2) for i in range(0,17,2)]; [k('knall',-5-i%2,ab+.18+i*.34,h=1.08+.05*i) for i in range(5)]; k('wusch',-4,ga); k('sturzpfeifen',-5,ga+.15,d=.8)
# 7 Amerika, Ausschnitt
k('wusch',-6,am-.1); k('jubelt',-7,am+.3,d=2.4,aus=.5); k('flattert',-3,ja-.1,d=.65,vorn=1); k('papier',0,ja+.5,vorn=1); k('mhm',-7,ja+1.3); k('stuhl',-7,uh-1.0)
# 8 sinkt, sinkt, platsch
k('sturzpfeifen',-8,uh+.2,d=1.1,h=.8); k('stuhl',-5,s2); k('oma_schreck',-6,pl-.35); k('platschen',4,pl,vorn=1); k('platschen',2,pl+.08,seed=1,h=.8,vorn=1); k('bass',-3,pl); k('tropfen',-6,pl+.95); k('tropfen',-7,pl+1.3,seed=1)
k('oma_hm',-6,gh+1.2); k('kichern',-9,w('Nachbarn')+.2); k('sirene',-7,po-.1,d=1.2); geht(po,fe+.9,-1,.13); k('rascheln',-4,fe+.1,d=.4); k('schreck',-4,fe+.14,h=1.1); k('kameraverschluss',-5,fe+.1); k('kameraverschluss',-6,fe+.45)
k('wusch',-8,wr-.08); k('tropfen',-8,wr+.9); k('tropfen',-4,ue+.35,vorn=1); k('plopp',-9,na-.05,h=.8); k('gummi1',-8,mk+.3); k('bumm',-4,rs+.55,vorn=1); k('kameraverschluss',-7,rs+.5)
json.dump(L,open('../src/gartenstuhl.ton.json','w'),ensure_ascii=False,indent=0); print(len(L),'Klaenge')
sys.argv=['mischen.py','gartenstuhl','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='gartenstuhl.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda s: float(r.split(s)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.8,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'volume=0.8dB,aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_z.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_z.wav','-c:a','aac','-b:a','224k','tmp_z.m4a'],check=True); i,p=miss('tmp_z.m4a')
    if p<=-1.0: break
os.replace('tmp_z.wav',M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
