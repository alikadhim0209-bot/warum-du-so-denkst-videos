"""Ton der Folge ziegen: schreibt ../src/ziegen.ton.json aus den Wortzeiten, mischt und begrenzt so, dass auch der AAC-Ton hoechstens -1 dBTP hat.
Statt "neue_folge.sh ziegen ton" aufrufen (in arbeit/ziegen/ton): python3 ziegen_ton.py
Zusaetzliche ElevenLabs-Geraeusche aus film3d/fakten/sfx: feuer_an, strom_knistern (als Feuerbett)."""
import json, os, runpy, subprocess, sys
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0,H); import sammlung as SA
W=H
while not os.path.isdir(W+'/film3d/fakten/sfx'): W=os.path.dirname(W)
F=os.path.relpath(W+'/film3d/fakten/sfx',SA.O)
SA.T['feuer_an']=[(F+'/feuer_an',0,1.25)]; SA.T['feuerbett']=[(F+'/strom_knistern',.1,5.6)]; SA.BETT.add('feuerbett')
Z=json.load(open('../src/ziegen.zeit.json'));_w=lambda n,i=1:[x['t'] for x in Z['woerter'] if x['w'].strip('.,!?:„“').lower()==n.lower()][i-1]
E=Z['dauer'];t9=_w('Futter')+.5;t57=_w('Kalifornien');t62=min(_w('Bodo',3)-.35,t57+3.9)
L=[]
def k(name,laut,w=None,nr=1,v=0,t=None,d=None,art=None,h=None,**o):
    e={'name':name,'laut':laut}
    if w: e['wort']=w; e['nr']=nr; e['versatz']=v
    else: e['t']=t
    if d: e['dauer']=d
    op={}
    if art: op['art']=art
    if h: op['hoehe']=h
    if op: e['optionen']=op
    e.update(o); L.append(e)
def b(name,von,bis,laut,art=None,**o):
    e={'name':name,'von':von,'bis':bis,'laut':laut}; 
    if art: e['optionen']={'art':art}
    e.update(o); L.append(e)
