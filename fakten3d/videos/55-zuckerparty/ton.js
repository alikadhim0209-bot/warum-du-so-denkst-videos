// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild (t = Szenenzeit)
const SPITZ={'alltag-partytroete':.44,'effekt-sip':.92,'neu-einatmen_schreck_frau':.11,'mensch-lachen_leise_mann_2':.76,'alltag-einschenken':.30,'alltag-tasse_ab':0,'neu-korb_knarzen':.30,'effekt-ding':0,'effekt-balloon':.18,'neu-frau_hm':.06,'effekt-boing':.14,'neu-zurueckspulen':.23,'effekt-thud':.74,'effekt-plopp':.12,'effekt-plopp_2':.22,'mensch-seufzer_frau':.30,'effekt-whoosh_sanft':.54,'effekt-whoosh2':.56,'effekt-wisch_schnell':.20,'effekt-swish':.38,'effekt-glitzer':.38,'alltag-taste_klick':.02,'neu-aufnahme_ton':.06,'alltag-papier_leicht':.36,'neu-hauch':.21,'alltag-stift_schreibt':0,'alltag-holzklotz':.58,'alltag-stuhl_knarrt':.54,'alltag-treffer_tief':.12,'mensch-lachen_leise_frau_2':.82,'alltag-stoff_jacke':.68,'neu-jungen_toben':.36,'neu-becherturm':.74,'neu-kerzen_pusten':1.28,'neu-kind_schnieft':.60,'neu-eiswuerfel_krug':1.68,'neu-krug_holz':.39,'neu-platte_schieben':.93,'mensch-schluck_tasse':.66,'alltag-schritte_gras':0};
export default FILM=>{
const S=Object.fromEntries(FILM.map((s,i)=>[s.name,i]));
const k=(n,klang,t,vol,o={})=>{const i=S[n];if(i==null)throw Error('Ton: Szene '+n);const a=FILM[i].ab,{versatz=0,...ab}=typeof a==='number'?{satz:0}:a;return{klang,ab,versatz:+Math.max(versatz-.06+t-(SPITZ[klang]||0)/(o.tempo||1),i?-99:-.14).toFixed(3),vol,...o}};
const fl=(klang,ab,versatz,bis,vol,o={})=>({klang,ab,versatz,...(bis?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
return[{ende:.015,ab:0},
  // Raumklang: Garten - Spielzimmer - Garten
  fl('raum-voegel_garten',{satz:0},-.14,{satz:25},.46,{rein:.02}),fl('raum-party',{satz:0},-.14,{satz:20},.20,{rein:.02}),fl('alltag-amb_buero',{satz:25},-.2,{satz:35},.40),fl('raum-voegel_garten',{satz:35},-.2,null,.46,{raus:.02,von:11.2}),fl('raum-party',{satz:37},-.1,null,.16,{raus:.02}),
  // Musik: verspielt, dann traurig, dann gespannt, am Ende wieder verspielt und passend zum Anfang
  fl('musik-verspielt_1',{satz:0},-.14,{satz:20},.17,{rein:.01,raus:.5}),fl('musik-traurig_1',{satz:20},-.2,{satz:23},.24,{rein:.5,raus:.6}),fl('musik-spannung_1',{satz:25},-.1,{satz:35},.15,{rein:.5,raus:.4}),fl('musik-verspielt_1',{satz:36},0,null,.17,{von:23.18,rein:.12,raus:.01}),
  // 0-4 Jagd
  k('halt','alltag-schritte_gras',0,.42,{von:1.56,dauer:1.6,tempo:1.35,raus:.3}),k('halt','effekt-whoosh2',.20,.24),k('halt','mensch-schluck_tasse',.42,.30),k('halt','alltag-partytroete',1.45,.22),
  k('jagd','neu-jungen_toben',.0,.34,{von:.36,dauer:2.2,raus:.5}),k('jagd','alltag-schritte_gras',.05,.46,{von:1.56,dauer:2.2,tempo:1.5,raus:.3}),k('jagd','effekt-whoosh_sanft',.9,.22),
  k('leer','effekt-sip',.30,.46),k('leer','effekt-plopp_2',1.42,.44),k('leer','neu-hauch',.72,.36),
  k('opa-sagt','neu-eiswuerfel_krug',.35,.44),k('opa-sagt','mensch-lachen_leise_mann_2',.72,.36),k('opa-sagt','effekt-glitzer',2.70,.18),
  k('blass','neu-einatmen_schreck_frau',.18,.52),k('blass','alltag-treffer_tief',.62,.34),
  // 5-6
  k('wild','effekt-balloon',.12,.34),k('wild','effekt-boing',.55,.22),k('wild','effekt-balloon',.92,.26,{tempo:1.12}),k('wild','effekt-swish',1.25,.28),k('wild','effekt-ding',1.52,.14,{dauer:.9,raus:.5}),
  k('tom','mensch-schluck_tasse',.36,.40),k('tom','mensch-schluck_tasse',.86,.32,{tempo:1.05}),k('tom','effekt-whoosh_sanft',1.32,.26),k('tom','neu-eiswuerfel_krug',1.85,.40),
  // 7-9 Opa und Toms Mutter
  k('fluestern','neu-korb_knarzen',.28,.44),k('fluestern','alltag-stoff_jacke',.9,.24),k('ohne-zucker','neu-eiswuerfel_krug',.62,.22),k('ohne-zucker','mensch-seufzer_frau',1.45,.22),
  k('moment','effekt-plopp',.16,.42),k('moment','effekt-wisch_schnell',.46,.24),k('moment','neu-frau_hm',1.02,.22,{tempo:.82}),k('moment','effekt-plopp_2',1.72,.34),
  // 10-14 Toben
  k('toben','neu-jungen_toben',.0,.50,{von:.36,dauer:1.5,raus:.4}),k('toben','effekt-boing',.90,.30),k('toben','effekt-balloon',1.05,.44),k('toben','alltag-schritte_gras',.05,.30,{von:1.56,dauer:.9,tempo:1.4,raus:.2}),
  k('siehst-du','effekt-wisch_schnell',.10,.34),k('siehst-du','effekt-swish',.66,.24),
  k('durch-ihre-augen','alltag-treffer_tief',.04,.40),k('durch-ihre-augen','effekt-boing',.18,.36,{tempo:.85}),k('durch-ihre-augen','effekt-boing',.72,.36,{tempo:.8}),k('durch-ihre-augen','effekt-balloon',.46,.38,{tempo:.8}),k('durch-ihre-augen','effekt-balloon',1.02,.38,{tempo:.8}),
  k('staunt','neu-korb_knarzen',.20,.36),k('staunt','neu-frau_hm',.82,.34),k('meiner-auch','neu-jungen_toben',.0,.24,{von:2.2,dauer:1.6,raus:.4,rein:.1}),k('meiner-auch','effekt-balloon',.36,.24),k('meiner-auch','effekt-balloon',1.34,.24),
  // 15-17
  k('klebt-1','alltag-schritte_gras',.0,.36,{von:1.56,dauer:.8,tempo:1.3,raus:.15}),k('klebt-2','effekt-plopp',.12,.40),k('klebt-3','effekt-plopp_2',.10,.42),k('klebt-3','effekt-swish',.12,.26),
  // 18-20
  k('turm-faellt','neu-becherturm',.22,.85),k('turm-faellt','neu-einatmen_schreck_frau',.42,.30),k('ellbogen','neu-zurueckspulen',.22,.50),k('ellbogen','effekt-whoosh2',.80,.22),k('ellbogen','neu-becherturm',1.06,.52,{tempo:.8,dauer:.95,raus:.3}),
  k('aerger','effekt-thud',.12,.26),k('aerger','effekt-swish',.30,.22),k('aerger','effekt-plopp',1.10,.36),
  // 21-24 traurig
  k('keine-torte','neu-platte_schieben',.62,.62),k('eigener-geburtstag','neu-kind_schnieft',1.35,.36),k('tom-pustet','alltag-kerzen_flackern',.0,.34,{dauer:1.4,raus:.4}),k('tom-pustet','neu-kerzen_pusten',1.62,.72),k('traenen','neu-kind_schnieft',.62,.62),k('traenen','alltag-stoff_jacke',1.32,.24),
  // 25-26 Krug
  k('krug-knallt','neu-eiswuerfel_krug',.55,.24,{dauer:1.9,raus:.2}),k('krug-knallt','neu-krug_holz',.92,.95,{dauer:1.2,raus:.4}),k('krug-knallt','alltag-treffer_tief',.93,.34),k('was-war-drin','effekt-whoosh2',1.10,.40),
  // Versuch
  k('forscher','alltag-taste_klick',.50,.50),k('forscher','neu-aufnahme_ton',.54,.30),k('muetter','alltag-holzklotz',1.15,.34),k('muetter','alltag-holzklotz',2.70,.34,{tempo:1.05}),k('muetter','effekt-plopp_2',.10,.24),k('muetter','effekt-boing',2.28,.16),
  k('mit-zucker','effekt-whoosh_sanft',.05,.20),k('mit-zucker','neu-einatmen_schreck_frau',2.44,.55),k('mit-zucker','effekt-swish',2.55,.18),k('ohne','effekt-whoosh_sanft',.05,.20),k('ohne','mensch-seufzer_frau',1.35,.34),
  k('gleich-ruhig','alltag-holzklotz',.95,.36),k('gleich-ruhig','alltag-holzklotz',2.40,.36,{tempo:1.05}),k('gleich-ruhig','effekt-ding',.10,.12,{dauer:.9,raus:.5}),
  k('boegen','alltag-stift_schreibt',.35,.42,{dauer:.50,raus:.06}),k('boegen','alltag-stift_schreibt',.88,.55,{dauer:.48,raus:.06,von:.45}),k('boegen','effekt-ding',1.36,.16,{dauer:.5,raus:.3}),
  k('rueckt','alltag-stuhl_knarrt',.27,.62),k('rueckt','alltag-stuhl_knarrt',.79,.66,{tempo:1.06}),k('rueckt','alltag-stuhl_knarrt',1.12,.72,{tempo:1.12}),
  k('kein-zucker','alltag-papier_leicht',.95,.42),k('kein-zucker','effekt-swish',.98,.24),k('kein-zucker','effekt-plopp',1.22,.30),k('kein-zucker','neu-einatmen_schreck_frau',2.08,.26),
  // Auflösung
  k('umgedreht','neu-krug_holz',.42,.44,{von:.39,dauer:.95,raus:.3}),k('umgedreht','effekt-ding',.94,.32,{dauer:1.2,raus:.6}),k('keiner','neu-frau_hm',.62,.28,{tempo:1.05}),k('keiner','alltag-stoff_jacke',.45,.28),
  k('mit-zucker-2','alltag-einschenken',.56,.74,{dauer:1.75,raus:.22}),k('mit-zucker-2','effekt-ding',1.40,.16,{dauer:.8,raus:.5}),k('mit-zucker-2','alltag-tasse_ab',2.34,.44),k('mit-zucker-2','neu-einatmen_schreck_frau',2.10,.44),
  k('still','effekt-plopp_2',.12,.32),k('mama-rennt','alltag-schritte_gras',.42,.52,{von:1.56,dauer:1.95,tempo:1.35,raus:.02}),k('mama-rennt','effekt-whoosh2',1.70,.22),k('mama-rennt','effekt-sip',1.52,.30,{dauer:1.4})
]};
