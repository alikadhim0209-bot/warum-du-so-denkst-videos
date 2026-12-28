// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild. Zeiten in Filmsekunden, fest an den Satzanfängen. Nur gespeicherte Klänge
const SATZ=[.16,5.12,7.24,8.36,8.94,10.50,12.68,13.38,14.92,16.82,18.30,21.27,22.67,23.57,25.69,27.87,29.79,30.77,31.57,32.23,33.21,33.93,35.09,37.55,40.05,41.27,42.49,44.75,48.03,49.33,51.17,52.34,53.86,54.80,56.20,59.16,60.82,62.12,63.50,65.60,67.24];
const SPITZ={'neu-hand_nasses_blech':1.55,'neu-schirm_umgeklappt':.40,'neu-tropfen_blecheimer':.02,'effekt-donner':.40,'effekt-squeak':0,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'neu-schritte_nass':.04,'effekt-skid':.5,'effekt-ding':0,'effekt-boing':.14,'alltag-autotuer_zu':.06,'horror-autotuer_1':.06,'horror-motor_start_1':.72,'neu-auto_nass_vorbei':.54,'neu-auto_bremst_nass':.30,'effekt-wasser_platsch':.42,'alltag-tuer_auf':.34,'alltag-wassertropfen':0,'alltag-schluessel':.08,'effekt-glitzer':.38,'neu-frau_hm':.06,'neu-mann_mhm':.27,'effekt-whoosh2':.56,'effekt-whoosh_sanft':.54,'effekt-swish':.38,'effekt-wisch_schnell':.2,'alltag-papier_schieben':.5,'alltag-papier_leicht':.36,'alltag-tasse_ab':0,'mensch-schluck_tasse':.66,'mensch-lachen_leise_mann':.24,'mensch-lachen_leise_frau':.5,'alltag-stuhl_rollt':.06,'effekt-tada':.02,'alltag-klick_trocken':.16,'alltag-auto_vorbei':3.36,'neu-autohupe_kurz':.09,'neu-klaps_stoff':.05,'neu-fallschirm_auf':.12,'alltag-stoff_jacke':.68,'effekt-plopp':.12,'alltag-seufzer_mann':.28,'mensch-seufzer_frau':.3,'alltag-ablegen_weich':0,'horror-schritt_holz_2':0,'horror-schritt_holz_3':0};
const an=T=>{let i=0;while(i+1<SATZ.length&&SATZ[i+1]<=T)i++;return{ab:{satz:i},versatz:+(T-SATZ[i]).toFixed(3)}};
const k=(klang,T,vol,o={})=>{if(SPITZ[klang]==null)throw Error('Ton: Klang ohne Spitze '+klang);return{klang,...an(Math.max(0,T-(SPITZ[klang]-(o.von||0))/(o.tempo||1))),vol,...o}};
const r=(klang,a,z,vol,o={})=>({klang,...an(a),dauer:+(z-a).toFixed(3),schleife:true,vol,rein:.25,raus:.30,...o});
const E=68.88,schlag=(T,v)=>k('neu-hand_nasses_blech',T,v,{von:1.44,dauer:.34,rein:.01,raus:.12});
export default()=>[{ende:.015,ab:0},
  // Räume (raum-… und …-amb_… mischt ton.py leiser, die übrigen Schleifen sind darum hier klein)
  r('raum-regen_offen',0,13.45,0.46,{rein:.015}),r('alltag-amb_buero',13.2,18.35,0.4),r('alltag-regen_fenster',13.2,18.35,0.073),
  r('horror-regen_fenster',18.15,21.80,0.096),r('alltag-amb_buero',21.6,32.25,0.4),r('alltag-regen_fenster',21.6,32.25,0.073),
  r('raum-voegel_garten',32.05,33.95,0.4),r('neu-tischventilator',32.05,33.95,0.096),r('alltag-amb_buero',33.75,42.5,0.36),r('effekt-wind',33.75,37.55,0.064),r('effekt-wind',37.4,41.3,0.032),
  r('raum-einkaufsstrasse',42.3,44.80,0.36),r('horror-auto_innen',44.55,48.05,0.086),r('raum-regen_offen',47.85,59.20,0.46),r('horror-regen_fenster',59.0,66.55,0.101),r('raum-regen_offen',66.3,E,0.46,{raus:.01}),
  // Musik: verspielt, im Büro warm, vor dem Pfeil gespannt, am Ende schließt sie an den Anfang an
  r('musik-verspielt_1',0,13.35,0.15,{rein:.01,raus:.5}),r('musik-warm_1',13.3,22.65,0.12,{rein:.4,raus:.2}),r('musik-verspielt_2',22.6,32.2,0.15,{rein:.1,raus:.4}),r('musik-warm_2',32.1,40.05,0.13,{rein:.4,raus:.2}),
  r('musik-verspielt_2',40.0,62.1,0.15,{von:9.6,rein:.1,raus:.4}),r('musik-spannung_1',62.0,64.95,0.15,{rein:.3,raus:.08}),r('musik-verspielt_1',64.92,E,0.16,{von:26.04,rein:.05,raus:.01}),
  // 0–3,4 Hand klopft das Blech ab, dann hockt er und streicht darüber
  ...[.294,.686,1.078,1.471,1.863,2.255,2.647,3.04].map((T,i)=>schlag(T,i%2?.26:.32)),k('neu-hand_nasses_blech',4.55,.26,{von:.35}),k('alltag-stoff_jacke',3.75,.22),
  // Donner, Schwall
  k('effekt-donner',5.62,.34),k('effekt-swish',6.10,.18),k('effekt-wasser_platsch',6.36,.50),k('mensch-erschrecken_mann',6.55,.26),
  // Rennen
  ...[7.36,7.60,7.84,8.10].map((T,i)=>k('neu-schritte_nass',T,.46,{tempo:1+.05*(i%2)})),k('effekt-whoosh2',7.55,.16),k('effekt-ding',8.40,.22,{dauer:.8,raus:.5}),k('effekt-boing',9.30,.20,{tempo:.85}),k('alltag-seufzer_mann',10.02,.28),
  // Rein, umparken, raus
  k('alltag-autotuer_zu',10.47,.52),k('horror-motor_start_1',11.02,.40),k('neu-auto_bremst_nass',11.55,.46),k('horror-autotuer_1',11.95,.40),k('effekt-wasser_platsch',12.72,.62),k('neu-schritte_nass',12.70,.42),
  // Büro
  k('alltag-tuer_auf',13.42,.40),...[13.62,13.95,14.28,14.60].map(T=>k('neu-schritte_nass',T,.30,{tempo:.95})),k('alltag-stuhl_rollt',14.92,.24),...[15.98,16.22,16.44,16.66].map((T,i)=>k('alltag-wassertropfen',T,.44-.05*(i%2),{tempo:1+.08*(i%3)})),
  k('alltag-schluessel',17.42,.46),k('effekt-wisch_schnell',17.55,.22),k('neu-klaps_stoff',17.90,.34),k('neu-frau_hm',19.10,.24),k('neu-mann_mhm',20.12,.22),k('effekt-swish',21.40,.14),
  k('effekt-ding',22.66,.26,{dauer:1,raus:.6}),k('alltag-stoff_jacke',22.55,.26),
  k('effekt-skid',23.90,.13,{tempo:.8}),k('neu-tropfen_blecheimer',24.32,.40,{dauer:1.3,raus:.2}),r('horror-stift_schreibt_1',24.72,27.65,0.153,{rein:.05,raus:.1}),k('alltag-wassertropfen',26.13,.40),k('alltag-wassertropfen',26.93,.36,{tempo:1.1}),
  r('horror-stift_schreibt_1',27.85,29.70,0.099,{von:4,rein:.05,raus:.1}),k('neu-frau_hm',28.98,.24),
  ...[29.88,30.13,30.38,30.62].map(T=>k('neu-schritte_nass',T,.36)),k('alltag-papier_leicht',29.90,.32),k('mensch-schluck_tasse',31.52,.34),
  // Sommer, Herbst, Winter
  ...[33.09,33.38,33.66].map(T=>k('alltag-klick_trocken',T,.30)),k('mensch-lachen_leise_mann',34.32,.26),k('mensch-lachen_leise_frau',35.0,.22),k('alltag-tasse_ab',36.37,.50),
  k('alltag-papier_leicht',37.78,.34),k('alltag-ablegen_weich',37.89,.44),k('alltag-papier_leicht',38.34,.36),k('alltag-papier_schieben',39.58,.34),k('effekt-glitzer',39.80,.14),
  k('alltag-stuhl_rollt',40.05,.42),k('effekt-tada',40.58,.28),k('horror-schritt_holz_2',40.55,.34),k('horror-schritt_holz_3',41.02,.32),k('alltag-klick_trocken',41.84,.44),
  // Heute
  k('alltag-auto_vorbei',43.39,.42,{von:2.45,dauer:1.9,rein:.15,raus:.4}),k('effekt-whoosh_sanft',44.25,.16),k('effekt-swish',47.0,.12),
  k('neu-auto_bremst_nass',48.75,.40),k('horror-autotuer_1',49.34,.42),k('effekt-wasser_platsch',49.63,.62),...[50.42,50.68,50.92].map(T=>k('neu-schritte_nass',T,.36)),k('neu-fallschirm_auf',50.12,.20,{dauer:.6,raus:.35}),k('neu-klaps_stoff',51.30,.24),k('effekt-boing',51.66,.18,{tempo:.85}),
  k('neu-auto_nass_vorbei',52.95,.40),k('neu-schirm_umgeklappt',54.24,.66),k('neu-autohupe_kurz',55.30,.52),k('neu-autohupe_kurz',55.64,.48),k('effekt-donner',58.70,.24),
  k('alltag-autotuer_zu',59.14,.52),k('mensch-seufzer_frau',59.42,.24),k('effekt-swish',60.90,.18),k('effekt-swish',61.40,.18,{tempo:1.1}),
  // Der Pfeil
  k('effekt-plopp',62.45,.16),k('effekt-wisch_schnell',64.98,.30),k('effekt-ding',64.98,.40,{dauer:1.2,raus:.8}),k('effekt-glitzer',65.03,.32),k('neu-klaps_stoff',66.0,.44),
  // Schleife
  k('effekt-whoosh_sanft',66.62,.24),schlag(67.608,.20),schlag(68.0,.24),schlag(68.39,.28),schlag(68.782,.32)
];
