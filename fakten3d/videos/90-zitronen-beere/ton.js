// Klänge: alle an Sätzen und Wörtern verankert. d = Zeitpunkt des Höhepunkts relativ zum Anker; r(v,t) rechnet Szenenzeit in Ankerzeit um
const SPITZ={'alltag-seufzer_mann':.28,'effekt-munch':.58,'effekt-boing':.14,'effekt-applause':.72,'effekt-glitzer':.38,'effekt-whoosh2':.56,'effekt-laugh':.70,'effekt-swish':.38,'effekt-plopp':.12,'effekt-hop':.42,'effekt-ding':0,'effekt-drip':.30,'effekt-tada':.02,'effekt-einschlag':.42,'effekt-aufladen':1.98,'effekt-stempel':0,'effekt-sprint_erde':2.56,'effekt-skid':.50,'effekt-sturzpfeifen':.22,'effekt-wasser_platsch':.42,'effekt-wisch_schnell':.20,'eigene-crew-jubel':.46,'neu-ringschachtel_auf':.66,'neu-mann_pfeift_unschuldig':.44,'neu-mann_mhm':.27,'neu-fluessig_schwappt':.88,'neu-fluessig_gurgelt':1.63,'neu-einatmen_schreck_frau':.11,'neu-frau_hm':.06,'neu-frau_prustet_los':.83,'neu-korb_knarzen':.30,'neu-krug_holz':.39,'neu-holz_klopf':.02,'mensch-erschrecken_mann':.12,'horror-biss_knacken_1':.58,'horror-biss_knacken_2':.66,'horror-biss_knacken_3':.36,'horror-biss_knacken_4':.44,'horror-turm_uhrschlag':.02,'alltag-stoff_jacke':.68,'effekt-whoosh_sanft':.54};
const A=(satz,wort,nr)=>wort?{satz,wort,...(nr?{nr}:{})}:{satz};
const a=(ab,d,klang,vol,o={})=>{const v=+(d-(SPITZ[klang]-(o.von||0))/(o.tempo||1)).toFixed(3);return typeof ab==='number'?{klang,ab:Math.max(0,+(ab+v).toFixed(3)),vol,...o}:{klang,ab,versatz:v,vol,...o}};
const fl=(klang,ab,d,bis,vol,o={})=>({klang,ab,versatz:d,...(bis!=null?{bis}:{}),schleife:true,vol,rein:.12,raus:.25,...o});
const r=t=>+(t-.06).toFixed(3);
const und=A(0,'und'),lae=A(0,'lächelt'),imm=A(0,'immer'),bernd=A(1),ver=A(2,'Verzieht'),ges=A(2,'Gesicht'),raus=A(3),lut=A(4),lutw=A(4,'lutscht'),rot=A(5),rotes=A(5,'Rotes'),kl=A(6),klw=A(6,'klaut'),auch=A(6,'auch'),rev=A(7),bei=A(8,'beißt'),zit=A(8,'Zitrone'),un8=A(8,'und'),str=A(8,'strahlt'),gew=A(9),jet=A(10),su=A(11),fa=A(12),au=A(13),zuc=A(14,'Zucker'),has=A(14),rein=A(14,'reingekippt'),sie=A(14,'Sie'),zs=A(15),sue=A(15,'Süße'),kau=A(15,'kauft'),als=A(16),gra=A(16,'gratis'),jed=A(17),verz=A(17,'verzieht'),wns=A(18),noc=A(18,'nochmal'),ein=A(19),all=A(19,'allerletzte'),sau=A(20),imm2=A(21,'immer'),sau2=A(21,'sauer'),usie=A(22),siew=A(22,'sie'),gan=A(23,'ganze'),wun=A(24),dam=A(25),wei=A(25,'Weile'),unj=A(26),nim=A(27),noch=A(27,'noch');
export default [{ende:.015,ab:0},
// ---- Raumklang: Altstadtplatz, dazu Gemurmel, wenn Leute da sind
{klang:'alltag-amb_altstadt',ab:0,schleife:true,vol:.11,raus:.02},{klang:'raum-menge_murmelt',ab:0,bis:lut,schleife:true,vol:.09,raus:.3},fl('raum-menge_murmelt',rev,-.1,su,.09,{raus:.4}),fl('raum-menge_murmelt',jed,-1.7,ein,.12,{rein:.4}),
// ---- Musik: verspielt im Wettkampf, spannend beim Klau und vor der Wahrheit, Stille vor dem Knall
{klang:'musik-verspielt_1',ab:0,bis:lut,schleife:true,vol:.09,raus:.3},fl('musik-spannung_1',lut,.1,auch,.09,{rein:.4,raus:.2}),fl('musik-verspielt_1',rev,-.05,zit,.09,{rein:.15,raus:.15}),fl('musik-verspielt_1',str,.05,su,.10,{rein:.05,raus:.7}),fl('musik-verspielt_1',fa,-.06,sie,.09,{rein:.1,raus:.3}),fl('musik-verspielt_1',gra,-.1,ein,.10,{rein:.2,raus:.4}),fl('musik-spannung_1',ein,.1,sau,.09,{rein:.4,raus:.9}),fl('musik-verspielt_1',gan,-.1,null,.09,{rein:.2,raus:.02}),
// 0 Unterglas: Biss in die Zitrone
a(0,.10,'alltag-stoff_jacke',.14),a(0,.24,'effekt-munch',.22,{tempo:1.2}),
// 1 Lächeln
a(und,r(.45),'effekt-boing',.12),a(lae,-.05,'effekt-glitzer',.14),
// 2 Bernd zieht sich zusammen, dann hüpft er
...[.24,.54,.84].map(d=>a(bernd,d,'neu-holz_klopf',.14)),a(ver,.02,'neu-korb_knarzen',.24),a(ver,.45,'neu-mann_mhm',.18),a(ges,.12,'effekt-swish',.16),...[.42,.72].map(d=>a(ges,d,'neu-holz_klopf',.16)),
// 3 Raus
a(raus,.02,'effekt-ding',.20),a(raus,.40,'effekt-applause',.16),a(raus,r(.12),'effekt-wisch_schnell',.16),a(raus,r(.90),'alltag-seufzer_mann',.20),
// 4 Dose auf, Bernd taucht auf
a(lut,r(.50),'neu-ringschachtel_auf',.26),a(lut,r(.70),'effekt-hop',.12),a(lut,r(1.55),'neu-frau_hm',.14),
// 5 Beere fliegt, landet, Deckel zu, Dose aufs Fass
a(rot,r(.16),'effekt-wisch_schnell',.18),a(rotes,.16,'effekt-plopp',.26),a(rotes,.48,'neu-holz_klopf',.18),a(rotes,1.05,'neu-krug_holz',.20),
// 6 Zange kriecht, erstarrt, pfeift
a(kl,-2.25,'alltag-stoff_jacke',.14),...[-2.0,-1.78].map(d=>a(kl,d,'neu-holz_klopf',.10)),a(kl,-1.42,'neu-ringschachtel_auf',.22),a(kl,-1.40,'neu-frau_hm',.18),a(kl,-1.36,'effekt-boing',.12),a(kl,-1.02,'neu-mann_pfeift_unschuldig',.24),a(kl,-.30,'effekt-swish',.12),
// 7 Klau
a(klw,.12,'effekt-plopp',.30),a(klw,.32,'effekt-whoosh_sanft',.12),
// 8 Warten: lutschen, dann rückt der Zeiger dreimal
a(auch,r(.55),'effekt-plopp',.16),fl('alltag-uhr_tickt',auch,.70,rev,.16,{rein:.2,raus:.05}),...[.97,1.37,1.77].map(d=>a(auch,r(d),'neu-holz_klopf',.24)),a(rev,-.55,'effekt-glitzer',.12),
// 9 Revanche: Hand auf die Platte
a(rev,-.02,'effekt-whoosh2',.16),a(rev,.14,'effekt-einschlag',.26,{tempo:1.2}),a(bei,.05,'effekt-swish',.12),
// 10 Biss, Krampf, Strahlen
a(zit,.02,'effekt-munch',.26),a(zit,.24,'neu-korb_knarzen',.24),{klang:'effekt-aufladen',ab:str,versatz:-1.05,von:.95,vol:.12,rein:.1},a(str,.06,'effekt-tada',.24),a(str,.10,'effekt-glitzer',.18),
// 11 Lächeln rutscht dreimal, Spalte fällt
...[.10,.36,.60].map((d,i)=>a(gew,r(d),'effekt-boing',.12+.02*i,{tempo:1-.12*i})),a(gew,r(.80),'effekt-plopp',.12),
// 12 Jubel
a(jet,-1.25,'eigene-crew-jubel',.24),a(jet,-.95,'effekt-applause',.18),
// 13 Tanz, Zange ins Fass, Gurke fliegt
a(jet,r(.88),'effekt-wasser_platsch',.18,{tempo:1.3}),a(jet,r(1.58),'effekt-wisch_schnell',.18),a(jet,r(1.83),'effekt-plopp',.18),
// 14 Knackiger Biss, der Tanz stirbt
a(su,-1.74,'horror-biss_knacken_1',.32),a(su,-1.05,'effekt-munch',.14),{klang:'effekt-aufladen',ab:su,versatz:-.85,von:1.13,vol:.12,rein:.1},
// 15 Süß?!
a(su,.02,'effekt-einschlag',.26),a(su,.10,'mensch-erschrecken_mann',.24),
// 16 Kopfüber ins Fass
a(fa,.0,'effekt-wasser_platsch',.34),a(fa,.40,'neu-fluessig_schwappt',.20),{klang:'neu-fluessig_gurgelt',ab:fa,versatz:.1,bis:au,vol:.18,raus:.05},
// 17 Auftauchen, schütteln, Biss, los
a(au,r(.14),'effekt-wasser_platsch',.30,{tempo:1.15}),a(au,r(.62),'effekt-wisch_schnell',.18),a(au,r(.84),'effekt-wisch_schnell',.18),a(au,r(1.12),'horror-biss_knacken_3',.26),a(has,-.24,'effekt-skid',.16),
// 18 Zucker?
a(has,r(.12),'neu-holz_klopf',.18),a(zuc,.30,'effekt-boing',.12),a(rein,.55,'effekt-swish',.08),
// 19 Sie kostet, hält es zurück; Bernds Gesicht rutscht
a(sie,.18,'horror-biss_knacken_2',.24),a(sie,.40,'neu-korb_knarzen',.18),...[1.08,1.38,1.68].map((d,i)=>a(zs,r(d),'effekt-boing',.12+.02*i,{tempo:1-.12*i})),
// 20 Verzweiflung auf dem Fassdeckel
a(sue,r(.42),'neu-krug_holz',.28),a(kau,.30,'alltag-seufzer_mann',.30),
// 21 Schild wird eingehämmert
...[-.40,.06,.48].map((d,i)=>a(gra,d,'effekt-stempel',.32-.03*i)),a(als,r(.15),'effekt-swish',.12),
// 22 Die Menge stürmt
a(jed,-.55,'effekt-sprint_erde',.26,{von:1.0}),a(jed,-1.15,'eigene-crew-jubel',.22),
// 23 Saure Gesichter der Reihe nach
a(jed,r(.16),'horror-biss_knacken_4',.26),a(jed,r(.24),'horror-biss_knacken_2',.18),...[-.10,0,.08].map((d,i)=>a(verz,d+.04,'neu-korb_knarzen',.18+.02*i,{tempo:1+.1*i})),a(verz,.54,'horror-biss_knacken_3',.22),a(verz,.86,'neu-korb_knarzen',.24),
// 24 Schlange rückt auf
a(wns,r(.45),'alltag-stoff_jacke',.16),a(wns,r(.62),'neu-holz_klopf',.12),
// 25 Schnurrbart klebt, Unschuld, er rutscht
a(noc,r(.20),'effekt-plopp',.20),a(noc,r(.80),'neu-mann_pfeift_unschuldig',.22),a(ein,-3.12,'effekt-boing',.14),
// 26 Zeitraffer: Uhr rast, Schritte, Fässer kippen
{klang:'alltag-uhr_tickt',ab:ein,versatz:-2.36,bis:ein,schleife:true,vol:.24,tempo:1.7,rein:.05,raus:.05},a(ein,-2.20,'effekt-whoosh2',.18),a(ein,-1.0,'effekt-sprint_erde',.14,{tempo:1.5,von:1.2}),a(ein,-1.95,'neu-krug_holz',.24),a(ein,-.25,'neu-krug_holz',.26),
// 27 Im letzten Fass
...[.35,.70,1.02].map(d=>a(ein,d,'effekt-drip',.20)),a(ein,.95,'neu-fluessig_schwappt',.12),
// 28 Zwei Hälften, anstoßen, beißen, Kiefer erstarren, Zeiger auf zwölf
a(all,r(.82),'effekt-plopp',.18),a(sau,-1.22,'horror-biss_knacken_1',.32),{klang:'effekt-aufladen',ab:sau,versatz:-1.30,von:.62,vol:.13,rein:.15},a(sau,-.58,'neu-holz_klopf',.30),
// 29 SAUER
a(sau,.0,'effekt-einschlag',.32),a(sau,.0,'horror-turm_uhrschlag',.30),a(sau,.14,'neu-korb_knarzen',.26),
// 30 Alle Fässer leer
a(sau2,r(.30),'effekt-whoosh_sanft',.16),a(sau2,r(.45),'mensch-erschrecken_mann',.22),
// 31 Der Fetzen
a(siew,.02,'effekt-plopp',.24),a(siew,.55,'effekt-ding',.18),
// 32 Sie prustet los
a(gan,.28,'neu-frau_prustet_los',.34),a(gan,1.02,'effekt-laugh',.20),a(gan,.50,'effekt-swish',.12),
// 33 Deckel klappt auf
a(wun,.12,'neu-ringschachtel_auf',.26),a(wun,.20,'effekt-ding',.20),a(dam,.10,'effekt-drip',.16),a(wei,.35,'effekt-whoosh_sanft',.10),
// 34 Eimer, Schulterzucken, die nächste Beere
a(unj,r(.45),'alltag-stoff_jacke',.18),a(nim,-.10,'effekt-wisch_schnell',.16),a(nim,.20,'effekt-plopp',.28),
// 35 Wieder unter der Platte
a(noch,r(.10),'effekt-whoosh2',.16),a(noch,r(.98),'effekt-munch',.16,{tempo:1.2}),a(noch,r(1.24),'neu-korb_knarzen',.20)];
