// Ton: gespeicherte Klänge, Spitze jedes Geräusches liegt auf dem Bild
const SPITZ={'monster-zaehne_schnappen':.02,'effekt-swish':.38,'alltag-schritte_stein':1.34,'alltag-schritte_stein_2':.02,'neu-platte_schieben':.93,'alltag-tasse_laut':.04,'alltag-loeffel_ab':.38,'mensch-schluck_tasse':.66,'neu-krug_holz':.39,'alltag-bauch_knurren':.22,'horror-stuhl_ruecken_1':.68,'alltag-einatmen_nase':1.54,'mensch-lachen_leise_frau':.5,'effekt-boing':.14,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.7,'alltag-stoff_jacke_3':.66,'neu-trippeln_matte':1.99,'effekt-thud':.74,'neu-holz_klopf':.02,'mensch-erschrecken_mann':.12,'neu-klaps_stoff':.05,'neu-mann_mhm':.27,'neu-frau_prustet_los':.83,'alltag-tuer_auf':.34,'alltag-tuer_zu':.12,'effekt-creak':.54,'effekt-kirchenglocke':.12,'neu-seil_ziehen':1.42,'mensch-schnauben_wut':.2,'neu-faden_schnappt':.01,'effekt-sturzpfeifen':.22,'effekt-plopp':.12,'effekt-plopp_2':.22,'effekt-gasp':1.14,'horror-schluck_tief_1':1.44,'horror-handschellen_4':.86,'horror-schritt_stein_1':1.3,'horror-spannung_steigt':4.4,'effekt-einschlag':.42,'alltag-buchseite':1.68,'alltag-papier_schwer':1.06,'effekt-wisch_schnell':.2,'effekt-whoosh2':.56,'effekt-whoosh_sanft':.54,'alltag-treffer_tief':.12,'effekt-aufladen':1.98,'neu-einatmen_schreck_frau':.11,'mensch-lachen_leise_mann':.24};
const vor=(q,o)=>SPITZ[q]?(SPITZ[q]-(o.von||0))/(o.tempo||1):0;
const a=(T,klang,vol,o={})=>{const v=T-vor(klang,o);return v>=0?{klang,ab:0,versatz:+v.toFixed(3),vol,...o}:{klang,ab:0,versatz:0,vol,...o,von:+((o.von||0)-v*(o.tempo||1)).toFixed(3)}};
const fl=(klang,von,bis,vol,o={})=>({klang,ab:0,versatz:von,...(bis?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
export default [
  {ende:.015,ab:0},
  // Räume und Musik
  fl('raum-party',0,24.8,.13,{rein:.05}),
  fl('raum-einkaufsstrasse',24.7,28.45,.16),
  fl('raum-menge_murmelt',28.3,null,.13),
  fl('musik-verspielt_1',0,28.45,.13,{rein:.05}),
  fl('musik-spiel_energie',28.4,33.25,.15,{rein:.1}),
  fl('musik-verspielt_2',45.5,null,.13,{raus:.05}),
  // 0–3 Biss in die Luft, Teller wandert, Magen
  a(.06,'effekt-swish',.40),a(.17,'monster-zaehne_schnappen',.42),a(.68,'effekt-wisch_schnell',.18),
  a(1.95,'alltag-schritte_stein',.20,{bis:3.1}),a(3.24,'alltag-tasse_laut',.34),
  a(4.98,'neu-platte_schieben',.32),a(4.78,'mensch-schluck_tasse',.26),a(5.60,'mensch-schluck_tasse',.24),a(5.98,'neu-platte_schieben',.32),
  a(7.72,'alltag-bauch_knurren',.60),a(7.80,'alltag-loeffel_ab',.24),a(8.12,'alltag-muenze',.22),a(8.36,'effekt-gasp',.16,{von:.8}),
  // 4–7
  a(8.95,'horror-stuhl_ruecken_1',.28),a(9.22,'effekt-thud',.36),a(10.72,'effekt-whoosh_sanft',.24),a(11.30,'alltag-einatmen_nase',.34,{von:.9}),a(12.10,'effekt-swish',.24),a(12.62,'neu-klaps_stoff',.26),
  a(13.60,'effekt-boing',.22),a(14.62,'effekt-swish',.18),
  a(15.95,'neu-trippeln_matte',.26,{von:1.0}),a(16.50,'effekt-ding',.16),a(17.62,'neu-platte_schieben',.24),
  // 8–11
  a(18.25,'mensch-schnauben_wut',.16),a(18.62,'effekt-einschlag',.42),a(18.66,'alltag-tasse_laut',.24),a(20.30,'effekt-trommel',.34),a(20.34,'mensch-erschrecken_mann',.24),a(21.50,'neu-holz_klopf',.26),
  a(22.25,'neu-holz_klopf',.40),a(22.51,'neu-holz_klopf',.36),a(22.77,'neu-holz_klopf',.32),a(23.42,'alltag-stoff_jacke_2',.24,{von:.35}),a(23.05,'neu-frau_prustet_los',.24),a(24.14,'effekt-wisch_schnell',.24),
  a(25.05,'effekt-holz_treffer',.30),a(25.42,'effekt-holz_treffer',.28),a(25.79,'effekt-holz_treffer',.26),a(26.16,'effekt-holz_treffer',.26),a(26.53,'effekt-holz_treffer',.26),a(25.50,'alltag-tuer_zu',.28),a(26.10,'alltag-schritte_stein',.18,{von:.9}),a(27.22,'effekt-creak',.40,{von:.3}),a(27.30,'effekt-boing',.18),
  // 12–15 Tauziehen, Riss, Zeitlupe, Landung
  a(28.62,'neu-trippeln_matte',.28,{von:1.5}),a(28.94,'effekt-thud',.34),a(29.00,'neu-klaps_stoff',.38),a(29.62,'neu-klaps_stoff',.38),a(29.95,'mensch-schnauben_wut',.26),
  a(31.6,'neu-seil_ziehen',.40),a(30.75,'effekt-creak',.22),a(31.2,'alltag-stoff_jacke',.26),a(31.75,'alltag-schritte_stein',.22),a(32.55,'neu-seil_ziehen',.30,{von:.9}),a(32.9,'mensch-schnauben_wut',.20),
  a(33.25,'neu-faden_schnappt',.55),a(33.27,'eigene-gummi-schlag',.40),a(33.55,'effekt-sturzpfeifen',.22,{tempo:.75}),a(33.75,'neu-einatmen_schreck_frau',.24),a(35.74,'effekt-aufladen',.16,{von:.9}),
  a(35.12,'alltag-tuer_auf',.30),a(35.76,'effekt-plopp',.55),a(35.77,'alltag-treffer_tief',.28),
  fl('alltag-uhr_tickt',35.95,37.45,.22,{rein:.1,raus:.1}),a(36.45,'effekt-plopp_2',.12),
  // 16–18
  a(39.55,'horror-schluck_tief_1',.32),a(40.72,'effekt-whoosh_sanft',.24),a(41.72,'alltag-einatmen_nase',.30,{von:.9}),a(42.32,'horror-handschellen_4',.42),
  a(44.72,'horror-spannung_steigt',.15,{von:2.6,bis:44.76}),a(42.75,'horror-schritt_stein_1',.30,{von:.9}),a(43.25,'horror-schritt_stein_1',.32,{von:.9}),a(43.55,'horror-handschellen_4',.20),
  a(44.76,'effekt-ding',.36),a(44.77,'effekt-plopp',.34),a(45.36,'neu-klaps_stoff',.18),a(46.16,'effekt-sturzpfeifen',.14),
  // 19–20
  a(47.10,'horror-handschellen_4',.26),a(47.32,'neu-krug_holz',.34),a(47.55,'mensch-lachen_leise_frau',.26),a(48.40,'neu-klaps_stoff',.22),a(49.30,'alltag-buchseite',.45,{von:1.0}),
  a(50.60,'alltag-stoff_jacke_3',.24),a(51.54,'alltag-bauch_knurren',.78),a(51.60,'mensch-erschrecken_mann',.22),
  // 21–23
  a(52.85,'alltag-papier_schwer',.45),a(53.03,'neu-holz_klopf',.20),a(55.26,'effekt-creak',.30,{von:.3}),a(55.28,'effekt-ding',.24),a(55.62,'neu-klaps_stoff',.46),
  a(56.38,'neu-klaps_stoff',.36),a(56.75,'neu-platte_schieben',.16),a(58.72,'alltag-tasse_laut',.36),a(59.28,'effekt-ding',.24),a(59.75,'neu-krug_holz',.24),
  a(60.60,'neu-platte_schieben',.38),a(60.80,'neu-krug_holz',.30),a(61.20,'neu-krug_holz',.34),a(61.10,'neu-platte_schieben',.34),a(61.25,'mensch-lachen_leise_mann',.28),a(61.76,'alltag-bauch_knurren',.55),a(62.10,'effekt-swish',.22),
  // 24
  a(62.58,'effekt-gasp',.18,{von:.8}),a(62.66,'effekt-whoosh2',.34),a(64.05,'effekt-swish',.20),
];
