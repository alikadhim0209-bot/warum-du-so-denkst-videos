// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild (t = Filmzeit in s)
const SPITZ={'neu-frau_prustet_los':.83,'neu-tuer_getragen':1.05,'neu-trommelwirbel_stopp':2.33,'neu-klettverschluss':.40,'alltag-papier_leicht':.36,'alltag-papier_schieben':.5,'alltag-schritte_stein':1.34,'alltag-schritte_stein_2':.02,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-stoff_jacke_3':.66,'effekt-boing':.14,'effekt-ding':0,'effekt-holz_treffer':0,'effekt-plopp':.12,'effekt-plopp_2':.22,'effekt-splat':.04,'effekt-glitzer':.38,'effekt-thud':.74,'effekt-whoosh2':.56,'effekt-whoosh_sanft':.54,'effekt-wisch_schnell':.20,'horror-schritte_leicht_1':.92,'horror-schritt_absatz_2':.10,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'mensch-lachen_leise_frau':.50,'mensch-lachen_leise_frau_2':.82,'mensch-lachen_leise_mann_2':.76,'mensch-lachen_leise_oma':.68,'neu-mann_lacht_tief':.76,'neu-klaps_stoff':.05,'neu-zurueckspulen':.23,'neu-holz_klopf':.02,'neu-zapfen_helm':.03,'neu-einatmen_schreck_frau':.11,'neu-mann_mhm':.27,'neu-langstock':.01};
const k=(klang,t,vol,o={})=>({klang,ab:0,versatz:+Math.max(0,t-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o});
const fl=(klang,ab,versatz,bis,vol,o={})=>({klang,ab,versatz,...(bis?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
export default[{ende:.015,ab:0},
  // Raumklang: Platz mit Brunnen und Vögeln, dazwischen zweimal die Universität
  fl('neu-brunnen_plaetschert',0,0,{satz:15},.12,{rein:.01,raus:.15}),fl('raum-voegel_garten',0,0,{satz:15},.16,{rein:.01,raus:.15}),fl('alltag-amb_altstadt',0,0,{satz:15},.10,{rein:.01,raus:.2,von:3.5}),
  fl('neu-brunnen_plaetschert',{satz:6},-.1,{satz:6,wort:'Studentin'},.22,{rein:.1,raus:.2,von:2}),
  fl('alltag-amb_altstadt',{satz:15},-.08,{satz:18},.20,{rein:.15,raus:.15,von:5}),
  fl('neu-brunnen_plaetschert',{satz:18},-.06,{satz:26},.12,{rein:.15,raus:.15}),fl('raum-voegel_garten',{satz:18},-.06,{satz:26},.16,{rein:.15,raus:.15,von:5}),
  fl('alltag-amb_altstadt',{satz:26},-.08,{satz:29},.20,{rein:.15,raus:.15,von:7}),
  fl('neu-brunnen_plaetschert',{satz:29},-.06,null,.12,{rein:.15,raus:.01}),fl('raum-voegel_garten',{satz:29},-.06,null,.16,{rein:.15,raus:.01,von:3}),
  // Musik: verspielt; gespannt bei der zweiten Tür und bei der Frage an den Zuschauer; die letzten Takte führen in den Anfang
  fl('musik-verspielt_1',0,0,{satz:8,wort:'Ein'},.17,{rein:.01,raus:.2}),fl('musik-spannung_1',{satz:8,wort:'Ein'},-.05,{satz:11},.19,{rein:.2,raus:.05}),
  fl('musik-verspielt_1',{satz:12},0,{satz:15},.17,{rein:.1,raus:.15,von:18}),fl('musik-verspielt_2',{satz:15},-.05,{satz:18},.15,{rein:.2,raus:.2}),
  fl('musik-verspielt_1',{satz:18},-.05,{satz:22,wort:'Rums'},.17,{rein:.2,raus:.03,von:2}),fl('musik-verspielt_1',{satz:23},0,{satz:26},.17,{rein:.1,raus:.2,von:14}),fl('musik-verspielt_2',{satz:26},-.05,{satz:29},.15,{rein:.2,raus:.2,von:8}),
  fl('musik-verspielt_1',{satz:29},-.05,{satz:31},.16,{rein:.2,raus:.1,von:8}),fl('musik-spannung_1',{satz:31},0,{satz:37,wort:'Glaubst'},.19,{rein:.2,raus:.06}),
  {klang:'musik-verspielt_1',ab:{satz:37,wort:'Glaubst'},versatz:-.06,schleife:true,vol:.17,rein:.1,raus:.01,von:28.09},
  // Erste Tür
  k('neu-tuer_getragen',.62,.50,{von:.45,dauer:2.4,raus:.4}),k('alltag-schritte_stein',2.55,.26,{raus:.3}),k('horror-schritt_absatz_2',2.56,.26),
  k('effekt-whoosh_sanft',4.55,.12),k('effekt-plopp',5.62,.24),k('alltag-papier_leicht',5.75,.09),
  k('alltag-stoff_jacke',6.80,.26,{von:.2}),k('effekt-wisch_schnell',7.62,.10),k('neu-mann_mhm',8.42,.26),k('effekt-boing',8.42,.08,{tempo:1.3}),
  k('alltag-stoff_jacke_2',10.55,.16),k('alltag-stoff_jacke_3',11.95,.16),k('mensch-erschrecken_mann',12.08,.16),k('alltag-stoff_jacke',13.36,.18),
  // Mila
  k('neu-frau_prustet_los',16.02,.60),k('effekt-splat',15.58,.10),k('neu-holz_klopf',18.28,.18),k('alltag-stoff_jacke_2',18.55,.18),
  // Zweite Tür
  k('alltag-papier_schieben',20.25,.26),k('alltag-papier_leicht',20.75,.07),k('neu-tuer_getragen',22.45,.50),k('neu-trommelwirbel_stopp',23.92,.26,{von:.55,rein:.3}),k('alltag-schritte_stein',24.1,.14,{von:.3}),
  k('effekt-wisch_schnell',24.62,.16),k('effekt-ding',25.72,.17,{dauer:1.2,raus:.7}),k('mensch-lachen_leise_mann_2',26.25,.20),
  ...[0,1,2,3,4].map(i=>k('horror-schritt_absatz_2',26.67+i*.4255,.13)),k('mensch-lachen_leise_frau',27.62,.26),k('alltag-papier_leicht',27.45,.08),
  k('effekt-plopp_2',28.56,.20),{klang:'alltag-uhr_tickt',ab:0,versatz:28.62,dauer:.95,raus:.1,vol:.18},
  // Universität, erster Versuch
  k('effekt-whoosh2',29.66,.22,{dauer:1,raus:.4}),k('neu-tuer_getragen',30.35,.36,{raus:.5}),k('alltag-schritte_stein',31.15,.16,{raus:.3}),
  k('effekt-plopp',32.05,.18),k('mensch-erschrecken_mann',33.94,.42),k('alltag-stoff_jacke_3',34.0,.2),k('horror-schritt_absatz_2',34.16,.26),k('effekt-ding',34.50,.12,{dauer:1,raus:.6}),
  // Klopfen, Helme, Weg
  ...[35.52,35.80,36.12,37.65].map(t=>k('neu-klaps_stoff',t,.30)),
  k('neu-klettverschluss',38.85,.24),k('alltag-stoff_jacke',39.45,.18),k('neu-zapfen_helm',40.0,.34),k('neu-zapfen_helm',40.06,.26,{tempo:.9}),
  k('alltag-papier_schieben',41.0,.16),k('mensch-lachen_leise_frau_2',43.72,.34),k('mensch-lachen_leise_frau',44.72,.22),
  // Dritte Tür
  k('effekt-holz_treffer',46.90,.34),k('effekt-thud',46.92,.40,{von:.5,dauer:.8,raus:.4}),k('effekt-whoosh2',47.05,.24,{dauer:1.2,raus:.4}),k('neu-tuer_getragen',47.35,.50,{raus:.6}),k('neu-einatmen_schreck_frau',47.12,.22),k('effekt-plopp',48.02,.22),
  ...[49.69,49.97,50.25].map(t=>k('neu-klaps_stoff',t,.20,{tempo:1.25})),k('effekt-plopp_2',50.55,.16),k('mensch-lachen_leise_mann_2',50.85,.18),
  // Universität, zweiter Versuch
  k('effekt-plopp',51.62,.18),k('effekt-plopp',51.96,.18,{tempo:.88}),k('horror-schritt_absatz_2',51.92,.18),k('horror-schritt_absatz_2',52.24,.18),k('effekt-wisch_schnell',53.18,.20),
  k('mensch-erschrecken_mann_2',54.36,.40),k('effekt-ding',54.36,.13,{dauer:1,raus:.6}),k('effekt-whoosh_sanft',55.38,.14),k('effekt-whoosh_sanft',56.3,.08),
  // Gesicht, Löffel, Lachen
  k('alltag-papier_leicht',57.6,.12),k('effekt-glitzer',59.12,.15,{dauer:1.1,raus:.5}),k('neu-einatmen_schreck_frau',59.44,.32),k('neu-langstock',60.04,.40),k('neu-langstock',60.17,.18,{tempo:1.15}),
  k('neu-mann_lacht_tief',60.36,.46,{dauer:1.75,raus:.4}),
  // Du auch?
  k('alltag-stoff_jacke_2',61.60,.24),{klang:'alltag-uhr_tickt',ab:0,versatz:61.9,dauer:2.7,raus:.1,vol:.16},k('effekt-plopp_2',63.52,.14),
  k('alltag-schritte_stein_2',64.68,.20,{dauer:.8,raus:.3}),k('effekt-whoosh_sanft',64.9,.14),k('effekt-ding',65.0,.14,{dauer:1.1,raus:.6}),k('mensch-lachen_leise_oma',65.72,.24),
  k('effekt-whoosh2',66.55,.22,{dauer:1.1,raus:.4}),k('effekt-ding',67.30,.15,{dauer:1,raus:.5}),
  // Wiederholung und Blick von hinten
  k('effekt-plopp_2',68.36,.16),k('neu-tuer_getragen',70.10,.40),k('neu-trommelwirbel_stopp',71.40,.24,{von:.55,rein:.3}),k('alltag-stoff_jacke',70.52,.24,{von:.15}),k('horror-schritte_leicht_1',70.98,.30),k('neu-laub_rascheln',70.75,.12,{dauer:1.0,raus:.3}),k('neu-klaps_stoff',71.44,.24),
  k('neu-zurueckspulen',71.98,.40),k('neu-zurueckspulen',72.88,.40)];
