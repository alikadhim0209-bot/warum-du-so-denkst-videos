// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild (t = Szenenzeit)
import {KLACK,STRICH} from './s_halt.js';
const SPITZ={'neu-dampflok_zieht_an':2.47,'neu-paketwaage':1.06,'neu-lochzange':.49,'neu-waggontuer_schiebt':1.01,'alltag-buchseite':1.68,'horror-klassentreffen_buch_faellt':1.68,'alltag-muenzen_kasse':.08,'alltag-muenzen_rasseln':.28,'alltag-muenzen_rasseln_2':.18,'effekt-boing':.14,'neu-bienen_wut':1.26,'alltag-papier_schieben':.5,'alltag-papier_leicht':.36,'alltag-papier_schwer':1.06,'neu-husten_kurz':.07,'neu-husten_mann':.05,'mensch-aufatmen_mann':.26,'mensch-schnauben_wut':.2,'mensch-schnauben_wut_2':.26,'mensch-seufzer_frau':.30,'alltag-klick_trocken':.16,'effekt-whoosh_sanft':.54,'neu-holz_klopf':.02,'alltag-tuer_auf':.34,'mensch-lachen_leise_oma':.68,'mensch-lachen_leise_oma_3':.30,'mensch-lachen_leise_mann_2':.76,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-stoff_jacke_3':.66,'alltag-stoff_wolle':.76,'neu-stoff_auswringen':.12,'neu-klaps_stoff':.05,'alltag-stift_schreibt':0,'alltag-holzklotz':.58,'effekt-plopp':.12,'effekt-plopp_2':.22,'horror-schluck_tief_1':1.44,'mensch-kuss':.34};
export default FILM=>{
const S=Object.fromEntries(FILM.map((s,i)=>[s.name.replace(/^\d+[ab]?_/,''),i]));
const vor=(q,o)=>SPITZ[q]?(SPITZ[q]-(o.von||0))/(o.tempo||1):0;// ohne Spitze: beginnt genau bei t
const k=(n,klang,t,vol,o={})=>{const i=S[n];if(i==null)throw Error('Ton: Szene '+n);const a=FILM[i].ab;if(!i)return{klang,ab:0,versatz:+Math.max(t-vor(klang,o),0).toFixed(3),vol,...o};const{versatz=0,...ab}=a;return{klang,ab,versatz:+Math.max(versatz-.06+t-vor(klang,o),-99).toFixed(3),vol,...o}};
const fl=(klang,ab,versatz,bis,vol,o={})=>({klang,ab,versatz,...(bis?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
return[{ende:.015,ab:0},
  // Raumklang: Paketraum mit Wanduhr und Ofen - Bahnsteig - Postwagen - Halt im Schnee - Rückblick - Garten - Flur - Paketraum
  fl('horror-turm_ofen',0,0,{satz:14},.16,{rein:.01}),fl('alltag-uhr_tickt',0,0,{satz:14},.20,{rein:.01}),
  fl('neu-bienen_summen',0,0,{satz:3},.05,{rein:.01}),fl('neu-bienen_summen',{satz:9},-.05,{satz:10,wort:'Und'},.12),
  fl('neu-dampflok_steht',{satz:14},-.10,{satz:15},.30,{rein:.10}),fl('effekt-wind',{satz:14},-.10,{satz:16},.14,{rein:.15,von:2}),
  fl('horror-zug_innen_1',{satz:16},-.08,{satz:19},.34,{rein:.15,raus:.5}),
  fl('effekt-wind',{satz:19},-.05,{satz:25},.20,{rein:.3,von:2}),fl('neu-dampflok_steht',{satz:19},.05,{satz:25},.13,{rein:.4,raus:.2}),
  fl('alltag-uhr_tickt',{satz:25},-.06,{satz:26},.18,{rein:.05,raus:.1}),fl('raum-menge_murmelt',{satz:25},-.06,{satz:26},.12,{rein:.1,raus:.2}),
  fl('effekt-wind',{satz:26},-.06,{satz:29},.17,{rein:.2,von:4}),fl('horror-turm_ofen',{satz:27},0,{satz:32},.15),fl('alltag-uhr_tickt',{satz:29},0,{satz:32},.08),
  fl('horror-turm_ofen',{satz:32},-.06,null,.16,{raus:.02,rein:.15}),fl('alltag-uhr_tickt',{satz:32},-.06,null,.20,{raus:.02,rein:.1}),fl('neu-bienen_summen',{satz:33},-.10,null,.34,{raus:.03,rein:.10}),
  // Musik: verspielt - Abfahrt etwas warm - gespannt beim Schaffner - warm bei Oma - wieder verspielt
  fl('musik-verspielt_1',0,0,{satz:14},.17,{rein:.01,raus:.5}),fl('musik-warm_1',{satz:14},-.2,{satz:19},.18,{rein:.5,raus:.5}),
  fl('musik-spannung_1',{satz:20},-.1,{satz:24,wort:'halbe'},.17,{rein:.3,raus:.3}),fl('musik-verspielt_1',{satz:24,wort:'halbe'},.05,{satz:26},.16,{rein:.2,raus:.4,von:8}),
  fl('musik-warm_1',{satz:26},-.1,{satz:32},.21,{rein:.4,raus:.5}),fl('musik-verspielt_1',{satz:32},-.1,null,.17,{von:24.2,rein:.3,raus:.01}),
  // Paketraum
  k('zappelt','neu-paketwaage',0,.40,{von:1.0,dauer:.95,raus:.2}),k('zappelt','alltag-stoff_jacke',.30,.32),k('zappelt','alltag-stoff_jacke_2',.92,.30),k('zappelt','neu-paketwaage',2.35,.30,{tempo:1.12}),k('zappelt','alltag-stoff_jacke_3',2.6,.26),k('zappelt','neu-klaps_stoff',3.18,.26),
  k('anhaenger','alltag-papier_leicht',.60,.40),k('anhaenger','neu-husten_kurz',1.35,.12),
  k('karte','alltag-papier_schieben',.45,.30,{tempo:.8}),k('karte','alltag-papier_schieben',1.45,.28,{tempo:.8}),
  k('muenzen','alltag-muenzen_kasse',.45,.34),k('muenzen','alltag-muenzen_rasseln',1.15,.46),
  k('grimasse','effekt-boing',.16,.30),k('miene','effekt-boing',.47,.24,{tempo:1.3}),k('miene','effekt-boing',1.03,.20,{tempo:1.45}),
  k('grenze','neu-paketwaage',.22,.40),k('grenze','effekt-ding',b0(),.22,{dauer:.9,raus:.5}),
  k('buch','horror-klassentreffen_buch_faellt',.52,.55,{von:1.55,dauer:.9,raus:.4}),k('buch','alltag-buchseite',.30,.30,{von:1.3,dauer:.6,raus:.2}),
  k('seite','neu-holz_klopf',z8('Bienen'),.40,{tempo:1.2}),k('seite','neu-holz_klopf',z8('Käfern'),.44,{tempo:1.2}),
  k('summ','neu-bienen_wut',1.35,.42),k('summ','alltag-stoff_jacke',1.25,.28,{tempo:1.3}),
  k('stempelt','effekt-stempel',.96,.75),k('stempelt','effekt-boing',1.43,.18,{tempo:1.4}),
  k('blick','effekt-whoosh_sanft',.86,.16,{tempo:1.4}),k('blick','effekt-boing',1.07,.20,{tempo:1.35}),
  k('nase','effekt-squeak',.30,.16,{tempo:1.2}),k('nase','effekt-squeak',.93,.14,{tempo:1.3}),k('nase','alltag-papier_leicht',1.45,.20),
  k('klebt','neu-klaps_stoff',.36,.46),k('klebt','alltag-papier_schieben',.68,.32,{tempo:1.2}),
  // Abfahrt
  k('abfahrt','neu-dampflok_zieht_an',.75,.60,{raus:.5}),
  k('mutter','mensch-seufzer_frau',.55,.18),k('mutter','alltag-papier_schwer',.36,.22),k('mutter','mensch-schnauben_wut_2',.62,.26),
  k('griesgram','horror-schritt_holz_2',.14,.30),k('griesgram','horror-schritt_holz_4',.62,.26),k('griesgram','horror-schluck_tief_1',1.50,.26),
  k('deckt_zu','alltag-stoff_wolle',1.98,.50),k('deckt_zu','alltag-stoff_jacke_2',2.70,.30),
  // Halt
  k('luft','neu-waggontuer_schiebt',.50,.55),k('luft','horror-schritte_schnee_1',1.62,.42,{von:1.24,dauer:.7,raus:.2}),
  ...KLACK.map((t,i)=>k('schaffner','neu-lochzange',t,.55-.08*i)),
  k('koffer','alltag-stoff_jacke_3',.40,.38),k('koffer','alltag-holzklotz',.64,.20),k('koffer','effekt-boing',2.24,.16,{tempo:1.4}),
  k('lacht_nicht','mensch-schnauben_wut',.95,.34),
  ...STRICH.map((t,i)=>k('strafpunkte','alltag-stift_schreibt',t+.02,i===4?.60:.48,{von:.55,dauer:i===4?.22:.14,rein:.01,raus:.05})),k('strafpunkte','horror-schluck_tief_1',1.35,.20,{tempo:1.1}),
  k('halbe','neu-lochzange',.60,.55),k('halbe','alltag-papier_schwer',z24(),.58,{tempo:1.4}),k('halbe','mensch-aufatmen_mann',z24()+.50,.36),
  k('sparen','alltag-muenzen_rasseln_2',.75,.48),k('sparen','alltag-muenzen_kasse',1.45,.36),
  // Oma
  k('heimweg','horror-schritte_schnee_1',.05,.55,{von:1.24,dauer:1.95,raus:.2}),
  ...[.38,.60,.82].map((t,i)=>k('klopft','neu-holz_klopf',t,.62)),
  k('oma_may','alltag-tuer_auf',.10,.42),k('oma_may','mensch-lachen_leise_oma',.42,.40),k('oma_may','alltag-stoff_wolle',.60,.32,{tempo:1.2}),
  k('oma_leo','alltag-stoff_jacke',.50,.44),k('oma_leo','effekt-squeak',.86,.12,{tempo:.8}),k('oma_leo','mensch-aufatmen_mann',1.15,.30),
  k('schal','alltag-stoff_wolle',.58,.24),k('schal','mensch-lachen_leise_mann_2',2.20,.26),
  k('bild','effekt-whoosh_sanft',.62,.20),k('bild','effekt-ding',1.02,.16,{dauer:1,raus:.6}),
  k('verboten','alltag-holzklotz',.78,.46),k('verboten','alltag-holzklotz',1.75,.16,{tempo:1.3}),k('verboten','effekt-boing',2.32,.16,{tempo:1.4}),
  k('bienen','alltag-holzklotz',.42,.60,{tempo:.85}),k('bienen','neu-paketwaage',.50,.34),k('bienen','neu-bienen_wut',1.75,.40,{raus:.3}),k('bienen','neu-paketwaage',2.40,.36,{dauer:1.9,raus:.02}),
]};
// Sprechzeiten in Szenensekunden, wie im Bild (Szene beginnt .06 s vor dem Wort)
const b0=()=>14.91-13.28+.12,z8=w=>({'Bienen':18.55,'Käfern':18.99}[w]-16.89+.06),z24=()=>52.62-50.88+.16;
