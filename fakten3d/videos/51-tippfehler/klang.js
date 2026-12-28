// Ton: alles aus den Bildzeiten gerechnet. Jeder Klang liegt mit seinem Höhepunkt auf der Filmsekunde T
import {tippfolge} from './dinge.js';
const SATZ=[.28,3.373,4.507,5.72,8.6,10.44,13.24,15.8,17.693,20.509,25.88,28.017,30.92];
const S=[0,3.31,5.66,8.54,11.66,13.18,15.74,17.63,20.45,23.46,25.82,27.96,30.86],ENDE=33.79;
const satz=T=>{let i=0;while(i<SATZ.length-1&&SATZ[i+1]<=T)i++;return i};
const PEAK={'alltag-klick_trocken':.16,'alltag-flaeschchen':.08,'alltag-papier_leicht':.36,'alltag-papier_schieben':.5,'effekt-paper':1.24,'alltag-karton_muenzen':.02,'alltag-karton_muenzen_2':.04,'alltag-klebeband':.12,'alltag-stuhl_knarrt':.54,'alltag-stuhl_knarrt_2':.62,'alltag-tuer_auf':.34,'alltag-tuer_zu':.12,'horror-klinke_1':.1,'horror-schritt_absatz_1':.02,'horror-schritt_absatz_2':.1,'mensch-seufzer_frau':.3,'neu-einatmen_schreck_frau':.11,'mensch-lachen_leise_frau':.5,'mensch-lachen_leise_frau_2':.82,'mensch-lachen_leise_frau_3':.72,'effekt-plopp':.12,'effekt-plopp_2':.22,'effekt-swish':.38,'effekt-wisch_schnell':.2,'effekt-whoosh_sanft':.54,'effekt-glitzer':.38,'horror-weinglas_4':.04,'alltag-holzklotz':.58,'effekt-thud':.74,'effekt-hop':.42,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.7,'alltag-stoff_jacke_3':.66,'alltag-stoff_wolle':.76,'neu-besen_fegt':.24,'effekt-kasse':.12,'alltag-atem':.18,'neu-schreibmaschine_taste':0.02,'neu-schreibmaschine_glocke':0,'neu-pinsel_glas':0.02,'neu-papierkugel':0.02,'neu-gaehnen_frau':0.2};
const an=(T,k,vol,o={})=>{const z=Math.max(0,T-(PEAK[k]||0)/(o.tempo||1)),s=satz(z);return{klang:k,ab:{satz:s},versatz:+(z-SATZ[s]).toFixed(3),vol,...o}};
// Fläche von a bis e, läuft in Schleife
const bett=(a,e,k,vol,o={})=>{const s=satz(a);return{klang:k,ab:{satz:s},versatz:+(a-SATZ[s]).toFixed(3),dauer:+(e-a).toFixed(3),schleife:true,vol,rein:.15,raus:.2,...o}};
// Stück eines Klangs ab Filmsekunde a, geschnitten ab Stelle von
const stk=(a,k,von,dauer,vol,o={})=>{const s=satz(a);return{klang:k,ab:{satz:s},versatz:+(a-SATZ[s]).toFixed(3),von:+von.toFixed(3),dauer:+dauer.toFixed(3),vol,rein:.05,raus:.08,...o}};
const TA='neu-schreibmaschine_taste';
const tasten=(s0,folge,vol)=>folge.filter(k=>s0+k.t>=s0-.02).map((k,i)=>an(s0+Math.max(0,k.t),TA,vol*[1,.82,.93,.76,.9][i%5],{tempo:[1,1.06,.96,1.03,.98,1.09][i%6]}));
const schritt=(T,vol,i=0)=>an(T,i%2?'horror-schritt_absatz_2':'horror-schritt_absatz_1',vol,{tempo:[.92,.97,.90,.95][i%4],dauer:.32});
export function tonliste(){const f2=[...tippfolge(-.6,11,9.5,3),...tippfolge(.64,3,9,8)].filter(k=>k.t<=1.0),f8=[...tippfolge(-.4,7,6,5).filter(k=>k.t<.9),...Array.from({length:11},(_,i)=>({t:1.18+i*.098+(i>6?.039:0)}))];
  return[
  // ---- Raumton: Büro, Fenster zur Straße, Küche am Abend, Büro, Küche, Halle, Kanzlei, eigenes Büro
  bett(0,13.35,'alltag-amb_buero',.55,{rein:.04,raus:.35}),bett(15.55,17.8,'alltag-amb_buero',.55,{rein:.2,raus:.25}),bett(20.3,25.95,'alltag-amb_buero',.55,{rein:.2,raus:.25}),bett(27.85,ENDE,'alltag-amb_buero',.55,{rein:.2,raus:.04}),
  bett(8.4,13.3,'raum-einkaufsstrasse',.50,{rein:.25,raus:.25}),bett(13.0,15.8,'alltag-amb_wohnung',.60,{rein:.25,raus:.25}),bett(17.5,20.55,'alltag-amb_wohnung',.60,{rein:.2,raus:.2}),bett(25.7,27.4,'alltag-amb_wohnung',.60,{rein:.2,raus:.2}),
  bett(0,3.4,'neu-schreibmaschine_raum',.10,{rein:.03}),bett(15.7,17.7,'neu-schreibmaschine_raum',.16),bett(23.4,24.7,'neu-schreibmaschine_raum',.08),
  bett(24.6,25.85,'alltag-amb_flur',.35,{rein:.1}),bett(28.0,29.2,'alltag-uhr_tickt',.12),bett(31.9,ENDE,'alltag-uhr_tickt',.10,{raus:.03}),
  // ---- 0 Tupfen, draußen kommen Schritte näher, das Herz
  an(.06,'effekt-plopp',.26),an(.12,'alltag-ablegen_weich',.16),an(.72,'alltag-ablegen_weich',.14,{tempo:1.1}),an(1.52,'neu-pinsel_glas',.10,{dauer:.18}),an(1.98,'alltag-ablegen_weich',.18,{tempo:1.05}),
  an(.95,'alltag-papier_leicht',.12),...[.55,1.05,1.55,2.05,2.55,3.02].map((T,i)=>schritt(T,.10+.055*i,i)),
  bett(1.75,3.35,'horror-herzschlag',.34,{rein:.3,raus:.1}),an(2.45,'alltag-atem',.18,{dauer:.4}),an(2.80,'neu-einatmen_schreck_frau',.46),
  // ---- 1 Brief drüber, Klinke, Tür, Blick ins Gegenlicht, Nicken, Aufatmen
  an(S[1]+.15,'alltag-ablegen_leicht',.34),an(S[1]+.14,'horror-klinke_1',.40),an(S[1]+.40,'alltag-tuer_auf',.42),an(S[1]+.44,'alltag-papier_schieben',.50),
  ...[.42,.72,1.0].map((T,i)=>schritt(S[1]+T,.40,i)),an(S[1]+.98,'alltag-papier_leicht',.46),an(S[1]+1.46,'alltag-stoff_jacke_2',.22,{dauer:.9}),
  ...[1.96,2.26].map((T,i)=>schritt(S[1]+T,.26-.06*i,i+1)),an(S[1]+2.05,'mensch-seufzer_frau',.50),an(S[1]+2.16,'alltag-papier_leicht',.24),
  // ---- 2 Typenhebel, Schreck, Radieren, Papierkugel
  ...tasten(S[2],f2,.50),an(S[2]+1.0,'neu-schreibmaschine_glocke',.22),an(S[2]+1.03,'neu-einatmen_schreck_frau',.36,{tempo:1.05}),
  stk(S[2]+1.42,'neu-radiergummi',0,.52,.52,{rein:.02}),an(S[2]+2.05,'alltag-papier_leicht',.46),an(S[2]+2.36,'effekt-paper',.30,{dauer:1.5,raus:.2}),
  an(S[2]+2.59,'neu-papierkugel',.52),an(S[2]+2.82,'neu-papierkugel',.18,{tempo:1.12}),
  // ---- 3 der Maler am Fenster, sie winkt ab, er zuckt mit den Schultern
  stk(S[3]+.02,'alltag-filzstift',.1,.80,.20,{raus:.15}),an(S[3]+1.50,'alltag-stoff_wolle',.18,{dauer:1.1,raus:.25}),an(S[3]+2.52,'alltag-stoff_jacke',.24),
  // ---- 4 breiter Pinsel drüber, neuer Stern, Geistesblitz
  ...[.16,.27,.38,.48].map((T,i)=>an(S[4]+T,'neu-besen_fegt',.36,{tempo:[1.35,1.45,1.38,1.5][i],dauer:.3})),stk(S[4]+.62,'alltag-filzstift',.1,.42,.26),an(S[4]+1.04,'effekt-glitzer',.34),an(S[4]+1.02,'effekt-ding',.20,{dauer:1.1,raus:.4}),
  // ---- 5 Farbe fließt, Daumen drückt den Abdruck auf
  stk(S[5]+.08,'alltag-einschenken',.32,1.14,.48,{rein:.04,raus:.18}),an(S[5]+1.40,'alltag-flaeschchen',.36),an(S[5]+1.82,'alltag-ablegen_weich',.26),an(S[5]+2.0,'effekt-plopp',.20,{tempo:1.15}),an(S[5]+2.24,'mensch-lachen_leise_frau_3',.20),
  // ---- 6 drei Köpfe, eine Hand
  ...[.05,.31,.55].map((T,i)=>an(S[6]+T,'effekt-plopp_2',.30,{tempo:[.92,1.04,1.16][i]})),an(S[6]+.34,'alltag-stuhl_knarrt_2',.14),an(S[6]+1.30,'alltag-stoff_jacke_3',.20),an(S[6]+1.40,'alltag-flaeschchen',.50),
  // ---- 7 Schild, Packen, Einnicken, Abfüllen
  an(S[7]+.06,'alltag-holzklotz',.34),...[.43,.90,1.38,1.86,2.33].map((T,i)=>an(S[7]+T,'alltag-flaeschchen',[.26,.34,.30,.24,.24][i],{tempo:[1,1.08,.95,1.04,1.1][i]})),an(S[7]+.74,'alltag-karton_muenzen',.18),
  stk(S[7]+.86,'effekt-snore',1.35,.70,.22,{rein:.12,raus:.12}),an(S[7]+1.58,'neu-einatmen_schreck_frau',.24,{tempo:1.1}),stk(S[7]+1.70,'alltag-einschenken',.32,1.18,.40,{rein:.03,raus:.15}),
  // ---- 8 müdes Tippen, der Firmenname, Klingel, Gähnen
  ...tasten(S[8],f8,.52),an(S[8]+2.30,'neu-schreibmaschine_glocke',.36),an(S[8]+2.32,'neu-gaehnen_frau',.40,{dauer:.95,raus:.25}),
  // ---- 9 der Finger auf dem Namen, dann mit Karton durch die Glastür
  an(S[9]+.10,'alltag-papier_leicht',.44),...[.42,.733,1.045].map((T,i)=>an(S[9]+T,'alltag-karton_muenzen_2',.30-.04*i,{tempo:1.1,dauer:.2})),an(S[9]+.30,'neu-einatmen_schreck_frau',.44),
  ...[1.30,1.72,2.14].map((T,i)=>schritt(S[9]+T,.38,i)),...[1.28,1.42,1.63,1.78,1.98,2.15,2.28].map((T,i)=>an(S[9]+T,'horror-weinglas_4',[.16,.10,.15,.09,.14,.10,.07][i],{tempo:[1.45,1.6,1.38,1.52,1.42,1.65,1.5][i]})),an(S[9]+2.25,'alltag-tuer_zu',.52),
  // ---- 10 Karton landet, Etikett, die Reihe wächst, Laufband
  an(S[10]+.13,'alltag-holzklotz',.40,{tempo:.9}),an(S[10]+.13,'effekt-thud',.18),...[.15,.21,.29].map((T,i)=>an(S[10]+T,'horror-weinglas_4',.16-.03*i,{tempo:[1.4,1.55,1.48][i]})),an(S[10]+.52,'alltag-stoff_wolle',.14,{dauer:.9}),
  an(S[10]+.90,'alltag-klebeband',.30),...[1.13,1.20,1.27,1.34].map((T,i)=>an(S[10]+T,'alltag-flaeschchen',.34,{tempo:1+.07*i})),an(S[10]+1.46,'effekt-wisch_schnell',.22),bett(S[10]+1.42,S[11]+.06,'neu-laufband_flaeschchen',.42,{rein:.06,raus:.1}),
  // ---- 11 Unterschrift, die Summe, Freude am Tisch
  an(S[11]+.12,'alltag-papier_schieben',.20),stk(S[11]+.45,'alltag-stift_schreibt',.05,1.20,.42,{rein:.03}),an(S[11]+1.24,'effekt-kasse',.20,{dauer:1.3,raus:.5}),an(S[11]+2.05,'effekt-glitzer',.16),stk(S[11]+2.25,'effekt-applause',.4,.85,.12,{rein:.2,raus:.2}),an(S[11]+2.50,'mensch-lachen_leise_frau',.30),
  // ---- 12 Finger am Rahmen, Zwinkern, der nächste Fehler, wieder kommen Schritte
  an(S[12]+.06,'horror-weinglas_4',.14,{tempo:.8}),an(S[12]+.66,'effekt-ding',.24,{dauer:.8,raus:.3}),an(S[12]+1.16,'neu-einatmen_schreck_frau',.30),an(S[12]+1.40,'alltag-flaeschchen',.40),an(S[12]+1.62,'neu-pinsel_glas',.34),an(S[12]+1.72,'mensch-lachen_leise_frau_2',.22),
  an(S[12]+1.93,'alltag-ablegen_leicht',.20),...[1.95,2.43,2.88].map((T,i)=>schritt(S[12]+T,.16+.05*i,i)),an(S[12]+2.43,'alltag-ablegen_weich',.20),bett(S[12]+2.2,ENDE,'horror-herzschlag',.24,{rein:.2,raus:.03})]}
