"""Ton der Folge suchtrupp: schreibt ../src/suchtrupp.ton.json aus den Wortzeiten, mischt und begrenzt (auch der AAC-Ton hoechstens -1 dBTP).
Statt "neue_folge.sh suchtrupp ton" in arbeit/suchtrupp/ton: python3 suchtrupp_ton.py
Zusaetzliche ElevenLabs-Geraeusche liegen in zusatz/ (aus Claude-AI zentrale/sounds, Namen im KAMERAPLAN). Der Ordner kommt NICHT ins Repo."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
F=os.path.relpath(H+'/zusatz',SA.O)+'/'
for n,f,a,b in [('trupp','alltag-suchtrupp_ruft',0.38,3),('grill','alltag-grill_brutzelt',0.15,4.7),('megafon','alltag-megafon_unverstaendlich',0.6,2.75),
 ('schnuppert','alltag-hund_schnuppert',.15,2.0),('fiept','alltag-hund_fiept',.45,1.15),('bark2','effekt-bark',0,.4),('laub1','alltag-schritt_laub',0,.4),('laub2','alltag-schritt_laub_2',0,.45),('laub','alltag-laub_rascheln',0,.8),('gras','alltag-schritte_gras',1.3,7.3),('klickt','alltag-klick_trocken',0,.3),('funkt','alltag-funk',.5,1.0),('tickt','alltag-uhr_tickt',0,4),('glocke2','effekt-kirchenglocke',0,2.4),('telefon2','alltag-telefon_alt',.3,1.95),
 ('gaehnt1','mensch-gaehnen_mann',.4,1.8),('gaehnt2','mensch-gaehnen_mann_2',.4,1.1),('schnarcht','mensch-schnarchen_zelt',.6,2.3),('schreck1','mensch-erschrecken_mann',0,.5),('schreck2','mensch-erschrecken_mann_2',0,.43),('schreck3','mensch-erschrecken_mann_3',0,.4),('seufzt','mensch-seufzer_frau',.05,.9),('frauhm','mensch-frau_hm',0,.6),('mhm','mensch-mann_mhm',0,.6),('trinkt','mensch-schluck_tasse',.15,.93),
 ('blatt','alltag-papier_leicht',0,.7),('jacke1','alltag-stoff_jacke',.05,1.0),('jacke2','alltag-stoff_jacke_2',.05,1.0),('wolle','alltag-stoff_wolle',.05,1.3),('atem','mensch-held_atem',.05,2.9),('geruehrt','mensch-atem_geruehrt',.05,2.0),('herz','mensch-herzschlag_handy',.15,11.8),('pfeift','mensch-mann_pfeift_unschuldig',.35,1.0),('kraehe','alltag-kraehe',0,1.7),('hauchruf','jeder-gehauchter_ruf',0,.95),
 ('anstieg','reel-metall_anstieg',1.2,2.95),('bass','reel-bass_einschlag',.4,2.4),('bumm','reel-bumm_witz',0,1.4),('falsch','reel-falsch',0,.62),('achtung','reel-aufmerksamkeit_ruf',0,.9),
 ('r_wald','raum-herbstwald',0,20),('r_grillen','raum-grillen_nacht',0,20),('r_voegel','raum-voegel_garten',0,20),('r_menge','raum-menge_murmelt',0,10),('r_wind','effekt-wind',.5,19.5),
 ('m_schleich','musik-schleich',0,28),('m_verspielt','musik-verspielt_1',0,30),('m_spannung','musik-spannung_1',0,30),('m_warm','musik-warm_1',0,30),('m_froh','musik-froehlich_ukulele',0,29.9)]:
    SA.T[n]=[(F+f,a,b)]
SA.BETT.update({'grill','r_wald','r_grillen','r_voegel','r_menge','r_wind'})
Z=json.load(open('../src/suchtrupp.zeit.json')); E=Z['dauer']; r=lambda s:''.join(c for c in s.lower() if c.isalnum()); W=[(r(x['w']),x['t']) for x in Z['woerter']]; L=[]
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
    while t<bis: k('laub1' if i%2 else 'laub2',laut+(i%3),t,h=1+.06*((i*7)%5-2)); i+=1; t+=takt
ge=w('Gestern'); nk=w('Nur kurz'); nk2=w('Nur kurz',2); hs=w('hinsetzen'); weg=w('Und weg'); ein=w('Eingeschlafen'); fr=w('Seine Frau'); mi=w('Mitternacht'); e1=w('Ein Uhr'); z2=w('Zwei Uhr'); dr=w('Dann ruft'); po=w('Polizei'); um=w('Um fünf'); wa=w('wacht'); ue=w('Überall'); hu=w('Hunde'); ru=w('Rufe'); was=w('Was ist'); em=w('Ein Mann'); arm=w('Der arme'); kl=w('Klar'); hi=w('hilft'); sch=w('Er schaut'); je=w('jeden'); vt=w('Er verteilt'); st=w('Stundenlang'); nh=w('Nur der'); sa=w('schaut ihn'); ko=w('komisch'); d2=w('Dann ruft einer'); b1=w('Bruno Bruno'); bk=w('Bruno Kleinschmidt'); bl=w('bleibt'); ste=w('stehen'); mo=w('Moment'); ja=w('ja ich'); ih=w('Ich bin'); ps=w('Pssst'); ws=w('Wir suchen'); ke=w('Keiner'); tu=w('In der Türkei'); wi=w('wirklich'); eh=w('Er hat'); se=w('selbst'); es=w('Erst seine'); er=w('erkennt'); sd=w('Sie drückt'); ud=w('Und dann'); ae=w('Ärger'); al=w('Alle zählen'); ef=w('Einer fehlt'); dk=w('Der Kommissar',2); kn=w('Bruno knipst'); la=w('Lampe an'); ich=w('Ich helfe')
# Betten je Ort
b('r_wald',0,ge-.1,-20); b('r_grillen',ge-.1,fr-.1,-19); b('r_menge',ge-.1,nk2,-22); b('r_wald',um-.1,tu-.1,-20,seed=1); b('r_menge',ue-.1,arm,-20,seed=2); b('r_wind',bl-.3,ih-.1,-19); b('r_voegel',tu-.1,eh-.08,-18); b('r_wald',eh-.08,es,-21,seed=2); b('r_voegel',es-.1,E,-20,seed=1)
# Musik: schleichend, warm, Spannung, verspielt, Spannung bis zur Stille, verspielt, warm, froh
m('m_schleich',.35,ge-.1,-18,aus=.1); m('m_warm',ge-.1,fr-.15,-20,ein=.3,aus=.3); m('m_spannung',fr-.05,ue,-19,ein=.2,aus=.3); m('m_verspielt',ue,nh-.1,-19,ein=.1,aus=.25); m('m_schleich',nh-.1,d2,-19,aus=.2,seed=1); m('m_spannung',d2,bl+.1,-17,ein=.1,aus=.08,seed=2); m('m_verspielt',ih-.1,tu-.15,-19,aus=.1,seed=1); m('m_warm',tu-.1,ud-.05,-20,ein=.3,aus=.08,seed=1); m('m_schleich',al,dk-.05,-19,aus=.05,seed=2); m('m_froh',kn-.1,E-.05,-18,aus=.08)
# 1 Haken
k('achtung',-7,0,vorn=1); geht(.15,2.6,-9); k('blatt',-7,w('diesen')); k('wusch',-7,w('Und er')-.1); k('klickt',-4,w('Und er')+.12); k('mhm',-3,w('fleißig')-.1,vorn=1); k('falsch',-7,w('mit')+.05)
# 2 Grillfest, Wald, Schlaf
k('wusch',-4,ge-.12); b('grill',ge-.05,nk2,-13,ein=.1,aus=.2); k('gaehnt1',-2,w('noch beim')+.15,vorn=1); geht(nk,nk2-.1,-3,.5); k('gaehnt2',-4,nk+.35); k('jacke1',-3,hs-.15); k('laub',-2,hs+.35,vorn=1); k('schnarcht',-3,weg+.35,vorn=1); k('laub1',-3,weg+1.05,h=1.3); geht(ein-.5,ein+.5,-9,.17); k('laub2',-3,ein+.6)
# 3 Die Nacht: drei Schlaege, jeder hoeher
k('wusch',-5,fr-.12); k('tickt',-4,fr,d=dr-fr,seed=1); k('seufzt',-5,w('wartet')+.25)
for i,t in enumerate((mi,e1,z2)): k('glocke2',-3+i,t-.05,d=1.3,h=1+.12*i,aus=.3); k('klickt',-5,t-.07)
k('frauhm',-5,e1+.42); k('telefon2',-9,dr-.05,d=.5); k('klickt',-2,dr+.1,vorn=1); k('funkt',-5,po+.25)
# 4 Aufwachen, Suchtrupp, Lampe
k('wusch',-4,um-.1); k('schreck1',-1,wa+.1,vorn=1); k('boing',-10,wa+.12); geht(ue,was,-5,.24); k('wusch',-6,ue-.05); k('klickt',-4,w('Lampen')); k('bark2',-1,hu-.05,vorn=1); k('bark2',-3,hu+.25,h=1.08); k('trupp',-5,ru-.1,d=1.9,aus=.5); k('laub',-3,hu+.1); k('blatt',-3,em-.05); k('blatt',-4,w('verschwunden')-.3); k('geruehrt',-6,arm,d=1.1); k('jacke2',-5,arm+.05); k('klickt',1,hi+.02,vorn=1); k('glitzer',-10,hi+.1,d=.7)
# 5 Gags
geht(sch,vt-.2,-5,.36); k('wusch',-8,w('hinter')-.25); k('wusch',-7,je+.1,h=1.2); k('frauhm',-9,je+.5); k('wasserstrahl',-10,vt,d=.6); k('trinkt',-4,w('Kaffee'),vorn=1); k('wusch',-6,st); k('plopp',-2,st+.14,vorn=1); k('schreck3',-7,st+.3); k('schnuppert',0,nh,d=sa-nh-.1,vorn=1); k('boing',-8,ko-.05,h=.8); k('fiept',-1,ko+.22,vorn=1)
# 6 Der Ruf und die Stille
k('funkt',-3,d2+.05); k('megafon',-6,d2+.25,d=2.0,aus=.15); k('kraehe',-7,w('Wald',2) if len([1 for a,_ in W if a=='wald'])>1 else w('laut')+.8); k('trupp',-9,b1,d=1.8,fern=.35,aus=.5,h=.94); geht(b1,ste,-3,.46); k('anstieg',-6,ste-1.55,d=1.6,aus=.04)
k('einschlag',-4,ste+.1,art='tief',vorn=1); k('bass',-2,ste+.1); k('laub2',1,ste+.08,vorn=1); k('herz',-2,ste+.45,d=ja-ste-.6,aus=.1); k('atem',-6,mo-.3,d=1.5); k('schreck2',0,ja-.12,vorn=1); k('bass',-5,ja-.02,h=1.1); k('glitzer',-9,ja+.15,d=.8); k('laub1',-7,ja+.9)
# 7 Keiner glaubt ihm
k('wusch',-5,ih-.1); geht(ih+.1,ps-.2,-4,.3); k('jacke1',-5,ih+.4); k('zischen',-5,ps-.02,d=.5,vorn=1); k('wusch',-8,ws-.08); k('jacke2',-4,ws+.2); k('klickt',-7,ke); k('pfeift',-8,ke+.12); k('jacke1',0,ke+.72,vorn=1,seed=2); k('laub',-2,ke+.95)
# Tuerkei
k('wusch',-4,tu-.12); geht(tu+.1,eh-.3,-4,.4); k('hauchruf',-10,tu+.9); k('boing',-9,wi); k('wusch',-5,eh-.1); k('schnuppert',-5,eh+.1,d=.9); k('fiept',-2,se+.05,vorn=1,h=.9)
# 8 Gerti
geht(es-.05,er+.15,0,.21); k('geruehrt',-4,er+.1,d=.9); k('wolle',0,sd-.05,vorn=1); k('glitzer',-9,sd+.1,d=.9); k('bumm',-4,ae-.02,vorn=1); k('schreck3',-5,ae+.3)
# 9 Einer fehlt, letztes Bild
t0=al-.1; t1=ef-.08
for i in range(4): k('plopp',-4+i*.5,t0+(i+.15)*(t1-t0)/4.2,h=.9+.1*i,vorn=1)
k('wusch',-7,ef-.1); k('einschlag',-8,ef,art='tief'); k('kraehe',-6,ef+.3); k('schreck1',-4,dk+.05); k('bass',-7,dk,h=1.15); k('wusch',-6,kn-.1); k('klickt',2,la+.2,vorn=1); k('glitzer',-9,la+.25,d=.6); geht(la+.1,E-.15,-6,.5); k('falsch',-4,w('mit',3)+.35 if len([1 for a,_ in W if a=='mit'])>2 else E-.9,vorn=1)
json.dump(L,open('../src/suchtrupp.ton.json','w'),ensure_ascii=False,indent=0); print(len(L),'Klaenge')
sys.argv=['mischen.py','suchtrupp','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='suchtrupp.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda s: float(r.split(s)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.8,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_z.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_z.wav','-c:a','aac','-b:a','224k','tmp_z.m4a'],check=True); i,p=miss('tmp_z.m4a')
    if p<=-1.0: break
os.replace('tmp_z.wav',M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
