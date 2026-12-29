// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild (t = Filmzeit in s). Nur gespeicherte Klänge
const SPITZ={'neu-faden_schnappt':.01,'alltag-klebeband':.12,'neu-klaps_stoff':.05,'neu-einatmen_schreck_frau':.11,'alltag-stuhl_knarrt':.54,'alltag-stuhl_knarrt_2':.62,'horror-stuhl_ruecken_1':.68,'horror-stuhl_1':.68,'alltag-schritte_teppich':1.62,'alltag-schritte_teppich_2':1.22,'effekt-tada':.02,'effekt-sturzpfeifen':.22,'alltag-schublade_auf':.60,'alltag-stoff_wolle':.76,'effekt-plopp':.12,'effekt-plopp_2':.22,'alltag-schritte_stein':1.34,'horror-spannung_steigt':4.40,'effekt-thud':.74,'alltag-stoff_jacke':.68,'alltag-treffer_tief':.12,'mensch-schnauben_wut':.20,'effekt-whoosh_sanft':.54,'mensch-lachen_leise_frau':.50,'alltag-papier_leicht':.36,'neu-mann_mhm':.27,'horror-lichtschalter_1':.02,'neu-hauch':.21,'mensch-lachen_leise_mann':.24,'mensch-lachen_leise_mann_3':.18,'effekt-wisch_schnell':.20,'effekt-glitzer':.38,'eigene-crew-jubel':.46,'effekt-aufladen':1.98,'neu-metall_wischen':.41,'effekt-swish':.38,'alltag-klick_trocken':.16,'horror-turm_strom_aus':.72};
const k=(klang,t,vol,o={})=>({klang,ab:0,versatz:+Math.max(0,t-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o});
const bett=(klang,a,z,vol,o={})=>({klang,ab:0,versatz:a,dauer:+(z-a).toFixed(3),schleife:true,vol,rein:.2,raus:.2,...o});
const ENDE=69.337;
// Schere: Klingen reiben, dann der Schnitt
const schnitt=(t,v=1)=>[k('neu-metall_wischen',t-.05,.16*v,{von:.22,dauer:.30,raus:.08}),k('neu-faden_schnappt',t,.42*v),k('alltag-klick_trocken',t+.03,.14*v)];
const rutsch=(t,v=.22,o={})=>k('horror-stuhl_ruecken_1',t+.10,v,{von:.42,dauer:.42,rein:.03,raus:.12,...o});
const streich=(t,v=.12)=>k('alltag-stoff_wolle',t,v,{von:.45,dauer:.55,raus:.2});
export default[{ende:.015,ab:0},
  // Raumklang: Stube, gegenüber, Straße, Stube, 1970, Fenster, Nachbarn, Stube
  bett('alltag-amb_wohnung',0,25.6,.60,{rein:.01}),bett('raum-grillen_nacht',25.3,29.5,.40),bett('raum-voegel_garten',29.35,31.9,.70),
  bett('alltag-amb_wohnung',31.8,47.75,.60,{von:3}),bett('alltag-amb_wohnung',47.65,59.5,.60,{von:6}),bett('raum-voegel_garten',47.70,59.4,.16,{von:4}),
  bett('raum-grillen_nacht',59.4,63.45,.32,{von:5}),bett('alltag-amb_wohnung',63.40,ENDE,.60,{von:1,raus:.01}),
  // Uhr und Fernseher: Rauschen und Brummen nur, solange einer läuft
  bett('alltag-uhr_tickt',0,9.1,.06,{rein:.01}),bett('horror-turm_rauschen',3.7,5.3,.05),bett('neu-trafo_brummen',9.15,25.25,.06),bett('horror-turm_rauschen',9.15,20.65,.045,{von:2}),
  bett('alltag-uhr_tickt',31.85,34.25,.10),bett('neu-trafo_brummen',34.25,38.05,.07),bett('horror-turm_rauschen',44.70,45.75,.06),
  bett('neu-trafo_brummen',50.10,58.12,.06,{raus:.02}),bett('horror-turm_rauschen',50.10,52.85,.045),bett('horror-turm_rauschen',57.66,58.12,.07,{raus:.02}),
  bett('alltag-uhr_tickt',52.85,56.3,.08,{von:.5}),bett('horror-turm_rauschen',65.16,67.30,.07,{von:3}),bett('alltag-uhr_tickt',67.3,ENDE,.06,{von:1,raus:.01}),
  // Musik: verspielt, beim Zweifel gespannt, 1970 fröhlich, vor den Nachbarn still. Am Ende führt sie in den Anfang
  bett('musik-verspielt_1',0,15.92,.17,{rein:.01,raus:.15}),bett('musik-froehlich_ukulele',15.95,18.0,.17,{rein:.03,raus:.12}),bett('musik-verspielt_1',18.9,31.8,.16,{von:8}),
  bett('musik-spannung_1',31.8,38.02,.17,{rein:.3,raus:.04}),bett('musik-spannung_1',45.6,47.75,.16,{von:6,raus:.08}),bett('musik-warm_1',48.0,52.85,.16,{rein:.4}),
  bett('musik-verspielt_1',53.2,58.1,.16,{von:14,raus:.03}),bett('musik-verspielt_1',58.7,61.45,.16,{von:20,raus:.25}),bett('musik-froehlich_ukulele',63.43,65.0,.20,{von:4,rein:.02,raus:.25}),
  bett('musik-verspielt_1',66.7,ENDE,.16,{von:5,rein:.3,raus:.01}),
  // 1 Schnipp
  ...schnitt(.27),k('neu-einatmen_schreck_frau',.52,.13),k('effekt-swish',1.0,.07),...schnitt(1.62,.8),k('alltag-stoff_wolle',2.45,.10,{von:.45,dauer:.5,raus:.2}),k('neu-metall_wischen',2.25,.09),
  k('alltag-schritte_teppich',3.2,.08,{von:.8,dauer:.8,raus:.2}),
  // 2–4 kleben, Mama, Pst
  streich(4.05,.16),k('effekt-plopp_2',4.38,.10),k('neu-klaps_stoff',4.72,.26),k('alltag-klebeband',4.76,.20),k('effekt-squeak',5.05,.07),
  k('effekt-wisch_schnell',5.56,.10),k('neu-klaps_stoff',5.84,.10),
  k('neu-hauch',6.88,.14),k('alltag-schritte_teppich_2',7.45,.16,{von:.4,dauer:1.2,tempo:1.15,raus:.2}),k('alltag-stuhl_knarrt',7.72,.26,{von:.3}),k('neu-klaps_stoff',8.76,.10),
  // 5 Fachmann
  ...[9.62,10.24,10.86].map(t=>k('effekt-ding',t,.035,{dauer:.25,raus:.2})),k('effekt-wisch_schnell',11.45,.09),k('alltag-stoff_jacke',11.75,.09,{von:.4,dauer:.6,raus:.2}),
  // 6 vor und zurück
  rutsch(12.60),rutsch(12.95),rutsch(13.29,.24),k('effekt-squeak',13.40,.09),rutsch(13.96),rutsch(14.20),rutsch(14.43),k('alltag-stuhl_knarrt',14.72,.17,{von:.3,dauer:.6,raus:.2}),k('alltag-stuhl_knarrt_2',15.12,.17,{von:.4,dauer:.6,raus:.2}),
  // 7–8 Rot! Nein
  k('effekt-glitzer',16.05,.15),k('effekt-thud',16.28,.12),k('effekt-tada',16.75,.17),...[17.01,17.22,17.43,17.64].map(t=>k('neu-klaps_stoff',t,.07)),
  k('effekt-sturzpfeifen',18.65,.10,{tempo:.9}),k('neu-hauch',19.25,.09),k('neu-klaps_stoff',19.92,.13),k('effekt-swish',19.75,.09),k('neu-klaps_stoff',20.44,.13),k('effekt-plopp',20.42,.08),
  // 9–10 Schublade, Mama schneidet, alle kleben
  k('neu-klaps_stoff',20.95,.20),k('alltag-schublade_auf',21.68,.36),k('effekt-thud',21.74,.10),
  ...schnitt(22.60,.95),...schnitt(23.02,.85),...schnitt(23.44,.75),k('alltag-klebeband',23.62,.15),k('neu-klaps_stoff',23.64,.13),k('alltag-klebeband',24.02,.17),k('neu-klaps_stoff',24.03,.14),k('alltag-klebeband',24.40,.18),k('alltag-stoff_jacke',24.68,.12,{von:.4,dauer:.6,raus:.2}),k('neu-hauch',24.92,.08),
  // 11 gegenüber: je ein Lichtschalter
  k('effekt-whoosh_sanft',26.05,.13),k('horror-lichtschalter_1',26.44,.30),k('neu-klaps_stoff',26.82,.12),k('horror-lichtschalter_1',27.13,.30),rutsch(27.30,.14),rutsch(27.60,.14),k('horror-lichtschalter_1',27.86,.30),streich(28.15,.12),k('effekt-whoosh_sanft',28.42,.12),k('effekt-squeak',28.75,.07),
  // 12 Straße: Schritte, Stolpern am Bordstein, Bündel gefangen
  k('alltag-schritte_stein',30.35,.24,{von:.3,dauer:1.3,tempo:1.3,raus:.15}),k('effekt-thud',30.90,.17),k('effekt-swish',31.0,.09),k('neu-klaps_stoff',31.35,.17),k('alltag-schritte_stein',31.75,.20,{von:1.0,dauer:.6,raus:.15}),
  // 13–14 Zweifel, weiter zurück
  k('neu-mann_mhm',32.55,.10),k('alltag-stoff_wolle',33.05,.09,{von:.45,dauer:.5,raus:.2}),k('neu-klaps_stoff',33.76,.20),k('mensch-schnauben_wut',33.85,.11),
  rutsch(34.74,.26),rutsch(35.12,.26),rutsch(35.44,.28),rutsch(36.30,.28),rutsch(36.74,.30),k('alltag-stuhl_knarrt',37.30,.24),k('effekt-aufladen',37.86,.11,{von:1.0,raus:.05}),k('effekt-whoosh_sanft',38.0,.16),
  // 15 Rums
  k('effekt-holz_treffer',38.09,.50),k('alltag-treffer_tief',38.09,.34),k('effekt-thud',38.11,.20),k('alltag-stuhl_knarrt_2',38.40,.14,{von:.5,dauer:.5,raus:.2}),k('alltag-stoff_jacke',38.72,.17,{von:.3}),k('alltag-stoff_wolle',39.38,.26),k('effekt-thud',39.40,.13),
  k('alltag-klick_trocken',39.62,.13),k('alltag-stuhl_knarrt',40.75,.15,{von:.3,dauer:.6,raus:.2}),
  // 16 Erster April
  k('effekt-whoosh_sanft',42.38,.13),k('alltag-treffer_tief',42.41,.24),k('effekt-ding',42.42,.13,{dauer:1,raus:.6}),k('effekt-sturzpfeifen',43.98,.10,{tempo:.8}),k('effekt-swish',44.52,.09),k('alltag-klebeband',44.80,.17),k('alltag-stoff_wolle',45.50,.09,{von:.45,dauer:.4,raus:.15}),
  // 17–18 Zorn, ohne Luft acht Jahre weiter
  k('mensch-schnauben_wut',45.80,.17),k('alltag-treffer_tief',47.36,.10),k('effekt-whoosh_sanft',47.70,.17),k('effekt-ding',47.72,.12,{dauer:.9,raus:.6}),
  k('alltag-stuhl_knarrt_2',49.30,.22,{von:.35}),k('alltag-papier_leicht',49.80,.20),
  // 19–20 Jubel, Zeitung, Kalender
  k('horror-lichtschalter_1',50.13,.12),k('neu-klaps_stoff',51.80,.12),k('effekt-glitzer',51.95,.10),...[51.97,52.24,52.51,52.78].map(t=>k('neu-klaps_stoff',t,.12)),
  k('alltag-papier_leicht',53.0,.22,{dauer:.6,raus:.2}),k('effekt-plopp',53.13,.08),k('alltag-papier_leicht',53.70,.14,{dauer:.6,raus:.2}),k('effekt-whoosh_sanft',54.90,.11),k('alltag-treffer_tief',55.0,.20),k('effekt-ding',55.02,.12,{dauer:1,raus:.6}),k('neu-mann_mhm',55.75,.13),
  // 21 Stecker raus, pusten
  k('alltag-stuhl_knarrt',56.45,.15,{von:.3,dauer:.6,raus:.2}),k('effekt-swish',56.60,.09),k('alltag-schritte_teppich',57.35,.15,{von:.8,dauer:1.0,raus:.2}),
  k('effekt-plopp',58.12,.34),k('alltag-klick_trocken',58.12,.26),k('horror-turm_strom_aus',58.22,.20,{von:.4,dauer:1.0,raus:.4}),k('neu-hauch',59.05,.24),k('effekt-ding',59.30,.05,{dauer:.4,raus:.3}),
  // 22–23 zum Fenster, das Grinsen stirbt; Spannung steigt leise und bricht am Schnitt ab
  k('alltag-schritte_teppich_2',60.10,.14,{von:.5,dauer:1.2,raus:.2}),k('mensch-lachen_leise_mann',60.35,.14),k('mensch-lachen_leise_mann_3',61.20,.14,{dauer:.45,raus:.1}),
  k('effekt-glitzer',61.45,.07,{dauer:.6,raus:.3}),k('effekt-glitzer',61.98,.06,{dauer:.6,raus:.3}),k('effekt-glitzer',62.52,.06,{dauer:.6,raus:.3}),
  k('horror-spannung_steigt',63.41,.17,{von:2.4,dauer:2.01,rein:.3,raus:.01}),k('effekt-aufladen',63.41,.13,{von:.9,rein:.1,raus:.01}),
  // 24 Farbe
  k('alltag-treffer_tief',63.43,.34),k('effekt-tada',63.43,.24),k('eigene-crew-jubel',63.62,.15,{dauer:1.25,rein:.01,raus:.3}),k('effekt-wisch_schnell',64.92,.09),
  // 25 zwei Schläge auf den grauen Kasten
  k('effekt-holz_treffer',65.98,.30),k('alltag-treffer_tief',65.98,.12),k('effekt-holz_treffer',66.36,.30),k('alltag-treffer_tief',66.36,.12),k('effekt-sturzpfeifen',66.95,.07,{tempo:.8}),
  // 26 und wieder die Schere
  k('alltag-schritte_teppich',67.60,.08,{von:1.1,dauer:.6,raus:.2}),k('neu-einatmen_schreck_frau',68.22,.10),k('neu-metall_wischen',68.62,.20),k('effekt-whoosh_sanft',69.0,.09,{dauer:.78,raus:.02})
];
