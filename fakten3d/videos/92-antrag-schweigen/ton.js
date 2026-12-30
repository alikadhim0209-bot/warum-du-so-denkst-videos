// Klänge: alle an Sätzen und Wörtern verankert. a(Anker, Zeitpunkt des Höhepunkts, Klang, Lautstärke)
const SPITZ={'neu-socken_rutschen':.27,'neu-ringschachtel_auf':.66,'alltag-gefieder':.14,'alltag-stuhl_knarrt':.54,'neu-einatmen_schreck_frau':.11,'effekt-wisch_schnell':.20,'neu-waesche_flattert':.26,'effekt-tada':.02,'effekt-whoosh_sanft':.54,'effekt-whoosh2':.56,'horror-schlag_tief':.08,'neu-faden_schnappt':.01,'alltag-papier_leicht':.36,'alltag-klick_trocken':.16,'effekt-ding':0,'effekt-boing':.14,'alltag-holzklotz':.58,'neu-frau_hm':.06,'effekt-swish':.38,'mensch-erschrecken_mann':.12,'neu-platte_schieben':.93,'effekt-skid':.50,'neu-trippeln_matte':1.99,'alltag-tasse_laut':.04,'alltag-stoff_jacke':.68,'neu-klaps_stoff':.05,'horror-spannung_steigt':4.40,'effekt-plopp':.12,'effekt-sturzpfeifen':.22,'effekt-splat':.04,'neu-jubel_zwei_maenner':.09,'neu-zurueckspulen':.23,'mensch-lachen_leise_mann':.24,'effekt-squeak':0,'neu-korb_knarzen':.30,'effekt-einschlag':.42,'effekt-applause':.72,'effekt-glitzer':.38,'eigene-crew-jubel':.46,'alltag-schritte_stein':1.34};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>{const v=+(d-(SPITZ[klang]-(o.von||0))/(o.tempo||1)).toFixed(3);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...o}:{klang,ab,versatz:v,vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.12,raus:.25,...o});
const r=t=>+(t-.06).toFixed(3),v11=t=>+(t-2.86).toFixed(3),v16=t=>+(t-2.26).toFixed(3),g5=t=>+(t+.38).toFixed(3);
const und=A(2),nichts=A(2,'nichts'),ban=A(3),banw=A(3,'Banner'),hae=A(3,'hängt'),ueb=A(4),od=A(5),nein=A(5,'Nein'),fo=A(6),auf=A(7),ja=A(7,'Ja'),kam=A(8),sek=A(8,'Sekunde'),kl=A(8,'klang'),kei=A(9),us=A(10),to=A(11),um=A(11,'um'),geht=A(12),halt=A(13),fest=A(13,'fest'),sch=A(14,'schüttelt'),kopf=A(14,'Kopf'),also=A(15),jaa=A(16),bl=A(17),hier=A(17,'hier'),gen=A(17,'Genickt'),wer=A(18),er=A(19),selbst=A(19,'selbst'),mit=A(20),kar=A(20,'Karamellbonbon'),aufr=A(20,'Aufregung'),abr=A(21),mue=A(21,'Müll'),oder=A(21,'oder'),un=A(21,'Und'),nix=A(21,'nichts');
export default [{ende:.015,ab:0},
// ---- Raum: abendlicher Marktplatz mit Brunnen; im Hörstudio still
{klang:'alltag-amb_altstadt',ab:0,bis:fo,schleife:true,vol:.12,raus:.1},fl('alltag-amb_altstadt',us,-.06,null,.12,{rein:.05,raus:.02}),{klang:'raum-menge_murmelt',ab:0,bis:nichts,schleife:true,vol:.10,raus:.08},fl('raum-menge_murmelt',also,-.05,jaa,.13,{raus:1.6}),fl('raum-menge_murmelt',jaa,.2,gen,.14,{raus:.2}),fl('raum-menge_murmelt',wer,0,mue,.10),
// ---- Musik. Bis „nichts“ steht hier vorläufig Musik; dort soll später die Sologeige hin
{klang:'musik-warm_1',ab:0,bis:nichts,schleife:true,vol:.10,raus:.05},fl('musik-spannung_1',ueb,-.05,nein,.09,{rein:.3,raus:.1}),fl('musik-verspielt_1',fo,-.05,ja,.08,{rein:.1,raus:.1}),fl('musik-spannung_1',kam,.5,kl,.08,{rein:.3,raus:.2}),fl('musik-verspielt_1',us,-.05,um,.09,{rein:.1,raus:.08}),fl('musik-traurig_1',geht,-2.6,fest,.10,{rein:.4,raus:.12}),fl('musik-traurig_1',kopf,.9,also,.10,{rein:.4,raus:.3}),fl('musik-spannung_2',also,-.05,jaa,.08,{rein:.3,raus:1.75}),fl('musik-warm_2',jaa,-.02,gen,.11,{rein:.03,raus:.2}),fl('musik-verspielt_1',gen,.1,mue,.09,{rein:.2,raus:.08}),fl('musik-warm_1',un,-.06,null,.10,{rein:.2,raus:.02}),
// 0 Er rutscht auf dem Knie heran, Schachtel klappt auf, Taube fliegt hoch
a(0,.27,'neu-socken_rutschen',.34),a(0,.12,'neu-ringschachtel_auf',.26,{von:.54}),a(0,.98,'effekt-skid',.14),a(0,.80,'alltag-gefieder',.26),a(A(1),.55,'effekt-glitzer',.13),a(A(1,'Antrag'),.05,'effekt-ding',.12),
// 1 Stuhl, Schreck, Goldpapier; auf „nichts“ bricht alles ab
a(und,r(.10),'alltag-stuhl_knarrt',.26),a(und,r(.16),'neu-einatmen_schreck_frau',.26),a(und,r(.45),'alltag-papier_leicht',.14),a(nichts,.42,'effekt-swish',.09),a(nichts,.80,'effekt-swish',.09),a(nichts,.60,'neu-frau_hm',.18),
// 2 Banner rollt herunter, dann rutscht den Helfern das Grinsen
a(ban,r(.18),'neu-waesche_flattert',.30),a(banw,.10,'effekt-whoosh2',.12),a(banw,.34,'effekt-tada',.20),a(hae,.72,'effekt-boing',.13),a(hae,1.15,'alltag-stoff_jacke',.10),
// 3 Taschenuhr: Ticken und Herzschlag
a(ueb,r(.30),'effekt-whoosh_sanft',.12),fl('alltag-uhr_tickt',ueb,.1,od,.17,{raus:.03}),fl('mensch-herzschlag_laut',ueb,.6,nein,.15,{rein:.5}),
// 4 Zeiger rast ins Rote
fl('alltag-uhr_tickt',od,0,nein,.20,{tempo:1.5,rein:.02,raus:.05}),a(nein,.02,'horror-schlag_tief',.26),
// 5 Bogen rutscht ab, Saite reißt, Geige hinter den Rücken, Karten hoch
a(nein,g5(.12),'effekt-squeak',.34),a(nein,g5(.17),'neu-faden_schnappt',.34),a(nein,g5(1.85),'alltag-stoff_jacke',.17),a(nein,g5(2.10),'alltag-papier_leicht',.28),a(nein,g5(2.18),'effekt-wisch_schnell',.13),a(nein,g5(2.98),'alltag-papier_leicht',.12),
// 6 Hörstudio: Frage fliegt hinüber, das schnelle Ja
a(fo,r(.12),'effekt-whoosh_sanft',.10),a(auf,.10,'effekt-plopp',.16),a(auf,.75,'effekt-swish',.13),a(ja,.03,'effekt-ding',.22),a(ja,.10,'effekt-boing',.12),
// 7 Die Figur schweigt, die Uhr tickt ins Rote
a(kam,r(.12),'effekt-swish',.11),fl('alltag-uhr_tickt',kam,.05,kl,.19,{raus:.03}),fl('mensch-herzschlag_laut',sek,.05,kl,.15,{rein:.2}),a(sek,.30,'alltag-klick_trocken',.13),
// 8 Kopfhörer schnappt zurück, Figur kippt um
a(kei,-.25,'alltag-klick_trocken',.24),a(kei,.63,'alltag-holzklotz',.34),a(kei,1.35,'effekt-swish',.08),
// 9 Moment!
a(us,r(.12),'effekt-wisch_schnell',.12),a(us,.55,'neu-frau_hm',.24),a(us,1.05,'neu-frau_hm',.18),a(us,1.45,'effekt-swish',.08),
// 10 Torte rollt heran, bremst, dreht um, schleicht
a(to,r(.30),'neu-platte_schieben',.20,{von:.55,dauer:.75}),a(to,r(.52),'effekt-skid',.20),a(to,r(.75),'effekt-boing',.10),a(um,.05,'effekt-whoosh2',.15),a(um,.20,'neu-platte_schieben',.12,{von:.5,dauer:.7}),fl('neu-trippeln_matte',um,1.05,null,.10,{schleife:false,dauer:1.4}),
// 11 Banner wird zum Vorhang, der Zopf hüpft, die Fliege klappt um
a(geht,v11(.25),'neu-waesche_flattert',.28),...[.78,1.30,1.82,2.34].map(d=>a(geht,v11(d),'effekt-boing',.07)),a(geht,v11(1.85),'effekt-swish',.12),
// 12 Schachtel zu, er trottet, die Decke rutscht, die Vase wird gerettet
a(geht,r(.16),'alltag-klick_trocken',.24),{klang:'alltag-schritte_stein',ab:geht,versatz:.35,dauer:2.2,vol:.20,raus:.2},a(geht,r(.95),'effekt-whoosh_sanft',.16),a(geht,r(1.05),'alltag-tasse_laut',.18),a(geht,r(1.25),'neu-korb_knarzen',.16),
// 13 Sprung, Griff an den Ärmel, Füße laufen auf der Stelle
a(halt,r(.30),'effekt-whoosh2',.17),a(fest,-.02,'neu-klaps_stoff',.30),{klang:'neu-trippeln_matte',ab:fest,versatz:-.05,dauer:.75,vol:.20,raus:.1},a(fest,.10,'mensch-erschrecken_mann',.14),a(fest,.45,'effekt-splat',.06),
// 14 Kopfschütteln, dann geht die Schachtel wieder zu
...[.06,.35,.64,.93].map((d,i)=>a(sch,d,'effekt-swish',.13-.01*i)),a(kopf,.86,'alltag-klick_trocken',.22),a(kopf,1.10,'alltag-stoff_jacke',.10),
// 15 Alle weichen zurück; Trommelwirbel und Anstieg genau bis zum Plopp
...[.05,.25,.45,.65].map(d=>a(also,d,'alltag-schritte_stein',.10,{von:1.2,dauer:.35})),a(jaa,v16(.46),'horror-spannung_steigt',.16,{von:1.6,dauer:2.80,rein:.3,raus:.02}),
// 16 Plopp, Flug, Landung auf der Torte
a(jaa,v16(.48),'effekt-plopp',.50),a(jaa,v16(.95),'effekt-sturzpfeifen',.13),a(jaa,v16(1.60),'effekt-splat',.30),a(jaa,v16(1.62),'effekt-ding',.12),
// 17 Jaaa!
a(jaa,.0,'effekt-tada',.24),a(jaa,.45,'neu-jubel_zwei_maenner',.20),a(jaa,.70,'effekt-applause',.18),a(bl,.20,'neu-klaps_stoff',.22),a(hier,.35,'eigene-crew-jubel',.12),a(jaa,.40,'neu-waesche_flattert',.16),
// 18 Zurück hinter das Banner: gleicher Takt der Zopfhüpfer
a(gen,-.02,'neu-zurueckspulen',.24),...[.26,.78,1.30,1.82,2.34,2.86].map(d=>a(gen,r(d),'effekt-boing',.07)),a(A(17,'Banner'),.1,'effekt-whoosh_sanft',.12),
// 19 Achselzucken der Reihe nach, dann zeigen alle auf ihn
...[.95,1.42,1.95].map(d=>a(wer,r(d),'alltag-stoff_jacke',.12,{tempo:1.6})),a(er,.10,'effekt-wisch_schnell',.18),a(selbst,.05,'effekt-ding',.16),a(selbst,.25,'effekt-boing',.10),
// 20 Bonbon auswickeln, in den Mund
a(mit,.35,'alltag-papier_leicht',.18),a(kar,.55,'alltag-papier_leicht',.24),a(kar,.92,'effekt-plopp',.17),a(kar,1.45,'alltag-papier_leicht',.10),a(aufr,.75,'effekt-wisch_schnell',.12),
// 21 Müll
a(abr,r(.18),'effekt-glitzer',.13),a(mue,-.02,'effekt-swish',.15),a(mue,.12,'effekt-boing',.12),a(oder,.08,'alltag-tasse_laut',.05),a(oder,.35,'mensch-lachen_leise_mann',.16),
// 22 Er sagt nichts: Ticken, Schritte mit der Rolle, Schachtel zurück, dann wieder vor
fl('alltag-uhr_tickt',un,.1,nix,.18,{raus:.1}),a(un,.30,'alltag-klick_trocken',.10),{klang:'alltag-schritte_stein',ab:un,versatz:0,dauer:1.5,vol:.09,raus:.2},a(nix,.25,'effekt-swish',.12),a(nix,1.02,'effekt-whoosh_sanft',.16)];
