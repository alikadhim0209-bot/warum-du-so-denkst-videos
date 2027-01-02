"""Ton der Folge bushund: schreibt ../src/bushund.ton.json aus den Wortzeiten, mischt und begrenzt (auch der AAC-Ton hoechstens -1 dBTP).
Statt "neue_folge.sh bushund ton" in arbeit/bushund/ton: python3 bushund_ton.py
Zusaetzliche ElevenLabs-Geraeusche liegen in zusatz/ (aus Claude-AI zentrale/sounds, Namen im KAMERAPLAN). Der Ordner kommt NICHT ins Repo."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
F=os.path.relpath(H+'/zusatz',SA.O)+'/'
for n,f,a,b in [('pfoten','alltag-hundekrallen',0.48,2.95),('tuete','alltag-papiertuete_leer',0.04,1.75),('hechelt','alltag-hund_hechelt',0.3,3.6),('kindseufzt','alltag-kind_seufzt',0.2,1.1),('senkt','alltag-bus_senkt_sich',0,2.3),
 ('bustuer','alltag-bus_tuer',0,2.0),('anfahren','alltag-bus_faehrt_an',0,5.0),('bremst','alltag-bremsen',0,4.0),('luft','effekt-luftbremse',0,1.5),('wischt','alltag-scheibenwischer',0,4.0),('fiept','alltag-hund_fiept',.45,1.15),('leckt','alltag-hund_leckt',.3,1.2),('rute','alltag-hund_rute',0,4.0),('schnuppert','alltag-hund_schnuppert',.15,2.0),('knabbert','alltag-hund_knabbert',0,2.0),
 ('patsch','alltag-schritte_nass',0,1.2),('druck','alltag-knopf_gross',.44,.75),('haltgong','effekt-ding',0,1.4),('hebel','alltag-hebelschalter',0,.9),('karte','alltag-papier_leicht',0,.7),('jacke1','alltag-stoff_jacke',.05,1.0),('jacke2','alltag-stoff_jacke_2',.05,1.0),('wolle','alltag-stoff_wolle',.05,1.3),('tickt','alltag-uhr_tickt',0,4),('pfuetze','alltag-auto_nass_vorbei',0,3.0),('walze','alltag-waschmaschine',0,8),('schaum','alltag-schaum',0,1.1),('bark2','effekt-bark',0,.4),('miau','alltag-katze_miaut',0,1.0),('motoraus','effekt-motor_aus',0,3.0),('rutscht','alltag-socken_rutschen',0,.5),
 ('dreht','mensch-menge_dreht',0,3.0),('frauhm','mensch-frau_hm',0,.6),('mhm','mensch-mann_mhm',0,.6),('schreck2','mensch-erschrecken_mann_2',0,.43),('schreck3','mensch-erschrecken_mann_3',0,.4),('schnaubt','mensch-schnauben_wut',0,.5),('gaehnt2','mensch-gaehnen_mann_2',.4,1.1),('omalacht','mensch-lachen_leise_oma',0,1.5),('brummlacht','mensch-lachen_leise_mann_2',0,1.45),('schnieft','mensch-kind_schnieft',0,2.0),('geruehrt','mensch-atem_geruehrt',.05,2.0),('atmetauf','mensch-aufatmen_mann',0,.88),('seufzt','mensch-seufzer_frau',.05,.9),('herzschlag','mensch-herzschlag_handy',.15,11.8),('pfeift','mensch-pfeifen_melodie',0,4.0),('kichert','mensch-baby_kichert_1',0,2.0),
 ('anstieg','reel-metall_anstieg',1.2,2.95),('bass','reel-bass_einschlag',.4,2.4),('falsch','reel-falsch',0,.62),('achtung','reel-aufmerksamkeit_ruf',0,.9),
 ('r_bus','raum-bus_innen',0,15),('r_regen','raum-regen_offen',0,8),('r_regen2','raum-regen_draussen',0,20),('r_stadt','raum-einkaufsstrasse',0,24.5),('r_voegel','raum-voegel_garten',0,20),
 ('m_spiel','musik-verspielt_1',0,30),('m_spiel2','musik-verspielt_2',0,30),('m_schleich','musik-schleich',0,28),('m_warm','musik-warm_1',0,30),('m_warm2','musik-warm_2',1.8,30),('m_traurig','musik-traurig_1',0,30),('m_froh','musik-froehlich_ukulele',0,29.9)]:
    SA.T[n]=[(F+f,a,b)]
SA.BETT.update({'r_bus','r_regen','r_regen2','r_stadt','r_voegel'})
Z=json.load(open('../src/bushund.zeit.json')); E=Z['dauer']; r=lambda s:''.join(c for c in s.lower() if c.isalnum()); W=[(r(x['w']),x['t']) for x in Z['woerter']]; L=[]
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
ga=w('Ganz allein'); sm=w('schau mal'); hae=w('hängt'); mk=w('Monatskarte'); nf=w('Der neue'); sf=w('schimpft'); gz=w('Der ganze'); dr=w('dreht'); dk=w('Das ist'); df=w('Der fährt'); je=w('Jeden'); vi=w('Vier'); ks=w('Kalle schaut'); we=w('weiß'); hg=w('Herr Brumm glaubt'); el=w('Er fährt extra langsam'); eu=w('Er fährt extra',2); kt=w('Kalle steigt trotzdem'); nz=w('Nach zwei'); wa=w('wartet'); nv=w('Nach vier'); le=w('Leckerli'); sa=w('Sag es'); dn=w('Dann kommt'); pa=w('Der Park'); tu=w('Tür'); sn=w('Er schaut Herrn'); nh=w('Nächste'); n1=w('Nichts'); ne=w('Noch eine'); n2=w('Nichts',2); en=w('Endstation'); ng=w('Nur ganz'); ej=w('Ein kleiner'); em=w('Emil hat'); kh=w('Keiner hat'); nk=w('Nur Kalle'); lg=w('legt'); be=w('bleibt'); hm=w('Herr Brumm macht'); wi=w('wieder an')-.24; lr=w('Letzte Runde')-.29; nu=w('Nur für')-.29; se=w('In Seattle')+.17; mo=w('Am nächsten'); uh=w('Und hinter'); jm=w('Jeder mit'); hb=w('Herr Brumm braucht')
# Betten: im Bus, Regen ab Donnerstag durchgehend, am Morgen Voegel
b('r_stadt',0,je-.1,-24); b('r_bus',je-.1,kt-.1,-19); b('r_stadt',kt-.1,dn-.1,-22,seed=1); b('r_regen2',dn-.1,sn-.35,-17); b('r_regen',sn-.35,nh-.1,-20); b('r_regen2',nh-.1,mo-.1,-20,seed=2); b('r_bus',se-.1,mo-.1,-20,seed=1); b('r_voegel',mo-.1,E,-20)
# Musik: verspielt, schleichend, warm, im staerksten Moment KEINE, traurig leise, warm, froh
m('m_spiel',.3,gz-.1,-19,aus=.1); m('m_schleich',gz-.05,dk-.05,-19,aus=.1); m('m_spiel',dk,hg-.1,-20,ein=.1,aus=.25,seed=1); m('m_schleich',hg-.05,kt-.05,-18,ein=.1,aus=.2,seed=1); m('m_warm',nz-.1,dn-.1,-19,ein=.3,aus=.3); m('m_traurig',en,kh-.1,-22,ein=.8,aus=.5); m('m_warm2',nk-.1,wi-.3,-20,ein=.8,aus=.3); m('m_warm',lr,se-.05,-18,ein=.1,aus=.3,seed=1); m('m_warm2',se+.1,mo-.1,-21,ein=.3,aus=.3,seed=1); m('m_froh',mo,E-.05,-18,ein=.05,aus=.08)
# 1 Haken: Pfoten auf der Stufe, der Hund steigt ein
k('achtung',-9,0,vorn=1); k('bustuer',-7,.0,d=1.2); k('pfoten',-3,.1,d=1.3,vorn=1); k('karte',-8,.7); k('schreck3',-3,w('steigt')+.25); k('rutscht',-5,ga-.1); k('boing',-9,ga+.3); k('wusch',-6,sm-.1); k('mhm',-5,sm+.12,h=.95); k('karte',-3,hae-.05); k('karte',-5,hae+.32,h=1.1); k('glitzer',-7,mk,d=.9); k('haltgong',-10,mk+.05); k('fiept',-5,mk+.5)
# 2 Alle kennen ihn
k('wusch',-5,nf-.12); k('schnaubt',-3,nf+.25,vorn=1); k('schnaubt',-4,sf-.05,h=.92); k('wusch',-7,sf+.3,h=1.2); k('jacke1',-5,sf+.33); k('dreht',0,dr-.35,d=1.3,vorn=1); k('boing',-10,dr+.1,h=.8); k('tickt',-8,dr+.35,d=.5); k('omalacht',-4,dk+.5,vorn=1); k('rute',-8,dk+.1,d=1.3); k('falsch',-8,df+.4); k('schreck2',-5,df+.5); k('leckt',-5,df+.1)
# 3 Jeden Morgen: vier Halte, vier Toene, jeder hoeher
k('anfahren',-5,je-.08,d=1.6)
tv=vi-.39; dt=(we-.35-tv)/4
for i in range(4): t=tv+i*dt; k('haltgong',-7+i*.5,t+.02,d=.4,h=.9+.1*i); k('wusch',-5,t+dt*.78,h=1+.06*i)
k('pfoten',-6,tv+.05,d=.7,h=.7); k('schreck2',-4,tv+.15,h=1.1); k('plopp',-4,tv+dt+.3); k('falsch',-9,tv+dt+.55); k('leckt',-6,tv+dt+.35,d=.4); k('wusch',-4,tv+2*dt+.15,h=1.3); k('schreck3',-5,tv+2*dt+.28); k('miau',-2,tv+3*dt+.2,vorn=1); k('fiept',-8,tv+3*dt+.45)
k('druck',1,we-.35+.6,vorn=1); k('haltgong',-3,we-.35+.68,vorn=1); k('bremst',-11,we+.3,d=.9); k('rute',-7,we+.6,d=.5)
# 4 Herr Brumm prueft ihn
k('wusch',-6,hg-.1); k('mhm',-5,hg+.62,h=.9); k('anfahren',-10,el-.1,d=1.4,h=.8); k('tickt',-5,el,d=1.3); k('pfeift',-7,el+.1,d=1.2); k('walze',-3,eu-.1,d=1.45); k('schaum',-2,eu); k('wasserstrahl',-6,eu,d=1.3); k('bustuer',-5,kt-.15,d=1.0); k('pfoten',-2,kt+.25,d=.35); k('aufprall',-10,kt+.6,art='dumpf',d=.3); k('pfoten',-3,kt+.85,d=1.0); k('schreck2',-4,kt+.62)
# 5 Warten und Leckerli
k('wusch',-6,nz-.1); k('tickt',-4,nz+.05,d=.9); k('atmetauf',-4,wa+.35); k('hechelt',-7,wa+.5,d=1.5,aus=.3); k('pfoten',-3,wa+.3,d=1.2,vorn=1); k('bark2',-4,wa+.55); k('papier',-3,nv-.02,vorn=1); k('brummlacht',-8,nv+.3); k('fiept',-3,le-.3); k('leckt',-3,le+.5,d=.5); k('knabbert',-1,le+.72,d=.9,vorn=1); k('wusch',-9,sa-.05); k('mhm',-6,sa+.15,h=1.1)
# 6 Regen: Wischer als Takt, dann fast still
k('pfuetze',-5,dn-.05,d=1.9); T0=dn-.06
for i in range(3): k('wischer',-11,T0+1.28*(i+.5)-.35,h=.9)
k('bremst',-8,pa-.9,d=1.0); k('senkt',-6,pa,d=1.5,aus=.3); k('bustuer',0,tu-.12,d=1.0,vorn=1); k('haltgong',-10,tu+.5,h=.9); pass
k('anstieg',-13,sn-1.5,d=1.2,aus=.1)
t=T0
while t<nh-.3:
    if t>sn-.9: k('wischer',-7 if int((t-T0)/.64+.5)%2 else -9,t+.18,h=.82 if int((t-T0)/.64+.5)%2 else .9,vorn=1)
    t+=.64
k('herzschlag',-8,sn,d=nh-sn-.1,aus=.2); k('fiept',-4,w('nur an')+.3,h=.92,vorn=1)
# 7 Nichts. Nichts. Endstation
k('luft',-6,nh-.1); k('haltgong',-7,nh); k('jacke2',-6,nh+.45); k('seufzt',-4,n1+.25); k('bustuer',-8,ne-.1,d=.9,h=.95); k('haltgong',-7,ne,h=.9); k('jacke1',-7,n2+.1); k('luft',-3,en-.05); k('motoraus',-3,en+.1,d=1.6); k('hebel',-1,en+1.03,vorn=1); k('hebel',0,en+1.28,h=.9,vorn=1); k('einschlag',-14,en+1.3,art='tief'); k('pfoten',-6,ng+1.4,d=1.1); k('schnieft',-5,w('einer')-.15,d=.9); k('tropfen',-8,ng+.4); k('tropfen',-9,ng+1.1)
k('wusch',-10,ej-.1); k('schnuppert',-6,ej+.35,d=.9); k('fiept',-5,w('Schulranzen')-.05)
# 8 Emil
k('schnieft',-2,em+.35,vorn=1); k('tropfen',-4,em+1.7,vorn=1); k('tropfen',-9,kh-.3); k('schreck3',-7,kh); k('kindseufzt',-5,kh+.35); k('pfoten',-9,nk+.1,d=.3); k('rutscht',-5,lg); k('wolle',-5,w('Kopf auf'),d=.8); k('atmetauf',-9,w('Schuh'),h=1.15); k('wolle',-4,be+.05,vorn=1); k('rute',-9,be+.2,d=.9)
# 9 Licht an, Laterne, Umarmung
k('wusch',-9,hm-.1); k('jacke2',-5,w('das Licht')-.1); k('hebel',1,wi-.06,vorn=1); k('glitzer',-7,wi,d=1.0); k('haltgong',-12,wi+.02); k('anfahren',-4,lr-.05,d=1.4); k('pfuetze',-7,lr,d=1.5); k('wischer',-12,lr+.5)
k('bremst',-6,lr+.3,d=.7); k('senkt',-6,lr+.85,d=1.2,aus=.3); k('bustuer',-4,lr+.75,d=.7); k('patsch',-2,lr+1.3,d=.5); k('pfoten',-4,lr+1.55,d=.35); k('wolle',0,lr+1.75,vorn=1); k('geruehrt',-4,lr+1.85,d=.8); k('rute',-7,lr+1.8,d=.8)
# Seattle
k('pfuetze',-6,se-.1,d=2.2); k('fiept',-6,se+1.5); k('haltgong',-8,w('Karte')-.05); k('karte',-5,w('Karte')); k('leckt',-8,se+2.1,d=.5)
# 10 Am naechsten Morgen
k('bustuer',-4,mo-.1,d=1.0); k('pfoten',-2,mo+.15,d=1.0,vorn=1); k('pfoten',-2,mo+1.5,d=.35,h=1.1); k('brummlacht',-5,mo+.5); k('wusch',-5,uh-.1)
for i in range(3): k('pfoten',-3,uh+.05+i*.12,d=.8+.5*i,h=.85+.18*i,seed=i)
for i,t in enumerate((w('drei'),w('andere'),w('Hunde'))): k('plopp',-4+i*.5,t,h=.9+.15*i,vorn=1)
for i,t in enumerate((jm,jm+.4,jm+.8)): k('karte',-4,t,h=.95+.1*i)
k('schreck2',-5,uh+.6); k('wusch',-6,hb-.1); k('tuete',-1,hb+.28,d=1.2,vorn=1,aus=.2); k('falsch',-7,hb+1.1)
for i,(h,l) in enumerate(((.72,-4),(.95,-1),(1.3,-5),(1.1,-4))): k('bark2',l,E-.86+.012*i,h=h,vorn=1,seed=i)
k('wusch',-8,E-.55,h=1.3); k('boing',-7,E-.45,vorn=1)
json.dump(L,open('../src/bushund.ton.json','w'),ensure_ascii=False,indent=0); print(len(L),'Klaenge')
sys.argv=['mischen.py','bushund','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='bushund.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda s: float(r.split(s)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.8,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_z.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_z.wav','-c:a','aac','-b:a','224k','tmp_z.m4a'],check=True); i,p=miss('tmp_z.m4a')
    if p<=-1.0: break
os.replace('tmp_z.wav',M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
