F=30
START='Ein Toter ohne Namen'
NEU=[('open','Ein toter Mann am Strand. Geputzte Schuhe … und kein Name. Und in einer versteckten Tasche: ein Zettel mit zwei Wörtern. Es ist zu Ende. Wer war dieser Mann?'),
('zurueck','Aber einer der Zeugen kommt am nächsten Morgen zurück.'),
('zettel','Und das Seltsamste … fehlt noch: der Zettel.'),
('vier','Und vier Dinge passen hier einfach nicht zusammen.'),
('name','Und dann, nach über siebzig Jahren … taucht ein Name auf.')]
d3=lambda f,m,o='nachgestellt',amb='raum',**k:('3d',dict(f=f,m=m,o=o,amb=amb,**k))
st=lambda m,o='nachgestellt',**k:d3('strand',m,o,'see',**k)
c=lambda w,x:(w,)+x
ZG='nach Zeugenaussagen nachgestellt'
MUSIK='c'
# --- Anfang
O('zeit','1. DEZEMBER 1948',u='Adelaide, Australien',ab=.3,d=3.4,s=64)
N('open',[st('luft',snd=[['boom',.05,.3]]),c('Geputzte',st('schuhe',snd=[['heart',.1,.25,5]])),c('Und in',d3('tisch','zettel',dd=8,snd=[['papier',0,.3,2.5]])),c('Es ist',('foto',dict(f='zettel',c='Der echte Zettel',c2='„Tamám Shud“: Es ist zu Ende',zz=.14,snd=[['boom',0,.4]]))),c('Wer war',st('nachtnah'))])
O('titel','DER MANN OHNE NAMEN',u='Der Somerton-Fall',ab=0,d=2.2)
X(2.2,'3d',dict(f='strand',m='nacht',o='nachgestellt',amb='see',ab=2,snd=[['boomtail',.05,.5]]))
O('zeit','30. NOVEMBER 1948, ABENDS',ab=.3,d=4,s=60)
V(0,[st('abend',ZG,dd=18),c('Ein Mann im',st('treppe',ZG)),c('die Schuhe',st('schuhe',ZG)),c('Zwei Paare',st('abend',ZG,ab=9,dd=19))])
V(1,[st('morgen',dd=8),c('Kein Ausweis',st('schuhe',ab=2))])
V(2,[('foto',dict(f='ort',zz=.12)),c('ein winziges',d3('tisch','zettel',dd=9))])
V(4,[('foto',dict(f='grab',c='Sein Grab in Adelaide',c2='jahrzehntelang ohne Namen',zz=.1)),c('Heute sagen',d3('tisch','bueste','Symbolszene'))],von='Über siebzig')
O('klein','Szenen nachgestellt · Gesichter erfunden',ab=0,d=6,y=180)
V(6,[st('meer')],von='Und eine')
# --- Kapitel 1
KAP('Der Unbekannte','b','mensch')
V(8,[('karte',dict(k='k_aus',von=[134.0,-27.0,1.0],bis=[138.56,-34.95,2.6],pk=[[144.96,-37.81,'Melbourne'],[138.6,-34.93,'Adelaide',0,1]],zw=['Adelaide','Süden']))])
V(9,[('foto',dict(f='ort',zz=.1)),c('ein Mann etwa',st('luft',ab=3)),c('Was fehlt',st('morgen',ab=5,dd=12)),c('Irgendwo',('foto',dict(f='heim',zz=.1))),c('Aber niemand',st('leer'))])
# --- Kapitel 2
KAP('Der letzte Tag','c','tag')
V(11,[('foto',dict(f='bahnhof',c='Der Bahnhof von Adelaide',c2='Aufnahme von 1929',zz=.14)),c('Die Polizei',d3('bahnhof','ankunft','Annahme der Polizei',dd=9))])
V(12,[d3('bahnhof','fuesse','Annahme der Polizei',snd=[['schritte_holz',0,.2,5]]),c('Die benutzt',d3('bahnhof','leer'))])
O('zeit','ZWISCHEN 11 UND 12 UHR',u='Die Gepäckaufbewahrung',ab=.3,d=4.5,s=60)
V(13,[d3('bahnhof','koffer',dd=9),c('Ziemlich sicher',d3('bahnhof','kofnah')),c('Und gegen',d3('bahnhof','fuesse','Annahme der Polizei',ab=2)),c('Die Fahrkarte',st('meer'))])
O('gross','7 STUNDEN',u='ohne einen einzigen sicheren Zeugen',ab='Über sieben',d=4.6,s=230,c='#f5c518')
V(14,[d3('bahnhof','leer',ab=3,dd=11),c('Über sieben',st('leer',dd=8,snd=[['boom',0,.3]])),c('Wo war',st('meer',ab=3,snd=[['heart',0,.25,6]]))])
O('zeit','GEGEN 19 UHR',ab=.3,d=3.4,s=64)
V(15,[st('arm','nach der Aussage von John Lyons',dd=17.9)])
O('zeit','GEGEN 19:30 UHR',ab=.3,d=3.4,s=64)
V(16,[st('oben',ZG,dd=15),c('Der Mann',st('treppe',ZG)),c('Sein Gesicht',st('oben',ZG,ab=9,dd=15))])
V(17,[st('nacht',dd=11),c('Irgendwann',st('nachtnah',snd=[['heart',0,.2,4]]))])
N('zurueck',[st('fund',dd=12)])
# --- Kapitel 3
KAP('Der Fund','d','fund')
O('zeit','1. DEZEMBER 1948, 6:30 UHR',ab=.2,d=3.6,s=60)
V(19,[st('fund',ab=4,dd=12.4),c('Diesmal',st('luft',ab=2,snd=[['boomtail',0,.35]]))])
O('zeit','KEIN AUSWEIS. KEIN GELD.',ab='Von einem',d=4.2,s=70)
V(20,[('foto',dict(f='ort',zz=.13)),c('eine Busfahrkarte',st('morgen',dd=14)),c('Von einem',st('nachtnah',ab=2))])
V(21,[d3('tisch','glas','Symbolszene'),c('Das Herz',d3('tisch','labor','Symbolszene',dd=12)),c('Sie vermuten',d3('tisch','glas','Symbolszene',ab=3,snd=[['heart',.2,.2,5]]))])
O('zeit','14. JANUAR 1949',u='Der braune Koffer',ab=.3,d=4,s=64)
V(22,[d3('bahnhof','kofnah'),c('Das Etikett',d3('tisch','koffer',dd=13)),c('Und ein auffälliges',d3('tisch','garn')),c('Mit genau',('foto',dict(f='koffer',c='Ermittler mit dem Koffer',c2='Polizeifoto, Januar 1949',zz=.1)))])
O('gross','KEANE',u='Der Name auf drei Sachen',ab='Keane',d=3.2,s=230,c='#f5c518')
V(23,[d3('tisch','garn',ab=4),c('Die Polizei',('foto',dict(f='koffer',c='Ermittler mit dem Koffer',c2='Polizeifoto, Januar 1949',zz=.14)))])
O('zeit','WAS WIR WISSEN',u='Wo er lag. Und dass der Koffer wohl seiner war.',ab='Wir wissen',d=4.4,s=60)
O('zeit','WAS WIR NICHT WISSEN',u='Wer er war. Wie er starb.',ab='Wir wissen nicht',d=5,s=60)
V(24,[st('luft',ab=4),c('Wir wissen nicht',st('leer',ab=2))])
N('zettel',[d3('tisch','zettel',dd=6,snd=[['papier',.4,.3,2.5]])])
# --- Kapitel 4
KAP('Der Zettel und das Buch','d','buch')
V(26,[('foto',dict(f='zettel',c='Der echte Zettel',c2='„Tamám Shud“, auf Deutsch: Es ist zu Ende',zz=.12)),c('aus der letzten',d3('tisch','seite'))])
O('zeit','JULI 1949',ab=.3,d=3,s=64)
V(27,[d3('tisch','buch',dd=15),c('Er sagt',st('meer',ab=5)),c('Die abgerissene',d3('tisch','buch',ab=11,dd=14.4,snd=[['papier',0,.3,2]]))])
V(28,[d3('tisch','seite',snd=[['heart',.2,.2,6]]),c('mehrere Zeilen',('foto',dict(f='code',c='Die Buchstaben aus dem Buch',c2='Polizeifoto, 1949',zz=.14))),c('Fachleute',d3('tisch','seite',ab=4)),c('Vielleicht bedeuten',('foto',dict(f='code',zz=.06)))])
V(29,[('karte',dict(k='k_strand',von=[138.52,-34.985,1.1],bis=[138.512,-34.989,2.0],pk=[[138.5117,-34.9922,'Fundort (ungefähr)',0,1],[138.5165,-34.9880,'ihre Adresse (ungefähr)']],zw=['Telefonnummer','jungen'])),c('Sie sagt',st('leer',ab=1)),c('Ein Polizist',d3('tisch','bueste','Symbolszene'))])
N('vier',[st('schuhe',ab=3,snd=[['heart',.1,.25,4]])])
# --- Kapitel 5
KAP('Vier Ungereimtheiten','c','fragen')
O('zeit','1  KEINE ETIKETTEN',ab='Erstens',d=5,s=64,y=330)
V(31,[d3('tisch','garn',ab=1),c('Das klingt',d3('bahnhof','fuesse',TH) if 0 else d3('bahnhof','leer',ab=2)),c('Aber nach',d3('tisch','koffer',ab=5,dd=14))])
O('zeit','2  SAUBERE SCHUHE',ab='Zweitens',d=5,s=64)
V(32,[st('schuhe'),c('Das kann',st('treppe',ab=3)),c('Oder dass',d3('tisch','garn',ab=5))])
O('zeit','3  GIFT OHNE SPUR',ab='Drittens',d=5,s=64)
V(33,[d3('tisch','labor','Symbolszene',ab=5,dd=14),c('Aber es',d3('tisch','glas','Symbolszene',ab=2))])
O('zeit','4  DER SPÄTE ZETTEL',ab='Viertens',d=4,s=64)
V(34,[d3('tisch','zettel',ab=1,dd=8),c('Die Tasche',('foto',dict(f='ort',zz=.12)))])
O('gross','Zufall oder Absicht?',u='Schreib deine Vermutung in die Kommentare',ab='Zufall',d=6.5,s=130)
V(35,[st('nacht',ab=1,dd=12)])
# --- Kapitel 6
KAP('Drei Theorien','c','theorien')
O('zeit','DER SPION',u='Verdacht aus dem Kalten Krieg',ab=.9,d=5,s=70)
V(37,[d3('bahnhof','fuesse','reine Spekulation')])
pr=['fehlende Etiketten','rätselhafte Buchstaben','Beginn des Kalten Krieges']
V(38,[('pc',dict(bg=['bahnhof','ankunft',{},1,16],pro=pr,con=[],zw=['Etiketten','Buchstaben','Kalte'])),c('Dagegen',('pc',dict(f='code',pro=pr,con=['kein einziges Dokument','Buchstaben evtl. bedeutungslos'],zv=[-9]*3,zw=['kein','harmlose'])))])
O('zeit','EINE FREMDE TAT',u='nie festgestellt',ab=.3,d=5,s=70)
V(39,[st('nacht',ab=5,dd=16)])
V(40,[st('schatten','Zeugenaussage, nicht bewiesen',dd=14.4,snd=[['heart',.5,.25,8]]),c('Und erst',st('nachtnah','spätere Aussage, nicht bewiesen'))])
pr=['Ärzte hielten Unnatürliches für möglich'] if 0 else ['natürlicher Tod unwahrscheinlich','Zeugin sah einen Fremden']
V(41,[('pc',dict(bg=['strand','schatten',{},5,18],pro=pr,con=[],zw=['unwahrscheinlich','Fremden'])),c('Dagegen',('pc',dict(bg=['strand','luft',{},1,14],pro=pr,con=['keine Wunden, Sand unberührt','er lag abends schon dort'],zv=[-9,-9],zw=['keine','derselbe'])))])
O('zeit','ER WOLLTE STERBEN',u='möglich, nicht bewiesen',ab=.3,d=5,s=70)
V(42,[st('meer',ab=1)])
pr=['der Zettel: zu Ende','keine Spur von anderen']
V(43,[('pc',dict(f='zettel',pro=pr,con=[],zw=['Zettel','keine'])),c('Dagegen',('pc',dict(bg=['strand','leer',{},2,12],pro=pr,con=['kein Abschiedsbrief','kein Mittel gefunden'],zv=[-9,-9],zw=['Abschiedsbrief','nichts']))),c('Auch der',st('nacht',ab=3,dd=14))])
N('name',[d3('tisch','bueste','Symbolszene',ab=3,snd=[['riser',.3,.2,3]])])
# --- Kapitel 7
KAP('Ein Name nach 74 Jahren','b','neu')
O('zeit','2021',u='Das Grab wird geöffnet',ab=.3,d=4,s=90)
V(45,[('foto',dict(f='grab',zz=.14)),c('Und ein Jahr',d3('tisch','haar','Symbolszene'))])
V(46,[d3('tisch','bueste','Symbolszene',dd=14),c('Über die',d3('tisch','haar','Symbolszene',ab=3,dd=16)),c('Am Ende',st('luft',ab=5))])
O('zeit','CARL „CHARLES“ WEBB',u='geboren 1905 in Melbourne · nicht amtlich bestätigt',ab=.3,d=7,s=66)
O('zeit','KEANE',u='derselbe Name wie im Koffer',ab='Keane',d=4,s=90)
V(47,[d3('bahnhof','ankunft','nachgestellt',ab=2,dd=14),c('Er war',d3('bahnhof','fuesse',ab=3)),c('Und ab',d3('bahnhof','leer',ab=3)),c('Seine Schwester',('foto',dict(f='koffer',zz=.12)))])
O('gross','99,99 %',u='so sicher ist sich der Forscher',ab='neunundneunzig',d=4.6,s=230,c='#f5c518')
O('zeit','NICHT AMTLICH BESTÄTIGT',u='Stand Dezember 2026',ab='Bis heute',d=6,s=60)
V(48,[d3('tisch','haar','Symbolszene',ab=5,dd=16),c('Aber die Polizei',('foto',dict(f='heim',zz=.12))),c('Bis heute',('foto',dict(f='grab',zz=.06))),c('Und selbst',st('nachtnah',ab=4))])
# --- Schluss
KAP('Was bleibt','b','fazit')
V(50,[st('leer',dd=16),c('Vielleicht war er ein',st('morgen',ab=3,dd=12)),c('Das ist',st('meer',ab=2))])
O('gross','Spion, fremde Tat oder Abschied?',u='Schreib es in die Kommentare',ab='Spion',d=6,s=110)
V(51,[st('nacht',dd=18)])
O('zeit','MORDAKTE',u='Abonniere für den nächsten Fall',ab='abonniere',d=4.5,s=90)
V(52,[st('nacht',ab=9.4,dd=18)])
