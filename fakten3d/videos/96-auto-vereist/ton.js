// Klänge: Höhepunkt genau auf dem Bild
const SPITZ={"alltag-amb_altstadt": 6.9, "alltag-amb_wohnung": 1.94, "alltag-auto_faehrt": 2.24, "alltag-auto_vorbei": 3.36, "alltag-gefieder": 0.14, "alltag-kind_schnuppert": 0.2, "alltag-klick_trocken": 0.16, "alltag-ruetteln": 0.46, "alltag-schnurren": 0.66, "alltag-schritte_stein": 1.34, "alltag-stoff_jacke": 0.68, "alltag-treffer_tief": 0.12, "effekt-ding": 0.0, "effekt-einschlag": 0.42, "effekt-glitzer": 0.38, "effekt-hop": 0.42, "effekt-plopp": 0.12, "effekt-plopp_2": 0.22, "effekt-skid": 0.5, "effekt-snore": 2.04, "effekt-splat": 0.04, "effekt-squeak": 0.0, "effekt-summen": 0.88, "effekt-swish": 0.38, "effekt-tada": 0.02, "effekt-thud": 0.74, "effekt-whoosh2": 0.56, "effekt-whoosh_sanft": 0.54, "effekt-wind": 16.58, "effekt-wisch_schnell": 0.2, "eigene-eis-stacheln": 0.84, "horror-holz_frost_1": 4.26, "horror-spannung_steigt": 4.4, "horror-stuhl_1": 0.68, "mensch-aufatmen_mann_2": 0.22, "mensch-erschrecken_mann": 0.12, "mensch-erschrecken_mann_2": 0.08, "mensch-erschrecken_mann_3": 0.1, "mensch-kuss": 0.34, "mensch-lachen_leise_frau": 0.5, "mensch-schnauben_wut": 0.2, "mensch-schnauben_wut_2": 0.26, "musik-froehlich_ukulele": 18.16, "musik-spannung_1": 0.08, "musik-spannung_2": 26.46, "musik-verspielt_1": 28.16, "musik-verspielt_2": 7.96, "musik-warm_1": 2.16, "musik-warm_2": 2.24, "musik-warmer_klang": 2.0, "neu-autohupe_kurz": 0.09, "neu-becherturm": 0.74, "neu-eisschollen": 4.48, "neu-faust_kunststoff": 0.02, "neu-glas_wischen": 0.18, "neu-hand_nasses_blech": 1.55, "neu-jubel_zwei_maenner": 0.09, "neu-klaps_stoff": 0.05, "neu-mann_mhm": 0.27, "neu-mann_pfeift_unschuldig": 0.44, "neu-mehlsack_plumps": 0.34, "neu-schluessel_kratzt": 0.22, "neu-trommelwirbel_stopp": 2.33};
// absolute Filmzeiten in Sekunden: a(Zeit des Höhepunkts, Klang, Lautstärke)
const a=(z,klang,vol,o={})=>({klang,ab:Math.max(0,+(z-(SPITZ[klang]-(o.von||0))/(o.tempo||1)).toFixed(3)),vol,...o});
const fl=(klang,ab,bis,vol,o={})=>({klang,ab,dauer:+(bis-ab).toFixed(3),schleife:true,vol,rein:.12,raus:.25,...o});
// Schaben: metallisches Kratzen, zweimal je Hin und Her (PER .44 s)
const schab=(von,bis,vol,per=.44)=>{const L=[];for(let i=0,z=von;z<bis;i++,z+=per/2)L.push(a(z,i%2?'neu-schluessel_kratzt':'neu-glas_wischen',vol*(i%2?1:1.15),{tempo:i%2?1.7:1.5,raus:.05}));return L};
export default [{ende:.015,ab:0},
// Raum
fl('alltag-amb_altstadt',0,10.11,.10),fl('alltag-amb_altstadt',10.11,20.95,.08),fl('effekt-wind',20.9,25.66,.05),fl('alltag-amb_wohnung',25.62,27.95,.09),fl('effekt-wind',27.9,40.58,.05),fl('alltag-amb_altstadt',40.55,55.5,.09),fl('effekt-wind',55.45,66.6,.05),fl('alltag-amb_altstadt',66.55,70.268,.10,{raus:.02}),
// Musik
fl('musik-verspielt_1',0,12.80,.085,{rein:.02,raus:.08}),fl('musik-verspielt_2',15.35,20.95,.08,{raus:.3}),fl('musik-spannung_1',21.55,23.93,.09,{raus:.05}),fl('musik-verspielt_2',25.7,27.95,.05),fl('musik-warm_2',27.95,33.8,.085,{rein:.5,raus:.4}),fl('musik-spannung_1',33.8,38.2,.07,{raus:.3}),fl('musik-froehlich_ukulele',39.09,44.62,.095,{rein:.05,raus:.10}),fl('musik-verspielt_2',45.1,47.0,.07),fl('musik-froehlich_ukulele',47.0,49.05,.09,{rein:.05,raus:.04}),fl('musik-spannung_2',50.9,55.5,.08,{rein:.4,raus:.4}),fl('musik-warm_1',55.5,63.15,.08,{rein:.5,raus:.08}),fl('musik-verspielt_1',66.6,70.268,.085,{rein:.08,raus:.02}),
// 0 Schaben
...schab(.06,3.1,.13),a(1.72,'mensch-schnauben_wut',.20),
// 1 sie fährt vorbei
...schab(3.3,4.2,.09),a(4.05,'alltag-auto_vorbei',.24),a(3.95,'effekt-squeak',.06),a(4.95,'mensch-erschrecken_mann_2',.18),
// 2 Rutschpartie
a(6.56,'effekt-whoosh2',.20),a(6.75,'neu-hand_nasses_blech',.18,{von:1.2,dauer:.6,raus:.1}),a(7.44,'effekt-thud',.30),a(7.44,'alltag-treffer_tief',.22),
// 3
a(8.62,'mensch-schnauben_wut_2',.20),a(9.42,'alltag-stoff_jacke',.14),
// 4 Schnüffeln
a(10.62,'effekt-squeak',.10),...[10.68,10.87,11.05,11.43,11.63,11.83].map(z=>a(z,'alltag-kind_schnuppert',.16,{tempo:1.8,raus:.05})),
// 5 Alarm, Tonne, Deckel
...[0,1,2,3,4,5].map(i=>a(12.86+i*.42,'neu-autohupe_kurz',.12,{dauer:.24,raus:.04})),a(12.92,'mensch-erschrecken_mann',.24),a(14.05,'effekt-whoosh2',.20),a(14.33,'neu-faust_kunststoff',.34),a(14.35,'neu-mehlsack_plumps',.30),a(14.54,'effekt-einschlag',.18,{dauer:.7,raus:.2}),a(14.55,'neu-faust_kunststoff',.34),a(14.80,'alltag-ruetteln',.12),
// 6 Deckel hoch, Flaschen
a(15.45,'effekt-hop',.16),a(15.58,'effekt-plopp',.20),a(16.95,'neu-becherturm',.24),...[0,1,2,3,4,5].map(i=>a(16.76+i*.13,'neu-faust_kunststoff',.07,{tempo:1.6})),
// 7 kippen
a(18.90,'effekt-swish',.12),a(19.05,'alltag-stoff_jacke',.12),
// 8 Stuhl, Fernglas
a(21.17,'horror-stuhl_1',.24,{von:.4,dauer:.8,raus:.2}),a(21.19,'neu-faust_kunststoff',.18),a(21.79,'effekt-wisch_schnell',.10),a(22.07,'effekt-wisch_schnell',.10),a(22.22,'effekt-plopp_2',.13),a(22.43,'effekt-wisch_schnell',.10),
// 9 Schatten, Lampe, Kater, Sturz
a(23.92,'horror-spannung_steigt',.12,{von:3.0,raus:.05}),a(23.43,'alltag-klick_trocken',.22),a(23.95,'effekt-plopp',.18),a(24.25,'alltag-schnurren',.14,{dauer:.6,raus:.1}),a(24.80,'effekt-whoosh2',.22),a(25.10,'mensch-erschrecken_mann_3',.24),a(25.46,'effekt-thud',.32),a(25.47,'horror-stuhl_1',.24),
// 10 sie schläft
a(26.05,'effekt-snore',.16,{von:.9,dauer:2.0,raus:.25}),a(26.22,'effekt-plopp_2',.10),a(27.55,'effekt-hop',.08),
// 11 Eis wächst
{klang:'horror-holz_frost_1',ab:28.1,dauer:3.4,vol:.22,rein:.3,raus:.4},a(29.05,'eigene-eis-stacheln',.20),a(30.1,'neu-eisschollen',.12,{von:3.2,dauer:2.2,rein:.2,raus:.4}),a(30.9,'effekt-glitzer',.14),
// 12 Thermometer
...[31.84,32.08,32.17,32.40].map(z=>a(z,'alltag-klick_trocken',.22)),a(32.55,'neu-mann_mhm',.16),
// 13 Lampe
a(33.86,'alltag-klick_trocken',.18),a(34.25,'effekt-whoosh_sanft',.12),a(34.72,'effekt-ding',.10),a(35.0,'mensch-erschrecken_mann_2',.14),
// 14 hin und her
a(36.30,'effekt-hop',.14),a(36.92,'effekt-hop',.14),a(37.42,'alltag-schritte_stein',.12,{dauer:.6,raus:.1}),a(37.65,'alltag-stoff_jacke',.12),
// 15 Einfall
a(38.34,'effekt-ding',.18),a(39.09,'effekt-tada',.13),a(39.53,'effekt-thud',.16),
// 16 er parkt ein, tanzt
a(41.2,'alltag-auto_faehrt',.13,{von:1.6,dauer:1.6,raus:.3}),a(42.15,'effekt-skid',.12),a(42.62,'neu-jubel_zwei_maenner',.12),...[0,1,2,3].map(i=>a(42.80+i*.4255,'neu-klaps_stoff',.10)),
// 17 sie grinst
a(44.66,'neu-mann_pfeift_unschuldig',.0001),a(45.18,'mensch-lachen_leise_frau',.17),a(46.2,'effekt-whoosh_sanft',.07),a(46.72,'effekt-glitzer',.09),
// 18 Sieger
a(47.32,'mensch-kuss',.20),a(47.92,'effekt-swish',.20),a(48.42,'neu-faust_kunststoff',.28),
// 19 Vollbremsung
a(49.09,'effekt-skid',.12),a(49.79,'neu-trommelwirbel_stopp',.16,{von:1.55,dauer:.8,raus:.03}),a(49.80,'effekt-einschlag',.26),a(50.77,'effekt-wisch_schnell',.12),a(51.22,'effekt-wisch_schnell',.12),a(51.64,'effekt-wisch_schnell',.12),a(51.84,'effekt-squeak',.05),a(52.05,'effekt-squeak',.05),a(52.7,'mensch-aufatmen_mann_2',.18),
// 20 Kopf herum
a(53.42,'effekt-wisch_schnell',.18),a(53.62,'effekt-glitzer',.16),a(55.15,'mensch-schnauben_wut_2',.12),
// 21 Wärme steigt, Eis
a(56.1,'effekt-summen',.10),a(57.0,'effekt-whoosh_sanft',.12),a(59.0,'eigene-eis-stacheln',.16),{klang:'horror-holz_frost_1',ab:57.6,dauer:2.3,vol:.14,rein:.4,raus:.3},
// 22 Tanne wirft zurück
a(60.35,'musik-warmer_klang',.10),a(60.6,'effekt-whoosh_sanft',.10),...[61.4,62.0,62.6].map(z=>a(z,'effekt-plopp_2',.05)),a(61.75,'neu-klaps_stoff',.14),
// 23 Augen, Licht, Klecks
...[0,1,2,3,4,5,6,7].map(i=>a(63.30+i*.085,i%2?'effekt-plopp':'effekt-plopp_2',.10)),a(64.40,'alltag-klick_trocken',.18),a(64.62,'alltag-gefieder',.26),a(65.05,'alltag-schnurren',.14,{dauer:.7,raus:.2}),a(65.69,'effekt-splat',.34),a(65.81,'mensch-erschrecken_mann',.16),a(66.31,'effekt-splat',.24),a(66.49,'effekt-splat',.28),
// 24 Tausch
...schab(66.7,67.5,.10,.5),a(67.62,'neu-klaps_stoff',.24),a(68.02,'neu-klaps_stoff',.20),a(67.9,'mensch-aufatmen_mann_2',.16),a(68.2,'mensch-lachen_leise_frau',.10),
// 25 Schwamm auf Glas, Schleife
...[0,1,2,3,4,5,6,7].map(i=>a(68.58+i*.22,'neu-glas_wischen',.13,{tempo:1.5,raus:.05})),
].filter(q=>q.vol===undefined||q.vol>.001);