# Betten und Musik
b('vogelzwitschern',0,29.3,-17); b('wind',29.1,t57,-12,ein=1.2); b('wind',33.3,46.2,-9,ein=.3,seed=5); b('wind',t57,t62,-15); b('grillen',14.3,29.1,-20); b('vogelzwitschern',t57,E,-20,seed=3)
b('klangteppich',0,29.1,-21,'verspielt',aus=.3); b('klangteppich',30.0,33.3,-21,'spannung',ein=.8); b('klangteppich',33.3,46.3,-18,'treibend',aus=.08); b('klangteppich',t9,t62,-21,'ruhig',ein=.6); b('klangteppich',t62,E,-21,'verspielt',aus=.3,seed=4)
# 1 Auftakt
k('motor',-9,t=0,d=2.2,art='lkw',aus=.8); k('schritte',-5,t=0.02,art='stein'); k('kinderlachen',-5,t=0.1,d=1.0,vorn=1)
k('metall',-9,'bestellt'); k('wusch',-3,'fünfhundert',v=.05); k('wusch',-4,'Ziegen',v=.1,seed=1); k('boing',-7,'Ziegen',v=.25)
k('kauen',-5,'fressen'); k('rascheln',-5,'ganzen',v=-.2); k('kauen',-6,'Garten',seed=1); k('schnappen',-1,'weg'); k('plopp',-5,'weg',v=.1)
k('lachen',-3,'Lachen',art='mann'); k('platschen',-4,'Pool'); k('klick',-7,'Rufst'); k('oma_hm',-7,'Mira',v=-.1); k('kauen',-7,t=12.3); k('tropfen',-6,'satt')
# 2 Wochen
k('wusch',-4,'Drei'); k('stoppuhr',-11,t=14.5,d=1.9); k('rascheln',-7,t=15.1,d=.9); k('kauen',-8,'gefressen'); k('kauen',-5,'Gras'); k('holzbruch',-7,'Büsche',d=.5); k('rascheln',-5,'Büsche',v=-.1); k('wusch',-5,'Dann',2)
k('schnappen',-3,'Unterhose',v=.1); k('schirm',-4,'Unterhose',v=.55,d=.6); k('boing',-1,'Leine',v=.02); k('klick',-3,'Leine'); k('schnappen',0,'Halm',v=.1); k('kauen',-5,'Halm',v=.35); k('knirschen',-6,'knistert'); k('ding',-7,'Sonne'); k('aufatmen',-5,'pur',v=.35)
# 3 Wind
k('wusch',0,'dreht',v=.12,h=.8); k('metall',-5,'dreht',v=.1); k('knarzen',-9,'Wind',v=.1); k('schirm',-5,'Wind',d=.8); k('schreck',-7,'Berg',v=.15); k('einschlag',-4,'orange',art='tief',h=.7)
# 4 Feuer
k('wusch',-1,'springt',v=.12,h=.7); k('zischen',-8,t=33.4,d=2.4); k('holzbruch',-4,'Busch',1,d=.5); k('wusch',-1,'Busch',1,v=.1,seed=1,h=.7); k('holzbruch',-3,'Busch',2,d=.5,seed=1); k('wusch',0,'Busch',2,v=.12,h=.65)
k('donner',-7,'Hang',d=1.8,h=.8); k('zischen',-9,t=36.0,d=1.6); k('schritte',-6,'Bodo',2,art='stein') ; k('metall',-6,'hält'); k('dampf',-8,'Gartenschlauch',d=1.1)
k('knarzen',-10,'Heraus'); k('glibber',-6,'Heraus',v=.3,d=.5,art='druck')
for a in (.24,.48,.72): k('plopp',0,'drei',2,v=a,h=1+a*.5,vorn=1)
k('seufzer',-6,'Tropfen',v=.5)
k('donner',-5,'rollen',d=1.9,h=.7); k('wusch',-3,'Haus',h=.7); k('zischen',-8,'Haus',d=1.2); k('herz',-5,t=44.1,d=2.1); k('einschlag',-3,'Zehn',art='tief'); k('einschlag',-1,'Fünf',art='tief'); k('wusch',-1,'plötzlich',h=.6)
# echtes Feuer (film3d): Knistern als Bett, Auflodern auf den Spruengen
b('feuerbett',30.9,t57,-9,ein=1.5); b('feuerbett',33.3,50.4,-5,ein=.2,seed=3)
k('feuer_an',-1,'springt',v=.05); k('feuer_an',0,'Busch',1,v=.02,h=.9); k('feuer_an',0,'Busch',2,v=.05,h=.8); k('feuer_an',-2,'rollen',h=.75); k('feuer_an',1,'plötzlich',v=.1,h=.7)
# 5 Hoehepunkt: kurz fast still, dann Schlag in drei Schichten
k('einschlag',3,'plötzlich',v=.14,art='tief',h=.7,vorn=1); k('aufprall',2,'plötzlich',v=.14,art='dumpf',vorn=1); k('donner',0,'plötzlich',v=.16,d=2.4,h=.75); k('glitzer',-7,'stehen',d=1.6); k('luftholen',-5,'stehen',v=.5); k('wusch',-4,'Futter',v=.35)
# 6 Aufschnitt
k('wusch',-5,t=t9,h=.8); k('zischen',-8,t=t9,d=1.0); k('kauen',-4,'haben',seed=1); k('schritte',-7,'Ziegen',2,art='stein'); k('dampf',-2,'weggefressen',d=.9); k('kauen',-3,'weggefressen',v=.25); k('tada',-7,'weggefressen',v=.35,d=.9)
# 7 Museum und Pool
k('hubschrauber',-9,t=t57+.15,d=2.6,ein=.5,aus=.8); k('wusch',-5,'Museum',v=-.2); k('applaus',-9,'Museum',v=.1,d=1.7); k('ding',-7,'retten')
k('platschen',-3,'Bodo',3,v=-.1); k('tropfen',-4,'Pool',2,v=.1); k('dampf',-3,'qualmt',d=.9); k('tropfen',-5,'Schnurrbart',v=.35,seed=1); k('schritte',-5,'Neben',art='stein'); k('kauen',-4,'Ziege',1,v=.3); k('boing',-2,'Unterhose',2,v=.1); k('seufzer',-3,t=E-.9,vorn=1)
json.dump(L,open('../src/ziegen.ton.json','w'),ensure_ascii=False,indent=0)
sys.argv=['mischen.py','ziegen','--sprache','de','--bild']; runpy.run_path('mischen.py',run_name='__main__')
M='ziegen.de.mix.wav'
def miss(f): r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr; g=lambda k: float(r.split(k)[-1].split()[0]); return g('I:'),g('Peak:')
for d in (-1.8,-2.2,-2.6,-3.0,-3.5):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M,'-af',f'aresample=192000,alimiter=limit={10**(d/20):.4f}:attack=3:release=60:level=disabled,aresample=48000','-c:a','pcm_s24le','tmp_z.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','tmp_z.wav','-c:a','aac','-b:a','224k','tmp_z.m4a'],check=True); i,p=miss('tmp_z.m4a')
    if p<=-1.0: break
os.replace('tmp_z.wav',M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')
