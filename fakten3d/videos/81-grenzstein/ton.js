// Klänge: alle an Sätzen/Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker
const SPITZ={'mensch-held_kraft':.66,'neu-sand_schieben':1.24,'neu-mehlsack_plumps':.34,'neu-klaps_stoff':.05,'effekt-hop':.42,'effekt-swish':.38,'mensch-erschrecken_mann':.12,'effekt-boing':.14,'neu-schritt_laub':.12,'neu-holz_klopf':.02,'alltag-papier_schwer':1.06,'alltag-papier_leicht':.36,'neu-frau_hm':.06,'neu-haspel_surrt':2.62,'neu-faden_schnappt':.01,'neu-einatmen_schreck_frau':.11,'effekt-sprint_erde':2.56,'effekt-wisch_schnell':.2,'neu-mann_lacht_tief':.76,'neu-fluessig_schwappt':.88,'alltag-stuhl_rollt':.06,'effekt-skid':.5,'neu-kuh_muh_fragend':1.05,'neu-besen_fegt':.24,'horror-spannung_steigt':4.40,'effekt-trommel':0,'effekt-plopp':.12,'effekt-plopp_2':.22,'effekt-einschlag':.42,'effekt-stempel':0,'alltag-treffer_tief':.12,'alltag-stoff_jacke':.68,'mensch-schnauben_wut':.2,'neu-socken_rutschen':.27,'neu-seil_ziehen':1.42,'neu-schlamm_loest':.78,'effekt-splat':.04,'neu-mann_mhm':.27,'neu-kuh_schnaubt':.15,'neu-zurueckspulen':.23,'effekt-whoosh_sanft':.54,'effekt-balloon':.18,'neu-laub_rascheln':.34};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>typeof ab==='number'?{klang,ab:Math.max(0,+(ab+d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3)),vol,...o}:{klang,ab,versatz:+(d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
const wald=(ab,d,bis,v=.12)=>fl('neu-amb_herbstwald',ab,d,bis,v);
export default [{ende:.015,ab:0},
// ---- 0 Bauer schiebt, Rücken am Stein
{klang:'neu-amb_herbstwald',ab:0,bis:A(10,'Im'),schleife:true,vol:.12,raus:.3},{klang:'effekt-engine',ab:0,bis:A(5,'Dann'),schleife:true,vol:.075,raus:.6},{klang:'musik-verspielt_1',ab:0,bis:A(8,'mal'),schleife:true,vol:.10,raus:.5},
a(0,.16,'mensch-held_kraft',.34,{von:.50}),a(0,.20,'neu-sand_schieben',.40,{von:1.04,dauer:.42,raus:.12}),a(0,.66,'neu-sand_schieben',.34,{von:.95,dauer:.46,raus:.12}),a(0,1.12,'neu-sand_schieben',.34,{von:.95,dauer:.46,raus:.12}),
// 1 letzter Ruck, Plumps, Stolz
a(A(1,'So'),.12,'neu-sand_schieben',.30,{von:.95,dauer:.42,raus:.1}),a(A(1,'So'),.46,'neu-sand_schieben',.30,{von:.95,dauer:.42,raus:.1}),a(A(1,'So'),.80,'neu-sand_schieben',.32,{von:.95,dauer:.5,raus:.15}),a(A(1,'So'),1.39,'neu-mehlsack_plumps',.46),a(A(1,'Stein'),.06,'neu-klaps_stoff',.34),a(A(1,'Stein'),.36,'neu-klaps_stoff',.28),
// 2 Traktorfahrt über die Wülste
fl('effekt-engine',A(2,'Er'),-.06,A(3,'Und'),.10,{von:3,rein:.1,raus:.3}),a(A(2,'Er'),.21,'effekt-hop',.16),a(A(2,'Er'),1.10,'effekt-hop',.24),a(A(2,'Er'),1.46,'effekt-hop',.18,{tempo:1.1}),
// 3 Wer hat es gesehen? Nur du!
a(A(3,'Und'),.20,'effekt-swish',.20),a(A(3,'hat'),.0,'effekt-swish',.20),a(A(4,'Nur'),-.12,'mensch-erschrecken_mann',.38),a(A(4,'du'),-.02,'effekt-boing',.18),a(A(4,'du'),.60,'neu-klaps_stoff',.14),
// 4 Clara, Laub, Stein ans Knie, Karte übers Gesicht
...[.10,.37,.64,.91,1.18,1.45].map((d,i)=>a(A(5,'Dann'),d,'neu-schritt_laub',i%2?.20:.26,{tempo:[1,1.06,.96][i%3]})),a(A(5,'Dann'),.75,'alltag-papier_leicht',.14),a(A(5,'Karte'),.0,'neu-holz_klopf',.42),a(A(5,'Karte'),.20,'alltag-papier_schwer',.36),a(A(6),-.18,'alltag-papier_leicht',.24),
// 5 Der Stein steht falsch
a(A(6),.30,'neu-frau_hm',.18),a(A(7,'Stein'),-.22,'alltag-papier_leicht',.30),a(A(7,'falsch'),.02,'effekt-boing',.20),
// 6 Messen, Band saust zurück, Hüpfer
a(A(7,'Sie'),.50,'neu-haspel_surrt',.26,{von:1.9,dauer:.75,raus:.15}),a(A(8,'Sie'),.70,'neu-haspel_surrt',.22,{von:1.9,dauer:.6,raus:.15}),a(A(8,'Sie'),.0,'effekt-plopp',.12),a(A(9,'Und'),-1.22,'neu-faden_schnappt',.36),a(A(9,'Und'),-1.12,'neu-haspel_surrt',.20,{von:2.3,dauer:.35,raus:.1,tempo:1.3}),a(A(9,'Und'),-1.05,'neu-einatmen_schreck_frau',.34),a(A(9,'Und'),-.66,'neu-klaps_stoff',.28),
// 7 Rennen, Karte klatscht ins Gesicht, Reißschwenk
a(A(9,'Und'),.35,'effekt-sprint_erde',.34,{von:1.6,dauer:1.75,raus:.2}),a(A(9,'rennt'),.05,'alltag-papier_schwer',.40),a(A(9,'rennt'),.68,'alltag-papier_leicht',.28),a(A(10,'Im'),-.12,'effekt-wisch_schnell',.36),
// 8 Rathaus
fl('alltag-amb_buero',A(10,'Im'),-.06,A(13,'Was'),.13,{rein:.1,raus:.15}),a(A(10,'Im'),.50,'neu-mann_lacht_tief',.34),...[.55,1.05,1.55].map(d=>a(A(10,'Im'),d,'neu-holz_klopf',.26)),
// 9 Karte, Schluck, Kaffee, Sprung vom Stuhl
a(A(11,'Dann'),.25,'alltag-papier_schwer',.30),a(A(11,'Karte'),.0,'alltag-papier_leicht',.36),a(A(11,'Karte'),.12,'effekt-swish',.16),a(A(12,'schluckt'),.30,'neu-fluessig_schwappt',.36,{von:.4,dauer:1.5,raus:.4}),a(A(13,'Was'),-1.26,'mensch-erschrecken_mann',.40),a(A(13,'Was'),-1.10,'alltag-stuhl_rollt',.32),a(A(13,'Was'),-1.02,'alltag-papier_leicht',.30),a(A(13,'Was'),-.72,'effekt-hop',.16),
// 10 Drei rennen, Kuh, Bremsen
wald(A(13,'Was'),-.06,A(18,'Grenzstein')),fl('musik-spannung_1',A(13,'Was'),-.06,A(18,'Grenzstein'),.10,{rein:.2,raus:.2}),a(A(13,'Was'),.55,'effekt-sprint_erde',.36,{von:1.5,dauer:1.5,raus:.3}),a(A(13,'Was'),.62,'neu-kuh_muh_fragend',.26),a(A(14,'Weg'),-.98,'effekt-skid',.32,{raus:.4}),a(A(14,'Weg'),-.62,'neu-sand_schieben',.26,{von:.9,dauer:.7,raus:.2}),a(A(14,'Weg'),-.26,'neu-klaps_stoff',.24),
// 11 Moos weg, Zahl
...[.10,.36,.62,.88,1.14].map((d,i)=>a(A(14,'Weg'),d,'neu-besen_fegt',i%2?.28:.34,{tempo:[1,1.1,.95][i%3]})),a(A(15),-.02,'horror-spannung_steigt',.20,{von:2.9,dauer:1.55,rein:.3,raus:.08}),a(A(15),.0,'effekt-trommel',.40),a(A(15),.02,'alltag-treffer_tief',.20),
// 12 Fähnchen
a(A(16,'Belgien'),.0,'effekt-plopp',.36),a(A(16,'Belgien'),.02,'neu-schritt_laub',.18),a(A(17,'Frankreich'),.0,'effekt-plopp_2',.36),a(A(17,'Frankreich'),.02,'neu-schritt_laub',.18),a(A(17,'Frankreich'),.42,'neu-mann_mhm',.14),
// 13 Grenzstein: Kranfahrt, Leuchtlinie
a(A(18,'Das'),.55,'effekt-whoosh_sanft',.34),a(A(18,'Grenzstein'),.02,'effekt-einschlag',.36),fl('effekt-wind',A(18,'Das'),.2,A(23,'Alle'),.13,{rein:.6,raus:.2}),...[.95,1.57,2.19].map(d=>a(A(18,'Grenzstein'),d-.35,'neu-klaps_stoff',.13)),
// 14 Acker schrumpft
a(A(19,'Frankreich'),.10,'neu-sand_schieben',.32,{von:.8,dauer:.7,raus:.2}),a(A(19,'jetzt'),.05,'neu-sand_schieben',.32,{von:.8,dauer:.6,raus:.2}),a(A(19,'kleiner'),.30,'neu-sand_schieben',.36,{von:.8,dauer:.8,raus:.25}),a(A(19,'kleiner'),.62,'effekt-boing',.20),a(A(19,'kleiner'),.40,'neu-kuh_muh_fragend',.18),
// 15 Nein: zurückgeschnappt, Vertrag, Stein wackelt
a(A(20),.05,'neu-faden_schnappt',.42),a(A(20),.12,'effekt-boing',.22),a(A(21,'Die'),.25,'alltag-papier_schwer',.30),a(A(21,'Vertrag'),.02,'effekt-stempel',.42),a(A(22,'Aber'),.15,'effekt-whoosh_sanft',.32),a(A(22,'Stein'),.10,'neu-sand_schieben',.26,{von:.95,dauer:.5,raus:.2}),a(A(22,'zurück'),.0,'neu-sand_schieben',.22,{von:.95,dauer:.5,raus:.2}),
// 16 Alle zeigen auf den Bauern
wald(A(23,'Alle'),-.06,A(29),.12),fl('effekt-engine',A(23,'Alle'),-.06,A(24,'Dann'),.07,{rein:.15,raus:.5}),fl('musik-verspielt_1',A(23,'Alle'),-.06,A(25,'nicht'),.085,{raus:.15}),a(A(23,'Alle'),.30,'neu-klaps_stoff',.30),a(A(23,'zeigen'),-.02,'effekt-swish',.28),a(A(23,'zeigen'),.06,'effekt-swish',.24,{tempo:1.1}),a(A(23,'zeigen'),.15,'effekt-swish',.24,{tempo:.95}),a(A(23,'Bauern'),.0,'alltag-treffer_tief',.32),
// 17 Ich war das nicht
a(A(24,'„Ich'),.08,'alltag-stoff_jacke',.30),a(A(24,'nicht'),.35,'mensch-schnauben_wut',.18),a(A(24,'Dann'),-.62,'effekt-swish',.12),
// 18 Clara schiebt ihn, der Stein bleibt stehen, er rutscht ab
...[.12,.38,.62].map(d=>a(A(24,'Dann'),d,'neu-schritt_laub',.24)),a(A(24,'zurück'),.0,'neu-klaps_stoff',.26),a(A(25,'Der'),.05,'mensch-held_kraft',.34),a(A(25,'rührt'),.15,'neu-seil_ziehen',.18,{von:.9,dauer:1.1,raus:.3}),a(A(25,'nicht'),.60,'neu-socken_rutschen',.38),a(A(25,'nicht'),.90,'neu-mehlsack_plumps',.40),
// 19 alle vier schieben: Domino in den Matsch
fl('musik-spannung_2',A(26,'War'),-2.60,A(28,'Aber'),.085,{raus:.3}),a(A(26,'War'),-2.10,'neu-seil_ziehen',.36,{von:.7,dauer:1.6,raus:.2}),a(A(26,'War'),-2.30,'mensch-held_kraft',.32),a(A(26,'War'),-1.50,'neu-schlamm_loest',.34),
a(A(26,'War'),-1.16,'neu-mehlsack_plumps',.44),a(A(26,'War'),-1.03,'neu-mehlsack_plumps',.40,{tempo:1.08}),a(A(26,'War'),-.90,'neu-mehlsack_plumps',.40,{tempo:.94}),a(A(26,'War'),-.77,'neu-mehlsack_plumps',.42,{tempo:1.12}),a(A(26,'War'),-1.10,'effekt-splat',.30),a(A(26,'War'),-.76,'effekt-splat',.36),
// 20 Zeitungen
a(A(26,'War'),.30,'alltag-papier_schwer',.28),a(A(26,'War'),.75,'alltag-papier_schwer',.24,{tempo:1.1}),a(A(27,'nicht'),.05,'neu-mann_mhm',.26),a(A(27,'einig'),.10,'alltag-papier_leicht',.16),a(A(28,'Aber'),-.60,'neu-schlamm_loest',.26),a(A(28,'Aber'),-.26,'effekt-splat',.20),
// 21 Du hast ihn gesehen: alle schauen
a(A(28,'du'),.08,'effekt-swish',.30),a(A(28,'du'),.12,'alltag-treffer_tief',.36),a(A(28,'gesehen'),1.05,'neu-kuh_schnaubt',.46),
// 22 Bild 1 rückwärts, Blase, Falsch!
a(A(29),-.90,'neu-zurueckspulen',.40),a(A(29),-.42,'neu-zurueckspulen',.34,{tempo:.9}),a(A(29),-.02,'horror-spannung_steigt',.26,{von:2.6,dauer:1.85,rein:.5,raus:.06}),a(A(29),.0,'effekt-einschlag',.42),a(A(29),.18,'effekt-whoosh_sanft',.32),fl('raum-voegel_garten',A(29),-.25,null,.14,{raus:.02}),
a(A(29),.40,'effekt-plopp',.18),a(A(29),.47,'effekt-plopp',.15,{tempo:1.15}),a(A(30,'Gerücht'),.10,'effekt-balloon',.46),a(A(30,'Gerücht'),.20,'mensch-erschrecken_mann',.24),a(A(30,'Gerücht'),.45,'alltag-papier_leicht',.10),
// 23 Pst! neue Blase, zurück zu Bild 1
a(A(31),.10,'neu-laub_rascheln',.32),a(A(31),.20,'neu-klaps_stoff',.12),...[-.22,-.17,-.12].map((d,i)=>a(A(32,'gehört'),d,'effekt-plopp_2',.16,{tempo:1.2-.1*i})),a(A(32,'gehört'),-.02,'effekt-plopp',.36),fl('effekt-engine',A(32,'gehört'),.0,null,.075,{rein:.5,raus:0}),fl('musik-verspielt_1',A(32,'gehört'),-.02,null,.10,{rein:.45,raus:0}),a(A(32,'gehört'),.45,'effekt-whoosh_sanft',.22),a(A(32,'gehört'),.85,'neu-sand_schieben',.30,{von:.95,dauer:.5,raus:.02}),
];
