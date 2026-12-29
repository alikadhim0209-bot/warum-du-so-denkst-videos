// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild. Zeiten in Filmsekunden, fest an den Satzanfängen. Nur gespeicherte Klänge
const SATZ=[.192,4.455,6.417,7.244,8.107,9.294,10.249,11.166,12.443,14.296,16.526,20.376,21.69,23.615,24.371,25.0,25.9,27.339,28.04,30.468,30.99,32.375,35.973,37.646,39.086,39.949,41.37,42.305,43.205,44.159,45.328,46.425,47.415,49.088,49.915,51.121,52.128,53.135,54.125,55.402,55.96,57.435,59.45,60.385,61.771,63.138,64.289,67.132,68.283,69.345,70.388,71.341,72.456];
const SPITZ={'alltag-papier_leicht':.36,'alltag-papier_schieben':.5,'alltag-papier_schwer':1.06,'alltag-schublade_auf':.6,'alltag-seufzer_mann':.28,'alltag-stoff_jacke':.68,'alltag-taste_klick':.02,'alltag-tuer_auf':.34,'alltag-tuerklingel':.04,'alltag-uhr_tickt':0,'alltag-klick_trocken':.16,'alltag-klebeband':.12,'alltag-auto_vorbei':3.36,'alltag-ablegen_weich':0,'alltag-filzstift':.46,'effekt-aufladen':1.98,'effekt-boing':.14,'effekt-ding':0,'effekt-einschlag':.42,'effekt-glitzer':.38,'effekt-metal':.24,'effekt-plopp':.12,'effekt-squeak':0,'effekt-tada':.02,'effekt-whoosh2':.56,'effekt-whoosh_sanft':.54,'effekt-swish':.38,'effekt-wisch_schnell':.2,'effekt-skid':.5,'effekt-luftbremse':0,'effekt-holz_treffer':0,'eigene-gummi-schlag':1.62,'horror-funk_1':.7,'horror-funk_3':.82,'horror-klinke_1':.1,'horror-schritt_absatz_1':.02,'horror-schritt_absatz_3':.02,'horror-schritt_holz_2':0,'horror-schritt_holz_3':0,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'mensch-lachen_leise_frau':.5,'mensch-baby_lacht_kurz':.75,'mensch-baby_kichert_1':1.38,'neu-melder_piep':.08,'neu-klaps_stoff':.05,'neu-schaf_bloekt':.53,'neu-trommelwirbel_stopp':2.33,'neu-metall_wischen':.41,'neu-autohupe_kurz':.09,'neu-schieberegler':.24,'neu-holz_klopf':.02,'neu-pinsel_glas':.02,'neu-platte_schieben':.93,'neu-seil_ziehen':1.42,'neu-klettverschluss':.4,'horror-autotuer_1':.06};
const an=T=>{let i=0;while(i+1<SATZ.length&&SATZ[i+1]<=T)i++;return{ab:{satz:i},versatz:+(T-SATZ[i]).toFixed(3)}};
const k=(klang,T,vol,o={})=>{if(SPITZ[klang]==null)throw Error('Ton: Klang ohne Spitze '+klang);return{klang,...an(Math.max(0,T-(SPITZ[klang]-(o.von||0))/(o.tempo||1))),vol,...o}};
const r=(klang,a,z,vol,o={})=>({klang,...an(a),dauer:+(z-a).toFixed(3),schleife:true,vol,rein:.25,raus:.30,...o});
const E=74.671,st=(L,v)=>L.map((T,i)=>k(i%2?'horror-schritt_absatz_1':'horror-schritt_absatz_3',T,v,{tempo:1+.04*(i%3)}));
export default()=>[{ende:.015,ab:0},
  // Räume
  r('raum-voegel_garten',0,8.15,.42,{rein:.01}),r('alltag-amb_buero',7.95,9.30,.36),r('raum-voegel_garten',9.1,11.2,.42),r('alltag-amb_buero',11.0,20.45,.42),r('raum-voegel_garten',20.25,32.4,.42),r('alltag-amb_buero',32.2,37.7,.36),
  r('raum-voegel_garten',37.5,49.1,.34),r('effekt-wind',37.5,49.1,.030),r('raum-grillen_nacht',48.9,57.5,.30),r('alltag-amb_buero',48.9,64.3,.38),r('raum-voegel_garten',64.1,71.0,.34),r('alltag-amb_buero',70.8,E,.36),r('raum-voegel_garten',70.8,E,.36,{raus:.01}),
  // Musik: verspielt, am Preis warm, vor dem Klick gespannt, dann Stille, warm bis zur Auflösung, am Ende wieder wie am Anfang
  r('musik-verspielt_1',0,20.4,.15,{rein:.01,raus:.4}),r('musik-verspielt_2',20.3,32.4,.15,{rein:.2,raus:.4}),r('musik-warm_1',32.3,36.6,.13,{rein:.4,raus:.12}),r('musik-verspielt_2',37.5,46.45,.15,{von:12,rein:.15,raus:.25}),r('musik-spannung_1',46.3,47.42,.17,{rein:.1,raus:.05}),r('musik-verspielt_1',47.42,49.2,.14,{von:8,rein:.05,raus:.4}),
  r('musik-spannung_1',49.0,55.40,.13,{von:3,rein:.4,raus:.06}),r('musik-warm_1',57.6,60.5,.12,{von:6,rein:.5,raus:.3}),r('musik-warm_2',62.4,66.3,.13,{rein:.2,raus:.1}),r('musik-verspielt_2',66.36,71.0,.14,{von:4,rein:.05,raus:.3}),r('musik-verspielt_1',71.3,E,.14,{von:26.0,rein:.5,raus:.01}),
  // Bild 1–3: Funk, Schaf, Rennen, Rechner, Papier
  k('horror-funk_1',.70,.20),k('neu-schaf_bloekt',1.62,.34),k('alltag-papier_leicht',1.95,.30),...st([1.92,2.12,2.32,2.52,2.72,2.92],.22),k('effekt-whoosh2',2.30,.16),k('neu-schaf_bloekt',2.75,.24,{tempo:1.12}),
  r('alltag-tippen_tastatur',3.12,4.42,.085,{rein:.05,raus:.1}),...[3.30,3.60,3.90,4.20].map(T=>k('neu-melder_piep',T,.15)),
  ...[4.62,5.02,5.42,5.82,6.20].map((T,i)=>k(i%2?'alltag-papier_leicht':'alltag-papier_schieben',T,.32,{tempo:1+.06*i})),k('neu-schaf_bloekt',6.05,.26,{tempo:.94}),
  // Drei Fälle, Wagen weg
  k('neu-autohupe_kurz',6.45,.28),k('neu-schaf_bloekt',6.88,.40),k('neu-schaf_bloekt',7.10,.26,{tempo:1.1}),k('alltag-auto_vorbei',7.72,.50,{von:2.85,dauer:1.3,rein:.05,raus:.35}),k('effekt-whoosh2',7.78,.24),
  k('alltag-papier_leicht',9.34,.32),k('alltag-auto_vorbei',9.72,.30,{von:3.2,dauer:1.8,rein:.1,raus:.8}),k('effekt-boing',10.42,.20,{tempo:.85}),k('neu-schaf_bloekt',10.95,.26),
  // Wache
  k('alltag-stoff_jacke',11.28,.34),k('effekt-whoosh_sanft',11.45,.18),k('mensch-erschrecken_mann_2',12.02,.12),k('alltag-papier_leicht',12.58,.36),k('effekt-squeak',12.80,.10),k('alltag-klebeband',14.02,.32),
  k('neu-klaps_stoff',14.58,.46),k('effekt-boing',14.72,.14,{tempo:1.1}),...[16.72,17.10,17.48,17.86].map(T=>k('neu-metall_wischen',T,.26)),k('effekt-glitzer',17.66,.22),
  k('alltag-uhr_tickt',18.30,.30,{dauer:2,raus:.2}),...[18.78,18.99,19.20].map(T=>k('neu-pinsel_glas',T,.30)),k('effekt-squeak',19.85,.12,{tempo:.7}),
  // Haus
  k('effekt-whoosh2',20.55,.20),...st([20.90,21.06,21.22],.24),k('alltag-tuerklingel',21.32,.40,{dauer:1.2,raus:.6}),k('alltag-tuer_auf',21.78,.42),k('horror-schritt_holz_2',22.35,.26),k('mensch-baby_lacht_kurz',23.12,.42),
  k('alltag-papier_leicht',23.90,.34),k('effekt-ding',24.40,.20,{dauer:.8,raus:.5}),k('effekt-plopp',25.02,.30),k('effekt-whoosh_sanft',25.92,.18),k('effekt-swish',27.36,.20),k('mensch-baby_kichert_1',27.95,.34),k('effekt-swish',28.08,.18),
  k('neu-seil_ziehen',30.05,.34,{von:.5,dauer:1.15,raus:.03}),k('effekt-aufladen',30.36,.14,{von:.9}),k('eigene-gummi-schlag',30.42,.42,{von:1.40}),k('mensch-erschrecken_mann',30.55,.32),k('neu-klettverschluss',30.45,.16,{tempo:1.3}),k('effekt-ding',31.70,.16,{dauer:.7,raus:.4}),...[31.78,31.99,32.20].map(T=>k('neu-klaps_stoff',T,.16,{tempo:1.25})),k('mensch-baby_lacht_kurz',32.05,.30),
  // Preis unter dem Tuch
  ...[32.55,32.86,33.17,33.48].map((T,i)=>k(i%2?'horror-schritt_holz_3':'horror-schritt_holz_2',T,.18)),k('effekt-glitzer',33.95,.16),k('alltag-stoff_jacke',34.9,.22),k('effekt-tada',35.33,.14),k('alltag-stoff_jacke',36.08,.32),k('mensch-erschrecken_mann_2',36.55,.18),k('neu-klaps_stoff',36.97,.52),k('effekt-whoosh_sanft',37.36,.28),
  // Straßensperre
  k('neu-platte_schieben',38.05,.34,{tempo:1.4}),k('effekt-metal',38.24,.26),k('neu-schaf_bloekt',38.80,.30),k('effekt-skid',39.80,.20,{tempo:.85}),k('neu-autohupe_kurz',40.15,.32),k('effekt-luftbremse',42.20,.28),k('neu-autohupe_kurz',42.50,.26,{tempo:.72}),k('mensch-baby_kichert_1',42.95,.30),
  k('alltag-papier_leicht',43.45,.26),k('effekt-ding',44.72,.22,{dauer:.9,raus:.6}),k('neu-schieberegler',45.55,.30,{tempo:.5}),k('effekt-boing',46.02,.14,{tempo:.8}),k('neu-schaf_bloekt',46.25,.22),
  // Bande: Plopp auf „Aber“
  k('effekt-einschlag',46.48,.14,{dauer:.9,raus:.5}),k('effekt-plopp',47.42,.46),k('mensch-lachen_leise_frau',47.95,.20),k('neu-holz_klopf',48.55,.26),
  // Nacht
  k('alltag-uhr_tickt',49.10,.34,{dauer:3.8,raus:.3}),...st([49.86,50.12,50.38],.20),k('mensch-erschrecken_mann_2',50.50,.24),k('alltag-schublade_auf',51.18,.34),k('alltag-seufzer_mann',51.85,.32),k('effekt-holz_treffer',52.16,.26),k('alltag-papier_leicht',52.55,.30),k('alltag-ablegen_weich',52.92,.30),
  k('effekt-ding',53.16,.24,{dauer:.9,raus:.6}),k('neu-platte_schieben',53.72,.22,{tempo:1.6}),r('alltag-tippen_tastatur',54.18,55.32,.095,{rein:.05,raus:.03}),k('horror-klinke_1',54.75,.20),
  // Klick: Musik setzt aus. Stift fällt, Pappfigur kippt
  k('alltag-taste_klick',55.43,.62),k('neu-pinsel_glas',56.24,.46),k('effekt-aufladen',56.76,.16,{von:1.0,raus:.04}),k('effekt-whoosh_sanft',57.05,.26),k('effekt-einschlag',57.29,.38,{raus:.3}),
  k('alltag-tuer_auf',57.50,.40),...st([57.62,57.92],.26),k('effekt-squeak',58.95,.10,{tempo:.8}),k('alltag-seufzer_mann',60.0,.22),
  // Scherzpreis
  k('neu-trommelwirbel_stopp',61.98,.24),k('alltag-stoff_jacke',62.10,.40),k('effekt-whoosh2',62.15,.22),k('effekt-tada',62.30,.24),k('effekt-boing',62.62,.16,{tempo:.75}),k('effekt-squeak',63.32,.24),k('mensch-lachen_leise_frau',63.85,.26),
  // Karten
  ...[64.59,64.99].map(T=>k('neu-holz_klopf',T,.20)),k('alltag-papier_leicht',65.62,.24),k('alltag-papier_leicht',66.55,.20,{tempo:.9}),k('effekt-glitzer',66.50,.20),...[68.36,68.58].map(T=>k('neu-holz_klopf',T,.26)),k('alltag-papier_leicht',69.02,.20),
  k('effekt-aufladen',70.36,.22,{von:.95,raus:.04}),k('effekt-einschlag',70.43,.34,{raus:.4}),k('effekt-ding',70.43,.30,{dauer:1,raus:.7}),
  // Stirn, Funk, zurück in Bild 1
  k('neu-klaps_stoff',70.98,.50),k('horror-funk_1',71.52,.40),k('neu-melder_piep',71.78,.18),k('alltag-ablegen_weich',71.88,.22),k('horror-funk_3',72.35,.24),k('effekt-whoosh_sanft',72.55,.14)
].concat([k('alltag-filzstift',8.50,.24,{tempo:1.1}),k('effekt-swish',8.42,.16),k('effekt-swish',8.86,.16,{tempo:1.1})]);
