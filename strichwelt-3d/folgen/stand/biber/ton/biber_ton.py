"""Ton der Folge biber: schreibt ../src/biber.ton.json aus den Wortzeiten, mischt und begrenzt (auch der AAC-Ton hoechstens -1 dBTP).
Statt "neue_folge.sh biber ton" in arbeit/biber/ton: python3 biber_ton.py
Zusaetzliche ElevenLabs-Geraeusche liegen in zusatz/ (aus Claude-AI zentrale/sounds, Namen im KAMERAPLAN). Der Ordner kommt NICHT ins Repo."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
F=os.path.relpath(H+'/zusatz',SA.O)+'/'
for n,f,a,b in [('quak','alltag-froesche_quaken',0,2.95),('quakkurz','alltag-froesche_quaken',1.05,1.8),('biberlaut','alltag-biber_laut',0.3,0.52),('biberlaut2','alltag-biber_laut',0.98,1.38),('trompete','alltag-trompete_bricht_ab',0.5,1.65),
 ('blaettert','alltag-buchseite',1.0,1.75),('blatt','alltag-papier_leicht',0,.8),('papierschwer','alltag-papier_schwer',0,1.4),('reisst','alltag-papier_zerreissen',.29,1.45),('leiter','alltag-leiter_klappert',.26,.8),('stuhlk','alltag-stuhl_knarrt',0,1.1),('klopf','alltag-holz_klopf',0,.3),('nagt','alltag-hund_knabbert',.55,3.0),('tickt','alltag-uhr_tickt',0,4),
 ('knack','effekt-crack',.6,1.1),('knarz','effekt-creak',.42,.95),('holzhit','effekt-holz_treffer',0,.6),('krach','effekt-kiefer_krachen',0,1.3),('axt','effekt-axt_schlag_baum',0,.6),('mampf','effekt-munch',.48,2.3),('plopp1','effekt-plopp',0,.35),('plopp2','effekt-plopp_2',.19,.45),('splash','effekt-splash',.2,1.6),('platsch2','effekt-wasser_platsch',.31,2.3),('stempel2','effekt-stempel',0,.45),('trommel2','effekt-trommel',0,1.4),('schlamm','effekt-schlamm_loest',0,.95),
 ('schnarcht','mensch-schnarchen_zelt',.74,2.4),('stoehnt','mensch-menge_stoehnt',.3,2.0),('erschrickt','mensch-dorf_erschrickt',.12,1.1),('schreck1','mensch-erschrecken_mann',0,.5),('schreck2','mensch-erschrecken_mann_2',0,.43),('mhm','mensch-mann_mhm',0,.5),('seufzt','mensch-seufzer_frau',.05,.9),('frauhm','mensch-frau_hm',0,.6),
 ('kapelle','musik-kapelle',0,15),('tuba','musik-tuba',0,.95),('fanfare','musik-fanfare',0,2.0),('tusch','musik-blaskapelle_tusch',0,1.8),('wirbel','musik-trommelwirbel_stopp',0,2.6),
 ('anstieg','reel-metall_anstieg',1.2,2.95),('bass','reel-bass_einschlag',.17,2.2),('bumm','reel-bumm_witz',0,1.4),('falsch','reel-falsch',0,.62),('richtig','reel-richtig',0,.7),('achtung','reel-aufmerksamkeit_ruf',0,.9),('biegt','110-holz_biegt',0,4.5),('blubb','alltag-suppe_blubbert',.9,3.5),('laub1','alltag-schritt_laub',0,.4),('gras','alltag-schritte_gras',1.3,7.3),
 ('r_voegel','raum-voegel_garten',0,20),('r_grillen','raum-grillen_nacht',0,20),('r_bach','raum-brunnen_plaetschert',0,8),('r_menge','raum-menge_murmelt',0,10),
 ('m_schleich','musik-schleich',0,28),('m_verspielt','musik-verspielt_1',0,30),('m_verspielt2','musik-verspielt_2',0,30),('m_spannung','musik-spannung_1',0,30),('m_warm','musik-warm_1',0,30)]:
    SA.T[n]=[(F+f,a,b)]
SA.BETT.update({'r_voegel','r_grillen','r_bach','r_menge'})
Z=json.load(open('../src/biber.zeit.json')); E=Z['dauer']; r=lambda s:''.join(c for c in s.lower() if c.isalnum()); W=[(r(x['w']),x['t']) for x in Z['woerter']]; L=[]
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
    while t<bis: k('laub1',laut+(i%3),t,h=1+.06*((i*7)%5-2)); i+=1; t+=takt
fe=w('fertig'); vw=w('Von wem'); ra=w('Rate'); dbach=w('Der Bach'); tro=w('wird trocken'); fr=w('die Frösche'); kof=w('Koffer'); al=w('Also muss'); da=w('ein Damm'); fu=w('Für über'); mil=w('Million'); j1=w('Jahr eins'); j2=w('Jahr zwei'); j3=w('Jahr drei'); fo=w('Formular ist'); ch=w('Chefplaner'); gr=w('Gründlich'); v4=w('Vier'); v5=w('fünf'); v6=w('sechs'); so=w('Sein Ordner'); gro=w('größer'); im=w('Im siebten'); st=w('Stempel')+.1; fa=w('Fast'); es=w('Es fehlt'); un=w('Unterschrift'); se=w('Auf Seite'); na=w('Und in dieser'); kn=w('Knacken')+.05; ne=w('Noch eins')+.12; ud=w('Und dann'); pl=w('Platsch')+.06; mo=w('Am Morgen'); he=w('Mit Helm'); sp=w('mit Spaten'); ka=w('mit Kapelle'); dd=w('Und der Damm'); ss=w('steht schon'); gd=w('Genau da'); ab=w('geplant haben')+.25; ob=w('Oben sitzt'); kaut=w('kaut'); ts=w('In Tschechien'); gs=w('Gespart'); mi=w('Millionen'); bw=w('Die Biber wollten'); dk=w('Danke'); kr=w('Kurz wird rot'); rot=w('rot'); bl=w('blass'); dh=w('Dann hebt'); og=w('Ohne Genehmigung'); bs=w('Der Biber schaut'); er=w('Er schaut'); ta=w('Tausend'); sei=w('Seiten'); be=w('bestes'); ho=w('Holz'); ma=w('Mahlzeit')
# Betten
b('r_bach',0,dbach-.05,-20); b('r_voegel',0,j1-.1,-20); b('r_menge',j1-.1,na-.1,-25); b('r_grillen',na-.1,mo+.68,-17); b('r_bach',na-.1,mo+.7,-22,seed=1); b('r_voegel',mo+.68,E,-20,seed=1); b('r_bach',gd,E,-21,seed=2)
# Musik
m('m_schleich',.3,dbach-.1,-18,aus=.2); m('m_warm',dbach-.1,al,-19,ein=.2,aus=.3); m('m_verspielt',al-.1,im-.1,-19,ein=.2,aus=.2); m('m_spannung',im-.05,st-.45,-17,aus=.05); m('m_verspielt2',es,na-.2,-19,ein=.2,aus=.3); m('m_schleich',na+.3,kn-.1,-19,ein=.3,aus=.15,seed=1)
m('m_warm',gd+.1,ob-.1,-19,ein=.4,aus=.1,seed=1); m('m_verspielt',ob+.3,kr-.1,-19,ein=.2,aus=.15,seed=1); m('m_spannung',dh,bs+.1,-18,ein=.2,aus=.05,seed=1); m('m_verspielt2',ta,E-.05,-17,ein=.05,aus=.05,seed=1)
# 1 Haken: der Ordner kippt (dreischichtig), Blasen
k('schreck1',-2,.06,vorn=1); k('papierschwer',-5,.38); k('holzhit',-5,.63,h=.8); k('knarz',-7,.85); k('einschlag',-4,1.51,art='tief',vorn=1); k('holzhit',-3,1.51); k('bass',-7,1.51); k('plopp1',-5,1.78); k('wusch',-6,w('Und in einer')-.12); k('erschrickt',-4,fe-.05,vorn=1); k('wusch',-8,vw-.15); k('plopp1',0,vw+.1,vorn=1); k('blubb',-6,vw+.2,d=.8); k('plopp2',1,ra+.02,vorn=1,h=1.15)
# 2 Trockener Bach, Froesche, Plan, Preis
k('blubb',-6,dbach,d=1.5,aus=.3); k('schlamm',-4,w('Sumpf')-.1); k('knack',-3,tro,vorn=1,h=1.2); k('schreck2',-7,tro+.25,h=1.5)
for i in range(4): k('plopp2',-4+i%2,fr+.2+i*.5,h=.85+.1*(i%3))
k('quak',-5,fr-.05,d=1.9,aus=.3); k('klopf',-3,kof,vorn=1); k('wusch',-6,al-.12); k('papierschwer',-1,da,vorn=1); k('klopf',-4,da+.3); k('wusch',-6,fu-.1); k('tuba',-5,fu+.2,d=.6); k('stempel2',1,mil,vorn=1); k('einschlag',-9,mil,art='tief'); k('kasse',-7,mil+.25)
# 3 Jahre
for i,t in enumerate((j1,j2,j3)): k('wusch',-6,t-.1,h=1+.08*i); k('tickt',-7,t,d=1.5,seed=i)
k('klopf',-1,j1+.33,vorn=1); k('papierschwer',-7,j1+.3); k('stuhlk',-5,w('Sitzung')); k('plopp1',-3,j2+.05,vorn=1); k('mhm',-5,j2+1.3); k('seufzt',-5,j2+2.2); k('klopf',-4,j3+.15); k('papierschwer',-7,fo-.2); k('klopf',-2,fo+.3); k('klopf',-3,fo+.5,h=1.2); k('falsch',-7,w('ist alle')+.25,vorn=1)
# 4 Ordner waechst: drei Stufen, jede tiefer
k('wusch',-7,ch-.12); k('klopf',-6,ch+.5); k('klopf',-6,ch+.95); k('mhm',-6,gr-.3); k('wusch',-8,gr-.1)
for i,t in enumerate((v4,v5,v6)): k('einschlag',-7+i,t,art='tief',h=1.2-.14*i); k('holzhit',-4+i,t+.02,vorn=1,h=1.15-.13*i); k('papierschwer',-6,t,d=.35)
k('wusch',-6,so-.1); k('stuhlk',-6,so+.5,h=1.2); k('wirbel',-12,gro-.9,d=.9,aus=.05); k('richtig',-7,gro+.12,vorn=1)
# 5 Stempel: Anstieg, Stille, nichts
k('wusch',-7,im-.1); k('wirbel',-6,st-2.0,d=1.55,aus=.05); k('anstieg',-9,st-1.6,d=1.55,aus=.03); k('wusch',0,st-.4,vorn=1,h=.8); k('stuhlk',-3,st+.02,h=1.5,vorn=1); k('schreck2',-8,st+.2); k('falsch',-8,fa+.02); k('stoehnt',-1,es+.02,vorn=1); k('blatt',-1,un-.4,vorn=1); k('bumm',-7,un+.05); k('wusch',-6,se-.1); k('leiter',-4,se+.05)
for i in range(9): k('blaettert',-3+i%2,se+.1+i*.15,h=1+.07*(i%4),d=.45)
# 6 Nacht: Knacken, Baum, Platsch (dreischichtig), Schwanz
k('schnarcht',-4,na+.5,vorn=1); k('blubb',-10,na+1.2,d=1.0); k('knack',1,kn,vorn=1); k('stuhlk',-8,kn+.15); k('knack',2,ne,vorn=1,h=.85); k('nagt',-5,ne-.35,d=.9); k('biegt',-1,ud-.4,d=pl-ud+.35,vorn=1,aus=.06); k('krach',-2,ud-.3); k('wusch',-2,pl-.35,h=.7); k('einschlag',-1,pl,art='tief',vorn=1); k('splash',1,pl-.02,vorn=1); k('platsch2',-1,pl); k('bass',-4,pl); k('blubb',-8,pl+.12,d=.35); k('wusch',-7,pl+.46); k('holzhit',-3,pl+.62,vorn=1,h=.8); k('splash',1,pl+.62,vorn=1,h=1.25); k('platsch2',-3,pl+.63); k('glitzer',-7,pl+1.0,d=.4,vorn=1)
# 7 Kapelle: spielt, verstummt Instrument fuer Instrument
k('wusch',-5,mo+.58); k('kapelle',-10,mo+.72,d=ka-mo-.67,ein=.1,aus=.06); geht(mo+.78,he-.1,-7,.42); k('klopf',0,he+.16,vorn=1); k('metall',-7,sp+.15); k('kapelle',-6,ka-.02,d=dd+.29-ka,aus=.08,vorn=1,seed=1); k('tuba',-5,dd+.3,d=.45,aus=.1,h=.9); k('trommel2',-7,dd+.3,d=.82,aus=.06); k('trompete',-6,dd-.95,vorn=1); k('klopf',-5,dd+1.28); k('schreck1',-4,ss+.05,vorn=1)
k('wusch',-7,gd-.1); k('papierschwer',-2,gd,vorn=1); k('richtig',-7,gd+.45); k('anstieg',-12,ab-1.6,d=1.6,aus=.04); k('glitzer',-9,ab-.05,d=.6); k('papierschwer',-7,ab); k('erschrickt',-5,ab+.2,vorn=1); k('schlamm',-5,ob-.2); k('plopp1',-1,ob,vorn=1); k('bumm',-7,ob+.1)
k('nagt',-1,ob+.35,d=kaut-ob-.3); k('mampf',0,kaut-.02,d=ts-kaut-.15,vorn=1,aus=.1)
# 8 Tschechien
k('wusch',-5,ts-.12); k('klopf',-3,ts+.1); k('blubb',-6,ts+.3,d=2.0); k('wusch',-7,gs-.1); k('plopp1',-3,gs+.12); k('klopf',-4,gs+.2); k('quakkurz',-5,gs+.55); k('kasse',-6,mi,vorn=1); k('wusch',-7,bw-.1); k('gras',-8,bw,d=.8); k('mampf',0,dk-.5,d=1.1,vorn=1,h=1.15); k('biberlaut2',-3,dk+.3)
# 9 Duell: rot, blass, hoch, Stille, Biss
k('wusch',-7,kr-.1); k('zischen',-8,rot-.2,d=.7); k('falsch',-9,bl,h=.8); k('papierschwer',-3,dh+.05,vorn=1); k('stuhlk',-5,dh+.5,h=.8); k('leiter',-8,og,d=.5); k('anstieg',-9,bs-1.6,d=1.6,aus=.03); k('papierschwer',-5,bs-.28); k('mampf',-2,bs+.05,d=.65,aus=.05); k('tickt',-5,bs+.8,d=ta-bs-1.0,seed=2,vorn=1); k('plopp2',-7,er+.55); k('biberlaut',-5,er+1.15)
for i,t in enumerate((ta+.06,sei+.02,be+.02,ho+.05)): k('krach',-3+i*.7,t,vorn=1,h=1.2-.07*i,d=.45); k('reisst',-4,t+.05,d=.5); k('nagt',-5,t+.12,d=.4,seed=i)
k('holzhit',-2,ho+.5,h=.8); k('einschlag',-7,ho+.5,art='tief'); k('bumm',-4,ma,vorn=1); k('mampf',-3,ma+.35,d=.9); k('plopp1',-4,ma+.75); k('plopp2',-4,ma+1.05)
json.dump(L,open('../src/biber.ton.json','w'),ensure_ascii=False,indent=0); print(len(L),'Klaenge')
sys.argv=['mischen.py','biber','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='biber.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda s: float(r.split(s)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.8,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_z.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_z.wav','-c:a','aac','-b:a','224k','tmp_z.m4a'],check=True); i,p=miss('tmp_z.m4a')
    if p<=-1.0: break
os.replace('tmp_z.wav',M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
