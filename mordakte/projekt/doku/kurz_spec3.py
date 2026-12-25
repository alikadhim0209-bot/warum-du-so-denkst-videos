# Schnittlisten fuer die ersten Folgen: Lars Mittank (la), Der Jaeger (ja), Zimmer 117 / Newnan (ne)
import json,re
from kurz_spec import D3 as _D,FO,Z
Z.update({'zweitausendneunzehn':'2019','sieben':'7','fünfzehn':'15','achtundzwanzig':'28','sechsundvierzig':'46','fünfhundert':'500','zweitausenddreiundzwanzig':'2023','achtunddreißig':'38','vierzig':'40','einhundertsiebzehn':'117','fünfzig':'50'})
D3=_D;UV='NACHGESTELLT · ES GILT DIE UNSCHULDSVERMUTUNG'
J=lambda *a,**k:_D(*a,o=UV,**k)
KL=[['thud',0,.5,.16],['thud',.22,.5,.16],['thud',.44,.55,.2]]
S3=dict(
la1=dict(film='lars',mus='b',titel='Lars Mittank, 2014',haken=['HINTER IHM IST','NIEMAND.'],shots=[
 D3('Dieser Mann','halle','out',.6,amb='raum',snd=[['heart',0,.5,3]]),FO('Aber hinter','echt',z0=1.1,z1=1.3,t='Die echte Aufnahme',t2='Flughafen Varna, 8. Juli 2014'),
 FO('Bulgarien','gold_a',t='Goldstrand, Bulgarien'),FO('Lars Mittank','lars_c',voll=False,t='Lars Mittank, 28'),D3('geht ganz','halle','in',1.2,amb='raum'),D3('Sechsundvierzig','halle','desk',1,amb='raum',snd=[['tick',0,.5],['tick',.5,.5],['tick',1,.5]]),
 FO('Und jetzt','echt',z0=1.35,z1=1.7),D3('Ohne Tasche','halle','out',5.5,amb='raum'),D3('Er klettert','zaun','x',6.2,dreh=[-.13,0],amb='wind'),D3('Dahinter','feld','still',2,amb='wind'),
 D3('Seitdem','feld','x',6,amb='wind'),FO('Was ist in','lars_b',z0=1.0,z1=1.12),D3('Und WER','arzt','who',4,snd=[['tuer_knarrt',0,.6]]),D3('Die ganze','feld','still',6)]),
la2=dict(film='lars',mus='c',titel='Lars Mittank, 2014',haken=['„BITTE SPERR SOFORT','MEINE KARTE!“'],shots=[
 D3('Kurz vor','flur','x',1.5,amb='raum'),D3('Ihr Sohn','flur','x',5,amb='raum'),D3('Hier ist','strasse','x',3,amb='nacht'),FO('Lars Mittank','lars_a',voll=False,t='Lars Mittank, 28',t2='allein in Bulgarien'),D3('am Ohr','arzt','talk',3),D3('in einem billigen','flur','x',3.4,amb='raum'),
 D3('Stunden später','strasse','x',6.5,amb='nacht'),D3('VIER Männer','strasse','schlag',1.2,amb='nacht',snd=[['boom',0,.5]]),D3('Wo er','strasse','x',.6,amb='nacht'),FO('Am Morgen','gold_b',t='Goldstrand',t2='wenige Kilometer vor Varna'),D3('und er klingt','halle','in',2,amb='raum'),
 D3('Doch dann','halle','desk',1.5,amb='raum',snd=[['riser','FLIEGEN',.35,1.4]]),D3('Dabei','arzt','talk',1.6),D3('Wer sind','strasse','schlag',2.2,amb='nacht',hell=.85),D3('Die ganze','flur','x',2)]),
la3=dict(film='lars',mus='b',titel='Lars Mittank, 2014',haken=['DIESE TÜR GEHT AUF.','ER RENNT.'],shots=[
 D3('Ein Mann','arzt','enter',1.4,snd=[['tuer_knarrt',0,.7]]),D3('Und ein','halle','out',1,amb='raum'),FO('Flughafen Varna','gold_a',z0=1.15,z1=1.25,t='Goldstrand bei Varna'),FO('Lars Mittank','lars_c',voll=False,t='Lars Mittank, 28'),D3('Sein Trommelfell','arzt','talk',8),
 D3('Der Arzt','arzt','talk',2),D3('Doch dann','arzt','enter',2),D3('Ein Mann kommt','arzt','who',2),D3('Lars beginnt','arzt','enter',7.4,snd=[['heart',0,.6,3]]),D3('Ich will','arzt','enter',9),D3('Er springt','halle','out',2.4,amb='raum'),FO('Alles lässt','echt',z0=1.2,z1=1.45,t='Die echte Aufnahme',t2='Flughafen Varna'),
 D3('Und der','arzt','who',7),D3('Sah Lars','feld','x',5,amb='wind'),D3('oder eine','feld','still',4,amb='wind'),D3('Die ganze','arzt','who',5)]),
la4=dict(film='lars',mus='c',titel='Lars Mittank, 2014',haken=['„WAS IST','CEFZIL 500?“'],shots=[
 D3('Was ist','flur','x',7,amb='raum'),D3('Das schreibt','flur','x',2.5,amb='raum'),D3('Stunden später','feld','still',2,amb='wind',snd=[['boom','WEG',.5]]),FO('Lars Mittank','lars_b',t='Lars Mittank, 28'),D3('ein Antibiotikum','arzt','talk',2.4),D3('Bei solchen','arzt','talk',7.4),D3('Angst','strasse','schlag',1,amb='nacht'),
 FO('Nach einer','lars_d',voll=False,t='Lars Mittank'),D3('Aber der','arzt','talk',1.4),D3('Die Detektei','strasse','x',3.4,amb='nacht'),D3('Einer von','halle','desk',1.4,amb='raum'),D3('Und geschlagen','strasse','schlag',2.4,amb='nacht',snd=[['thud','geschlagen',.6]]),D3('Waren die','halle','out',2,amb='raum'),D3('Die ganze','feld','still',6)]),
ja1=dict(film='jaeger',mus='b',titel='Der Jäger von Rickenbach',haken=['ZWEI SCHÜSSE.','DANN ZUR FEIER?'],shots=[
 J('Zwei Schüsse','hof','licht',2,amb='wind',snd=[['boom','Schüsse',.5]]),J('Und danach','hof','nfh',1.5,amb='wind'),FO('Rickenbach','ibach',t='Der Hotzenwald',t2='Ibach, nahe Rickenbach'),J('Mahdi ben','zimmer','anruf',2),J('Im Haus','hof','nfh',6,amb='wind'),J('Am Tag','hof','streit',2,amb='wind'),J('Am Abend','hof','weg',.3,amb='nacht',snd=[['schritte_schnee',0,.4,3]]),
 J('Nur fünfzig','hof','weg',8.6,amb='nacht',dreh=[-.1,0]),J('Mahdi ben','hof','licht',6,amb='wind'),J('Er wurde','zimmer','leer',2),J('Die Schüsse','polizei','x',8),J('Es geht','hof','streitweit',2,amb='wind'),FO('Aber war','lgluft',t='Landgericht Freiburg',t2='Blick vom Münster'),J('oder MORD','saal','hoch',3),J('Die ganze','hof','schluss',2)]),
ja2=dict(film='jaeger',mus='c',titel='Der Jäger von Rickenbach',haken=['WAS LAG','IM RHEIN?'],shots=[
 J('Ein Taucher','unten','x',7,dreh=[-.08,0],amb='jet'),J('Es ist mit','unten','fund',3,amb='jet',snd=[['boom','MASCHENDRAHT',.5]]),J('Breisach','oben','x',2,amb='see'),J('Es sind','unten','fund',7,amb='jet'),J('Die DNA','zimmer','anruf',3),J('seit Monaten','zimmer','leer',3),J('Die Polizei','polizei','x',7.4),J('Sie befragt','hof','nfh',3,amb='wind'),J('gleich neben','hof','streitweit',6,amb='wind'),
 J('Einer von','hof','nfh',8,amb='wind'),FO('Zunächst','lehenbach',z0=1.0,z1=1.12,t='Rickenbach'),J('Doch knapp','polizei','x',6.4),J('geht genau','polizei','x',8.4,snd=[['boom','POLIZEI',.45]]),J('Er wird','hof','licht',3,amb='wind'),FO('Aber warum','ibach',z0=1.1,z1=1.2,t='Der Hotzenwald'),J('Die ganze','oben','x',6)]),
ja3=dict(film='jaeger',mus='b',titel='Der Jäger von Rickenbach',haken=['6 JAHRE, 10 MONATE.','URTEIL WEG!'],shots=[
 J('Sechs Jahre','saal','hoch',2),J('Und dann','saal','tuer',4,snd=[['boom','WEG',.55]]),J('Ein Jäger','hof','weg',.1,tempo=.8,amb='nacht'),J('Das Gericht','saal','bank',2),J('In Tunesien','zimmer','anruf',2.4),J('Wäre mein','zimmer','leer',2),J('Sie zieht','saal','blick',2),J('Und sie','saal','bank',7),J('Das Urteil','saal','hoch',6,snd=[['papier',0,.6]]),
 FO('Seit Dezember','lgluft',t='Landgericht Freiburg',t2='Blick vom Münster'),J('Jetzt ist','saal','tuer',2),J('Auch lebenslang','saal','bank',4),J('Bis zum','saal','blick',5),J('Und welcher','hof','licht',3,amb='wind'),J('Die ganze','saal','hoch',4)]),
ja4=dict(film='jaeger',mus='c',titel='Der Jäger von Rickenbach',haken=['40 WAFFEN LEGAL.','EINE NICHT.'],shots=[
 J('Rund vierzig','hof','streit',7.6,dreh=[.05,0],amb='wind'),J('Und in','hof','nfh',2,amb='wind',snd=[['boom','NICHT',.5]]),FO('Der Jäger','ibach',t='Der Hotzenwald',t2='Ibach, nahe Rickenbach'),J('seinen Nachbarn','hof','streitweit',2,amb='wind'),J('Zuerst sagt','polizei','x',7.6),J('Durch das','hof','licht',2.4,amb='wind'),J('auf Deutsch','hof','licht',4,amb='wind'),J('Aber eine','zimmer','anruf',2),J('Mahdi ben','zimmer','anruf',6),
 J('Und wer','polizei','x',9),J('Er ging','hof','weg',1.2,amb='nacht',snd=[['schritte_schnee',0,.5,2]]),J('Vor Gericht','saal','hoch',2),J('nach einer','saal','blick',3),J('Was ist','hof','licht',3,amb='wind'),J('Die ganze','hof','schluss',2)]),
ne1=dict(film='newnan',mus='b',titel='Zimmer 117, 2020',haken=['SIE KLOPFEN.','NIEMAND ÖFFNET.'],shots=[
 D3('Die Polizei','motel','klopf',1,10,amb='nacht',snd=KL),D3('Niemand öffnet','motel','tuer',3,10,amb='nacht'),D3('Und sie','motel','weg',1,10,amb='nacht'),D3('Dahinter','motel','tuer',6,10,snd=[['boom','ERSCHOSSEN',.55]]),FO('Newnan','i85',t='Bei Newnan, Georgia',t2='Aufnahme von 1984'),D3('Nachts hören','motel','luft',2,10,amb='nacht'),D3('Die Beamten','motel','gang',1,10,amb='nacht'),
 D3('Auch zu','motel','klopf',5,10,amb='nacht',snd=KL),D3('Sie finden','motel','leer',3,10,amb='nacht'),D3('Und fahren','motel','weg',2,10,amb='nacht'),D3('Aber eine','motel','mutter',1,10),D3('Also fährt','motel','mutter',5,10),D3('Mehr als','motel','auf',1.6,10,snd=[['tuer_knarrt','geht',.6]]),
 D3('Und der','platz','ford',2,10,amb='nacht'),D3('Der hatte','platz','mann',4,10,amb='nacht'),D3('Wie konnte','motel','leer',5,10,amb='nacht'),D3('Die ganze','motel','tuer',4,10)]),
ne2=dict(film='newnan',mus='c',titel='Zimmer 117, 2020',haken=['EIN JUNGE NENNT','DEN NAMEN.'],shots=[
 D3('Ein Junge','platz','junge',1,10,amb='nacht'),D3('Und die','platz','junge',5,10,amb='nacht'),FO('Newnan','i85',t='Bei Newnan, Georgia',t2='Aufnahme von 1984'),D3('In drei','motel','luft',3,10,amb='nacht'),D3('Zuerst glaubt','veranda','fern',2,10,amb='nacht'),FO('Der Verdächtige','flur',t='Bundesgericht Newnan',t2='Symbolbild, 2024'),D3('Da fallen','platz','mann',3,10,amb='nacht',snd=[['boom','SCHÜSSE',.55]]),D3('Viele haben','motel','leer',2,10,amb='nacht'),
 D3('Aber kaum','motel','gang',1.5,10,amb='nacht'),D3('Dann kommt','platz','junge',2,10,amb='nacht'),D3('Auf einem','platz','ford',2,10,amb='nacht'),D3('Darin','platz','fenster',2,10,amb='nacht'),D3('eine MASKE','tisch','maske',.3,10),D3('Handschuhe','tisch','maske',3.8,10),D3('Munition','tisch','maske',8,10),D3('Und die Hülsen','tisch','huelsen',1,10),D3('Aber woher','tisch','koffer',3,10),D3('Die ganze','platz','ford',4,10)]),
ne3=dict(film='newnan',mus='b',titel='Zimmer 117, 2020',haken=['2 PISTOLEN WEG.','6 TOTE.'],shots=[
 D3('Bei einem','tisch','koffer',2,10),D3('Zwei Tage','motel','luft',2,10,amb='nacht',snd=[['boom','SECHS',.55]]),FO('Newnan','i85',t='Bei Newnan, Georgia',t2='Aufnahme von 1984'),D3('Zwei Freunde','veranda','fern',3,10,amb='nacht'),D3('Drei Menschen','motel','leer',4,10,amb='nacht'),D3('Ein Mann','platz','mann',2,10,amb='nacht'),D3('Drei Tatorte','veranda','leer',3,10,amb='nacht'),D3('Und alle','tisch','huelsen',2.5,10),
 D3('Der Täter','veranda','auto',3,10,amb='nacht'),D3('Die Polizei','platz','suche',3,10,amb='nacht'),D3('Drogen','tisch','maske',5.5,10),D3('Ein klares','platz','ford',5,10,amb='nacht'),D3('Er selbst','motel','weg',1.4,10,amb='nacht'),FO('Sechs Familien','gericht',t='Bundesgericht Newnan',t2='Symbolbild, 2024'),FO('Und was','saal',t='Gerichtssaal in Newnan',t2='Symbolbild, 2024'),D3('Die ganze','motel','tuer',3,10)]),
)
R_=lambda *a,**k:_D(*a,o='SZENEN NACHGESTELLT',**k)
S3.update(
re1=dict(film='rebecca',mus='c',titel='Rebecca Reusch, 2019',haken=['7:46 UHR.','DANACH: NICHTS.'],shots=[
 R_('Sieben Uhr','zimmer','handy',.4,amb='raum'),R_('Und danach','zimmer','handy',3.6,amb='raum',snd=[['boom','NIE',.45]]),R_('Berlin','haus','luft',1,amb='wind'),R_('Rebecca Reusch','haus','front',1,amb='wind'),R_('Sie übernachtet','zimmer','sofa',1,amb='raum'),R_('Am Morgen','haus','strasse',2,amb='wind'),
 R_('Schon um','zimmer','mail',.5,amb='raum'),R_('Eine Stunde','zimmer','mail',4,amb='raum'),R_('In der','klasse','x',1,amb='raum'),R_('Die Ermittler','haus','fenster',1,amb='wind'),R_('Rebecca hat','haus','tuer',1.5,amb='wind'),R_('Aber einen','suche','wald',2,amb='wind'),R_('Ihre Familie','haus','front',5,amb='wind'),R_('Kein Anruf','zimmer','leer',2,amb='raum'),
 R_('Was geschah','haus','tuer',5,amb='wind'),R_('Die ganze','haus','luft',4,amb='wind')]),
re2=dict(film='rebecca',mus='b',titel='Rebecca Reusch, 2019',tempo=1.15,haken=['WARUM FEHLT','DIE DECKE?'],shots=[
 R_('Ein Mädchen','haus','front',2,amb='wind'),R_('Und mit','zimmer','decke',1,amb='raum',snd=[['riser','DECKE',.3,1.2]]),R_('Berlin','haus','luft',2,amb='wind'),R_('hat bei','zimmer','sofa',2,amb='raum'),R_('Am Morgen','zimmer','leer',1,amb='raum'),R_('Ihr Rucksack','sachen','reihe',.8,7),R_('und eine','sachen','kamera',1),R_('Ist sie','haus','tuer',1,amb='wind'),
 R_('Eine Nachbarin','haus','fenster',3,amb='wind'),R_('Sie habe','haus','strasse',1,amb='wind'),R_('Am Tag','haus','strasse',5,amb='wind'),R_('Doch ein','haus','front',6,amb='wind'),R_('Irrt sie','haus','fenster',5,amb='wind'),R_('Seitdem gibt','klasse','x',3,amb='raum'),R_('Und die Decke','zimmer','decke',4,amb='raum'),
 R_('Hat Rebecca','zimmer','leer',3,amb='raum'),R_('oder jemand','haus','tuer',5,amb='wind'),R_('Die ganze','haus','luft',5,amb='wind')]),
re3=dict(film='rebecca',mus='b',titel='Rebecca Reusch, Suche 2025',tempo=1.16,weg=['Er wurde zweimal festgenommen und zweimal freigelassen.'],haken=['SIE SUCHEN KEINE','LEBENDE PERSON.'],shots=[
 R_('Über hundert','suche','linie',1,amb='wind'),R_('Und die','suche','bagger',1,amb='wind',snd=[['boom','KEINE',.45]]),R_('Brandenburg','suche','wald',1,amb='wind'),R_('Seit mehr','haus','front',2,amb='wind'),R_('Sie war','zimmer','sofa',3,amb='raum'),R_('Jetzt kommen','suche','drohne',1,amb='wind'),R_('Suchhunde','suche','linie',4,amb='wind'),R_('sogar ein','suche','bagger',4,amb='wind'),
 R_('Schon zweitausendneunzehn','suche','wald',4,amb='wind'),R_('In Seen','wasser','x',1,amb='see'),R_('Gefunden wurde','wasser','x',5,amb='see'),R_('Mehr als','suche','linie',7,amb='wind'),R_('Es gibt','haus','tuer',1,amb='wind'),R_('Er bestreitet','haus','fenster',2,amb='wind'),R_('Angeklagt wurde','haus','front',5,amb='wind'),
 R_('Und trotzdem','suche','drohne',5,amb='wind'),R_('WAS hat','suche','bagger',7,amb='wind'),R_('Die ganze','suche','wald',6,amb='wind')]))
W=json.load(open('/home/user/doku/kurz/wahl.json'))
TE={}
for k,s in S3.items():
    s['v']=W[k]
    if k in TE:s['tempo']=TE[k]
