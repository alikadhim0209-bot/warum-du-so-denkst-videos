// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild (t = Szenenzeit)
const SPITZ={'neu-rolltreppe_aus':1.15,'neu-schuh_metallstufe':.01,'neu-plattform_schiene':.48,'neu-werkzeugkasten':1.04,'neu-mann_lacht_tief':.76,'mensch-lachen_leise_frau':.50,'mensch-lachen_leise_frau_2':.82,'mensch-lachen_leise_frau_3':.72,'mensch-lachen_leise_mann_2':.76,'mensch-lachen_leise_mann_3':.18,'mensch-lachen_leise_oma':.68,'mensch-lachen_leise_oma_2':.34,'mensch-brueder_lachen':.46,'neu-einatmen_schreck_frau':.11,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'mensch-erschrecken_mann_3':.10,'mensch-schnauben_wut':.20,'mensch-schnauben_wut_2':.26,'neu-mann_mhm':.27,'effekt-splat':.04,'alltag-wassertropfen':0,'effekt-swish':.38,'effekt-plopp':.12,'effekt-plopp_2':.22,'neu-holz_klopf':.02,'alltag-naht_reissen':.08,'effekt-gasp':1.14,'effekt-balloon':.18,'alltag-schluessel':.08,'neu-schluessel_kratzt':.22,'alltag-schritte_stein_2':.02,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-stoff_jacke_3':.66,'neu-klaps_stoff':.05,'effekt-wisch_schnell':.20,'effekt-glitzer':.38,'effekt-boing':.14,'neu-hebelschalter':.04,'alltag-taste_klick':.02,'alltag-klick_trocken':.16,'alltag-seufzer_mann':.28,'neu-frau_hm':.06,'neu-papierkugel':.05,'effekt-whoosh_sanft':.54};
export default FILM=>{
const S=Object.fromEntries(FILM.map((s,i)=>[s.name,i]));
const k=(n,klang,t,vol,o={})=>{const i=S[n];if(i==null)throw Error('Ton: Szene '+n);if(SPITZ[klang]==null)throw Error('Ton: Höhepunkt '+klang);const a=FILM[i].ab,{versatz=0,...ab}=typeof a==='number'?{satz:0}:a;return{klang,ab,versatz:+Math.max(versatz-(i?.06:.195)+t-(SPITZ[klang]-(o.von||0))/(o.tempo||1),i?-99:-.195).toFixed(3),vol,...o}};
const fl=(klang,ab,versatz,bis,vol,o={})=>({klang,ab,versatz,...(bis?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
const stufe=(n,t,vol=.42,o={})=>k(n,'neu-schuh_metallstufe',t,vol,o),stein=(n,t,vol=.20)=>k(n,'alltag-schritte_stein_2',t,vol,{dauer:.45,raus:.2});
const R='neu-rolltreppe_laeuft';
return[{ende:.015,ab:0},
  // Raumklang: Kaufhaus - Labor - Kaufhaus, daneben summt immer die laufende Rolltreppe
  fl('alltag-amb_supermarkt',{satz:0},-.14,{satz:15},.62,{rein:.02}),fl('alltag-amb_buero',{satz:15},-.12,{satz:22},.45),fl('alltag-amb_supermarkt',{satz:22},-.2,{satz:26},.62),fl('alltag-amb_supermarkt',{satz:26},-.1,null,.62,{von:5.62,raus:.02}),
  fl(R,{satz:0},-.14,{satz:15},.10,{rein:.02}),fl(R,{satz:22},-.2,{satz:26},.10),fl(R,{satz:26},-.1,null,.10,{von:.67,raus:.02}),
  // Musik: verspielt, im Labor gespannt, danach wieder verspielt und am Ende passend zum Anfang
  fl('musik-verspielt_2',{satz:0},-.14,{satz:15},.16,{rein:.01,raus:.5}),fl('musik-spannung_2',{satz:15},-.1,{satz:22},.15,{rein:.4,raus:.5}),fl('musik-verspielt_2',{satz:22},-.1,null,.16,{von:9.02,rein:.4,raus:.01}),
  // 0-5 Frau stolpert, Nico lacht, erster Versuch
  k('stolpert','neu-einatmen_schreck_frau',.04,.50),stufe('stolpert',.34,.55),k('stolpert','alltag-schluessel',.16,.36),k('stolpert','alltag-schluessel',.80,.20),stufe('stolpert',2.16,.50),k('stolpert','neu-einatmen_schreck_frau',2.40,.40),k('stolpert','alltag-schluessel',2.62,.30),k('stolpert','alltag-stoff_jacke',1.15,.18),
  k('nico-lacht','neu-mann_lacht_tief',.52,.52),k('nico-lacht','alltag-stoff_jacke_2',2.0,.26),k('nico-lacht','alltag-stoff_jacke_3',2.45,.22),
  stein('stolziert',.51,.24),stein('stolziert',1.25,.24),
  k('guck-so','alltag-stoff_jacke',.18,.24),stufe('guck-so',1.87,.60),k('guck-so','effekt-whoosh_sanft',2.42,.26),stufe('guck-so',2.67,.42),k('guck-so','mensch-erschrecken_mann',2.55,.46),
  k('platsch','effekt-splat',.07,.62),k('platsch','effekt-plopp_2',.10,.30),k('platsch','mensch-erschrecken_mann_3',.30,.34),k('platsch','alltag-wassertropfen',1.52,.30),k('platsch','alltag-wassertropfen',2.02,.24),
  k('schuhe-schuld','alltag-stoff_jacke',.22,.22),k('schuhe-schuld','neu-frau_hm',1.42,.32),
  // 6-9 hoch, mit der laufenden Treppe hinunter, klopfen
  stufe('stapft-faehrt',.18,.62,{tempo:.92}),stufe('stapft-faehrt',.57,.62,{tempo:.92}),k('stapft-faehrt','neu-papierkugel',.82,.42),fl(R,{satz:6,wort:'fährt'},-.1,{satz:8},.44,{rein:.15,raus:.2}),k('stapft-faehrt','alltag-stoff_jacke_2',1.35,.18),k('stapft-faehrt','neu-mann_mhm',2.05,.26),
  k('klopft','alltag-stoff_jacke_3',.20,.20),...[.63,.84,1.05].flatMap(t=>[k('klopft','neu-holz_klopf',t,.40),stufe('klopft',t,.34,{tempo:1.5})]),
  k('sie-steht','neu-mann_mhm',.50,.36),
  // 10-12 zweiter Versuch: der Hut fliegt
  stufe('hut-fliegt',.12,.60),k('hut-fliegt','mensch-erschrecken_mann_2',.46,.50),k('hut-fliegt','alltag-stoff_jacke',.62,.28),k('hut-fliegt','effekt-swish',.92,.40),stein('hut-fliegt',.96,.32),stein('hut-fliegt',1.32,.26),k('hut-fliegt','neu-klaps_stoff',1.43,.46),k('hut-fliegt','effekt-boing',1.52,.24),k('hut-fliegt','mensch-lachen_leise_frau',2.75,.34),
  fl('raum-menge_murmelt',{satz:11},-.3,{satz:13},.75),k('alle-lachen','mensch-brueder_lachen',.32,.48),k('alle-lachen','mensch-lachen_leise_frau_2',.72,.46),k('alle-lachen','mensch-lachen_leise_oma',1.05,.36),k('alle-lachen','mensch-lachen_leise_mann_3',1.30,.30),k('alle-lachen','mensch-schnauben_wut',1.90,.42),
  fl(R,{satz:12},-.1,{satz:13},.38,{rein:.15,raus:.2}),k('noch-eine-runde','mensch-schnauben_wut_2',.55,.26),
  // 13-15 das Mädchen fragt
  stein('maedchen',.42,.13),stein('maedchen',.90,.13),k('maedchen','effekt-balloon',.62,.26),k('warum','effekt-balloon',1.10,.18),k('warum','neu-mann_mhm',1.95,.26,{tempo:.94}),
  k('tippt','neu-klaps_stoff',.12,.36),k('tippt','neu-klaps_stoff',.34,.36),k('tippt','alltag-stoff_jacke_2',.78,.18),fl(R,{satz:14,wort:'Frau'},.45,{satz:15},.40,{rein:.2,raus:.15}),
  // 16-20 Labor
  k('zwanzigmal','effekt-wisch_schnell',.12,.42),...[[0,.42],[1,1.66],[2,2.94]].flatMap(([i,t])=>[stufe('zwanzigmal',t,.32),k('zwanzigmal','neu-plattform_schiene',t+.22,.34,{dauer:1.15,raus:.3})]),...[.42,.66,.86,1.04,1.22].map(t=>k('zwanzigmal','alltag-taste_klick',t,.24)),k('zwanzigmal','alltag-klick_trocken',1.48,.46),
  k('steht-still','alltag-stoff_jacke',.62,.22),k('steht-still','neu-hebelschalter',1.86,.34),k('steht-still','alltag-klick_trocken',1.90,.44),
  ...[.02,.69,1.36].flatMap((t,i)=>[stufe('schwanken',t,.40),stufe('schwanken',t+.50,.34),k('schwanken','effekt-wisch_schnell',t+.30,.20,{tempo:1+.06*i})]),
  k('koerper-gelernt','effekt-glitzer',.42,.22),k('koerper-gelernt','effekt-whoosh_sanft',2.12,.30),k('koerper-gelernt','alltag-stoff_jacke_3',2.55,.24),
  stufe('eine-fahrt',.18,.32),k('eine-fahrt','neu-plattform_schiene',.42,.34,{dauer:.75,raus:.12}),stufe('eine-fahrt',1.04,.40),k('eine-fahrt','alltag-klick_trocken',1.30,.46),stufe('eine-fahrt',1.55,.34),k('eine-fahrt','neu-frau_hm',2.02,.22),
  // 21-25 dritter Versuch
  k('ach-so','neu-klaps_stoff',.17,.60,{tempo:1.15}),k('ach-so','alltag-stoff_jacke',1.70,.26),k('ach-so','alltag-stoff_jacke_2',2.50,.24),k('ach-so','neu-frau_hm',1.52,.22),
  ...[.27,1.04,1.84].map((t,i)=>k('sie-steht-dreimal','effekt-wisch_schnell',t,.16+.03*i,{tempo:1+.08*i})),k('sie-steht-dreimal','alltag-wassertropfen',1.45,.20),
  stufe('ratsch',.40,.60),stufe('ratsch',1.18,.44),k('ratsch','mensch-erschrecken_mann_3',1.10,.44),k('ratsch','neu-klaps_stoff',1.38,.28),k('ratsch','alltag-stoff_jacke_2',2.05,.30),k('ratsch','alltag-naht_reissen',2.66,.95,{tempo:.82}),k('ratsch','alltag-naht_reissen',2.76,.42,{tempo:.7}),
  k('preisschild','effekt-plopp',.14,.36),k('preisschild','effekt-swish',.50,.24),k('preisschild','effekt-swish',.92,.18),k('preisschild','effekt-boing',1.29,.20),
  k('zurueckgeben','alltag-stoff_jacke',.40,.26),fl('raum-menge_murmelt',{satz:25},.9,{satz:26},.7,{rein:.2}),k('zurueckgeben','mensch-lachen_leise_oma_2',1.34,.44),k('zurueckgeben','mensch-lachen_leise_mann_2',1.62,.36),k('zurueckgeben','mensch-lachen_leise_frau_3',1.88,.34),
  // 26-29 Auflösung
  k('koerper-egal','alltag-seufzer_mann',.92,.28),...[1.40,1.78,2.16].map(t=>stufe('koerper-egal',t,.30,{tempo:1.2})),
  k('und-die-frau','neu-werkzeugkasten',.56,.62),k('mechanikerin','alltag-schluessel',.44,.46),k('mechanikerin','alltag-schluessel',.74,.28),k('mechanikerin','mensch-erschrecken_mann',.56,.24),
  fl(R,{satz:29},-.06,{satz:29,wort:'ausgeschaltet'},.40,{rein:.08,raus:.12}),k('ausgeschaltet','neu-schluessel_kratzt',1.06,.26),k('ausgeschaltet','neu-rolltreppe_aus',1.21,.62),stufe('ausgeschaltet',2.25,.55)];
};
