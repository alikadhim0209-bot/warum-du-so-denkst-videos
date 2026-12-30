// Klänge: alle an Sätzen und Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker
const SPITZ={"alltag-ablegen_weich": 0.0, "alltag-handy_ablegen": 0.16, "alltag-handy_vibriert": 0.66, "alltag-holzklotz": 0.58, "alltag-klick_trocken": 0.16, "alltag-nachricht_ton": 0.12, "alltag-seufzer_mann": 0.28, "alltag-stoff_jacke": 0.68, "alltag-stoff_jacke_2": 0.7, "alltag-taste_klick": 0.02, "alltag-tippen_handy": 0.38, "alltag-treffer_tief": 0.12, "alltag-tuer_auf": 0.34, "alltag-tuer_zu": 0.12, "alltag-tuerklingel": 0.04, "alltag-uhr_tickt": 0.0, "alltag-wassertropfen": 0.0, "effekt-applause": 0.72, "effekt-aufladen": 1.98, "effekt-bell": 0.32, "effekt-boing": 0.14, "effekt-creak": 0.54, "effekt-ding": 0.0, "effekt-einschlag": 0.42, "effekt-glitzer": 0.38, "effekt-hieb_schnell": 0.26, "effekt-hop": 0.42, "effekt-metal": 0.24, "effekt-paper": 1.24, "effekt-plopp": 0.12, "effekt-squeak": 0.0, "effekt-sturzpfeifen": 0.22, "effekt-swish": 0.38, "effekt-tada": 0.02, "effekt-trommel": 0.0, "effekt-whoosh_sanft": 0.54, "effekt-wisch_schnell": 0.2, "horror-herzschlag": 0.04, "horror-lichtschalter_1": 0.02, "horror-schritt_holz_1": 0.96, "horror-schritt_stein_1": 1.3, "mensch-aufatmen_mann": 0.26, "mensch-erschrecken_mann_2": 0.08, "mensch-lachen_leise_frau": 0.5, "mensch-lachen_leise_mann": 0.24, "mensch-seufzer_frau": 0.3, "neu-besen_fegt": 0.24, "neu-einatmen_schreck_frau": 0.11, "neu-hauch": 0.21, "neu-hebelschalter": 0.04, "neu-husten_kurz": 0.07, "neu-jubel_zwei_maenner": 0.09, "neu-klaps_stoff": 0.05, "neu-mehlsack_plumps": 0.34, "neu-metall_wischen": 0.41};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>(klang==='horror-herzschlag'&&(o={dauer:.85,raus:.25,...o}),typeof ab==='number'?{klang,ab:Math.max(0,+(ab+d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3)),vol,...o}:{klang,ab,versatz:+(d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o});
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
const BF='neu-besen_fegt',feg=(ab,d,n,v=.20,per=.2326)=>Array.from({length:n},(_,i)=>a(ab,d+i*per,BF,v*(i%2?.75:1),{tempo:[1,1.07,.95,1.03][i%4]}));
const tipp=(ab,d,n,v=.20)=>Array.from({length:n},(_,i)=>a(ab,d+i*.42,'alltag-tippen_handy',v,{tempo:[1,1.05,.96][i%3]}));
const send=(ab,v=1)=>[a(ab,.10,'alltag-taste_klick',.40*v),a(ab,.20,'effekt-ding',.24*v)];
export default [{ende:.015,ab:0},
// ---- Raumklang
{klang:'alltag-amb_flur',ab:0,bis:A(6,'Jeden'),schleife:true,vol:.12,raus:.3},fl('alltag-amb_wohnung',A(6,'Jeden'),-.06,A(8,'Lieber'),.12),fl('raum-grillen_nacht',A(8,'Lieber'),-.10,A(11,'„Schreib'),.15),fl('alltag-amb_flur',A(11,'„Schreib'),-.06,A(12,'In'),.12),fl('raum-voegel_garten',A(12,'In'),-.10,A(14,'Gutes'),.17),fl('alltag-amb_flur',A(14,'Gutes'),-.10,A(23,'Auch'),.12),fl('raum-voegel_garten',A(23,'Auch'),-.10,A(24,'Und'),.17,{raus:.2}),fl('alltag-amb_flur',A(24,'Und'),-.10,null,.12,{raus:.02}),
// ---- Musik
{klang:'musik-verspielt_1',ab:0,bis:A(6,'Jeden'),schleife:true,vol:.10,raus:.5},fl('musik-warm_1',A(6,'Jeden'),-.06,A(7,'sie'),.10,{rein:.5,raus:.6}),fl('musik-verspielt_1',A(8,'Lieber'),-.35,A(12,'„Der'),.10,{rein:.2}),fl('musik-warm_1',A(12,'„Der'),-.1,A(14,'Gutes'),.085,{rein:.5}),fl('musik-verspielt_1',A(14,'Gutes'),-.06,A(24,'Und'),.09,{raus:.25}),fl('musik-spannung_1',A(24,'Und'),.05,A(28,'Senden'),.10,{rein:.3,raus:.06}),fl('musik-warm_1',A(32,'Warum'),-.06,A(33,'Er'),.085,{rein:.5,raus:.3}),fl('musik-verspielt_1',A(33,'Er'),-.05,null,.11,{rein:.3,raus:.02}),
// 0 Fegen von Bild 0 an, Pirouette im Bademantel
a(0,.12,'effekt-swish',.30),...feg(0,.28,16,.24),a(A(1,'wieder'),.10,'alltag-stoff_jacke',.14),a(A(2,'Bademantel'),.28,'effekt-swish',.30),a(A(2,'Bademantel'),.44,'alltag-stoff_jacke',.30),
// 1 Licht aus, an, ertappt, Ärmel am Geländer
a(A(3,'„Papa'),.14,'horror-lichtschalter_1',.40),a(A(4,'Alles'),-.16,'horror-lichtschalter_1',.42),a(A(4,'Alles'),-.12,'mensch-erschrecken_mann_2',.28),...[.72,.95,1.18].map(d=>a(A(4,'Alles'),d,'neu-metall_wischen',.24,{dauer:.34,von:.2,raus:.1})),
// 2 Stielspitze tippt an
a(A(4,'flieht'),-.05,'alltag-stoff_jacke_2',.16),a(A(4,'flieht'),.42,'effekt-boing',.40),a(A(4,'flieht'),.50,'mensch-erschrecken_mann_2',.24),a(A(5,'Knopf'),.0,'effekt-trommel',.30),a(A(5,'Knopf'),.70,'horror-herzschlag',.22),
// 3 Sofa: tippen, Foto
...tipp(A(6,'tippt'),-.10,5,.22),a(A(6,'alten'),-.10,'effekt-whoosh_sanft',.16),a(A(6,'Anton'),.10,'effekt-glitzer',.18),
// 4 löschen, aufatmen, aufspringen
a(A(7,'löscht'),-.45,'horror-herzschlag',.24),...Array.from({length:8},(_,i)=>a(A(7,'löscht'),.04+i*.11,'alltag-taste_klick',.26)),a(A(7,'sie'),.55,'mensch-aufatmen_mann',.40),a(A(8,'Lieber'),-.55,'alltag-stoff_jacke',.30),a(A(8,'Lieber'),-.30,'effekt-hop',.16),
// 5 Müllberg, Tonne
...[.25,.62,1.0,1.36].map((d,i)=>a(A(8,'Lieber'),d,'horror-schritt_stein_1',.20,{tempo:[1,1.06][i%2]})),a(A(8,'Müll'),.10,'effekt-paper',.24,{von:.8,dauer:.9,raus:.3}),a(A(9,'Vom'),-.02,'neu-mehlsack_plumps',.34),a(A(9,'Vom'),.24,'neu-mehlsack_plumps',.26,{tempo:1.1}),a(A(9,'Vom'),.46,'effekt-swish',.32),a(A(9,'Vom'),.82,'effekt-metal',.30),a(A(9,'Vom'),.84,'neu-mehlsack_plumps',.34),...[1.0,1.18,1.36].map(d=>a(A(9,'Vom'),d,'neu-klaps_stoff',.16)),a(A(10,'Oder'),-1.42,'effekt-creak',.20,{dauer:.6,raus:.2}),a(A(10,'Oder'),-1.18,'effekt-einschlag',.40,{raus:.3}),a(A(10,'Oder'),-1.10,'neu-mehlsack_plumps',.36),a(A(10,'Oder'),-.92,'effekt-squeak',.30),a(A(10,'Oder'),-.42,'effekt-plopp',.26),
// 6 hauchen, wischen
a(A(10,'Oder'),.12,'neu-hauch',.44),...[0,.27,.55,.82,1.09].map((d,i)=>a(A(10,'putzt'),.08+d,'neu-metall_wischen',.30,{von:.15,dauer:.34,raus:.1,tempo:[1,1.06][i%2]})),
// 7 alles klingelt, drei Fenster auf, Blicke, dreimal zu
a(A(10,'Klingeln'),.50,'alltag-tuerklingel',.40),a(A(10,'Klingeln'),.66,'effekt-bell',.26),a(A(10,'Klingeln'),.80,'alltag-tuerklingel',.30,{tempo:1.12}),...[.74,.88,1.02].map((d,i)=>a(A(10,'Klingeln'),d,'alltag-tuer_auf',.24,{tempo:[1.1,1.2,1.0][i]})),a(A(10,'Klingeln'),.95,'mensch-erschrecken_mann_2',.24),a(A(11,'„Schreib'),-1.10,'neu-husten_kurz',.30),...[-.98,-.78,-.56].map((d,i)=>a(A(11,'„Schreib'),d,'alltag-tuer_zu',.42,{tempo:[1.1,1.18,1.05][i]})),
// 8 Besen als Schild
a(A(11,'„Schreib'),.18,'alltag-stoff_jacke_2',.30),a(A(11,'„Schreib'),.28,'alltag-holzklotz',.22),a(A(11,'„Schreib'),.05,'effekt-plopp',.18),a(A(12,'freut'),.05,'alltag-stoff_jacke',.14),
// 9 seufzt, Krümel, fegt
a(A(12,'„Der'),.20,'alltag-seufzer_mann',.24),a(A(12,'mehr'),.30,'effekt-plopp',.18),...feg(A(12,'mehr'),.92,3,.26),
// 10 drei tippen, Umschläge
...tipp(A(12,'einem'),.10,6,.20),...[1.0,1.22,1.44].map((d,i)=>a(A(12,'In'),d+.30,'effekt-plopp',.20,{tempo:[1,1.12,1.25][i]})),
a(A(12,'Freund'),.10,'effekt-glitzer',.16),...tipp(A(12,'schreiben'),.0,2,.20),a(A(13,'Abgeschickt'),.10,'effekt-whoosh_sanft',.12),a(A(13,'etwa'),-.10,'alltag-stoff_jacke',.14),
// 11 einer fliegt, zwei sinken
a(A(13,'jeder'),-.10,'alltag-taste_klick',.36),a(A(13,'jeder'),.35,'effekt-whoosh_sanft',.40),a(A(13,'Dritte'),.10,'effekt-ding',.26),a(A(13,'Dritte'),.35,'effekt-sturzpfeifen',.18,{dauer:.7,raus:.2}),a(A(13,'Dritte'),.75,'alltag-ablegen_weich',.26),a(A(13,'Dritte'),.98,'alltag-stoff_jacke_2',.18),
// 12 klatschen, rückwärts hinauf, seufzen
a(A(14,'Gutes'),.40,'effekt-applause',.18,{dauer:1.0,raus:.25}),...feg(A(14,'Gutes'),.12,11,.17,.25),...[.45,1.07,1.69,2.31].map(d=>a(A(14,'Gutes'),d,'horror-schritt_holz_1',.18)),a(A(16,'Was'),.05,'mensch-seufzer_frau',.34),
// 13 auf die Stufe, Besen gegen Handy
a(A(17,'„Dann'),.10,'effekt-swish',.28),a(A(17,'„Dann'),.36,'neu-klaps_stoff',.36),a(A(17,'„Dann'),1.05,'alltag-holzklotz',.30),a(A(17,'wo'),.42,'alltag-handy_ablegen',.24),
// 14 drei Sendungen, der Nachbar
...tipp(A(17,'Kumpel'),.05,3,.18),...send(A(18,'Senden')),a(A(18,'Senden'),.62,'mensch-aufatmen_mann',.24),...tipp(A(19,'Seine'),.10,1,.18),...send(A(20,'Senden')),a(A(20,'Senden'),.55,'mensch-lachen_leise_frau',.16),...tipp(A(21,'Der'),.20,1,.18),...send(A(22,'Senden')),a(A(22,'Senden'),.45,'alltag-nachricht_ton',.32),a(A(22,'Senden'),.52,'alltag-tuer_auf',.30),...[1.05,1.47].map(d=>a(A(22,'Senden'),d,'alltag-taste_klick',.34)),
// 15 zwei fliegen; dann Anton
a(A(23,'trauten'),.30,'effekt-whoosh_sanft',.36),a(A(23,'trauten'),.72,'effekt-whoosh_sanft',.32,{tempo:1.1}),a(A(23,'mehr'),.10,'effekt-ding',.24),a(A(24,'Und'),.10,'alltag-taste_klick',.24),a(A(24,'Theo'),.12,'effekt-trommel',.30),a(A(24,'Theo'),.55,'alltag-stoff_jacke_2',.18),a(A(25,'Klack'),-.22,'alltag-holzklotz',.24),
// 16 dunkel
a(A(25,'Klack'),.02,'neu-hebelschalter',.55),a(A(25,'Klack'),.10,'neu-einatmen_schreck_frau',.34),a(A(26,'Licht'),.0,'horror-herzschlag',.24),a(A(26,'aus'),.45,'horror-herzschlag',.26),
// 17 nur ein Name: Herz, Finger, Schweiß, ansteigend bis zum Druck
...[0,.85,1.70,2.48,3.20,3.85].map((d,i)=>a(A(27,'Nur'),d,'horror-herzschlag',.26+.025*i)),a(A(27,'noch'),.24,'effekt-hieb_schnell',.14),a(A(27,'noch'),1.0,'alltag-wassertropfen',.18),a(A(28,'Senden'),-1.35,'alltag-stoff_jacke',.16),a(A(28,'Senden'),.04,'effekt-aufladen',.30,{raus:.05}),
// 18 gedrückt, hell, Jubel
a(A(28,'Senden'),.12,'alltag-taste_klick',.55),a(A(28,'Senden'),.13,'alltag-treffer_tief',.46),a(A(28,'Senden'),.45,'effekt-swish',.32),a(A(28,'Senden'),.94,'neu-mehlsack_plumps',.34),a(A(28,'Senden'),.95,'alltag-klick_trocken',.48),a(A(28,'Senden'),1.15,'neu-jubel_zwei_maenner',.12),a(A(28,'Senden'),1.05,'effekt-tada',.20,{dauer:1.0,raus:.4}),...[1.42,1.86].map(d=>a(A(28,'Senden'),d,'horror-schritt_holz_1',.20)),
// 19 warten
...[0,.5,1.0,1.5,2.0].map(d=>a(A(29,'Keine'),d,'alltag-uhr_tickt',.26,{dauer:.4,raus:.1})),a(A(29,'Antwort'),.45,'neu-hauch',.34),
// 20 es brummt, Köpfe zusammen
{klang:'alltag-handy_vibriert',ab:A(30,'brummt'),versatz:0,vol:.62},a(A(30,'brummt'),.66,'effekt-boing',.40),a(A(30,'brummt'),.68,'neu-klaps_stoff',.24),a(A(30,'brummt'),.80,'mensch-erschrecken_mann_2',.18),
// 21 nur der Nachbar
a(A(31,'Nur'),.05,'alltag-nachricht_ton',.34),a(A(31,'Nachbar'),.36,'alltag-tuer_auf',.22),a(A(31,'Nachbar'),.90,'mensch-aufatmen_mann',.22),a(A(32,'Warum'),-.18,'alltag-tuer_zu',.36),
// 22 Hand auf Hand
a(A(32,'Warum'),.30,'alltag-stoff_jacke_2',.20),a(A(32,'Anton'),.30,'alltag-seufzer_mann',.30),a(A(33,'Er'),-.13,'effekt-wisch_schnell',.36),
// 23 Antons Handy brummt, Borsten
{klang:'alltag-handy_vibriert',ab:A(33,'Er'),versatz:-.06,vol:.46},a(A(33,'Hand'),.30,BF,.32),...feg(A(33,'Hand'),.82,3,.26,.4652),
// 24 Borsten, Stiel, Hände
...feg(A(34,'Er'),.08,9,.24),a(A(35,'Im'),-.22,'effekt-aufladen',.18,{raus:.05}),
// 25 Anton
a(A(35,'Im'),-.20,'alltag-treffer_tief',.28),...feg(A(35,'Im'),-.10,4,.20),a(A(35,'Im'),.30,'alltag-stoff_jacke',.18),a(A(35,'Bademantel'),.12,'mensch-lachen_leise_mann',.38),a(A(35,'Bademantel'),.95,'effekt-swish',.32,{raus:.02}),
];
