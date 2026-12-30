// Klänge: jede Zeit wird aus dem Satzplan berechnet (gleiche Anker wie die Szenen), Höhepunkt genau auf dem Bild
const Z=await (await fetch(new URL('./timing.json',import.meta.url))).json(),wn=w=>w.toLowerCase().replace(/^[^a-zäöüß]+/,'');
const W=(s,w,nr=0)=>w?Z.saetze[s].woerter.filter(q=>wn(q.w).startsWith(w.toLowerCase()))[nr]:Z.saetze[s].woerter[0],z=(s,w,nr)=>W(s,w,nr).start,e=(s,w,nr)=>W(s,w,nr).ende,D=Z.dauer;
const lk=(A,B,u)=>z(...B)-(z(...B)-e(...A))*(1-u)-.06,an=(s,w,v=0)=>z(s,w)+v-.06;
// Szenenanfänge wie in s_a bis s_e
const S1=an(1),S2=an(2),S3=lk([3,'Gerettet'],[4,'Nur'],.13),S4=an(4,'Nur'),S5=an(5),S6=lk([6,'Sorry'],[6,'Dann'],.30),S7=an(6,'Dann'),S8=lk([7,'Sorry'],[7,'Sie'],.31),S9=an(7,'Sie'),S10=an(8),S11=an(9,'Sorry',-.16),S12=lk([9,'Sorry'],[9,'Drei'],.34),S13=an(9,'Drei'),S14=an(11,'Was'),S15=an(12),S16=lk([12,'Tasche'],[13,'Dann'],.20),S17=an(13,'Dann'),S18=an(14,'Was'),S19=an(16,'Uwe',-.12),S20=an(17,'Eine'),S21=lk([17,'ehrlicher'],[17,'wenn'],.03),S22=an(17,'wenn'),S23=lk([17,'kostet'],[18,'Nur'],.17),S24=an(18,'Nur');
const SP={'alltag-stuhl_rollt':.06,'effekt-sprint_erde':2.56,'horror-klappe_zu_1':1.08,'effekt-hop':.42,'effekt-sturzpfeifen':.22,'neu-klaps_stoff':.05,'effekt-boing':.14,'mensch-aufatmen_mann':.26,'effekt-whoosh2':.56,'horror-glas_zerbricht_2':.02,'horror-glas_zerbricht_4':0,'effekt-thud':.74,'effekt-plopp_2':.22,'neu-becherturm':.74,'neu-kraehe':1.15,'alltag-tuerklingel':.04,'alltag-tuer_auf':.34,'horror-tuer_knallt':.54,'horror-tuer_knarrt':3.88,'horror-klinke_1':.10,'neu-seil_ziehen':1.42,'effekt-creak':.54,'neu-laub_rascheln':.34,'alltag-papier_schwer':1.06,'effekt-balloon':.18,'effekt-flap':1.12,'neu-waesche_flattert':.26,'alltag-schritte_stein_2':.02,'alltag-ablegen_leicht':0,'horror-spannung_steigt':4.4,'effekt-paper':1.24,'neu-hund_fiept':.78,'neu-kupfertoepfe_wackeln':.96,'alltag-keks_bricht':0,'alltag-seufzer_mann':.28,'effekt-skid':.5,'alltag-stoff_jacke_2':.7,'horror-lichtschalter_1':.02,'horror-lichtschalter_2':0,'mensch-atem_geruehrt':.14,'mensch-klasse_erschrickt':.96,'alltag-einatmen_nase':1.54,'horror-vorhang_1':.9,'effekt-einschlag':.42,'neu-mehlsack_plumps':.34,'mensch-lachen_leise_frau':.5,'neu-einatmen_schreck_frau':.11,'neu-durchsage_krrz':.16,'alltag-klick_trocken':.16,'effekt-squeak':0,'horror-klassentreffen_kreide_kreischt':.26,'effekt-swish':.38,'mensch-erschrecken_mann':.12};
const r3=v=>+v.toFixed(3);
const a=(t,k,vol,o={})=>{const tp=o.tempo||1;let von=o.von||0,ab=t-((SP[k]??0)-von)/tp;if(ab<0){von+=-ab*tp;ab=0}return{klang:k,ab:r3(ab),vol,...o,...(von?{von:r3(von)}:{})}};
const fl=(k,t0,t1,vol,o={})=>({klang:k,ab:r3(Math.max(0,t0)),dauer:r3(Math.min(D-.02,t1)-Math.max(0,t0)),schleife:true,vol,rein:.12,raus:.25,...o});
// Zeitpunkte
const TG=z(3)+.10,TF=S3+.78,CAP=z(4,'Zwerg')+.65,KL=z(5,'klingelt')+.10,A1=Math.max(KL+.42,z(6,'Sorry')-.50),K1=z(6,'Sorry')+.60,G1=S6+.62,GP=S7-1.02,GL=GP+.46,A2=z(6,'größer')-.04,K2=z(7,'Sorry')+.66,PB=K2+.16,TW=S8+.46,MF=z(9,'Sorry'),ZF=S12+.95,K3=z(10,'zu')+.05,SO=z(11,'denn')+.44,RO=SO+.16,MT=z(12,'Tasche')+.05,LA=S16+.92,C17=z(13,'quietscht')+.52,TM=z(15,'Megafon')+.06,EN=S21+.30,PL=S23+.30,AUF=z(17,'kostet')+.50;
export default [{ende:.015,ab:0},
// ---- Raumklang, weich ineinander
fl('raum-voegel_garten',0,S15+.1,.11,{rein:.02}),fl('raum-grillen_nacht',S15-.1,S18+.1,.12),fl('raum-regen_offen',S18-.12,S23+.25,.13,{raus:.4}),fl('raum-voegel_garten',S23-.1,D,.12,{raus:.02}),
// ---- Musik
fl('musik-verspielt_1',0,TF-.05,.085,{rein:.02,raus:.05}),fl('musik-verspielt_1',S5,K1-.02,.06,{raus:.03}),fl('musik-verspielt_1',G1+.3,GP,.07,{raus:.05}),fl('musik-verspielt_1',A2,K2-.05,.075,{raus:.03}),fl('musik-verspielt_1',TW,S9-.2,.09,{raus:.3}),fl('musik-warm_1',S9-.1,S10,.08),fl('musik-spannung_2',S10,MF-.1,.07,{raus:.05}),fl('musik-warm_1',ZF+.6,S13+.2,.07,{rein:.3}),fl('musik-verspielt_1',SO,S15-.1,.08,{raus:.3}),fl('musik-warm_2',S15+.2,S17-.1,.075,{rein:.4,raus:.4}),fl('musik-spannung_2',S17,TM+.6,.075,{rein:.1,raus:.3}),fl('musik-warm_1',EN+.5,S23+.1,.10,{rein:.5}),fl('musik-verspielt_1',S23+.1,D,.10,{rein:.1,raus:.02}),
// ---- 0 die Tonne: Rollen, Hopser, Deckel, Rennen, Hausschuh
fl('alltag-stuhl_rollt',0,S1-.05,.09,{rein:.01,tempo:.8}),{klang:'effekt-sprint_erde',ab:0,von:.6,dauer:r3(S1-.1),vol:.28,raus:.1},a(.06,'horror-klappe_zu_1',.34,{tempo:1.3}),a(.62,'horror-klappe_zu_1',.36,{tempo:1.4}),a(1.16,'horror-klappe_zu_1',.36,{tempo:1.3}),a(1.78,'horror-klappe_zu_1',.36,{tempo:1.45}),a(2.36,'effekt-hop',.30),a(.12,'effekt-swish',.34),a(2.82,'effekt-whoosh2',.38),a(3.2,'effekt-hop',.30,{tempo:.9}),
// ---- 1, 2 auf den Riesenzwerg zu, Sprung, Abprall
fl('alltag-stuhl_rollt',S1,z(3)+.02,.08,{tempo:.9}),{klang:'effekt-sprint_erde',ab:r3(S1),von:.4,dauer:r3(S2-S1),vol:.24,raus:.1},a(z(1,'Riesenzwerg'),'effekt-boing',.20,{tempo:1.3}),a(S2-.05,'effekt-whoosh2',.40),a(S2+.40,'neu-klaps_stoff',.45),a(TG,'effekt-boing',.45,{tempo:.8}),a(TG,'neu-klaps_stoff',.40,{tempo:.8}),a(TG+.55,'mensch-aufatmen_mann',.40),
// ---- 3 Bogen, Scherben, Tonne kippt um
{klang:'effekt-sturzpfeifen',ab:r3(S3),dauer:r3(TF-S3-.05),vol:.22,raus:.06},a(TF,'horror-glas_zerbricht_2',.45),a(TF+.04,'effekt-thud',.42),a(TF+.18,'horror-glas_zerbricht_4',.26),a(TF+.55,'effekt-creak',.20,{tempo:1.4}),fl('alltag-stuhl_rollt',TF+.3,TF+1.0,.05),a(TF+1.25,'effekt-thud',.34,{tempo:1.2}),a(TF+1.28,'neu-becherturm',.22),
// ---- 4 Mütze plumpst in die Tasche, Blick zum Fenster
{klang:'effekt-sturzpfeifen',ab:r3(CAP-.42),dauer:.38,vol:.14,tempo:1.5,raus:.05},a(CAP,'effekt-plopp_2',.42),a(z(4,'nicht')+.66,'neu-kraehe',.26),
// ---- 5 Tür Nummer eins
a(KL,'alltag-tuerklingel',.42),a(A1+.02,'horror-klinke_1',.30),a(A1+.12,'alltag-tuer_auf',.34),a(K1,'horror-tuer_knallt',.30,{tempo:1.25}),a(K1+.05,'effekt-swish',.24),
// ---- 6 Gürtel klemmt, flutscht, Hecke
a(S6+.18,'alltag-schritte_stein_2',.36),a(S6+.50,'alltag-schritte_stein_2',.36),a(G1+.04,'neu-seil_ziehen',.40,{von:1.2,dauer:.5}),a(GP-.35,'neu-seil_ziehen',.38,{tempo:.9}),a(GP-.25,'effekt-creak',.22,{tempo:1.3}),a(GP+.02,'effekt-boing',.40,{tempo:1.25}),a(GP+.10,'effekt-whoosh2',.34),a(GL,'neu-laub_rascheln',.45),a(GL+.03,'neu-mehlsack_plumps',.28),
// ---- 7 Plakat, zweite Tür lauter, Ballon platzt
a(S7+.24,'neu-klaps_stoff',.30),a(A2+.10,'alltag-tuer_auf',.34),a(z(7,'Sorry')-.05,'effekt-plopp_2',.28),a(A2+.30,'effekt-flap',.24),a(K2,'horror-tuer_knallt',.40),a(PB,'effekt-balloon',.45),a(PB+.02,'effekt-einschlag',.16,{tempo:1.6}),
// ---- 8 Postbote im Plakat
a(TW,'neu-waesche_flattert',.42),a(TW+.03,'neu-klaps_stoff',.36),a(TW+.10,'alltag-papier_schwer',.36),a(TW+.35,'effekt-paper',.26),{klang:'effekt-sprint_erde',ab:r3(TW+.2),von:1,dauer:r3(S9-TW-.4),vol:.20,raus:.2},a(TW+1.2,'neu-waesche_flattert',.22),
// ---- 9 letzte Scherbe
a(z(7,'Zwerg')+.05,'alltag-ablegen_leicht',.42),
// ---- 10, 11 Megafon
fl('neu-seil_ziehen',S10,S10+.7,.05),a(z(8,'ein'),'alltag-klick_trocken',.38),a(z(8,'Megafon')+.88,'alltag-einatmen_nase',.36,{tempo:1.3}),a(MF-.10,'alltag-klick_trocken',.32),a(MF-.02,'horror-klassentreffen_kreide_kreischt',.10),a(MF,'neu-durchsage_krrz',.32),a(MF+.03,'effekt-whoosh2',.40),a(MF+.12,'effekt-skid',.36),fl('effekt-wind',MF,MF+1.0,.08,{raus:.5}),a(MF+.45,'effekt-paper',.28),a(MF+.8,'neu-hund_fiept',.28),
// ---- 12 Zwerg zittert und zerrieselt
a(S12+.55,'neu-kupfertoepfe_wackeln',.20,{tempo:1.2}),a(ZF+.05,'alltag-keks_bricht',.42),a(ZF+.22,'horror-glas_zerbricht_4',.26,{tempo:.9}),a(ZF+.42,'alltag-keks_bricht',.36,{tempo:.85}),a(ZF+.58,'alltag-keks_bricht',.30,{tempo:1.1}),a(ZF+1.25,'alltag-seufzer_mann',.36),
// ---- 13 dritte Tür am lautesten, dann die Läden
a(S13+.25,'alltag-schritte_stein_2',.30),a(S13+.62,'alltag-schritte_stein_2',.28),a(K3,'horror-tuer_knallt',.45,{tempo:.85}),a(K3+.01,'effekt-einschlag',.30),a(K3+.42,'horror-klappe_zu_1',.42),a(K3+.84,'horror-klappe_zu_1',.45,{tempo:.9}),
// ---- 14 Tonne rollt los
a(SO,'neu-mehlsack_plumps',.42),a(SO+.02,'effekt-thud',.26),fl('alltag-stuhl_rollt',RO,S15,.09,{rein:.1,raus:.15}),a(RO+.12,'mensch-erschrecken_mann',.34),a(RO+.5,'effekt-creak',.18,{tempo:1.4}),
// ---- 15, 16 Mütze, Licht aus
a(S15+.75,'alltag-stoff_jacke_2',.38),a(z(12,'Mütze'),'alltag-stoff_jacke_2',.30,{tempo:1.2}),a(MT+.15,'effekt-plopp_2',.28,{tempo:.9}),a(LA-1.0+.55,'alltag-keks_bricht',.12),a(LA,'horror-lichtschalter_1',.42),a(LA+.75,'mensch-atem_geruehrt',.36),
// ---- 17 die quietschende Karre
...[0,.42,.84].map((x,i)=>a(z(13,'quietscht')-.42+x,'effekt-squeak',.30,{tempo:.8+.06*i})),a(C17+.2,'effekt-creak',.24),...[0,1,2,3].map(i=>a(C17+[.30,.62,.92,1.20][i],i%2?'horror-lichtschalter_2':'horror-lichtschalter_1',.34)),a(C17+.75,'effekt-squeak',.18,{tempo:.8}),a(C17+1.35,'effekt-squeak',.16,{tempo:.86}),
// ---- 18 Tuch im Regen
fl('alltag-stuhl_rollt',S18,z(15,'Noch'),.05,{tempo:.7}),a(S18+.35,'effekt-squeak',.20,{tempo:.8}),a(S18+1.1,'effekt-squeak',.20,{tempo:.86}),a(TM+.02,'effekt-boing',.20,{tempo:.7}),a(TM+.10,'neu-klaps_stoff',.22),a(TM+.9,'mensch-klasse_erschrickt',.24),
// ---- 19 kein Wort
a(z(16,'kein')+.06,'alltag-einatmen_nase',.36,{tempo:1.2}),a(z(16,'kein')+.12,'neu-klaps_stoff',.14),
// ---- 20 Tür geht langsam, dann fällt das Tuch
{klang:'horror-tuer_knarrt',ab:r3(S20+.1),von:2.6,dauer:r3(z(17,'oft')-S20),vol:.20,raus:.3},{klang:'horror-spannung_steigt',ab:r3(EN-1.7),von:2.7,dauer:1.7,vol:.16,rein:.5,raus:.04},a(EN,'horror-vorhang_1',.42),a(EN+.02,'neu-waesche_flattert',.40),a(EN+.02,'effekt-einschlag',.22),a(EN+.45,'neu-mehlsack_plumps',.20),a(EN+.95,'neu-einatmen_schreck_frau',.34),
// ---- 22 kahler Kreis, Tür weit auf
a(S22+.6,'mensch-atem_geruehrt',.24),a(AUF,'alltag-tuer_auf',.38),
// ---- 23 Plumps in die Hecke
a(PL,'neu-mehlsack_plumps',.45),a(PL+.03,'neu-laub_rascheln',.36),a(PL+.85,'mensch-lachen_leise_frau',.40),
// ---- 24 und wieder die Tonne; alles rückwärts vom Ende
fl('alltag-stuhl_rollt',S24,D,.09,{rein:.05,raus:.01,tempo:.8}),{klang:'effekt-sprint_erde',ab:r3(S24),von:.2,dauer:r3(D-S24-.02),vol:.26,raus:.01},...[2.0,1.36,.84].map((x,i)=>a(D-x,'horror-klappe_zu_1',.34,{tempo:1.3+.05*i})),a(D-.24,'effekt-swish',.36)].filter(x=>x.ende||x.ab<D);
