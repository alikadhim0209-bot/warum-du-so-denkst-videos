"""Ton der Folge schild: schreibt ../src/schild.ton.json aus den Wortzeiten, mischt und begrenzt (auch der AAC-Ton hoechstens -1 dBTP).
Statt "neue_folge.sh schild ton" in arbeit/schild/ton: python3 schild_ton.py
Zusaetzliche ElevenLabs-Geraeusche liegen in zusatz/ (aus Claude-AI zentrale/sounds, Namen im KAMERAPLAN). Der Ordner kommt NICHT ins Repo."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
F=os.path.relpath(H+'/zusatz',SA.O)+'/'
for n,f,a,b in [('bass','reel-bass_einschlag',.17,2.2),('anstieg','reel-metall_anstieg',1.0,2.9),('bumm','reel-bumm_witz',0,1.3),('falsch','reel-falsch',0,.56),('richtig','reel-richtig',0,.9),
 ('mannschrei2','mensch-erschrecken_mann_2',0,.46),('tuscheln','mensch-tuscheln',1.05,1.85),('mhm','mensch-mann_mhm',0,.45),('hauch','mensch-hauch',0,.6),('pfeift','mensch-pfeifen_melodie',0,3.75),('unschuldig','mensch-mann_pfeift_unschuldig',0,1.2),('herzlaut','mensch-herzschlag_laut',0,11.9),('lachttief','mensch-mann_lacht_tief',.5,2.0),('schluckt','mensch-schlucken',0,.25),('abklopfen','mensch-haende_abklopfen',.78,.9),
 ('seilspannt','alltag-seil_spannt',.28,2.85),('leiter','alltag-leiter_klappert',.25,.52),('werkzeug','alltag-werkzeugkasten',.64,1.2),('massband','alltag-massband',0,.68),('pinsel','alltag-pinsel_tupft_fell',0,1.0),('wischer2','alltag-scheibenwischer',0,4.0),('schaf','alltag-schaf_bloekt',.26,1.0),('scheibe','alltag-waehlscheibe',.24,1.16),('gefieder','alltag-gefieder',0,1.2),('piep','alltag-vogel_piep',0,.36),('hupek','alltag-autohupe_kurz',0,.27),('laub','alltag-laub_rascheln',0,.8),('funk','alltag-funk',0,.95),('stuhll','alltag-stuhl_lehnt',0,.95),
 ('surrt','effekt-haspel_surrt',.38,2.82),('ratsche','effekt-haspel_knarrt',.83,2.68),('fenster','effekt-drehleiter',0,3.1),('wisch','effekt-wisch_schnell',0,.56),('sanft','effekt-whoosh_sanft',.17,1.32),('riegel','effekt-eisenriegel_1',.48,.85),('blubb','effekt-plopp',0,.19),('freizeichen','110-freizeichen',0,2.0),
 ('m_warte','musik-schallplatte_tanzmusik',0,21),('m_schleich','musik-schleich',0,26),('m_haken','musik-verspielt_2',0,29.5),('m_frech','musik-verspielt_1',0,29.5),('m_ukulele','musik-froehlich_ukulele',0,29.5),('m_spannung','musik-spannung_2',0,29.5),('m_energie','musik-spiel_energie',0,29.5),('fanfare','musik-fanfare',0,2.0),('tuba','musik-tuba',0,.9)]:
    SA.T[n]=[(F+f,a,b)]
SA.BETT.update({'herzlaut','wischer2'})
Z=json.load(open('../src/schild.zeit.json')); W=[(x['t'],x['w'].strip('.,!?:„“"').lower()) for x in Z['woerter']]; E=Z['dauer']; L=[]
def w(x,ab=0,n=1): return [t for t,y in W if y==x.lower() and t>=ab-.01][n-1]
def k(name,laut,t,d=None,art=None,h=None,**o):
    e={'name':name,'laut':laut,'t':round(max(0,t),3)}; op={}
    if d: e['dauer']=round(d,3)
    if art: op['art']=art
    if h: op['hoehe']=h
    if op: e['optionen']=op
    e.update(o); L.append(e)
def b(name,von,bis,laut,art=None,**o):
    e={'name':name,'von':round(von,3),'bis':round(bis,3),'laut':laut}
    if art: e['optionen']={'art':art}
    e.update(o); L.append(e)
def m(name,von,bis,laut,**o): k(name,laut,von,d=bis-von,**o)
sb=w('schraubt'); war=w('Warum'); jed=w('Jeden'); nae=w('nämlich'); ken=w('Kennst'); ruft=w('ruft'); zeh=w('Zehnmal'); bit=w('Bitte'); wei=w('Weihnachten'); dann=w('Dann'); jb=w('Jeder'); dre=w('Dreck'); ech=w('echt'); helm=w('Helm'); wes=w('Weste'); lei=w('Leiter'); da=w('Da'); pol=w('Polizeiauto'); ru=w('Rudi',pol); atm=w('atmen'); fe=w('Fenster'); na=w('Na'); end=w('endlich'); ein=w('einer',end)
wo=w('Woche'); mo=w('Monat'); ne=w('Neun'); kei=w('Keiner',ne); kom=w('komisch'); pl=w('Plötzlich'); vp=w('Dann',pl); fr=w('Freund'); zt=w('Zeitung'); ste=w('stehen'); mes=w('messen'); flu=w('flüstern'); sw=w('schwitzt'); la=w('Los'); acht=w('acht',la); cb=w('bleibt',acht); che=w('Chef'); bes=w('besser'); fa=w('fährt'); obn=w('oben'); sch=w('schön'); zack=w('zack')
# Betten: Ort fuer Ort
b('autobahnbett',0,jed-.05,-15); b('wind',0,war-.05,-22); b('regen',jed-.05,jed+.55,-9); b('autobahnbett',jed+.55,ken,-16,seed=2); b('raumton',ken,ruft-.3,-22); b('raumton',ruft-.3,dann-.05,-21); b('grillen',dann-.05,helm,-22)
b('autobahnbett',helm,ru,-16,seed=1); b('wind',lei-.1,ein+.55,-21,seed=1); b('autobahnbett',ru,na-.25,-27,seed=3); b('autobahnbett',na-.1,vp-.05,-17,seed=1); b('raumton',vp-.05,w('Am',zt)-.1,-22); b('autobahnbett',w('Am',zt)-.1,la-.2,-18,seed=2); b('vogelzwitschern',w('Am',zt)-.1,mes-.1,-22); b('autobahnbett',la-.2,w('Das',acht)-.05,-17,seed=3); b('grillen',w('Das',acht)-.05,fa-.5,-21,seed=1); b('fahrgeraeusch',fa-.5,E,-15)
# Musik: wechselt je Abschnitt, still um das Polizeifenster
m('m_haken',.2,war-.05,-19,aus=.25); m('m_frech',war+.05,nae-.1,-20,aus=.3); m('m_warte',ruft+1.0,dann-.1,-15,ein=.15,aus=.1); m('m_schleich',dann,helm-.1,-18,aus=.2); m('m_energie',helm-.05,da-.1,-18,aus=.15); m('m_spannung',da,ru+.3,-16,aus=.2)
m('m_ukulele',end+.35,pl-.1,-18,ein=.2,aus=.3); m('m_haken',pl,vp-.1,-19,aus=.15,seed=1); m('m_schleich',zt+.5,la-.2,-18,ein=.2,aus=.2,seed=1); m('m_frech',la-.1,w('Das',acht)-.1,-19,aus=.2,seed=1); m('m_ukulele',cb+.3,zack-.12,-18,ein=.3,aus=.05,seed=1)
# 1 Haken: klettern, Hoehe, schrauben (Metall dreifach)
k('wusch',-4,.02); k('leiter',-3,.12); k('leiter',-3,.72,seed=1); k('seilspannt',-9,.5,d=.8); k('leiter',-4,1.3); k('metall',-6,1.95); k('sanft',-5,2.25); k('vorbeifahrt',-9,2.5,d=1.4); k('hupek',-13,3.1); k('wisch',-7,3.5)
k('ratsche',-3,sb,d=.55); k('ratsche',-3,sb+.72,d=.5,h=1.1); k('metall',-5,sb+.1); k('schluckt',-12,sb+.6); k('riegel',-3,w('an',w('falsches'))+.05); k('einschlag',-7,w('an',w('falsches'))+.07,art='tief'); k('metall',-5,w('an',w('falsches'))+.05,h=.8)
# 2 Jeden Tag falsch
k('wusch',-6,war+.03); k('bremsen',-9,w('verfährt'),d=.5); k('wischer2',-7,jed,d=.55); k('wisch',-6,w('Einzelnen')); k('vorbeifahrt',-9,w('Tag',jed)-.1,d=1.0); k('sanft',-7,w('steht')-.3); k('hupek',-11,w('nämlich')+.35); k('schaf',-1,w('nirgends')+.1); k('ding',-13,ken+.05)
# 3 Amt
k('wisch',-7,ruft-.35); k('scheibe',-3,ruft-.1,d=.8); k('freizeichen',-9,w('an',ruft)+.1,d=.6); k('malen',-6,w('Einmal')+.1,d=.35); k('malen',-6,zeh+.05,d=.6,seed=1); k('klick',-7,bit-.05); k('stuhll',-6,w('Er',bit),d=.7); k('glitzer',-9,wei-.1,d=1.1); k('klingeln',-9,wei+.1); k('seufzer',-6,wei+.35)
# 4 Werkstatt
k('schalter',-3,dann-.05); k('pinsel',-3,w('malt'),d=.8); k('pinsel',-4,w('eben'),d=.7,seed=1); k('wisch',-7,jb-.05); k('massband',-4,w('Millimeter')-.5); k('mhm',-7,w('Millimeter')+.45); k('glibber',-3,dre-.02,d=.5); k('glibber',-4,w('drauf')+.05,d=.45,seed=2); k('sanft',-6,w('damit')); k('richtig',-9,ech+.45)
# 5 Ausruesten, hoch, Polizei
k('einschlag',-8,helm+.05,art='tief'); k('klick',-3,helm+.12); k('rascheln',-3,wes-.05,d=.6); k('klick',-5,wes+.25); k('leiter',-2,lei); k('leiter',-2,lei+.35,seed=1); k('leiter',-3,lei+.7); k('werkzeug',-7,lei+.1)
k('ratsche',-5,da+.02,d=.5); k('bremsen',-4,pol-.45,d=1.0); k('sirene',-9,pol+.05,d=.7,fern=.4); k('hauch',-4,ru+.1); k('bumm',-9,ru-.02); b('herzlaut',ru+.35,na-.2,-4); k('seilspannt',-10,atm-.2,d=.9); k('schluckt',-3,atm+.25,vorn=1)
k('fenster',-4,fe-.25,d=na-fe+.05,vorn=1); k('klick',-9,na-.13); k('lachttief',-6,ein+.1,d=.6); k('ding',-9,ein-.1); k('aufatmen',-4,ein+.35)
# 6 Zeit vergeht, alle finden die Ausfahrt
k('sanft',-5,wo-.35); k('piep',-7,wo+.1); k('laub',-4,mo-.1); k('wind',-9,ne-.1,d=.7,aus=.3); k('gefieder',-8,ne+.35,d=.7); k('sanft',-7,kei-.1,seed=1); k('vorbeifahrt',-8,kei+.5,d=1.2); k('unschuldig',-6,kom-.35); k('wisch',-6,pl-.05); k('glitzer',-9,w('findet'),d=1.0); k('hupek',-10,w('jeder',pl)+.2); k('vorbeifahrt',-9,w('Ausfahrt',pl)-.2,d=1.1)
# 7 Verplappert, Zeitung, Amt
k('falsch',-9,w('verplappert')+.15); k('tuscheln',-5,fr-.1,d=.7); k('papier',-2,zt-.35,d=.8,art='zeitung'); k('mannschrei2',-3,zt+.25); k('tuer_zu',-7,w('nächsten')+.1,art='auto'); k('schritte',-4,ste-.3,art='stein'); k('schritte',-4,ste+.1,art='stein',seed=1); k('tuba',-7,w('Amt',ste)); k('massband',-1,mes-.02); k('metall',-8,mes+.25); k('tuscheln',-3,flu+.02,d=.75); k('tropfen',-3,sw); k('schluckt',-4,sw+.35); k('laub',-8,sw-.3)
# 8 Wirklich passiert, acht Nester
k('kameraverschluss',-3,la-.25); k('wusch',-6,la-.2); k('leiter',-7,w('wirklich')-.2)
t0,t1=w('blieb'),w('hängen')
for i in range(8): k('blubb',-4,t0+.1+i*(t1-t0)/8,h=.9+.07*i); k('piep',-11,t0+.18+i*(t1-t0)/8,h=.95+.03*i)
k('gefieder',-7,t1+.05,d=.5)
# 9 Chef
k('wisch',-8,w('Das',acht)); k('mhm',-6,cb+.35); k('bumm',-8,w('sagt')-.15); k('klaps' if 'klaps' in SA.T else 'abklopfen',-4,bes-.2,d=.3); k('lachttief',-6,bes+.3,d=1.1)
# 10 Heim: Stolz, zack, leises Ende
k('tuer_zu',-5,fa-.55,art='auto'); k('pfeift',-7,w('langsam')-.2,d=1.9); k('glitzer',-7,obn,d=1.3); k('anstieg',-8,sch-.45,d=zack-sch+.35,aus=.03); k('bass',-4,zack-.02,vorn=1); k('vorbeifahrt',-5,zack,d=1.1); k('wusch',-4,zack+.02,seed=1); k('schaf',-7,w('verpasst')+.55); k('tuba',-5,w('verpasst')+.3,h=.85); k('seufzer',-5,w('verpasst')+.75,d=.7)
json.dump(L,open('../src/schild.ton.json','w'),ensure_ascii=False,indent=0); print(len(L),'Klaenge')
sys.argv=['mischen.py','schild','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='schild.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda s: float(r.split(s)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.8,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'volume=0.5dB,aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_z.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_z.wav','-c:a','aac','-b:a','224k','tmp_z.m4a'],check=True); i,p=miss('tmp_z.m4a')
    if p<=-1.0: break
os.replace('tmp_z.wav',M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
