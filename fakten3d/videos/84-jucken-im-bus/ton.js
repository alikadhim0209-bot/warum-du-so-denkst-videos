// Klänge: alle an Sätzen und Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker
const SPITZ={"alltag-naht_reissen": 0.08, "alltag-schritte_stein": 1.34, "alltag-stoff_jacke": 0.68, "alltag-stoff_jacke_2": 0.7, "alltag-stoff_jacke_3": 0.66, "alltag-stoff_wolle": 0.76, "alltag-stuhl_rollt": 0.06, "alltag-taste_klick": 0.02, "effekt-boing": 0.14, "effekt-creak": 0.54, "effekt-ding": 0.0, "effekt-einschlag": 0.42, "effekt-gasp": 1.14, "effekt-hop": 0.42, "effekt-luftbremse": 0.0, "effekt-munch": 0.58, "effekt-plopp": 0.12, "effekt-snore": 2.04, "effekt-squeak": 0.0, "effekt-swish": 0.38, "effekt-whoosh_sanft": 0.54, "effekt-wisch_schnell": 0.2, "horror-auto_innen": 12.56, "horror-spannung_steigt": 4.4, "mensch-aufatmen_mann": 0.26, "mensch-aufatmen_mann_2": 0.22, "mensch-erschrecken_mann": 0.12, "mensch-klasse_erschrickt": 0.96, "mensch-lachen_leise_frau": 0.5, "neu-autohupe_kurz": 0.09, "neu-bus_faehrt_an": 0.09, "neu-einatmen_schreck_frau": 0.11, "neu-frau_hm": 0.06, "neu-hauch": 0.21, "neu-klaps_stoff": 0.05, "neu-metall_wischen": 0.41, "neu-trafo_brummen": 4.78};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>{const v=d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...o}:{klang,ab,versatz:+v.toFixed(3),vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
const reihe=(n,f)=>Array.from({length:n},(_,i)=>f(i));
// Kratzen: kurze Stoffstücke im Takt der Finger (per = ein Hub hin und her)
const ST=['alltag-stoff_jacke','alltag-stoff_jacke_3','alltag-stoff_jacke_2'];
const kr=(ab,d,n,v=.14,per=.22,j=0)=>reihe(n,i=>a(ab,d+i*per,ST[(i+j)%3],v*(i%2?.72:1),{von:.55,dauer:.22,rein:.03,raus:.08,tempo:[1,1.10,.94,1.05][i%4]}));
// Rücken an der Stange: Wollreiben im Takt der Knie, ab und zu knarzt die Stange
const KNIE=.4878,wolle=(ab,d,n,v=.30)=>reihe(n,i=>a(ab,d+i*KNIE,'alltag-stoff_wolle',v*(i%2?.78:1),{von:.55,dauer:.44,rein:.05,raus:.14,tempo:[1,1.06,.95][i%3]}));
const AUTO='horror-auto_innen',STR='raum-einkaufsstrasse';
export default [{ende:.015,ab:0},
// ---- Raum: Fahrt, Haltestelle, Labor
{klang:AUTO,ab:0,bis:A(7,'Alles'),schleife:true,vol:.055,raus:.9},{...fl(STR,A(8),-3.30,A(17,'Warum'),.10,{rein:.5,raus:.7})},fl(AUTO,A(17,'Warum'),-.05,A(18),.055,{rein:1.0,raus:.25}),fl('neu-trafo_brummen',A(18),-.05,A(20),.030,{rein:.3,raus:.25}),fl(AUTO,A(20),-.08,null,.055,{rein:.15,raus:.02}),
// ---- Musik: Schalk im Takt, still beim Blick nach hinten, gespannt bis zum Ratsch, danach wieder heiter
{klang:'musik-verspielt_2',ab:0,bis:A(7,'„Der'),schleife:true,vol:.085,raus:.25},fl('musik-verspielt_1',A(8),-3.10,A(10,'letzte'),.085,{rein:.5,raus:.15}),fl('musik-spannung_1',A(13),-.05,A(15,'Ratsch'),.085,{rein:.6,raus:.06}),fl('musik-verspielt_2',A(16,'Schild'),-.10,A(18),.085,{rein:.15,raus:.3}),fl('musik-verspielt_1',A(19),-.05,null,.085,{rein:.25,raus:.02}),
// 01 Rücken an der Stange
...wolle(0,.215,9,.34),a(0,.46,'effekt-creak',.13),a(0,2.41,'effekt-creak',.11,{tempo:1.1}),
// 02 wie ein Bär
a(A(2,'Wie'),.02,'effekt-swish',.20),a(A(2,'Bär'),.02,'effekt-creak',.22,{tempo:.85}),a(A(2,'Bär'),.22,'effekt-squeak',.13),a(A(2,'Bär'),.48,'mensch-aufatmen_mann',.36),...kr(A(2,'Bär'),.10,6,.17,.135),
// 03 die Frau gegenüber
a(A(3,'Da'),.18,'neu-frau_hm',.34),...kr(A(3,'juckt'),.10,9,.20,.215),
// 04 der Schüler
a(A(4,'Dann'),-.02,'effekt-swish',.20),...kr(A(4,'Schüler'),-.05,5,.22,.20,1),a(A(4,'Schüler'),.55,'effekt-plopp',.14),
// 05 das Ehepaar kratzt sich gegenseitig, immer schneller
...reihe(12,i=>a(A(5,'Ehepaar'),.18+i*.30-i*i*.0095,ST[i%3],.15+.007*i,{von:.55,dauer:.24,rein:.03,raus:.08,tempo:1+.02*i})),a(A(5,'Ehepaar'),1.10,'neu-metall_wischen',.10,{tempo:1.1}),a(A(5,'Ehepaar'),1.85,'mensch-lachen_leise_frau',.16),
// 06 der Fahrer, Rot auf Grün, es hupt
a(A(6,'Sogar'),.05,'effekt-luftbremse',.18),...kr(A(6,'Fahrer'),.12,7,.20,.227,2),reihe(1,()=>a(A(7),-1.11,'alltag-taste_klick',.16))[0],a(A(7),-.98,'neu-autohupe_kurz',.26),a(A(7),-.84,'mensch-erschrecken_mann',.28),a(A(7),-.52,'neu-autohupe_kurz',.18,{dauer:.45,raus:.2,tempo:1.06}),
// 07 „Der hat Flöhe!“ Musik weg, alle Köpfe herum
a(A(7,'„Der'),.0,'effekt-wisch_schnell',.36),a(A(7,'Flöhe'),1.05,'neu-einatmen_schreck_frau',.34),a(A(7,'Flöhe'),1.45,'alltag-stoff_jacke_2',.18),
// 08 der Bus bremst, das Knäuel drängt nach hinten
a(A(7,'Alles'),-.06,'effekt-swish',.22),a(A(7,'Alles'),.45,'effekt-luftbremse',.34),a(A(7,'Alles'),.62,'mensch-klasse_erschrickt',.24),...[.30,.95,1.55].map((d,i)=>a(A(7,'Alles'),d,'alltag-schritte_stein',.20,{von:.9,dauer:.7,rein:.08,raus:.2,tempo:[1.1,1.2,1.05][i]})),a(A(7,'hinten'),.75,'effekt-boing',.16),...kr(A(7,'hinten'),.80,8,.12,.21),
// 09 Tür auf, einer winkt, Blick hinein, er geht lieber zu Fuß
a(A(8),-3.23,'effekt-luftbremse',.34),a(A(8),-2.55,'effekt-hop',.13),...kr(A(8),-1.98,4,.16,.20,1),a(A(8),-1.20,'effekt-gasp',.17,{dauer:1.5,raus:.3}),a(A(8),-.42,'alltag-schritte_stein',.24,{von:.9,dauer:.9,rein:.05,raus:.15,tempo:1.25}),
// 10 „Haare her!“ Die Lupe
a(A(8,'„Haare'),.05,'effekt-swish',.24),a(A(8,'her'),.42,'effekt-squeak',.15),a(A(8,'her'),.46,'effekt-plopp',.20),a(A(8,'Lupe'),.10,'alltag-stoff_jacke',.12),a(A(8,'nichts'),.10,'neu-frau_hm',.20),
// 11 die Glatze blitzt, die Lupe schwingt, der Kopf wird poliert
a(A(9),-3.30,'effekt-swish',.20),a(A(9),-2.72,'neu-frau_hm',.18),a(A(9),-2.03,'effekt-ding',.28),a(A(9),-1.98,'neu-einatmen_schreck_frau',.18),a(A(9),-1.52,'effekt-boing',.20),...[-1.05,-.72,-.39].map((d,i)=>a(A(9),d,'neu-metall_wischen',.20,{von:.15,dauer:.32,raus:.1,tempo:[1,1.1,1.2][i]})),
// 12 alle kratzen im Takt, 13 und plötzlich ist es still
...reihe(13,i=>a(A(9,'Alle'),.02+i*.2174,ST[i%3],.26*(i%2?.7:1),{von:.55,dauer:.21,rein:.02,raus:.07,tempo:[1,1.12,.92,1.05][i%4]})),a(A(10,'letzte'),-.06,'effekt-swish',.18),a(A(10,'nicht'),.62,'effekt-creak',.09),
// 14 Brezel und Schläfer
a(A(11,'Eine'),.22,'effekt-munch',.34,{von:.2,dauer:1.35,raus:.3}),a(A(12,'Einer'),.02,'effekt-whoosh_sanft',.16),a(A(12,'schläft'),.55,'effekt-snore',.24,{dauer:3.0,raus:.4}),
// 15 warum nicht? 16 flüstern
a(A(13,'juckt'),-.05,'alltag-stoff_jacke_2',.16),a(A(13,'nicht'),.62,'neu-frau_hm',.28),a(A(14,'„Den'),.05,'effekt-swish',.13),
// 17 anschleichen, ansteigend bis zum Ratsch
...[.35,1.0,1.65].map((d,i)=>a(A(15,'Flohkönig'),d-.1,'effekt-creak',.09+.02*i,{tempo:[1.1,1,.9][i]})),a(A(15,'Flohkönig'),1.10,'effekt-snore',.17,{von:.6,dauer:2.2,rein:.2,raus:.12}),a(A(15,'Ratsch'),-.03,'horror-spannung_steigt',.20,{von:1.6,rein:.5,dauer:2.85,raus:.06}),
// 18 Ratsch!
a(A(15,'Ratsch'),.04,'alltag-naht_reissen',.62),a(A(15,'Ratsch'),.05,'effekt-einschlag',.16),a(A(15,'Ratsch'),.24,'mensch-klasse_erschrickt',.34),a(A(15,'Ratsch'),.52,'alltag-schritte_stein',.20,{von:1.1,dauer:.4,raus:.15}),a(A(15,'Ratsch'),1.05,'alltag-stoff_jacke',.18),a(A(16),-.62,'neu-hauch',.16),
// 19 nur das Schild
a(A(16,'Nur'),.10,'alltag-stoff_jacke_2',.14),a(A(16,'Schild'),.02,'effekt-ding',.30),a(A(16,'Pullover'),.18,'mensch-aufatmen_mann_2',.40),a(A(16,'Pullover'),.62,'effekt-hop',.20),
// 20 die Lupe auf dem Schild, sie wird rot
a(A(17),-1.70,'effekt-swish',.20),a(A(17),-1.25,'effekt-squeak',.11),a(A(17),-.62,'effekt-plopp',.18),a(A(17),-.30,'neu-frau_hm',.24),
// 21 der Bus fährt an, alle kratzen weiter, ertappt
a(A(17,'Warum'),-.02,'neu-bus_faehrt_an',.26,{dauer:3.4,raus:.8}),...kr(A(17,'kratzen'),-.25,14,.21,.2174),a(A(17,'trotzdem'),.80,'effekt-plopp',.22),a(A(17,'trotzdem'),1.02,'neu-frau_hm',.30),
// 22 Schläfer wacht auf, Hand gegen Hand
a(A(18),-3.55,'effekt-snore',.22,{von:1.4,dauer:.85,rein:.1,raus:.05}),a(A(18),-3.32,'effekt-plopp',.18),a(A(18),-2.70,'effekt-swish',.10),a(A(18),-1.85,'alltag-stoff_jacke',.20),a(A(18),-1.28,'neu-klaps_stoff',.36),a(A(18),-.85,'alltag-stoff_jacke_2',.22),...kr(A(18),-.42,3,.22,.15),
// 23 Labor, der Film auf dem Schirm
a(A(18,'Im'),-.02,'effekt-whoosh_sanft',.14),a(A(18,'Leute'),.10,'alltag-stuhl_rollt',.12,{dauer:.5,raus:.2}),a(A(18,'vom'),-.06,'alltag-taste_klick',.34),a(A(18,'vom'),-.02,'effekt-swish',.16),...kr(A(18,'vom'),.14,5,.19,.227,1),
// 24 zwei von drei
a(A(19,'zwei'),-.05,'alltag-stoff_jacke',.16),...kr(A(19,'zwei'),.12,11,.21,.2326),...kr(A(19,'zwei'),.60,8,.14,.25,2),a(A(19,'beim'),.18,'alltag-stuhl_rollt',.30,{dauer:1.0,raus:.3}),
// 25 und du? Dann wieder an die Stange, nahtlos in Bild 1
...kr(A(20,'Und'),.02,4,.20,.2174),a(A(20,'dich'),.02,'effekt-swish',.28),a(A(20,'dich'),.10,'effekt-squeak',.15),a(A(20,'gerade'),.62,'alltag-stoff_wolle',.30,{von:.55,dauer:.44,rein:.05,raus:.14}),a(A(20,'gerade'),1.02,'alltag-stoff_wolle',.28,{von:.55,dauer:.34,rein:.05,raus:.04}),a(A(20,'gerade'),.80,'effekt-creak',.12,{dauer:.7,raus:.05})
];
