// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild (t = Filmzeit in s). Nur gespeicherte Klänge
const SPITZ={'alltag-holzklotz':.58,'alltag-tasse_laut':.04,'alltag-loeffel_ab':.38,'neu-flummi_hopp':.02,'alltag-papier_schieben':.5,'alltag-papier_leicht':.36,'mensch-lachen_leise_frau':.5,'mensch-lachen_leise_frau_2':.82,'mensch-lachen_leise_mann':.24,'mensch-erschrecken_mann':.12,'effekt-plopp':.12,'effekt-plopp_2':.22,'alltag-treffer_tief':.12,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-stoff_jacke_3':.66,'alltag-stoff_wolle':.76,'effekt-boing':.14,'neu-mehlsack_plumps':.34,'neu-krug_holz':.39,'alltag-karton_muenzen':.02,'neu-becherturm':.74,'neu-korb_knarzen':.30,'neu-kupfertoepfe_wackeln':.96,'alltag-diele_knarrt':.70,'effekt-metal':.24,'neu-metall_wischen':.41,'neu-einatmen_schreck_frau':.11,'alltag-klick_trocken':.16,'mensch-schnauben_wut':.20,'neu-holzloeffel_pflaster':.01,'effekt-crash':3.22,'neu-frau_hm':.06,'neu-mann_mhm':.27,'alltag-stift_schreibt':.6,'neu-gaehnen_frau':.46,'effekt-snore':2.04,'effekt-whoosh_sanft':.54,'effekt-wisch_schnell':.20,'neu-waesche_flattert':.26,'effekt-thud':.74,'neu-klaps_stoff':.05,'neu-trommelwirbel_stopp':2.33};
const k=(klang,t,vol,o={})=>({klang,ab:0,versatz:+Math.max(0,t-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o});
const bett=(klang,a,z,vol,o={})=>({klang,ab:0,versatz:a,dauer:+(z-a).toFixed(3),schleife:true,vol,rein:.3,raus:.3,...o});
const ENDE=71.693;
export default[{ende:.015,ab:0},
  // Raumklang: Küche, blaues Studio, Morgen im Hof, Nacht im Schlafzimmer
  bett('alltag-amb_wohnung',0,32.6,.62,{rein:.01}),bett('raum-voegel_garten',0,32.6,.16,{rein:.01}),
  bett('alltag-amb_flur',32.45,39.3,.55),bett('alltag-amb_wohnung',39.15,54.55,.62,{von:4}),bett('raum-voegel_garten',39.15,54.55,.16,{von:6}),
  bett('alltag-amb_flur',54.4,57.7,.55,{von:5}),bett('raum-voegel_garten',57.55,59.75,.75,{von:7.5}),bett('raum-grillen_nacht',59.55,61.95,.70,{von:9}),
  bett('alltag-amb_wohnung',61.8,ENDE,.62,{von:2,raus:.01}),bett('raum-voegel_garten',61.8,ENDE,.16,{von:10,raus:.01}),
  // Musik: verspielt, im Studio warm, bei der letzten Frage gespannt; vor Rums still. Die letzten Takte führen in den Anfang
  bett('musik-verspielt_1',0,18.75,.17,{rein:.01,raus:.2}),bett('musik-verspielt_2',18.7,29.2,.16,{rein:.2,raus:.15}),bett('musik-spannung_1',29.15,32.55,.17,{rein:.15,raus:.2}),
  bett('musik-warm_1',32.45,39.3,.17,{rein:.2,raus:.2}),bett('musik-spannung_1',39.2,44.33,.19,{rein:.15,raus:.03,von:6}),
  bett('musik-verspielt_2',47.6,54.5,.16,{rein:.5,raus:.2,von:8}),bett('musik-warm_1',54.4,61.95,.17,{rein:.2,raus:.2,von:8}),
  bett('musik-verspielt_1',61.85,66.45,.17,{rein:.2,raus:.15,von:4}),bett('musik-spannung_1',66.4,68.46,.18,{rein:.1,raus:.03,von:2}),bett('musik-verspielt_1',68.46,ENDE,.17,{rein:.05,raus:.01,von:26.767}),
  // Zwei Zettel knallen auf den Tisch, das Ei hüpft
  k('alltag-papier_leicht',.12,.10),k('effekt-holz_treffer',.27,.42),k('alltag-treffer_tief',.27,.16),k('neu-flummi_hopp',.45,.07),k('alltag-tasse_laut',.30,.07),
  k('alltag-stoff_jacke',2.30,.10,{von:.2}),k('effekt-holz_treffer',2.77,.36),k('alltag-treffer_tief',2.77,.14),k('neu-flummi_hopp',2.95,.06),k('alltag-stoff_jacke_2',4.45,.09),
  k('alltag-papier_schieben',5.35,.12),k('alltag-papier_leicht',5.95,.10),k('effekt-holz_treffer',6.29,.42),k('alltag-treffer_tief',6.29,.15),k('alltag-tasse_laut',6.33,.13),k('neu-flummi_hopp',6.47,.06),k('neu-frau_hm',7.05,.12),
  // Emmi hält beide Zettel hoch, die Eltern zeigen aufeinander
  k('alltag-papier_leicht',8.72,.16),k('effekt-plopp',8.95,.15),k('effekt-whoosh_sanft',12.05,.09),k('alltag-stoff_jacke_3',12.1,.10),k('alltag-papier_schieben',13.18,.13),
  // Kochmütze, Gericht, Eieruhr
  k('alltag-stoff_wolle',14.35,.10,{dauer:1.2,raus:.4}),k('neu-klaps_stoff',15.17,.24),k('effekt-boing',15.18,.05,{tempo:1.4}),
  k('alltag-holzklotz',15.76,.34),k('alltag-holzklotz',16.12,.38),k('alltag-loeffel_ab',16.62,.12),
  ...[0,1,2,3,4].map(i=>k('alltag-klick_trocken',17.30+i*.11,.13)),k('alltag-tasse_ab',18.24,.24),
  bett('alltag-uhr_tickt',18.1,32.45,.075,{rein:.05,raus:.1}),k('effekt-wisch_schnell',19.45,.08),k('effekt-plopp_2',19.62,.13),k('alltag-tasse_ab',20.74,.16),k('mensch-schnauben_wut',21.02,.12),
  // Der Beweisberg wächst: jedes Teil landet auf seinem Wort
  k('alltag-diele_knarrt',21.75,.07),k('alltag-stoff_jacke',22.2,.08),k('neu-mehlsack_plumps',22.78,.34),k('alltag-diele_knarrt',22.92,.06),
  k('effekt-holz_treffer',23.27,.30),k('alltag-karton_muenzen',23.28,.12),k('alltag-tasse_laut',23.80,.20),k('alltag-tasse_ab',23.86,.14,{tempo:1.15}),
  k('alltag-holzklotz',25.44,.22,{tempo:1.2}),k('alltag-karton_muenzen',25.45,.12),k('neu-korb_knarzen',26.09,.24),k('neu-mehlsack_plumps',26.09,.14,{tempo:1.2}),k('neu-korb_knarzen',26.54,.28,{tempo:.9}),k('neu-mehlsack_plumps',26.52,.17,{tempo:1.1}),
  k('neu-waesche_flattert',27.52,.10,{dauer:.6,raus:.2}),k('neu-klaps_stoff',27.77,.22),k('neu-waesche_flattert',28.10,.10,{dauer:.6,raus:.2}),k('neu-klaps_stoff',28.35,.24),k('effekt-metal',28.38,.06,{tempo:.8}),
  k('neu-korb_knarzen',29.20,.26,{tempo:.8}),k('neu-kupfertoepfe_wackeln',29.6,.10,{dauer:1.4,raus:.5}),k('mensch-erschrecken_mann',29.25,.11),
  // Pfanne: beide greifen zu
  k('effekt-whoosh_sanft',30.05,.07),k('effekt-metal',31.14,.13),k('alltag-stoff_jacke_2',31.45,.10),k('neu-metall_wischen',31.75,.09),
  // Studio: Striche, Pappstreifen
  k('alltag-stift_schreibt',35.15,.17,{dauer:1.2,raus:.3}),k('alltag-holzklotz',36.88,.17,{tempo:1.15}),k('alltag-holzklotz',37.37,.18,{tempo:1.05}),k('effekt-plopp_2',37.60,.10),
  // Uhr groß, letzte Frage, Kling
  bett('alltag-uhr_tickt',39.23,40.55,.24,{rein:.02,raus:.08}),bett('alltag-uhr_tickt',40.55,44.30,.12,{rein:.05,raus:.02}),
  k('effekt-wisch_schnell',40.95,.09),k('neu-einatmen_schreck_frau',42.15,.08),k('effekt-wisch_schnell',41.95,.08),k('alltag-stoff_jacke',43.35,.10),
  k('neu-schreibmaschine_glocke',44.33,.40),k('neu-schreibmaschine_glocke',44.55,.22),k('neu-schreibmaschine_glocke',44.77,.12),
  // Löffel fällt, Stoß, Trommelwirbel, Rums
  k('neu-trommelwirbel_stopp',46.74,.15,{dauer:2.36,rein:.4,raus:.03}),k('neu-holzloeffel_pflaster',45.637,.17),k('neu-holzloeffel_pflaster',45.86,.24),k('neu-einatmen_schreck_frau',45.85,.12),k('alltag-diele_knarrt',46.42,.12),k('neu-korb_knarzen',46.60,.24),
  k('alltag-treffer_tief',46.76,.44),k('effekt-crash',46.78,.16,{von:2.7,dauer:1.5,raus:.7}),k('neu-becherturm',46.80,.22,{dauer:1.6,raus:.6}),k('neu-mehlsack_plumps',46.86,.34),k('neu-waesche_flattert',47.10,.24),k('alltag-stoff_wolle',47.45,.16,{dauer:1.2,raus:.5}),
  // Es regnet Ringelsocken
  ...[47.62,47.80,47.95,48.13,48.30,48.46,48.67,48.86].map((t,i)=>k('neu-klaps_stoff',t,.12+.03*(i%3),{tempo:1.1+.12*(i%3)})),k('effekt-plopp',48.24,.11),k('alltag-stoff_jacke_3',49.32,.16),k('neu-klaps_stoff',49.6,.15),
  k('effekt-boing',50.92,.14),k('neu-klaps_stoff',50.92,.12),
  // Emmi biegt den Finger um
  k('neu-frau_hm',51.70,.10),k('effekt-squeak',53.45,.07),k('effekt-boing',53.97,.13,{tempo:1.25}),k('neu-mann_mhm',54.22,.07),
  // Wieder im Studio
  k('effekt-wisch_schnell',54.75,.06),k('alltag-holzklotz',56.0,.18,{tempo:1.1}),k('alltag-holzklotz',56.72,.19),k('alltag-stoff_jacke_2',56.95,.09),
  // Morgen: Müll. Nacht: Wäsche und Schnarchen
  k('neu-mehlsack_plumps',58.55,.15),k('alltag-treffer_tief',58.62,.08),k('neu-klaps_stoff',59.72,.18),k('neu-gaehnen_frau',60.22,.30),k('effekt-snore',61.05,.15,{von:.8,dauer:2.2,rein:.1,raus:.3}),
  // Küche: Lachen, Brotdose als Richterhammer, Klobürste
  k('mensch-lachen_leise_mann',62.10,.16),k('mensch-lachen_leise_frau',62.55,.18),k('neu-klaps_stoff',62.42,.10),k('neu-klaps_stoff',63.05,.10),k('alltag-holzklotz',64.90,.38),k('alltag-treffer_tief',64.90,.12),
  k('effekt-wisch_schnell',65.52,.09),k('effekt-boing',65.95,.11,{tempo:.9}),
  k('alltag-stoff_jacke',66.75,.12),k('alltag-stoff_jacke_3',67.15,.10),k('effekt-whoosh_sanft',68.62,.12),k('effekt-ding',68.92,.15,{dauer:1,raus:.6}),
  // Emmi knallt ihren Zettel hin, Jonas holt schon wieder aus
  k('alltag-stoff_wolle',69.35,.10,{dauer:.7,raus:.3}),k('alltag-papier_schieben',69.80,.13),k('effekt-holz_treffer',70.295,.42),k('alltag-treffer_tief',70.295,.16),k('neu-flummi_hopp',70.48,.07),
  k('mensch-schnauben_wut',70.95,.12),k('alltag-papier_leicht',71.18,.12,{dauer:.6,raus:.02})
];
