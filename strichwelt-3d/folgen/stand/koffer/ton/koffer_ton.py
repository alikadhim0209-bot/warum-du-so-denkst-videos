"""Ton der Folge koffer: schreibt ../src/koffer.ton.json aus den Wortzeiten, mischt und begrenzt (AAC hoechstens -1 dBTP).
Statt "neue_folge.sh koffer ton" aufrufen (in arbeit/koffer/ton): python3 koffer_ton.py
Zusatzgeraeusche aus Claude-AI zentrale/sounds (liegen NICHT im Repo): vorher dorthin laden, Ordner in KOFFER_SOUNDS. Namen stehen in Q und im KAMERAPLAN."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
W=H
while not os.path.isdir(W+'/film3d/fakten/sfx'): W=os.path.dirname(W)
F=os.path.relpath(W+'/film3d/fakten/sfx',SA.O); A=os.path.relpath(W+'/film3d/audio/sfx',SA.O); C=os.path.relpath(os.environ.get('KOFFER_SOUNDS','/home/user/ref/sounds'),SA.O)
Q={'zugbett':[(C+'/raum-zugfahrt',.2,9.8)],'tuerrollt':[(C+'/alltag-waggontuer_schiebt',0,1.3)],'klopf':[(C+'/alltag-klopf_innen',0,.45)],'klopf1':[(C+'/alltag-klopf_innen',0,.14),(C+'/alltag-klopf_innen',.19,.34)],'faust':[(C+'/alltag-faust_tuer',0,.4)],
 'schleifen':[(C+'/alltag-platte_schieben',.45,1.6)],'sohle':[(C+'/alltag-schuh_bremst',.2,.75)],'fluegel':[(C+'/alltag-papagei_fluegel',.85,2.1)],'keuchen':[(C+'/mensch-held_atem',0,1.1),(C+'/mensch-held_atem',1.6,2.8)],'jacke':[(C+'/alltag-stoff_jacke_2',.05,1),(C+'/alltag-stoff_jacke_3',.05,1)],
 'radfahrt':[(C+'/alltag-fahrrad_faehrt',2,6)],'radklingel':[(C+'/alltag-fahrradklingel',0,.9)],'laub':[(C+'/alltag-laub_rascheln',0,.75)],'bustuer':[(C+'/alltag-bus_tuer',.6,1.8)],'radquietsch':[(C+'/alltag-rad_quietscht_1',1.6,3.4)],'lederzug':[(C+'/effekt-haspel_knarrt',.9,2.8)],'klaps':[(C+'/effekt-klaps_stoff',0,.3)],'herzschlag':[(C+'/mensch-herzschlag_handy',.25,11.5)],
 'anstieg':[(C+'/reel-metall_anstieg',.9,2.9)],'bass':[(C+'/reel-bass_einschlag',.3,2.2)],'bumm':[(C+'/reel-bumm_witz',0,1.3)],'streicher':[(C+'/reel-klang_anstieg_am',.9,3.3)],
 'handyton':[(A+'/altes_handy',0,1.1)],'schienenbremse':[(F+'/metall_bremse',0,1.5)],'ruettelt':[(A+'/ruetteln',0,.65)],'schloss':[(A+'/schloss_klick',.08,.45)],'wolle':[(A+'/stoff_wolle',0,2.3)],'quietsch':[(F+'/quietschen',0,.35)],'riegelk':[(F+'/riegel',0,.4)],'stahl':[(F+'/stahl_schlag',0,.28)],'dumpf':[(F+'/dumpf_weich',0,.22)],'gong':[(F+'/kabine_gong',0,1.3)],'knarrzug':[(F+'/spannung_knarren',0,1.1)],'nasenatem':[(A+'/einatmen_nase',.05,1.7)]}
SA.T.update(Q); SA.BETT.add('zugbett'); SA.BETT.add('herzschlag')
Z=json.load(open('../src/koffer.zeit.json')); rein=lambda s: s.lower().strip('.,!?:„“')
def w(n,i=1): return [x['t'] for x in Z['woerter'] if rein(x['w'])==n.lower()][i-1]
def e(n,i=1): return [x['e'] for x in Z['woerter'] if rein(x['w'])==n.lower()][i-1]
E=Z['dauer']; L=[]
def k(name,laut,t,d=None,h=None,art=None,**o):
    x={'name':name,'laut':laut,'t':round(max(0,t),3)}
    if d: x['dauer']=d
    op={}
    if art: op['art']=art
    if h: op['hoehe']=h
    if op: x['optionen']=op
    x.update(o); L.append(x)
def b(name,von,bis,laut,art=None,**o):
    x={'name':name,'von':round(von,3),'bis':round(bis,3),'laut':laut}
    if art: x['optionen']={'art':art}
    x.update(o); L.append(x)
zu=w('zu'); fa=w('fährt'); ruck=w('Ruck'); kl=w('Klopfen'); inn=w('innen'); zieht=w('zieht'); halt=w('hältst'); staerker=w('zieht',2); karten=w('Fahrkarten')-.23; ring=w('klingelt'); flu=w('flüstert'); gleich=w('Gleich')
# Betten: Bahnsteig, dann Zug; vor dem Hoehepunkt und beim Blick in den Spalt fast still
b('gemurmel',0,zu+.1,-21,aus=.15); b('vogelzwitschern',0,zu,-24)
b('zugbett',fa,halt-.02,-16,ein=2.2,aus=.08); b('zugbett',staerker-.02,flu+.3,-15,ein=.05,aus=1.0); b('zugbett',flu+1.2,w('greift'),-25,ein=.4); b('zugbett',w('greift'),E,-16,ein=.5,aus=.1)
b('klangteppich',0,zu,-22,'spannung',aus=.2); b('klangteppich',w('Draußen'),w('Ihrer')-.2,-21,'spannung',ein=.6,aus=.3); b('klangteppich',zieht,halt,-17,'treibend',aus=.05); b('klangteppich',staerker,karten,-15,'treibend',aus=.05); b('klangteppich',w('Handy'),flu,-22,'spannung',ein=.8,aus=.4,seed=2); b('klangteppich',w('greift'),E,-19,'spannung',ein=.5,aus=.1,seed=1)
# 1 Uebergabe
k('jacke',-4,0,.5); k('klaps',-3,.38,vorn=1); k('lederzug',-9,.5,.7); k('wusch',-8,.55,h=1.2); k('jacke',-9,1.02,.5,seed=1); k('keuchen',-6,1.45,.5); k('keuchen',-10,2.5,.5,seed=1); k('lederzug',-5,w('schon')-.1,.8,h=.85); k('dumpf',-4,w('schon')+.1); k('klaps',-7,w('Hand')); 
# 2 Sprung, Tueren, Anfahrt
k('wusch',-4,w('springt')); k('schritte',-3,w('springt')+.62,art='stein'); k('schritte',-6,w('springt')+.8,art='stein',seed=1); k('bustuer',-4,w('Türen'),1.1); k('tuerrollt',-8,w('Türen')+.1); k('einschlag',-4,zu+.04,art='tief',h=1.1); k('riegelk',-3,zu+.08); k('bremsen',-8,fa-.1,1.1); k('stahl',-5,fa+.06,h=.7); k('knarrzug',-8,fa+.1); k('dumpf',-6,w('seinem')); k('lederzug',-9,w('seinem')+.15,.6)
# 3 Laeufer am Fenster
t=w('Draußen')+.2; i=0
while t<e('Nicht')+.1: k('schritte',-9,t,art='stein',seed=i); t+=.31; i+=1
k('keuchen',-9,w('Draußen')+.5,.9); k('faust',-5,w('ruft')+.05,h=1.15); k('faust',-7,w('ruft')+.3,h=1.15); k('faust',-3,w('Nicht')+.02); k('einschlag',-6,w('Nicht')+.03,art='tief'); k('wusch',-4,w('was')-.25,h=.8)
# 4 Hinsetzen, Koffer bewegt sich
for i,t in enumerate((w('loslassen')-.1,w('loslassen')+.36,w('aufmachen')-.05)): k('schritte',-8,t,art='stein',seed=i)
k('jacke',-7,w('aufmachen')+.35,.7); k('dumpf',-5,w('aufmachen')+.6); k('ruettelt',-2,w('bewegt')-.02); k('ruettelt',-6,w('bewegt')+.5,.4,h=1.1); k('nasenatem',-11,w('Koffer',3)+.1,1.0)
# 5 Ruck, Klopfen
k('ruettelt',-1,ruck-.08); k('dumpf',0,ruck); k('einschlag',-5,ruck,art='tief'); k('klopf1',2,kl,vorn=1); k('klopf1',2,kl+.22,seed=1,vorn=1); k('klopf1',2,kl+.44,vorn=1); k('faust',2,inn,h=.9,vorn=1); k('einschlag',-3,inn,art='tief'); k('schreck',-9,inn+.1); k('wolle',-9,w('lässt'),1.2); k('klick',-9,w('sinken'))
k('bumm',-5,e('Ihrer')+.12); k('klopf1',-4,e('Ihrer')+.75,vorn=1)
# 6 Alle schauen
k('wusch',-6,w('Alle')+.1); k('gemurmel',-12,w('Alle')-.2,.9); k('wusch',-7,w('sagst')-.05,seed=1); k('tropfen',-9,e('nichts')+.3); k('klopf1',-5,e('nichts')+.8,seed=1,vorn=1); k('oma_hm',-8,e('nichts')+1.15)
for i in (0,1): k('jacke',-5,w('rutscht')+.05+i*.62,.5,seed=i); k('quietsch',-10,w('rutscht')+.3+i*.62,h=.9)
# 7 Der Zug des Koffers: staerkster Moment
k('ruettelt',0,zieht-.05); k('wusch',-1,zieht,h=.75); k('lederzug',-2,zieht+.05,1.6); k('schleifen',-3,zieht+.5,1.1,h=.9); k('sohle',-4,zieht+.7); k('sohle',-3,w('Richtung')+.1,h=.9); k('schleifen',-3,w('Richtung')+.15,1.1); k('oma_schreck',-7,w('Richtung')+.35); k('anstieg',-5,halt-1.75,1.7,aus=.05)
k('fluegel',-15,halt+.0,1.0,ein=.15); k('klaps',-2,w('fest')); k('lederzug',-5,w('fest')+.02,.7,h=.8); k('bass',0,staerker-.1,1.7,vorn=1); k('wusch',0,staerker+.1,h=.6); k('schleifen',0,staerker+.15,1.2,h=.8); k('sohle',-1,staerker+.35,h=.8); k('sohle',-1,staerker+.85); k('ruettelt',-2,staerker+.5); k('schreck',-7,staerker+.5)
# 8 Schaffner
k('dumpf',2,karten+.02); k('einschlag',-1,karten+.02,art='tief'); k('quietsch',-7,karten+.1); k('wusch',-8,w('Schaffner'),h=.8); k('jacke',-10,w('dich',2)); k('ruettelt',-1,w('Koffer',5)-.02,.5); k('dumpf',-3,w('Koffer',5)); k('wusch',-9,w('schaut',2)+.15,h=.9); k('jacke',-8,w('Und',3)-.05,.5); k('knarrzug',-12,w('Und',3)); k('klopf1',-3,e('drin')+.85,vorn=1)
# 9 Handy
k('handyton',-5,ring-.05,vorn=1); k('handyton',-4,ring+1.3); k('jacke',-5,ring+.5,.7,seed=1); k('handyton',-4,w('Handy')-.35,.8); k('schloss',-2,w('Handy')+.35,h=1.3); k('klick',-4,w('Handy')+.45); k('wusch',-4,w('Fremde')-.02); k('bremsen',-10,w('Fremde')-.35,1.0); k('radfahrt',-9,w('Fremde')+.25,w('auf',3)-w('Fremde')+.05); k('radklingel',-5,w('Fremde')+.35); k('keuchen',-5,w('keucht')+.1,.9); k('radklingel',-9,w('sagt',2)+.1); k('radquietsch',-13,w('Egal')-.1,1.4);
k('laub',0,w('auf',3)+.25,vorn=1); k('dumpf',-1,w('auf',3)+.27); k('laub',-4,w('auf',3)+.45); k('boing',-8,w('auf',3)+.36); k('wusch',-5,w('Was',3)-.2,seed=1); # 
# 10 Fluestern
k('streicher',-9,flu-.6,2.0); k('schloss',0,flu+.16,vorn=1); k('lederzug',-5,flu+.2,.9,h=1.2); k('herzschlag',-11,flu+.8,w('Schnell')-flu-.3); k('plopp',-10,w('Ist',3)-.45,h=1.3); k('schloss',-1,e('Schnell')+.13,h=.9); k('dumpf',-3,e('Schnell')+.16)
# 11 Ende
k('jacke',-6,w('greift'),.7); k('knarrzug',-7,w('Griff')); k('klaps',-5,w('Griff')+.75); k('schienenbremse',-5,gleich+.1,1.5); k('radquietsch',-11,gleich+.6,1.7); k('gong',-7,w('A')-.1); k('gong',-7,w('B')-.1,h=.84); k('streicher',-8,w('machst',2)-1.3,2.0); k('faust',2,E-.32,vorn=1); k('ruettelt',0,E-.3,.28)
json.dump(L,open('../src/koffer.ton.json','w'),ensure_ascii=False,indent=0)
sys.argv=['mischen.py','koffer','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='koffer.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda s: float(r.split(s)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.8,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_k.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_k.wav','-c:a','aac','-b:a','224k','tmp_k.m4a'],check=True); i,p=miss('tmp_k.m4a')
    if p<=-1.0: break
os.replace('tmp_k.wav',M); os.remove('tmp_k.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
