// Ton: jedes Geräusch liegt mit seinem Höhepunkt auf dem Bild (t = Filmzeit in s). Nur gespeicherte Klänge
const SPITZ={'neu-pinsel_glas':.02,'horror-weinglas_4':.04,'neu-glas_umdrehen':.33,'alltag-tasse_laut':.04,'alltag-holzklotz':.58,'neu-holz_klopf':.02,'alltag-gefieder':.14,'alltag-klick_trocken':.16,'effekt-munch':.58,'effekt-boing':.14,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-stoff_jacke_3':.66,'alltag-stoff_wolle':.76,'mensch-lachen_leise_mann':.24,'mensch-lachen_leise_mann_2':.76,'mensch-lachen_leise_mann_3':.18,'neu-mann_lacht_tief':.76,'alltag-loeffel_ab':.38,'effekt-whoosh_sanft':.54,'effekt-whoosh2':.56,'effekt-wisch_schnell':.20,'alltag-stuhl_knarrt':.54,'effekt-thud':.74,'neu-mehlsack_plumps':.34,'neu-kind_schnieft':.6,'alltag-diele_knarrt':.70,'mensch-schnauben_wut':.20,'mensch-schnauben_wut_2':.26,'horror-spannung_steigt':4.4,'horror-lichtschalter_1':.02,'horror-schlag_tief':.08,'effekt-gasp':1.14,'mensch-erschrecken_mann':.12,'alltag-papier_leicht':.36,'effekt-tada':.02,'alltag-schnurren':.66,'effekt-metal':.24,'effekt-hop':.42,'effekt-swish':.38,'alltag-kind_schnuppert':.20,'neu-mann_mhm':.27,'neu-klaps_stoff':.05,'neu-papierkugel':.05,'alltag-handy_ablegen':.16,'effekt-plopp':.12,'effekt-plopp_2':.22,'alltag-treffer_tief':.12,'neu-metall_wischen':.41,'neu-faust_kunststoff':.02};
const k=(klang,t,vol,o={})=>({klang,ab:0,versatz:+Math.max(0,t-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o});
const bett=(klang,a,z,vol,o={})=>({klang,ab:0,versatz:a,dauer:+(z-a).toFixed(3),schleife:true,vol,rein:.3,raus:.3,...o});
// Kochlöffel auf Glas: Holzschlag und heller Glasklang übereinander; bei allen dreien gleich
const klopf=(t,v=1,o={})=>[k('alltag-holzklotz',t,.30*v,{tempo:1.25,...o}),k('alltag-tasse_laut',t,.17*v,o),k('neu-pinsel_glas',t+.01,.16*v,o)];
const feder=(a,z,v=1)=>{const L=[];for(let t=a,i=0;t<z;t+=.43,i++)L.push(k('alltag-gefieder',t,(.13+.02*(i%2))*v,{tempo:1.1+.08*(i%3),dauer:.4,raus:.12}));return L};
const klappe=(t,v=1)=>[k('neu-glas_umdrehen',t,.16*v,{dauer:.7,raus:.25}),k('alltag-klick_trocken',t-.06,.13*v)];
const ENDE=66.248;
export default[{ende:.015,ab:0},
  // Raumklang: Küche am Morgen, Affenhaus, Spielzimmer, Küche, Nacht, alte Küche, wieder Morgen
  bett('alltag-amb_wohnung',0,19.8,.62,{rein:.01}),bett('raum-voegel_garten',0,19.8,.15,{rein:.01}),
  bett('raum-voegel_garten',19.6,24.45,.55,{von:6}),bett('alltag-amb_flur',24.3,26.7,.55),bett('raum-voegel_garten',24.3,26.7,.15,{von:3}),
  bett('alltag-amb_wohnung',26.55,32.85,.62,{von:5}),bett('raum-voegel_garten',26.55,32.85,.14,{von:8}),
  bett('raum-grillen_nacht',32.7,58.2,.42,{von:2}),bett('neu-kuehlschrank_brummt',32.7,58.2,.10,{rein:.4}),bett('alltag-uhr_tickt',32.9,42.95,.13,{rein:.3,raus:.05}),
  bett('alltag-amb_wohnung',42.95,58.2,.45,{von:2}),
  bett('alltag-amb_flur',58.1,63.2,.50,{von:3}),bett('raum-voegel_garten',58.1,63.2,.20,{von:12}),
  bett('alltag-amb_wohnung',63.05,ENDE,.62,{von:3,raus:.01}),bett('raum-voegel_garten',63.05,ENDE,.15,{von:5,raus:.01}),
  // Musik: verspielt; Mitternacht zuerst nur Uhr und Kühlschrank, dann leise Spannung bis zum Klopfen; alte Küche warm
  bett('musik-verspielt_1',0,16.85,.17,{rein:.01,raus:.15}),bett('musik-warm_1',16.8,19.0,.10,{rein:.3,raus:.2}),bett('musik-verspielt_2',18.95,29.86,.16,{rein:.15,raus:.06}),
  bett('musik-warm_1',30.6,32.75,.14,{rein:.3,raus:.3,von:6}),bett('musik-spannung_1',35.95,39.66,.17,{rein:.5,raus:.03}),
  bett('musik-verspielt_2',43.6,53.3,.15,{rein:.2,raus:.3,von:11}),bett('musik-warm_2',53.3,56.0,.13,{rein:.3,raus:.3}),bett('musik-spannung_1',56.4,58.2,.13,{rein:.4,raus:.1,von:5}),
  bett('musik-warm_2',58.15,63.15,.17,{rein:.25,raus:.2,von:8}),bett('musik-verspielt_1',63.1,ENDE,.17,{rein:.1,raus:.01,von:27.1}),
  // Bild 1 bis 3: Opa klopft, kitzelt, zieht
  ...klopf(.10),...klopf(.62),...klopf(1.14),k('alltag-stoff_jacke',1.75,.07),
  ...feder(2.60,4.1),k('alltag-loeffel_ab',2.42,.10),
  k('alltag-stoff_jacke_2',4.35,.08),...klappe(5.55),k('alltag-ablegen_leicht',5.96,.13),k('neu-glas_umdrehen',6.12,.10,{tempo:1.3,dauer:.5,raus:.2}),k('alltag-keks_bricht',6.18,.24),k('effekt-munch',6.55,.11,{dauer:1.1,raus:.3}),
  // Papa stutzt
  k('alltag-tasse_laut',6.95,.09),k('alltag-wassertropfen',7.24,.08),k('effekt-plopp_2',8.35,.09),
  // Emil klopft und kitzelt
  ...klopf(9.14,.9),...klopf(9.58,.9),...klopf(10.02,.9),k('alltag-loeffel_ab',10.45,.09),k('alltag-gefieder',10.55,.13),k('alltag-kind_schnuppert',10.98,.16),...feder(11.35,11.75),
  // Papa zieht einfach
  k('alltag-stoff_jacke_3',11.95,.10),...klappe(12.28),k('mensch-lachen_leise_mann',12.12,.15),k('effekt-wisch_schnell',12.62,.09),k('neu-glas_umdrehen',12.80,.09,{tempo:1.3,dauer:.5,raus:.2}),k('alltag-stoff_jacke',13.4,.07),
  // Nase im Glas, Emil klopft weiter
  k('alltag-stoff_jacke_2',14.12,.07),k('neu-faust_kunststoff',14.75,.10),k('neu-pinsel_glas',14.76,.12),...klopf(15.60,1),k('effekt-boing',15.68,.05,{tempo:1.4}),
  k('effekt-swish',17.29,.10),...klopf(17.62,1.1),...klopf(17.96,1.1),...klopf(18.30,1.2),k('mensch-schnauben_wut',18.62,.12),
  // Tablet hoch, hinein ins Affenhaus
  k('alltag-stoff_jacke',19.02,.09),k('effekt-whoosh_sanft',19.62,.10),
  k('neu-holz_klopf',19.95,.12),k('neu-holz_klopf',20.47,.12),k('neu-holz_klopf',20.99,.12),
  k('effekt-squeak',21.78,.05),k('effekt-squeak',21.92,.05,{tempo:1.15}),k('neu-holz_klopf',22.12,.14),k('effekt-plopp',22.36,.13),k('alltag-diele_knarrt',22.42,.06),k('alltag-ablegen_leicht',22.62,.14),k('effekt-wisch_schnell',23.02,.07),
  k('effekt-munch',23.55,.17,{dauer:.9,raus:.2}),k('neu-holz_klopf',23.70,.11),k('neu-mann_mhm',23.98,.06,{tempo:1.15}),
  // Spielzimmer
  k('neu-holz_klopf',24.72,.13),k('neu-holz_klopf',25.32,.13),k('neu-holz_klopf',25.92,.13),k('effekt-plopp',24.76,.07),k('effekt-plopp',25.34,.07,{tempo:1.15}),k('effekt-plopp',25.94,.07,{tempo:1.3}),k('neu-holz_klopf',26.45,.12),
  // Papa grölt, der Stuhl kippt
  k('neu-mann_lacht_tief',27.05,.22,{dauer:1.2,raus:.4}),k('neu-klaps_stoff',27.62,.12),k('alltag-handy_ablegen',28.50,.12),
  k('alltag-stuhl_knarrt',29.13,.20),k('mensch-erschrecken_mann',29.30,.17),k('effekt-whoosh2',29.73,.13),k('neu-mehlsack_plumps',29.92,.46),k('effekt-thud',29.93,.26),k('alltag-treffer_tief',29.91,.26),k('alltag-tasse_laut',29.98,.12),
  k('alltag-loeffel_ab',31.80,.14),k('alltag-gefieder',32.15,.12),k('neu-kind_schnieft',32.60,.10),
  // Mitternacht: Schleichen, Stoß am Hocker
  k('alltag-diele_knarrt',33.35,.13),k('alltag-diele_knarrt',34.20,.11,{tempo:1.12}),k('alltag-diele_knarrt',34.95,.12,{tempo:.94}),k('alltag-treffer_tief',35.22,.28),k('effekt-holz_treffer',35.21,.20),k('mensch-erschrecken_mann',35.36,.12),k('neu-klaps_stoff',35.44,.12),k('alltag-stoff_wolle',35.72,.07),
  // Er muss nur ziehen: Blicke, Finger, Kopfschütteln
  k('alltag-stoff_wolle',36.2,.08),k('alltag-klick_trocken',36.34,.10),k('effekt-swish',36.70,.05),k('effekt-swish',37.12,.05,{tempo:1.1}),k('alltag-stoff_jacke_3',38.02,.08),k('effekt-swish',38.12,.05,{tempo:1.3}),k('alltag-klick_trocken',38.48,.09),k('alltag-loeffel_ab',39.02,.13),
  // ansteigender Klang, Einschlag genau auf Papas erstem Klopfen; danach nur Uhr, Klopfen, Herzschlag
  k('horror-spannung_steigt',39.70,.26,{von:2.6,raus:.02,dauer:1.80}),k('horror-schlag_tief',39.72,.36),...klopf(39.72,1.35),...klopf(40.24,1.35),...klopf(40.76,1.35),k('alltag-treffer_tief',40.24,.10),k('alltag-treffer_tief',40.76,.10),
  bett('mensch-herzschlag_laut',39.95,42.9,.09,{rein:.3,raus:.05}),k('alltag-stoff_jacke',41.35,.07),...feder(41.55,42.85,1.15),
  // Licht an
  k('horror-lichtschalter_1',43.03,.40),k('effekt-tada',43.36,.13,{dauer:1.2,raus:.6}),k('mensch-erschrecken_mann',43.74,.16),
  k('alltag-gefieder',45.25,.10),k('alltag-stoff_jacke_2',45.55,.09),k('effekt-swish',45.95,.08),k('effekt-squeak',46.25,.05),
  // Tablet, Papa wird rot
  k('alltag-stoff_wolle',47.05,.08),k('effekt-whoosh_sanft',47.35,.05),k('alltag-stoff_jacke',49.05,.11),k('alltag-stoff_jacke_3',49.55,.08),
  // Opa schlafwandelt: Knöchel auf Glas, Bommel, Keks
  ...[50.94,51.20,51.46].flatMap(t=>[k('neu-holz_klopf',t,.22),k('neu-pinsel_glas',t+.01,.14)]),k('effekt-boing',51.70,.09,{tempo:1.2}),k('effekt-boing',52.12,.06,{tempo:1.35}),...klappe(52.55),k('alltag-ablegen_leicht',52.74,.12),k('alltag-stoff_wolle',53.05,.07),
  // Foto
  k('alltag-diele_knarrt',53.52,.05),k('alltag-ablegen_leicht',53.71,.13),k('neu-faust_kunststoff',54.10,.07),k('alltag-stoff_wolle',55.75,.06),k('alltag-wassertropfen',56.12,.07),
  k('alltag-papier_leicht',57.10,.17),k('neu-papierkugel',57.45,.10),k('alltag-papier_leicht',57.75,.11),
  // Alte Küche: Schnurren, Löffel aufs Blech, Katze springt
  k('effekt-whoosh_sanft',58.22,.10),...[0,1,2,3,4,5].map(i=>k('neu-holz_klopf',58.55+i*.285,.04)),k('alltag-schnurren',59.95,.24,{dauer:1.6,raus:.35}),
  ...[60.69,60.93,61.17].flatMap(t=>[k('alltag-holzklotz',t,.20,{tempo:1.3}),k('effekt-metal',t,.09,{tempo:1.25,dauer:.5,raus:.25})]),k('effekt-plopp',61.27,.10),k('alltag-ablegen_leicht',61.69,.13),k('alltag-stoff_jacke_2',61.95,.05),...feder(61.92,62.25,1.1),k('effekt-hop',62.32,.12),k('effekt-whoosh2',62.48,.10),k('alltag-gefieder',62.58,.12),k('neu-metall_wischen',62.80,.11),
  // Und Opa? Kopfkratzen mit dem Löffel, ausholen: der nächste Schlag ist Bild 1
  k('alltag-stoff_jacke',63.35,.06),k('effekt-plopp_2',64.95,.08),k('alltag-stoff_jacke_2',65.55,.07),k('effekt-swish',66.08,.08,{dauer:.45,raus:.02})
];
