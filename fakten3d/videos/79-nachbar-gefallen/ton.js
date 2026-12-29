// Klänge: alle an Sätzen/Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker
const SPITZ={'horror-tuerklingel_1':.82,'alltag-tuer_auf':.34,'mensch-erschrecken_mann':.12,'effekt-boing':.14,'neu-klaps_stoff':.05,'neu-mann_mhm':.27,'alltag-klebeband':.12,'neu-frau_hm':.06,'mensch-schnauben_wut':.20,'neu-holz_klopf':.02,'effekt-ding':0,'effekt-trommel':0,'alltag-stoff_wolle':.76,'alltag-diele_knarrt':.70,'mensch-held_kraft':.66,'effekt-squeak':0,'effekt-plopp':.12,'effekt-tada':.02,'alltag-schritte_teppich':1.62,'neu-haspel_surrt':2.62,'alltag-stuhl_knarrt':.54,'neu-trommelwirbel_stopp':2.33,'horror-spannung_steigt':4.40,'effekt-crack':.64,'neu-holzloeffel_pflaster':.01,'neu-einatmen_schreck_frau':.11,'neu-trippeln_matte':1.99,'neu-kind_schnieft':.60,'mensch-aufatmen_mann':.26,'mensch-lachen_leise_frau':.50,'neu-frau_prustet_los':.83,'effekt-glitzer':.38,'effekt-whoosh_sanft':.54,'alltag-scheine_zaehlen':2.12,'alltag-schein':.10,'alltag-geldstapel':0,'alltag-tuer_zu':.2,'alltag-stoff_jacke':.68};
const A=(satz,wort,nr)=>satz==null?0:wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>typeof ab==='number'?{klang,ab:+(ab+d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o}:{klang,ab,versatz:+(d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
const dg=(ab,d,vol,o={})=>a(ab,d,'horror-tuerklingel_1',vol,{von:.72,raus:.25,...o});
export default [{ende:.015,ab:0},
// ---- Morgen
{klang:'alltag-amb_flur',ab:0,bis:A(6),schleife:true,vol:.12,raus:.4},
{klang:'musik-verspielt_1',ab:0,bis:A(6),schleife:true,vol:.12,raus:.6},
dg(0,.10,.42,{dauer:.36}),dg(0,.40,.36,{dauer:.38}),dg(0,.76,.30,{dauer:.45}),
a(0,.62,'alltag-tuer_auf',.40),a(0,1.10,'mensch-schnauben_wut',.26),
dg(0,1.72,.26,{dauer:.40}),dg(0,2.14,.24,{dauer:.30}),dg(0,2.42,.24,{dauer:.45}),
a(A(1,'Riesenfisch'),.46,'mensch-erschrecken_mann',.32),
a(A(1,'Bruno'),-.40,'effekt-boing',.18),a(A(1,'Bruno'),-.16,'neu-klaps_stoff',.40),
a(A(1,'Bruno'),.62,'alltag-stoff_wolle',.34),a(A(1,'Bruno'),.76,'neu-klaps_stoff',.36),a(A(1,'Bruno'),1.30,'neu-mann_mhm',.26),
a(A(2),-.32,'neu-frau_hm',.32),
a(A(2),.30,'alltag-klebeband',.36),a(A(2),.74,'alltag-klebeband',.36,{tempo:1.05}),a(A(2),1.16,'alltag-klebeband',.38,{tempo:.95}),a(A(2),1.72,'mensch-schnauben_wut',.24),
a(A(3,'geschnitzt'),-.02,'neu-holz_klopf',.34),a(A(3,'geschnitzt'),.62,'effekt-ding',.22),
a(A(5,'Ja'),-.06,'neu-trommelwirbel_stopp',.20),a(A(5,'Ja'),.03,'effekt-boing',.22),
// ---- Abmachung
fl('alltag-amb_wohnung',A(6),-.10,A(7,'Sofa'),.13),{klang:'musik-spannung_1',ab:A(6),bis:A(7,'Selmas'),schleife:true,vol:.10,rein:.4,raus:.4},
fl('alltag-uhr_tickt',A(6),-.05,A(7),.18,{rein:.1}),
a(A(7,'Sofa'),-.02,'effekt-trommel',.24),a(A(7,'Sofa'),.66,'neu-klaps_stoff',.42),
fl('alltag-amb_flur',A(7,'Selmas'),-2.45,A(7,'Selmas'),.13),
a(A(7,'Selmas'),-2.24,'alltag-diele_knarrt',.34),a(A(7,'Selmas'),-1.86,'alltag-diele_knarrt',.36,{tempo:.9}),a(A(7,'Selmas'),-1.62,'mensch-held_kraft',.30),a(A(7,'Selmas'),-1.50,'effekt-squeak',.20),
a(A(7,'Selmas'),-1.32,'effekt-plopp',.50),a(A(7,'Selmas'),-.42,'neu-klaps_stoff',.24),
// ---- Geburtstag
fl('raum-party',A(7,'Selmas'),-.06,A(15),.12),{klang:'musik-verspielt_2',ab:A(7,'Selmas'),bis:A(15),schleife:true,vol:.11,rein:.3,raus:.5},
a(A(8,'Seeungeheuer'),-.06,'alltag-stoff_wolle',.40),a(A(8,'Seeungeheuer'),.12,'effekt-tada',.30),
dg(A(9),-.16,.40,{dauer:.9}),a(A(10),-.22,'alltag-tuer_auf',.38),a(A(10),.02,'effekt-trommel',.16),
a(A(11),.96,'neu-haspel_surrt',.24,{von:1.4,dauer:1.35}),a(A(11,'Sofa'),.02,'alltag-stuhl_knarrt',.36),a(A(11,'Sofa'),.44,'alltag-stuhl_knarrt',.28,{tempo:1.1}),a(A(11,'Sofa'),.84,'alltag-stuhl_knarrt',.22,{tempo:1.2}),
a(A(12),.26,'alltag-tuer_auf',.42),a(A(13,'Kuchen'),.02,'effekt-boing',.20),
a(A(14),.42,'neu-frau_hm',.30),a(A(14),1.0,'neu-klaps_stoff',.12),a(A(14),2.18,'alltag-tuer_zu',.32),
// ---- Knack
fl('raum-party',A(15),-.05,A(17),.09),fl('alltag-uhr_tickt',A(15),0,A(16),.32,{rein:.05}),
a(A(17),.02,'horror-spannung_steigt',.24,{von:2.6}),a(A(16),-.10,'alltag-stoff_wolle',.20),
a(A(17),.04,'effekt-crack',.62),a(A(17),.16,'neu-einatmen_schreck_frau',.34),a(A(17),.76,'neu-holzloeffel_pflaster',.46),a(A(17),.90,'neu-holzloeffel_pflaster',.24,{tempo:1.12}),a(A(17),1.02,'neu-holzloeffel_pflaster',.14,{tempo:1.2}),
fl('alltag-amb_wohnung',A(17),.10,A(27),.12),
a(A(19),-2.60,'mensch-herzschlag_laut',.20,{dauer:.75,raus:.2}),
a(A(19),-1.68,'alltag-klebeband',.42),a(A(19),-1.54,'neu-klaps_stoff',.26),a(A(19),-1.08,'alltag-klebeband',.38),a(A(19),-.74,'neu-trippeln_matte',.30,{von:1.3,dauer:.8}),dg(A(19),-.36,.40,{dauer:.55}),
fl('alltag-uhr_tickt',A(19),-.05,A(20),.34,{rein:.05}),a(A(19),.20,'effekt-ding',.16),
{klang:'musik-spannung_1',ab:A(20),bis:A(23),schleife:true,vol:.10,rein:.3,raus:.15},
a(A(20),1.62,'effekt-squeak',.10),a(A(20),.10,'alltag-diele_knarrt',.24),
a(A(21,'stoppt'),.10,'neu-trommelwirbel_stopp',.20),
fl('mensch-herzschlag_laut',A(22,'Bart'),-.10,A(23),.20,{raus:.12}),a(A(22,'Bart'),.10,'alltag-klebeband',.16),a(A(22,'Bart'),1.86,'neu-kind_schnieft',.34),
a(A(23),.20,'neu-klaps_stoff',.34),a(A(23,'sagt'),.22,'effekt-ding',.18),a(A(24),-1.18,'mensch-aufatmen_mann',.26),a(A(24),-1.02,'effekt-glitzer',.34),
{klang:'musik-verspielt_2',ab:A(24),versatz:-1.15,bis:A(26),schleife:true,vol:.10,rein:.2,raus:.3},
a(A(25,'verzichtet'),.40,'neu-haspel_surrt',.26,{von:1.7,dauer:.75}),a(A(25,'Sofa'),.30,'alltag-stoff_jacke',.24,{von:.3}),
// ---- Studio 1969
a(A(27),-.05,'effekt-whoosh_sanft',.30),{klang:'musik-warm_1',ab:A(27),bis:A(29),schleife:true,vol:.09,rein:.4,raus:.5},fl('alltag-amb_wohnung',A(27),0,A(29),.07),
a(A(27,'bat'),.12,'alltag-stoff_jacke',.24),a(A(27),.60,'alltag-schein',.18),a(A(28,'zurück'),.30,'alltag-schein',.24),
a(A(28,'Gerade'),.32,'alltag-geldstapel',.30),a(A(28,'Gerade'),.60,'alltag-geldstapel',.26),a(A(28,'liebsten'),.04,'effekt-ding',.20),
// ---- Abend
fl('alltag-amb_wohnung',A(29),-.06,A(30,'Punkt'),.13),{klang:'musik-warm_1',ab:A(29),bis:A(30,'Punkt'),schleife:true,vol:.13,rein:.4,raus:.3,von:8},
a(A(30,'mag'),1.05,'alltag-stoff_wolle',.24),a(A(30,'Punkt'),-.16,'mensch-lachen_leise_frau',.26),
// ---- Rollentausch
fl('alltag-amb_flur',A(30,'Punkt'),-.05,null,.12,{raus:.05}),{klang:'musik-verspielt_1',ab:A(30,'Punkt'),schleife:true,vol:.12,rein:.05,raus:.05},
dg(A(30,'Punkt'),.02,.40,{dauer:.40}),dg(A(30,'Punkt'),.38,.34,{dauer:.42}),a(A(30,'Punkt'),.66,'alltag-tuer_auf',.40),
a(A(31,'Badewanne'),.42,'effekt-glitzer',.30),a(A(31,'Badewanne'),.14,'effekt-boing',.16),a(A(31,'Badewanne'),1.02,'neu-frau_prustet_los',.30),a(A(31,'Badewanne'),1.10,'alltag-tuer_auf',.24)];
