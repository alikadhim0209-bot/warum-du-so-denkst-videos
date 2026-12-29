// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild. Alle Zeiten kommen aus zeit.js (Wortzeiten), nie feste Filmsekunden
import {wa,we,DAUER} from './zeit.js';
const SPITZ={"alltag-ablegen_leicht": 0.0, "alltag-handy_ablegen": 0.16, "alltag-holzklotz": 0.58, "alltag-knopf_gross": 0.5, "alltag-papier_leicht": 0.36, "alltag-papier_schwer": 1.06, "alltag-schritte_stein": 1.34, "alltag-stoff_jacke": 0.68, "alltag-stoff_jacke_2": 0.7, "alltag-stoff_wolle": 0.76, "alltag-stuhl_rollt": 0.06, "alltag-taste_klick": 0.02, "alltag-treffer_tief": 0.12, "effekt-boing": 0.14, "effekt-ding": 0.0, "effekt-einschlag": 0.42, "effekt-kick": 0.38, "effekt-metal": 0.24, "effekt-plopp": 0.12, "effekt-stempel": 0.0, "effekt-swish": 0.38, "effekt-tada": 0.02, "effekt-trommel": 0.0, "effekt-whoosh2": 0.56, "effekt-whoosh_sanft": 0.54, "effekt-wisch_schnell": 0.2, "eigene-backpfeife": 0.06, "horror-klassentreffen_klapphandy": 1.26, "horror-klassentreffen_kreide_schreibt": 6.02, "horror-klassentreffen_schulklingel": 0.02, "horror-rennen_1": 1.76, "horror-spannung_steigt": 4.4, "horror-stuhl_1": 0.68, "mensch-erschrecken_mann": 0.12, "mensch-klasse_erschrickt": 0.96, "mensch-lachen_leise_frau": 0.5, "mensch-lachen_leise_mann": 0.24, "mensch-lachen_leise_oma": 0.68, "mensch-schnauben_wut": 0.2, "mensch-schnauben_wut_2": 0.26, "neu-besen_fegt": 0.24, "neu-faust_kunststoff": 0.02, "neu-holz_klopf": 0.02, "neu-korb_knarzen": 0.3, "neu-mann_mhm": 0.27, "neu-melder_piep": 0.08, "neu-trippeln_matte": 1.99, "neu-zitrone_rollt": 0.82};
const vor=(q,o)=>SPITZ[q]?(SPITZ[q]-(o.von||0))/(o.tempo||1):0;
const a=(T,klang,vol,o={})=>{const v=T-vor(klang,o);return v>=0?{klang,ab:0,versatz:+v.toFixed(3),vol,...o}:{klang,ab:0,versatz:0,vol,...o,von:+((o.von||0)-v*(o.tempo||1)).toFixed(3)}};
const fl=(klang,von,bis,vol,o={})=>({klang,ab:0,versatz:+von.toFixed(3),...(bis?{bis:+bis.toFixed(3)}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
// Szenenanfänge (gleiche Rechnung wie in den Szenen)
const s1=wa(1,'und')-.02,s2=wa(2)-.10,s3=wa(2,'Nur')-.06,s4=wa(3)-.55,WZ=Math.min(1.95,wa(4)-we(3)-.55),s5=wa(4)-.12-WZ,TK=s5+WZ*.38,TR=s5+WZ*.62,s6=wa(4)-.12,s7=wa(5)-.08,s7b=wa(6)-.04,s7c=wa(7)-.06,s8=wa(8)-.06,s9=wa(10)-.06,s9b=we(10,'schreibt')+.05,s10=wa(11)-.08,s11=wa(11,'Zack')-.06,s12=wa(13)-.10,s13=wa(15)-.10,s14=wa(16)-.10,s15=wa(17)-.08,s16=wa(19)-.10,s17=wa(20)-.08,s18=wa(23)-.10,s19=wa(24)-.10,s20=wa(26)-.04,s20b=wa(26,'wie')-.05,s21=wa(27)-.08,s22=wa(28)-.08,s23=wa(28,'als')-.06,s24=wa(29)-.10,s25=wa(30)-.10,s26=wa(30,'hinter')-.12,s27=wa(30,'Kasten')-.10;
const t1=wa(21)-.06,tk=wa(22)-.10,tk2=we(22)+.18,te=(t1+tk)/2+.12,wurf=wa(28,'Klingelton')+.10,HF=Math.min(wurf+.62,s24-.45),nix=wa(14)-.10;
const lerpT=(x,y,u)=>x+(y-x)*u;
// weicher, tiefer gelegter Piepser: nie schrill
const piep=(T,vol=.05,o={})=>a(T,'neu-melder_piep',vol,{tempo:.55,dauer:.30,raus:.2,...o});
export default [{ende:.015,ab:0},
  // Raumklang je Ort, weich überblendet
  fl('raum-einkaufsstrasse',0,s6+.2,.07,{rein:.01}),fl('raum-voegel_garten',0,s6,.05,{rein:.01}),
  fl('raum-voegel_garten',s6-.1,s7+.05,.03,{tempo:.7}),
  fl('alltag-amb_flur',s7-.1,s13+.1,.13,{rein:.2}),fl('raum-regen_draussen',s13-.2,s14+.15,.17,{rein:.25}),fl('alltag-amb_flur',s14-.1,s15+.05,.13,{rein:.25}),
  fl('raum-einkaufsstrasse',s15-.2,s22+.1,.07),fl('raum-voegel_garten',s15,s22,.05),fl('alltag-amb_flur',s22-.1,s23+.05,.12,{rein:.2,raus:.2}),fl('raum-einkaufsstrasse',s23-.1,null,.07,{rein:.2,raus:.01}),fl('raum-voegel_garten',s23,null,.05,{raus:.01}),
  // Musik: Lücken vor jedem Einschlag
  fl('musik-spiel_energie',.45,s3+.1,.13,{rein:.05,raus:.35}),fl('musik-verspielt_1',s3+.2,s6,.14,{rein:.3}),fl('musik-spannung_1',s6-.1,s7-.05,.13,{raus:.25}),
  fl('musik-verspielt_2',s7+.15,s8+.02,.12,{rein:.25,raus:.05}),fl('musik-verspielt_2',s8+1.55,s11+.02,.13,{von:6,rein:.3,raus:.05}),fl('musik-spannung_2',wa(12)+.1,s13+.05,.13,{rein:.25}),
  fl('musik-verspielt_1',s13,s14+.05,.10,{von:10}),fl('musik-spannung_2',s14,s15+.1,.14,{von:5}),fl('musik-spiel_energie',s15,s17+.05,.13,{von:8,rein:.15,raus:.3}),
  fl('musik-spannung_1',s17+.1,s18-.05,.11,{von:6}),fl('musik-spannung_2',s18+.1,s20-.55,.10,{von:12,raus:.5}),
  fl('musik-spiel_energie',s20+.10,s21+.05,.14,{von:3,rein:.04}),fl('musik-verspielt_2',s21,s22+.05,.13,{von:14}),fl('musik-spiel_energie',s22+.35,s24,.15,{von:12,rein:.05}),fl('musik-spannung_1',s24,DAUER-.32,.12,{von:12,rein:.25,raus:.10}),
  // 0: Faust auf den Knopf, Schleife schließt genau darauf
  a(.02,'neu-faust_kunststoff',.60),a(.04,'effekt-einschlag',.34),a(.04,'alltag-treffer_tief',.38),a(.12,'mensch-erschrecken_mann',.22),a(.30,'alltag-stoff_jacke',.28),a(.95,'alltag-stoff_jacke_2',.18),
  // 1: alle rennen
  a(s1+.02,'effekt-whoosh2',.34),a(s1+1.2,'horror-rennen_1',.42,{raus:.5}),a(s1+.45,'neu-trippeln_matte',.16),a(s1+.85,'effekt-boing',.20),a(s1+1.1,'alltag-stoff_wolle',.20),a(we(1)+.1,'effekt-wisch_schnell',.24),
  // 2: Bock wedelt
  a(wa(2)+.08,'effekt-swish',.28),a(wa(2,'meinem')+.08,'effekt-swish',.26,{tempo:1.1}),a(wa(2,'Laden')+.10,'effekt-wisch_schnell',.26),a(we(2,'Laden')+.12,'mensch-schnauben_wut',.24),
  // 3, 4: Oma Else
  a(s3+.35,'neu-korb_knarzen',.34),a(s3+.55,'effekt-wisch_schnell',.18),a(s3+.85,'effekt-wisch_schnell',.16,{tempo:.9}),a(s3+1.3,'alltag-stoff_wolle',.24),a(s4+.35,'alltag-stoff_wolle',.24),a(wa(3,'merkt')+.05,'mensch-lachen_leise_oma',.26),a(we(3)+.10,'effekt-boing',.12,{tempo:.7}),
  // 5: Besentanz, Kuss, Ausrutscher
  a(s5+.10,'neu-besen_fegt',.40),a(s5+.75,'neu-besen_fegt',.36,{tempo:1.1}),a(TK+.05,'effekt-plopp',.34,{tempo:1.3}),a(TR,'neu-zitrone_rollt',.32),a(TR+.03,'effekt-boing',.26),a(TR+.05,'effekt-swish',.26),a(TR+.35,'neu-holz_klopf',.38),
  // 6: Abend
  a(s6+.9,'alltag-schritte_stein',.24,{tempo:.85,dauer:1.8,raus:.4}),a(wa(4,'zurück')+.10,'alltag-holzklotz',.30),a(wa(4,'Handy')-.05,'horror-klassentreffen_klapphandy',.34,{von:.9,dauer:.6}),a(wa(4,'Kasten'),'alltag-ablegen_leicht',.40),a(we(4)+.10,'alltag-taste_klick',.36),a(wa(4,'Kasten')+1.03,'alltag-handy_ablegen',.44),a(wa(4,'Kasten')+1.25,'mensch-lachen_leise_frau',.30),
  // 7: Schule
  a(s7+.02,'effekt-whoosh2',.30),a(s7+.32,'horror-klassentreffen_schulklingel',.11,{dauer:1.0,raus:.7}),a(s7b+.02,'effekt-swish',.14),a(wa(7),'neu-holz_klopf',.36),a(wa(7,'verboten')+.02,'neu-holz_klopf',.44),
  // 8: alle zucken
  a(s8+.06,'effekt-trommel',.46),a(s8+.07,'effekt-wisch_schnell',.34),a(s8+.30,'mensch-klasse_erschrickt',.34,{dauer:1.7,raus:.5}),a(s8+.34,'alltag-treffer_tief',.30),a(s8+.40,'horror-stuhl_1',.26),...[0,1,2,3,4].map(i=>a(s8+.86+i*.055,'alltag-holzklotz',.14+.02*(i%2),{tempo:1.9+.15*i,dauer:.25})),a(s8+1.60,'effekt-stempel',.26),
  // 9: Lehrer schreibt, Daumen hoch
  a(s9+4.70,'horror-klassentreffen_kreide_schreibt',.42,{von:1.42,dauer:Math.max(.8,s9b-s9),raus:.12}),a(s9b+.72,'effekt-ding',.13,{dauer:.8,raus:.5}),a(s9b+.62,'alltag-stoff_jacke_2',.22),a(s9b+1.0,'mensch-lachen_leise_frau',.18),
  // 10: Eimer
  a(s10+.06,'effekt-metal',.44),a(s10+.06,'alltag-treffer_tief',.40),a(wa(11,'in')-.05+.42,'alltag-handy_ablegen',.44),a(wa(11,'Eimer')+.15+.42,'alltag-handy_ablegen',.46,{tempo:.92}),a(s11-1.0+.42,'alltag-handy_ablegen',.44,{tempo:1.08}),a(s10+.55,'alltag-schritte_stein',.12,{dauer:1.6,raus:.4}),a(s11-.45,'mensch-schnauben_wut_2',.16),
  // 11: zweites Zack, Stuhl kippt, Brille rutscht
  a(s11+.06,'effekt-trommel',.48),a(s11+.07,'effekt-wisch_schnell',.34),a(s11+.28,'mensch-klasse_erschrickt',.34,{dauer:1.3,raus:.4}),a(s11+.72,'horror-stuhl_1',.40),a(s11+.72,'alltag-holzklotz',.44),a(wa(12)+.55,'effekt-boing',.13,{tempo:.7}),a(wa(12)+1.15,'neu-mann_mhm',.26),
  // 12: Suche
  a(s12+.10,'alltag-stuhl_rollt',.32),a(s12+.35,'alltag-stoff_jacke',.24),a(lerpT(s12,nix,.5)+.10,'alltag-papier_schwer',.36),a(nix+.10,'effekt-whoosh_sanft',.20),a(nix+.34,'alltag-stoff_jacke_2',.26),a(nix+1.36,'mensch-lachen_leise_frau',.30),a(nix+1.5,'alltag-schritte_stein',.12,{dauer:1.2,raus:.4}),
  // 13: drei Läden im Regen
  a(s13+.60,'effekt-whoosh_sanft',.20),...[0,1,2].map(i=>a(wa(15,'wirklich')+.35+.42*i,'effekt-wisch_schnell',.18,{tempo:1+.08*i})),a(wa(15,'wirklich')+1.5,'horror-rennen_1',.24,{raus:.5}),a(we(15)-.1,'neu-mann_mhm',.24),
  // 14: Racheplan
  a(s14+.25,'alltag-papier_schwer',.30),a(s14+.45,'alltag-stoff_jacke',.22),a(wa(16,'Rache'),'effekt-trommel',.34),a(wa(16,'Rache')+.45,'mensch-lachen_leise_frau',.24),a(wa(16,'Rache')+.7,'mensch-lachen_leise_mann',.22),
  // 15: Schuhe im Gleichschritt, Unterkiefer
  ...[0,1,2].map(i=>a(s15+.12+i*.42,'alltag-treffer_tief',.24+.03*i)),a(s15+.9,'alltag-schritte_stein',.36,{dauer:1.3,raus:.2}),a(wa(18)+.20,'effekt-boing',.20,{tempo:.75}),
  // 16: Ohrenschützer
  a(wa(19)+.02,'effekt-ding',.16,{dauer:.9,raus:.6}),a(wa(19,'Ohren')+.12,'alltag-stoff_jacke',.40),a(wa(19,'Ohren')+.14,'effekt-stempel',.30),a(wa(19,'Ohren')+1.07,'alltag-stoff_wolle',.30),
  // 17: Knopf mit Finger, Faust, Ellbogen, Stirn
  a(wa(20,'drückt')+.02,'alltag-knopf_gross',.62),a(t1+.20,'neu-faust_kunststoff',.60),a(t1+.20,'alltag-treffer_tief',.30),a(te+.20,'neu-faust_kunststoff',.56,{tempo:.9}),a(te+.20,'alltag-stoff_jacke_2',.26),
  a(tk+.35,'alltag-stoff_jacke_2',.18),a(tk+.62,'mensch-lachen_leise_mann',.16),...[.30,.70,1.10].map((x,i)=>a(tk2+x,'neu-faust_kunststoff',.52,{tempo:.85+.05*i})),...[.30,.70,1.10].map((x,i)=>a(tk2+x+.03,'effekt-boing',.12+.02*i,{tempo:.8+.12*i,dauer:.35,raus:.15})),a(tk2+1.30,'mensch-schnauben_wut_2',.26),
  // 18, 19: lauschen
  a(s18+.10,'neu-holz_klopf',.42),a(s18+.27,'neu-holz_klopf',.44),a(wa(23,'Er')+.15,'alltag-stoff_jacke',.18),
  a(s19+.15,'neu-korb_knarzen',.22),a(s19+.60,'alltag-stoff_jacke_2',.18),a(wa(25)+.25,'effekt-swish',.10),a(wa(25)+.50,'effekt-swish',.09,{tempo:1.1}),a(wa(25)+.60,'neu-mann_mhm',.20),a(wa(25)+1.0,'mensch-lachen_leise_frau',.32),a(wa(25)+1.45,'mensch-lachen_leise_mann',.16),
  // 20: WENDUNG. Anlauf endet genau auf dem ersten Ring
  a(s20+.04,'horror-spannung_steigt',.24,{von:3.34,dauer:1.08,raus:.03}),a(s20+.04,'effekt-einschlag',.44),a(s20+.04,'effekt-kick',.40),a(s20+.10,'effekt-metal',.14),
  ...[0,1,2,3,4,5,6,7].map(i=>piep(s20+.14+i*.26,.055)),a(s20b+.02,'effekt-whoosh2',.24),...[0,1,2,3].map(i=>piep(s20b+.22+i*.26,.045,{tempo:.62})),...[0,1,2].map(i=>a(s20b+.35+i*.38,'effekt-boing',.09,{tempo:1.2+.1*i,dauer:.3,raus:.15})),
  // 21: durch die Ohren
  a(s21+.02,'effekt-swish',.18),...[0,1,2,3,4,5].map(i=>piep(s21+.15+i*.29,.04)),a(wa(27,'Erwachsene')+.25,'alltag-stoff_wolle',.24),a(wa(27,'Erwachsene')+.45,'mensch-lachen_leise_oma',.28),
  // 22: Klasse
  a(s22+.02,'effekt-whoosh2',.24),a(s22+.34,'effekt-trommel',.42),a(s22+.35,'effekt-wisch_schnell',.28),a(s22+.58,'mensch-klasse_erschrickt',.28,{dauer:1.3,raus:.4}),...[0,1,2,3,4].map(i=>piep(s22+.36+i*.13+Math.floor(i/2)*.10,.055,{tempo:.68})),
  // 23: Handys hoch, Ohrenschützer weg, abklatschen
  a(s23+.12,'effekt-swish',.22),...[0,1,2,3,4,5].map(i=>piep(s23+.18+i*.11,.045,{tempo:.55+.04*(i%3)})),a(wurf,'effekt-tada',.24),a(wurf+.02,'effekt-swish',.32),a(wurf+.75,'alltag-stoff_wolle',.24),a(HF,'eigene-backpfeife',.32),a(HF+.15,'mensch-lachen_leise_frau',.26),
  // 24, 25: Zeitung
  a(s24+.45,'alltag-papier_schwer',.44),a(s24+.62,'effekt-swish',.18),a(s24+1.8,'neu-mann_mhm',.22),a(s24+2.1,'mensch-lachen_leise_oma',.22),a(s25+.03,'effekt-stempel',.36),a(s25+.05,'alltag-papier_leicht',.36),a(s25+.25,'effekt-ding',.14,{dauer:.7,raus:.4}),
  // 26, 27: rot, Anlauf, Schnitt auf den Schlag
  a(s26+.10,'effekt-boing',.20,{tempo:1.3}),a(s26+.32,'mensch-schnauben_wut',.40),a(s27+.30,'alltag-stoff_jacke',.22),a(DAUER-.45,'effekt-wisch_schnell',.18),a(DAUER-.07,'effekt-swish',.30,{dauer:.45,raus:.02}),
].filter(q=>!q.klang||q.vol>.001);
