// Alle Klänge. k(Zeit im Film, Name, Höhepunkt der Datei, vol, Zusätze): der Höhepunkt liegt genau auf dem Bild
const k=(z,klang,h,vol,o={})=>({klang,ab:z,versatz:-h,vol,...o});
const bett=(klang,von,bis,vol,o={})=>({klang,ab:von,bis,schleife:true,vol,rein:.35,raus:.35,...o});
export const TON=[
  // Raumklang, weich ineinander
  bett('raum-sturm',0,3.8,.9,{rein:.05}),k(.1,'effekt-wind',0,.34,{von:13,dauer:3.6,raus:.5}),
  bett('horror-auto_innen',3.65,4.9,.34,{tempo:1.35,rein:.05,raus:.1}),bett('horror-wind',4.78,7.4,.36,{raus:.4}),
  bett('raum-sturm',7.0,15.9,.85),bett('raum-sturmwind',9.9,15.8,.8),bett('raum-regen_offen',12.2,16.6,.5),
  bett('raum-sturmwind',15.6,18.5,.8),bett('raum-regen_draussen',16.4,23.85,.95),bett('horror-wald_nacht_tropfen_1',18.3,23.9,.24),
  bett('horror-auto_innen',25.1,27.98,.5,{rein:.1,raus:.08}),bett('alltag-auto_faehrt',23.7,25.3,.38,{rein:.1,raus:.15}),bett('horror-regen_fenster',23.7,28.0,.38,{raus:.1}),
  bett('raum-regen_draussen',27.95,29.5,.95,{rein:.06,raus:.15}),bett('horror-auto_innen',29.4,33.39,.42,{raus:.8}),bett('horror-regen_fenster',29.4,32.5,.36,{raus:.8}),bett('raum-sturm',31.6,33.39,1.15,{rein:.6,raus:.02}),
  // 1 Er fällt nach oben
  k(.18,'effekt-whoosh_sanft',.54,.5),k(.55,'mensch-erschrecken_mann',.12,.5),k(1.15,'alltag-stoff_jacke',.68,.4),k(2.05,'horror-stoff',1.98,.4),k(2.62,'effekt-donner',.40,.5),
  // 2 Cockpit
  k(3.72,'alltag-kasse_piep',0,.28,{dauer:.28}),k(4.095,'alltag-klick_trocken',.16,.55),k(4.265,'alltag-klick_trocken',.16,.55),k(4.42,'mensch-erschrecken_mann_2',.08,.6),k(4.52,'horror-donner',3.82,.4,{von:2.4,dauer:3}),
  // 3 Triebwerk, Haube, Sitz
  k(4.82,'neu-triebwerk_aus',0,.36,{dauer:1.9,raus:.7}),k(5.96,'effekt-donner',.40,.35),k(6.38,'effekt-luftbremse',0,.45),k(6.42,'effekt-whoosh2',.56,.45),k(6.57,'eigene-kanonenschuss',.02,.6,{dauer:1.6,raus:.6}),k(6.62,'effekt-whoosh_sanft',.54,.55),k(6.72,'mensch-erschrecken_mann_3',.10,.5),k(7.2,'effekt-sturzflug',.5,.32,{dauer:1.2,raus:.4}),
  // 4 Schirm geht auf, Klaps aufs Gurtzeug, gerettet
  k(8.22,'neu-fallschirm_auf',.12,.9),k(8.24,'horror-turm_eisen_knarrt',1.5,.22),k(9.28,'alltag-stoff_jacke_2',.70,.45),k(9.52,'alltag-ablegen_weich',0,.4),k(9.05,'mensch-aufatmen_mann',.26,.38),
  // 5 Aufwind
  k(10.72,'effekt-whoosh2',.56,.6),k(10.80,'horror-stoff',1.98,.55),k(10.62,'mensch-erschrecken_mann',.12,.6),k(10.99,'horror-blitz_1',.08,.45),k(11.3,'horror-donner',3.82,.45,{von:2.8,dauer:3.2,raus:1}),k(11.95,'effekt-whoosh_sanft',.54,.5),
  // 6 Rauf, runter, Hagel, Blitze
  bett('mensch-herzrasen_angst',12.45,15.6,.60,{rein:.3,raus:.2}),k(12.62,'effekt-whoosh_sanft',.54,.5),k(13.42,'effekt-wisch_schnell',.20,.5),k(13.37,'effekt-donner',.40,.35),{...bett('neu-hagel_helm',13.95,15.62,.8),rein:.08,raus:.1},k(14.2,'mensch-zaehneklappern',.3,.3,{dauer:1.2,raus:.2}),k(14.74,'horror-blitz_2',.08,.42),k(14.95,'horror-donner',3.82,.6,{von:3.0,dauer:3.4,raus:1.4}),
  // 7 Ausgespuckt
  k(15.9,'horror-keuchen_mann',0,.32,{von:1.1,dauer:1.0,raus:.2}),k(16.66,'effekt-whoosh2',.56,.42),k(16.86,'mensch-erschrecken_mann',.12,.42),k(17.1,'effekt-sturzflug',.5,.3,{dauer:.9,raus:.3}),k(17.3,'alltag-stoff_jacke_3',.66,.4),
  // 8 Wipfel, Waldboden, Zapfen
  k(17.66,'neu-kiefer_krachen',.1,.62),k(17.9,'horror-stoff',1.98,.2),k(18.42,'effekt-wisch_schnell',.20,.35),k(18.58,'alltag-ablegen_weich',0,.6),k(18.92,'neu-zapfen_helm',.03,.9),k(19.28,'alltag-stoff_jacke',.68,.4),k(19.66,'alltag-auto_faehrt',0,.22,{dauer:1.2,rein:.8,raus:.3}),
  // 9 Drei Autos mit Pfütze
  k(21.36,'neu-auto_nass_vorbei',.55,.36),k(22.16,'neu-auto_nass_vorbei',.55,.26,{tempo:.94}),k(22.96,'neu-auto_nass_vorbei',.55,.40,{tempo:.86}),k(21.40,'effekt-wasser_platsch',.42,.20,{dauer:1}),k(22.20,'effekt-wasser_platsch',.42,.20,{dauer:1}),k(23.0,'effekt-wasser_platsch',.42,.22,{dauer:1}),k(20.05,'alltag-stoff_jacke_2',.70,.35),k(23.30,'alltag-seufzer_mann',.28,.44),
  // 10 Im Auto
  k(23.74,'horror-lichtschalter_2',0,.12),k(24.36,'alltag-ablegen_weich',0,.4),bett('neu-scheibenwischer',25.2,27.98,.45,{rein:.08,raus:.05}),k(25.5,'alltag-stoff_jacke_3',.66,.35),k(26.2,'mensch-erschrecken_mann_2',.08,.5),
  // 11, 12 Bremsen, Tür, Rührung
  k(27.72,'neu-auto_bremst_nass',.3,.50,{dauer:.95,raus:.4}),k(28.60,'horror-turm_eisen_knarrt',1.5,.14),k(28.72,'horror-autotuer_4',.50,.6),k(29.05,'mensch-atem_geruehrt',.14,.65),
  // 13 Noch mal hoch
  k(29.6,'mensch-aufatmen_mann_2',.22,.4),k(30.15,'alltag-stoff_jacke',.68,.3),k(30.95,'alltag-diele_knarrt',.70,.12),k(32.3,'effekt-whoosh_sanft',.54,.42),k(32.85,'effekt-whoosh2',.56,.40),k(32.75,'horror-donner',3.82,.4,{von:2.6,dauer:2.2})
];
