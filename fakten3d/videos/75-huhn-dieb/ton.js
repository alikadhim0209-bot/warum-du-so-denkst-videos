// Ton: jedes Geräusch liegt mit seinem gemessenen Höhepunkt genau auf dem Bild. Zeiten sind Filmsekunden (Stimme fest), daher ab:0
const SPITZ={"alltag-buchseite": 1.68, "alltag-einatmen_nase": 1.54, "alltag-filzstift": 0.46, "alltag-kind_schnuppert": 0.2, "alltag-klebeband": 0.12, "alltag-klick_trocken": 0.16, "alltag-ladenglocke": 0.08, "alltag-loeffel_ab": 0.38, "alltag-muenze": 0.0, "alltag-muenzen_rasseln": 0.28, "alltag-muenzen_rasseln_2": 0.18, "alltag-papier_leicht": 0.36, "alltag-schaum": 0.06, "alltag-schritte_stein_2": 0.02, "alltag-stift_schreibt": 0.6, "alltag-stoff_jacke": 0.68, "alltag-stoff_wolle": 0.76, "alltag-stuhl_knarrt": 0.54, "alltag-treffer_tief": 0.12, "alltag-tuer_zu": 0.12, "alltag-uhr_tickt": 0.0, "effekt-boing": 0.14, "effekt-ding": 0.0, "effekt-flap": 1.12, "effekt-gasp": 1.14, "effekt-glitzer": 0.38, "effekt-plopp": 0.12, "effekt-splat": 0.04, "effekt-squeak": 0.0, "effekt-summen": 0.88, "effekt-swish": 0.38, "effekt-tada": 0.02, "effekt-trommel": 0.0, "effekt-whoosh_sanft": 0.54, "effekt-wisch_schnell": 0.2, "horror-herzschlag": 0.04, "horror-spannung_steigt": 4.4, "horror-vorhang_1": 0.9, "horror-vorhang_2": 1.74, "mensch-erschrecken_mann": 0.12, "mensch-seufzer_frau": 0.3, "neu-einatmen_schreck_frau": 0.11, "neu-frau_hm": 0.06, "neu-hauch": 0.21, "neu-klaps_stoff": 0.05, "neu-korb_knarzen": 0.3, "neu-mann_pfeift_unschuldig": 0.44, "neu-radiergummi": 0.6, "neu-tischventilator": 0.51, "neu-zurueckspulen": 0.23};
const vor=(q,o)=>SPITZ[q]?(SPITZ[q]-(o.von||0))/(o.tempo||1):0;
const a=(T,klang,vol,o={})=>{const v=T-vor(klang,o);return v>=0?{klang,ab:0,versatz:+v.toFixed(3),vol,...o}:{klang,ab:0,versatz:0,vol,...o,von:+((o.von||0)-v*(o.tempo||1)).toFixed(3)}};
const fl=(klang,von,bis,vol,o={})=>({klang,ab:0,versatz:von,...(bis?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
const S=(satz,wort)=>wort?{satz,wort}:{satz};
const brumm=(von,bis,vol=.055,o={})=>fl('neu-tischventilator',von,bis,vol,{rein:.12,raus:.12,...o});
export default [{ende:.015,ab:0},
  // Raumklang: Salon, Straße, Salon, Versuchsraum, Salon
  fl('alltag-amb_cafe',0,S(3),.12,{rein:.01,raus:.25}),fl('raum-einkaufsstrasse',6.75,9.55,.16,{rein:.25,raus:.25}),fl('raum-einkaufsstrasse',9.40,11.45,.05,{rein:.1,raus:.2}),
  fl('alltag-amb_cafe',11.40,S(22),.10,{rein:.2,raus:.3}),fl('alltag-amb_cafe',51.45,56.50,.09,{rein:.25,raus:.05}),fl('alltag-amb_cafe',58.95,null,.11,{rein:.2,raus:.01}),
  // Hauben brummen bis zum Ding
  brumm(11.45,S(22),.05,{rein:.3,raus:.3}),brumm(51.45,55.28,.05,{rein:.3}),brumm(55.22,56.57,.11,{rein:.1,raus:.03}),
  fl('effekt-summen',45.72,51.45,.055,{rein:.1,raus:.2}),
  // Musik
  fl('musik-verspielt_1',0,S(3),.15,{rein:.01,raus:.2}),fl('musik-verspielt_1',7.0,9.45,.13,{von:7,rein:.3,raus:.25}),fl('musik-verspielt_1',11.45,18.30,.13,{von:12,rein:.25,raus:.06}),
  fl('musik-verspielt_1',20.40,S(10),.12,{von:20,rein:.2,raus:.3}),fl('musik-verspielt_1',25.80,31.25,.13,{von:4,rein:.2,raus:.05}),fl('musik-verspielt_1',32.95,37.6,.12,{von:14,rein:.15,raus:.3}),
  fl('musik-spannung_1',37.8,45.1,.12,{rein:.5,raus:.3}),fl('musik-spannung_2',51.6,56.50,.13,{rein:.3,raus:.04}),fl('musik-verspielt_1',62.15,null,.15,{von:26.98,rein:.12,raus:.01}),
  // 0: Tür, Schritte, Huhn schwingt
  a(.03,'alltag-ladenglocke',.34),a(.14,'alltag-schritte_stein_2',.34),a(.52,'alltag-schritte_stein_2',.32),a(.92,'alltag-schritte_stein_2',.34),a(1.32,'alltag-schritte_stein_2',.30),a(1.86,'effekt-swish',.34),a(2.02,'alltag-tuer_zu',.28),a(2.75,'effekt-gasp',.24),
  // 1: Kamm fällt
  a(4.02,'alltag-loeffel_ab',.42),a(3.45,'alltag-schritte_stein_2',.24),a(3.95,'alltag-schritte_stein_2',.22),
  // 2: Theke
  a(4.60,'effekt-splat',.55),a(5.13,'alltag-muenzen_rasseln',.42),a(5.50,'alltag-muenzen_rasseln_2',.34),a(5.45,'alltag-stoff_jacke',.22),a(6.28,'alltag-ladenglocke',.34),a(6.0,'alltag-schritte_stein_2',.26),a(6.35,'alltag-schritte_stein_2',.26),
  // 3: Gehweg
  a(7.25,'alltag-schritte_stein_2',.24),a(7.75,'alltag-schritte_stein_2',.24),a(8.22,'effekt-ding',.12,{dauer:.7,raus:.5}),a(8.75,'neu-mann_pfeift_unschuldig',.30),a(8.55,'alltag-muenzen_rasseln_2',.18),
  // 4: Scheibe
  a(9.48,'neu-klaps_stoff',.40),a(9.72,'effekt-squeak',.34),a(10.02,'neu-hauch',.30),a(10.24,'effekt-squeak',.38,{tempo:.88}),a(10.55,'horror-vorhang_1',.32),a(10.95,'neu-hauch',.26),
  // 5: Polizistin
  a(11.62,'alltag-papier_leicht',.36),a(12.40,'effekt-ding',.10,{dauer:.7,raus:.5}),a(13.10,'alltag-stoff_jacke',.28),a(14.62,'alltag-klick_trocken',.36),
  // 6: Huhn in der Luft
  a(15.55,'effekt-whoosh_sanft',.20),a(16.15,'effekt-swish',.24),a(16.85,'alltag-stoff_wolle',.26),a(17.35,'effekt-flap',.36),a(17.80,'effekt-flap',.32,{tempo:1.1}),
  // 7: Stutzen
  a(18.55,'alltag-stift_schreibt',.12,{dauer:.4,raus:.2}),fl('alltag-uhr_tickt',19.35,20.42,.30,{rein:.03,raus:.05}),a(20.25,'neu-frau_hm',.24),
  // 8: Bart ja nein, Folie
  a(21.30,'effekt-plopp',.16),a(21.95,'alltag-papier_leicht',.26,{tempo:1.3}),a(22.20,'effekt-wisch_schnell',.34),a(22.42,'neu-klaps_stoff',.52),a(22.55,'mensch-seufzer_frau',.36),a(22.95,'alltag-papier_leicht',.24),
  // 9: Und du?
  a(23.44,'effekt-swish',.28),a(25.18,'effekt-boing',.18,{tempo:.9}),
  // 10: Stift
  a(25.98,'alltag-papier_leicht',.30),a(26.60,'effekt-whoosh_sanft',.16),a(27.18,'neu-klaps_stoff',.28),a(27.66,'alltag-filzstift',.36),a(27.98,'neu-radiergummi',.26),
  // 11, 12: Spiegel
  a(28.45,'alltag-klebeband',.36),a(29.10,'effekt-glitzer',.20),a(31.30,'effekt-wisch_schnell',.26),a(31.36,'alltag-treffer_tief',.42),a(32.20,'neu-frau_hm',.20,{tempo:.9}),
  // 13: Der da
  a(33.10,'effekt-swish',.26),a(33.56,'effekt-wisch_schnell',.44),a(33.80,'alltag-stuhl_knarrt',.44),a(34.02,'effekt-trommel',.26,{dauer:.6,raus:.3}),a(34.10,'mensch-erschrecken_mann',.36),
  // 14: Schaum
  a(35.18,'effekt-plopp',.42),a(35.55,'alltag-schaum',.34),a(36.02,'effekt-splat',.22,{tempo:1.2}),a(36.98,'effekt-squeak',.16,{tempo:1.2}),a(37.15,'effekt-plopp',.24,{tempo:.8}),
  // 15: Nasen
  a(37.80,'alltag-kind_schnuppert',.34),a(38.15,'alltag-einatmen_nase',.28),a(39.05,'effekt-swish',.18),
  // 16: Korb
  a(40.15,'alltag-stoff_wolle',.36),a(39.70,'neu-korb_knarzen',.34),a(40.70,'effekt-boing',.26),a(40.70,'alltag-treffer_tief',.50),a(41.30,'neu-einatmen_schreck_frau',.40),a(41.42,'neu-klaps_stoff',.34),
  // 17: Vorhang
  a(42.75,'horror-vorhang_2',.28),fl('horror-herzschlag',42.9,45.0,.16,{rein:.3,raus:.2}),a(43.80,'alltag-schritte_stein_2',.28),a(43.98,'alltag-schritte_stein_2',.24),a(44.30,'alltag-stoff_jacke',.18),a(44.75,'alltag-stoff_jacke',.16),
  // 18, 19: Versuch
  a(45.54,'alltag-klick_trocken',.50),a(46.0,'neu-klaps_stoff',.14),a(47.45,'effekt-swish',.16,{tempo:.8}),a(48.25,'effekt-swish',.16,{tempo:.8}),a(48.88,'alltag-klick_trocken',.38),a(49.35,'alltag-stift_schreibt',.24),a(50.15,'neu-frau_hm',.20),a(50.90,'alltag-stift_schreibt',.38),a(51.30,'effekt-plopp',.16,{tempo:1.2}),
  // 20: Tarnung
  a(52.20,'effekt-swish',.22),a(52.72,'alltag-treffer_tief',.38),
  // 21, 22: Uhr, Ding, Stille, Münzen
  a(54.1,'alltag-schritte_stein_2',.18),a(54.5,'alltag-schritte_stein_2',.18),fl('alltag-uhr_tickt',55.28,56.50,.42,{rein:.02,raus:.02}),a(56.55,'horror-spannung_steigt',.26,{von:3.3}),a(56.55,'effekt-ding',.50),
  a(57.60,'alltag-muenzen_rasseln',.26),a(57.95,'effekt-gasp',.36),a(58.40,'alltag-papier_leicht',.12),
  // 23, 24: unter der Haube, die ganze Zeit
  a(59.30,'effekt-whoosh_sanft',.22),a(59.62,'alltag-treffer_tief',.60),a(59.72,'alltag-buchseite',.24),a(60.15,'alltag-muenzen_rasseln_2',.24),a(61.05,'neu-zurueckspulen',.34),a(61.58,'neu-zurueckspulen',.28,{tempo:1.15}),
  // 25: Beweis
  a(62.35,'effekt-swish',.30),a(62.55,'effekt-tada',.20),a(63.02,'alltag-muenze',.34),a(63.45,'alltag-schritte_stein_2',.10),a(63.80,'alltag-schritte_stein_2',.08),a(64.55,'alltag-ladenglocke',.30,{dauer:.45,raus:.05}),
].filter(q=>!q.klang||q.vol>.001);
