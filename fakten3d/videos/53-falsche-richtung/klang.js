// Ton: alles aus den Bildzeiten gerechnet. Jeder Klang liegt mit seinem Höhepunkt auf der Filmsekunde T
import {SATZ,ENDE} from './zeiten.js';
const satz=T=>{let i=0;while(i<SATZ.length-1&&SATZ[i+1]<=T)i++;return i};
const PEAK={'effekt-metal':.24,'effekt-drip':.3,'effekt-hiss':.06,'effekt-whoosh2':.56,'effekt-whoosh_sanft':.54,'effekt-swish':.38,'effekt-paper':1.24,'effekt-applause':.72,'effekt-plopp':.12,'effekt-plopp_2':.22,'effekt-thud':.74,'effekt-shutter':.04,'eigene-crew-jubel':.46,'horror-nebelhorn_1':1.74,'alltag-ruetteln':.46,'alltag-papier_schwer':1.06,'alltag-papier_leicht':.36,'alltag-papier_schieben':.5,'alltag-schublade_auf':.6,'alltag-schublade_zu':.7,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.7,'alltag-stoff_jacke_3':.66,'alltag-stoff_wolle':.76,'mensch-brueder_lachen':.46,'mensch-lachen_leise_mann':.24,'mensch-lachen_leise_mann_2':.76,'mensch-lachen_leise_mann_3':.18,'mensch-held_kraft':.66,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_3':.10,'mensch-aufatmen_mann':.26,'mensch-schluck_tasse_2':.5,'neu-besen_fegt':.24,'neu-mann_mhm':.27,'neu-hauch':.21,'neu-zurueckspulen':.23,'neu-schieberegler':.24,'neu-klaps_stoff':.05,'neu-sternmotor_vorbei':3.37,'neu-sternmotor_hoch':2.41,'neu-fluessig_schwappt':.88,'neu-fluessig_gurgelt':1.63,'neu-flugzeug_landet':3.53,'neu-kompass_surrt':1.19};
const an=(T,k,vol,o={})=>{const z=Math.max(0,T-((PEAK[k]||0)-(o.von||0))/(o.tempo||1)),s=satz(z);return{klang:k,ab:{satz:s},versatz:+(z-SATZ[s]).toFixed(3),vol,...o}};
// Fläche von a bis e, läuft in Schleife
const bett=(a,e,k,vol,o={})=>{const s=satz(a);return{klang:k,ab:{satz:s},versatz:+(a-SATZ[s]).toFixed(3),dauer:+(e-a).toFixed(3),schleife:true,vol,rein:.2,raus:.25,...o}};
// Stück eines Klangs ab Filmsekunde a, geschnitten ab Stelle von
const stk=(a,k,von,dauer,vol,o={})=>{const s=satz(a);return{klang:k,ab:{satz:s},versatz:+(a-SATZ[s]).toFixed(3),von:+von.toFixed(3),dauer:+dauer.toFixed(3),vol,rein:.05,raus:.08,...o}};
const MO='neu-sternmotor_innen',WI='effekt-wind',BU='alltag-amb_buero',VO='raum-voegel_garten',ME='raum-menge_murmelt',SEE='raum-meer_moewen';
export function tonliste(){return[
  {ende:.015,ab:0},
  // ---- Raumton je Ort, weich ineinander
  bett(0,17.45,MO,.30,{rein:.03}),bett(17.1,19.75,MO,.17,{tempo:.94}),
  bett(6.0,9.3,WI,.20),bett(10.0,11.85,WI,.22),bett(17.1,19.75,WI,.24),
  bett(19.45,29.9,VO,.75,{rein:.3,raus:.3}),
  bett(29.6,32.45,BU,.65),bett(33.45,35.1,BU,.65),bett(32.15,33.65,SEE,.70),bett(34.9,39.5,SEE,.75),
  bett(39.3,43.95,ME,.85,{rein:.12}),bett(43.6,45.1,BU,.5),bett(43.6,45.1,ME,.40),
  bett(44.85,47.6,MO,.26,{rein:.1}),bett(45.6,47.6,WI,.22),
  bett(47.4,49.0,BU,.65),bett(48.8,53.6,BU,.40,{tempo:.9}),bett(53.4,64.3,BU,.65),
  bett(64.1,65.65,BU,.5),bett(64.1,65.65,ME,.40),bett(65.45,66.9,ME,.85,{rein:.1}),bett(66.7,68.5,BU,.65),bett(68.3,71.0,BU,.35),
  bett(70.9,ENDE,MO,.30,{rein:.08,raus:.02}),
  // ---- 0 Stoß, Stoß, Durchbruch, das Benzin zieht zum Loch
  an(.58,'mensch-held_kraft',.24,{von:.30}),an(.62,'effekt-metal',.46),an(1.86,'mensch-held_kraft',.26),an(2.07,'neu-blech_durchstossen',.72),an(2.09,'effekt-metal',.30,{tempo:.8}),
  stk(2.55,'neu-fluessig_gurgelt',.9,1.05,.34,{rein:.15,raus:.2}),an(2.95,'alltag-stoff_jacke',.14),an(3.75,'mensch-aufatmen_mann',.24),
  // ---- 1 Schuhe im Benzin, Tropfen, Schreck
  bett(4.06,5.95,'neu-fluessig_schwappt',.30,{schleife:false,von:.55,rein:.05}),an(4.86,'neu-fluessig_schwappt',.52,{dauer:1.4,raus:.4}),...[4.99,5.13,5.29,5.47,5.69].map((T,i)=>an(T+.10,'effekt-drip',.20,{tempo:[1.2,1.32,1.12,1.26,1.18][i]})),an(5.26,'mensch-erschrecken_mann',.40),
  // ---- 2 ein Tropfen zischt haarscharf vorbei
  an(6.45,'effekt-drip',.40),an(7.17,'effekt-drip',.44,{tempo:.92}),an(7.55,'effekt-swish',.22,{tempo:1.2}),an(7.62,'effekt-hiss',.10,{dauer:.7,raus:.4}),an(8.22,'effekt-drip',.34,{tempo:1.08}),an(8.32,'mensch-erschrecken_mann_3',.30),
  // ---- 3 es gurgelt ab, außen der Strahl
  stk(9.24,'neu-fluessig_gurgelt',.8,1.0,.55,{rein:.04,raus:.12}),an(10.12,'effekt-whoosh_sanft',.24),bett(10.02,11.80,'neu-fluessig_gurgelt',.24,{schleife:false,von:.3,rein:.1,tempo:1.1}),
  // ---- 4 Hand über dem Hebel, Kopfschütteln, Vollgas
  an(12.10,'alltag-stoff_jacke_2',.16),an(12.85,'neu-mann_mhm',.20),an(13.78,'neu-schieberegler',.42),an(13.80,'alltag-ruetteln',.18),stk(13.70,'neu-sternmotor_hoch',1.55,1.05,.62,{rein:.06,raus:.3}),
  // ---- 5 Karte, Finger, Kompass, Achselzucken
  an(14.66,'alltag-papier_leicht',.28),stk(14.95,'alltag-papier_schieben',.05,.7,.20),an(15.75,'neu-kompass_surrt',.40),an(16.45,'alltag-stoff_jacke_3',.20),
  // ---- 6 Wolken, die Zeit rast, er drückt die Nase an die Scheibe
  an(17.75,'effekt-whoosh_sanft',.24,{tempo:.8}),an(18.55,'neu-klaps_stoff',.12),an(18.95,'mensch-aufatmen_mann',.24,{tempo:.92}),
  // ---- 7 Landung mit zwei Hüpfern, Schaf, Frage
  stk(19.58,'neu-flugzeug_landet',3.25,2.0,.60,{rein:.03,raus:.6}),an(19.86,'effekt-thud',.24,{von:.60}),an(20.32,'effekt-thud',.18,{von:.60,tempo:1.1}),an(20.63,'alltag-ruetteln',.14),an(21.80,'alltag-stoff_jacke',.18),
  // ---- 8 Fingerzeig nach unten, Finger auf der Karte, zwei Tipper, umgedreht
  an(23.38,'alltag-stoff_jacke_2',.18),stk(24.25,'alltag-papier_schieben',.02,.75,.30,{raus:.2}),an(25.42,'neu-pinsel_glas',.12),an(25.45,'alltag-ablegen_leicht',.26),an(25.72,'alltag-ablegen_leicht',.22),an(26.10,'alltag-papier_leicht',.42),
  // ---- 9 klopft an den Kompass, die Nadel tanzt
  an(27.27,'neu-pinsel_glas',.40,{dauer:.2}),an(27.55,'neu-pinsel_glas',.36,{tempo:1.05,dauer:.2}),stk(27.28,'neu-kompass_surrt',.55,1.15,.50,{rein:.03}),
  // ---- 10 die drei am Zaun prusten
  an(28.80,'mensch-brueder_lachen',.30,{dauer:1.1,raus:.4}),an(29.02,'mensch-lachen_leise_mann_2',.20),
  // ---- 11 Telegramm
  bett(29.76,32.32,'neu-telegraf_tickt',.42,{von:.22,rein:.03,raus:.15}),stk(30.5,'alltag-papier_schieben',.05,.75,.20),stk(31.35,'alltag-papier_schieben',.05,.75,.20,{tempo:.92}),
  an(32.55,'effekt-paper',.26,{dauer:1.5,raus:.3}),an(33.10,'alltag-papier_leicht',.26),
  // ---- 12 Stempel
  an(33.95,'alltag-stoff_jacke_3',.16),an(34.42,'effekt-stempel',.62),an(34.43,'effekt-thud',.22,{von:.60}),
  // ---- 13 Papierflieger, 14 Horn, Hände hin, Parade
  an(35.45,'effekt-swish',.26),an(36.35,'effekt-whoosh_sanft',.12,{tempo:1.2}),an(37.05,'alltag-papier_leicht',.36),
  an(38.05,'horror-nebelhorn_1',.10,{raus:.8,dauer:3}),an(37.62,'alltag-stoff_wolle',.18,{dauer:1.2,raus:.3}),an(38.72,'mensch-aufatmen_mann',.20),
  an(39.52,'eigene-crew-jubel',.46,{dauer:2.6,raus:.8}),an(39.60,'effekt-applause',.30),an(41.15,'effekt-applause',.22),
  // ---- 15 der Straßenkehrer, 16 die Tasse bleibt stehen
  ...[41.28,41.77].map((T,i)=>an(T,'neu-besen_fegt',.46-.06*i,{tempo:1-.06*i})),an(42.35,'eigene-crew-jubel',.24,{dauer:1.9,raus:.7,tempo:1.05}),an(43.05,'mensch-lachen_leise_mann',.16),
  an(43.89,'alltag-tasse_ab',.20),an(44.12,'effekt-ding',.10,{dauer:.9,raus:.5}),
  // ---- 16b Benzin, Wolken unter ihm
  stk(44.99,'neu-fluessig_gurgelt',.9,.85,.50,{rein:.04,raus:.12}),an(46.00,'effekt-whoosh_sanft',.18),
  // ---- 17 der Papierflieger landet auf dem Tisch
  an(47.81,'alltag-ablegen_leicht',.34),stk(47.82,'alltag-papier_schieben',.30,.35,.30),an(48.40,'mensch-aufatmen_mann',.22),
  // ---- 18 altes Foto wird lebendig, Schraubenzieher, er dreht sich um
  an(48.92,'effekt-shutter',.30),an(49.95,'effekt-whoosh_sanft',.18),...[50.55,51.05].map((T,i)=>an(T,'neu-schieberegler',.24,{tempo:1.2+.1*i})),an(52.50,'effekt-whoosh2',.18),an(52.62,'alltag-stoff_jacke_2',.18),an(52.95,'mensch-lachen_leise_mann_3',.32),
  // ---- 19 er dreht den Kompass
  an(53.92,'neu-pinsel_glas',.18,{dauer:.2}),stk(54.05,'neu-kompass_surrt',.6,1.0,.44,{rein:.03}),
  // ---- 20 Schublade, Akte, Staub
  an(55.66,'alltag-schublade_auf',.44),an(55.97,'alltag-ruetteln',.12,{tempo:1.2}),an(56.75,'alltag-papier_schwer',.38,{von:.2}),an(56.98,'neu-hauch',.18),
  // ---- 21 Deckel auf, Finger fährt New York – Irland
  an(57.75,'alltag-papier_leicht',.40),stk(58.68,'alltag-papier_schieben',.05,.70,.34,{raus:.15}),an(59.36,'alltag-ablegen_leicht',.22),
  // ---- 22 Stempel
  an(60.81,'effekt-stempel',.72),an(60.82,'effekt-thud',.26,{von:.60}),
  // ---- 23 Tank auf den Tisch, zweiter Antrag, Kopfschütteln
  an(61.97,'effekt-metal',.40,{tempo:.72}),an(61.98,'effekt-thud',.28,{von:.60}),an(62.42,'alltag-papier_leicht',.34),an(63.72,'neu-mann_mhm',.26,{tempo:.9}),
  // ---- 24 er liest, schaut hinaus; die Parade
  an(64.35,'alltag-papier_leicht',.22),an(65.10,'mensch-erschrecken_mann_3',.22),an(65.72,'eigene-crew-jubel',.36,{dauer:1.5,raus:.4}),an(66.12,'effekt-plopp',.12,{tempo:1.3}),
  // ---- 25 Antrag unter der Nase, Finger auf den Kompass
  an(66.95,'alltag-papier_leicht',.38),an(67.75,'neu-pinsel_glas',.32,{dauer:.2}),an(67.82,'neu-kompass_surrt',.14,{von:1.0}),
  // ---- 26 Blitzlicht, Uhr
  an(68.69,'alltag-kamera_klick',.42),an(69.57,'alltag-kamera_klick',.42,{tempo:1.05}),bett(70.05,70.98,'alltag-uhr_tickt',.60,{rein:.04,raus:.08}),
  // ---- 27 alles spult zurück bis zum ersten Bild
  an(71.12,'neu-zurueckspulen',.44,{raus:.08})]}
