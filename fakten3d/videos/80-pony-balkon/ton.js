// Klänge: alle an Sätzen/Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker
const SPITZ={'effekt-glitzer':.38,'effekt-munch':.58,'effekt-plopp':.12,'alltag-papier_schieben':.5,'alltag-papier_leicht':.36,'alltag-papier_schwer':1.06,'neu-schieberegler':.24,'effekt-ding':0,'mensch-lachen_leise_mann':.24,'mensch-lachen_leise_frau':.5,'mensch-lachen_leise_oma':.68,'mensch-aufatmen_mann':.26,'mensch-aufatmen_mann_2':.22,'mensch-seufzer_frau':.3,'mensch-erschrecken_mann':.12,'mensch-herzrasen':2.88,'neu-klaps_stoff':.05,'effekt-holz_treffer':0,'alltag-schritte_teppich':1.62,'alltag-schritte_stein':1.34,'effekt-boing':.14,'alltag-stoff_jacke':.68,'neu-zurueckspulen':.23,'neu-socken_rutschen':.27,'effekt-wisch_schnell':.2,'alltag-tuer_auf':.34,'alltag-tuer_zu':.12,'effekt-tada':.02,'neu-einatmen_schreck_frau':.11,'neu-mehlsack_plumps':.34,'neu-zitrone_rollt':.82,'effekt-trommel':0,'effekt-swish':.38,'alltag-stuhl_knarrt':.54,'effekt-whoosh_sanft':.54,'alltag-klebeband':.12,'alltag-treffer_tief':.12,'horror-aufzug_ruck_1':2.58,'horror-aufzug_ruck_2':2.88,'horror-aufzug_ding_1':.06,'horror-aufzug_ding_2':.48,'horror-aufzugtuer_1':2.6,'horror-spannung_steigt':4.40,'effekt-gasp':1.14,'neu-trippeln_matte':1.99,'neu-kuh_schnaubt':.15,'neu-holz_klopf':.02};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>typeof ab==='number'?{klang,ab:+(ab+d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o}:{klang,ab,versatz:+(d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
const wohn=(ab,d,bis)=>[fl('alltag-amb_wohnung',ab,d,bis,.13),fl('raum-voegel_garten',ab,d,bis,.10)],flur=(ab,d,bis)=>fl('alltag-amb_flur',ab,d,bis,.14,{rein:.05,raus:.06});
// Hufe auf Dielen: vier Schläge je Doppelschritt
const hufe=(ab,d0,n,dt,vol)=>Array.from({length:n},(_,i)=>a(ab,d0+i*dt,'neu-holz_klopf',+(vol*(i%2?.8:1)).toFixed(2),{tempo:[1,1.08,.95,1.04][i%4]}));
export default [{ende:.015,ab:0},
// ---- 0 Fantasie auf dem Balkon
{klang:'alltag-amb_wohnung',ab:0,bis:A(3,'Aufzug'),schleife:true,vol:.12,raus:.1},{klang:'raum-voegel_garten',ab:0,bis:A(3,'Aufzug'),schleife:true,vol:.13,raus:.1},
{klang:'musik-verspielt_1',ab:0,bis:A(10,'Gestern'),schleife:true,vol:.10,raus:.5},
a(0,.05,'effekt-glitzer',.26,{von:.30}),a(0,.62,'effekt-munch',.24),a(A(1,'Balkon'),.20,'neu-klaps_stoff',.26),a(A(2,'vierten'),.22,'neu-klaps_stoff',.28),
// 1 Plan ausrollen
a(A(2,'Frida'),.30,'alltag-papier_schieben',.42),a(A(2,'geplant'),.04,'effekt-plopp',.36),a(A(2,'geplant'),.10,'effekt-glitzer',.16),
// 2 Aufzug
flur(A(3,'Aufzug'),-.06,A(4)),a(A(3,'Aufzug'),.02,'neu-schieberegler',.40),a(A(3,'Aufzug'),.54,'effekt-holz_treffer',.12),a(A(3,'ausgemessen'),.30,'effekt-ding',.30),
// 3 Papa lacht / Nein
...wohn(A(4),-.06,A(18)),a(A(4),.30,'mensch-lachen_leise_mann',.42),a(A(4),.30,'neu-klaps_stoff',.42),a(A(4),.58,'neu-klaps_stoff',.40),a(A(5,'Nein'),0,'effekt-holz_treffer',.18),a(A(6,'keinen'),.08,'neu-klaps_stoff',.22),
a(A(6,'Fall'),.86,'alltag-papier_leicht',.42),a(A(6,'Fall'),1.16,'effekt-plopp',.16),
// 4 Schultern, Grinsen
a(A(6,'Er'),.55,'alltag-schritte_teppich',.34,{von:.6,dauer:2.6,raus:.3}),a(A(6,'Er'),1.0,'mensch-lachen_leise_mann',.12),
a(A(8,'grinst'),.04,'effekt-boing',.22),a(A(8,'grinst'),1.08,'effekt-plopp',.14),
// 5 Hamster
a(A(9),.10,'alltag-stoff_jacke',.16),a(A(10,'Hamster'),.62,'mensch-aufatmen_mann',.40),a(A(10,'Hamster'),.92,'alltag-stoff_jacke',.34),a(A(10,'Hamster'),1.18,'neu-klaps_stoff',.22),
// 6 Gestern / Heute
a(A(10,'Gestern'),.0,'neu-zurueckspulen',.34),{klang:'musik-verspielt_2',ab:A(10,'Gestern'),bis:A(12,'Dann'),schleife:true,vol:.09,rein:.3,raus:.3},a(A(12,'Klar'),.02,'effekt-ding',.30),
// 7 Sockenrutsch (Pause)
{klang:'musik-verspielt_1',ab:A(12,'Dann'),versatz:-1.95,bis:A(12,'Dann'),schleife:true,vol:.16,rein:.1,raus:.35},
a(A(12,'Dann'),-1.90,'effekt-glitzer',.18),a(A(12,'Dann'),-1.68,'neu-trippeln_matte',.26,{von:1.7,dauer:.42,raus:.08}),a(A(12,'Dann'),-1.36,'neu-socken_rutschen',.46),a(A(12,'Dann'),-1.02,'neu-klaps_stoff',.60),a(A(12,'Dann'),-.36,'alltag-papier_leicht',.38),
// 8 Fund
a(A(12,'findet'),.28,'alltag-papier_leicht',.28),a(A(12,'ihren'),.36,'alltag-papier_schieben',.34),a(A(12,'ihren'),.96,'effekt-holz_treffer',.10),
// 9 Zettel, Kinnlade
{klang:'musik-spannung_1',ab:A(13),bis:A(16),schleife:true,vol:.075,rein:.3,raus:.3},a(A(14,'Nein'),0,'effekt-plopp',.10),
a(A(15,'Hamster'),.84,'alltag-papier_leicht',.24,{tempo:1.1}),a(A(15,'Hamster'),1.24,'alltag-papier_leicht',.26),a(A(15,'Hamster'),1.68,'mensch-erschrecken_mann',.36),a(A(15,'Reingelegt'),.10,'effekt-boing',.16),
// 10 Grinsen
a(A(16),.40,'neu-einatmen_schreck_frau',.05),a(A(16,'schimpft'),-.12,'alltag-stoff_jacke',.22),a(A(17,'grinst'),0,'effekt-boing',.24),{klang:'musik-verspielt_1',ab:A(17,'grinst'),bis:A(18),schleife:true,vol:.10,rein:.3,raus:.2},
a(A(17,'grinst'),.66,'alltag-papier_leicht',.30),a(A(17,'grinst'),1.22,'alltag-stoff_jacke',.22),a(A(17,'grinst'),1.50,'neu-klaps_stoff',.42),a(A(17,'grinst'),1.68,'neu-klaps_stoff',.36),
// 11 Hausflur
flur(A(18),-.06,A(19)),{klang:'musik-spannung_1',ab:A(18),bis:A(21),schleife:true,vol:.075,rein:.2,raus:.3},a(A(18),.06,'horror-aufzug_ding_1',.30),a(A(18),.14,'alltag-tuer_auf',.24),a(A(18),.30,'horror-aufzugtuer_1',.14,{von:2.45,dauer:.7,raus:.2}),a(A(18),1.02,'effekt-wisch_schnell',.24),a(A(18),1.42,'alltag-tuer_zu',.30),a(A(18),1.70,'alltag-schritte_stein',.26,{von:1.1,dauer:.6,raus:.2}),
// 12 Mama
...wohn(A(19),-.06,A(26)),a(A(19),.42,'alltag-tuer_zu',.38),a(A(19),.72,'mensch-seufzer_frau',.22),a(A(20,'kein'),-.02,'alltag-stoff_jacke',.18),a(A(20,'Tier'),.24,'effekt-wisch_schnell',.12),a(A(20,'Tier'),.56,'effekt-plopp',.36),
// 13 Wir kriegen ein Pony
{klang:'musik-verspielt_2',ab:A(21),bis:A(21,'Nein'),schleife:true,vol:.09,rein:.2,raus:1.9},a(A(21,'Pony'),.05,'effekt-tada',.22),a(A(21,'Pony'),.80,'neu-einatmen_schreck_frau',.26),
// 14 Zitronen (Pause)
a(A(21,'Nein'),-1.98,'alltag-stoff_jacke',.30,{von:.40}),a(A(21,'Nein'),-1.34,'neu-mehlsack_plumps',.52),a(A(21,'Nein'),-1.18,'effekt-plopp',.14),a(A(21,'Nein'),-1.02,'effekt-plopp',.12,{tempo:1.1}),a(A(21,'Nein'),-.66,'neu-zitrone_rollt',.40),a(A(21,'Nein'),-.40,'neu-zitrone_rollt',.28,{tempo:1.1}),
// 15 Nein
a(A(21,'Nein'),0,'effekt-trommel',.30),a(A(21,'Nein'),.42,'effekt-swish',.40),a(A(21,'Nein'),.86,'mensch-erschrecken_mann',.18),
// 16 Hamster zu zweit
{klang:'musik-verspielt_1',ab:A(21,'Na'),bis:A(23,'Forscher'),schleife:true,vol:.10,rein:.3,raus:.4},a(A(22,'Hamster'),1.32,'mensch-seufzer_frau',.36),a(A(22,'Hamster'),1.90,'alltag-stuhl_knarrt',.42),a(A(22,'Hamster'),1.86,'neu-klaps_stoff',.26),
// 17 Von mir aus
a(A(22,'Puh'),.10,'alltag-stuhl_knarrt',.12),a(A(23,'aus'),.40,'neu-klaps_stoff',.42),a(A(23,'aus'),.72,'mensch-lachen_leise_frau',.32),
// 18 Forschung
{klang:'musik-verspielt_2',ab:A(23,'Forscher'),bis:A(25,'Haken'),schleife:true,vol:.09,rein:.3,raus:.12},a(A(23,'Forscher'),.55,'alltag-papier_schwer',.26,{von:.30}),a(A(23,'getestet'),-.05,'effekt-boing',.18),a(A(23,'getestet'),.02,'neu-klaps_stoff',.24),a(A(24,'mehr'),.10,'effekt-whoosh_sanft',.36),a(A(24,'mehr'),.52,'effekt-holz_treffer',.14),a(A(24,'Ja'),.02,'effekt-ding',.24),a(A(24,'Ja'),.55,'mensch-aufatmen_mann_2',.26),
// 19 Haken
a(A(25),.18,'alltag-klebeband',.40),a(A(25),.55,'neu-klaps_stoff',.14),a(A(25,'Trick'),.10,'mensch-lachen_leise_frau',.14),a(A(25,'Haken'),.02,'alltag-treffer_tief',.24),a(A(25,'Haken'),.06,'alltag-klebeband',.22),a(A(25,'Haken'),.45,'alltag-papier_leicht',.34),a(A(25,'Haken'),1.02,'alltag-papier_leicht',.28,{tempo:1.15}),a(A(26),-1.62,'horror-aufzug_ruck_1',.24,{von:2.30,raus:.3,dauer:.9}),
// 20 Drei Köpfe (Pause)
flur(A(26),-1.40,A(28,'Und')),a(A(26),-1.36,'alltag-tuer_auf',.34),{klang:'horror-aufzug_fahrt_1',ab:A(26),versatz:-1.40,von:2.56,dauer:1.1,vol:.18,rein:.1,raus:.3},{klang:'musik-spannung_1',ab:A(26),versatz:-1.40,bis:A(28,'Und'),schleife:true,vol:.09,rein:.3,raus:.3},
a(A(26),-.44,'horror-aufzug_ruck_2',.18,{von:2.70,raus:.3,dauer:.8}),a(A(26),-.40,'horror-aufzug_ding_2',.30,{von:.30}),a(A(26),-.34,'neu-trippeln_matte',.16,{von:1.9,dauer:.3,raus:.1}),
// 21 Oma auch gefragt
a(A(26,'blass'),.50,'mensch-herzrasen',.26,{von:1.6,dauer:2.2,rein:.4,raus:.5}),a(A(27),-.20,'effekt-gasp',.20,{von:.8,dauer:.6,raus:.15}),a(A(28,'Oma'),.08,'alltag-papier_leicht',.34),a(A(28,'gefragt'),.10,'effekt-boing',.12),
// 22 Lichtstreifen (Pause) bis Oma
a(A(28,'Und'),-1.32,'horror-aufzugtuer_1',.20,{von:2.45,dauer:.55,raus:.15}),a(A(28,'Und'),-1.06,'horror-aufzugtuer_1',.18,{von:2.45,dauer:.5,raus:.15}),a(A(28,'Und'),-.50,'neu-trippeln_matte',.34,{von:1.35,dauer:.95,raus:.15}),
a(A(28,'Nein'),-.06,'horror-spannung_steigt',.20,{von:3.0,dauer:1.36,rein:.3,raus:.05}),flur(A(28,'Und'),-.05,A(29)),
// 23 NEIN
a(A(28,'Nein'),0,'effekt-trommel',.34),a(A(28,'Nein'),.08,'effekt-tada',.30),a(A(28,'Nein'),.05,'horror-aufzugtuer_1',.10,{von:2.5,dauer:.4,raus:.15}),a(A(28,'Nein'),.62,'effekt-swish',.24),a(A(28,'Nein'),1.00,'neu-kuh_schnaubt',.46),a(A(28,'Nein'),.72,'mensch-lachen_leise_oma',.26),
{klang:'musik-verspielt_1',ab:A(28,'Nein'),versatz:.45,schleife:true,vol:.13,rein:.3,raus:0},
// 24 Hufe (Pause)
...wohn(A(29),-1.80,null).map(x=>({...x,raus:0})),...hufe(A(29),-1.72,9,.203,.34),a(A(29),-.86,'alltag-papier_leicht',.36),a(A(29),-.40,'mensch-lachen_leise_oma',.36),
// 25 Ein Pony?!
a(A(29),.36,'effekt-munch',.30),a(A(29,'Pony'),.55,'neu-socken_rutschen',.30),a(A(29,'Pony'),.72,'effekt-munch',.22),
];
