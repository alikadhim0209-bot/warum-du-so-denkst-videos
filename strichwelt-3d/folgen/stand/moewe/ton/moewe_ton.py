"""Ton der Folge moewe: schreibt ../src/moewe.ton.json aus den Wortzeiten, mischt und begrenzt (auch der AAC-Ton hoechstens -1 dBTP).
Statt "neue_folge.sh moewe ton" in arbeit/moewe/ton: python3 moewe_ton.py
Zusaetzliche ElevenLabs-Geraeusche liegen in zusatz/ (aus Claude-AI zentrale/sounds, Namen im KAMERAPLAN). Der Ordner kommt NICHT ins Repo."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
F=os.path.relpath(H+'/zusatz',SA.O)+'/'
for n,f,a,b in [('schrei','alltag-moewe_schrei',0.19,0.8),('fuss','alltag-moewe_fuesse',1.99,2.22),
 ('meer','raum-meer_moewen',0,29.5),('moewenruf','raum-meer_moewen',19.45,20.75),('moewenruf2','raum-meer_moewen',21.3,21.95),('fluegel','alltag-papagei_fluegel',.95,3.0),('flap','effekt-flap',.6,1.75),('aufspann','effekt-fallschirm_auf',0,1.2),('umklapp','alltag-schirm_umgeklappt',0,1.0),
 ('scheppern','effekt-metal',.15,.9),('kettenhemd','effekt-kette',.15,1.3),('blech','effekt-blech_durchstossen',0,1.4),('riegel','effekt-eisenriegel_1',.4,1.1),('ruestschritt','alltag-schuh_metallstufe',0,.7),('klonk','alltag-hand_nasses_blech',0,.9),
 ('schnapp','monster-zaehne_schnappen',0,.3),('mampf','effekt-munch',.4,1.6),('plopp2','effekt-plopp',0,.5),('watschel','alltag-schritte_barfuss',.38,.62),('watschel2','alltag-schritte_barfuss',.78,1.02),('brise','effekt-wind',0,19.5),('flattern','alltag-waesche_flattert',0,1.4),('uhr','alltag-uhr_tickt',0,4),
 ('applausm','mensch-applaus_menge',0,3),('jubel','mensch-jubel_mann',0,1.45),('menge_o','mensch-klasse_erschrickt',.4,1.3),('stoehnt','mensch-menge_stoehnt',0,2.4),('mannschrei','mensch-erschrecken_mann',0,.55),('mannschrei2','mensch-erschrecken_mann_2',0,.45),('mannschrei3','mensch-erschrecken_mann_3',0,.4),('mhm','mensch-mann_mhm',0,.65),('uff','mensch-aufatmen_mann',0,.9),('mannlacht','mensch-mann_lacht_tief',.45,1.6),
 ('bumm','reel-bumm_witz',0,1.4),('bass','reel-bass_einschlag',.45,2.4),('falsch','reel-falsch',0,.62),
 ('m_frech','musik-froehlich_ukulele',0,29.5),('m_spiel','musik-verspielt_1',0,29.5),('m_western','musik-spannung_2',0,29.5),('m_schleich','musik-schleich',0,27.5),('wirbel','musik-trommelwirbel_stopp',0,3.5)]:
    SA.T[n]=[(F+f,a,b)]
SA.BETT.update({'meer','brise'})
Z=json.load(open('../src/moewe.zeit.json')); E=Z['dauer']; L=[]
def w(s,x,i=1): return [q['t'] for q in Z['woerter'] if q['s']==s and q['w'].strip('.,!?:„“"').lower()==x.lower()][i-1]
def k(name,laut,t,d=None,art=None,h=None,**o):
    e={'name':name,'laut':laut,'t':round(max(0,t),3)}; op={}
    if d: e['dauer']=round(d,3)
    if art: op['art']=art
    if h: op['hoehe']=h
    if op: e['optionen']=op
    e.update(o); L.append(e)
def wisch(l,t): k('wusch',l,t,h=1.3)
def b(name,von,bis,laut,**o): L.append({'name':name,'von':round(von,3),'bis':round(bis,3),'laut':laut,**o})
def m(name,von,bis,laut,**o): k(name,laut,von,d=bis-von,**o)
s2=w(2,'ralf'); s3=w(3,'da'); s4=w(4,'gerda'); s6=w(6,'zehn'); um=w(6,'um'); zf=w(6,'zu'); en=w(7,'in')-.05; zu=w(7,'länger')+.42; kl=w(8,'klappt'); tz=E-.45
# Betten: Strand, im Duell leiser und mehr Wind, England mit Wind und Regenluft
b('meer',0,s4,-19); b('brise',s4,en,-19); b('meer',s4,en,-25,seed=2); b('brise',en,zu,-15,seed=3); b('meer',en,zu,-22,seed=4); b('meer',zu,E,-19,seed=5)
b('gemurmel',s2,s3,-27)
# Musik
m('m_frech',.45,s2-.05,-20,aus=.25); m('m_spiel',s2,s3-.1,-19,aus=.25); m('m_western',s4,w(6,'und')-.25,-17,ein=.5,aus=.12); m('m_frech',zf-.4,en+.05,-17,aus=.25,seed=1); m('m_spiel',en,zu,-21,aus=.2,seed=1); m('m_frech',kl-.35,w(8,'nur')+.05,-17,aus=.1,seed=2); m('m_schleich',w(8,'nur')+.15,tz-.55,-18,ein=.3,aus=.05)
# 1 Haken: Zack
k('wusch',-2,.0); k('schnapp',0,0,vorn=1); k('rascheln',-7,.03,d=.3); k('flap',-2,.32,vorn=1); k('bass',-7,.3); k('mannschrei',-1,.72,vorn=1); k('schrei',-3,1.75,vorn=1); k('schrei',-7,2.4,h=1.1); k('fluegel',-8,1.3,d=1.6); k('wusch',-6,2.95); k('fluegel',-10,3.3,d=1.1); k('wusch',-5,4.35); k('moewenruf2',-7,5.35); k('boing',-9,w(0,'opa')+.02); k('mhm',-6,w(0,'nichts')+.25)
# 2 Nest: drei Broetchen, Eis, Peruecke
k('wusch',-5,w(1,'gerda')-.08); d=w(1,'drei')+.05
for i in range(3): q=w(1,('erbeutet','drei','fischbrötchen')[i])+.04; k('plopp2',-3,q,h=1+.12*i); k('abstellen',-12,q+.02,d=.3)
k('glibber',-4,w(1,'eis')-.02,d=.4); k('moewenruf2',-7,w(1,'heute')+.25,seed=1); k('mannschrei2',-3,w(1,'perücke')-.05,vorn=1); k('falsch',-9,w(1,'perücke')+.35)
# 3 Schirm, Ritter, Visier
k('bumm',-5,w(2,'genug')-.05); k('aufspann',-2,w(2,'mit')-.05,vorn=1); k('fluegel',-6,w(2,'gerda')-.1,d=1.1); k('umklapp',-3,w(2,'schirm')-.12,vorn=1); k('wusch',-4,w(2,'schirm')+.02); k('mannschrei3',-5,w(2,'schirm')+.3)
r=w(2,'als')-.5; k('kettenhemd',-3,r)
for i in range(5): k('ruestschritt',-3,r+.1+i*.27,seed=i); k('scheppern',-7,r+.16+i*.27,h=1+.05*(i%3))
k('fluegel',-7,w(2,'gerda',2)-.05,d=.9); k('schnapp',-1,w(2,'pommes')-.05,vorn=1); k('klonk',-3,w(2,'visier')-.12,vorn=1); k('blech',-4,w(2,'visier')+.02); k('scheppern',-6,w(2,'visier')+.32,h=.85)
# 4 Heinz setzt sich
k('wusch',-6,s3-.05); k('uff',-4,w(3,'heinz')+.05,vorn=1); k('knarzen',-8,w(3,'heinz')+.02,d=.6); k('menge_o',-4,w(3,'bank')+.02,vorn=1); k('abstellen',-3,w(3,'pommes')-.35); k('papier',-8,w(3,'pommes')-.3); k('ding',-10,w(3,'offen')-.05); k('bumm',-8,w(3,'verrückt')+.35)
# 5 Western
k('fluegel',-3,s4-.15,d=.9,vorn=1); k('fuss',0,w(4,'landet')+.1,vorn=1)
for t in (w(4,'schritt'),w(4,'schritt',2)): k('fuss',2,t+.1,vorn=1); k('einschlag',-12,t+.1,art='tief')
k('rad_rollt',-9,w(4,'noch')-.3,d=1.5); k('boing',-13,w(4,'noch')+.1,h=.8); k('bass',-9,w(4,'der')-.03)
# 6 Blickduell
k('einschlag',-8,w(5,'gerda')-.05,art='tief'); wisch(-6,w(5,'guckt')-.02); k('rascheln',-5,w(5,'putzt'),d=1.2); k('plopp2',-9,w(5,'federn')+.3,h=1.4); wisch(-5,w(5,'guckt',2)+.12); k('moewenruf2',-10,w(5,'hin')+.1); k('bass',-8,w(5,'er')-.04); k('uhr',-5,s6-.15,d=w(6,'sekunden',2)+.5-s6,vorn=1)
k('ding',-9,s6); k('ding',-9,w(6,'zwanzig'),h=1.12); k('luftholen',-2,w(6,'ganze')-.1,d=.8,vorn=1); k('luftholen',-5,w(6,'strand'),d=.6,seed=1)
k('flattern',-9,w(6,'an')+.3); wisch(-7,w(6,'dreht')); 
for i in range(9):
    t=um+.25+i*.28
    if t<en-.15: k('fuss',-2,t,h=1 if i%2 else 1.1,vorn=1)
k('moewenruf2',-8,um+.15,h=.85); k('applausm',-4,zf-.42,d=en-zf+.5,aus=.25); k('jubel',-3,zf-.3,d=max(.5,en-zf+.3)); k('motor',-26,w(6,'und')-.1,d=en-w(6,'und'),art='alt')
# 7 England
k('wusch',-4,en-.05); k('klick',-3,en+.35,vorn=1); k('uhr',-9,en+.5,d=3.2); k('ding',-5,w(7,'einundzwanzig')+.08,vorn=1); k('schnapp',-1,w(7,'länger')-.16,vorn=1); k('fluegel',-4,w(7,'länger')-.05,d=.55); k('wusch',-4,zu-.04); k('mampf',-5,zu+.35)
# 8 Ralf, Mann
k('papier',-7,w(8,'ralf')); k('bass',-9,w(8,'er')-.05); k('metall',-15,w(8,'starrt'),d=.3); k('fuss',-2,w(8,'ganz')+.35); k('fuss',-2,w(8,'fest')+.1,h=.92); k('jubel',-2,w(8,'und')+.1,vorn=1); k('tada',-11,kl)
k('wirbel',-17,w(8,'nur')+.7,d=1.5,aus=.1); k('bumm',-4,w(8,'mann')+.1); k('bass',-5,w(8,'der')-.08); k('einschlag',-7,w(8,'der')-.08,art='tief'); k('schrei',-9,w(8,'sitzt'),h=.8)
k('wirbel',-12,tz-1.3,d=1.15,aus=.02); k('wusch',-2,tz-.15); k('schnapp',0,tz-.02,vorn=1); k('flap',-2,tz+.04,vorn=1); k('bass',-7,tz)
json.dump(L,open('../src/moewe.ton.json','w'),ensure_ascii=False,indent=0); print(len(L),'Klaenge')
if '--nur' in sys.argv: sys.exit()
sys.argv=['mischen.py','moewe','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='moewe.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda s: float(r.split(s)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.5,-1.65,-1.8,-2.0,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'volume=0.5dB,aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_z.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_z.wav','-c:a','aac','-b:a','224k','tmp_z.m4a'],check=True); i,p=miss('tmp_z.m4a')
    if p<=-1.0: break
os.replace('tmp_z.wav',M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
