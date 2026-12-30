// Klänge: alle an Sätzen und Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker
const SPITZ={"alltag-holzklotz": 0.58, "alltag-schritte_gras": 2.74, "alltag-seufzer_mann": 0.28, "alltag-stoff_jacke": 0.68, "alltag-stoff_wolle": 0.76, "alltag-treffer_tief": 0.12, "effekt-aufladen": 1.98, "effekt-boing": 0.14, "effekt-ding": 0.0, "effekt-einschlag": 0.42, "effekt-glitzer": 0.38, "effekt-hieb_schnell": 0.26, "effekt-hop": 0.42, "effekt-landung": 0.38, "effekt-plopp": 0.12, "effekt-plopp_2": 0.22, "effekt-snore": 2.04, "effekt-sprint_erde": 2.56, "effekt-squeak": 0.0, "effekt-swish": 0.38, "effekt-tada": 0.02, "effekt-whoosh2": 0.56, "effekt-whoosh_sanft": 0.54, "horror-hausschuhe_1": 10.76, "horror-lichtschalter_1": 0.02, "horror-spannung_steigt": 4.4, "mensch-erschrecken_mann": 0.12, "mensch-erschrecken_mann_2": 0.08, "mensch-held_kraft": 0.66, "mensch-herzschlag_laut": 9.74, "mensch-klasse_erschrickt": 0.96, "mensch-lachen_leise_frau_2": 0.82, "mensch-schnauben_wut": 0.2, "musik-froehlich_ukulele": 18.16, "musik-spannung_1": 0.08, "musik-spannung_2": 26.46, "musik-spiel_energie": 2.12, "musik-verspielt_1": 28.16, "neu-einatmen_schreck_frau": 0.11, "neu-frau_hm": 0.06, "neu-frau_prustet_los": 0.83, "neu-hebelschalter": 0.04, "neu-hund_schnuppert": 1.03, "neu-jubel_zwei_maenner": 0.09, "neu-klaps_stoff": 0.05, "neu-laub_rascheln": 0.34, "neu-stiefel_fallen": 0.34, "neu-trippeln_matte": 1.99, "neu-trommelwirbel_stopp": 2.33, "raum-grillen_nacht": 10.82, "raum-menge_murmelt": 8.84, "raum-voegel_garten": 8.52};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>{const v=+(d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...o}:{klang,ab,versatz:v,vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
export default [{ende:.015,ab:0},
// ---- Raumklang, weich ineinander
{klang:'raum-voegel_garten',ab:0,bis:A(2,'Nachts'),schleife:true,vol:.15,raus:.4},fl('raum-grillen_nacht',A(2,'Nachts'),-.10,A(7,'Jetzt'),.15),fl('raum-menge_murmelt',A(5,'das?'),1.4,A(7,'Jetzt'),.06,{rein:.3}),fl('raum-voegel_garten',A(7,'Jetzt'),-.10,null,.15,{raus:.02}),
// ---- Musik
{klang:'musik-verspielt_1',ab:0,bis:A(2,'Nachts'),schleife:true,vol:.09,raus:.4},fl('musik-spannung_1',A(2,'Nachts'),-.10,A(5,'Und'),.09),fl('musik-spannung_2',A(5,'Und'),-.10,A(7,'Jetzt'),.09),fl('musik-verspielt_1',A(7,'Jetzt'),-.05,A(9,'Fuchs!'),.08,{raus:.15}),fl('musik-spiel_energie',A(10),-.05,A(11,'Über'),.10,{raus:.2}),fl('musik-froehlich_ukulele',A(11,'hundert'),.0,A(14,'Aber'),.09),fl('musik-spiel_energie',A(14,'Aber'),.0,A(16,'Nein,'),.09,{raus:.12}),fl('musik-verspielt_1',A(18,'„Jetzt'),-.05,null,.09,{rein:.2,raus:.02}),
// 0 hüpfen
a(0,.42,'effekt-hop',.34),a(0,1.12,'effekt-hop',.26,{tempo:1.1}),a(0,1.82,'effekt-hop',.26,{tempo:.95}),
// 1 suchen
a(A(0,'Wer'),.22,'effekt-swish',.30),a(A(0,'Wer'),1.02,'neu-klaps_stoff',.36),a(A(0,'Wer'),1.05,'alltag-holzklotz',.20),a(A(0,'Wer'),1.62,'effekt-plopp',.22),
// 2 Nachbarin
...[.14,.52].map(d=>a(A(1,'Der'),d,'alltag-schritte_gras',.40,{von:2.5,dauer:.5,raus:.2})),a(A(1,'fehlt'),-.02,'effekt-ding',.24),a(A(1,'einer!'),.62,'neu-frau_hm',.30),
// 3 Schwenk, Schlappen
a(A(1,'einer!'),1.89,'effekt-whoosh2',.34),{klang:'horror-hausschuhe_1',ab:A(1,'einer!'),versatz:1.92,von:10.4,dauer:.95,raus:.2,vol:.40},a(A(1,'einer!'),3.17,'effekt-plopp',.28),
// 4 kriegen
a(A(2,'„Den'),.05,'effekt-swish',.24),a(A(2,'ich!'),.36,'alltag-treffer_tief',.46),a(A(2,'ich!'),.44,'mensch-erschrecken_mann',.36),...[1.0,1.36].map(d=>a(A(2,'ich!'),d,'effekt-hop',.24)),
// 5 Falle
a(A(2,'stellt'),-.05,'alltag-stoff_wolle',.24),a(A(2,'Falle:'),.0,'effekt-squeak',.26),a(A(2,'Falle:'),.32,'alltag-stoff_wolle',.18,{tempo:1.2}),a(A(3,'blaue'),.06,'effekt-ding',.16),
// 6 Augen tauchen auf
a(A(3,'Badelatschen!'),.36,'effekt-plopp',.28),
// 7 schläft ein, Schuh kullert
a(A(3,'Badelatschen!'),1.98,'effekt-snore',.30,{dauer:1.6,von:.9,raus:.3}),a(A(4,'Die'),-1.95,'neu-klaps_stoff',.18),...[[-1.155,.34],[-.87,.26],[-.71,.18]].map(([d,v])=>a(A(4,'Die'),d,'effekt-plopp_2',v)),a(A(4,'Die'),-.95,'neu-laub_rascheln',.22),
// 8 weg
a(A(4,'Die'),.38,'mensch-erschrecken_mann_2',.40),a(A(4,'weg!'),.05,'alltag-treffer_tief',.30),
// 9 grüner Schuh
...[-.02,.34].map(d=>a(A(5,'Und'),d,'alltag-schritte_gras',.42,{von:2.5,dauer:.5,raus:.2})),a(A(5,'das?'),-.10,'effekt-squeak',.24),a(A(5,'das?'),.94,'horror-spannung_steigt',.24,{von:3.4,dauer:1.05,raus:.05}),
// 10 Klack
a(A(5,'das?'),.94,'neu-hebelschalter',.55),a(A(5,'das?'),.96,'effekt-einschlag',.34,{raus:.5}),...[1.14,1.17,1.20].map(d=>a(A(5,'das?'),d,'horror-lichtschalter_1',.30)),a(A(5,'das?'),1.75,'mensch-klasse_erschrickt',.10),
// 11 Dieb
a(A(6,'„Mein'),.0,'neu-einatmen_schreck_frau',.30),a(A(7,'ist'),.0,'effekt-hieb_schnell',.16),a(A(7,'Dieb!“'),.0,'alltag-treffer_tief',.36),a(A(7,'Dieb!“'),.90,'effekt-swish',.26),a(A(7,'Dieb!“'),1.35,'neu-klaps_stoff',.26),
// 12 er muss
a(A(7,'Jetzt'),.35,'alltag-stoff_wolle',.20),a(A(7,'finden!'),.0,'effekt-boing',.34),a(A(7,'finden!'),.30,'mensch-schnauben_wut',.34),a(A(7,'finden!'),.55,'effekt-swish',.24),
// 13 lauert
a(A(7,'finden!'),1.10,'alltag-stoff_wolle',.14,{tempo:1.2}),...[1.4,2.2,2.95].map((d,i)=>a(A(7,'finden!'),d,'neu-laub_rascheln',.22+.06*i)),{klang:'mensch-herzschlag_laut',ab:A(7,'finden!'),versatz:1.0,vol:.26,dauer:2.4,raus:.4},
// 14 Latschen laufen
{klang:'neu-trippeln_matte',ab:A(8,'Am'),versatz:.0,vol:.30,dauer:1.3,raus:.15},{klang:'neu-trippeln_matte',ab:A(8,'Badelatschen'),versatz:.78,vol:.30,dauer:2.0,raus:.2},a(A(8,'Badelatschen'),.95,'effekt-squeak',.18),a(A(8,'Gras!'),.72,'effekt-plopp',.22),a(A(9,'Fuchs!'),-.36,'effekt-aufladen',.30,{raus:.05}),
// 15 Fuchs
a(A(9,'Fuchs!'),-.02,'neu-laub_rascheln',.36),a(A(9,'Fuchs!'),.02,'effekt-tada',.34),a(A(9,'Fuchs!'),.95,'neu-hund_schnuppert',.24,{von:.6,dauer:.8,raus:.2}),
// 16 hinterher
a(A(10),.10,'neu-laub_rascheln',.34),{klang:'effekt-sprint_erde',ab:A(10),versatz:-.05,von:1.7,dauer:1.0,raus:.2,vol:.22},a(A(10),.78,'alltag-stoff_jacke',.20),a(A(10),1.05,'effekt-squeak',.16),a(A(11,'Über'),-1.08,'effekt-boing',.44),a(A(11,'Über'),-.98,'mensch-erschrecken_mann',.32),a(A(11,'Über'),-.56,'neu-laub_rascheln',.46),a(A(11,'Über'),-.14,'effekt-landung',.40),
// 17 der Berg
a(A(11,'Über'),.12,'effekt-plopp',.26),a(A(11,'hundert'),.10,'effekt-glitzer',.28),a(A(11,'hundert'),.35,'alltag-treffer_tief',.32),a(A(12,'gab'),-.10,'neu-laub_rascheln',.20),a(A(12,'Berlin!'),.0,'effekt-ding',.20),a(A(12,'wirklich,'),.72,'neu-stiefel_fallen',.26),
// 18 zurück
...[1.18,1.60,2.02,2.44].map(d=>a(A(12,'Berlin!'),d,'neu-klaps_stoff',.14)),a(A(12,'Berlin!'),1.84,'effekt-squeak',.28),a(A(12,'Berlin!'),2.20,'neu-jubel_zwei_maenner',.16),
// 19 Klaps
...[.36,.68,1.0].map(d=>a(A(13,'bekommen'),d,'neu-klaps_stoff',.38)),a(A(13,'bekommen'),1.30,'effekt-whoosh_sanft',.16),a(A(13,'bekommen'),1.60,'neu-frau_hm',.24),
// 20 Fahndung, wühlen
a(A(14,'Aber'),.10,'effekt-swish',.24),a(A(14,'Schuh?'),.42,'effekt-plopp',.22),...Array.from({length:4},(_,i)=>a(A(14,'Schuh?'),.98+i*.32,'effekt-swish',.24,{tempo:[1,1.1,.95,1.05][i]})),...[1.45,1.95].map(d=>a(A(14,'Schuh?'),d,'neu-stiefel_fallen',.22)),
// 21 Orange
a(A(15,'Orange!'),.02,'effekt-glitzer',.32),a(A(16,'Nein,'),-.10,'neu-trommelwirbel_stopp',.24,{von:.9}),a(A(15,'Orange!'),1.05,'mensch-held_kraft',.26),
// 22 zu klein
a(A(16,'Nein,'),-.04,'effekt-plopp',.46),a(A(16,'Nein,'),.20,'effekt-landung',.34),a(A(16,'klein.'),.0,'effekt-squeak',.28),a(A(16,'klein.'),.70,'neu-frau_prustet_los',.10,{dauer:1.0,raus:.3}),
// 23 leer
a(A(17,'Seiner'),.30,'alltag-schritte_gras',.22,{von:2.5,dauer:.5,raus:.2}),a(A(17,'dabei.'),.45,'alltag-seufzer_mann',.40),
// 24 Klau
a(A(17,'dabei.'),1.42,'neu-laub_rascheln',.26),a(A(17,'dabei.'),1.95,'neu-hund_schnuppert',.36,{von:.4,dauer:.95,raus:.2}),a(A(17,'dabei.'),2.66,'neu-laub_rascheln',.30),...[3.12,3.30].map(d=>a(A(17,'dabei.'),d,'neu-klaps_stoff',.26)),a(A(17,'dabei.'),3.28,'effekt-einschlag',.24,{raus:.3,dauer:.9}),
// 25 Schluss, über die Schleife
a(A(18,'„Jetzt'),-.06,'effekt-ding',.18),a(A(18,'einer'),-.10,'mensch-lachen_leise_frau_2',.12),a(A(18,'Paar!“'),.42,'effekt-swish',.26),
];
