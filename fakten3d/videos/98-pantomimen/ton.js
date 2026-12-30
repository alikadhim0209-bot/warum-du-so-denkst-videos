// Klänge: alle an Sätzen und Wörtern verankert, Höhepunkt genau auf dem Bild
import {luecke} from './platz.js';
const SPITZ={'effekt-hop':.42,'effekt-swish':.38,'effekt-splash':.86,'effekt-boing':.14,'effekt-ding':0,'effekt-splat':.04,'effekt-whoosh_sanft':.54,'effekt-honk':.20,'effekt-skid':.50,'effekt-squeak':0,'effekt-plopp':.12,'effekt-creak':.54,'effekt-thud':.74,'effekt-tada':.02,'effekt-trommel':0,'effekt-einschlag':.42,'effekt-applause':.72,'effekt-muenze_hell':.02,'alltag-schloss_klick':.20,'alltag-papier_leicht':.36,'alltag-papier_schwer':1.06,'alltag-schritte_stein':.08,'alltag-stoff_jacke':.68,'neu-papierkugel':.05,'neu-klettverschluss':.40,'neu-klaps_stoff':.05,'neu-frau_prustet_los':.83,'neu-trommelwirbel_stopp':2.33,'neu-autohupe_kurz':.09,'neu-mann_lacht_tief':.76,'neu-mann_pfeift_unschuldig':.44,'neu-schritte_nass':.04,'neu-seil_ziehen':.19,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'mensch-lachen_leise_mann':.24,'mensch-lachen_leise_mann_2':.76,'mensch-schnauben_wut':.20,'mensch-brueder_lachen':.46,'mensch-aufatmen_mann':.26,'horror-spannung_steigt':4.40,'alltag-seufzer_mann':.28,'alltag-tasse_ab':0,'neu-trippeln_matte':.12};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>{const v=+(d-(SPITZ[klang]-(o.von||0))/(o.tempo||1)).toFixed(3);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...(ab+v<0?{von:+((-(ab+v))*(o.tempo||1)).toFixed(3)}:{}),...o}:{klang,ab,versatz:v,vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:+d.toFixed(3),...(bis!=null?{bis}:{}),schleife:true,vol,rein:.12,raus:.25,...o});
// Szenenanfänge in den Lücken, gleich wie in den Szenenlisten
const V0=.06,S6=luecke([6,'auch'],[7,'Wer'],.40)-V0,S11=luecke([11,'nach'],[12,'Kein'],.06)-V0,S12=luecke([11,'nach'],[12,'Kein'],.33)-V0,S14=luecke([14,'Autos'],[15,'Dem'],.04)-V0,S17=luecke([17,'Strafe'],[18,'Nächster'],.05)-V0,S18=luecke([17,'Strafe'],[18,'Nächster'],.50)-V0,S21=luecke([21,'er'],[22,'Wer'],.46)-V0;
const rot=A(1),spr=A(2),und=A(3),sch=A(3,'Schatten'),ges=A(4,'Gesicht'),dre=A(5,'dreht'),der=A(6),auch=A(6,'auch'),wer=A(7),das=A(7,'das'),str=A(8,'Strafzettel'),lac=A(8,'lacht'),mat=A(8,'Mateo'),nur=A(8,'nur'),aber=A(9),schr=A(9,'schreibt'),sag=A(10,'sagt'),wort=A(10,'Wort'),nach=A(11),ihn=A(11,'ihn'),kein=A(12),bog=A(13),ver=A(13,'Verkehrspolizisten'),dur=A(13,'durch'),pan=A(13,'Pantomimen'),aut=A(14),dem=A(15),pei=A(15,'peinlich'),bue=A(16),aus=A(17),sta=A(17,'stärker'),mor=A(18),rt=A(19),kei=A(20),spg=A(21),er=A(21,'er'),ste=A(22),unt=A(22,'unter'),pol=A(23,'Polizist'),den=A(23,'Mateo'),ausg=A(23,'ausgelacht'),end=A(24),spi=A(24,'springt'),sel=A(24,'selbst');
export default [{ende:.015,ab:0},
// ---- Raumklang: Straße an Tag 1, stiller Morgen an Tag 2
fl('raum-einkaufsstrasse',0,0,mor,.16,{rein:.01,raus:.3}),fl('raum-voegel_garten',mor,-.05,end,.14,{raus:.2}),fl('neu-ampel_ticken',rot,-.05,und,.12,{rein:.02}),fl('neu-ampel_ticken',mor,.0,ste,.12,{rein:.1}),fl('raum-einkaufsstrasse',end,-.05,null,.16,{raus:.02}),fl('raum-menge_murmelt',bog,-.05,aut,.09),
// ---- Musik: hüpft mit Mateo, bricht ab, wenn er erschrickt; Tanz; Spannung bis zur Mütze
{klang:'musik-verspielt_1',ab:0,bis:sch,schleife:true,vol:.12,raus:.05},fl('musik-verspielt_2',dre,.0,wer,.10,{rein:.05,raus:.10}),fl('musik-verspielt_1',str,.35,nach,.09,{rein:.3,raus:.3}),fl('musik-verspielt_2',nach,.0,bog,.10,{rein:.2,raus:.2}),fl('musik-verspielt_1',bog,.05,pei,.10,{rein:.1,raus:.1}),fl('musik-warm_1',bue,-.10,mor,.11,{rein:.2,raus:.1,bis:aus}),fl('musik-verspielt_2',sta,.08,mor,.09,{rein:.05,raus:.05,bis:{satz:17,wort:'Strafe'}}),
{klang:'musik-spiel_energie',ab:mor,versatz:+S17.toFixed(3),schleife:false,dauer:+(S18-S17+1.22).toFixed(3),vol:.24,rein:.03,raus:.03},
fl('musik-spannung_1',rt,.0,ste,.10,{rein:.4,raus:.2}),fl('musik-warm_1',pol,.45,end,.12,{rein:.3,raus:.15}),fl('musik-verspielt_1',end,.0,null,.12,{rein:.05,raus:.02}),
// ---- 0 Sprung über die Pfütze
a(.0,.10,'effekt-swish',.40,{tempo:.8}),a(.0,.45,'effekt-hop',.34),
// ---- 1 Rot, 2 Seitensprung, zweimal
a(rot,.02,'effekt-ding',.30),a(rot,.20,'alltag-schloss_klick',.20),a(spr,.12,'effekt-hop',.42),a(spr,.30,'effekt-swish',.24),a(spr,.80,'effekt-hop',.36,{tempo:.9}),a(spr,.95,'effekt-swish',.22,{tempo:.85}),
// ---- 3 zwei Landungen
a(und,.04,'effekt-splash',.55),a(und,.56,'effekt-splash',.45,{tempo:.92}),a(sch,.10,'effekt-boing',.24,{tempo:.75}),
// ---- 4 beide erschrecken
a(ges,.36,'mensch-erschrecken_mann',.55),a(ges,.78,'mensch-erschrecken_mann_2',.46,{tempo:.9}),a(ges,1.02,'effekt-squeak',.18,{tempo:1.3}),
// ---- 5 Drehung, zweimal schnäuzen
a(dre,.25,'effekt-swish',.38),a(der,.10,'effekt-swish',.30,{tempo:.85}),a(auch,.86,'effekt-honk',.34,{tempo:1.15}),a(auch,1.26,'effekt-honk',.42,{tempo:.8}),
// ---- 6 Zehenspitzen, Trippeln, Bremse, 0,46 s später noch einmal
...[.12,.42,.60].map((d,i)=>a(wer,S6+d,'effekt-squeak',.13,{tempo:1.2+.1*i})),{klang:'neu-trippeln_matte',ab:wer,versatz:+(S6+.66).toFixed(3),von:.3,dauer:.55,vol:.42,raus:.05},a(wer,S6+1.20,'effekt-skid',.44),{klang:'neu-trippeln_matte',ab:wer,versatz:+(S6+1.12).toFixed(3),von:.5,dauer:.55,vol:.34,raus:.05},a(wer,S6+1.66,'effekt-skid',.34,{tempo:1.12}),
// ---- 7 Koffer hoch, platzt auf
a(wer,-.28,'alltag-stoff_jacke',.40),a(wer,-.06,'effekt-swish',.24),a(das,-.24,'alltag-schloss_klick',.42),a(das,-.12,'effekt-plopp',.50,{tempo:.8}),a(das,.12,'alltag-papier_schwer',.40),a(das,.18,'mensch-erschrecken_mann',.44),a(das,.80,'alltag-papier_leicht',.36),a(das,1.05,'alltag-papier_leicht',.28,{tempo:.85}),
// ---- 8 Strafzettel, lacht, knüllt, wirft, gefangen
a(str,.02,'alltag-papier_leicht',.42),a(lac,.18,'neu-mann_lacht_tief',.50),a(mat,.24,'alltag-papier_leicht',.40,{tempo:1.2}),a(mat,.36,'neu-papierkugel',.36),a(nur,.20,'effekt-swish',.32),a(nur,.78,'neu-klaps_stoff',.46),a(nur,1.07,'effekt-squeak',.15,{tempo:1.4}),a(nur,1.48,'effekt-squeak',.15,{tempo:1.6}),
// ---- 9 leere Handschuhe, 10 Reißverschluss und Schlüssel
a(schr,.10,'effekt-squeak',.22,{tempo:.9}),a(schr,.28,'alltag-stoff_jacke',.26,{tempo:1.3}),a(sag,.25,'neu-klettverschluss',.46,{tempo:.9}),a(wort,.04,'alltag-schloss_klick',.46),a(wort,.45,'effekt-swish',.34),a(wort,1.22,'effekt-muenze_hell',.24),
// ---- 11 Hüften, zeigen
a(nach,.18,'alltag-stoff_jacke',.40),a(nach,.54,'alltag-stoff_jacke',.32),a(ihn,.02,'mensch-schnauben_wut',.50),a(ihn,.36,'mensch-schnauben_wut',.34,{tempo:.85}),a(ihn,.02,'effekt-swish',.30),a(ihn,.36,'effekt-swish',.26),
// ---- Lucía, dann der ganze Bus
a(kein,S11+.35,'alltag-tasse_ab',.28),a(kein,S11+.70,'neu-frau_prustet_los',.62),
...[.02,.20,.42,.62,.86,1.05].map((d,i)=>a(kein,S12+d,'neu-klaps_stoff',.34,{tempo:1+.07*(i%3)})),a(kein,S12+.30,'effekt-squeak',.16,{tempo:.8}),a(kein,S12+.95,'effekt-squeak',.14,{tempo:.7}),a(kein,S12+.45,'mensch-brueder_lachen',.44),a(kein,S12+1.05,'neu-mann_lacht_tief',.38),a(kein,S12+1.25,'neu-frau_prustet_los',.32,{tempo:1.1}),a(kein,S12+.75,'effekt-creak',.24),a(kein,S12+1.35,'effekt-creak',.22,{tempo:.9}),a(kein,S12+2.10,'effekt-boing',.26,{tempo:.7}),
// ---- 13 Bogotá, Wachwechsel
a(bog,.0,'effekt-trommel',.34),a(ver,.38,'alltag-schritte_stein',.36),a(dur,.10,'effekt-hop',.40),a(dur,.50,'effekt-thud',.40),a(dur,.72,'effekt-swish',.30),a(pan,.03,'effekt-tada',.32),a(pan,.13,'effekt-plopp',.28),a(pan,.27,'effekt-plopp',.28,{tempo:1.15}),
// ---- 14 Auto, unsichtbare Wand, schieben
fl('alltag-auto_faehrt',aut,-.05,bue,.08,{rein:.05,raus:.3}),a(aut,-.02,'neu-autohupe_kurz',.26),...[.36,.74,1.13,1.51].map((d,i)=>a(aut,d,'neu-klaps_stoff',.34,{tempo:.9+.08*(i%2)})),a(aut,.55,'effekt-squeak',.13,{tempo:.7}),a(dem,S14+.45,'effekt-creak',.38),{klang:'neu-seil_ziehen',ab:dem,versatz:+(S14+.40).toFixed(3),dauer:1.5,vol:.30,rein:.1,raus:.2},a(dem,S14+1.25,'effekt-creak',.30,{tempo:.85}),a(dem,-.80,'effekt-skid',.16,{tempo:.7}),
// ---- 15 peinlich, Applaus, Hände weg
a(dem,.45,'effekt-squeak',.18,{tempo:.6}),a(pei,-.05,'effekt-boing',.26,{tempo:.65}),a(pei,.45,'effekt-applause',.46,{raus:.3}),a(bue,-.62,'effekt-plopp',.32,{tempo:.9}),
// ---- 16 Waage
a(bue,.05,'effekt-creak',.30),a(aus,-.10,'alltag-stoff_jacke',.26),a(sta,-.12,'effekt-swish',.24),a(sta,.0,'effekt-thud',.52),a(sta,.16,'effekt-creak',.30,{tempo:1.1}),a(sta,.14,'alltag-papier_schwer',.38),a(sta,.75,'alltag-papier_leicht',.32),
// ---- 17 Wackeltanz, 18 Stille, Krawatte klatscht, alle lachen
...[.30,.95,1.55,2.05,2.50].map((d,i)=>a(mor,S17+d,'effekt-boing',.18,{tempo:.9+.12*i})),a(mor,S18+.95,'effekt-squeak',.24,{tempo:1.3}),a(mor,S18+1.27,'effekt-ding',.26),a(mor,S18+1.46,'effekt-splat',.55),a(mor,S18+1.80,'neu-frau_prustet_los',.46),a(mor,S18+1.75,'neu-mann_lacht_tief',.46),a(mor,S18+2.30,'mensch-brueder_lachen',.40),a(mor,S18+2.15,'effekt-applause',.22,{raus:.3}),
// ---- 19 bis 21 nächster Morgen
{klang:'alltag-schritte_stein',ab:mor,versatz:-.08,dauer:.62,vol:.34,raus:.05},a(rt,-.12,'neu-klaps_stoff',.36),a(rt,.12,'effekt-creak',.18),a(kei,.10,'effekt-whoosh_sanft',.18),a(kei,1.10,'alltag-stoff_jacke',.30),{klang:'mensch-herzschlag_laut',ab:spg,versatz:-.1,dauer:2.3,vol:.36,rein:.1,raus:.15},a(spg,.10,'effekt-creak',.20),a(er,.62,'effekt-whoosh_sanft',.18),a(er,1.15,'mensch-lachen_leise_mann',.30),
...[.39,.74,1.09].map((d,i)=>a(ste,S21+d,'effekt-squeak',.30,{tempo:1.05+.1*(i%2)})),a(ste,S21+.84,'mensch-erschrecken_mann',.40),a(ste,S21+1.44,'neu-klaps_stoff',.34),a(ste,S21+1.62,'neu-mann_pfeift_unschuldig',.55),a(ste,S21+2.12,'effekt-boing',.16,{tempo:.7}),
// ---- 22 tippen, Tuch, Trommelwirbel und Steigerung bis genau auf den Polizisten
a(ste,.10,'neu-klaps_stoff',.50),a(ste,.30,'neu-klaps_stoff',.50,{tempo:1.05}),a(ste,.66,'effekt-swish',.28),...[.35,.70,1.05,1.40,1.75].map((d,i)=>a(unt,d,'alltag-stoff_jacke',.26,{tempo:1.5})),{klang:'horror-spannung_steigt',ab:pol,versatz:-2.40,von:2.0,bis:pol,vol:.26,rein:.4,raus:.02},a(pol,-.02,'neu-trommelwirbel_stopp',.34),
a(pol,.0,'effekt-einschlag',.42),a(pol,.08,'effekt-tada',.38),
// ---- 23 Zettel, Lachen
a(den,.02,'alltag-papier_leicht',.40),a(den,.85,'effekt-swish',.18),a(ausg,-.10,'mensch-erschrecken_mann_2',.30),a(ausg,.48,'mensch-brueder_lachen',.52),a(ausg,.95,'neu-mann_lacht_tief',.42),
// ---- 24 Anlauf, Absprung, der nächste Schatten
a(end,.35,'effekt-squeak',.12,{tempo:1.2}),a(spi,-.05,'neu-schritte_nass',.34),{klang:'alltag-schritte_stein',ab:spi,versatz:-.10,dauer:.85,vol:.30,tempo:1.4,raus:.05},a(sel,.08,'effekt-hop',.46),a(sel,.24,'effekt-swish',.40,{tempo:.8}),a(sel,.42,'effekt-hop',.36,{tempo:.9})];
