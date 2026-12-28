// 58 Ton: Zeiten stehen als absolute Filmzeiten, umgerechnet auf den Satz davor
const SATZ=[0.229,2.666,3.43,4.939,7.085,8.522,10.359,12.25,14.433,17.396,19.797,21.252,22.507,23.507,24.453,25.89,28.163,29.273,30.545,31.927,32.91,34.455,39.329,40.402,41.875,42.603,43.875,47.495,49.405,50.914,53.205,54.569,56.043,57.625,59.715,62.789,64.081,65.754,67.117,67.973,68.555,69.664,71.555,72.465,73.792,74.428,75.447];
const PEAK={'neu-laub_rascheln':.34,'horror-schritt_holz_1':.96,'horror-schritt_holz_2':0,'neu-seil_ziehen':1.42,'neu-pinsel_tupft_fell':.02,'effekt-kette':.34,'neu-klaps_stoff':.05,'alltag-stoff_jacke':.68,'alltag-seufzer_mann':.28,'mensch-aufatmen_mann':.26,'mensch-erschrecken_mann':.12,'horror-mast_aechzt_1':2.58,'neu-hebelschalter':.04,'eigene-crew-jubel':.46,'mensch-lachen_leise_mann':.24,'effekt-whoosh_sanft':.54,'effekt-thud':.74,'horror-schluck_tief_1':.3};
const satz=T=>{let i=0;while(i<SATZ.length-1&&SATZ[i+1]<=T)i++;return i};
const an=(T,k,vol,o={})=>{const z=Math.max(0,T-((PEAK[k]||0)-(o.von||0))/(o.tempo||1)),s=satz(z);return{klang:k,ab:{satz:s},versatz:+(z-SATZ[s]).toFixed(3),vol,...o}};
const bett=(a,e,k,vol,o={})=>{const s=satz(a);return{klang:k,ab:{satz:s},versatz:+(a-SATZ[s]).toFixed(3),dauer:+(e-a).toFixed(3),schleife:true,vol,rein:.2,raus:.25,...o}};
const stk=(a,k,von,dauer,vol,o={})=>{const s=satz(a);return{klang:k,ab:{satz:s},versatz:+(a-SATZ[s]).toFixed(3),von,dauer,vol,rein:.05,raus:.08,...o}};
const E=77.515;
export function tonliste(){return[{ende:.015,ab:0},
 // Musik
 stk(0,'musik-verspielt_1',0,21.6,.13,{rein:.01,raus:.9}),stk(21.1,'musik-spannung_1',.08,20.2,.14,{rein:.6,raus:.5}),stk(40.9,'musik-verspielt_1',12,8.8,.12,{rein:.4,raus:.7}),stk(49.2,'musik-spannung_1',4,18.9,.13,{rein:.7,raus:.3}),stk(67.9,'musik-segeln_triumph',12.4,5.3,.14,{rein:.05,raus:.8}),stk(72.5,'musik-verspielt_1',19.6,E-72.5,.13,{rein:.5,raus:.01}),
 // Räume
 bett(0,23.9,'raum-meer_moewen',.85,{rein:.01,raus:.6}),bett(23.4,26.1,'raum-grillen_nacht',.30,{rein:.6,raus:.4}),bett(24.4,26.0,'neu-bugwelle_ruhig',.40,{rein:.4,raus:.3}),bett(24.3,28.62,'neu-schiffsdampfmaschine',.26,{rein:.3,raus:.10}),bett(25.8,47.6,'raum-meer_moewen',.80,{rein:.4,raus:.3}),
 bett(47.35,49.5,'raum-grillen_nacht',.28,{rein:.25,raus:.3}),bett(47.35,67.9,'neu-bugwelle_ruhig',.34,{rein:.3,raus:.6}),bett(47.4,55.98,'neu-schiffsdampfmaschine',.22,{rein:.2,raus:.4}),bett(50.7,60.2,'effekt-wind',.20,{rein:.4,raus:.5}),bett(67.6,E,'raum-meer_moewen',.90,{rein:.4,raus:.01}),bett(69.7,71.9,'neu-schiffsdampfmaschine',.20,{rein:.3,raus:.3}),
 // Szene 0-4
 an(.20,'horror-schritt_holz_1',.34),an(.86,'horror-schritt_holz_1',.40,{tempo:1.05}),an(1.42,'horror-schritt_holz_1',.32),an(.86,'neu-laub_rascheln',.42),an(1.95,'neu-laub_rascheln',.34,{tempo:1.1}),an(2.75,'effekt-whoosh_sanft',.16),an(3.6,'neu-laub_rascheln',.26),
 an(5.66,'effekt-thud',.40),an(5.30,'neu-laub_rascheln',.36),an(6.24,'neu-laub_rascheln',.50,{tempo:1.15}),an(6.24,'neu-klaps_stoff',.34),an(6.66,'mensch-aufatmen_mann',.42),an(7.65,'neu-laub_rascheln',.30,{tempo:1.3}),
 // 6-9 Flieger, Laub, Malen
 stk(10.35,'neu-propeller_fern',.4,2.1,.34,{rein:.35,raus:.4}),an(11.42,'alltag-stoff_jacke',.34),an(12.32,'effekt-whoosh_sanft',.14),an(13.52,'neu-laub_rascheln',.44),an(13.98,'mensch-aufatmen_mann',.36),
 ...[14.52,15.2,15.88,16.56].map((T,i)=>an(T,'neu-pinsel_tupft_fell',.34,{tempo:1+.04*(i%2)})),an(15.35,'alltag-stoff_jacke',.18),an(18.05,'alltag-stoff_jacke',.22),
 // 10-12 Sack
 an(20.0,'alltag-stoff_jacke',.36),stk(20.28,'neu-seil_ziehen',.9,.62,.32),an(21.36,'horror-schritt_holz_1',.32),an(21.78,'horror-schritt_holz_1',.30),an(22.09,'effekt-thud',.26),
 // 13/14
 an(24.42,'effekt-kette',.32),an(25.2,'horror-mast_aechzt_1',.26,{von:1.4,dauer:2.2,raus:.4}),
 // 16-22
 an(28.78,'neu-hebelschalter',.42),stk(29.35,'mensch-herzschlag_laut',.2,3.5,.30,{rein:.2,raus:.2}),stk(30.62,'neu-propeller_fern',.5,5.35,.20,{rein:.9,raus:.5}),an(31.02,'mensch-erschrecken_mann',.36),an(32.06,'alltag-stoff_jacke',.36),an(32.34,'horror-schritt_holz_1',.40,{tempo:1.15}),an(33.21,'neu-klaps_stoff',.50),stk(33.2,'mensch-herzrasen',0,3.0,.28,{rein:.1,raus:.3}),
 stk(35.95,'neu-kaefer_kreist',2.62,2.30,.62,{rein:.35,raus:.02}),an(38.26,'neu-klaps_stoff',.12,{tempo:1.7}),an(39.95,'mensch-aufatmen_mann',.44),
 // 23-26
 stk(40.36,'neu-kaefer_kreist',.4,.55,.26,{raus:.35}),an(41.3,'effekt-whoosh_sanft',.08,{tempo:.8}),an(42.20,'neu-laub_rascheln',.42),an(42.95,'neu-laub_rascheln',.34,{tempo:.85}),an(43.4,'neu-laub_rascheln',.24),an(44.45,'alltag-stoff_jacke',.24),stk(45.28,'neu-ruderboot',.2,2.2,.50,{rein:.04,raus:.2}),an(46.42,'neu-laub_rascheln',.26),
 // 27-33
 an(48.3,'horror-mast_aechzt_1',.22,{von:1.4,dauer:2.0,raus:.4}),an(50.95,'effekt-whoosh_sanft',.12),an(53.35,'neu-laub_rascheln',.28),an(53.9,'neu-laub_rascheln',.24,{tempo:1.2}),an(54.87,'neu-holz_klopf',.22),an(55.23,'neu-holz_klopf',.24),
 bett(56.38,57.3,'raum-grillen_nacht',.22,{rein:.2,raus:.3}),an(57.2,'alltag-seufzer_mann',.34),
 // 34-38
 an(60.42,'mensch-erschrecken_mann',.36),an(60.4,'horror-mast_aechzt_1',.22,{von:1.4,dauer:2.4,raus:.5}),an(61.5,'effekt-trommel',.24),stk(62.6,'mensch-herzrasen',0,3.3,.32,{rein:.15,raus:.3}),an(64.30,'neu-laub_rascheln',.46),an(67.42,'neu-laub_rascheln',.26),
 // 39-46
 an(68.42,'eigene-crew-jubel',.34,{dauer:2.0,raus:.7}),an(68.25,'neu-laub_rascheln',.34),an(68.5,'neu-laub_rascheln',.30),an(69.02,'effekt-thud',.18),an(71.75,'effekt-kette',.32),
 stk(72.50,'neu-seil_ziehen',.9,.5,.28),an(73.4,'alltag-stoff_jacke',.34),an(74.1,'neu-laub_rascheln',.30),an(74.72,'neu-laub_rascheln',.42),an(75.02,'mensch-lachen_leise_mann',.22),an(77.05,'alltag-stoff_jacke',.18)]}
