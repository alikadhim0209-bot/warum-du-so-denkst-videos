// Ton: jedes Geräusch liegt mit seinem gemessenen Höhepunkt genau auf dem Bild
const SPITZ={'neu-messbrett_klack':0.47,'neu-mehlsack_plumps':0.34,'neu-stiefel_fallen':0.34,'neu-jubel_zwei_maenner':0.09,'neu-mann_pfeift_unschuldig':0.44,'alltag-diele_knarrt':0.7,'horror-diele_knarrt':0.94,'effekt-boing':0.14,'mensch-schnauben_wut':0.2,'mensch-schnauben_wut_2':0.26,'mensch-schnauben_wut_3':0.16,'alltag-kind_schnuppert':0.2,'horror-turm_tuer_zu':0.14,'alltag-tuer_auf':0.34,'effekt-creak':0.54,'neu-huhn':0.58,'neu-holz_klopf':0.02,'alltag-stoff_jacke':0.68,'alltag-stoff_jacke_2':0.7,'alltag-stoff_jacke_3':0.66,'effekt-plopp':0.12,'effekt-thud':0.74,'neu-mann_lacht_tief':0.76,'horror-schluck_tief_1':1.44,'neu-seil_ziehen':1.42,'effekt-whoosh2':0.56,'effekt-whoosh_sanft':0.54,'alltag-ruetteln':0.46,'effekt-snore':2.04,'alltag-loeffel_ab':0.38,'neu-stoff_auswringen':0.12,'effekt-drip':0.3,'mensch-aufatmen_mann':0.26,'neu-klaps_stoff':0.05,'alltag-papier_leicht':0.36,'mensch-erschrecken_mann_2':0.08,'mensch-lachen_leise_mann_2':0.76,'alltag-schritte_stein':1.34};
export default FILM=>{
const S=Object.fromEntries(FILM.map((s,i)=>[s.name.replace(/^\d+[abc]?_/,''),i]));
const vor=(q,o)=>SPITZ[q]?(SPITZ[q]-(o.von||0))/(o.tempo||1):0;
// k: Szenenzeit; w: Zeit nach einem Wort; fl: Fläche/Musik
const k=(n,klang,t,vol,o={})=>{const i=S[n];if(i==null)throw Error('Ton: Szene '+n);const a=FILM[i].ab;if(!i)return{klang,ab:0,versatz:+Math.max(t-vor(klang,o),0).toFixed(3),vol,...o};const{versatz=0,...ab}=a;return{klang,ab,versatz:+(versatz-.06+t-vor(klang,o)).toFixed(3),vol,...o}};
const w=(satz,wort,t,klang,vol,o={})=>({klang,ab:wort?{satz,wort}:{satz},versatz:+(t-vor(klang,o)).toFixed(3),vol,...o});
const fl=(klang,ab,versatz,bis,vol,o={})=>({klang,ab,versatz,...(bis?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
return[{ende:.015,ab:0},
  // Raumklang: Abend mit Kaminfeuer - Morgen mit Vögeln - Hof - Abend - Stall - Nacht mit Grillen - Morgen
  fl('horror-turm_ofen',0,0,{satz:5},.17,{rein:.01,raus:.3}),fl('raum-grillen_nacht',0,0,{satz:5},.05,{rein:.01,raus:.3}),fl('neu-blubbern_darm',{satz:4,wort:'Dabei'},-.05,{satz:5},.16,{rein:.3,raus:.3}),
  fl('raum-voegel_garten',{satz:5},-.10,{satz:14},.17,{rein:.25,raus:.4}),fl('horror-turm_ofen',{satz:5},0,{satz:13,wort:'Bis'},.07),
  fl('horror-turm_ofen',{satz:14},-.10,{satz:18},.17,{rein:.25}),fl('raum-grillen_nacht',{satz:14},0,{satz:18},.06),
  fl('raum-grillen_nacht',{satz:18},-.10,{satz:23},.15,{rein:.25,raus:.8}),fl('horror-turm_ofen',{satz:20},-.05,{satz:23},.12),fl('alltag-uhr_tickt',{satz:21,wort:'Also'},0,{satz:23},.13,{rein:.2}),
  fl('raum-voegel_garten',{satz:23},-.05,{satz:32},.17,{rein:.9,raus:.4}),fl('horror-turm_ofen',{satz:24},0,{satz:31},.07),
  fl('neu-blubbern_darm',{satz:33,wort:'drückt'},.1,{satz:34},.12,{rein:.3,raus:.3}),fl('neu-blubbern_darm',{satz:34,wort:'saugen'},-.1,{satz:35},.17,{rein:.2,raus:.3}),
  fl('raum-grillen_nacht',{satz:35},-.05,{satz:37},.14,{rein:.15,raus:.2}),fl('raum-voegel_garten',{satz:37},-.08,null,.12,{rein:.2,raus:.02}),fl('horror-turm_ofen',{satz:37},-.08,null,.12,{rein:.2,raus:.02}),
  // Musik
  fl('musik-verspielt_1',0,0,{satz:16,wort:'Wegen'},.16,{rein:.01,raus:.5}),fl('musik-warm_1',{satz:16,wort:'Wegen'},-.1,{satz:18},.17,{rein:.4,raus:.4}),fl('musik-verspielt_2',{satz:18},-.1,{satz:20},.16,{rein:.3,raus:.4}),
  fl('musik-spannung_1',{satz:20},-.05,{satz:24},.17,{rein:.3,raus:.5}),fl('musik-verspielt_2',{satz:24},0,{satz:31},.16,{rein:.3,raus:.5,von:8}),fl('musik-warm_1',{satz:31},-.1,{satz:37},.19,{rein:.4,raus:.4}),
  fl('musik-verspielt_1',{satz:37},-.05,null,.16,{von:25.6,rein:.3,raus:.01}),
  // Abend 1
  k('fersen','horror-diele_knarrt',.40,.30,{von:.5}),k('fersen','alltag-stoff_jacke',.95,.28),k('fersen','alltag-diele_knarrt',1.75,.28),k('fersen','alltag-stoff_jacke_3',2.1,.20),
  w(1,'plumpst',.06,'neu-klaps_stoff',.55),w(1,'plumpst',.06,'horror-schritt_holz_3',.46),w(1,'plumpst',.16,'horror-schritt_holz_4',.42),w(1,'Messbrett',.05,'alltag-ruetteln',.26),w(1,'knallt',.03,'neu-messbrett_klack',.88),w(1,'knallt',.22,'effekt-boing',.16,{tempo:1.3}),
  w(3,'Fingerbreit',-.10,'effekt-boing',.16,{tempo:1.5}),k('fingerbreit','mensch-schnauben_wut_3',.55,.22),
  ...[['zu',.02],['zu',.22],['fliegt',.02],['fliegt',.22]].map(([q,t])=>w(4,q,t,'neu-holz_klopf',.55)),w(4,'fliegt',.55,'effekt-creak',.16),
  ...[.10,.50,.92,1.34].map((t,i)=>k('suppe','horror-schritt_holz_'+(3+i%2),t,.24)),k('suppe','alltag-kind_schnuppert',.86,.40),k('suppe','alltag-kind_schnuppert',1.32,.34,{tempo:1.1}),w(4,'Suppe',.50,'horror-turm_tuer_zu',.55),
  // Morgen 1
  k('morgen','alltag-tuer_auf',.10,.40),k('morgen','effekt-creak',.62,.34),k('morgen','neu-huhn',1.20,.36),
  w(6,'Klack',.05,'neu-messbrett_klack',.72),w(7,null,.05,'effekt-ding',.18,{dauer:1.0,raus:.6}),w(8,null,.10,'effekt-boing',.22,{tempo:1.2}),
  k('schummelst','alltag-stoff_jacke_2',.30,.34),w(9,'Der',.55,'neu-klaps_stoff',.30),w(9,'Der',.95,'neu-klaps_stoff',.28),w(9,'sucht',.25,'neu-klaps_stoff',.28),w(9,'Schuhen',-.05,'alltag-kind_schnuppert',.42),w(10,null,.08,'mensch-schnauben_wut_2',.40),
  k('keks','alltag-stoff_jacke',.45,.28),k('keks','alltag-stoff_jacke_3',.95,.22),w(12,'Nur',.16,'effekt-plopp',.40),w(12,'Keks',.30,'alltag-keks_bricht',.60),
  k('nochmal','alltag-stoff_jacke_2',.15,.30),w(13,'noch',.22,'horror-schluck_tief_1',.24,{tempo:1.2}),
  // Säcke
  ...[.36,.80,1.28,1.78].map((t,i)=>k('saecke','neu-mehlsack_plumps',t,.62+.05*i,{tempo:1-.03*i})),k('saecke','alltag-schritte_stein',1.2,.34,{von:.05,raus:.2}),k('saecke','mensch-schnauben_wut',1.05,.22,{tempo:.85}),k('saecke','neu-huhn',1.85,.18),
  // Abend 2
  w(14,'klack',.06,'neu-messbrett_klack',.72),w(15,null,.02,'effekt-boing',.18,{tempo:1.4}),w(15,null,.36,'neu-jubel_zwei_maenner',.42),w(15,null,.76,'horror-schritt_holz_2',.50),w(15,null,1.0,'horror-schritt_holz_3',.30),
  w(16,'letzte',0,'neu-holz_klopf',.52),w(16,'Chance',0,'neu-holz_klopf',.55),w(16,'Chance',.40,'horror-schluck_tief_1',.28,{tempo:1.1}),
  k('blatt','effekt-whoosh2',.02,.22),k('blatt','horror-stift_schreibt_2',1.0,.46,{von:.38,raus:.2}),k('blatt','alltag-stift_schreibt',2.55,.42,{von:.10,dauer:.95,raus:.1}),
  k('pfarrer','alltag-papier_leicht',.20,.26),k('pfarrer','horror-schritt_holz_3',.55,.12),k('pfarrer','alltag-diele_knarrt',1.0,.26),k('pfarrer','horror-schritt_holz_4',1.25,.11),
  // Stall und Nachtwache
  k('ziehen','neu-seil_ziehen',1.05,.33,{von:.19}),k('ziehen','mensch-schnauben_wut_2',.60,.24,{tempo:.85}),w(19,null,.08,'effekt-boing',.34,{tempo:.8}),w(19,null,.05,'neu-stoff_auswringen',.40),w(19,null,.95,'neu-klaps_stoff',.34),w(19,null,1.2,'neu-klaps_stoff',.24),
  k('betrug','alltag-ruetteln',.28,.42),w(20,'Betrug',.05,'alltag-kind_schnuppert',.42),w(20,'Betrug',.42,'alltag-kind_schnuppert',.36,{tempo:1.1}),w(21,'Messbrett',0,'neu-klaps_stoff',.44),
  k('wache','alltag-kerzen_flackern',.5,.30,{dauer:1.4,raus:.4}),k('schlaf','effekt-snore',.30,.38,{von:1.75,dauer:.75,rein:.05,raus:.2}),w(23,'hell',.05,'neu-huhn',.14),
  // Morgen 2
  k('kommt','mensch-aufatmen_mann',.22,.28),k('kommt','mensch-erschrecken_mann_2',.32,.34),...[.30,.68].map((t,i)=>k('kommt','horror-schritt_holz_'+(3+i),t,.18)),w(25,null,.05,'neu-messbrett_klack',.72),w(26,null,.04,'effekt-ding',.18,{dauer:1.0,raus:.6}),w(26,null,.16,'effekt-boing',.20,{tempo:1.2}),
  k('suppe','alltag-kind_schnuppert',1.62,.0001),w(27,null,.28,'alltag-loeffel_ab',.34),w(27,'spinnt',0,'mensch-schnauben_wut',.30),
  w(27,'Der',.48,'neu-klaps_stoff',.50),w(27,'Der',.10,'alltag-stoff_jacke_2',.30),...[.87,1.12].map(t=>w(27,'Der',t,'neu-stiefel_fallen',.72,{von:.27,dauer:.23,raus:.05})),w(27,'darunter',.02,'effekt-boing',.30,{tempo:.85}),
  ...[0,1,2,3].map(i=>w(28,'jeden',.08+i*.17,'neu-holz_klopf',.24,{tempo:1.2})),w(28,'Klack',.05,'neu-messbrett_klack',.74),w(29,null,.06,'mensch-erschrecken_mann_2',.36),w(29,null,.24,'effekt-boing',.18,{tempo:1.5}),
  w(30,'selbst',0,'effekt-creak',.30),w(30,'selbst',.45,'horror-schluck_tief_1',.22,{tempo:1.2}),
  // Erklärung
  k('ruecken','alltag-stoff_jacke',.35,.30),k('polster','effekt-whoosh_sanft',.05,.24),w(32,'weiche',0,'effekt-plopp',.30,{tempo:.8}),w(33,'drückt',-.02,'neu-mehlsack_plumps',.58,{tempo:.85}),w(33,'drückt',.25,'neu-stoff_auswringen',.34,{tempo:.8}),...[.7,1.0,1.25,1.55].map((t,i)=>w(33,'drückt',t,'effekt-drip',.24,{tempo:1+.08*(i%3)})),
  k('liegen','effekt-whoosh_sanft',.32,.30),...[.12,.42,.70].map((t,i)=>w(34,'saugen',t,'effekt-drip',.18,{tempo:1.25+.1*i})),w(34,'voll',.05,'effekt-plopp',.34,{tempo:.9}),
  k('tom_liegt','effekt-snore',.55,.44,{von:1.3,dauer:1.1,rein:.05,raus:.2}),k('serg_steht','effekt-boing',.22,.16,{tempo:.8}),w(36,'nicht',.05,'mensch-schnauben_wut_3',.26,{tempo:.8}),
  // Schluss
  w(37,'auf',0,'alltag-diele_knarrt',.40),w(37,'Zehenspitzen',.12,'neu-mann_pfeift_unschuldig',.48),k('umkehr','mensch-lachen_leise_mann_2',.75,.22),k('umkehr','alltag-stoff_jacke_2',1.15,.26),k('umkehr','horror-diele_knarrt',2.0,.24,{von:.5,raus:.02}),
].filter(q=>!q.klang||q.vol>.001)};
