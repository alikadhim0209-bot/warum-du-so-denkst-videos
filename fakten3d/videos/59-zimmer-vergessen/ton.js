// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild (t = Szenenzeit). Nur gespeicherte Klänge
const SPITZ={'neu-autohupe_kurz':.09,'neu-autohupe_lang':.41,'neu-buegel_an_tuer':.39,'neu-ringschachtel_auf':.66,'neu-schneebesen_klirrt':.09,'neu-tuer_aus_angeln':.86,'alltag-schublade_auf':.60,'alltag-schublade_zu':.70,'alltag-papier_leicht':.36,'alltag-papier_schieben':.5,'effekt-paper':1.24,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-stoff_jacke_3':.66,'alltag-stoff_wolle':.76,'neu-klaps_stoff':.05,'effekt-boing':.14,'effekt-ding':0,'effekt-creak':.54,'effekt-skid':.5,'effekt-squeak':0,'effekt-swish':.38,'effekt-wisch_schnell':.2,'effekt-whoosh2':.56,'effekt-whoosh_sanft':.54,'effekt-thud':.74,'effekt-holz_treffer':0,'effekt-plopp':.12,'effekt-glitzer':.38,'effekt-tada':.02,'alltag-ablegen_leicht':0,'alltag-ablegen_weich':0,'alltag-tasse_ab':0,'alltag-holzklotz':.58,'alltag-diele_knarrt':.7,'horror-schritt_holz_2':0,'horror-schritt_holz_3':0,'horror-schritt_holz_4':0,'mensch-seufzer_frau':.3,'neu-frau_hm':.06,'neu-mann_mhm':.27,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'mensch-erschrecken_mann_3':.10,'alltag-seufzer_mann':.28,'mensch-schnauben_wut':.2,'alltag-handy_vibriert':.66,'neu-zurueckspulen':.23,'mensch-lachen_leise_frau':.5};
export default FILM=>{
const S=Object.fromEntries(FILM.map((s,i)=>[s.name,i]));
const k=(n,klang,t,vol,o={})=>{const i=S[n];if(i==null)throw Error('Ton: Szene '+n);const a=FILM[i].ab,{versatz=0,...ab}=typeof a==='number'?{satz:0}:a;if(SPITZ[klang]==null)throw Error('Ton: Klang ohne Spitze '+klang);return{klang,ab,versatz:+Math.max(versatz-(i?.06:.16)+t-(SPITZ[klang]-(o.von||0))/(o.tempo||1),i?-99:-.16).toFixed(3),vol,...o}};
const schritt=(n,Z,vol=.34,tempo=1.15)=>Z.map((t,i)=>k(n,['horror-schritt_holz_2','horror-schritt_holz_3','horror-schritt_holz_4'][i%3],t,vol,{tempo}));
const fl=(klang,ab,versatz,bis,vol,o={})=>({klang,ab,versatz,...(bis?{bis}:{}),schleife:true,vol,rein:.3,raus:.35,...o});
return[{ende:.015,ab:0},
  // Räume: Wohnung mit Vögeln draußen, Flur, Versuchsraum
  fl('alltag-amb_wohnung',{satz:0},-.16,{satz:13},.42,{rein:.02}),fl('raum-voegel_garten',{satz:0},-.16,{satz:13},.20,{rein:.02}),
  fl('alltag-amb_buero',{satz:13},-.2,{satz:18},.42),fl('alltag-amb_flur',{satz:18},-.2,{satz:23},.44),fl('raum-voegel_garten',{satz:18},-.2,{satz:23},.14),
  fl('alltag-amb_buero',{satz:23},-.2,{satz:26},.42),fl('alltag-amb_flur',{satz:26},-.2,{satz:35},.44),fl('raum-voegel_garten',{satz:26},-.2,{satz:35},.14),
  fl('alltag-amb_wohnung',{satz:35},-.25,null,.42,{raus:.02}),fl('raum-voegel_garten',{satz:35},-.25,null,.20,{raus:.02}),
  // Musik: verspielt, im Versuch ruhiger, am Ende wieder verspielt und passend zum Anfang
  fl('musik-verspielt_1',{satz:0},-.16,{satz:13},.17,{rein:.01,raus:.5}),fl('musik-warm_1',{satz:13},-.1,{satz:18},.13,{rein:.4,raus:.4}),fl('musik-verspielt_2',{satz:18},-.1,{satz:22},.16,{rein:.2,raus:.15}),
  fl('musik-warm_1',{satz:23},-.1,{satz:26},.13,{von:8,rein:.4,raus:.4}),fl('musik-verspielt_2',{satz:26},-.1,{satz:33},.16,{von:8,rein:.2,raus:.15}),fl('musik-verspielt_1',{satz:34},-.05,null,.17,{von:25.63,rein:.1,raus:.01}),
  // 1-2 Schublade, Kissen, Vase
  k('schublade','alltag-schublade_auf',.0,.62),k('schublade','alltag-stoff_jacke',.12,.40),k('schublade','effekt-swish',.30,.22),k('schublade','alltag-papier_leicht',.42,.26),k('schublade','alltag-schublade_zu',.88,.50),k('schublade','alltag-stoff_jacke_2',1.05,.34),
  k('sucht','effekt-wisch_schnell',.12,.26),k('sucht','alltag-stoff_wolle',.30,.42),k('sucht','alltag-papier_leicht',.62,.34),k('sucht','effekt-paper',1.1,.24),k('sucht','neu-klaps_stoff',2.0,.24),k('sucht','alltag-ablegen_leicht',2.52,.40),k('sucht','effekt-swish',3.35,.26),k('sucht','effekt-plopp',3.62,.30),
  // 3 Hupe
  k('hupe','alltag-diele_knarrt',.12,.30),k('hupe','neu-autohupe_kurz',.52,.62),k('hupe','neu-autohupe_kurz',1.04,.46,{tempo:1.04}),k('hupe','mensch-erschrecken_mann_2',.62,.30),
  // 4-6
  k('nele','alltag-stoff_jacke_3',.80,.26),k('nele','neu-frau_hm',.22,.24),...schritt('nele',[2.42,2.66,2.88],.26),
  ...schritt('nicht-jetzt',[.06,.30,.52,.72,.92,1.10],.40),k('nicht-jetzt','effekt-whoosh2',.62,.34),k('nicht-jetzt','mensch-seufzer_frau',.95,.22),
  ...schritt('kuechenschwelle',[.12,.42,.72,.98],.52,1.0),k('kuechenschwelle','alltag-papier_leicht',.55,.36),
  k('kueche','effekt-squeak',.20,.24),k('kueche','effekt-ding',.42,.20,{dauer:.9,raus:.5}),k('kueche','alltag-seufzer_mann',1.62,.30),
  k('schneebesen','neu-schneebesen_klirrt',.28,.50),k('schneebesen','effekt-swish',1.42,.18),k('schneebesen','effekt-boing',1.30,.16),
  // 7-11
  k('ringe','alltag-stoff_jacke',1.55,.22),k('ringe','alltag-papier_schieben',2.02,.22),k('spinnt','neu-schneebesen_klirrt',.34,.22),k('spinnt','neu-schneebesen_klirrt',1.12,.18,{tempo:1.1}),k('spinnt','neu-mann_mhm',.95,.18),
  ...schritt('badschwelle',[.10,.38,.66,.96],.52,1.0),k('badschwelle','alltag-papier_leicht',.62,.34),
  k('alles-weg','effekt-squeak',.04,.26),k('alles-weg','effekt-boing',.68,.18,{tempo:.9}),k('kaktus','alltag-stoff_jacke_2',.55,.24),k('kaktus','effekt-plopp',.72,.38),k('kaktus','mensch-erschrecken_mann_3',.92,.28),
  k('hupt-wieder','neu-autohupe_kurz',.26,.56),k('hupt-wieder','alltag-tasse_ab',.30,.44),k('hupt-wieder','mensch-erschrecken_mann_2',.36,.26),
  k('tuer-schuld','alltag-diele_knarrt',.34,.30),k('tuer-schuld','effekt-creak',1.02,.34),
  // Versuch 1
  k('forscher','alltag-stoff_jacke_3',.25,.18),k('forscher','alltag-holzklotz',.86,.46),k('forscher','alltag-ablegen_weich',1.32,.44),k('forscher','alltag-stoff_jacke',1.65,.18),
  ...schritt('mit-tuer',[.10,.55,1.02,1.50],.28,1.0),k('mit-tuer','effekt-plopp',1.98,.38),...schritt('mit-tuer',[2.55,3.05,3.55,4.05],.26,1.0),k('mit-tuer','effekt-plopp',3.28,.22),k('mit-tuer','effekt-ding',4.32,.18,{dauer:.6,raus:.4}),
  ...schritt('zurueck',[.10,.50,.85],.28,1.0),k('zurueck','mensch-seufzer_frau',1.25,.32),
  // Tür weg
  k('aus-den-angeln','mensch-schnauben_wut',.12,.26),k('aus-den-angeln','effekt-creak',1.62,.40),k('aus-den-angeln','neu-tuer_aus_angeln',2.38,.74),
  ...schritt('schleppt',[.10,.52,.95],.46,.95),k('schleppt','effekt-creak',.45,.24),k('schleppt','neu-buegel_an_tuer',.72,.40),k('schleppt','neu-buegel_an_tuer',1.18,.30),
  k('nele-ruft','alltag-stoff_jacke_2',1.18,.24),k('nicht-jetzt-2','effekt-holz_treffer',.28,.56),k('nicht-jetzt-2','neu-buegel_an_tuer',.40,.26),k('nicht-jetzt-2','neu-klaps_stoff',.86,.24),
  ...schritt('kopf-leer',[.08,.45,.80],.36),k('kopf-leer','alltag-papier_leicht',.72,.28),k('kopf-leer','alltag-seufzer_mann',1.30,.28),k('kopf-leer','effekt-boing',2.12,.14,{tempo:.8}),
  // Versuch 2
  k('pruefen-nach','effekt-glitzer',.95,.16),...schritt('pruefen-nach',[.25,.75,1.25,1.75,2.25],.26,1.0),k('pruefen-nach','effekt-ding',2.92,.20,{dauer:.6,raus:.4}),
  ...schritt('rueckwaerts',[.3,.95,1.6,2.25,2.9,3.5],.24,1.0),k('rueckwaerts','effekt-glitzer',3.32,.16),k('rueckwaerts','effekt-plopp',3.48,.34),k('rueckwaerts','effekt-plopp',3.86,.32,{tempo:1.15}),k('rueckwaerts','effekt-boing',4.10,.18),
  // Alles auf einmal
  k('und-theo','alltag-papier_leicht',.40,.36),k('und-theo','effekt-wisch_schnell',1.58,.26),k('und-theo','neu-klaps_stoff',1.72,.40),k('und-theo','neu-klaps_stoff',2.02,.36),k('und-theo','neu-klaps_stoff',2.26,.36),k('und-theo','alltag-handy_vibriert',2.10,.30),k('und-theo','alltag-stoff_jacke_3',2.75,.30),k('und-theo','alltag-papier_leicht',3.55,.30),k('und-theo','effekt-boing',3.92,.32),k('und-theo','effekt-paper',4.22,.32),
  k('nur-ringe','effekt-plopp',.42,.24),k('nur-ringe','effekt-glitzer',1.15,.14),k('nur-ringe','neu-ringschachtel_auf',2.52,.56),k('nur-ringe','effekt-glitzer',2.70,.20),
  // Dauerhupe und Auflösung
  {klang:'neu-autohupe_lang',ab:{satz:31},versatz:-.28,vol:.40,von:.18,dauer:3.4,rein:.03,raus:.25},k('nele-dreht','alltag-stoff_jacke_2',1.95,.20),k('nele-dreht','effekt-creak',2.20,.30),k('nele-dreht','effekt-whoosh_sanft',2.38,.30),k('nele-dreht','neu-buegel_an_tuer',2.66,.46),k('nele-dreht','effekt-thud',3.10,.36),
  k('die-hose','neu-buegel_an_tuer',.18,.28),k('die-hose','effekt-ding',.10,.18,{dauer:1.0,raus:.6}),k('die-hose','mensch-erschrecken_mann',1.38,.30),k('die-hose','effekt-whoosh2',2.48,.34),k('die-hose','effekt-tada',2.60,.34),k('die-hose','neu-klaps_stoff',2.95,.24),
  k('anziehen','neu-buegel_an_tuer',.04,.40),...schritt('anziehen',[.10,.33,.55,.76,.96,1.16],.42),k('anziehen','neu-autohupe_kurz',.62,.24),k('anziehen','mensch-lachen_leise_frau',1.28,.30),
  ...schritt('von-vorn',[.02,.22,.42],.32),k('von-vorn','neu-klaps_stoff',.98,.34),k('von-vorn','alltag-schublade_auf',1.40,.40)
]};
