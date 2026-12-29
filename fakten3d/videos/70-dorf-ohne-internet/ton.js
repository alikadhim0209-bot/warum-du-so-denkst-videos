// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild. Zeiten in Filmsekunden, fest an den Satzanfängen. Nur gespeicherte Klänge
const SATZ=[0.244, 1.164, 5.203, 6.07, 8.167, 9.973, 11.697, 15.546, 19.507, 20.534, 23.47, 24.073, 27.284, 28.169, 30.46, 32.946, 34.344, 36.476, 37.29, 38.282, 41.075, 44.127, 45.171, 47.912, 48.461, 50.491, 51.322, 51.765, 52.703, 53.477, 54.38, 55.89, 60.153, 60.914, 64.297, 67.739, 68.642];
const SPITZ={'neu-messbrett_klack':.47,'alltag-treffer_tief':.12,'mensch-schnauben_wut':.20,'mensch-schnauben_wut_2':.26,'mensch-schnauben_wut_3':.16,'neu-klaps_stoff':.05,'neu-frau_hm':.06,'alltag-tippen_handy':.38,'effekt-wisch_schnell':.20,'neu-laub_rascheln':.34,'effekt-plopp':.12,'neu-melder_pruefton':.26,'neu-melder_piep':.08,'neu-einatmen_schreck_frau':.11,'effekt-holz_treffer':0,'neu-schaf_bloekt':.53,'neu-seil_ziehen':1.42,'neu-haspel_surrt':2.62,'effekt-swish':.38,'neu-mehlsack_plumps':.34,'horror-klassentreffen_fenster_auf':1.38,'effekt-whoosh_sanft':.54,'alltag-stoff_wolle':.76,'effekt-landung':.38,'effekt-gasp':1.14,'alltag-papier_leicht':.36,'effekt-squeak':0,'neu-werkzeugkasten':1.04,'alltag-klick_trocken':.16,'horror-kuhglocke_einzeln_1':.02,'alltag-fahrradklingel':.22,'alltag-tuer_auf':.34,'effekt-creak':.54,'effekt-aufladen':1.98,'neu-jubel_zwei_maenner':.09,'neu-hebelschalter':.04,'effekt-stromschlag':.44,'mensch-klasse_erschrickt':.96,'effekt-thud':.74,'alltag-uhr_tickt':0,'horror-klinke_1':.1,'horror-schritt_stein_3':.02,'horror-schritt_stein_4':.02,'mensch-seufzer_frau':.3,'mensch-erschrecken_mann':.12,'effekt-boing':.14,'effekt-ding':0,'neu-kuh_rupft_gras':.15,'raum-menge_murmelt':8.84,'mensch-klasse_murmelt':3.1};
const an=T=>{let i=0;while(i+1<SATZ.length&&SATZ[i+1]<=T)i++;return{ab:{satz:i},versatz:+(T-SATZ[i]).toFixed(3)}};
const k=(klang,T,vol,o={})=>{if(SPITZ[klang]==null)throw Error('Ton: Klang ohne Spitze '+klang);return{klang,...an(Math.max(0,T-(SPITZ[klang]-(o.von||0))/(o.tempo||1))),vol,...o}};
const r=(klang,a,z,vol,o={})=>({klang,...an(a),dauer:+(z-a).toFixed(3),schleife:true,vol,rein:.25,raus:.30,...o});
const E=70.547,schritte=(L,v)=>L.map((T,i)=>k(i%2?'horror-schritt_stein_3':'horror-schritt_stein_4',T,v,{tempo:1+.05*(i%3)}));
const piep=(a,z,per,v,o={})=>{const L=[];for(let T=a;T<z-.01;T+=per)L.push(k('neu-melder_piep',+T.toFixed(3),v,{dauer:Math.min(.30,per*.9),raus:.03,...o}));return L};
// Immer derselbe Schlag, wenn die Uhr umspringt
const klack=(T,v=.62)=>[k('neu-messbrett_klack',T,v),k('alltag-treffer_tief',T+.02,v*.5)];
export default()=>[{ende:.015,ab:0},
  // Räume
  r('raum-voegel_garten',0,31.0,.36,{rein:.01}),r('effekt-wind',30.4,33.1,.040,{rein:.3,raus:.4}),r('raum-voegel_garten',32.7,41.1,.36),r('raum-grillen_nacht',40.9,60.12,.30,{raus:.05}),r('alltag-amb_wohnung',59.3,66.0,.32),r('raum-voegel_garten',65.95,67.0,.32),r('alltag-amb_wohnung',66.95,E,.32,{raus:.01}),
  // Musik: verspielt, vor jedem Umspringen gespannt und dann weg, warm in Wales, am Ende wieder wie am Anfang
  r('musik-verspielt_1',0,19.4,.15,{rein:.01,raus:.5}),r('musik-spannung_1',19.3,23.42,.15,{rein:.4,raus:.04}),r('musik-verspielt_2',24.9,27.2,.12,{rein:.2,raus:.15}),r('musik-spannung_2',27.2,30.4,.12,{rein:.3,raus:.4}),r('musik-warm_1',30.3,33.0,.14,{rein:.4,raus:.3}),
  r('musik-verspielt_2',33.0,41.0,.15,{von:8,rein:.1,raus:.35}),r('musik-spannung_1',40.9,47.86,.14,{von:5,rein:.4,raus:.04}),r('musik-spannung_2',48.9,58.0,.12,{von:8,rein:.4,raus:.25}),r('musik-verspielt_2',60.2,62.1,.13,{von:18,rein:.08,raus:.05}),r('musik-verspielt_2',64.1,67.5,.13,{von:4,rein:.2,raus:.1}),r('musik-verspielt_1',67.62,E,.15,{von:26.5,rein:.06,raus:.01}),
  // Bild 1–3
  ...klack(.02,.46),k('mensch-schnauben_wut',.98,.30),k('alltag-tippen_handy',.55,.16),k('mensch-schnauben_wut_3',2.76,.32),
  k('neu-klaps_stoff',3.22,.22),k('alltag-tippen_handy',4.12,.34),k('neu-frau_hm',4.92,.26),
  k('effekt-wisch_schnell',5.24,.26),k('neu-laub_rascheln',5.60,.36),k('effekt-wisch_schnell',6.18,.26),k('effekt-plopp',6.70,.42),k('effekt-wisch_schnell',7.22,.26,{tempo:1.1}),k('effekt-boing',7.62,.10),
  // Bild 4–6
  ...[8.45,9.05,9.70].map(T=>k('neu-melder_pruefton',T,.20)),k('neu-frau_hm',11.18,.32),k('neu-einatmen_schreck_frau',11.80,.36),k('alltag-stoff_wolle',12.0,.20),k('effekt-holz_treffer',12.24,.40),k('neu-schaf_bloekt',15.05,.36),
  k('neu-haspel_surrt',17.0,.22,{von:.8,dauer:1.6,raus:.1}),k('neu-seil_ziehen',18.05,.34,{von:.3,dauer:1.25,raus:.05}),k('effekt-swish',18.32,.30),k('mensch-erschrecken_mann',18.42,.30),k('neu-mehlsack_plumps',18.86,.58),k('neu-schaf_bloekt',19.25,.20,{tempo:1.1}),
  // Bild 7–9
  r('alltag-uhr_tickt',20.4,23.38,.34,{rein:.3,raus:.03}),k('neu-schaf_bloekt',20.9,.12),k('effekt-aufladen',23.45,.17,{raus:.03}),...klack(23.47),
  k('horror-klassentreffen_fenster_auf',24.14,.30,{von:1.1,dauer:.7,raus:.2}),k('horror-klassentreffen_fenster_auf',24.36,.26,{von:1.1,dauer:.7,raus:.2,tempo:1.1}),k('horror-klassentreffen_fenster_auf',24.90,.34,{von:1.1,dauer:.8,raus:.2,tempo:.94}),r('raum-menge_murmelt',24.3,27.1,.32,{rein:.1,von:7}),k('mensch-schnauben_wut_2',25.72,.36),k('effekt-swish',26.12,.34),k('effekt-plopp',26.70,.52),k('neu-klaps_stoff',26.71,.26),
  k('neu-frau_hm',28.30,.18),r('alltag-uhr_tickt',28.0,30.2,.16,{rein:.2}),k('neu-frau_hm',30.05,.26,{tempo:.94}),
  // Bild 10–12
  k('effekt-whoosh_sanft',30.95,.30),k('neu-schaf_bloekt',32.35,.12),
  k('alltag-stoff_wolle',33.0,.26),k('effekt-landung',33.37,.40),...[34.98,35.36].map(T=>k('neu-klaps_stoff',T,.42)),r('mensch-klasse_murmelt',35.5,36.5,.12,{von:2.2,rein:.15}),
  k('effekt-swish',36.48,.16),k('neu-klaps_stoff',36.62,.24),k('effekt-gasp',36.86,.20,{von:.6}),k('effekt-swish',37.29,.16,{tempo:1.1}),k('alltag-papier_leicht',37.52,.40),k('effekt-swish',38.28,.16),k('neu-schaf_bloekt',38.92,.30),k('effekt-squeak',39.78,.24,{tempo:.7}),k('effekt-squeak',40.02,.14,{tempo:.6}),k('mensch-schnauben_wut_3',40.55,.22),
  // Bild 13–15
  k('neu-werkzeugkasten',41.30,.42,{von:.5}),k('alltag-stoff_wolle',42.0,.18),k('alltag-klick_trocken',42.58,.48),k('neu-melder_pruefton',43.02,.34),k('neu-melder_pruefton',43.62,.20),
  ...schritte([44.32,44.76,45.18,45.55],.22),k('horror-kuhglocke_einzeln_1',45.94,.17,{dauer:.9,raus:.5}),k('horror-kuhglocke_einzeln_1',44.52,.08,{dauer:.5,raus:.3}),k('alltag-stoff_wolle',45.98,.18),r('alltag-uhr_tickt',46.5,47.84,.36,{rein:.1,raus:.02}),k('effekt-aufladen',47.89,.17,{raus:.03}),...klack(47.91),
  ...piep(48.46,50.40,.125,.24),k('neu-einatmen_schreck_frau',48.55,.36),
  // Bild 16–17
  ...schritte([49.98,50.20,50.40],.24),r('neu-kuehlschrank_brummt',50.45,51.72,.16,{rein:.1,raus:.1}),...piep(50.55,51.14,.20,.12),k('neu-melder_pruefton',51.34,.18,{tempo:.8}),...piep(51.86,52.46,.20,.12),k('neu-melder_pruefton',52.64,.18,{tempo:.8}),k('alltag-fahrradklingel',53.02,.34),k('effekt-thud',53.13,.30),
  k('neu-kuh_rupft_gras',53.62,.34,{dauer:1.55,raus:.1}),...piep(53.66,54.9,.62,.13),k('horror-kuhglocke_einzeln_1',55.18,.13,{dauer:.6,raus:.4}),...piep(55.18,55.8,.16,.20),
  // Bild 18: Tür
  ...piep(55.90,58.02,.105,.26,{tempo:1.08}),r('mensch-herzschlag_laut',57.9,59.95,.30,{rein:.1,raus:.05,von:8.5}),k('horror-klinke_1',58.68,.44),k('alltag-tuer_auf',58.92,.36),k('effekt-creak',59.25,.22),k('neu-einatmen_schreck_frau',59.72,.30),k('effekt-aufladen',60.07,.18,{raus:.03}),
  // Bild 19: Fernseher an, aus, an
  k('alltag-treffer_tief',60.10,.44),r('horror-turm_rauschen',60.09,62.13,.10,{rein:.01,raus:.02,von:4}),k('alltag-klick_trocken',62.15,.52),k('neu-jubel_zwei_maenner',62.32,.26),k('alltag-klick_trocken',63.10,.52),r('horror-turm_rauschen',63.10,63.94,.10,{rein:.01,raus:.02,von:5}),k('mensch-klasse_erschrickt',63.30,.24,{tempo:.86,von:.5}),k('effekt-plopp',64.06,.24,{tempo:.8}),k('alltag-klick_trocken',63.95,.42),
  // Bild 20: Welle
  k('neu-hebelschalter',65.52,.56),r('horror-turm_rauschen',65.52,66.02,.11,{rein:.01,raus:.05,von:6}),k('effekt-stromschlag',65.62,.18),k('effekt-whoosh_sanft',66.02,.34),...[66.12,66.24,66.36,66.50,66.64].map((T,i)=>k('effekt-plopp',T,.20,{tempo:1+.07*i})),k('mensch-klasse_erschrickt',66.75,.20,{von:.4}),k('alltag-stoff_wolle',67.25,.26),
  // Bild 21: noch einer
  k('effekt-boing',67.80,.18),k('alltag-stoff_wolle',68.72,.26),k('effekt-thud',69.38,.34),k('effekt-gasp',69.80,.34,{von:.4}),k('alltag-stoff_wolle',70.30,.16)
];
