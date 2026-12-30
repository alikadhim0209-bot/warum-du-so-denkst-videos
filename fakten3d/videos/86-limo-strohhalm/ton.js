// Klänge: alle an Sätzen und Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker
const SPITZ={"effekt-boing":.14,"effekt-ding":0,"effekt-einschlag":.42,"effekt-munch":.58,"effekt-plopp":.12,"effekt-plopp_2":.22,"effekt-sip":.92,"effekt-splash":.86,"effekt-squeak":0,"effekt-sturzflug":.5,"effekt-sturzpfeifen":.22,"effekt-thud":.74,"effekt-wasser_platsch":.42,"effekt-whoosh2":.56,"effekt-whoosh_sanft":.54,"effekt-wisch_schnell":.20,"effekt-aufladen":1.98,"mensch-aufatmen_mann":.26,"mensch-erschrecken_mann":.12,"mensch-lachen_leise_mann":.24,"mensch-lachen_leise_mann_2":.76,"mensch-seufzer_frau":.30,"mensch-schluck_tasse":.66,"alltag-seufzer_mann":.28,"alltag-keks_bricht":0,"alltag-klick_trocken":.16,"alltag-buchseite":1.68,"alltag-treffer_tief":.12,"neu-einatmen_schreck_frau":.11,"neu-hauch":.21,"neu-hebelschalter":.04,"neu-klaps_stoff":.05,"neu-mann_mhm":.27,"neu-metall_wischen":.41,"neu-fluessig_schwappt":.88,"neu-fluessig_gurgelt":1.63,"neu-platte_schieben":.93,"neu-hund_fiept":.78,"neu-kupfertoepfe_wackeln":.96,"neu-mann_pfeift_unschuldig":.44,"neu-trommelwirbel_stopp":2.33,"horror-spannung_steigt":4.4};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>{const v=+(d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...o}:{klang,ab,versatz:v,vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.12,raus:.25,...o});
const steht=A(13,'steht.'),niem=A(19,'Niemand!'),mom=A(23,'Moment');
export default [{ende:.015,ab:0},
// ---- Raumklang: Garten draußen, durchgehend; innen im Treppenhaus leiser
{klang:'raum-voegel_garten',ab:0,bis:A(18,'Wer'),schleife:true,vol:.14,raus:.5},fl('raum-voegel_garten',A(18,'Wer'),0,niem,.05,{rein:.3}),fl('raum-voegel_garten',niem,.1,null,.13,{rein:.5,raus:.02}),
// ---- Musik
{klang:'musik-verspielt_1',ab:0,bis:A(7,'und'),schleife:true,vol:.09,raus:.2},fl('musik-verspielt_2',A(8,'Also'),-2.5,A(13,'Aber'),.09,{rein:.3,raus:1.6}),fl('musik-spannung_1',A(14,'Ein'),.0,A(18,'Wer'),.08,{rein:.3,raus:.5}),fl('musik-spiel_energie',A(21,'Luft'),.0,mom,.08,{rein:.3,raus:1.6}),fl('musik-verspielt_1',mom,.05,null,.09,{rein:.4,raus:.02}),
// 0 Hook
{klang:'neu-haspel_surrt',ab:0,bis:A(0,'Krug'),schleife:true,vol:.09,raus:.2},a(A(0,'Krug'),-.15,'effekt-sturzflug',.24),a(A(0,'Krug'),.16,'effekt-ding',.16),
// 1 Nachbarin
a(A(1,'Er'),.75,'alltag-buchseite',.20,{von:1.2}),fl('neu-schnur_sirrt',A(1,'Er'),.1,A(2,'Noch!'),.07),a(A(2,'Noch!'),.12,'effekt-plopp_2',.34),a(A(2,'Noch!'),.55,'neu-hund_fiept',.10,{von:.4}),
// 2 Wette
a(A(3,'wettet:'),.05,'neu-klaps_stoff',.26),a(A(4,'„Den'),.12,'neu-klaps_stoff',.24),a(A(3,'wettet:'),.62,'mensch-lachen_leise_mann',.18),a(A(4,'leer,'),.20,'effekt-whoosh2',.24),
// 3 Eimer
a(A(4,'Wer'),.24,'alltag-treffer_tief',.34),a(A(4,'Wer'),.26,'neu-kupfertoepfe_wackeln',.12,{von:.8}),a(A(4,'Wer'),.66,'neu-klaps_stoff',.24),a(A(5,'Er'),-1.75,'effekt-whoosh_sanft',.12),a(A(5,'Er'),-.96,'effekt-boing',.30),a(A(5,'Er'),-.60,'mensch-lachen_leise_mann_2',.18,{von:.4}),
// 4 Saugt
a(A(5,'Er'),.55,'effekt-sip',.34,{von:.3}),fl('neu-blubbern_darm',A(6,'Limo'),-.05,A(7,'Erster'),.10),a(A(6,'steigt!'),.35,'neu-hund_fiept',.10,{von:.4}),
// 5-6 Erster Stock, Schluss
fl('neu-blubbern_darm',A(7,'Erster'),.0,A(7,'und'),.08),a(A(7,'Stock'),.75,'effekt-squeak',.13),a(A(7,'und'),.02,'effekt-squeak',.16,{tempo:.8}),fl('neu-schnur_sirrt',A(7,'und'),.05,A(8,'Also'),.09,{raus:4.3,tempo:1.2}),a(A(7,'Schluss.'),1.45,'effekt-munch',.24),
// 7 Saust
a(A(8,'Also'),-4.62,'mensch-aufatmen_mann',.36),a(A(8,'Also'),-3.60,'effekt-sturzpfeifen',.20),a(A(8,'Also'),-3.18,'effekt-splash',.40),a(A(8,'Also'),-2.80,'neu-einatmen_schreck_frau',.20),
// 8 Gießen
a(A(8,'Also'),-2.20,'neu-mann_pfeift_unschuldig',.24),{klang:'neu-wasserhahn_leise',ab:A(8,'Also'),versatz:-2.5,dauer:1.66,vol:.16,rein:.1,raus:.1},a(A(8,'Also'),-1.15,'effekt-wasser_platsch',.18),a(A(8,'Also'),-.55,'mensch-seufzer_frau',.16),
// 9 Pumpe
a(A(8,'Also'),.40,'neu-platte_schieben',.26,{von:.5}),a(A(8,'Also'),1.05,'neu-platte_schieben',.22,{von:.5}),a(A(8,'Also'),1.96,'effekt-plopp',.28),a(A(8,'Also'),2.16,'neu-metall_wischen',.14,{von:.3}),a(A(8,'Also'),2.16,'neu-klaps_stoff',.28),a(A(8,'Also'),2.44,'neu-klaps_stoff',.28),
// 10 Stockwerke
a(A(9,'Zweiter'),-.10,'neu-hebelschalter',.30),fl('neu-trafo_brummen',A(9,'Zweiter'),-.1,A(13,'Aber'),.08,{raus:.3}),a(A(9,'Zweiter'),.30,'effekt-whoosh2',.22),a(A(10,'Dritter'),.25,'effekt-whoosh2',.24,{tempo:1.15}),a(A(10,'Dritter'),.0,'effekt-ding',.10),fl('neu-tischventilator',A(9,'Zweiter'),.1,A(10,'Stock!'),.08),a(A(10,'Stock!'),.75,'neu-klaps_stoff',.18),a(A(10,'Stock!'),1.37,'neu-klaps_stoff',.18),a(A(10,'Stock!'),.95,'mensch-lachen_leise_mann',.22),
// 11 Hund
a(A(11,'Die'),.35,'neu-fluessig_schwappt',.18,{von:.5}),a(A(11,'Nachbarin'),1.05,'alltag-klick_trocken',.14),a(A(11,'Hund.'),.10,'mensch-seufzer_frau',.22),a(A(11,'Hund.'),1.05,'neu-hund_fiept',.24),a(A(11,'Hund.'),1.65,'neu-hund_fiept',.18,{von:.4,tempo:.9}),
// 12 Noch ein Stück
fl('neu-blubbern_darm',A(12,'Nur'),.0,A(12,'Stück!'),.08),fl('neu-besen_fegt',A(12,'Stück!'),.45,A(13,'Aber'),.09,{raus:2.4}),
// 13 Volle Kraft
a(A(13,'Aber'),-1.86,'neu-hebelschalter',.34),{klang:'neu-sternmotor_hoch',ab:A(13,'Aber'),versatz:-1.9,dauer:2.6,vol:.17,rein:.1,raus:.3},fl('alltag-ruetteln',A(13,'Aber'),-1.8,steht,.10),a(A(13,'Aber'),-1.45,'alltag-keks_bricht',.12),fl('neu-blubbern_darm',A(13,'Aber'),-.85,A(14,'Ein'),.10),
// 14 Steht
a(steht,.04,'alltag-treffer_tief',.42),a(steht,.04,'effekt-einschlag',.22),a(steht,1.30,'mensch-erschrecken_mann',.18),
// 15 Loch
a(A(14,'Ein'),.12,'effekt-squeak',.14,{tempo:1.2}),a(A(14,'Loch?'),.30,'effekt-plopp',.14),a(A(15,'Nein.'),.18,'neu-mann_mhm',.12),a(A(15,'Nein.'),.94,'effekt-thud',.26,{von:.4}),
// 16 Kumpel
a(A(16,'Sein'),.25,'effekt-wisch_schnell',.18),a(A(17,'Auch'),.0,'effekt-whoosh_sanft',.16),a(A(17,'Auch'),.62,'alltag-keks_bricht',.24),a(A(18,'Wer'),-1.55,'alltag-seufzer_mann',.22),
// 17-18 Wer, Sturz: Anstieg bis zum Wort
fl('neu-blubbern_darm',A(18,'Wer'),.0,niem,.09,{raus:1.8}),{klang:'mensch-herzschlag_laut',ab:A(18,'Wer'),versatz:.1,bis:niem,von:7,vol:.16,rein:.3,raus:.4},{klang:'horror-spannung_steigt',ab:niem,versatz:-2.9,von:1.5,dauer:2.9,vol:.20,rein:.3,raus:.04},a(niem,-1.35,'effekt-sturzflug',.20),
// 19 Niemand
a(niem,.0,'effekt-einschlag',.40),a(niem,.02,'alltag-treffer_tief',.30),a(A(20,'Pumpe'),.32,'neu-hauch',.34),a(A(20,'Pumpe'),1.06,'neu-hauch',.30,{tempo:.85}),a(A(20,'Pumpe'),.40,'effekt-plopp',.12),
// 20 Luft drückt
{klang:'effekt-wind',ab:A(21,'Luft'),versatz:-.1,von:14.5,dauer:3.6,vol:.18,rein:.3,raus:.4},a(A(21,'drückt'),.0,'neu-fluessig_schwappt',.26,{von:.5}),a(A(21,'drückt'),.62,'neu-fluessig_schwappt',.24,{von:.5}),a(A(21,'drückt'),1.24,'neu-fluessig_schwappt',.26,{von:.5}),a(A(21,'drückt'),1.45,'effekt-whoosh2',.20),
// 21 Zehn Meter
a(A(22,'zehn'),.05,'alltag-klick_trocken',.36),a(A(22,'zehn'),.05,'effekt-ding',.16),
// 22 Dusche
a(mom,-1.75,'alltag-treffer_tief',.38),a(mom,-1.72,'effekt-plopp',.36),a(mom,-1.30,'effekt-sturzpfeifen',.18),a(mom,-1.02,'effekt-splash',.46),a(mom,-.62,'effekt-wasser_platsch',.30),a(mom,-.50,'neu-einatmen_schreck_frau',.22),
// 23 Treppenhaus
fl('neu-besen_fegt',mom,-.06,A(23,'wer'),.09),a(A(23,'wohnt'),.02,'effekt-ding',.18),a(A(23,'im'),.02,'neu-mann_mhm',.16),a(A(23,'Stock?'),-.24,'neu-klaps_stoff',.16),{klang:'neu-haspel_surrt',ab:A(23,'Stock?'),versatz:-.1,dauer:.92,vol:.08,rein:.15,raus:.02}];
