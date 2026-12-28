// Ton: alles aus den Bildzeiten gerechnet. Jeder Klang liegt mit seinem Höhepunkt auf der Filmsekunde T
import {SATZ,ENDE,PEAK} from './zeiten.js';
const satz=T=>{let i=0;while(i<SATZ.length-1&&SATZ[i+1]<=T)i++;return i};
const an=(T,k,vol,o={})=>{const z=Math.max(0,T-((PEAK[k]||0)-(o.von||0))/(o.tempo||1)),s=satz(z);return{klang:k,ab:{satz:s},versatz:+(z-SATZ[s]).toFixed(3),vol,...o}};
const bett=(a,e,k,vol,o={})=>{const s=satz(a);return{klang:k,ab:{satz:s},versatz:+(a-SATZ[s]).toFixed(3),dauer:+(e-a).toFixed(3),schleife:true,vol,rein:.2,raus:.25,...o}};
const stk=(a,k,von,dauer,vol,o={})=>{const s=satz(a);return{klang:k,ab:{satz:s},versatz:+(a-SATZ[s]).toFixed(3),von,dauer,vol,rein:.05,raus:.08,...o}};
const ST='raum-sturmwind',WI='effekt-wind',SI='neu-schnur_sirrt',EI='neu-eisschollen',VO='raum-voegel_garten',ME='raum-menge_murmelt',FL='neu-waesche_flattert',MV='musik-verspielt_1',MS='musik-spannung_1',MT='musik-segeln_triumph';
export function tonliste(){return[
  {ende:.015,ab:0},
  // ---- Musik in vier Teilen, weich ineinander
  bett(0,25.6,MV,.13,{rein:.02,raus:.8}),bett(25.0,37.3,MS,.12,{rein:.8,raus:.35}),bett(37.0,57.5,MV,.12,{rein:.5,raus:.4}),stk(57.25,MT,8.4,10.6,.15,{rein:.12,raus:1.1}),stk(67.2,MV,+(30-(ENDE-67.2)).toFixed(3),+(ENDE-67.2).toFixed(3),.13,{rein:.7,raus:.01}),
  // ---- Raumton je Ort
  bett(0,29.2,ST,.85,{rein:.02,raus:.8}),bett(28.8,37.4,ST,.22,{rein:.6,raus:.3}),bett(37.2,40.9,ST,.45),bett(40.7,43.45,ST,.12),bett(43.2,61.2,ST,.45),bett(71.2,ENDE,ST,.85,{rein:.25,raus:.01}),
  bett(61.0,71.4,VO,.60,{rein:.15,raus:.25}),
  // ---- 0/1 er brüllt, die Schnur singt, die Haspel ächzt
  bett(0,4.4,SI,.20,{rein:.02}),...[.18,.92,1.70,2.95,3.72].map((T,i)=>an(T,FL,.20,{tempo:[1,1.1,.94,1.06,1][i]})),stk(.35,'neu-haspel_knarrt',.9,1.7,.26),stk(3.02,'neu-haspel_knarrt',1.7,1.0,.36),an(3.05,'alltag-stoff_jacke',.16),
  // ---- 2 hinauf über die Schlucht
  stk(4.35,'neu-haspel_surrt',.3,2.5,.34,{raus:.4}),...[4.7,5.35,6.0,6.6].map((T,i)=>an(T,FL,.30-.04*i,{tempo:1+.06*i})),an(5.0,'effekt-whoosh_sanft',.20),
  // ---- 3 Gelächter
  an(8.02,'neu-mann_lacht_tief',.42,{dauer:1.75,raus:.5}),an(8.55,'neu-klaps_stoff',.22),an(8.85,'neu-klaps_stoff',.20),bett(6.9,9.3,SI,.08),
  // ---- 4–8 drüben
  bett(9.2,18.2,ME,.10,{rein:.3}),an(9.75,FL,.18,{tempo:.9}),an(11.75,'alltag-stoff_jacke_2',.18),...[12.35,12.75,13.15].map((T,i)=>an(T,'alltag-muenzen_rasseln',.42-.06*i,{tempo:1+.05*i,dauer:.9,raus:.4})),
  an(14.35,'effekt-glitzer',.12),stk(15.12,'alltag-stift_schreibt',.35,1.15,.55),an(16.72,'effekt-plopp',.10),an(17.1,'horror-schritte_schnee_1',.18,{von:5.5,dauer:.8,raus:.3}),
  // ---- 9/10 das Boot unten, der Zeigefinger, Reue
  bett(18.05,19.75,EI,.20,{von:.4}),bett(18.05,19.75,SI,.07),an(19.75,'alltag-stoff_jacke_3',.24),an(21.05,'alltag-seufzer_mann',.36),
  // ---- 11 drüben, 12 der Drachen steigt wieder, der Ruck
  bett(21.85,25.5,SI,.15),an(22.35,FL,.16,{tempo:.9}),an(24.05,FL,.34,{tempo:.85}),an(24.50,'effekt-whoosh_sanft',.40),an(24.72,FL,.30),stk(24.86,'neu-haspel_knarrt',1.7,.9,.44),an(24.90,'alltag-stoff_jacke',.28),an(25.02,'mensch-erschrecken_mann',.18),
  // ---- 13/14 dunkel, kalt
  bett(25.5,29.6,SI,.12,{raus:.8}),an(26.1,FL,.16,{tempo:.9}),an(26.75,'horror-holz_frost_1',.16,{von:4.0,dauer:1.2,raus:.5}),an(27.95,'mensch-zaehneklappern',.30,{dauer:1.5,raus:.35}),bett(27.4,30.9,'alltag-kerzen_flackern',.06),
  // ---- 15 Mitternacht, der Wind schläft ein
  an(29.35,'effekt-kirchenglocke',.14,{raus:.8,dauer:2.4}),an(30.55,'mensch-aufatmen_mann',.14),
  // ---- 16/17 er sinkt, Jubel
  an(31.7,'effekt-whoosh_sanft',.11,{tempo:.8}),an(32.42,'alltag-stoff_jacke_2',.24),an(32.55,'mensch-held_kraft',.20,{tempo:1.12}),
  // ---- 18/19 scheuern, reißen, plumps
  stk(33.18,'neu-schnur_reisst_fels',.13,1.35,.34,{raus:.1}),stk(34.30,'neu-schnur_reisst_fels',.15,1.12,.42,{raus:.05,tempo:1.08}),an(35.52,'neu-schnur_reisst_fels',.36,{von:1.40,raus:.3,dauer:.9}),an(35.53,'neu-faden_schnappt',.24),an(35.60,'mensch-erschrecken_mann',.17),an(35.92,'effekt-thud',.34,{von:.60}),an(35.95,'horror-rennen_schnee_schwer_1',.30,{von:2.05,dauer:.5,raus:.2}),
  // ---- 20 das ausgefranste Ende
  an(36.85,'mensch-aufatmen_mann',.24,{tempo:.88}),
  // ---- 21/22 Fluss voller Eis, das Boot rührt sich nicht
  bett(37.2,40.95,EI,.27,{von:2.6}),...[39.25,39.60,39.93].map((T,i)=>an(T,'effekt-creak',.21-.03*i,{tempo:1+.08*i})),an(40.35,'mensch-schnauben_wut',.19),
  // ---- 23 acht Striche, Schnarchen
  ...Array.from({length:8},(_,i)=>stk(40.755+.08+i*.2925+.05,'horror-klassentreffen_kreide_schreibt',5.86,.13,.42,{rein:.01,raus:.04})),an(41.55,'effekt-snore',.34,{von:.8,dauer:1.7,raus:.4}),bett(40.75,43.4,'alltag-kerzen_flackern',.16),
  // ---- 24 zurück, der Schal
  bett(43.3,44.6,'neu-ruderboot',.36,{schleife:false,von:.1}),an(43.55,'alltag-stoff_jacke',.22),an(43.85,'alltag-stoff_wolle',.34,{dauer:.9,raus:.3}),
  // ---- 25 aus dem Schnee, geflickt, wieder rüber
  an(44.82,'horror-rennen_schnee_schwer_1',.40,{von:2.0,dauer:.8,raus:.3}),an(45.0,FL,.26,{tempo:1.1}),...[45.95,46.075,46.20,46.32].map((T,i)=>an(T,'effekt-plopp',.07,{tempo:1.5+.08*i})),stk(45.80,'alltag-stoff_wolle',.4,.6,.16),an(46.95,'alltag-stoff_jacke_3',.26),
  // ---- 26 tippt an die Stirn, 27 fährt
  ...[48.42,48.80].map((T,i)=>an(T,'neu-klaps_stoff',.34,{tempo:1.5-.1*i})),bett(49.65,51.05,'neu-ruderboot',.33,{schleife:false,von:.05}),an(50.35,'alltag-seufzer_mann',.18,{tempo:.9}),
  // ---- 28/29 die Schnur zittert und hält
  bett(50.95,54.55,SI,.26,{rein:.08}),an(52.55,FL,.18,{tempo:.9}),an(53.6,'effekt-whoosh_sanft',.22),an(54.12,'neu-faden_schnappt',.30,{tempo:.7}),
  // ---- 30 der Knoten
  an(55.0,'alltag-stoff_wolle',.18,{dauer:.8,raus:.3}),stk(55.45,'neu-seil_ziehen',.9,.7,.18,{raus:.25}),an(56.35,'alltag-stoff_jacke_2',.22),
  // ---- 31–34 ziehen, Seil, Kabel
  an(57.60,'neu-seil_ziehen',.44,{von:.9,dauer:.75,raus:.12}),an(57.55,'mensch-held_kraft',.34),stk(57.97,'neu-seil_ziehen',.2,1.0,.24),an(59.20,'neu-seil_ziehen',.50,{von:.9,dauer:.75,raus:.12,tempo:.92}),an(59.15,'mensch-held_kraft',.38,{tempo:.9}),an(59.72,'effekt-kette',.26),stk(59.62,'horror-turm_eisen_knarrt',.7,1.3,.30,{raus:.4}),an(60.45,'mensch-erschrecken_mann',.26,{tempo:.9}),
  // ---- 35 Bretter klappen vor, Jubel
  ...Array.from({length:14},(_,i)=>an(61.30+i*.105,'effekt-holz_treffer',.20+.012*i,{tempo:1.25-.03*(i%4),dauer:.22,raus:.08})),an(63.05,'eigene-crew-jubel',.34,{dauer:1.9,raus:.8}),bett(62.8,65.6,ME,.45,{rein:.3,raus:.6}),an(63.35,'effekt-thud',.10,{von:.62,tempo:1.3}),
  // ---- 36 Fähre, Huhn
  bett(65.7,69.6,'neu-ruderboot',.32,{schleife:false,von:.1,rein:.5,raus:.6}),an(67.32,'neu-huhn',.42),an(69.32,'neu-huhn',.20,{tempo:1.08}),
  // ---- 37 Seufzer, 38 zurück in den Winter, tief Luft holen
  an(68.78,'alltag-seufzer_mann',.50,{tempo:.92}),an(71.32,'effekt-whoosh_sanft',.26),an(71.86,'mensch-erschrecken_mann',.22,{tempo:.62}),bett(71.3,ENDE,SI,.20,{rein:.2,raus:.01})]}
