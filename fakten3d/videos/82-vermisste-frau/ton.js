// Klänge: alle an Sätzen/Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker
const SPITZ={'effekt-trommel':0,'horror-schritt_kies_1':.18,'horror-schritt_kies_2':2.38,'horror-schritt_kies_4':.52,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-papier_leicht':.36,'effekt-paper':1.24,'alltag-klick_trocken':.16,'effekt-ding':0,'effekt-boing':.14,'effekt-metal':.24,'horror-herzschlag':.04,'effekt-swish':.38,'neu-mehlsack_plumps':.34,'neu-schaf_bloekt':.53,'effekt-munch':.58,'neu-frau_prustet_los':.83,'neu-husten_mann':.05,'alltag-einschenken':.52,'neu-klaps_stoff':.05,'effekt-splash':.86,'effekt-splat':.04,'horror-spannung_steigt':4.40,'effekt-glitzer':.38,'neu-sand_schieben':1.24,'neu-schlamm_loest':.78,'horror-lichtschalter_1':.02,'neu-einatmen_schreck_frau':.11,'horror-telefon_klingelt':.18,'horror-hoerer_ab':1.14,'alltag-stuhl_rollt':.06,'effekt-einschlag':.42,'mensch-brueder_lachen':.46,'effekt-wasser_platsch':.42,'mensch-erschrecken_mann':.12,'neu-fluessig_schwappt':.88,'effekt-whoosh_sanft':.54,'alltag-filzstift':.46,'mensch-lachen_leise_frau':.5,'neu-frau_hm':.06,'mensch-held_kraft':.66,'neu-schritte_nass':.04};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>(klang==='horror-herzschlag'&&(o={dauer:.85,raus:.25,...o}),typeof ab==='number'?{klang,ab:Math.max(0,+(ab+d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3)),vol,...o}:{klang,ab,versatz:+(d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o});
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
const kies=(ab,ds,v=.22)=>ds.map((d,i)=>a(ab,d,i%2?'horror-schritt_kies_4':'horror-schritt_kies_1',v,{tempo:[1,1.05,.95][i%3]}));
const lachen=(ab,d,v,o={})=>a(ab,d,'mensch-brueder_lachen',v,o);
export default [{ende:.015,ab:0},
// ---- durchgehend: Nachtwind draußen, in der Wache Büro
{klang:'raum-sturmwind',ab:0,bis:A(25,'Da'),schleife:true,vol:.15,raus:.25},fl('raum-sturmwind',A(26,'„Am'),-.10,null,.15,{rein:.2,raus:.02}),
// 0 Ruf in die Nacht
{klang:'raum-menge_murmelt',ab:0,bis:A(1,'In'),schleife:true,vol:.13,raus:.5},{klang:'musik-spannung_1',ab:0,bis:A(9,'springt'),schleife:true,vol:.10,raus:.12},a(0,.0,'effekt-trommel',.34),a(A(0,'Rund'),-.10,'effekt-swish',.14),a(A(0,'brüllen'),.05,'effekt-trommel',.20),a(A(0,'Nacht'),.30,'effekt-whoosh_sanft',.20),
// 1 Schlucht
...kies(A(1,'In'),[.25,.80,1.35,1.90,2.45],.20),a(A(1,'verschwunden'),.05,'effekt-trommel',.26),a(A(1,'verschwunden'),.35,'effekt-whoosh_sanft',.20),fl('horror-wind',A(1,'In'),0,A(2,'Die'),.12,{rein:.6}),
// 2 Zettel, „klein“
fl('effekt-engine',A(2,'Die'),-.06,A(6,'Da'),.045,{rein:.3,raus:.3}),fl('raum-menge_murmelt',A(2,'Die'),-.06,A(6,'Da'),.09),a(A(2,'Die'),.10,'alltag-papier_leicht',.34),a(A(3,'klein'),.0,'alltag-stoff_jacke',.20),a(A(3,'dunkle'),.10,'alltag-papier_leicht',.20),
// 3 Zettel weg, Lampe an
a(A(4,'„Die'),.30,'alltag-papier_leicht',.30),a(A(4,'finde'),.20,'alltag-stoff_jacke_2',.18),a(A(4,'sofort'),.18,'alltag-klick_trocken',.42),a(A(4,'prahlt'),.08,'effekt-glitzer',.16),a(A(4,'prahlt'),.10,'neu-einatmen_schreck_frau',.14),
// 4 Zeigefinger, Boing gegen den Spiegel
a(A(5,'„Und'),.08,'effekt-swish',.24),a(A(5,'mir'),.10,'alltag-stoff_jacke',.16),a(A(6,'Sonst'),.10,'alltag-stoff_jacke_2',.18),...[-1.45,-1.15].map((d,i)=>a(A(6,'Da'),d,i?'horror-schritt_kies_4':'horror-schritt_kies_1',.26)),a(A(6,'Da'),-.81,'effekt-boing',.44),a(A(6,'Da'),-.80,'effekt-metal',.24),a(A(6,'Da'),-.81,'mensch-erschrecken_mann',.20),a(A(6,'Da'),-.36,'neu-frau_prustet_los',.16,{von:.6,dauer:.30,raus:.1}),
// 5 Umriss im Nebel, Schleichen
a(A(6,'Da'),.02,'effekt-trommel',.34),a(A(6,'Da'),-.02,'horror-herzschlag',.34),a(A(7,'Klein'),.0,'horror-herzschlag',.36),a(A(8,'Dunkel'),.0,'horror-herzschlag',.38),a(A(8,'Dunkel'),.62,'horror-herzschlag',.38),a(A(8,'Dunkel'),1.12,'horror-herzschlag',.40),...kies(A(8,'Dunkel'),[.75,1.20],.22),a(A(9,'Kalle'),-.02,'horror-spannung_steigt',.24,{von:2.9,dauer:1.75,rein:.4,raus:.15}),
// 6 Sprung, Moos, Schaf
a(A(9,'springt'),.10,'effekt-swish',.40),a(A(9,'springt'),.02,'mensch-held_kraft',.26,{von:.35,dauer:.6,raus:.15}),a(A(9,'springt'),.63,'neu-mehlsack_plumps',.50),a(A(9,'springt'),.68,'effekt-splat',.24),a(A(9,'springt'),1.05,'neu-klaps_stoff',.12),a(A(10,'Schaf'),.55,'neu-schaf_bloekt',.46),a(A(11,'„Kein'),-.75,'effekt-munch',.26),
// 7 Kein Wort: Schaf holt die Mütze
fl('musik-verspielt_1',A(11,'„Kein'),-.06,A(11,'Fast'),.085,{rein:.3,raus:.3}),a(A(11,'„Kein'),.05,'neu-klaps_stoff',.16),a(A(11,'Wort'),.40,'effekt-munch',.40,{dauer:.75,raus:.1}),a(A(11,'Wort'),.62,'effekt-swish',.26),a(A(11,'Wort'),.70,'mensch-erschrecken_mann',.26),a(A(11,'Fast'),-.78,'neu-frau_prustet_los',.36,{von:.55,dauer:1.1,raus:.3}),
// 8 heiser
fl('horror-wind',A(11,'Fast'),-.06,A(13,'Dann'),.13,{rein:.4,raus:.5}),a(A(11,'Fast'),.20,'alltag-stoff_jacke',.18),a(A(12,'Alle'),-.60,'neu-husten_mann',.34),a(A(12,'heiser'),.44,'neu-husten_mann',.30,{tempo:1.08}),a(A(12,'heiser'),1.10,'alltag-stoff_jacke_2',.16),
// 9 Tee, Klaps, Schwapp
a(A(13,'Dann'),-1.60,'alltag-einschenken',.36,{von:.3,dauer:.75,raus:.12}),a(A(13,'Dann'),-1.07,'neu-klaps_stoff',.44),a(A(13,'Dann'),-1.02,'neu-fluessig_schwappt',.34,{von:.6,dauer:.8,raus:.3}),a(A(13,'Dann'),-.40,'effekt-whoosh_sanft',.12),
// 10 Augen auf, Spur im Licht
fl('musik-spannung_1',A(13,'Dann'),-.06,A(24,'„Ach'),.095,{rein:.5,raus:.12}),a(A(13,'entdeckt'),.0,'mensch-erschrecken_mann',.20),a(A(13,'etwas'),.10,'effekt-splat',.14),a(A(14),-.02,'horror-spannung_steigt',.22,{von:2.7,dauer:1.72,rein:.4,raus:.08}),a(A(14),.0,'effekt-trommel',.44),a(A(14),.75,'horror-herzschlag',.28),
// 11 Hand, Lupe, Stern
a(A(15,'Schuhe'),.0,'neu-klaps_stoff',.22),a(A(16,'Ein'),.05,'effekt-swish',.14),a(A(16,'Stern'),.02,'effekt-glitzer',.38),a(A(17,'Ganz'),.45,'neu-sand_schieben',.22,{von:.9,dauer:.8,raus:.25}),
// 12 Sie ist hier!
a(A(18,'„Sie'),.18,'alltag-stoff_jacke',.28),a(A(19,'Ganz'),.05,'effekt-swish',.24),a(A(19,'nah'),.55,'neu-schaf_bloekt',.22,{tempo:1.05}),
// 13 kriechen, Fels, Bach, Schütteln
fl('musik-verspielt_1',A(19,'Er'),-.06,A(22,'Läuft'),.085,{rein:.3,raus:.3}),...[.12,.50,.88].map((d,i)=>a(A(19,'Er'),d,'neu-sand_schieben',.24,{von:1.0,dauer:.40,raus:.14,tempo:[1,1.08,.95][i]})),...[.08,.46,.84].map((d,i)=>a(A(20,'Um'),d,'neu-sand_schieben',.24,{von:1.0,dauer:.40,raus:.14,tempo:[1.05,.97,1][i]})),a(A(21,'Durch'),.12,'effekt-splash',.40,{von:.4,dauer:1.2,raus:.3}),a(A(21,'den'),.12,'effekt-wasser_platsch',.32),a(A(21,'Bach'),.10,'effekt-wasser_platsch',.34,{tempo:1.08}),a(A(21,'Bach'),.80,'effekt-splash',.26,{von:.5,dauer:.9,raus:.3}),a(A(21,'Bach'),1.25,'neu-schlamm_loest',.24),a(A(21,'Bach'),1.80,'neu-fluessig_schwappt',.18,{von:.5,dauer:.8,raus:.3}),
// 14 Läuft sie weg?
...[-.12,.30].map((d,i)=>a(A(22,'etwa'),d,i?'horror-schritt_kies_4':'horror-schritt_kies_1',.34)),...[.02,.42].map((d,i)=>a(A(22,'weg'),d,i?'horror-schritt_kies_4':'horror-schritt_kies_1',.36)),a(A(23,'Und'),-.34,'horror-schritt_kies_1',.38),a(A(22,'Läuft'),.10,'neu-sand_schieben',.18,{von:1.0,dauer:.4,raus:.15}),a(A(22,'weg'),.80,'horror-herzschlag',.32),
// 15 Spur zu Ende, Lampe aus
a(A(23,'plötzlich'),.10,'neu-sand_schieben',.22,{von:1.0,dauer:.4,raus:.15}),a(A(23,'auf'),.02,'effekt-trommel',.34),a(A(23,'auf'),.30,'horror-lichtschalter_1',.26),a(A(23,'auf'),.72,'alltag-klick_trocken',.36),a(A(23,'auf'),.96,'alltag-klick_trocken',.36),a(A(23,'auf'),1.22,'horror-lichtschalter_1',.44),a(A(23,'auf'),1.60,'horror-herzschlag',.36),a(A(23,'auf'),2.10,'horror-herzschlag',.40),a(A(24,'„Ach'),-.10,'horror-schritt_kies_1',.30),
// 16 Ach, nur du: Stern in der Sohle, Stirn in den Sand
a(A(24,'„Ach'),.02,'alltag-klick_trocken',.36),a(A(24,'„Ach'),.06,'effekt-boing',.30),a(A(24,'„Ach'),.12,'neu-einatmen_schreck_frau',.24),a(A(24,'du'),.62,'effekt-glitzer',.26),a(A(24,'Wieder'),-.36,'neu-mehlsack_plumps',.30),
// 17 falscher Alarm, Stiefel voll Wasser
a(A(24,'falscher'),.0,'alltag-papier_leicht',.36),...[.25,.55].map(d=>a(A(24,'falscher'),d,'neu-schritte_nass',.20)),a(A(24,'Alarm'),.50,'neu-schlamm_loest',.32),a(A(24,'Alarm'),.95,'effekt-splash',.36,{von:.45,dauer:1.0,raus:.3}),a(A(24,'Alarm'),1.75,'neu-klaps_stoff',.12),
// 18 Wache: Telefon, Hörer, Sprung vom Stuhl
fl('alltag-amb_buero',A(25,'Da'),-.06,A(26,'„Am'),.12,{rein:.1,raus:.08}),a(A(25,'klingelt'),-.08,'horror-telefon_klingelt',.42,{dauer:.62,raus:.05}),a(A(25,'klingelt'),.72,'horror-telefon_klingelt',.38,{dauer:.40,raus:.05}),a(A(25,'bei'),.14,'horror-hoerer_ab',.40,{von:.9,dauer:.7,raus:.2}),a(A(26,'gefunden'),.12,'alltag-stuhl_rollt',.40),a(A(26,'gefunden'),.25,'alltag-stoff_jacke',.18),
// 19 Karte auf, Stift schwebt: Spannung bis zur Wendung
a(A(26,'„Wo'),.10,'effekt-paper',.36,{von:.9,dauer:.8,raus:.2}),a(A(26,'„Wo'),.42,'alltag-filzstift',.16,{dauer:.6,raus:.2}),a(A(26,'„Am'),-.06,'horror-spannung_steigt',.30,{von:2.35,dauer:2.02,rein:.6,raus:.05}),a(A(26,'„Am'),-1.05,'horror-herzschlag',.34),a(A(26,'„Am'),-.50,'horror-herzschlag',.38),
// 20 Am Telefon: Licht trifft ihr Gesicht, dann Stille
a(A(26,'Telefon'),.36,'effekt-einschlag',.46,{raus:.3}),a(A(26,'Telefon'),.66,'mensch-erschrecken_mann',.22),
// 21 umgezogen: Jacke, Zettel, Hand auf den Locken
a(A(26,'Sie'),.05,'alltag-stoff_jacke',.34),a(A(26,'hatte'),.15,'alltag-papier_leicht',.28),a(A(26,'umgezogen'),.06,'effekt-ding',.40),
// 22 sich selbst gesucht: alle lachen, Schaf bringt den Rest, Ruf wie in Bild 1
fl('musik-verspielt_1',A(26,'umgezogen'),.05,null,.10,{rein:.3,raus:.02}),fl('raum-menge_murmelt',A(27,'Und'),-.06,null,.13,{rein:.3,raus:.02}),lachen(A(27,'Und'),.20,.30,{raus:.4}),a(A(27,'Und'),.42,'neu-klaps_stoff',.22),a(A(27,'Und'),.55,'mensch-lachen_leise_frau',.22),a(A(27,'Und'),1.02,'neu-schaf_bloekt',.30),a(A(27,'gesucht'),.20,'alltag-stoff_jacke',.14),a(A(27,'gesucht'),.42,'effekt-whoosh_sanft',.16),
];
