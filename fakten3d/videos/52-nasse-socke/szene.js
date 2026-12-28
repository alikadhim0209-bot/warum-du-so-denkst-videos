import {auftakt,stunde,nachbar,wolke,hauchen,trocken,platsch,wirklichNass} from './garten.js';
import {fingerszene,fuehler} from './haut.js';
import {versuch,nurKalt} from './labor.js';
import {gehirnszene} from './gehirnbuero.js';
// ---------- Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild (t = Szenenzeit)
const FILM=[auftakt,stunde,nachbar,wolke,fingerszene,fuehler,gehirnszene,versuch,nurKalt,hauchen,trocken,platsch,wirklichNass];
const SPITZ={'effekt-thud':.74,'effekt-plopp':.12,'effekt-plopp_2':.22,'effekt-drip':.3,'effekt-stempel':0,'effekt-squeak':0,'effekt-creak':.54,'effekt-splash':.86,'effekt-wasser_platsch':.42,'effekt-sturzpfeifen':.22,'effekt-flap':1.12,'effekt-glitzer':.38,'effekt-boing':.14,'effekt-swish':.38,'effekt-whoosh_sanft':.54,'effekt-whoosh2':.56,'effekt-wisch_schnell':.2,'effekt-paper':1.24,'effekt-ding':0,'horror-stoff':1.98,'alltag-wassertropfen':0,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-stoff_jacke_3':.66,'alltag-stoff_wolle':.76,'mensch-seufzer_frau':.3,'mensch-lachen_leise_frau':.5,'mensch-lachen_leise_frau_2':.82,'mensch-lachen_leise_mann':.24,'mensch-aufatmen_mann':.26,'neu-einatmen_schreck_frau':.11,'neu-klaps_stoff':.05,'neu-korb_knarzen':.3,'neu-stoff_auswringen':0.12,'neu-mann_mhm':0.02,'neu-waesche_flattert':0.16,'neu-frau_hm':0.02,'neu-metall_wischen':0.19,'neu-hauch':0.04,'neu-schritte_nass':0.02};
const k=(i,klang,t,vol,o={})=>{const {versatz=0,...ab}=FILM[i].ab;return{klang,ab,versatz:+Math.max(versatz-.06+t-(SPITZ[klang]||0)/(o.tempo||1),i?-99:-.14).toFixed(3),vol,...o}};
const raum=(klang,ab,versatz,bis,vol,o={})=>({klang,ab,versatz,...(bis?{bis}:{}),schleife:true,vol,rein:.3,raus:.35,...o});
const ton=[
  // Raumklang: Garten, dann Wind, im Körper dumpf, Labor ruhig, Sturm vor dem Regen, Regen
  raum('raum-voegel_garten',{satz:0},-.14,{satz:5},.42,{rein:.08}),raum('raum-sturmwind',{satz:3},-.2,{satz:7},.20,{rein:.9}),raum('neu-magen_raum',{satz:7,wort:'nicht'},0,{satz:12},.26),raum('alltag-amb_buero',{satz:12},-.25,{satz:13},.42),raum('raum-sturmwind',{satz:13},-.3,{satz:16},.32),raum('raum-regen_offen',{satz:16},.05,null,.62,{rein:.5,raus:.55}),
  // 0 Socke an der Wange
  k(0,'neu-klaps_stoff',.10,.42),k(0,'effekt-plopp',.05,.50),k(0,'alltag-stoff_wolle',.75,.30),k(0,'effekt-whoosh_sanft',1.45,.24),k(0,'effekt-plopp_2',2.24,.34),k(0,'mensch-seufzer_frau',3.25,.42),k(0,'neu-klaps_stoff',3.42,.34),k(0,'alltag-wassertropfen',2.7,.20,{dauer:1.2,raus:.3}),
  // 1 Zeitraffer
  k(1,'effekt-whoosh_sanft',.16,.26),k(1,'neu-stoff_auswringen',.80,.44),k(1,'effekt-drip',1.18,.36),k(1,'effekt-plopp',.94,.40),k(1,'effekt-whoosh2',1.15,.26),k(1,'neu-stoff_auswringen',1.62,.40,{tempo:1.08}),k(1,'effekt-plopp',1.74,.44,{tempo:.94}),k(1,'effekt-drip',2.02,.20),k(1,'effekt-whoosh2',2.16,.26),k(1,'neu-klaps_stoff',2.60,.42),k(1,'effekt-plopp',2.70,.54,{tempo:.86}),
  // 2 Nachbar
  k(2,'alltag-stoff_jacke',.42,.28),k(2,'effekt-creak',.62,.16),k(2,'alltag-stoff_wolle',.86,.36),k(2,'neu-mann_mhm',1.30,.40),k(2,'alltag-stoff_jacke_2',1.86,.26),k(2,'effekt-ding',1.98,.20,{raus:.4,dauer:.9}),
  // 3 Wolke und Streit
  k(3,'neu-waesche_flattert',.55,.40),k(3,'effekt-whoosh2',.55,.28),{klang:'effekt-dunkles_grollen',ab:{satz:5,wort:'regnet'},versatz:-.05,von:6.6,dauer:2.2,vol:.42,rein:.12,raus:.8},k(3,'alltag-stoff_jacke_3',1.62,.26),k(3,'effekt-whoosh_sanft',2.55,.26),
  // 4 bis 6 Innenwelt
  k(4,'effekt-whoosh_sanft',.95,.30,{tempo:.8}),k(4,'effekt-swish',1.62,.26),
  k(5,'effekt-glitzer',.86,.40),k(5,'effekt-squeak',1.46,.34),k(5,'effekt-boing',1.50,.30),k(5,'effekt-whoosh_sanft',2.40,.24),k(5,'effekt-creak',3.02,.30),{klang:'effekt-dunkles_grollen',ab:{satz:8,wort:'keinen'},versatz:-.05,von:6.9,dauer:1.5,vol:.16,rein:.3,raus:.8},
  k(6,'effekt-whoosh2',.42,.40),k(6,'effekt-wisch_schnell',.92,.30),k(6,'effekt-paper',1.12,.30,{dauer:1.5}),k(6,'neu-frau_hm',1.98,.34),k(6,'effekt-stempel',2.75,.72),k(6,'effekt-plopp',2.94,.48),{klang:'effekt-dunkles_grollen',ab:{satz:11,wort:'wohl'},versatz:.1,von:6.9,dauer:1.4,vol:.14,rein:.3,raus:.7},
  // 7 und 8 Versuch
  k(7,'neu-metall_wischen',.38,.46),k(7,'effekt-thud',1.26,.24,{tempo:1.5}),k(7,'effekt-plopp',2.24,.50),k(7,'alltag-stoff_jacke_3',2.62,.18),
  k(8,'alltag-stoff_jacke_2',.26,.26),k(8,'effekt-plopp_2',.96,.46),k(8,'effekt-glitzer',1.02,.20),k(8,'mensch-lachen_leise_frau',1.42,.26),
  // 9 und 10 Hauchen, trocken
  k(9,'neu-hauch',.32,.60),k(9,'alltag-stoff_jacke',1.40,.22),k(9,'alltag-stoff_wolle',1.72,.38),k(9,'neu-klaps_stoff',2.32,.32),
  k(10,'effekt-plopp_2',.13,.46),k(10,'effekt-swish',.32,.30),k(10,'mensch-lachen_leise_frau_2',.80,.34),k(10,'mensch-lachen_leise_mann',1.40,.26),
  // 11 Korb und Platsch
  k(11,'alltag-stoff_jacke',.55,.24),k(11,'neu-korb_knarzen',1.28,.46),k(11,'effekt-sturzpfeifen',1.72,.24),k(11,'effekt-wasser_platsch',2.02,.85),k(11,'neu-einatmen_schreck_frau',2.18,.48),
  // 12 wirklich nass: Regen klingt aus, Tropfen ploppt wie in Bild 0
  k(12,'neu-schritte_nass',.40,.36),k(12,'effekt-drip',1.30,.30),k(12,'effekt-drip',1.78,.26,{tempo:1.1}),k(12,'effekt-plopp',2.24,.48)
];
export default{stimmung:'lustig',musik:'musik-verspielt_1',szenen:FILM,ton};
