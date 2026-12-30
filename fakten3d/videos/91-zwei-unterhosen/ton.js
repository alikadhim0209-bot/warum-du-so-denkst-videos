// Klänge: alle an Sätzen und Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker; r(t) rechnet Szenenzeit in Ankerzeit um
const SPITZ={'alltag-naht_reissen':.08,'neu-waesche_flattert':.26,'effekt-swish':.38,'horror-schaufel_erde_1':.08,'horror-schaufel_erde_2':.02,'horror-schaufel_erde_3':.08,'horror-schaufel_erde_4':1.46,'effekt-holz_treffer':0,'alltag-papier_leicht':.36,'alltag-papier_schwer':1.06,'neu-hauch':.21,'alltag-stoff_jacke':.68,'neu-klaps_stoff':.05,'effekt-boing':.14,'neu-besen_fegt':.24,'effekt-whoosh_sanft':.54,'effekt-whoosh2':.56,'effekt-flap':1.12,'effekt-donner':.40,'effekt-skid':.5,'effekt-splash':.86,'neu-laub_rascheln':.34,'neu-einatmen_schreck_frau':.11,'neu-sand_schieben':1.24,'neu-mehlsack_plumps':.34,'effekt-plopp':.12,'neu-frau_hm':.06,'effekt-snore':2.04,'alltag-stuhl_knarrt':.54,'effekt-metal':.24,'neu-tropfen_blecheimer':.02,'mensch-schnauben_wut':.20,'effekt-ding':0,'effekt-hop':.42,'effekt-wind':.62,'effekt-kirchenglocke':.12,'effekt-tada':.02,'effekt-applause':.72,'effekt-laugh':.70,'neu-trommelwirbel_stopp':2.33,'neu-seil_ziehen':1.42,'neu-trippeln_matte':1.99,'neu-faden_schnappt':.01,'neu-frau_prustet_los':.83,'neu-husten_kurz':.07,'effekt-ring_klang':.08,'mensch-klasse_erschrickt':.96,'effekt-munch':.58,'effekt-chirp':.28,'effekt-squeak':0,'mensch-lachen_leise_frau':.5,'effekt-aufladen':1.98,'effekt-wisch_schnell':.20,'neu-holz_klopf':.02,'alltag-seufzer_mann':.28,'eigene-crew-jubel':.46};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>{const v=+(d-(SPITZ[klang]-(o.von||0))/(o.tempo||1)).toFixed(3);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...o}:{klang,ab,versatz:v,vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.12,raus:.25,...o});
const r=t=>+(t-.06).toFixed(3);
const un=A(1),sch=A(2),gew=A(2,'gewinnt'),wer=A(3),sei=A(3,'seine'),kop=A(3,'Kopf'),s60=A(4),tag=A(4,'Tage'),hz=A(5),zu=A(6,'zuckt'),loe=A(7),wf=A(8,'Wer'),dap=A(8,'da'),ud=A(9),schn=A(10,'schnarcht'),die=A(11),schw=A(12),hun=A(12,'Hunderte'),nur=A(13),wz=A(13,'wozu'),let_=A(14),dorf=A(15),uh=A(16),wie=A(17,'wie'),mar=A(18),marw=A(18,'Martas'),gum=A(19),gumw=A(19,'Gummi'),mom=A(20),hin=A(21,'Hinten'),gwi=A(21,'gewinnt'),gwn=A(21,'Gewonnen'),zer=A(21,'zerfressene'),denn=A(22,'Denn'),mde=A(22,'Martas'),kru=A(23),leer=A(24,'leer'),noc=A(25),jet=A(26,'Jetzt'),fel=A(26,'Feld');
export default [{ende:.015,ab:0},
// ---- Raumklang: Garten am Tag, Regen, Grillen, Gemurmel des Dorfes
{klang:'raum-voegel_garten',ab:0,bis:hz,schleife:true,vol:.10,raus:.6},fl('raum-regen_draussen',hz,-2.55,hz,.12,{rein:.12,raus:.12}),fl('raum-grillen_nacht',hz,-.10,die,.11,{rein:.15,raus:.15}),fl('raum-voegel_garten',die,-.10,null,.10,{rein:.15,raus:.02}),fl('raum-menge_murmelt',schw,0,nur,.10,{rein:.2,raus:.6}),fl('raum-menge_murmelt',let_,.1,mar,.11,{rein:.5,raus:.6}),fl('raum-menge_murmelt',gumw,.4,mom,.10,{rein:.4,raus:.1}),fl('raum-menge_murmelt',denn,.4,noc,.07,{rein:.6,raus:.3}),
// ---- Musik: Ukulele im Wettstreit, Spannung in der Nacht, Stille beim Umdrehen des Zettels
{klang:'musik-froehlich_ukulele',ab:0,bis:hz,schleife:true,vol:.10,raus:.9},fl('musik-spannung_1',hz,.1,wf,.10,{rein:.6,raus:.6}),fl('musik-verspielt_2',ud,.0,die,.09,{rein:.2,raus:.1}),fl('musik-froehlich_ukulele',die,-.05,wz,.10,{rein:.05,raus:.4}),fl('musik-verspielt_2',let_,-.1,mar,.09,{rein:.4,raus:.4}),fl('musik-verspielt_2',gumw,.42,hin,.09,{rein:.15,raus:.06}),fl('musik-froehlich_ukulele',mde,-.05,null,.10,{rein:.15,raus:.02}),
// 0 Loch: Schachtel auf, Hosen fliegen, Udo schnappt zu, Marta greift daneben
a(0,.09,'alltag-naht_reissen',.18),a(0,.28,'neu-waesche_flattert',.30),a(0,.42,'effekt-swish',.22),a(0,.62,'neu-klaps_stoff',.22),a(0,1.42,'neu-waesche_flattert',.32,{tempo:1.2}),a(0,1.62,'effekt-whoosh_sanft',.16),
// 1 Zuschaufeln
...[.24,1.02,1.80].map((d,i)=>a(un,d,'horror-schaufel_erde_'+[1,3,1][i],.24)),...[.42,1.20,1.98].map(d=>a(un,d,'neu-sand_schieben',.14,{tempo:1.3})),a(un,2.45,'neu-hauch',.12),
// 2 Zettel festnageln, Brust klopfen, Fähnchen
a(sch,r(.12),'alltag-papier_leicht',.20),a(gew,.30,'effekt-holz_treffer',.36),...[.96,1.31].map(d=>a(gew,d,'neu-klaps_stoff',.12)),a(gew,1.25,'horror-schaufel_erde_2',.12),
// 3 Karton auf die Vogelscheuche, Handschlag
a(wer,r(.45),'alltag-stoff_jacke',.14),a(sei,-.02,'neu-klaps_stoff',.24),a(sei,.02,'effekt-boing',.16),a(kop,.10,'neu-klaps_stoff',.22),...[.42,.84].map(d=>a(kop,.10+d,'alltag-stoff_jacke',.10,{tempo:1.6})),
// 4 Zeitraffer: Sonne rast, Besen fegt, Falter
a(s60,.45,'effekt-whoosh_sanft',.20),...[.10,.35,.60,.85].map(d=>a(s60,d,'neu-besen_fegt',.20,{tempo:1.5})),...[.62,.98].map(d=>a(tag,d,'neu-besen_fegt',.18)),a(tag,1.25,'effekt-flap',.14),...[1.42,1.76,2.10].map(d=>a(tag,d,'effekt-wisch_schnell',.13)),
// 5 Gewitter, Rutsch, Fähnchen gerade
a(hz,-2.36,'effekt-donner',.34),a(hz,-1.50,'effekt-splash',.28),a(hz,-1.30,'effekt-skid',.20),a(hz,-.68,'effekt-donner',.18,{tempo:.8}),a(hz,-.42,'neu-holz_klopf',.18),
// 6 Nacht: es zuckt
a(zu,-1.0,'neu-laub_rascheln',.18),...[.04,.32,.58].map(d=>a(zu,d,'neu-laub_rascheln',.28,{tempo:1.3})),a(zu,.16,'neu-einatmen_schreck_frau',.26),a(zu,1.55,'neu-laub_rascheln',.18),
// 7 Graben, ziehen, plumpsen
...[-2.14,-1.72,-1.34].map((d,i)=>a(loe,d,['horror-schaufel_erde_2','neu-sand_schieben','horror-schaufel_erde_2'][i],.24,{tempo:1.3})),a(loe,-1.00,'neu-waesche_flattert',.20),a(loe,-.52,'neu-mehlsack_plumps',.30),a(loe,-.45,'effekt-metal',.08),
// 8 Loch in der Hose, Tuch sinkt
a(loe,.04,'effekt-plopp',.24),a(wf,.10,'neu-waesche_flattert',.26),a(dap,.50,'neu-frau_hm',.24),
// 9 Lichtkegel, Schnarchen
a(ud,.14,'effekt-whoosh2',.20),a(schn,.42,'effekt-snore',.30,{von:.9}),a(schn,1.70,'effekt-snore',.28,{von:.9}),a(ud,.45,'alltag-stuhl_knarrt',.14),
// 10 Eimerjagd
a(die,-2.42,'neu-laub_rascheln',.20,{tempo:1.4}),a(die,-2.32,'effekt-metal',.30),a(die,-1.78,'neu-laub_rascheln',.20,{tempo:1.4}),a(die,-1.31,'effekt-metal',.30),a(die,-.86,'neu-tropfen_blecheimer',.20),a(die,-.62,'neu-laub_rascheln',.24,{tempo:1.3}),a(die,-.30,'mensch-schnauben_wut',.22),
// 11 Gartenhang
a(die,.04,'effekt-ding',.24),a(die,.22,'neu-waesche_flattert',.24),a(die,.10,'effekt-hop',.16),a(die,1.42,'effekt-hop',.16),a(die,1.60,'neu-waesche_flattert',.18),
// 12 Hunderte
a(schw,.10,'effekt-hop',.18),a(schw,.50,'effekt-whoosh_sanft',.20),a(hun,.42,'horror-schaufel_erde_1',.22),a(hun,.70,'horror-schaufel_erde_4',.20),
// 13 Marta am Zettel, Zack
fl('effekt-wind',nur,-1.0,wz,.10,{rein:.2,raus:.3}),a(nur,-.10,'alltag-papier_leicht',.24),a(wz,.30,'neu-frau_hm',.18,{tempo:1.05}),a(wz,.52,'effekt-holz_treffer',.40),a(wz,.54,'neu-einatmen_schreck_frau',.20),a(wz,1.05,'effekt-wisch_schnell',.10),a(wz,1.32,'effekt-wisch_schnell',.10),
// 14 Dorf
a(let_,.10,'effekt-kirchenglocke',.18),...[.55,.72,.89,1.06].map((d,i)=>a(let_,d,'effekt-hop',.10,{tempo:1+.08*i})),a(dorf,1.10,'alltag-stoff_jacke',.10),
// 15 Udos Hose
a(uh,.20,'horror-schaufel_erde_3',.26),a(uh,.66,'neu-sand_schieben',.16,{tempo:1.4}),a(wie,.05,'neu-waesche_flattert',.30),a(wie,.30,'neu-hauch',.20),a(wie,.62,'effekt-tada',.24),a(wie,1.15,'effekt-applause',.24),a(wie,1.10,'eigene-crew-jubel',.18),...[.82,1.27,1.72].map(d=>a(wie,d,'neu-holz_klopf',.12)),
// 16 Marta zieht: Wirbel bis zum Schnapp
a(mar,.15,'neu-sand_schieben',.18),a(marw,1.35,'neu-seil_ziehen',.24),a(gum,-.02,'neu-trommelwirbel_stopp',.24),a(marw,1.9,'neu-trippeln_matte',.12),
// 17 Schnapp, Stroh, Gelächter
a(gum,.0,'neu-faden_schnappt',.40),a(gum,.43,'neu-mehlsack_plumps',.30),a(gum,.47,'neu-laub_rascheln',.26),a(gumw,.55,'neu-frau_prustet_los',.28),a(gumw,.85,'effekt-laugh',.24),a(gumw,1.35,'neu-mehlsack_plumps',.18),
// 18 Krone, Kiste, Zettel
a(mom,-1.48,'effekt-boing',.18),a(mom,-1.05,'alltag-papier_schwer',.24,{von:.55}),a(mom,-.82,'effekt-holz_treffer',.24),a(mom,-1.30,'effekt-laugh',.16),a(mom,-.40,'effekt-applause',.18),
// 19 Er liest
a(hin,.15,'alltag-papier_leicht',.20),a(gwi,.58,'neu-husten_kurz',.18),a(gwi,.62,'effekt-boing',.09,{tempo:1.4}),fl('effekt-aufladen',gwn,-1.15,gwn,.07,{schleife:false,von:.9,raus:.05}),
// 20 Rückseite
a(gwn,.06,'alltag-papier_leicht',.20),a(zer,0,'effekt-ring_klang',.30),a(zer,.18,'mensch-klasse_erschrickt',.18),a(zer,1.08,'neu-klaps_stoff',.20),a(zer,1.18,'neu-einatmen_schreck_frau',.18),a(denn,.35,'effekt-whoosh_sanft',.10),
// 21 Es wimmelt
a(mde,.35,'effekt-munch',.16),a(mde,.60,'neu-laub_rascheln',.14),a(mde,1.10,'effekt-chirp',.12),a(mde,1.55,'effekt-munch',.12),a(mde,2.05,'effekt-chirp',.10),a(mde,2.45,'mensch-lachen_leise_frau',.16),
// 22 Udos Krümel
a(kru,.45,'neu-sand_schieben',.20),a(kru,.95,'effekt-squeak',.12),a(noc,-.68,'neu-klaps_stoff',.24),a(noc,-.62,'effekt-boing',.12),a(noc,-.35,'mensch-lachen_leise_frau',.16),
// 23 Noch mal
a(jet,.05,'neu-waesche_flattert',.22),a(fel,.40,'effekt-swish',.26),a(fel,.62,'neu-waesche_flattert',.30),a(jet,-.35,'mensch-lachen_leise_frau',.14)];
