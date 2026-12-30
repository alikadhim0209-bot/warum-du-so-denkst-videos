// Klänge: alle an Sätzen und Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker
const SPITZ={'neu-seil_ziehen':1.42,'effekt-rumble':8.04,'effekt-crash':3.22,'effekt-thud':.74,'effekt-funken':.32,'effekt-boing':.14,'effekt-plopp':.12,'effekt-sprint_erde':2.56,'horror-spannung_steigt':4.4,'mensch-lachen_leise_frau':.5,'mensch-lachen_leise_mann':.24,'mensch-erschrecken_mann':.12,'mensch-held_kraft':.66,'mensch-aufatmen_mann':.26,'mensch-aufatmen_mann_2':.22,'neu-einatmen_schreck_frau':.11,'neu-mann_mhm':.27,'neu-mann_pfeift_unschuldig':.44,'neu-huhn':.58,'neu-mehlsack_plumps':.34,'neu-korb_knarzen':.30,'neu-rinderhufe_sand':2.89,'alltag-bauch_knurren':.22,'alltag-stift_schreibt':.6,'alltag-papier_schwer':1.06,'alltag-holzklotz':.58,'alltag-diele_knarrt':.70,'alltag-stoff_jacke':.68,'neu-holz_klopf':.02,'effekt-swish':.38,'effekt-whoosh_sanft':.54,'alltag-treffer_tief':.12,'mensch-klasse_erschrickt':.96,'neu-trommelwirbel_stopp':2.33};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>{const v=+(d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...o}:{klang,ab,versatz:v,vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.12,raus:.25,...o});
// Szenenanfänge wie in szene.js: S(nr, Szenenzeit, Klang, Lautstärke)
const SZ=[null,[A(2),-.62],[A(3),-.35],[A(4),-.50],[A(6),-.90],[A(7),-.80],[A(8,'Warum'),-.20],[A(9,'Nur'),-2.75],[A(9,'Nur'),-.12],[A(11),-.50],[A(12),-.52],[A(13,'Dann'),-3.05],[A(13,'Dann'),-.16],[A(13,'es'),1.02],[A(13,'Wo'),-2.42],[A(13,'Wo'),-.16],[A(13,'Der'),-.22],[A(15),-8.75],[A(15),-5.95],[A(15),-3.15],[A(15),-.12],[A(17),-.20],[A(19,'Diesmal'),-.20],[A(19,'Alles'),-.32]];
const S=(n,t,klang,vol,o)=>a(SZ[n][0],SZ[n][1]-.06+t,klang,vol,o),F=(klang,n,t,bis,vol,o)=>fl(klang,SZ[n][0],+(SZ[n][1]-.06+t).toFixed(3),bis,vol,o);
const krach={von:2.75,dauer:1.7,raus:.7},grollen={von:7.2,dauer:2.2,rein:.15,raus:.9};
const lucia=A(1),reisst=A(1,'reißt'),dach=A(1,'Dach'),und=A(2),rums=A(4),neb=A(5),auch=A(5,'auch'),das=A(6),dorf=A(6,'Dorf'),befehl=A(7),sonne=A(8,'Sonnenaufgang'),alles=A(8,'alles'),weg=A(8,'weg'),warum=A(8,'Warum'),frag=A(8,'Frag'),zieh=A(9),nur=A(9,'Nur'),ninoW=A(10,'Nino'),er=A(11),moer=A(11,'Mörtel'),gekl=A(11,'geklebt'),da=A(12),koen=A(12,'Königs'),dann=A(13,'Dann'),es=A(13,'es'),wo=A(13,'Wo'),welches=A(13,'Welches'),der=A(13,'Der'),lehnt=A(13,'lehnt'),ninos=A(14,'Ninos'),so=A(15),neue=A(16,'neue'),koenig=A(16,'König'),steuern=A(16,'Steuern'),graf=A(17),keine=A(18,'keine'),ohne=A(19,'ohne'),moertel=A(19,'Mörtel'),wieder=A(19,'wieder'),fort=A(19,'weg');
export default [{ende:.015,ab:0},
// ---- Raumklang: Nacht, Morgengrauen, Tag auf dem Dorfplatz, am Schluss wieder Nacht
{klang:'raum-grillen_nacht',ab:0,bis:da,schleife:true,vol:.12,raus:.5},F('effekt-wind',10,0,wo,.05,{rein:.5,raus:.6}),F('raum-voegel_garten',14,.2,der,.10,{rein:.8,raus:.4}),F('raum-voegel_garten',16,0,so,.05,{rein:.3,raus:.3}),F('raum-voegel_garten',20,0,A(19,'Diesmal'),.11,{rein:.3,raus:.4}),F('raum-grillen_nacht',22,.1,null,.12,{rein:.6,raus:.02}),
F('raum-menge_murmelt',7,0,nur,.07,{rein:.3,raus:.3}),
// ---- Musik
{klang:'musik-verspielt_1',ab:0,bis:rums,schleife:true,vol:.09,raus:.10},fl('musik-verspielt_1',neb,.5,befehl,.09,{rein:.3,raus:.3}),fl('musik-spannung_1',befehl,.0,zieh,.09,{rein:.3,raus:.3}),fl('musik-verspielt_2',zieh,.5,da,.09,{rein:.4,raus:.12}),fl('musik-spannung_1',da,.0,dann,.10,{rein:.2,raus:.15}),fl('musik-spannung_2',es,.6,lehnt,.09,{rein:.5,raus:.05}),F('musik-warm_1',19,2.2,graf,.09,{rein:.5,raus:.5}),fl('musik-verspielt_1',graf,.0,null,.09,{rein:.4,raus:.02}),
// 0 Seil, Knarren, erstes Bröckeln, Lachen
...[.24,.86,1.48,2.10].flatMap(x=>[a(0,x,'neu-korb_knarzen',.12),a(0,x+.14,'alltag-holzklotz',.10)]),
a(0,.10,'neu-seil_ziehen',.34,{von:.9}),a(0,.55,'mensch-lachen_leise_frau',.22),a(reisst,.1,'neu-seil_ziehen',.32),a(dach,.05,'neu-korb_knarzen',.26),a(dach,.35,'alltag-holzklotz',.24),
// 1 Dach fällt nach innen, Staub, Jubel
S(1,.30,'effekt-boing',.12),S(1,.72,'effekt-crash',.40,krach),S(1,.80,'effekt-rumble',.30,grollen),S(1,.95,'effekt-thud',.26),S(1,1.45,'mensch-lachen_leise_frau',.20),S(1,1.85,'alltag-stoff_jacke',.12),
// 2 Löffel, Huhn schaut
S(2,.25,'neu-huhn',.22),S(2,2.05,'alltag-tasse_ab',.16),
// 3 Nachbarn: Rums, Schüssel fliegt und landet auf dem Kopf
S(3,.35,'neu-seil_ziehen',.26,{von:.9,dauer:1}),a(rums,.10,'effekt-crash',.42,krach),a(rums,.18,'effekt-rumble',.28,grollen),a(auch,.05,'mensch-erschrecken_mann',.24),a(auch,.18,'effekt-swish',.18),S(3,2.02,'neu-mehlsack_plumps',.16),S(3,2.04,'effekt-boing',.18),
// 4 Ein Dach nach dem anderen
S(4,.10,'effekt-whoosh_sanft',.20),...[.42,.72,1.02,1.32,1.62,1.92].flatMap((x,i)=>[S(4,x+.38,'effekt-crash',.20+.02*(i%3),{von:2.9,dauer:1.1,raus:.6}),S(4,x+.42,'effekt-thud',.20)]),S(4,1.5,'effekt-rumble',.24,{von:6.6,dauer:3.0,rein:.4,raus:1}),
// 5 Bote rollt den Befehl aus
S(5,.55,'alltag-papier_schwer',.26),a(sonne,.0,'effekt-ding',.10),a(alles,.0,'effekt-trommel',.26,{dauer:.8,raus:.3}),a(weg,.0,'effekt-trommel',.32),
// 6 Lucia drückt Nino das Seil in die Hand
a(frag,.05,'neu-seil_ziehen',.22,{von:.9,dauer:1}),a(zieh,.05,'effekt-swish',.24),a(zieh,.20,'effekt-sprint_erde',.28,{von:2.2,dauer:1.3,raus:.5}),a(zieh,.25,'mensch-erschrecken_mann',.22),a(zieh,.55,'neu-seil_ziehen',.28,{von:1.0,dauer:1.2}),
// 7 Steinkette im Takt
...[0,1,2,3,4].map(i=>S(7,.23+.46*i,'alltag-holzklotz',.22-.02*(i%2))),S(7,1.30,'neu-korb_knarzen',.16),S(7,2.35,'effekt-crash',.16,{von:2.95,dauer:.9,raus:.5}),
// 8 Nur dieses Haus steht, Nino klopft daran
a(nur,.0,'effekt-funken',.20),a(ninoW,.30,'neu-holz_klopf',.36),a(ninoW,.52,'neu-holz_klopf',.36),a(ninoW,.85,'neu-mann_mhm',.22),
// 9 Truhe auf, Eimer raus
S(9,.35,'alltag-diele_knarrt',.26),a(moer,-.08,'neu-korb_knarzen',.24),a(moer,.15,'neu-einatmen_schreck_frau',.24),a(gekl,.05,'alltag-stoff_jacke',.14),
// 10 Reiter am Horizont, alle erstarren
S(10,.55,'neu-rinderhufe_sand',.24,{von:2.3,dauer:3.0,rein:.3,raus:.5}),a(da,.0,'effekt-trommel',.26),a(koen,.0,'effekt-trommel',.32),a(koen,.12,'neu-einatmen_schreck_frau',.26),fl('mensch-herzschlag_laut',koen,.3,dann,.10,{raus:.4}),
// 11 Alle am Seil, es rutscht ab, der Kegel plumpst
S(11,.30,'mensch-held_kraft',.24),S(11,.55,'neu-seil_ziehen',.34),S(11,1.08,'effekt-boing',.26),...[0,1,2,3,4].map(i=>S(11,1.46+.11*i,'neu-mehlsack_plumps',.30-.03*i)),S(11,1.50,'effekt-thud',.20),S(11,2.45,'effekt-whoosh_sanft',.16),S(11,2.62,'neu-huhn',.24),
// 12 Finger hoch, Idee
a(dann,.12,'effekt-swish',.14),a(dann,.42,'effekt-ding',.26),
// 13 Steine wandern auf das weiße Haus
...[0,1,2,3,4,5,6,7,8].map(i=>S(13,.18+.27*i,'alltag-holzklotz',.18+.012*i)),S(13,1.6,'neu-rinderhufe_sand',.16,{von:1.9,dauer:2.4,rein:.4,raus:.4}),S(13,2.45,'horror-spannung_steigt',.16,{von:1.8,dauer:3.0,rein:.5,raus:.3}),
// 14 Letzter Stein, Sprung, alle setzen sich
S(14,.45,'alltag-holzklotz',.28),S(14,.95,'effekt-swish',.18),S(14,1.52,'neu-mehlsack_plumps',.24),S(14,1.60,'alltag-diele_knarrt',.16),a(wo,-.30,'neu-rinderhufe_sand',.20,{von:2.2,dauer:1.1,rein:.2,raus:.3}),
// 15 Karte hoch, unschuldiges Pfeifen, Karte umgedreht
a(wo,.05,'alltag-papier_schwer',.20),a(welches,.95,'alltag-papier_schwer',.28),a(welches,1.35,'neu-mann_pfeift_unschuldig',.24),
// 16 Hut ab, anlehnen, Schreck
a(der,.45,'alltag-stoff_jacke',.18),a(lehnt,.35,'alltag-stoff_jacke',.20),a(lehnt,.55,'alltag-holzklotz',.20),a(ninos,.05,'mensch-erschrecken_mann',.28),a(ninos,.10,'neu-einatmen_schreck_frau',.20),
// 17 Ein Stein wackelt, fällt, das Huhn schaut heraus (davor kurzer Anstieg)
{klang:'horror-spannung_steigt',ab:so,versatz:-9.65,von:2.9,dauer:1.52,vol:.18,rein:.3,raus:.03},S(17,.36,'neu-korb_knarzen',.20),S(17,.98,'alltag-treffer_tief',.30),S(17,.98,'alltag-holzklotz',.36),S(17,1.35,'neu-huhn',.26),S(17,1.70,'neu-mehlsack_plumps',.14),F('mensch-herzschlag_laut',17,1.8,null,.11,{dauer:2.7,raus:.3}),
// 18 Huhn klettert, springt in den Hut, legt ein Ei
S(18,.30,'neu-huhn',.24),S(18,.82,'effekt-swish',.14),S(18,1.28,'effekt-plopp',.18),S(18,1.50,'neu-huhn',.30),S(18,1.62,'effekt-plopp',.34),S(18,1.70,'effekt-ding',.16),
// 19 Blicke, Bauchknurren, der Stein geht zurück, alle atmen auf
F('mensch-herzschlag_laut',19,.0,null,.08,{dauer:.9,raus:.1}),S(19,.96,'alltag-bauch_knurren',.38),S(19,1.20,'neu-korb_knarzen',.18),S(19,1.86,'alltag-holzklotz',.36),S(19,2.20,'mensch-aufatmen_mann',.28),S(19,2.34,'mensch-aufatmen_mann_2',.18),...[0,1,2,3].map(i=>S(19,2.62+.07*i,'neu-mehlsack_plumps',.30-.04*i)),
// 20 Abreiten, Karte, Geldtruhe
S(20,.6,'neu-rinderhufe_sand',.20,{von:2.2,dauer:2.6,rein:.3,raus:.7}),a(neue,.05,'alltag-stift_schreibt',.26,{dauer:1.3,raus:.3}),a(koenig,-.02,'neu-mehlsack_plumps',.20),a(koenig,.25,'alltag-diele_knarrt',.26),a(steuern,.15,'effekt-plopp',.28),
// 21 Zettel über die Mauer, Hammer im Takt, Groschen fällt
S(21,.35,'alltag-papier_schwer',.22),...[.20,.72,1.24,1.76].map(x=>S(21,x,'neu-holz_klopf',.24)),a(keine,.25,'neu-klaps_stoff',.24),a(keine,.45,'effekt-ding',.20),a(A(18,'Steuern'),.45,'mensch-lachen_leise_frau',.20),a(A(18,'Steuern'),.55,'mensch-lachen_leise_mann',.18),
// 22 Eimer weg, Stein in die Arme
a(ohne,-.05,'neu-korb_knarzen',.22),a(moertel,.32,'alltag-holzklotz',.22),a(moertel,.36,'effekt-boing',.12),a(moertel,.80,'mensch-lachen_leise_frau',.20),
// 23 Bote rennt heran, Lucia legt sich wieder ins Seil: weiter in Bild 0
S(23,.55,'effekt-sprint_erde',.24,{von:1.9,dauer:1.6,rein:.2,raus:.4}),a(fort,.05,'effekt-trommel',.22,{dauer:.9,raus:.4}),a(fort,.62,'neu-seil_ziehen',.32,{von:.6,raus:.02}),a(fort,.95,'neu-korb_knarzen',.20,{raus:.02})
];
