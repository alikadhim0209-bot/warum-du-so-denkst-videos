"""Ton der Folge pappe: schreibt ../src/pappe.ton.json aus den Wortzeiten, mischt und begrenzt (auch der AAC-Ton hoechstens -1 dBTP).
Statt "neue_folge.sh pappe ton" in arbeit/pappe/ton: python3 pappe_ton.py
Zusaetzliche ElevenLabs-Geraeusche liegen in zusatz/ (aus Claude-AI zentrale/sounds, Namen im KAMERAPLAN). Der Ordner kommt NICHT ins Repo."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
F=os.path.relpath(H+'/zusatz',SA.O)+'/'
for n,f,a,b in [('fliege','alltag-fliege_einzeln',0.72,2.4),('grossdrucker','alltag-drucker_gross',0.15,4.2),
 ('radroll','alltag-rad_rollt_allein',0,5),('quietsch','alltag-rad_quietscht_1',0,4),('kettenrad','effekt-kette',0,1.5),('klingel','alltag-fahrradklingel_2',0,1.4),('laub','alltag-laub_rascheln',0,.8),('pappe','alltag-papier_schwer',0,1.4),('schieben','alltag-platte_schieben',0,2),('schluck','mensch-schluck_tasse',0,.94),('gelaechter','mensch-gelaechter',0,4),('lacht1','mensch-lachen_leise_mann',0,1.35),('lacht2','mensch-lachen_leise_mann_2',0,1.5),('kimlacht','mensch-lachen_leise_frau',0,1.2),('schrei1','mensch-erschrecken_mann',0,.57),('schrei2','mensch-erschrecken_mann_2',0,.47),
 ('herzangst','mensch-herzrasen_angst',0,12),('schlucken','mensch-schlucken',0,.44),('gaehnt','mensch-gaehnen_mann',0,2.2),('pfeift','mensch-mann_pfeift_unschuldig',0,1.2),('windboe','effekt-wind',0,20),('sturmwind','raum-sturmwind',0,12),('nachtgrillen','raum-grillen_nacht',0,20),('altstadt','alltag-amb_altstadt',0,12.9),('buero','alltag-amb_buero',0,12.9),('flattern','alltag-waesche_flattert',0,1.4),('flap','effekt-flap',0,3),('knarzt','effekt-creak',0,1),('thud','effekt-thud',0,2),('wucht','effekt-wucht',0,2.5),('faelltum','alltag-tuer_faellt_um',0,1.2),('klatsch','alltag-handtuch_klatsch',0,.9),('plopp1','effekt-plopp',0,.5),('plopp2','effekt-plopp_2',0,.5),('metallfall','effekt-metal',0,1),('werkzeug','alltag-werkzeugkasten',0,1.5),('uhrtick','alltag-uhr_tickt',0,4),('taube','alltag-taube_landet',0,2.1),('taubeauf','alltag-tauben_auf',0,1.5),('schuhbremst','alltag-schuh_bremst',0,1),('schluchzt','mensch-mann_schluchzer',0,1.6),('spulen','effekt-zurueckspulen',0,.8),('diele','alltag-diele_knarrt',0,.95),('anstieg','reel-metall_anstieg',1.3,2.62),('bumm','reel-bumm_witz',0,1.4),('tuba','musik-tuba',0,2),
 ('m_schleich','musik-schleich',0,28),('m_frech','musik-verspielt_1',0,30),('m_frech2','musik-verspielt_2',0,30),('m_spannung','musik-spannung_1',0,30)]: SA.T[n]=[(F+f,a,b)]
SA.BETT.update({'windboe','sturmwind','nachtgrillen','altstadt','buero','radroll','quietsch','uhrtick','herzangst'})
Z=json.load(open('../src/pappe.zeit.json')); W=[(x['t'],x['w'].strip('.,!?:„“"').lower()) for x in Z['woerter']]; w=lambda n,i=1:[t for t,x in W if x==n.lower()][i-1]; E=Z['dauer']; L=[]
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
S=[s['t'] for s in Z['saetze']]; am=w('Am'); mei=w('Meistens'); zack=w('Zack'); echt=w('echter')-.29; viel=w('Viel'); also=w('Also'); kol=w('Kollegen')-.1; ganz=w('ganze')-.29; ecke0=w('Ede',2); erst=w('erstarrt')-.42; drei=w('Drei')-.05; mop=w('Moped')-.29; sagt=S[4]; em=w('Eine'); zm=w('Zehn',2); wi=w('Dann'); fa=w('Und',4) if False else [t for t,x in W if x=='und' and t>wi][0]; auf=w('fällt')+.56; face=auf+.68; la=S[5]; kl=w('klemmt')-.21; heim=w('stellt')-.27; hin=w('Hause')+.12; na=S[6]; sch=[t for t,x in W if x=='schaut'][0]-.81; dr=w('dreht')-.26; noch=[t for t,x in W if x=='schaut'][1]-.2; bo=S[7]; un=w('wurde')-.48; mo=S[8]; ne=w('Nehmen'); ki=[t for t,x in W if x=='kim' and t>ne][0]; bl=w('blinzelt')-.28; mm=w('Moment'); au=w('Ist',99) if False else [t for t,x in W if x=='ist' and t>mm][0]; pa=[t for t,x in W if x=='pappe'][-1]
# Betten je Ort
b('altstadt',0,viel,-20); b('vogelzwitschern',am,echt+1.2,-25); b('buero',viel,ecke0,-19); b('altstadt',ecke0,wi,-22,seed=2); b('windboe',0,am,-24); b('windboe',ecke0,wi,-26,seed=1); b('sturmwind',wi,fa,-13,ein=1.0); b('sturmwind',fa,auf+.05,-7,seed=2,aus=.12); b('windboe',auf+.9,kl,-28,ein=.3); b('altstadt',kl,heim,-22,seed=3); b('raumton',heim,na,-26); b('nachtgrillen',na,bo,-20); b('uhrtick',na,sch,-10); b('uhrtick',sch,bo,-13,seed=1); b('altstadt',bo,un,-19,seed=4); b('vogelzwitschern',un,ne,-19,seed=2); b('buero',ne,E,-24,seed=3)
# Musik: schleichend, frech, gespannt, still, frech, Nacht, schleichend
m('m_schleich',.05,am-.1,-19,aus=.3); m('m_frech',am,ecke0-.1,-20,aus=.3); m('m_schleich',ecke0,erst+.3,-18,aus=.06); m('m_spannung',drei,fa+.2,-20,ein=.3,aus=.8); m('m_frech2',la+.55,na-.1,-19,aus=.4); m('m_spannung',na+.2,noch+.1,-19,ein=.5,aus=.1,seed=1); m('m_frech',bo+.05,mo-.1,-21,aus=.4); m('m_schleich',mo,ki+.05,-20,aus=.15)
# 1 Haken
k('metallfall',-3,.36,vorn=1); k('schrei1',-4,.12); k('wusch',-8,.5); k('schlucken',-4,w('alles')+.42); k('pappe',-4,w('Pappe')+.02,vorn=1); k('tuba',-12,w('Pappe')+.18)
# 2 Zeitraffer
D=(mei-am-.15)/4
for i in range(4): k('wusch',-5-i*.5,am+i*D+.05,h=1+.08*i); k('kettenrad',-7,am+i*D+.1,d=.7)
k('klingel',-4,am+3*D+.3); b('radroll',mei,zack,-9); k('klingel',-5,w('Ede')+.1); k('wusch',-3,zack-.05); b('quietsch',zack,echt,-7); k('klingel',-6,w('weg')+.05,h=1.25); k('gaehnt',-3,echt+.72); k('schreck',-9,viel-.42)
# 3 Wache
k('muenzen',-7,viel+.08,d=.6); k('muenze',-3,viel+.46,vorn=1); k('grossdrucker',-6,also+.05,d=kol-also-.1); k('schieben',-5,also+.15); k('schieben',-6,kol,h=1.15); k('ding',-5,ganz-.22); k('gelaechter',-3,ganz,d=1.75,aus=.25); k('schluck',-4,ganz+.72)
# 4 Ecke, Gestaendnis
for i in range(5): k('schritte',-5,ecke0+.1+i*.3,art='stein',seed=i)
k('pfeift',-8,ecke0+.25); k('bumm',-3,erst+.14,vorn=1); k('schrei2',-3,erst+.32); k('metallfall',-4,erst+.72); k('werkzeug',-12,erst+.74,d=.5)
for i,t in enumerate([w('Drei'),w('Fahrräder'),w('gibt')]): k('plopp1',-2,t,h=1+.12*i,vorn=1)
k('plopp2',-1,w('Moped'),h=.8,vorn=1); k('motor',-13,w('Moped')+.1,d=.7,art='alt',aus=.2); k('plopp2',-1,w('Kuchen')-.08,h=1.1,vorn=1); k('glibber',-9,w('Kuchen')+.05,d=.4); k('schluchzt',-7,w('Kuchen')+.3,d=.9,aus=.2)
# Warten, Wind, Sturz in Schichten, Stille
k('knarzt',-9,sagt+.5); b('herzangst',sagt+.6,wi,-9); k('klick',-2,em,vorn=1); k('spulen',-5,zm,vorn=1); k('wusch',-8,zm+.05); k('taube',-3,zm+.15,d=1.1,aus=.3); k('taubeauf',-5,wi+.8); k('schlucken',-5,zm-.25)
k('flattern',-5,wi+.9); k('laub',-5,wi+.7); k('laub',-6,wi+1.3,seed=1); k('flattern',-3,fa); k('flap',-6,fa+.2,d=1.3); k('knarzt',-4,auf-1.3); k('anstieg',-7,auf-1.34,aus=.03)
k('faelltum',0,auf-.04,d=.45,aus=.12,vorn=1); k('klatsch',0,auf,vorn=1); k('wucht',-3,auf,d=.5,aus=.2); k('thud',-4,auf+.01,d=.5,aus=.2); k('pappe',-10,auf+.16,d=.5)
k('tropfen',-9,face+.33); k('lacht1',-2,la-.05); k('lacht2',-3,la+.95)
# Arm, zu Hause
k('pappe',-3,kl+.1); k('flattern',-9,kl+.9)
for i in range(6): k('schritte',-7,kl+.25+i*.34,art='stein',seed=i+5)
k('diele',-6,heim+.35); k('abstellen',-1,hin,vorn=1); k('pappe',-8,hin+.05); k('klaps' if 'klaps' in SA.T else 'abstellen',-12,hin+.9)
# Nacht
k('stuhl',-9,na+1.1); k('knarzt',-5,sch+.25,h=.8); k('bumm',-9,sch+.05); k('glitzer',-15,sch+.5,d=.6); k('diele',-4,dr+.05); k('schieben',-5,dr+.36,d=.6); k('pappe',-7,dr+.55); k('einschlag',-2,noch+.05,art='tief',vorn=1); k('schrei1',-2,noch+.42)
# Boston, zurueck
k('wusch',-5,bo-.02); b('radroll',bo,bo+.75,-10); k('klingel',-9,bo+.12); k('schuhbremst',-4,bo+.55,d=.6,aus=.1); k('schreck',-6,bo+.72); [k('schritte',-7,bo+1.4+i*.22,art='stein',seed=i) for i in range(3)]; k('abstellen',-3,bo+1.98); k('pfeift',-4,bo+2.5); [k('schritte',-7,bo+2.5+i*.3,art='stein',seed=i+3) for i in range(4)]; b('quietsch',un,un+1.3,-10,seed=1); k('abstellen',-4,un+1.32); k('seufzer',-4,w('geklaut')+.1)
# Wache um fuenf
k('kirchenglocke',-9,w('fünf')-.1,d=1.8,aus=.5); k('schritte',-6,mo+.2,art='stein'); k('schritte',-6,mo+.55,art='stein',seed=3); k('gaehnt',-4,mo+1.45); k('tuer_auf',-5,ne-.2); k('abstellen',-3,ne+.36); k('schritte',-9,w('mich')-.2)
# Kim: fast still, Fliege, Pointe
b('uhrtick',ki,au,-9,seed=2); k('fliege',-7,bl-.05,d=.78,h=1.15,aus=.05); k('tropfen',-10,bl+.8); k('schlucken',-3,mm+.02); k('anstieg',-9,au-.3,aus=.05); k('wusch',-4,au+.12); k('pappe',-3,pa-.1,vorn=1); k('bumm',-1,pa+.47,vorn=1); k('kimlacht',-3,pa+.72)
json.dump(L,open('../src/pappe.ton.json','w'),ensure_ascii=False,indent=0); print(len(L),'Klaenge')
sys.argv=['mischen.py','pappe','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='pappe.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda s: float(r.split(s)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.8,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_z.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_z.wav','-c:a','aac','-b:a','224k','tmp_z.m4a'],check=True); i,p=miss('tmp_z.m4a')
    if p<=-1.0: break
os.replace('tmp_z.wav',M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
