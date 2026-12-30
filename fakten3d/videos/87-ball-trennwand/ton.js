// Klänge: alle an Sätzen und Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker
const SPITZ={"effekt-swish":.38,"effekt-plopp":.12,"effekt-plopp_2":.22,"effekt-boing":.14,"effekt-glitzer":.38,"effekt-sturzpfeifen":.22,"effekt-aufladen":1.98,"effekt-einschlag":.42,"effekt-wisch_schnell":.20,"effekt-crack":.64,"alltag-knopf_gross":.50,"alltag-klick_trocken":.16,"alltag-taste_klick":.02,"alltag-treffer_tief":.12,"alltag-stuhl_knarrt":.54,"alltag-stuhl_knarrt_2":.62,"alltag-stoff_jacke":.68,"alltag-stoff_jacke_2":.70,"alltag-papier_leicht":.36,"alltag-seufzer_mann":.28,"alltag-holzklotz":.58,"neu-klaps_stoff":.05,"neu-husten_mann":.05,"neu-husten_kurz":.07,"neu-buegel_an_tuer":.39,"neu-schirm_umgeklappt":.40,"neu-knurren_hell":.20,"neu-trommelwirbel_stopp":2.33,"neu-socken_rutschen":.27,"neu-plattform_schiene":.48,"neu-mann_pfeift_unschuldig":.44,"mensch-lachen_leise_mann":.24,"mensch-lachen_leise_mann_2":.76,"mensch-schnauben_wut":.20,"mensch-erschrecken_mann":.12,"mensch-aufatmen_mann":.26,"mensch-mann_schluchzer":.26};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>{const v=+(d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...o}:{klang,ab,versatz:v,vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.12,raus:.25,...o});
const kei=A(0,'keiner'),der=A(2,'Der'),wer=A(3,'Wer'),hin=A(3,'hinter'),win=A(4),rae=A(5,'räuspert'),nix=A(6),brot=A(7),sch=A(8,'Jetzt'),war=A(9),ken=A(10),nach=A(11),li=A(12),ei=A(13,'eine'),re=A(14),noch=A(15,'noch'),also=A(17),oder=A(18),bei=A(19),du=A(20),dann=A(21),plo=A(23),und=A(25),kein=A(26);
// Abwurf der Maschine: Klack und Zischen; Landung im Trichter nach 1,31 s
const wurf=(ab,d,v=1)=>[a(ab,d,'alltag-knopf_gross',.26*v),a(ab,d+.16,'effekt-swish',.17*v)],land=(ab,d,v=1)=>a(ab,d,'effekt-plopp',.13*v);
export default [{ende:.015,ab:0},
// ---- Raumklang: Wartezimmer, dazwischen der Versuchsraum
{klang:'alltag-amb_flur',ab:0,bis:bei,schleife:true,vol:.12,raus:.3},fl('alltag-amb_buero',bei,-.05,plo,.12,{rein:.1}),fl('alltag-amb_flur',plo,-.05,null,.12,{rein:.1,raus:.02}),
// ---- Musik
{klang:'musik-froehlich_ukulele',ab:0,bis:der,schleife:true,vol:.10,raus:.5},fl('musik-verspielt_1',win,0,A(8,'Jetzt'),.09,{rein:.3,raus:.8}),fl('musik-spannung_1',ken,.3,re,.09,{rein:.6,raus:.6}),fl('musik-verspielt_1',also,-.1,oder,.09,{rein:.3,raus:.4}),fl('musik-warm_1',oder,.9,kein,.09,{rein:.8,raus:.3}),fl('musik-froehlich_ukulele',kein,0,null,.11,{rein:.2,raus:.02}),
// 0 Fang im Flug, Landung auf dem Stuhl, Wurf
a(0,.03,'neu-klaps_stoff',.30),a(0,.27,'alltag-stuhl_knarrt',.20,{von:.5}),a(0,.94,'effekt-swish',.26),a(kei,-.36,'effekt-swish',.15),
// 1 Kopfball
...wurf(kei,.83),a(kei,1.80,'effekt-boing',.30),a(kei,1.95,'effekt-swish',.16),a(kei,2.25,'mensch-lachen_leise_mann',.15),
// 2 Klack, vorbei, Hände klatschen leer
a(A(1),.03,'alltag-knopf_gross',.42),a(A(1),.03,'effekt-holz_treffer',.18),a(der,.18,'effekt-swish',.24),a(der,.70,'neu-klaps_stoff',.28),land(der,1.21,.8),
// 3 Lächeln fällt
a(wer,-2.05,'effekt-swish',.18),land(wer,-1.09,.7),a(wer,-1.05,'effekt-sturzpfeifen',.11,{tempo:.8}),
// 4 Ohr an der Wand
a(hin,.35,'neu-klaps_stoff',.14),...wurf(win,-1.68),
// 5 Winken, Räuspern, Stille mit Uhr
a(win,.10,'alltag-stoff_jacke',.14),a(rae,.10,'neu-husten_mann',.30),a(rae,.38,'neu-husten_kurz',.22),...wurf(nix,-.75,.8),land(nix,.56,.8),{klang:'alltag-uhr_tickt',ab:nix,versatz:.1,dauer:1.7,vol:.26,rein:.05,raus:.3},a(brot,-5.50,'effekt-ding',.18),
// 6 Schirm heraus, auf, umgedreht, trippeln
a(brot,-4.40,'neu-buegel_an_tuer',.22),a(brot,-3.78,'alltag-stoff_jacke_2',.24),a(brot,-3.74,'neu-klaps_stoff',.24),a(brot,-3.42,'effekt-swish',.14),{klang:'neu-trippeln_matte',ab:brot,versatz:-3.4,dauer:1.6,vol:.17,rein:.1,raus:.2},
// 7 Plumps, Schirm klappt um
a(brot,-1.72,'effekt-plopp_2',.36),a(brot,-1.60,'mensch-lachen_leise_mann',.18),a(brot,-1.04,'neu-schirm_umgeklappt',.40),a(brot,-1.02,'effekt-boing',.30),a(brot,-.88,'effekt-swish',.20),
// 8 Pausenbrot
a(brot,.05,'alltag-klick_trocken',.26),a(brot,1.30,'neu-knurren_hell',.16),a(brot,1.75,'alltag-seufzer_mann',.18),a(sch,-5.02,'effekt-plopp_2',.24),
// 9 Hinüber
a(sch,-3.78,'neu-trommelwirbel_stopp',.17,{von:1.3}),a(sch,-3.74,'effekt-plopp',.30),a(sch,-3.60,'effekt-swish',.12),a(sch,-3.02,'alltag-stuhl_knarrt',.18),a(sch,-2.92,'effekt-glitzer',.17),
// 10 Wieder vorbei
...wurf(sch,-2.26),land(sch,-1.06,.8),{klang:'effekt-squeak',ab:sch,versatz:-1.0,vol:.09,tempo:.6},a(sch,-.80,'neu-husten_kurz',.09,{tempo:1.3}),
// 11 Schmollen
a(sch,.12,'mensch-schnauben_wut',.24),a(war,-1.78,'alltag-knopf_gross',.18),a(war,-1.60,'effekt-swish',.17),
// 12 Zeitung sinkt
a(war,.30,'alltag-papier_leicht',.24),
// 13 Zählen, Aufstehen
a(A(10,'kennt'),.06,'alltag-klick_trocken',.13),a(A(10,'beiden'),.06,'alltag-klick_trocken',.13),a(nach,-.60,'alltag-stuhl_knarrt_2',.22),
// 14 Schleichen
...[.35,.95,1.5].map(d=>a(nach,d,'neu-socken_rutschen',.17)),a(nach,.70,'alltag-knopf_gross',.13),a(nach,2.05,'alltag-knopf_gross',.13),fl('mensch-herzschlag_laut',nach,1.2,li,.10,{rein:.5,raus:.1}),a(li,.12,'effekt-aufladen',.24),
// 15 Links: der Einschlag auf dem Bild der Maschine
a(li,.14,'effekt-einschlag',.36),a(ei,-.02,'effekt-plopp',.28),a(ei,.42,'neu-plattform_schiene',.16),...wurf(ei,.95,1.2),a(re,-.80,'mensch-erschrecken_mann',.22),
// 16 Rechts
a(re,.36,'effekt-wisch_schnell',.24),a(noch,-.02,'effekt-plopp',.28),a(noch,.42,'neu-plattform_schiene',.14),a(A(16),-.05,'alltag-stoff_jacke',.14),...wurf(noch,1.30),
// 17 Hebel
a(also,-2.45,'neu-klaps_stoff',.24),a(also,-1.32,'effekt-crack',.34),a(also,-.98,'neu-mann_pfeift_unschuldig',.20,{dauer:1.0,raus:.2}),...wurf(also,-.62,1.1),
// 18 Alles gut
a(also,.19,'alltag-stuhl_knarrt',.24),a(also,.60,'mensch-aufatmen_mann',.24),
// 19 Oder?
a(oder,.08,'effekt-swish',.14),land(oder,1.13,.6),a(oder,1.70,'mensch-mann_schluchzer',.17),a(oder,2.30,'alltag-holzklotz',.11),
// 20 Versuch
a(bei,.78,'effekt-plopp',.12),a(bei,.94,'alltag-taste_klick',.26),a(bei,1.48,'effekt-plopp',.10),a(bei,2.12,'effekt-plopp',.08),
// 21 Zwei Rechner
a(du,.34,'alltag-taste_klick',.24),a(A(20,'spielst'),.28,'effekt-plopp_2',.26),a(du,1.55,'alltag-taste_klick',.12),
// 22 Kein Ball mehr
...[.69,.89,1.09].map(d=>a(dann,d,'alltag-taste_klick',.22)),a(A(22,'trotzdem!'),.05,'alltag-treffer_tief',.22),
// 23 Plopp
a(plo,.03,'effekt-plopp',.50),a(plo,.05,'neu-klaps_stoff',.22),a(plo,.16,'mensch-erschrecken_mann',.24),a(A(24,'Frau'),.05,'effekt-glitzer',.12),
// 24 Dieselben Hände
a(und,.02,'neu-klaps_stoff',.12),
// 25 Der erste Wurf
...wurf(kein,.33,.8),a(kein,1.62,'mensch-lachen_leise_mann_2',.20),a(kein,1.80,'effekt-swish',.32)
];
