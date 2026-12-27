// Ton: alles aus den Bildzeiten gerechnet. Jeder Klang liegt mit seinem Höhepunkt auf der Filmsekunde T
const SATZ=[.2,4.52,7.064,7.8,9.0,11.36,17.84,21.32,24.52,27.8,30.52,31.46,34.154];
const satz=T=>{let i=0;while(i<SATZ.length-1&&SATZ[i+1]<=T)i++;return i};
const PEAK={'effekt-whoosh_sanft':.54,'effekt-wisch_schnell':.2,'effekt-swish':.38,'effekt-whoosh2':.56,'alltag-holzklotz':.58,'effekt-hop':.42,'effekt-plopp':.12,'effekt-plopp_2':.22,'horror-stuhl_ruecken_1':.62,'alltag-stuhl_knarrt':.54,'alltag-stuhl_knarrt_2':.62,'mensch-erschrecken_mann':.12,'mensch-seufzer_frau':.3,'mensch-lachen_leise_frau_2':.82,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.7,'alltag-stoff_jacke_3':.66,'alltag-stoff_wolle':.76,'alltag-papier_leicht':.36,'effekt-creak':.54,'effekt-thud':.74,'effekt-munch':.58,'horror-biss_knacken_3':.36,'horror-weinglas_4':.04,'horror-schritt_absatz_1':.02,'horror-schritt_absatz_2':.1,'alltag-bauch_knurren':.22,'neu-husten_kurz':.08,'neu-besen_fegt':.22};
const an=(T,k,vol,o={})=>{const z=Math.max(0,T-(PEAK[k]||0)/(o.tempo||1)),s=satz(z);return{klang:k,ab:{satz:s},versatz:+(z-SATZ[s]).toFixed(3),vol,...o}};
// Fläche von a bis e, läuft in Schleife
const bett=(a,e,k,vol,o={})=>{const s=satz(a);return{klang:k,ab:{satz:s},versatz:+(a-SATZ[s]).toFixed(3),dauer:+(e-a).toFixed(3),schleife:true,vol,rein:.15,raus:.2,...o}};
// Stück eines Klangs ab Filmsekunde a, geschnitten ab Stelle von (nach tempo)
const stk=(a,k,von,dauer,vol,o={})=>{const s=satz(a);return{klang:k,ab:{satz:s},versatz:+(a-SATZ[s]).toFixed(3),von:+von.toFixed(3),dauer:+dauer.toFixed(3),vol,rein:.05,raus:.07,...o}};
// Klang läuft ab z durch, seine Lautstärke folgt der Stimme: unter den Worten leise, in den Pausen laut. teile=[[von,bis,vol],…] in Filmsekunden
const duck=(z,k,teile,o={})=>teile.map(([a,e,vol],i)=>stk(a,k,a-z,e-a+(i<teile.length-1?.06:0),vol,o));
// Schritte der Lehrerin aus demselben Weg, der ihre Füße bewegt
const tritte=(von,weg,a,e,vol,skala)=>{const R=[],ph=t=>Math.floor(weg(t)*.6/.56/skala*2+1e-6);let n=0;for(let t=a+.01;t<e;t+=.01)if(ph(t)>ph(t-.01)){R.push(an(von+t,n%2?'horror-schritt_absatz_2':'horror-schritt_absatz_1',vol*(n%3===1?.85:1),{tempo:[1,.95,1.06,.98][n%4],dauer:.3}));n++}return R};
export function tonliste(VON,LX,skala){
  const w8=t=>{const u=Math.max(0,1.16-t);return 3.32*.56/.6*skala-(u>.3?.98*(u-.15):.98*u*u/.6)},w9=t=>Math.max(0,t-.45)*.78;
  return[
  // ---- Raumton: Klassenzimmer, Magen, Klassenzimmer, Magen, Klassenzimmer
  bett(0,9.6,'alltag-amb_wohnung',.55,{rein:.05,raus:.35}),bett(21.15,27.85,'alltag-amb_wohnung',.55,{rein:.2,raus:.25}),bett(30.4,36.19,'alltag-amb_wohnung',.55,{rein:.2,raus:.05}),
  bett(9.25,21.4,'neu-magen_raum',.20,{rein:.35,raus:.25}),bett(27.65,30.55,'neu-magen_raum',.20,{rein:.2,raus:.15}),
  bett(21.2,23.0,'alltag-uhr_tickt',.10),bett(22.9,24.5,'alltag-uhr_tickt',.05),bett(24.4,27.8,'alltag-uhr_tickt',.10),bett(30.4,32.7,'alltag-uhr_tickt',.26,{rein:.05}),bett(0,2.9,'alltag-uhr_tickt',.12,{rein:.02}),
  // ---- Stifte: schreiben nur, solange die Köpfe unten sind
  bett(0,3.35,'horror-stift_schreibt_1',.15,{von:.8,rein:.03,raus:.3}),bett(4.46,6.0,'horror-stift_schreibt_2',.18,{von:.3}),bett(7.3,9.2,'horror-stift_schreibt_1',.15,{von:4}),bett(21.3,23.0,'horror-stift_schreibt_1',.15,{von:2}),bett(22.9,24.3,'horror-stift_schreibt_1',.07,{von:3.6}),bett(24.5,27.6,'horror-stift_schreibt_1',.15,{von:5.5}),bett(30.5,31.6,'horror-stift_schreibt_2',.14,{von:.3}),bett(35.85,36.19,'horror-stift_schreibt_1',.2,{von:.8,raus:.03}),
  // ---- 0/1 Knurren, das Wasserglas zittert mit
  ...duck(0,'neu-knurren_hell',[[0,.20,.85],[.20,1.30,.15]],{rein:.01}),stk(1.62,'neu-knurren_hell',.08,.40,.62,{raus:.14}),an(.12,'horror-weinglas_4',.10,{tempo:1.3}),an(.9,'horror-weinglas_4',.07,{tempo:1.2}),
  ...tritte(0,t=>LX(t)+1.02,0,2.98,.12,skala),
  ...duck(2.70,'neu-knurren_hell',[[2.74,2.95,.85],[2.95,4.12,.23],[4.12,4.50,.85]],{tempo:.94}),an(3.0,'horror-weinglas_4',.12,{tempo:1.25}),
  an(3.25,'alltag-stoff_jacke_2',.16),an(3.55,'alltag-stuhl_knarrt_2',.14),an(3.8,'alltag-stoff_jacke_3',.13),
  // ---- 2 Husten, dann lauter, der Nachbar rutscht weg
  an(4.50,'alltag-stoff_wolle',.2,{dauer:1}),an(4.70,'neu-husten_kurz',.75),an(5.08,'neu-husten_kurz',.62,{tempo:1.06}),an(5.38,'neu-husten_kurz',.5,{tempo:.95}),
  ...duck(5.48,'neu-knurren_laut',[[5.58,5.70,.55],[5.70,6.56,.30],[6.56,7.06,1.1]]),an(5.82,'horror-weinglas_4',.16,{tempo:1.2}),an(6.02,'horror-weinglas_4',.12,{tempo:1.35}),
  an(6.12,'effekt-wisch_schnell',.28),an(6.24,'mensch-erschrecken_mann',.3),an(6.40,'horror-stuhl_ruecken_1',.42),an(6.76,'horror-stuhl_ruecken_1',.3,{tempo:1.12}),
  // ---- 3 offene Hand, dann durch die Maschen hinein
  an(7.78,'alltag-stoff_jacke_2',.18),an(9.0,'alltag-stoff_jacke',.14),an(9.42,'effekt-whoosh_sanft',.42),
  // ---- 4 Besen rutscht herein, klopft zweimal
  an(10.36,'effekt-swish',.34),an(10.72,'alltag-holzklotz',.42),an(11.00,'alltag-holzklotz',.42,{tempo:1.06}),
  // ---- 5 drei Fegezüge, Welle rollt an, Sprung
  an(11.70,'neu-besen_fegt',.42),an(12.23,'neu-besen_fegt',.42,{tempo:1.05}),an(12.76,'neu-besen_fegt',.42,{tempo:.96}),
  an(14.45,'effekt-whoosh_sanft',.50,{tempo:.55}),bett(13.55,15.3,'neu-blubbern_darm',.20,{von:.4,rein:.5,raus:.4}),an(14.30,'effekt-hop',.34),
  // ---- 6 schieben, Luft und Krümel blubbern zum Ausgang
  ...[0,1,2].map(k=>an(14.84+k*.546,'neu-besen_fegt',.34-.05*k,{tempo:[1.1,1.15,1.08,1.12][k]})),
  bett(15.9,17.40,'neu-blubbern_darm',.22,{rein:.4,raus:.15}),bett(17.30,18.1,'neu-blubbern_darm',.60,{von:1.4,rein:.2,raus:.4}),an(17.0,'effekt-whoosh_sanft',.32,{tempo:.8}),
  // ---- 7 Blase platzt, es hallt
  an(18.64,'effekt-plopp',.42),an(18.68,'neu-knurren_hall',.68,{raus:.5}),an(18.95,'alltag-holzklotz',.16),an(20.48,'neu-knurren_hall',.50,{tempo:1.05,dauer:1.15,raus:.5}),an(20.79,'alltag-holzklotz',.10),
  // ---- 8 Schritte, Halt, Bauch gluckst weiter
  ...tritte(VON[8],w8,0,1.2,.5,skala),an(22.50,'horror-schritt_absatz_1',.42,{tempo:.96,dauer:.3}),an(21.75,'alltag-bauch_knurren',.24,{tempo:1.05}),stk(22.85,'mensch-herzschlag_laut',.2,1.2,.30,{rein:.2}),stk(24.0,'mensch-herzschlag_laut',1.35,.50,.95,{raus:.12}),an(22.95,'effekt-whoosh_sanft',.16),an(23.45,'alltag-bauch_knurren',.28,{tempo:.95}),
  // ---- 9 sie geht weiter, der Keks
  an(24.55,'alltag-stoff_jacke',.16),...tritte(VON[9],w9,.45,3.2,.20,skala),an(25.75,'alltag-stoff_wolle',.16,{dauer:1.2,raus:.3}),stk(24.98,'alltag-papier_schieben',0,.5,.20),an(25.42,'alltag-papier_leicht',.26),an(25.56,'alltag-ablegen_leicht',.20),an(26.75,'alltag-keks_bricht',.20),stk(27.36,'effekt-munch',.5,.42,.28,{rein:.02,raus:.1}),
  // ---- 10 Kekskrümel fallen, der Besen macht Feierabend
  ...[[28.46,1],[28.70,1.1],[28.92,1.18],[29.10,1.25]].flatMap(([t,p])=>[an(t,'effekt-plopp_2',.22,{tempo:p}),an(t,'alltag-keks_bricht',.14,{tempo:p})]),
  an(29.16,'alltag-holzklotz',.22,{tempo:.95}),an(29.78,'effekt-creak',.22,{tempo:.9}),an(30.03,'alltag-holzklotz',.36,{tempo:.9}),an(30.03,'effekt-thud',.14),
  // ---- 11 Stille, Ausatmen, dann das ganz große Knurren
  an(31.12,'mensch-seufzer_frau',.17,{tempo:.82,dauer:.75,rein:.12,raus:.3}),...duck(31.08,'neu-knurren_tief',[[31.50,31.76,.80],[31.76,32.75,.42]],{rein:.03}),...duck(32.25,'neu-knurren_tief',[[32.55,33.50,.55]],{tempo:.9,rein:.25}),an(31.62,'horror-weinglas_4',.16,{tempo:1.2}),an(31.95,'horror-weinglas_4',.12,{tempo:1.3}),
  an(32.55,'alltag-stoff_wolle',.18,{dauer:1.2}),an(32.76,'alltag-stoff_jacke',.2),an(32.96,'alltag-stuhl_knarrt',.18),an(33.10,'alltag-stoff_jacke_3',.18),
  // ---- 12 die Lehrerin
  stk(33.52,'neu-knurren_tief',.58,.46,1.15,{rein:.08,raus:.12}),...duck(33.31,'neu-knurren_tief',[[33.92,34.16,.50],[34.16,35.30,.60]]),an(34.80,'alltag-stoff_wolle',.14,{dauer:1}),an(35.25,'mensch-lachen_leise_frau_2',.22),an(35.75,'effekt-wisch_schnell',.34)]}
