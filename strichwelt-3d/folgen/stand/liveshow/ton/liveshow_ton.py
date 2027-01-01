"""Ton der Folge liveshow: schreibt ../src/liveshow.ton.json aus den Wortzeiten, mischt und begrenzt (AAC hoechstens -1 dBTP).
Statt "neue_folge.sh liveshow ton" aufrufen (in arbeit/liveshow/ton): python3 liveshow_ton.py
Zusatzgeraeusche aus Claude-AI zentrale/sounds (liegen NICHT im Repo): vorher dorthin laden, Ordner in LIVESHOW_SOUNDS. Namen stehen in Q und im KAMERAPLAN."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
W=H
while not os.path.isdir(W+'/film3d/fakten/sfx'): W=os.path.dirname(W)
F=os.path.relpath(W+'/film3d/fakten/sfx',SA.O); A=os.path.relpath(W+'/film3d/audio/sfx',SA.O); C=os.path.relpath(os.environ.get('LIVESHOW_SOUNDS','/home/user/ref/sounds'),SA.O)
c=lambda n,a,z: (C+'/'+n,a,z)
Q={'herzschlag':[c('mensch-herzschlag_laut',.1,11.9)],'summen':[c('raum-trafo_brummen',.1,5.8)],'grollen':[c('effekt-beben',.3,3.9)],'explosion':[c('effekt-explosion_riesig',0,5)],'geschirr':[c('alltag-geschirr_bebt',0,.9),c('alltag-geschirr_bebt',1.1,2)],'birnen':[c('alltag-gluehbirnen_klirren',.1,.9)],
 'sohle':[c('alltag-schuh_bremst',.2,.75)],'kritzel':[c('alltag-stift_schreibt',0,2.5)],'tupf':[c('alltag-pinsel_tupft_fell',0,.6)],'niesen':[c('mensch-niesen',0,.6)],'hauch':[c('mensch-hauch',0,.9)],'klett':[c('alltag-klettverschluss',.1,.7)],'hebel':[c('alltag-hebelschalter',0,.4)],'lampenauf':[c('effekt-leuchten',.5,4)],'kofferrollen':[c('alltag-viele_koffer_rollen',.1,2.6)],'rennen':[c('mensch-alle_rennen_raus',.1,1.2)],
 'tuerkrach':[c('effekt-tuerkrach',0,1)],'blaetter':[c('alltag-papier_schwer',0,1.3)],'keuchen':[c('mensch-held_atem',0,1.1),c('mensch-held_atem',1.6,2.8)],'murmelbett':[c('raum-menge_murmelt',0,9.9)],'flurbett':[c('alltag-amb_flur',0,12.8)],'werkzeug':[c('alltag-werkzeugkasten',.55,1.2)],'jacke':[c('alltag-stoff_jacke_2',.05,1),c('alltag-stoff_jacke_3',.05,1)],'klaps':[c('effekt-klaps_stoff',0,.3)],'funk':[c('alltag-funk',.3,.95)],'tuscheln':[c('mensch-tuscheln',.3,2.6)],
 'anstieg':[c('reel-metall_anstieg',.9,2.9)],'bass':[c('reel-bass_einschlag',.3,2.2)],'bumm':[c('reel-bumm_witz',0,1.3)],'streicher':[c('reel-klang_anstieg_am',.9,3.3)],
 'stahl':[(F+'/stahl_schlag',0,.28)],'dumpf':[(F+'/dumpf_weich',0,.22)],'gong':[(F+'/kabine_gong',0,1.3)],'knistern':[(F+'/strom_knistern',0,1.2)],'quietschend':[(F+'/quietschen',0,.35)],'ticken':[(A+'/uhr_tickt',0,2)],'tasse':[(A+'/tasse_laut',0,.5)]}
SA.T.update(Q); SA.BETT.update({'herzschlag','summen','murmelbett','flurbett','grollen'})
Z=json.load(open('../src/liveshow.zeit.json')); rein=lambda s: s.lower().strip('.,!?:„“')
def w(n,i=1): return [x['t'] for x in Z['woerter'] if rein(x['w'])==n.lower()][i-1]
def e(n,i=1): return [x['e'] for x in Z['woerter'] if rein(x['w'])==n.lower()][i-1]
def nach(n,t): return next(x['t'] for x in Z['woerter'] if rein(x['w'])==n.lower() and x['t']>=t-.01)
def nachE(n,t): return next(x['e'] for x in Z['woerter'] if rein(x['w'])==n.lower() and x['t']>=t-.01)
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
fuenf=w('Fünf'); rennt=w('rennt'); sind=w('Sind',1); sind=nach('sind',rennt); peterE=nachE('Peter',sind); nickst=w('nickst'); gross=w('Großer'); fehlerE=e('Fehler'); zieht=w('zieht'); puder=w('Nase')-.12; mik=w('Mikrofon')-.42; licht=w('Licht'); an=nach('an',licht); peter=nach('Peter',an); forsch=w('Vulkan-Forscher'); herr=w('Herr'); ausE=nachE('aus',herr); stille=w('Stille'); mill=w('Millionen'); duE=nachE('du',nach('sagst',mill)); naja=w('Na'); schreibt=w('schreibt'); sogar=w('sogar'); tunE=e('tun'); beruf=w('Beruf'); erst=w('Erst'); ganzen=w('ganzen')-.08; rappel=w('fliegt'); fliegt=nach('Tür',rappel)-.06; mann=w('Mann'); ich=nach('ich',mann); zeigt=w('zeigt'); wer=nach('wer',zeigt); dasE=nachE('das',wer); wack=w('wackelt'); rot=w('rot'); rumms=w('Rumms'); starren=w('starren')-.1; woher=w('Woher'); woherE=nachE('das',woher); a_=nach('a',woherE); b_=nach('b',a_); was=nach('was',b_)
# Betten
b('murmelbett',0,fuenf-.05,-26,aus=.1); b('klangteppich',0,fuenf-.05,-20,'spannung',aus=.1)
b('flurbett',fuenf,zieht+1.2,-25,aus=.8); b('klangteppich',fuenf,rennt-.1,-24,'ruhig',aus=.2)
b('murmelbett',zieht+.6,licht-.1,-22,ein=.8,aus=.2); b('klangteppich',zieht,licht-.15,-15,'treibend',aus=.1)
b('murmelbett',an+.3,herr,-28,ein=.3,aus=.5); b('klangteppich',an+.1,herr-.1,-21,'spannung',aus=.4)
b('summen',herr,naja+.1,-20,ein=1.5,aus=.3); b('klangteppich',naja+.5,tunE,-22,'verspielt',aus=.3)
b('klangteppich',erst,fliegt-.05,-19,'verspielt',aus=.06); b('klangteppich',ich,dasE,-20,'spannung',aus=.1); b('grollen',wack-.3,rumms,-12,ein=.6,aus=.05); b('grollen',rumms+.8,E,-20,ein=.6,aus=.1); b('klangteppich',woher,E,-18,'spannung',ein=.4,aus=.08,seed=1)
# 1 Countdown
k('funk',-7,0,.5); k('jacke',-9,.15,.5); k('klick',-3,w('Zwei')-.43); k('klick',-3,w('Zwei')); k('dumpf',-6,w('Drei'),h=1.2); k('wusch',-6,w('Und')-.02); k('quietschend',-13,w('Und')+.15); k('wusch',-9,w('Leute')-.1,h=1.2); k('bumm',-6,e('sind',1)+.05)
# 2 Flur
k('wusch',-4,fuenf-.1,h=.8); k('ticken',-9,fuenf+.15,1.1); k('blaetter',-8,nach('sitzt',fuenf)+.1,.8); k('jacke',-10,nach('sitzt',fuenf)+.5,.5); k('knistern',-11,w('Bewerbungsgespräch')-.1,.6); k('hebel',-4,w('Bewerbungsgespräch')+.55); k('werkzeug',-2,w('Hausmeister')+.08); k('jacke',-10,w('Hausmeister')+.35,.5,seed=1)
# 3 Leiterin
for i in range(5): k('schritte',-9+i*1.6,rennt+.02+i*.25,art='stein',seed=i)
k('sohle',-2,w('zu')-.3); k('keuchen',-9,peterE+.25,.9); k('funk',-14,peterE+.7,.4); k('klick',-9,nach('Peter',peterE+.1)+.1); k('jacke',-9,nickst,.4); k('ding',-9,nickst+.25); k('klaps',-1,fehlerE-.1,vorn=1); k('bumm',-4,gross+.02)
# 4 Gezogen
k('wusch',-1,zieht,h=.75); k('jacke',-5,zieht+.05,.7)
t=zieht+.35; i=0
while t<licht-.15: k('schritte',-8-(i%2)*1.5,t,art='stein',seed=i); t+=.244; i+=1
k('kofferrollen',-13,zieht+1.0,2.2); k('wusch',-8,w('Einer')-.15); k('tupf',5,puder-.03,vorn=1); k('hauch',-3,puder+.02,vorn=1); k('luftholen',-8,w('Nase')+.08,.25); k('niesen',0,w('Nase')+.27,vorn=1); k('wusch',-8,w('Einer',2)-.2,seed=1); k('wusch',-7,mik-.25,h=1.3); k('klett',0,mik+.36,vorn=1); k('klick',-3,mik+.5); k('boing',-9,w('Komisches')-.05,h=.8); k('kinderlachen',-17,w('Komisches')+.3,1.0); k('jacke',-2,licht-.22,.6,seed=1); k('wusch',-4,licht-.2,h=.65)
# 5 Live
for i,d in enumerate((.1,.24,.36,.46,.54)): k('hebel',-2+i*.4,licht+d,h=.9+.05*i)
k('lampenauf',-12,licht+.1,1.6); k('gong',-7,an+.25); k('wusch',-9,peter-.05); k('ding',-9,peter+.02,h=1.2); k('jacke',-7,forsch-.15,.5); k('stahl',-3,forsch+.42,vorn=1); k('dumpf',-4,forsch+.42); k('stuhl',-10,w('Alle')+.1); k('bass',-7,nach('an',w('Alle'))+.02,1.4)
# 6 Frage, dann fast still
k('wusch',-13,mill-.05); k('herzschlag',-5,ausE+.15,naja-ausE-.2,ein=.3,aus=.25); k('tropfen',-13,duE+2.0)
# 7 Er schreibt
k('stuhl',-10,naja+.1); k('kritzel',-4,schreibt,1.3); k('wusch',-8,sogar+.05); k('kritzel',-6,sogar+.2,1.4,h=1.15); k('kritzel',-9,sogar+.35,1.1,h=.9); k('tuscheln',-12,sogar+.1,1.4); k('tropfen',-10,tunE+.35); k('ticken',-12,tunE+.5,.8)
# 8 Lueften
k('werkzeug',-5,beruf+.02); k('jacke',-9,beruf+.1,.5); k('stahl',-10,w('lüften'),h=1.3); k('dumpf',-7,w('raus')); k('stahl',-5,ganzen+.33); k('wusch',-5,ganzen+.05); k('kofferrollen',-4,ganzen+.35,1.9); k('menge_erschrickt',-12,ganzen+.4)
# 9 Der echte Professor
k('dumpf',-4,rappel+.02); k('dumpf',-3,rappel+.47); k('tuerkrach',0,fliegt,vorn=1); k('wusch',-4,fliegt,h=.8); k('rennen',-7,fliegt+.2,1.0); k('sohle',-5,mann-.05,h=1.1); k('dumpf',-3,mann+.12); k('blaetter',-3,mann+.12,1.2); k('keuchen',-5,mann+.9,.9); k('schreck',-10,w('Atem')-.1); k('keuchen',-9,ich+1.0,.5,seed=1); k('wusch',-8,zeigt+.1); k('wusch',-9,wer+.1,h=.8,seed=1); k('bumm',-5,dasE+.1); k('tropfen',-9,dasE+.85)
# 10 Beben
t=wack+.05; i=0
while t<rumms-.1: k('stahl',-11+1.2*i*.6,t,h=1.3+.1*(i%3)); t+=.155+.03*(i%3); i+=1
k('geschirr',-4,wack+.1,.9); k('birnen',-6,wack+.5); k('geschirr',-4,rot-1.0,.8,seed=1); k('anstieg',-6,rumms-1.75,1.7,aus=.04)
k('explosion',1,rumms,2.6,vorn=1,aus=1.2); k('bass',0,rumms,1.9); k('birnen',-3,rumms+.1); k('stahl',0,rumms+.4,h=.9); k('stahl',-4,rumms+.64); k('stahl',-8,rumms+.8); k('menge_erschrickt',-7,rumms+.3); k('geschirr',-7,rumms+.5,.9)
k('wusch',-9,starren+.1); k('tropfen',-10,starren+.9); k('stahl',-11,woher+.2); k('herzschlag',-9,woherE+.1,1.3,ein=.1,aus=.2); k('ticken',-10,woherE+.2,1.1)
k('gong',-7,a_-.08); k('gong',-7,b_-.08,h=.84); k('streicher',-9,E-2.15,2.05); k('wusch',-10,a_-.3); k('wusch',-10,b_-.24,seed=1); k('stahl',-9,a_+.14); k('stahl',-9,b_+.14,h=1.1); k('wusch',-8,was-.1,h=.8); k('stahl',-5,was+.5); k('stahl',-9,was+.71,h=1.1); k('stahl',-4,was+1.0,h=.95); k('bumm',-3,E-.5,.5)
json.dump(L,open('../src/liveshow.ton.json','w'),ensure_ascii=False,indent=0)
sys.argv=['mischen.py','liveshow','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='liveshow.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda s: float(r.split(s)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.8,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_k.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_k.wav','-c:a','aac','-b:a','224k','tmp_k.m4a'],check=True); i,p=miss('tmp_k.m4a')
    if p<=-1.0: break
os.replace('tmp_k.wav',M); os.remove('tmp_k.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
