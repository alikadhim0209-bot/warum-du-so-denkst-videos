// Klänge: alle an Sätzen und Wörtern verankert, Höhepunkt genau auf dem Bild
const SPITZ={'alltag-ablegen_leicht':0.0,'alltag-ablegen_weich':0.0,'alltag-amb_flur':4.56,'alltag-amb_wohnung':1.94,'alltag-buchseite':1.68,'alltag-klebeband':0.12,'alltag-klick_trocken':0.16,'alltag-naht_reissen':0.08,'alltag-papier_leicht':0.36,'alltag-schritte_stein':1.34,'alltag-schritte_treppe':0.74,'alltag-schritte_treppe_2':1.14,'alltag-stoff_jacke':0.68,'alltag-tasse_ab':0.0,'alltag-treffer_tief':0.12,'effekt-aufladen':1.98,'effekt-boing':0.14,'effekt-creak':0.54,'effekt-ding':0.0,'effekt-gasp':1.14,'effekt-hop':0.42,'effekt-plopp':0.12,'effekt-swish':0.38,'effekt-tada':0.02,'effekt-thud':0.74,'effekt-trommel':0.0,'effekt-whoosh2':0.56,'effekt-whoosh_sanft':0.54,'effekt-wisch_schnell':0.2,'horror-keuchen_mann':9.7,'horror-klassentreffen_schrank_schrammt':2.64,'mensch-erschrecken_mann':0.12,'mensch-held_kraft':0.66,'mensch-herzschlag_laut':9.74,'mensch-lachen_leise_mann':0.24,'mensch-lachen_leise_oma':0.68,'mensch-lachen_leise_oma_2':0.34,'mensch-lachen_leise_oma_3':0.3,'mensch-schnauben_wut':0.2,'musik-froehlich_ukulele':18.16,'musik-spannung_1':0.08,'musik-spannung_2':26.46,'musik-verspielt_1':28.16,'musik-verspielt_2':7.96,'neu-flummi_hopp':0.02,'neu-frau_hm':0.06,'neu-holz_klopf':0.02,'neu-klaps_stoff':0.05,'neu-mehlsack_plumps':0.34,'neu-messbrett_klack':0.47,'neu-paketwaage':1.06,'neu-socken_rutschen':0.27,'neu-stiefel_fallen':0.34,'neu-trommelwirbel_stopp':2.33,'neu-waesche_flattert':0.26,'raum-voegel_garten':8.52};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
// d = Zeitpunkt des Höhepunkts nach dem Ankerwort
const a=(ab,d,klang,vol,o={})=>{const v=+(d-(SPITZ[klang]-(o.von||0))/(o.tempo||1)).toFixed(3);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...o}:{klang,ab,versatz:v,vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.12,raus:.25,...o});
const der1=A(1),mei=A(1,'meiner'),kr=A(1,'kriegt'),heb=A(2,'hebt'),uff=A(3),und4=A(4),spa=A(5),vor=A(5,'vorbei'),oma=A(6),was=A(7),drin=A(7,'drin'),tau=A(7,'Tauschen'),rie=A(7,'Riese'),lei=A(7,'leicht'),jetzt=A(8),ae=A(8,'ächzt'),om8=A(8,'Oma'),st=A(9),han=A(10),bu=A(11),im=A(12),ki=A(13),rae=A(14),gel=A(14,'gelöst'),mehr=A(15,'mehr'),das=A(15,'Das'),bew=A(15,'beweisen'),auf=A(16),waa=A(16,'Waage'),dkl=A(17),acht1=A(18),kilo=A(18,'Kilo'),und19=A(19),auch=A(20),acht2=A(20,'acht'),jw=A(21),wei=A(21,'weiß'),es=A(21,'es'),fue=A(22),bei=A(22,'beide'),dk2=A(23),sch=A(23,'schwerer'),wie=A(24),der25=A(25),mei25=A(25,'meiner');
export default [{ende:.015,ab:0},
// ---- Raumklang
{klang:'raum-voegel_garten',ab:0,bis:vor,schleife:true,vol:.10,raus:.2},fl('alltag-amb_flur',vor,.55,oma,.10,{raus:.05}),fl('alltag-amb_flur',oma,0,om8,.08),fl('alltag-amb_wohnung',st,-2.7,wie,.10),fl('raum-voegel_garten',der25,-.06,null,.10,{raus:.02}),
// ---- Musik: verspielt im Hof, Pause beim Durchsacken, Ukulele beim Riesen, Spannung vor dem Auspacken und vor der Waage
{klang:'musik-verspielt_1',ab:0,bis:uff,schleife:true,vol:.09,raus:.12},fl('musik-verspielt_1',und4,-.05,oma,.09,{rein:.2,raus:.1}),fl('musik-froehlich_ukulele',lei,.06,ae,.10,{rein:.05,raus:.06}),fl('musik-spannung_1',st,-2.6,bu,.09,{rein:.3,raus:.08}),fl('musik-verspielt_2',ki,.1,auf,.08,{rein:.1,raus:.3}),fl('musik-spannung_2',auf,.1,und19,.09,{rein:.4,raus:.4}),fl('musik-verspielt_2',jw,-.05,sch,.09,{rein:.15,raus:.06}),fl('musik-verspielt_1',der25,-.06,null,.09,{rein:.08,raus:.02}),
// 0 Hechtsprung, Landung, Griff
a(0,.20,'effekt-whoosh2',.24,{von:.36}),a(0,.50,'neu-mehlsack_plumps',.34),a(0,.66,'neu-klaps_stoff',.20),a(0,1.30,'mensch-lachen_leise_oma',.14),
// 1 Umarmung
a(mei,.30,'neu-holz_klopf',.12),a(mei,.56,'neu-holz_klopf',.12),a(mei,.82,'neu-holz_klopf',.12),a(mei,.62,'mensch-lachen_leise_mann',.20),
// 2 Hüftschwung
a(kr,-.02,'horror-klassentreffen_schrank_schrammt',.07,{von:2.4,dauer:.5,raus:.15}),a(kr,.02,'effekt-boing',.20),a(kr,.40,'neu-holz_klopf',.18),a(kr,.95,'mensch-lachen_leise_oma_2',.14),
// 3 Uff
a(heb,-.10,'alltag-stoff_jacke',.12),a(uff,.40,'effekt-thud',.32),a(uff,1.15,'mensch-held_kraft',.18),
// 4 Karton auf Beinen
a(und4,1.0,'alltag-schritte_stein',.18,{raus:.2}),a(spa,.30,'mensch-lachen_leise_oma',.20),
// 5 Treppenhaus
a(vor,1.35,'alltag-schritte_treppe',.20),a(vor,3.1,'alltag-schritte_treppe_2',.16,{dauer:1.6,raus:.3}),a(vor,2.42,'neu-holz_klopf',.16),a(vor,2.65,'mensch-lachen_leise_oma_2',.16),
// 6 Schnecke
{klang:'horror-keuchen_mann',ab:oma,versatz:-2.95,von:.26,dauer:2.6,vol:.14,rein:.1,raus:.15},...[-2.6,-1.9].map(d=>a(oma,d,'neu-socken_rutschen',.12)),a(oma,-1.24,'neu-flummi_hopp',.16),a(oma,-.75,'effekt-boing',.09),
// 7 Knall
a(oma,-.06,'neu-stiefel_fallen',.32,{dauer:.6,raus:.15}),a(drin,.10,'effekt-hop',.10),a(drin,.82,'mensch-schnauben_wut',.18),
// 8 Tauschen
a(tau,.10,'effekt-hop',.18),a(tau,.52,'neu-klaps_stoff',.22),a(tau,.34,'neu-socken_rutschen',.18),a(rie,-.42,'neu-klaps_stoff',.20),
// 9 Der Riese schießt hoch
a(rie,0,'effekt-trommel',.16,{raus:.2}),a(lei,.10,'effekt-whoosh2',.26),a(lei,.18,'alltag-tasse_ab',.24),a(lei,1.35,'effekt-whoosh_sanft',.12),a(lei,.75,'mensch-lachen_leise_mann',.16),
// 10 Oma ächzt
a(ae,.05,'effekt-creak',.26),a(om8,.42,'neu-holz_klopf',.28),a(om8,.80,'mensch-lachen_leise_oma_3',.20),
// 11 Kreisen, klopfen
a(st,-1.27,'neu-holz_klopf',.24),a(st,-1.09,'neu-holz_klopf',.26),a(st,-.75,'neu-holz_klopf',.34),a(st,-.60,'mensch-erschrecken_mann',.24),a(st,-.35,'mensch-lachen_leise_oma_2',.14),
// 12 Blick aus dem Karton
a(st,.02,'alltag-klebeband',.24),a(st,.22,'alltag-naht_reissen',.18),a(han,.12,'effekt-hop',.10),
// 13 Bücher
a(bu,.04,'alltag-treffer_tief',.20),a(bu,.72,'alltag-buchseite',.22,{von:1.3,dauer:.7,raus:.1}),
// 14 Kissenschwall
a(ki,-.40,'effekt-creak',.16),a(ki,.06,'effekt-plopp',.34),a(ki,.20,'effekt-whoosh_sanft',.18),...[.62,.80,1.0].map((d,i)=>a(ki,d,'neu-mehlsack_plumps',.20-.03*i,{tempo:1.15+.1*i})),a(ki,1.35,'mensch-lachen_leise_oma_3',.24),
// 15 Waagschalen, Heldenpose
a(rae,.05,'effekt-swish',.12),a(gel,.10,'effekt-ding',.12),a(mehr,.08,'effekt-tada',.22),a(mehr,-.02,'effekt-swish',.14),
// 16 Po auf den Deckel
a(das,.40,'neu-mehlsack_plumps',.26),a(das,.78,'alltag-klebeband',.18),a(bew,.20,'neu-klaps_stoff',.18),a(bew,.45,'neu-klaps_stoff',.14),
// 17 Tuch
a(waa,.10,'neu-waesche_flattert',.30),a(waa,.02,'effekt-whoosh_sanft',.14),
// 18 Zeiger rastet ein, Pfeil
a(dkl,.36,'alltag-ablegen_weich',.26),a(acht1,.04,'neu-paketwaage',.30,{von:.58}),a(kilo,.42,'alltag-papier_leicht',.26),
// 19 Trommelwirbel, Herz
a(auch,-.16,'neu-trommelwirbel_stopp',.20,{dauer:2.55,raus:.04}),{klang:'mensch-herzschlag_laut',ab:und19,versatz:.7,bis:auch,schleife:true,vol:.10,rein:.3,raus:.05},
// 20 Klack
{klang:'effekt-aufladen',ab:acht2,versatz:-.62,von:1.33,dauer:.66,vol:.12,rein:.08,raus:.03},a(acht2,.05,'neu-messbrett_klack',.36),a(acht2,.06,'alltag-treffer_tief',.28),a(acht2,.62,'effekt-gasp',.22),
// 21 Stirn, Schultern, Hände
a(wei,.10,'alltag-klick_trocken',.22),a(wei,.32,'alltag-klick_trocken',.18),a(es,.22,'alltag-stoff_jacke',.20),
// 22 locker, dann schwer
a(fue,.12,'neu-klaps_stoff',.14),a(bei,.08,'alltag-ablegen_weich',.26),a(bei,.95,'effekt-creak',.18),a(bei,2.0,'effekt-hop',.08),
// 23 Durchsacken, losrennen
a(sch,.40,'effekt-thud',.32),a(sch,.75,'mensch-lachen_leise_oma',.24),a(wie,-.62,'effekt-wisch_schnell',.22),a(wie,-.40,'effekt-whoosh2',.14),
// 24 Versuch
a(wie,.67,'alltag-ablegen_leicht',.30),a(wie,.98,'neu-frau_hm',.22),a(der25,-.12,'effekt-whoosh2',.22),
// 25 Anlauf und Absprung, geht nahtlos in Bild 0 über
a(der25,.80,'alltag-schritte_stein',.18,{dauer:1.6,raus:.05}),a(mei25,.55,'mensch-lachen_leise_oma_2',.16),a(mei25,.72,'effekt-hop',.18)];
