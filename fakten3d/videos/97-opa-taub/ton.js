// Klänge: alle an Sätzen und Wörtern verankert, Höhepunkt genau auf dem Bild
const SPITZ={'alltag-tasse_laut':.04,'alltag-tasse_ab':0,'neu-kupfertoepfe_wackeln':.96,'effekt-whoosh_sanft':.54,'effekt-boing':.14,'alltag-stuhl_knarrt':.54,'effekt-squeak':0,'alltag-loeffel_ruehren':0,'effekt-plopp':.12,'mensch-schnauben_wut':.20,'effekt-metal':.24,'alltag-papier_leicht':.36,'alltag-papier_schwer':1.06,'effekt-bell':.06,'neu-mehlsack_plumps':.34,'mensch-schluck_tasse':.66,'neu-klettverschluss':.40,'effekt-swish':.38,'mensch-seufzer_frau':.30,'alltag-schritte_teppich':.02,'alltag-schritte_stein':.08,'alltag-keks_bricht':0,'alltag-seufzer_mann':.28,'neu-socken_rutschen':.27,'effekt-skid':.50,'alltag-tuerklingel':.04,'neu-trommelwirbel_stopp':2.33,'neu-frau_hm':.06,'alltag-filzstift':0,'mensch-lachen_leise_mann':.24,'alltag-stuhl_rollt':.04,'alltag-stoff_jacke':.68,'effekt-trommel':0,'effekt-ding':0,'neu-einatmen_schreck_frau':.11,'neu-hebelschalter':.04,'horror-motor_start_2':1.16,'neu-waesche_flattert':.26,'horror-spannung_steigt':4.40,'alltag-klick_trocken':.16,'alltag-naht_reissen':.08,'effekt-einschlag':.42,'mensch-erschrecken_mann':.12,'neu-frau_prustet_los':.83,'alltag-stoff_wolle':.76,'alltag-ablegen_weich':0,'neu-stiefel_fallen':.34,'neu-holz_klopf':.02,'neu-wasserhahn_leise':0};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
// d = Zeitpunkt des Höhepunkts nach dem Ankerwort
const a=(ab,d,klang,vol,o={})=>{const v=+(d-(SPITZ[klang]-(o.von||0))/(o.tempo||1)).toFixed(3);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...o}:{klang,ab,versatz:v,vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.12,raus:.25,...o});
const s1=A(1),abw=A(1,'Abwasch'),bei=A(1,'Beide'),ohr=A(1,'Ohren'),nix=A(2),alles=A(2,'Alles'),mue=A(3),ihn=A(4),deck=A(5),wek=A(6),chi=A(7),zuckt=A(8),nicht=A(8,'nicht'),angst=A(9),schae=A(10,'schämt'),kurz=A(11),abz=A(12),doch=A(13),schr=A(14),bitte=A(15),vorl=A(15,'vorlesen'),heu=A(16),kin=A(16,'Kinderspiel'),da=A(17),stau=A(17,'Staubsauger'),wozu=A(18),trick=A(19),hund=A(19,'hundert'),liest=A(20),gew=A(21),und=A(22),mor=A(22,'morgen'),son=A(22,'SONNIG'),erw=A(22,'Erwischt'),bl=A(23),red=A(23,'redet'),aut=A(23,'automatisch'),lau=A(23,'lauter'),aber=A(24),wenn=A(24,'wenn'),hoe=A(24,'hört'),lot=A(25),abt=A(26),bo=A(26,'Beide'),oh=A(26,'Ohren'),nx=A(27);
export default [{ende:.015,ab:0},
// ---- Raumklang
{klang:'alltag-amb_wohnung',ab:0,bis:abz,schleife:true,vol:.09,raus:.3},fl('alltag-amb_flur',abz,-.10,doch,.10),fl('alltag-amb_flur',doch,-2.2,son,.055),fl('alltag-uhr_tickt',doch,-2.1,da,.10),fl('alltag-uhr_tickt',son,.62,erw,.16,{rein:.05,raus:.08}),fl('alltag-amb_flur',erw,0,lot,.055),fl('alltag-amb_wohnung',lot,-.10,null,.09,{raus:.02}),fl('neu-wasserhahn_leise',lot,-.06,bo,.08,{raus:.1}),
// ---- Musik: verspielt am Turm, Pause beim Deckelschlag und beim heimlichen Chip, warm bei der Angst, Spannung in der Praxis
{klang:'musik-verspielt_1',ab:0,bis:deck,schleife:true,vol:.09,raus:.06},fl('musik-verspielt_1',deck,1.4,nicht,.08,{rein:.3,raus:.05}),fl('musik-warm_1',angst,-.10,kurz,.11,{rein:.3,raus:.08}),fl('musik-verspielt_2',abz,-.05,doch,.10,{rein:.05,raus:.5}),fl('musik-spannung_1',doch,-2.15,heu,.08,{rein:.3,raus:.2}),fl('musik-verspielt_2',kin,.02,da,.10,{rein:.06,raus:.4}),fl('musik-spannung_1',da,.0,liest,.08,{rein:.3,raus:.4}),fl('musik-verspielt_2',liest,.1,und,.055,{rein:.4,raus:.4}),fl('musik-verspielt_1',hoe,.20,null,.10,{rein:.08,raus:.02}),
// ---- 0 Turm: Teller knallt, Turm wackelt
a(0,.09,'alltag-tasse_laut',.75),{klang:'neu-kupfertoepfe_wackeln',ab:.12,von:.3,vol:.24,raus:.4},a(1.35,0,'mensch-schnauben_wut',.30),a(2.05,0,'alltag-schritte_teppich',.35),
// ---- 1 Abwasch
a(s1,.62,'effekt-whoosh_sanft',.20),a(abw,.03,'effekt-swish',.40,{tempo:.8}),a(abw,.52,'effekt-boing',.30,{tempo:1.2}),
// ---- 2 Beide Ohren, Plumps in den Sessel
a(bei,.02,'effekt-plopp',.30),a(ohr,.02,'effekt-plopp',.34,{tempo:1.15}),a(nix,.72,'neu-mehlsack_plumps',.45),a(nix,.80,'alltag-stuhl_knarrt',.35),a(nix,.84,'effekt-squeak',.14,{tempo:.7}),
// ---- 3 Gießkanne
a(alles,.18,'effekt-metal',.14,{tempo:.8}),{klang:'alltag-loeffel_ruehren',ab:alles,versatz:.62,vol:.26,bis:mue,raus:.2},a(mue,1.12,'alltag-keks_bricht',.28),a(mue,1.62,'mensch-schnauben_wut',.30),
// ---- 4 Topfdeckel
a(ihn,.55,'effekt-swish',.20,{tempo:.7}),a(deck,.34,'effekt-metal',.70),a(deck,.36,'neu-kupfertoepfe_wackeln',.40),a(deck,1.55,'alltag-papier_leicht',.34),
// ---- 5 Wecker
{klang:'effekt-bell',ab:wek,versatz:-.02,vol:.42,tempo:1.35,bis:chi,raus:.35},a(wek,.62,'alltag-tasse_ab',.30),a(wek,.95,'neu-klettverschluss',.25),a(wek,1.42,'mensch-schluck_tasse',.42),
// ---- 6 Chips
a(chi,.12,'neu-klettverschluss',.34,{tempo:1.2}),a(chi,.44,'neu-klettverschluss',.30,{tempo:1.1}),a(chi,.98,'effekt-swish',.26),a(chi,1.24,'neu-klettverschluss',.34,{tempo:1.25}),a(chi,1.55,'neu-klettverschluss',.28),
// ---- 7 bis 8 Nase an Nase, der heimliche Chip
a(nicht,.16,'mensch-seufzer_frau',.40),{klang:'alltag-schritte_teppich',ab:nicht,versatz:.55,vol:.34,bis:angst,raus:.4},a(angst,-1.98,'neu-klettverschluss',.22,{tempo:.8}),a(angst,-1.35,'alltag-keks_bricht',.90),a(angst,-1.22,'effekt-swish',.30),a(angst,-1.02,'alltag-papier_leicht',.30),
// ---- 9 Angst und Scham
a(schae,-.05,'alltag-seufzer_mann',.36),a(schae,.62,'neu-kupfertoepfe_wackeln',.16),a(kurz,.05,'effekt-plopp',.42),
// ---- 10 Flur
a(abz,.05,'neu-socken_rutschen',.40),a(abz,.62,'effekt-skid',.26),a(abz,1.15,'neu-socken_rutschen',.34),a(abz,1.55,'effekt-skid',.20,{tempo:1.15}),a(abz,1.35,'alltag-tuerklingel',.34),{klang:'alltag-schritte_stein',ab:abz,versatz:-.05,vol:.32,tempo:1.2,bis:doch,raus:.3},
// ---- 11 Hocker: Herzschlag, Schritte, Trommelwirbel bricht ab
{klang:'mensch-herzschlag_laut',ab:doch,versatz:-2.2,bis:doch,vol:.40,raus:.2},{klang:'alltag-schritte_stein',ab:doch,versatz:-2.25,vol:.30},a(doch,-.93,'neu-trommelwirbel_stopp',.26,{von:1.1}),a(doch,-.76,'effekt-plopp',.22),
// ---- 12 fragt nichts
a(A(13,'nichts'),.42,'neu-frau_hm',.42),
// ---- 13 Schreiben, Bitte vorlesen, Zeitung
{klang:'alltag-filzstift',ab:schr,versatz:.05,vol:.42,bis:bitte,raus:.1},a(bitte,.0,'effekt-swish',.22),a(vorl,1.06,'alltag-papier_schwer',.62),a(vorl,1.08,'neu-mehlsack_plumps',.26),a(vorl,1.26,'alltag-stuhl_knarrt',.32),
// ---- 14 Kinderspiel
a(heu,-.02,'alltag-papier_leicht',.36),a(kin,.95,'mensch-lachen_leise_mann',.36),
// ---- 15 Wagen und Tuch
{klang:'alltag-stuhl_rollt',ab:da,versatz:0,vol:.30,tempo:.95},a(stau,.12,'alltag-stoff_jacke',.42),a(stau,.20,'effekt-trommel',.42),a(wozu,-.70,'neu-einatmen_schreck_frau',.36),
// ---- 16 altes Foto
a(hund,-.02,'neu-holz_klopf',.36),a(hund,.13,'effekt-ding',.24),
// ---- 17 Schalter, der Sauger läuft bis SONNIG
a(liest,-1.38,'neu-hebelschalter',.38),{klang:'horror-motor_start_2',ab:liest,versatz:-1.78,von:.5,vol:.30,tempo:1.5,bis:liest,raus:.3},fl('neu-sternmotor_innen',liest,-1.30,son,.13,{tempo:1.6,rein:.35,raus:.02}),fl('neu-trafo_brummen',liest,-1.30,son,.12,{tempo:1.8,rein:.3,raus:.02}),
// ---- 19 immer lauter: Flattern und Stampfen, Riser bis zum Aus
fl('neu-waesche_flattert',gew,.9,son,.16,{rein:.8,raus:.02}),fl('neu-waesche_flattert',und,.6,son,.24,{tempo:1.35,rein:1.2,raus:.02}),{klang:'horror-spannung_steigt',ab:son,versatz:-2.45,von:2.0,bis:son,vol:.26,rein:.3,raus:.02},...[.35,.95,1.45,1.95,2.40].map((d,i)=>a(und,d,'neu-stiefel_fallen',.20+.04*i)),...[0,1,2].map(i=>a(mor,[1.0,1.40,1.70][i],'effekt-plopp',.24,{tempo:1+.12*i})),
// ---- 20 SONNIG: aus, Riss, Stille, dann die Uhr
a(son,-.06,'alltag-klick_trocken',.75),a(son,.05,'alltag-naht_reissen',.62),a(son,.03,'effekt-einschlag',.30),a(son,1.10,'mensch-erschrecken_mann',.50),a(son,2.25,'alltag-papier_leicht',.34),
// ---- 21 Erwischt: wieder an, drei Stufen
a(erw,.40,'alltag-klick_trocken',.60),fl('neu-sternmotor_innen',erw,.42,aber,.12,{tempo:1.6,rein:.2,raus:.02}),fl('neu-trafo_brummen',erw,.42,aber,.11,{tempo:1.8,rein:.2,raus:.02}),a(red,.06,'effekt-boing',.26,{tempo:.9}),a(aut,.10,'effekt-boing',.30,{tempo:1.05}),a(lau,.10,'effekt-boing',.36,{tempo:1.25}),
// ---- 22 aus, Mund zu, Lachen, Schürze
a(aber,.02,'alltag-klick_trocken',.70),a(aber,.10,'effekt-plopp',.34,{tempo:.8}),a(wenn,.10,'alltag-stuhl_knarrt',.30),a(hoe,.62,'neu-frau_prustet_los',.44),a(hoe,.78,'alltag-stoff_wolle',.42),
// ---- 23 Küche: Teller, Tuch
a(abt,.12,'alltag-tasse_laut',.70),{klang:'neu-kupfertoepfe_wackeln',ab:abt,versatz:.16,von:.3,vol:.18,raus:.3},a(bo,-.38,'effekt-swish',.44),
// ---- 24 Tuch landet, zweimal ans Ohr, der nächste Teller fliegt
a(bo,.36,'alltag-ablegen_weich',.55),a(bo,.10,'effekt-plopp',.26),a(oh,.08,'effekt-plopp',.30,{tempo:1.15}),a(nx,.05,'effekt-squeak',.24)];
