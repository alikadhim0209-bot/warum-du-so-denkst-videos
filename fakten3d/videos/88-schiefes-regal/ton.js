// Klänge: alle an Sätzen und Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker
const SPITZ={'neu-zitrone_rollt':.40,'neu-zitrone_stufe':.02,'alltag-stoff_jacke':.68,'alltag-stoff_wolle':.76,'neu-mann_mhm':.27,'neu-frau_hm':.06,'effekt-plopp':.12,'neu-platte_schieben':.93,'neu-klaps_stoff':.05,'effekt-boing':.14,'alltag-diele_knarrt':.70,'neu-messbrett_klack':.47,'alltag-holzklotz':.58,'alltag-seufzer_mann':.28,'alltag-einatmen_nase':1.54,'horror-spannung_steigt':4.4,'mensch-aufatmen_mann':.26,'mensch-aufatmen_mann_2':.22,'alltag-papier_schwer':1.06,'effekt-ding':0,'effekt-whoosh_sanft':.54,'neu-korb_knarzen':.30,'neu-mehlsack_plumps':.34,'alltag-klebeband':.12,'alltag-klick_trocken':.16,'mensch-schluck_tasse':.66,'effekt-wisch_schnell':.20,'alltag-stift_schreibt':.6,'alltag-tuerklingel':.04,'alltag-tuer_auf':.34,'neu-hauch':.21,'horror-lichtschalter_1':.02,'neu-trommelwirbel_stopp':2.33,'effekt-swish':.38,'effekt-aufladen':1.98,'alltag-treffer_tief':.12,'mensch-klasse_erschrickt':.96,'neu-frau_prustet_los':.83,'mensch-lachen_leise_mann':.24};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>{const v=+(d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...o}:{klang,ab,versatz:v,vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.12,raus:.25,...o});
const und=A(1),ker=A(2,'Kerzengerade'),sieht=A(3),dann=A(4),em=A(4,'Emre'),luft=A(4,'Luft'),un4=A(4,'und'),ni=A(4,'nickt'),dir=A(5),hoch=A(5,'Hochbett'),was=A(5,'Was'),ver=A(6),ver2=A(6,'verglichen'),fal=A(7),mach=A(7,'machten'),emre=A(8),kl=A(9,'klingelt'),tg=A(10),li=A(11),nach=A(11,'nach'),links=A(11,'links'),noch=A(11,'Noch'),da=A(12),re=A(13),rechts=A(13,'RECHTS'),alle=A(13,'Alle'),tot=A(14),im=A(14,'Im'),anders=A(14,'anders'),sog=A(15),fr=A(15,'falscher'),br=A(16),bri=A(16,'Brille');
export default [{ende:.015,ab:0},
// ---- Raumklang: Wohnzimmer, Traumnacht, Versuchsraum
{klang:'alltag-amb_wohnung',ab:0,bis:was,schleife:true,vol:.12,raus:.3},fl('raum-grillen_nacht',was,-3.35,was,.10,{rein:.25,raus:.25}),fl('alltag-amb_wohnung',was,-.05,ver,.12,{rein:.15}),fl('alltag-amb_buero',ver,-.06,emre,.10,{rein:.1}),fl('alltag-amb_wohnung',emre,-.06,im,.12,{rein:.1}),fl('alltag-amb_buero',im,-.06,br,.10,{rein:.1}),fl('alltag-amb_wohnung',br,-.06,null,.12,{rein:.1,raus:.02}),
// ---- Musik
{klang:'musik-verspielt_1',ab:0,bis:luft,schleife:true,vol:.09,raus:.18},fl('musik-verspielt_1',ni,.45,was,.09,{rein:.4,raus:.5}),fl('musik-spannung_1',was,.4,kl,.09,{rein:.6,raus:.12}),fl('musik-verspielt_2',li,-5.3,li,.09,{rein:.3,raus:.5}),fl('musik-spannung_1',noch,-.4,rechts,.10,{rein:.4,raus:.05}),fl('musik-verspielt_2',rechts,.95,im,.10,{rein:.25,raus:.5}),fl('musik-warm_1',im,.0,null,.09,{rein:.6,raus:.02}),
// 0 Orange rollt schon, kippt, fällt auf den Teppich, hopst, rollt aus
a(0,.40,'neu-zitrone_rollt',.34),a(0,1.02,'neu-zitrone_stufe',.40),a(0,1.27,'neu-zitrone_stufe',.16),a(0,1.75,'alltag-stoff_jacke',.14),
// 1 Augen reiben, Vase aufs Brett
a(und,.30,'alltag-stoff_jacke',.13),a(und,.72,'alltag-holzklotz',.24),
// 2 Nicken, Schlag für Schlag
a(ker,.42,'neu-frau_hm',.12),a(ker,.90,'neu-mann_mhm',.18),a(ker,1.18,'effekt-plopp',.18),
// 3 Vase rutscht zweimal
a(sieht,-2.26,'neu-platte_schieben',.22,{von:.45}),a(sieht,-2.08,'neu-klaps_stoff',.26),a(sieht,-1.48,'alltag-holzklotz',.14),a(sieht,-1.02,'neu-platte_schieben',.22,{von:.45}),a(sieht,-.84,'neu-klaps_stoff',.28),a(sieht,-.42,'alltag-stoff_wolle',.12),
// 4 Emre staunt
a(sieht,.30,'alltag-stoff_wolle',.12),a(A(3,'denn'),.85,'effekt-boing',.12),
// 5 Köpfe kippen, die Kamera kippt mit
...[.40,.77,1.14].map((d,i)=>a(dann,d-2.86,'alltag-diele_knarrt',.17+.02*i)),a(dann,-1.15,'effekt-whoosh_sanft',.13),a(dann,-.86,'neu-messbrett_klack',.24),
// 6 Bretter werden verteilt
...[.48,1.16,1.90].map((d,i)=>a(dann,d-.02,'alltag-holzklotz',.20+.03*i)),a(dann,2.08,'alltag-seufzer_mann',.16),
// 7 Luft holen: alles hält an
a(em,.30,'alltag-stoff_wolle',.11),a(un4,-.12,'alltag-einatmen_nase',.36),{klang:'horror-spannung_steigt',ab:luft,versatz:-.1,von:2.7,bis:un4,vol:.10,rein:.3,raus:.05},
// 8 Ausatmen
a(ni,.18,'mensch-aufatmen_mann',.26),a(ni,.42,'mensch-aufatmen_mann_2',.18),
// 9 Die nächste Orange
a(dir,-1.20,'neu-zitrone_rollt',.24),a(dir,-.45,'neu-zitrone_rollt',.30),a(dir,.42,'neu-zitrone_stufe',.14),
// 10 Zeichnung
a(dir,.02,'alltag-papier_schwer',.26,{von:.4}),a(hoch,.02,'effekt-ding',.18),
// 11 Tagtraum
a(was,-3.25,'effekt-whoosh_sanft',.13),a(was,-2.30,'alltag-stoff_jacke',.18),a(was,-1.62,'neu-mehlsack_plumps',.32),a(was,-1.45,'neu-korb_knarzen',.20),a(was,-.02,'effekt-whoosh_sanft',.12),
// 12 Maßband, Uhr
a(was,.42,'alltag-klebeband',.20),{klang:'alltag-uhr_tickt',ab:was,versatz:.9,bis:ver,schleife:true,vol:.16,rein:.4,raus:.1},
// 13 Versuch
a(ver,.0,'effekt-whoosh_sanft',.14),a(ver,.12,'neu-messbrett_klack',.18),a(ver2,.30,'effekt-whoosh_sanft',.10),
// 14 Finger tippen, dann das Schlucken
...[.18,.66,1.14].map(d=>a(fal,d,'alltag-klick_trocken',.28)),a(mach,1.02,'alltag-klick_trocken',.18),a(mach,1.20,'mensch-schluck_tasse',.22),
// 15 Strich an der Wand
a(emre,.06,'effekt-wisch_schnell',.22),{klang:'alltag-stift_schreibt',ab:emre,versatz:.12,bis:A(9),vol:.26,rein:.05,raus:.12},{klang:'alltag-uhr_tickt',ab:emre,versatz:.2,bis:kl,schleife:true,vol:.22,rein:.2,raus:.05},
// 16 Klingel, Tür, Kälte, Brille beschlägt
a(kl,.0,'alltag-tuerklingel',.32),a(tg,-.48,'alltag-tuer_auf',.30),{klang:'effekt-wind',ab:tg,versatz:-.45,dauer:1.9,vol:.12,rein:.2,raus:.7},a(tg,.60,'neu-hauch',.24),a(tg,1.22,'alltag-klick_trocken',.10),
// 17 Garderobenständer und Lampe
a(li,-5.36,'alltag-stoff_jacke',.20),a(li,-5.06,'neu-klaps_stoff',.28),a(li,-4.76,'neu-klaps_stoff',.28),a(li,-3.80,'horror-lichtschalter_1',.26),
// 18 Orange vor der Nase
{klang:'neu-trommelwirbel_stopp',ab:li,versatz:-2.98,vol:.10,rein:.3},a(li,-2.25,'neu-zitrone_rollt',.24),a(li,-1.25,'neu-zitrone_rollt',.36),a(li,-.34,'neu-zitrone_stufe',.38),
// 19 Nach links
a(nach,.10,'effekt-swish',.24),a(links,.62,'alltag-diele_knarrt',.18),a(links,1.02,'effekt-plopp',.18),
// 20 Backen bis zum Platzen
a(rechts,-.06,'effekt-aufladen',.24),
// 21 Der Knall
a(re,.0,'effekt-plopp',.30),a(rechts,.0,'alltag-treffer_tief',.38),a(rechts,.20,'mensch-klasse_erschrickt',.08),a(rechts,.55,'neu-mehlsack_plumps',.28),a(rechts,.69,'alltag-holzklotz',.28),a(rechts,.95,'neu-messbrett_klack',.20),
// 22 Alle: Total schief!
fl('raum-menge_murmelt',alle,.0,im,.06,{rein:.15,raus:.3}),a(tot,.30,'alltag-holzklotz',.24),a(tot,.75,'neu-zitrone_rollt',.36),a(tot,1.40,'neu-zitrone_rollt',.34),a(tot,2.05,'neu-zitrone_rollt',.28),...[0,1,2,3,4,5,6,7,8,9].map(i=>a(tot,1.60+.13*i,'neu-zitrone_stufe',.20+.04*(i%3))),a(tot,1.66,'neu-korb_knarzen',.18),a(tot,1.0,'neu-frau_prustet_los',.13),
// 23 Einer redet anders
a(im,.0,'effekt-whoosh_sanft',.14),a(im,.49,'alltag-klick_trocken',.28),a(anders,.08,'effekt-ding',.18),
// 24 Ganz kurze Linie, richtige Linie
a(sog,.68,'alltag-holzklotz',.16),a(fr,.02,'effekt-boing',.14),
// 25 Die Brille
a(br,.10,'alltag-stoff_jacke',.14),a(bri,.0,'effekt-plopp',.24),a(bri,.30,'mensch-lachen_leise_mann',.20),a(bri,1.05,'neu-zitrone_rollt',.30),a(bri,1.62,'neu-zitrone_rollt',.34,{raus:.02})
];
