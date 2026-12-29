// Ton: jedes Geräusch liegt mit seinem gemessenen Höhepunkt genau auf dem Bild. Zeiten sind Filmsekunden aus timing.json (Stimme fest), daher ab:0
const SPITZ={"alltag-buchseite":1.68,"alltag-ladenglocke":0.08,"alltag-loeffel_ab":0.38,"alltag-muenze":0.0,"alltag-muenzen_kasse":0.08,"alltag-muenzen_rasseln":0.28,"alltag-papier_leicht":0.36,"alltag-papier_schieben":0.5,"alltag-papier_schwer":1.06,"alltag-schritte_teppich":1.62,"alltag-schritte_teppich_2":1.22,"alltag-stoff_jacke":0.68,"alltag-stoff_jacke_2":0.7,"alltag-stoff_jacke_3":0.66,"alltag-stoff_wolle":0.76,"alltag-tasse_ab":0.0,"alltag-tasse_laut":0.04,"alltag-treffer_tief":0.12,"alltag-tuer_zu":0.12,"alltag-tuerklingel":0.04,"effekt-aufladen":1.98,"effekt-boing":0.14,"effekt-ding":0.0,"effekt-muenze_hell":0.02,"effekt-munch":0.58,"effekt-paper":1.24,"effekt-plopp":0.12,"effekt-plopp_2":0.22,"effekt-swish":0.38,"effekt-tada":0.02,"effekt-whoosh2":0.56,"effekt-whoosh_sanft":0.54,"effekt-wisch_schnell":0.2,"horror-muenzen_4":1.3,"mensch-erschrecken_mann_2":0.08,"mensch-lachen_leise_frau":0.5,"mensch-lachen_leise_frau_2":0.82,"mensch-lachen_leise_frau_3":0.72,"mensch-lachen_leise_mann":0.24,"mensch-lachen_leise_mann_2":0.76,"mensch-lachen_leise_mann_3":0.18,"mensch-schnauben_wut":0.2,"mensch-schnauben_wut_3":0.16,"neu-buegel_an_tuer":0.39,"neu-einatmen_schreck_frau":0.11,"neu-gabel_fliesen":0.07,"neu-klaps_stoff":0.05,"neu-platte_schieben":0.93,"neu-schieberegler":0.24,"neu-stoff_auswringen":0.12,"neu-trommelwirbel_stopp":2.33};
const vor=(q,o)=>SPITZ[q]?(SPITZ[q]-(o.von||0))/(o.tempo||1):0;
const a=(T,klang,vol,o={})=>{const v=T-vor(klang,o);return v>=0?{klang,ab:0,versatz:+v.toFixed(3),vol,...o}:{klang,ab:0,versatz:0,vol,...o,von:+((o.von||0)-v*(o.tempo||1)).toFixed(3)}};
const fl=(klang,von,bis,vol,o={})=>({klang,ab:0,versatz:von,...(bis?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
const S=(satz,wort)=>wort?{satz,wort}:{satz};
export default [{ende:.015,ab:0},
  // Raumklang: Stube mit Regen am Fenster, Versuchsraum, Stube, Läden, Stube
  fl('alltag-amb_wohnung',0,S(12),.16,{rein:.01}),fl('alltag-regen_fenster',0,S(12),.07,{rein:.01}),
  fl('alltag-amb_flur',22.10,S(14),.14,{rein:.3}),
  fl('alltag-amb_wohnung',26.30,S(34),.16),fl('alltag-regen_fenster',26.30,S(34),.07),fl('alltag-uhr_tickt',30.95,S(18),.12,{rein:.15,raus:.2}),
  fl('raum-einkaufsstrasse',59.55,S(38),.045,{rein:.25}),
  fl('alltag-amb_wohnung',65.25,null,.16,{raus:.01}),fl('alltag-regen_fenster',65.25,null,.07,{raus:.01}),
  // Musik: Lücken vor Einschlag, Stutzen und Schluss
  fl('musik-verspielt_1',1.75,S(12),.15,{rein:.25}),fl('musik-warm_1',22.15,S(14),.13,{rein:.3}),fl('musik-spannung_1',26.35,S(15,'neben'),.14,{raus:.06}),
  fl('musik-verspielt_2',33.05,S(23),.15,{rein:.25,raus:.10}),fl('musik-verspielt_1',43.30,S(31,'wirkt'),.14,{von:8,raus:.25}),fl('musik-spannung_2',56.40,S(34),.13),
  fl('musik-verspielt_2',59.60,S(40),.15,{von:6}),fl('musik-spannung_1',68.30,S(42,'größere'),.14,{raus:.05}),fl('musik-verspielt_1',71.90,S(44),.13,{von:12,rein:.2,raus:.12}),
  // 0, 1: Mantel aus dem Paket
  a(.10,'alltag-papier_schwer',.42),a(.20,'alltag-stoff_jacke',.40),a(.42,'neu-einatmen_schreck_frau',.26),a(1.05,'alltag-papier_leicht',.24),a(1.13,'effekt-ding',.13,{dauer:.9,raus:.6}),
  a(3.12,'alltag-stoff_jacke_2',.38),a(3.55,'alltag-stoff_jacke_3',.34),a(4.40,'effekt-swish',.24),a(4.62,'alltag-stoff_jacke',.42),a(4.76,'alltag-papier_leicht',.30),
  // 2: tippen, Schranktür
  a(5.64,'neu-klaps_stoff',.42),a(6.18,'neu-klaps_stoff',.50),a(6.20,'mensch-schnauben_wut',.24),a(6.50,'neu-buegel_an_tuer',.34),a(6.88,'alltag-tuer_zu',.55),
  // 3: Leo
  a(7.24,'alltag-tuerklingel',.28),a(7.55,'alltag-schritte_teppich',.45),a(7.78,'alltag-papier_schwer',.26),a(8.12,'alltag-stoff_wolle',.42),a(8.30,'effekt-swish',.22),a(9.05,'effekt-ding',.15,{dauer:.9,raus:.6}),a(9.8,'alltag-stoff_wolle',.22),
  // 4: Jubel
  a(10.36,'effekt-tada',.22),a(10.75,'mensch-lachen_leise_frau_3',.36),a(11.6,'alltag-schritte_teppich_2',.30),a(12.15,'mensch-lachen_leise_mann',.22),
  // 5: Torte
  a(13.36,'neu-platte_schieben',.44),a(14.29,'alltag-tasse_ab',.40),a(14.36,'effekt-plopp',.28),
  // 6: Münzen
  ...[0,1,2,3,4,5,6].map(i=>a(14.86+i*.122,'alltag-muenze',.36+.02*i,{tempo:1+.04*i})),a(15.62,'alltag-muenzen_rasseln',.20),a(16.05,'alltag-treffer_tief',.34),
  // 7: Prospekte
  a(17.30,'alltag-stoff_wolle',.20),a(18.36,'alltag-tasse_laut',.18),a(18.50,'effekt-paper',.38),a(19.02,'alltag-papier_leicht',.34,{tempo:1.2}),a(19.35,'alltag-papier_leicht',.34,{tempo:1.3}),a(19.70,'alltag-buchseite',.32,{tempo:1.2}),a(20.10,'effekt-ding',.15,{dauer:.8,raus:.5}),
  // 8: Sofa
  a(20.96,'effekt-boing',.28),a(21.45,'mensch-lachen_leise_frau',.30),a(22.24,'neu-klaps_stoff',.30),
  // 9: Versuch
  a(22.95,'effekt-whoosh_sanft',.12),a(23.60,'effekt-plopp',.20),a(24.05,'effekt-plopp_2',.20),a(25.05,'neu-schieberegler',.42),a(25.50,'neu-schieberegler',.46,{tempo:1.1}),a(25.62,'effekt-ding',.18,{dauer:1.0,raus:.6}),
  // 10, 11: Gabel, Knall
  a(27.55,'alltag-loeffel_ab',.22),fl('mensch-herzschlag_laut',27.2,S(15,'neben'),.10,{rein:.4,raus:.06}),a(29.05,'neu-buegel_an_tuer',.32),a(29.60,'alltag-stoff_jacke_2',.38),a(29.98,'effekt-aufladen',.20),
  a(30.02,'alltag-treffer_tief',.62),a(30.02,'neu-klaps_stoff',.62),a(30.05,'alltag-tasse_laut',.32),a(30.14,'neu-gabel_fliesen',.20,{dauer:.5,raus:.3}),
  // 12, 13, 14
  a(31.10,'alltag-stoff_wolle',.16),a(31.75,'alltag-stoff_jacke_3',.16),a(32.48,'alltag-stoff_wolle',.18),
  a(33.05,'neu-einatmen_schreck_frau',.38),a(33.12,'effekt-ding',.13,{dauer:.7,raus:.5}),a(33.75,'neu-klaps_stoff',.24),a(34.02,'neu-klaps_stoff',.24),a(34.31,'neu-klaps_stoff',.22),
  a(34.92,'effekt-wisch_schnell',.36),a(35.30,'neu-platte_schieben',.62),a(35.10,'effekt-plopp',.24,{tempo:.8}),a(35.95,'alltag-tasse_ab',.42),a(36.10,'alltag-stoff_jacke',.20),
  // 15: Runde
  a(36.80,'effekt-whoosh_sanft',.18),a(38.40,'neu-trommelwirbel_stopp',.17),a(39.68,'effekt-boing',.24,{tempo:.9}),
  // 16, 17: Leo liest, zeigt
  a(40.95,'effekt-paper',.28),a(41.25,'alltag-papier_leicht',.34),a(41.75,'alltag-buchseite',.38),a(42.34,'mensch-erschrecken_mann_2',.34),a(42.75,'mensch-lachen_leise_mann_3',.26),
  a(43.45,'alltag-papier_leicht',.34),a(44.66,'effekt-boing',.24,{tempo:.8}),a(44.85,'neu-einatmen_schreck_frau',.24),a(45.4,'alltag-papier_leicht',.24),
  // 18: Tortenheber
  a(46.22,'effekt-swish',.26),a(46.30,'alltag-loeffel_ab',.24),a(47.00,'alltag-tasse_laut',.26),
  // 19: Tellerchen
  a(48.59,'alltag-tasse_ab',.46,{tempo:1.3}),a(48.95,'effekt-boing',.18,{tempo:1.5}),a(50.40,'neu-stoff_auswringen',.24,{tempo:.8}),a(50.85,'effekt-plopp',.36),
  // 20: Riesenteller
  a(52.57,'alltag-tasse_laut',.50,{tempo:.75}),a(52.57,'alltag-treffer_tief',.36),a(54.40,'effekt-plopp_2',.34,{tempo:1.3}),
  // 21: geizig, Tausch
  a(55.70,'neu-klaps_stoff',.48),a(55.95,'mensch-schnauben_wut_3',.36),a(56.75,'effekt-wisch_schnell',.24),a(57.10,'neu-platte_schieben',.55),a(57.35,'neu-platte_schieben',.40,{tempo:1.25}),a(57.92,'alltag-tasse_laut',.34),
  // 22: Prospekt auf, Mantelladen
  a(58.55,'effekt-swish',.24),a(59.09,'neu-klaps_stoff',.62),a(59.09,'alltag-papier_schieben',.34),a(59.52,'effekt-whoosh2',.32),a(59.72,'alltag-ladenglocke',.22),
  ...[0,1,2,3,4,5].map(i=>a(59.86+i*.085,'alltag-muenzen_kasse',.20+.02*i,{tempo:1.2-.04*i})),a(60.42,'effekt-muenze_hell',.24),a(60.48,'horror-muenzen_4',.18,{dauer:1.6,raus:.5}),
  a(61.58,'effekt-wisch_schnell',.34),a(61.80,'neu-buegel_an_tuer',.26),a(62.40,'alltag-muenze',.50),
  // 23: Schalladen
  a(63.18,'alltag-ladenglocke',.20),a(63.40,'effekt-whoosh_sanft',.18),a(64.05,'alltag-muenzen_kasse',.28),a(64.52,'effekt-ding',.18,{dauer:.9,raus:.6}),
  // 24: Puppenstuben
  a(65.45,'effekt-whoosh_sanft',.18),a(66.05,'effekt-swish',.16),a(66.52,'effekt-plopp',.30,{tempo:.85}),a(67.15,'effekt-swish',.18),a(67.46,'effekt-ding',.17,{dauer:.8,raus:.5}),a(67.80,'mensch-lachen_leise_frau_2',.24),
  // 25: Krümel, Auflösung
  a(68.55,'mensch-lachen_leise_mann_2',.24),a(69.76,'effekt-plopp_2',.24,{tempo:1.3}),a(70.85,'neu-platte_schieben',.55),a(71.47,'alltag-tasse_ab',.24,{tempo:1.3}),a(71.64,'effekt-aufladen',.17),a(71.67,'alltag-treffer_tief',.60),a(71.69,'alltag-tasse_laut',.30),
  // 26: Happs
  a(72.80,'effekt-plopp',.42,{tempo:.85}),a(72.98,'effekt-munch',.42,{dauer:.75,raus:.2}),a(74.45,'effekt-boing',.12,{tempo:.8,dauer:.4,raus:.05}),
].filter(q=>!q.klang||q.vol>.001);
