"""Ton der Folge schlagloch: schreibt ../src/schlagloch.ton.json aus den Wortzeiten, mischt und begrenzt (auch der AAC-Ton hoechstens -1 dBTP).
Statt "neue_folge.sh schlagloch ton" in arbeit/schlagloch/ton: python3 schlagloch_ton.py
Zusaetzliche ElevenLabs-Geraeusche liegen in zusatz/ (aus Claude-AI zentrale/sounds, Namen im KAMERAPLAN). Der Ordner kommt NICHT ins Repo."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
F=os.path.relpath(H+'/zusatz',SA.O)+'/'
for n,f,a,b in [('kurbel','alltag-angelrolle_ratsche',0.7,2.25),('schwer','alltag-schweres_aus_wasser',0,1.5),('schaufel','alltag-asphalt_schaufeln',0.1,0.62),('klopft','alltag-asphalt_schaufeln',1.58,2),
 ('bass','reel-bass_einschlag',.17,2.2),('anstieg','reel-metall_anstieg',1.0,2.9),('bumm','reel-bumm_witz',0,1.3),('falsch','reel-falsch',0,.56),
 ('gelaechter','mensch-gelaechter',.13,3.55),('dorflacht','mensch-dorf_lacht',0,2.25),('erschrickt','mensch-dorf_erschrickt',.13,1.02),('mannschrei','mensch-erschrecken_mann',0,.55),('mannschrei2','mensch-erschrecken_mann_2',0,.46),('tuscheln','mensch-tuscheln',1.05,1.85),('mhm','mensch-mann_mhm',0,.45),('schnauben','mensch-schnauben_wut',0,.5),('kinderjubel','mensch-kinder_jubeln_los',0,2.6),('abklopfen','mensch-haende_abklopfen',.78,.9),
 ('boot','alltag-schlauchboot_quetscht',.88,2.75),('klingel','alltag-fahrradklingel',0,.62),('stuhlk','alltag-stuhl_knarrt',0,1.1),('stuhll','alltag-stuhl_lehnt',0,.95),('brief','alltag-briefschlitz',.58,1.1),('papiers','alltag-papier_schwer',0,1.4),('papierl','alltag-papier_leicht',0,.9),('tropfeimer','alltag-tropfen_blecheimer',0,.5),('rutenspannt','alltag-seil_spannt',.28,2.85),('kies','alltag-sand_schieben',0,1.85),('knirscht','alltag-stein_knirscht',.45,2.42),('hupek','alltag-autohupe_kurz',0,.27),('wringt','alltag-stoff_auswringen',0,.27),('kamera','alltag-kamera_klick',0,.12),
 ('blubb','effekt-plopp',0,.19),('blubb2','effekt-plopp_2',.19,.29),('surrt','effekt-haspel_surrt',.38,2.82),('schnur','effekt-schnur_sirrt',0,5.9),('seil','effekt-seil_ziehen',.4,2.2),('gurgel','effekt-fluessig_gurgelt',.13,1.9),('schwapp','effekt-fluessig_schwappt',.62,1.72),('platsch','effekt-wasser_platsch',.32,1.5),('splash','effekt-splash',.21,1.1),('blubbern','effekt-blubbern_darm',0,3.9),('pfeifen','effekt-sturzpfeifen',0,.82),('sanft','effekt-whoosh_sanft',.17,1.32),('wisch','effekt-wisch_schnell',0,.56),('eisstempel','effekt-stempel',0,.12),
 ('m_haken','musik-verspielt_2',0,29.5),('m_ukulele','musik-froehlich_ukulele',0,29.5),('m_spannung','musik-spannung_2',0,29.5),('m_schleich','musik-schleich',0,26),('m_frech','musik-verspielt_1',0,29.5),('tuba','musik-tuba',0,.9),('strasse','raum-einkaufsstrasse',0,24.5),('dorfregen','raum-dorfregen',0,14.8)]:
    SA.T[n]=[(F+f,a,b)]
SA.BETT.update({'strasse','dorfregen','schnur','blubbern'})
Z=json.load(open('../src/schlagloch.zeit.json')); W=[(x['t'],x['w'].strip('.,!?:„“"').lower()) for x in Z['woerter']]; E=Z['dauer']; L=[]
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
loch=w('Das')-.1; sch=w('schon')-.45; rad=w('Fahrrad'); bt=w('fast'); b18=w('Achtzehn'); amt=w('Protz')-.1; wel=w('Welches'); al=w('Also'); t1=w('ersten')-.3; t2=w('zweiten')-.3; t3=w('dritten')-.3
tv=w('Fernsehen')-.15; pz=w('Protz',tv); red=w('Alles'); sr=w('Schritt'); vorn=w('vorn'); bl=w('Blubb'); ang=w('Angel',bl); ku=w('kurbelt'); zi=w('zieht',ku); her=w('heraus'); ch=w('Chef'); tr=w('tropft'); wie=w('Wie',tr); pi=w('Piet',wie); rg=w('Regen'); fr=w('Frost'); ac=w('achtzehn',fr); eng=w('England')-.25; re=w('repariert'); da=w('damit'); tag=w('nächsten')-.25; gl=w('Ganz'); nk=w('nickt'); kp=w('klappt'); auf=w('auf',kp); zw=w('Zwei',auf); ei=w('eins'); ti=w('in',w('wirklich'))+.1; hue=w('Am',w('repariert'))-.06+.95
# Betten
b('strasse',0,amt,-20); b('strasse',al-.1,eng,-20,seed=2); b('dorfregen',eng,da+.35,-12,seed=1); b('strasse',da+.35,E,-20,seed=3); b('vogelzwitschern',loch,sch,-23); b('vogelzwitschern',tag,zw,-22); b('raumton',amt,al-.1,-20)
# Musik (kurz still vor dem Blubb und vor dem Ruck)
m('m_haken',.35,sch-.05,-19,aus=.3); m('m_frech',sch,amt-.05,-20,aus=.25); m('m_schleich',amt,al-.15,-20,aus=.2); m('m_ukulele',t1-.1,pz+.2,-18,ein=.3,aus=.4); m('m_schleich',sr-.9,bl-.55,-18,aus=.06,seed=1); m('m_spannung',ang-.1,zi+.35,-16,ein=.3,aus=.05); m('m_ukulele',ch+.1,pi-.1,-19,aus=.4,seed=3); m('m_frech',pi,eng,-20,aus=.3,seed=2); m('m_schleich',da+.3,nk+.6,-20,aus=.3,seed=2); m('m_haken',kp,ei+.28,-18,ein=.3,aus=.08,seed=1)
# 1 Haken: Wurf, Hupen, Platsch, dann der Biss
k('wusch',-3,.12,vorn=1); k('surrt',-5,.3,d=.95,aus=.2); k('hupe',-9,.62,fern=.4); k('hupek',-8,.98); k('platsch',-4,1.32); k('vorbeifahrt',-12,2.2); k('hupek',-10,2.85); k('tropfen',-8,w('fängt')); k('schwapp',-7,w('gleich')+.1); k('bass',-9,w('etwas')-.1); k('blubb',-1,w('richtig')-.06,vorn=1); k('rutenspannt',-6,w('richtig')-.05,d=1.1); k('wisch',-6,w('richtig')+.1)
# 2 Das Loch waechst, frisst
k('wusch',-6,loch+.05); k('stein',-7,loch+.6,art='bricht'); k('knirscht',-6,loch+1.1,d=.9); k('motor',-11,sch,d=.55,art='pkw',aus=.1); k('einschlag',-3,sch+.42,art='tief'); k('metall',-6,sch+.5); k('platsch',-4,sch+.75); k('klingel',-4,rad-.42); k('mannschrei2',-4,rad+.1); k('splash',-2,rad+.32); k('mannschrei',-3,bt+.15); k('splash',-3,bt+.45); k('gurgel',-5,bt+1.1,d=1.0)
# 3 Briefe, Amt
k('wusch',-5,b18-.05)
for i in range(7): k('brief',-7,b18+.15+i*.28,d=.3,h=1+.04*i,seed=i)
k('klick',-9,amt-.35); k('papiers',-5,amt+.15,d=.9); k('sanft',-7,amt+.9); k('papierl',-7,amt+1.35); k('eisstempel',-2,w('antwortet')+.05); k('mhm',-5,wel-.5); k('wisch',-5,wel+.35); k('falsch',-9,w('Loch',wel)+.33)
# 4 Klappstuhl, drei Tage
k('schritte',-6,al+.1,art='stein'); k('schritte',-6,al+.45,art='stein',seed=1); k('stuhlk',-3,w('Klappstuhl')-.2,d=.6); k('einschlag',-7,w('Klappstuhl')+.16,art='tief'); k('surrt',-7,t1+.35,d=.7); k('blubb2',-4,t1+1.05); k('dorflacht',-6,w('lachen')-.05); k('wusch',-6,t2+.05); k('boot',-3,t2+1.0,d=1.2); k('platsch',-2,w('Schlauchboot')+.35); k('wusch',-6,t3+.05); k('kinderjubel',-4,t3+.45,d=2.1); k('splash',-5,t3+1.0); k('splash',-7,t3+1.7,seed=1)
# 5 Fernsehen, Protz, Schritt
k('wusch',-5,tv+.05); k('bremsen',-7,tv+.2,d=.7); k('tuer_zu',-5,tv+.95,art='auto'); k('tuba',-5,pz+.35); k('kamera',-3,pz+.95); k('kamera',-4,pz+1.15); k('kamera',-5,red+.2)
k('kamera',-6,red+1.0); k('kamera',-5,red+1.9); k('tuscheln',-8,red+2.2); k('schritte',-3,sr-.55,art='stein'); k('tropfen',-4,sr-.1); k('knirscht',-5,sr+.1,d=.5)
k('stein',-3,vorn-.1,art='bricht'); k('mannschrei',-2,vorn+.02,vorn=1); k('platsch',0,vorn+.3,vorn=1); k('splash',-3,vorn+.34)
# 6 Stille: nur Wasser
k('blubb',0,bl,vorn=1); k('blubbern',-14,bl+.4,d=.7,ein=.1,aus=.2); k('blubb2',-3,bl+1.15,vorn=1); k('tropfeimer',-9,bl+1.5)
# 7 Biss, Kurbel, Ruck, Flug (Zeit steht), Landung
k('rutenspannt',-2,ang+.15,d=1.7); k('erschrickt',-5,ang+.6); k('kurbel',0,ku-.25,d=1.3,vorn=1); k('schnur',-9,ku,d=zi-ku+.3,aus=.05); k('anstieg',-6,zi-1.15,d=1.75,aus=.03); k('seil',-3,zi-.05,d=.6)
k('wusch',-1,her-.3); k('schwer',1,her-.05,vorn=1); k('bass',-4,her-.05,vorn=1); k('mannschrei2',-2,her+.35); k('sanft',-4,her+1.0); k('glitzer',-7,her+1.1,d=1.2); k('pfeifen',-4,ch-.95); k('boot',0,ch-.1,d=1.3,vorn=1); k('einschlag',-2,ch-.1,art='tief'); k('boing',-5,ch+.12); k('splash',-3,ch+.05); k('gelaechter',-6,ch+.6,d=2.6)
# 8 Frage, zaehlen
k('tropfeimer',-3,tr); k('tropfen',-4,tr+.4); k('schnauben',-3,tr+.75); k('schwapp',-7,wie+.6); k('schwapp',-8,wie+1.5,seed=1); k('wusch',-7,pi-.05); k('ding',-8,rg); k('tropfen',-1,rg+.08); k('ding',-8,fr,h=1.12); k('stein',-1,fr+.05,art='bricht'); k('ding',-8,ac,h=1.25); k('papiers',-2,ac+.05,d=.85); k('eisstempel',-1,w('Briefe',ac)+.2)
# 9 England
k('wusch',-5,eng+.05); k('donner',-13,eng+.1); k('hupek',-13,eng+1.2); k('motor',-8,ti-.35,d=1.0,art='pkw',ein=.15,aus=.4); k('splash',-1,ti+.02,vorn=1); k('platsch',-4,ti+.2); k('tropfen',-6,ti+.95); k('surrt',-6,da-.75,d=.6); k('splash',-5,da-.35)
# 10 Schaufeln, Morgen, Schluss
k('wusch',-5,da+.35); k('zischen',-14,da+.5,d=1.9,aus=.5)
for i in range(3): k('schaufel',-2,da+.5+i*.55,h=1-.05*i)
k('schnauben',-6,re); k('klopft',-4,tag+.3); k('klopft',-4,tag+.65,h=1.08)
for i in range(2): k('boing',-9,hue+i*.54,h=1+.12*i,seed=i); k('einschlag',-8,hue+(i+1)*.54,art='tief',seed=i)
k('wisch',-6,gl-.05); k('ding',-9,gl+.5); k('mhm',-4,nk); k('schritte',-5,kp+.1,art='stein'); k('schritte',-5,kp+.45,art='stein',seed=1); k('stuhlk',-3,auf-.25,d=.5); k('einschlag',-8,auf+.1,art='tief'); k('surrt',-6,zw+.45,d=.7); k('blubb2',-4,zw+1.1); k('sanft',-2,w('Da',zw)+.1); k('bumm',-3,ei+.3,vorn=1); k('mannschrei2',-5,ei+.5)
json.dump(L,open('../src/schlagloch.ton.json','w'),ensure_ascii=False,indent=0); print(len(L),'Klaenge')
sys.argv=['mischen.py','schlagloch','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='schlagloch.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda s: float(r.split(s)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.8,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_z.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_z.wav','-c:a','aac','-b:a','224k','tmp_z.m4a'],check=True); i,p=miss('tmp_z.m4a')
    if p<=-1.0: break
os.replace('tmp_z.wav',M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
