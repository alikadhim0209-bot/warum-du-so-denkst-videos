// Klänge: alle an Sätzen und Wörtern verankert, Höhepunkt genau auf dem Bild
const SPITZ={'effekt-wisch_schnell':.20,'effekt-creak':.54,'effekt-swish':.38,'effekt-whoosh_sanft':.54,'effekt-whoosh2':.56,'effekt-ding':0,'effekt-plopp':.12,'effekt-glitzer':.38,'effekt-boing':.14,'effekt-squeak':0,'effekt-splash':.86,'effekt-splat':.04,'effekt-wasser_platsch':.42,'effekt-gasp':1.14,'effekt-hop':.42,'alltag-schritte_gras':2.74,'alltag-stoff_wolle':.76,'alltag-ablegen_weich':0,'alltag-klick_trocken':.16,'alltag-holzklotz':.58,'alltag-seufzer_mann':.28,'neu-klaps_stoff':.05,'neu-socken_rutschen':.27,'neu-mehlsack_plumps':.34,'neu-hundebett_rutscht':1.32,'neu-flummi_hopp':.02,'neu-waesche_flattert':.26,'horror-spannung_steigt':4.40,'horror-station4_wasser_schiesst':.38,'mensch-herzschlag_laut':9.74,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'mensch-baby_lacht_kurz':.75,'mensch-baby_kichert_1':1.38,'mensch-lachen_leise_mann':.24};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
// d = Zeitpunkt des Höhepunkts nach dem Ankerwort
const a=(ab,d,klang,vol,o={})=>{const v=+(d-(SPITZ[klang]-(o.von||0))/(o.tempo||1)).toFixed(3);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...o}:{klang,ab,versatz:v,vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.12,raus:.25,...o});
const G='alltag-schritte_gras',tapp=(ab,d,dauer,vol)=>({klang:G,ab,versatz:d,von:1.56,dauer,vol,rein:.03,raus:.12});
const vers=A(13),klack=A(14),den=A(20),abs_=A(20,'absichtlich'),da=A(21),wer=A(23);
export default [{ende:.015,ab:0},
// Raumklang
{klang:'raum-voegel_garten',ab:0,bis:vers,schleife:true,vol:.12,raus:.08},fl('alltag-amb_wohnung',vers,-.06,klack,.10,{rein:.05,raus:.06}),fl('raum-voegel_garten',klack,-.06,null,.12,{rein:.05,raus:.02}),
// Musik: Pause beim Blickduell, im Versuch leiser, still vor "Holt sie es?"
{klang:'musik-verspielt_2',ab:0,bis:A(8),schleife:true,vol:.09,raus:.15},fl('musik-verspielt_2',A(10),-.05,A(12),.09,{rein:.05,raus:.1}),fl('musik-verspielt_2',vers,.1,klack,.07,{raus:.1}),fl('musik-verspielt_2',A(19),-.05,A(20,'absichtlich'),.07,{rein:.2,raus:.1}),fl('musik-verspielt_2',da,-.05,null,.09,{rein:.05,raus:.03}),
// 0 Schwung, Schnappen, Pendeln
a(0,.10,'effekt-whoosh2',.26,{von:.44}),a(0,.17,'neu-klaps_stoff',.20),a(0,.55,'effekt-creak',.16),a(0,.36,'mensch-erschrecken_mann',.16),a(A(1,'baumelt'),.41,'effekt-swish',.18),a(A(1,'kopfüber'),.25,'effekt-creak',.14),
// 1 Kappe rutscht weg
a(A(2,'kommt'),0,'effekt-swish',.14),a(A(2,'Kappe'),.05,'neu-socken_rutschen',.20),a(A(2,'Kappe'),.65,'alltag-seufzer_mann',.16),
// 2 Mila
a(A(3),.55,'effekt-whoosh_sanft',.14),tapp(A(3,'stapft'),.12,2.3,.26),a(A(3,'alt'),.75,'alltag-stoff_wolle',.10),
// 3 reicht die Kappe
a(A(4,'ihm'),.05,'effekt-plopp',.22),a(A(4,'ihm'),.12,'effekt-ding',.13),
// 4 aufsetzen, fallen, wieder heben
a(A(5),-2.10,'neu-klaps_stoff',.18),a(A(5),-1.30,'alltag-ablegen_weich',.28),a(A(5),-1.42,'mensch-erschrecken_mann_2',.12),a(A(5),-.55,'mensch-baby_kichert_1',.20,{von:.9,dauer:1.2,raus:.2}),
// 5 Praktisch
a(A(5),.62,'effekt-glitzer',.14),
// 6 Socke fliegt mit Absicht
a(A(5,'Also'),.30,'neu-socken_rutschen',.16),a(A(5,'Socke'),0,'effekt-whoosh2',.24),a(A(5,'Socke'),.70,'neu-klaps_stoff',.26),
// 7 Mila setzt sich
a(A(6,'hin'),.17,'neu-mehlsack_plumps',.26),a(A(6,'hin'),.18,'effekt-squeak',.12),a(A(6,'hin'),1.18,'effekt-plopp',.12),
// 8 Kissen
a(A(7,'Kissen'),.10,'effekt-whoosh_sanft',.24),a(A(7,'Kissen'),.88,'alltag-ablegen_weich',.32),
// 9 Schwimmreifen
a(A(8),-2.38,'effekt-whoosh2',.26),a(A(8),-1.88,'effekt-boing',.24),a(A(8),-1.02,'neu-hundebett_rutscht',.12,{von:.7,dauer:.9,raus:.1}),a(A(8),-.66,'alltag-ablegen_weich',.30),
// 10 Blickduell
a(A(8,'müde'),.42,'effekt-ding',.13),
// 11 Handtuch
a(A(9,'rutscht'),.55,'neu-socken_rutschen',.20),a(A(9,'runter'),0,'mensch-erschrecken_mann',.18),a(A(9,'runter'),.05,'neu-waesche_flattert',.24),a(A(9,'runter'),.47,'alltag-ablegen_weich',.26),a(A(10),-.95,'effekt-hop',.13),a(A(10),-.52,'effekt-hop',.12),
// 12 rennt
a(A(10),0,'effekt-wisch_schnell',.18),tapp(A(10),0,1.0,.34),a(A(11),-1.0,'alltag-stoff_wolle',.12,{von:.3,dauer:.9,raus:.1}),a(A(11),-.55,'mensch-lachen_leise_mann',.16),a(A(11),-.35,'mensch-baby_lacht_kurz',.20),
// 13 Warum?
a(A(11,'mehr'),.10,'effekt-squeak',.10),a(A(12),.95,'alltag-seufzer_mann',.18),
// 14 Versuch
a(A(13,'kleinen'),.30,'alltag-holzklotz',.16),a(A(13,'einer'),0,'effekt-plopp',.18),a(A(13,'deutlich'),-.07,'effekt-wisch_schnell',.24),a(A(13,'seltener'),.05,'effekt-ding',.10),
// 15 Klack, Wasser, Einwickeln
a(klack,.06,'alltag-klick_trocken',.50),a(klack,.14,'horror-station4_wasser_schiesst',.20,{dauer:2.6,raus:.5}),a(A(15),.08,'mensch-erschrecken_mann',.24),a(A(15),.52,'neu-waesche_flattert',.26),a(A(15),.62,'effekt-boing',.14),tapp(A(15),.55,1.4,.18),
// 16 Handy
a(A(16,'rutscht'),0,'neu-socken_rutschen',.16),a(A(16,'rutscht'),.36,'neu-klaps_stoff',.22),a(A(16,'rutscht'),.70,'neu-klaps_stoff',.24),a(A(16,'rutscht'),1.18,'alltag-ablegen_weich',.34),a(A(16,'rutscht'),1.30,'mensch-erschrecken_mann_2',.18),
// 17 Strahl wandert
fl('horror-station4_wasser_schiesst',A(16,'weg'),1.0,A(17),.10,{von:.5,rein:.2,raus:.3}),a(A(17),-2.17,'effekt-wasser_platsch',.30),a(A(17),-1.18,'effekt-splash',.26),
// 18 Mila steht auf: Spannung, Herzschlag
a(A(17,'steht'),.35,'alltag-stoff_wolle',.10),{klang:'mensch-herzschlag_laut',ab:A(18),versatz:.45,von:8.9,dauer:2.6,vol:.24,rein:.05,raus:.2},
// 19 Socke, Hasenohr, um den Reifen
tapp(A(19),-5.65,.7,.24),a(A(19),-4.62,'effekt-squeak',.13),a(A(19),-4.45,'alltag-seufzer_mann',.18),tapp(A(19),-4.25,1.2,.24),a(A(19),-3.60,'effekt-wasser_platsch',.22),
// 20 Handy zurück, Po
a(A(19),-1.77,'effekt-ding',.16),a(A(19),-1.72,'mensch-lachen_leise_mann',.16),a(A(19),-1.18,'effekt-splash',.34),a(A(19),-1.12,'mensch-erschrecken_mann',.26),a(A(19),-.55,'mensch-baby_lacht_kurz',.24),a(A(19),-.38,'effekt-squeak',.09),
// 21 Versehen und Absicht: kurzer Anstieg, Einschlag auf "absichtlich"
a(A(19,'fiel'),.0,'neu-socken_rutschen',.14),a(A(19,'fiel'),.28,'neu-klaps_stoff',.18),a(A(19,'fiel'),.74,'alltag-ablegen_weich',.28),{klang:'horror-spannung_steigt',ab:abs_,versatz:-1.05,von:3.35,dauer:1.05,vol:.14,rein:.1,raus:.02},a(A(20,'warf'),.02,'effekt-whoosh2',.20),a(abs_,0,'effekt-wisch_schnell',.24),a(abs_,.60,'effekt-swish',.22),a(abs_,1.15,'alltag-holzklotz',.34),
// 22 Hase fliegt
a(A(21,'wirft'),.16,'effekt-whoosh_sanft',.26),a(A(21,'wirft'),.62,'effekt-wisch_schnell',.18),a(A(21,'wirft'),.30,'mensch-erschrecken_mann_2',.14),a(A(22),.40,'mensch-baby_kichert_1',.26,{von:.7,dauer:1.6,raus:.2}),a(A(22,'absichtlich'),.05,'effekt-glitzer',.12),
// 23 Sturz zurück in Bild 0
a(wer,.35,'effekt-swish',.16),a(A(23,'rein'),.12,'effekt-creak',.18),a(A(23,'rein'),.62,'effekt-whoosh2',.22,{raus:.05}),a(A(23,'rein'),.60,'alltag-ablegen_weich',.20)];
