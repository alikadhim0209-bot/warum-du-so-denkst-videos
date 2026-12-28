// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild (t = Filmzeit in s)
const SPITZ={'neu-drehteller_schnell':.67,'neu-drehteller_langsam':1.26,'neu-kupfertoepfe_wackeln':.96,'neu-nieser_mann':.37,'neu-glas_umdrehen':.33,'alltag-einatmen_nase':1.54,'alltag-loeffel_ab':.38,'alltag-loeffel_ruehren':2.0,'alltag-papier_leicht':.36,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-stoff_jacke_3':.66,'alltag-stoff_wolle':.76,'alltag-tasse_laut':.04,'effekt-applause':.72,'effekt-boing':.14,'effekt-drip':.30,'effekt-glitzer':.38,'effekt-munch':.58,'effekt-tada':.02,'effekt-thud':.74,'effekt-whoosh2':.56,'effekt-whoosh_sanft':.54,'effekt-wisch_schnell':.20,'mensch-aufatmen_mann':.26,'mensch-seufzer_frau':.30,'mensch-kuss':.34,'mensch-lachen_leise_oma':.68,'mensch-lachen_leise_oma_2':.34,'mensch-lachen_leise_oma_3':.30,'horror-schluck_tief_1':1.44,'neu-einatmen_schreck_frau':.11,'neu-frau_hm':.06,'neu-mann_mhm':.27,'neu-hauch':.21,'neu-klaps_stoff':.05,'neu-waesche_flattert':.26,'neu-holz_klopf':.02,'neu-krug_holz':.39,'neu-trommelwirbel_stopp':2.33};
const k=(klang,t,vol,o={})=>({klang,ab:0,versatz:+Math.max(0,t-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o});
const fl=(klang,ab,versatz,bis,vol,o={})=>({klang,ab,versatz,...(bis?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
const HOPP=[5.54,6.16,6.78,7.50,8.12,8.74,9.36];
export default[{ende:.015,ab:0},
  // Raumklang: Garten mit Vögeln und Gästen, dazwischen der Supermarkt
  fl('raum-voegel_garten',0,0,{satz:15},.20,{rein:.01,raus:.15}),fl('raum-menge_murmelt',0,0,{satz:12},.13,{rein:.01}),
  fl('alltag-amb_supermarkt',{satz:15},-.10,{satz:18},.30,{rein:.15,raus:.15}),
  fl('raum-voegel_garten',{satz:18},-.06,null,.20,{rein:.15,raus:.02,von:4}),fl('raum-menge_murmelt',{satz:22},0,{satz:34},.13),fl('raum-menge_murmelt',{satz:36},0,null,.13,{raus:.02}),
  // Musik: verspielt, gespannt bei „Moment“, leicht im Markt, gespannt bei Pfeffer, warm bei Milo, Ukulele beim Tanz (bricht bei „Oma?“ ab), verspielt
  fl('musik-verspielt_1',0,0,{satz:12},.17,{rein:.01,raus:.2}),fl('musik-spannung_1',{satz:12},.0,{satz:15},.18,{rein:.2,raus:.2}),fl('musik-verspielt_2',{satz:15},-.05,{satz:18},.15,{rein:.2,raus:.15}),
  fl('musik-spannung_1',{satz:18},-.05,{satz:20},.18,{rein:.1,raus:.1,von:6}),fl('musik-verspielt_1',{satz:21},0,{satz:25},.16,{rein:.25,raus:.4,von:8}),fl('musik-warm_1',{satz:25},-.1,{satz:29},.19,{rein:.3,raus:.2}),
  fl('musik-froehlich_ukulele',{satz:29},-.06,{satz:34},.24,{rein:.05,raus:.06}),fl('musik-verspielt_1',{satz:35,wort:'Ihr'},-.05,null,.17,{rein:.2,raus:.01,von:16}),
  // Nieser und Tausch
  k('neu-nieser_mann',.27,.46,{von:.10}),k('neu-waesche_flattert',.36,.22,{von:.1,dauer:.8,raus:.3}),k('alltag-stoff_jacke',.62,.2),
  k('effekt-wisch_schnell',2.74,.16),k('neu-drehteller_schnell',2.98,.62),k('alltag-tasse_ab',3.44,.26),k('alltag-stoff_jacke_2',3.42,.22),k('effekt-glitzer',5.02,.10,{dauer:1,raus:.5}),
  ...HOPP.flatMap(t=>[k('neu-klaps_stoff',t,.20,{tempo:.8}),k('effekt-thud',t,.07,{von:.55,dauer:.6,raus:.3})]),k('neu-hauch',6.42,.14,{tempo:1.2}),
  k('effekt-tada',9.10,.16),k('effekt-applause',8.95,.22,{dauer:2.3,raus:.8}),
  k('neu-kupfertoepfe_wackeln',11.05,.42),k('effekt-drip',10.77,.24),
  k('alltag-papier_leicht',13.62,.30),k('alltag-stoff_jacke_3',13.15,.18),k('effekt-glitzer',12.80,.09,{dauer:1.1,raus:.5}),
  k('effekt-ding',14.64,.12,{dauer:1,raus:.6}),k('alltag-stoff_jacke',15.0,.20),k('alltag-loeffel_ab',16.05,.34),k('effekt-boing',16.45,.13,{tempo:.8}),
  k('effekt-whoosh_sanft',20.34,.16),fl('neu-bienen_summen',{satz:8},-.05,{satz:9},.24,{rein:.25,raus:.25}),k('effekt-boing',21.15,.10,{tempo:1.5}),
  k('alltag-loeffel_ab',23.05,.14,{tempo:1.2}),k('effekt-munch',23.72,.30,{dauer:1.1,raus:.15}),k('effekt-boing',24.68,.20,{tempo:.85}),
  k('effekt-wisch_schnell',25.55,.14),k('alltag-stoff_wolle',26.0,.26),k('neu-einatmen_schreck_frau',27.90,.34),k('neu-trommelwirbel_stopp',29.92,.17,{von:.9,rein:.3}),fl('mensch-herzschlag_laut',{satz:14},-.6,{satz:15},.22,{rein:.2,raus:.1}),
  // Supermarkt
  k('effekt-whoosh2',30.12,.24,{dauer:1.2,raus:.4}),k('neu-glas_umdrehen',31.42,.42),k('alltag-ablegen_weich',32.60,.30),
  k('neu-mann_mhm',34.02,.20),k('alltag-stoff_jacke_2',35.10,.16),k('neu-frau_hm',35.52,.14),k('neu-klaps_stoff',36.08,.18),
  k('alltag-loeffel_ab',37.62,.12,{tempo:1.15}),k('effekt-boing',38.50,.15,{tempo:.9}),k('neu-glas_umdrehen',39.35,.18),
  // Pfeffer kostet noch einmal
  k('effekt-whoosh2',40.93,.24,{dauer:1.0,raus:.4}),fl('mensch-herzschlag_laut',{satz:18},-.05,{satz:20},.20,{rein:.05,raus:.15}),k('effekt-wisch_schnell',41.85,.12),k('alltag-loeffel_ab',42.86,.34),k('effekt-glitzer',43.95,.13,{dauer:1.3,raus:.6}),k('mensch-seufzer_frau',44.62,.24),k('mensch-kuss',45.92,.30),
  k('alltag-tasse_ab',47.14,.24),k('alltag-stoff_jacke',47.40,.20),k('effekt-ding',49.18,.14,{dauer:1.2,raus:.7}),
  k('horror-schluck_tief_1',50.28,.30,{von:.9,dauer:1.1,raus:.3}),k('neu-kupfertoepfe_wackeln',52.10,.18),
  k('alltag-stoff_wolle',53.45,.34),k('mensch-lachen_leise_oma_3',55.42,.26),
  // Tanz: erst der Stoß, dann streift der Ellbogen das Glas, dann läuft der Teller
  k('effekt-applause',56.5,.13,{dauer:1.9,raus:.6}),k('alltag-stoff_jacke_2',56.35,.18),k('alltag-stoff_jacke_3',56.9,.18),k('effekt-thud',57.29,.50,{von:.5,dauer:.9,raus:.4}),k('alltag-tasse_laut',57.33,.22),k('neu-drehteller_langsam',57.85,.36,{raus:.25}),
  k('alltag-loeffel_ab',58.34,.24),k('alltag-loeffel_ab',59.16,.24,{tempo:1.1}),k('alltag-loeffel_ruehren',59.85,.30,{von:1.65,dauer:.65,rein:.05,raus:.15}),
  k('mensch-kuss',61.80,.30),k('alltag-stoff_jacke',62.86,.16),
  k('alltag-tasse_ab',63.72,.24),k('alltag-stoff_wolle',64.4,.18),
  k('alltag-stoff_jacke_2',65.25,.20),k('neu-einatmen_schreck_frau',65.98,.30),k('effekt-boing',67.35,.24,{tempo:.8}),
  k('neu-drehteller_langsam',69.15,.44),k('alltag-stoff_jacke_3',70.45,.24),k('effekt-applause',71.0,.18,{dauer:1.3,raus:.6}),k('effekt-squeak',71.0,.12,{tempo:1.2}),
  k('neu-platte_schieben',71.72,.20,{dauer:.62,raus:.15}),k('neu-krug_holz',72.34,.22,{dauer:.4,raus:.2}),k('alltag-stoff_jacke',73.05,.22),k('alltag-einatmen_nase',73.74,.36)];
