// Ton: jedes Geräusch liegt mit seinem gemessenen Höhepunkt auf dem Bild. Alles hängt an Sätzen und Wörtern, nie an festen Filmsekunden
const SPITZ={'neu-seil_ziehen':1.42,'mensch-held_kraft':.66,'mensch-schnauben_wut':.20,'mensch-schnauben_wut_2':.26,'mensch-schnauben_wut_3':.16,'horror-mast_aechzt_1':2.58,'effekt-thud':.74,'effekt-plopp_2':.22,'horror-schaufel_erde_1':.08,'horror-schaufel_erde_2':.02,'effekt-einschlag':.42,'effekt-kette':.34,'neu-paketwaage':1.06,'alltag-stoff_jacke':.68,'effekt-swish':.38,'horror-klassentreffen_kreide_schreibt':1.42,'effekt-ding':0,'neu-eiswuerfel_krug':1.68,'mensch-schluck_tasse':.66,'mensch-aufatmen_mann':.26,'effekt-hop':.42,'neu-klaps_stoff':.05,'neu-trommelwirbel_stopp':2.33,'effekt-boing':.14,'effekt-tada':.02,'effekt-gasp':1.14,'mensch-lachen_leise_frau_2':.82,'alltag-kind_schnuppert':.20,'alltag-bauch_knurren':.22,'horror-spannung_steigt':4.40,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'effekt-munch':.58,'effekt-splat':.04,'neu-frau_prustet_los':.83,'effekt-whoosh_sanft':.54,'neu-loewe_brummt_verlegen':.11,'neu-gabel_fliesen':.07,'neu-holz_klopf':.02,'mensch-lachen_leise_mann':.24,'mensch-lachen_leise_mann_2':.76};
const W=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
// a(Anker, Abstand zum Anker, Klang, Lautstärke): der Höhepunkt liegt auf Anker + Abstand
const a=(ab,d,klang,vol,o={})=>({klang,ab,versatz:+(d-((SPITZ[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o});
// Schleife von Anker + d bis zum nächsten Anker
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis?{bis}:{}),schleife:true,vol,rein:.35,raus:.4,...o});
const KR='horror-klassentreffen_kreide_schreibt';
export default [{ende:.015,ab:0},
  // Raumklang: Garten durchgehend, im Versuch die Halle (nur leise Raumstille)
  fl('raum-voegel_garten',0,0,W(18),.16,{rein:.01,raus:.25}),fl('raum-voegel_garten',W(19,'schwächer'),-.10,null,.16,{rein:.25,raus:.01}),
  fl('alltag-uhr_tickt',W(18),0,W(19,'schwächer'),.12,{rein:.1,raus:.15}),
  // Musik: verspielt, vor der Wendung Spannung, dann Stille auf dem Tuch, wieder verspielt
  fl('musik-verspielt_1',0,0,W(2,'gräbt'),.13,{rein:.01,raus:.10}),fl('musik-verspielt_1',W(2,'Eine'),0,W(3,'blind'),.12,{von:8,rein:.2,raus:.06}),
  fl('musik-verspielt_2',W(4,'Erst'),-.1,W(5,'Strich'),.12,{rein:.25,raus:.2}),fl('musik-verspielt_1',W(6),-.15,W(7),.13,{von:14,rein:.2,raus:.3}),
  fl('musik-verspielt_2',W(7,'Hinter'),0,W(8,'bleibt'),.12,{von:10,rein:.2,raus:.05}),fl('musik-spannung_1',W(9),0,W(12,'Warum'),.11,{rein:.4,raus:.2}),
  fl('musik-spannung_1',W(12,'Warum'),0,W(14,'reißt'),.13,{von:14,rein:.2,raus:.05}),fl('musik-verspielt_2',W(15,'hält'),0,W(18),.13,{von:4,rein:.1,raus:.2}),
  fl('musik-verspielt_1',W(18),0,W(19,'schwächer'),.10,{von:18,rein:.2,raus:.2}),fl('musik-verspielt_1',W(20),-.1,null,.14,{von:4,rein:.2,raus:.01}),
  // 1 Rucke am Seil
  a(0,.10,'neu-seil_ziehen',.34,{von:1.34}),a(0,.12,'mensch-held_kraft',.20,{tempo:.9,von:.57}),a(0,.96,'mensch-schnauben_wut',.22),a(0,1.82,'neu-seil_ziehen',.24),a(0,1.82,'mensch-schnauben_wut_3',.24),a(W(0,'nicht'),.02,'effekt-swish',.24),a(W(0,'nicht'),.24,'effekt-thud',.28),
  // 2 Stirn an Stirn
  a(W(0,'Jan'),.12,'mensch-schnauben_wut_2',.30),a(W(0,'Jan'),1.02,'mensch-schnauben_wut',.28,{tempo:.92}),a(W(0,'Jan'),1.75,'mensch-schnauben_wut_3',.30),
  // 3 Stumpf ächzt, sechs plumpsen
  a(W(1),.42,'horror-mast_aechzt_1',.24,{von:1.3,dauer:2.2,raus:.4}),...[0,1,2,3,4,5].flatMap(i=>[a(W(1),1.28+i*.16,'effekt-thud',.24-.01*i,{tempo:1.05+.06*i}),a(W(1),1.28+i*.16,'effekt-plopp_2',.16,{tempo:.85+.08*i})]),
  // 4 Schaufel
  a(W(2,'gräbt'),-.12,'horror-schaufel_erde_1',.42),a(W(2,'gräbt'),-.12,'effekt-thud',.26),a(W(2,'gräbt'),.62,'effekt-swish',.24),
  // 5 Waage
  a(W(2,'Eine'),.46,'effekt-einschlag',.16,{dauer:1.2,raus:.6}),a(W(2,'Eine'),.48,'neu-paketwaage',.30),a(W(2,'Faulpelz'),-.45,'effekt-kette',.40),a(W(2,'Faulpelz'),-.30,'effekt-ding',.10,{dauer:.7,raus:.5}),
  // 6 Tuch
  a(W(3,'blind'),-.12,'alltag-stoff_jacke',.34),a(W(3,'blind'),0,'effekt-swish',.26),...[.55,.95,1.3].map(d=>a(W(3,'blind'),d,'neu-klaps_stoff',.34)),
  // 7 Jan allein
  a(W(4,'Erst'),.50,'neu-seil_ziehen',.32),a(W(4,'Erst'),.70,'mensch-held_kraft',.22,{tempo:.92}),a(W(5),-1.95,'neu-seil_ziehen',.26,{tempo:1.1}),a(W(5),-1.36,'neu-trommelwirbel_stopp',.13),a(W(5),-1.36,'effekt-ding',.18),a(W(5),-.62,'effekt-gasp',.13),
  // 8 Kreide
  a(W(5,'malt'),.25,KR,.26,{von:1.2,dauer:1.5,raus:.12}),a(W(5,'Strich'),.90,'effekt-thud',.14,{tempo:1.4}),
  // 9 Limo
  a(W(6),.10,'neu-eiswuerfel_krug',.26),a(W(6),.62,'mensch-schluck_tasse',.36),a(W(6),.98,'mensch-schluck_tasse',.30,{tempo:1.08}),a(W(6),1.36,'mensch-aufatmen_mann',.34),a(W(6),1.55,'alltag-kind_schnuppert',.18,{tempo:.8}),a(W(6),1.85,'effekt-hop',.13),
  // 10 alle greifen
  a(W(7),.35,'neu-klaps_stoff',.30),a(W(7),.90,'alltag-stoff_jacke',.26),a(W(7,'Hinter'),-.35,'neu-seil_ziehen',.32),
  // 11 Stampfen und Ächzen, niemand zu sehen
  ...[0,1,2,3,4,5,6,7,8].map(i=>a(W(7,'Hinter'),.16+i*.22,'effekt-thud',.22,{tempo:1.12+.10*(i%3)})),a(W(7,'stampft'),.10,'mensch-schnauben_wut',.26),a(W(7,'ächzt'),.10,'mensch-held_kraft',.20,{tempo:.80}),a(W(7,'ächzt'),1.05,'neu-loewe_brummt_verlegen',.26),a(W(7,'ächzt'),1.55,'effekt-thud',.20),a(W(7,'ächzt'),1.90,'mensch-held_kraft',.16,{tempo:.76}),
  // 12 Zeiger bleibt stehen
  a(W(8,'bleibt'),0,'effekt-ding',.10,{tempo:.8,dauer:.7,raus:.5}),a(W(8,'bleibt'),.05,'effekt-boing',.13,{tempo:.8}),...[.38,.72,1.06].map(d=>a(W(8,'Strich'),d,'neu-holz_klopf',.26,{tempo:1.3})),
  // 13
  a(W(9,'schwächer'),.02,'effekt-whoosh_sanft',.15),a(W(9,'allein'),.62,'mensch-aufatmen_mann',.14,{tempo:1.35}),
  // 14 zwei zu laute Schritte
  a(W(10),-.45,'neu-seil_ziehen',.26),a(W(10,'loslassen'),1.0,'horror-schaufel_erde_2',.24,{dauer:.5,raus:.2,tempo:.9}),a(W(10,'loslassen'),1.0,'effekt-thud',.30),a(W(10,'loslassen'),1.36,'effekt-thud',.26,{tempo:.94}),
  // 15 Fliege, zweiter Strich
  fl('neu-bienen_summen',W(10,'Der'),-.06,W(10,'rührt'),.10,{von:5,tempo:1.5,rein:.02,raus:.08}),a(W(10,'ruft'),.10,KR,.24,{von:1.2,dauer:.75,raus:.1}),fl('neu-bienen_summen',W(10,'ruft'),-.10,W(10,'Mia'),.08,{von:5,tempo:1.5,rein:.03,raus:.1}),
  // 16 Jubel
  a(W(11),.12,'effekt-swish',.26),a(W(11),.20,'effekt-tada',.13),a(W(12,'nie'),.05,'neu-klaps_stoff',.30),
  // 17 Mia prustet
  a(W(12,'Warum'),.40,'effekt-gasp',.12,{tempo:1.2}),a(W(12,'Warum'),.80,'neu-klaps_stoff',.24),a(W(12,'hält'),1.0,'mensch-schnauben_wut_3',.10,{tempo:1.5}),
  // 18 Schnuppern, Magen
  a(W(13),.55,'alltag-kind_schnuppert',.30,{tempo:.85}),a(W(13),1.40,'alltag-kind_schnuppert',.30,{tempo:.8}),a(W(13,'Kuchen'),.62,'alltag-bauch_knurren',.36),
  a(W(14,'reißt'),.10,'horror-spannung_steigt',.10,{von:2.6}),
  // 19 Tuch weg, Finger sinkt
  a(W(14,'reißt'),.16,'alltag-stoff_jacke',.34),a(W(14,'reißt'),.42,'effekt-swish',.30),a(W(14,'runter'),1.0,'effekt-boing',.10,{tempo:.55}),
  // 20 die Bank
  ...[0,1,2,3,4,5,6,7].map(i=>a(W(15),-2.45+i*.23,'effekt-thud',.20+.01*i,{tempo:1.15+.08*(i%3)})),a(W(15),-2.35,'mensch-held_kraft',.15,{tempo:.78}),a(W(15),-1.95,'effekt-munch',.24,{dauer:1.5,raus:.3}),a(W(15),-1.62,'neu-loewe_brummt_verlegen',.24,{tempo:1.1}),a(W(15),-1.18,'neu-klaps_stoff',.26),a(W(15),-.92,'mensch-held_kraft',.18,{tempo:.82}),a(W(15),-.62,'mensch-erschrecken_mann',.24),a(W(15),-.20,'effekt-splat',.44),
  // 21 Gabeln, Mia platzt
  a(W(15),.25,'alltag-stoff_jacke',.18),a(W(15,'Seil'),-.20,'effekt-swish',.26),a(W(15,'Seil'),-.08,'effekt-ding',.12,{tempo:1.4,dauer:.6,raus:.4}),a(W(15,'hält'),.45,'neu-frau_prustet_los',.26,{tempo:1.12}),
  // 22 Beweis
  a(W(16,'Jan'),.17,'neu-holz_klopf',.28,{tempo:1.2}),a(W(16,'wieder'),.22,'neu-holz_klopf',.28,{tempo:1.35}),a(W(17,'Warum'),.30,'neu-klaps_stoff',.20),a(W(17,'schwächer'),.55,'effekt-boing',.09,{tempo:.7}),
  // 23 Versuch
  a(W(18),.35,'neu-seil_ziehen',.28),a(W(19,'Helfer'),.05,'effekt-whoosh_sanft',.16),...[0,1,2,3,4].map(i=>a(W(19,'Helfer'),.20+i*.26,'effekt-thud',.20,{tempo:1.2+.1*(i%3)})),a(W(19,'glaubte'),.15,'mensch-held_kraft',.13,{tempo:.8}),a(W(19,'schwächer'),.80,'mensch-aufatmen_mann',.24,{tempo:.8}),
  // 24 Schaufel
  a(W(20),.25,'horror-schaufel_erde_2',.36,{dauer:1,raus:.3}),a(W(20,'Schaufel'),.12,'neu-klaps_stoff',.36),a(W(21),-.18,'effekt-munch',.16,{dauer:.9,raus:.3}),a(W(22,'gefaulenzt'),.30,'effekt-splat',.12,{tempo:1.6}),a(W(22,'gefaulenzt'),.62,'mensch-erschrecken_mann_2',.26)
];
