// Ton: alles hängt an Sätzen und Wörtern, der Höhepunkt jedes Geräuschs liegt auf dem Bild. Nur gespeicherte Klänge
const SP={'neu-tischventilator':.51,'alltag-klick_trocken':.16,'alltag-stoff_wolle':.76,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-papier_leicht':.36,'alltag-papier_schwer':1.06,'alltag-stuhl_lehnt':.24,'alltag-stuhl_rollt':.06,'alltag-schritte_teppich':1.62,'alltag-schritte_treppe':.74,'alltag-schritte_stein':1.34,'alltag-klebeband':.12,'alltag-holzklotz':.58,'alltag-schloss_klick':.20,'alltag-tuer_auf':.34,'effekt-wisch_schnell':.20,'effekt-boing':.14,'effekt-hop':.42,'effekt-whoosh_sanft':.54,'effekt-crack':.64,'effekt-thud':.74,'effekt-swish':.38,'effekt-plopp':.12,'effekt-plopp_2':.22,'effekt-gasp':1.14,'effekt-einschlag':.42,'effekt-aufladen':1.98,'neu-papierkugel':.05,'neu-seil_ziehen':1.42,'neu-faust_kunststoff':.02,'neu-einatmen_schreck_frau':.11,'neu-werkzeugkasten':1.04,'neu-mann_pfeift_unschuldig':.44,'neu-mann_lacht_tief':.76,'neu-platte_schieben':.93,'neu-frau_hm':.06,'neu-trommelwirbel_stopp':2.33,'neu-vogel_piep':.11,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'mensch-erschrecken_mann_3':.10,'mensch-held_kraft':.66,'mensch-brueder_lachen':.46,'mensch-zaehneklappern':.76,'mensch-aufatmen_mann':.26,'mensch-seufzer_frau':.30};
const o_=(satz,wort)=>wort?{satz,wort}:{satz};
// Klang mit dem Höhepunkt auf Wort + off
const a=(satz,wort,off,klang,vol,o={})=>({klang,ab:o_(satz,wort),versatz:+(off-((SP[klang]||0)-(o.von||0))/(o.tempo||1)).toFixed(3),vol,...o});
// Bett ab [Satz,Wort,Versatz]; endet beim Wort bis:[Satz,Wort] oder nach dauer
const bett=(klang,A,vol,B,o={})=>({klang,ab:A?o_(A[0],A[1]):0,versatz:A?A[2]||0:0,...(typeof B==='number'?{dauer:B}:{bis:o_(B[0],B[1])}),schleife:true,vol,rein:.2,raus:.2,...o});
const klick=(s,w,off,v=.10)=>a(s,w,off,'alltag-klick_trocken',v),tritt=(s,w,off,v=.13)=>a(s,w,off,'alltag-schritte_teppich',v,{von:1.45,dauer:.32,raus:.1}),stoff=(s,w,off,v=.10)=>a(s,w,off,'alltag-stoff_wolle',v,{von:.45,dauer:.55,raus:.2}),hemd=(s,w,off,v=.10)=>a(s,w,off,'alltag-stoff_jacke',v,{von:.40,dauer:.6,raus:.2}),klopf=(s,w,off,v=.14)=>a(s,w,off,'neu-faust_kunststoff',v);
export default [{ende:.015,ab:0},
  // Raumklang: Büro, Werkstatt, Büro, Keller. Der Ventilator läuft nur, bis Murat sich auf den Schalter lehnt
  bett('alltag-amb_buero',null,.60,[17],{rein:.01,raus:.25}),bett('alltag-amb_buero',[17,null,-.15],.30,[19],{von:5}),bett('neu-heizung_knackt',[17,null,.5],.05,2.4),bett('alltag-amb_buero',[19,null,-.2],.30,[21],{von:2}),bett('alltag-amb_buero',[21,null,-.2],.60,[32,'Im'],{von:4}),bett('neu-kuehlschrank_brummt',[32,'Im',-.10],.10,30),
  bett('neu-tischventilator',null,.055,[12],{rein:.01}),bett('neu-tischventilator',[12,null,-.2],.055,[12,'kommt'],{von:.6}),bett('neu-tischventilator',[13,null,-2.2],.075,1.62,{von:.6,rein:.03,raus:.16}),
  // Musik: verspielt, Western gespannt, still beim Knack, wieder verspielt, bei Moment. bricht sie ab, warm und verspielt ins Ende
  bett('musik-verspielt_1',null,.14,[5,'Kaktus'],{rein:.01,raus:.6}),bett('musik-spannung_1',[6,null,-.15],.16,1.95,{rein:.15,raus:.06}),bett('musik-verspielt_1',[7,null,-.05],.18,2.15,{von:14,rein:.02,raus:.10}),
  bett('musik-spannung_1',[11,'Schritte',-.05],.15,[13],{von:4,rein:.2,raus:.4}),bett('musik-verspielt_1',[15,null,.35],.12,[17],{von:6,rein:.3}),bett('musik-verspielt_1',[17,null,-.05],.13,[21],{von:18,rein:.2,raus:.3}),bett('musik-warmer_klang',[24,null,-.1],.13,1.75,{rein:.05,raus:.2}),bett('musik-warmer_klang',[26,null,-.1],.13,[27,'Moment'],{rein:.05,raus:.03}),
  bett('musik-spannung_1',[29,null,-1.2],.12,[30],{von:9,rein:.5,raus:.05}),bett('musik-verspielt_1',[32,'steuert',.9],.12,60,{von:22,rein:.4}),
  // 0–4 am Regler, über den Tisch, schleichen, zurück, drei Jahre
  a(0,null,.02,'effekt-swish',.14,{von:.27}),klick(0,null,.10),klick(0,null,.30),klick(0,null,.50),klick(0,'wärmer',.05,.12),stoff(0,null,.45,.12),a(0,'Dafür',.0,'effekt-wisch_schnell',.10),stoff(0,'klettert',.05,.16),stoff(0,'klettert',.75,.14),a(0,'klettert',.33,'alltag-klick_trocken',.18),a(0,'klettert',.42,'neu-papierkugel',.14,{tempo:1.3}),klick(0,'klettert',.62,.10),klick(0,'klettert',.71,.08),a(0,'klettert',.30,'alltag-papier_leicht',.18),
  a(1,null,.02,'alltag-stuhl_lehnt',.26),a(1,null,.45,'mensch-seufzer_frau',.16),...[-.6,-.12,.36,.84,1.32].map(x=>tritt(1,'schleicht',x,.10)),a(1,'schleicht',.30,'effekt-squeak',.05),
  ...[.05,.18,.31,.44,.57].map(x=>klick(2,null,x,.11)),a(2,'kälter',.20,'mensch-aufatmen_mann',.18),a(2,'kälter',.62,'alltag-stuhl_rollt',.26),a(2,'kälter',.66,'neu-einatmen_schreck_frau',.20),
  bett('alltag-schritte_teppich',[2,'So',.05],.13,3.0,{tempo:1.5,raus:.15}),...[.25,.75,1.2,1.58,1.9,2.18,2.42,2.64,2.84,3.0].map((x,i)=>klick(2,'So',x,.10+.006*i)),a(2,'So',.80,'effekt-wisch_schnell',.10),a(2,'So',1.6,'effekt-wisch_schnell',.10),a(2,'So',2.4,'effekt-wisch_schnell',.11),
  // 5 kleben, abreißen
  a(3,'klebt',.05,'alltag-klebeband',.32),a(3,'zu',-.12,'alltag-klebeband',.30),a(3,'zu',.25,'alltag-klebeband',.34),a(4,null,-1.36,'effekt-wisch_schnell',.10),a(4,null,-1.05,'neu-seil_ziehen',.16,{von:.9,dauer:.7,raus:.1}),a(4,null,-.43,'alltag-klebeband',.42),a(4,null,-.38,'effekt-boing',.18),a(4,null,-.20,'mensch-erschrecken_mann_2',.16),
  // 6 Kiste
  a(4,'baut',.0,'alltag-stoff_jacke',.12),a(4,'Kiste',.12,'alltag-holzklotz',.42),a(4,'drum',.18,'alltag-schloss_klick',.34),a(5,null,-1.42,'effekt-wisch_schnell',.10),a(5,null,-1.10,'alltag-holzklotz',.16,{tempo:.9}),a(5,null,-.70,'effekt-whoosh_sanft',.14),a(5,null,-.42,'alltag-holzklotz',.34,{tempo:1.15}),a(5,null,-.36,'effekt-boing',.13),
  // 7 Kaktus
  tritt(5,null,.10),tritt(5,null,.55),a(5,'Kaktus',.15,'alltag-tasse_ab',.38),a(5,'Kaktus',.18,'effekt-thud',.14),a(6,null,-1.55,'effekt-wisch_schnell',.10),a(6,null,-.93,'neu-vogel_piep',.10),a(6,null,-.90,'mensch-erschrecken_mann',.30),...[-.68,-.40,-.14].map(x=>a(6,null,x,'effekt-hop',.14,{von:.3,dauer:.3,raus:.1})),
  // 8 Western
  bett('effekt-wind',[6,null,-.05],.14,1.95,{von:12,rein:.2,raus:.15}),a(6,null,.03,'effekt-whoosh_sanft',.10),bett('alltag-uhr_tickt',[6,null,0],.10,1.9),a(6,'gewinnt',.85,'neu-papierkugel',.10,{tempo:.8}),
  // 9 rennen, 10 ziehen
  a(7,null,-.02,'effekt-hop',.20),a(7,null,.08,'alltag-stuhl_rollt',.34),bett('alltag-stuhl_rollt',[7,null,.35],.18,1.6,{von:.3}),bett('alltag-schritte_teppich',[7,null,0],.22,1.9,{tempo:1.6,raus:.1}),a(7,'rennen',.1,'alltag-papier_schwer',.16),a(7,'los',.1,'effekt-whoosh_sanft',.20),
  a(8,null,-1.98,'effekt-einschlag',.16,{tempo:1.2}),klopf(8,null,-1.94,.24),a(8,null,-1.0,'neu-seil_ziehen',.24,{von:.35,dauer:1.6,raus:.05}),a(8,null,-1.2,'mensch-held_kraft',.16),a(8,null,-.05,'horror-spannung_steigt',.12,{von:2.4,dauer:1.95,raus:.02}),...[-1.5,-1.1,-.7,-.4,-.2].map(x=>klick(8,null,x,.12)),
  // 11 KNACK genau auf dem Bild
  a(8,null,0,'effekt-crack',.60),a(8,null,.02,'neu-platte_schieben',.14,{von:.6,dauer:.4,raus:.1}),a(8,null,.27,'effekt-thud',.44),a(8,null,.31,'effekt-squeak',.08),a(9,null,-.05,'neu-einatmen_schreck_frau',.16),a(9,'ab',.35,'mensch-erschrecken_mann_3',.20),a(9,'ab',1.1,'neu-frau_hm',.10),
  // 12–14
  hemd(10,null,.05),stoff(11,'Alles',.0),...[.10,.58,1.05,1.52,1.98].map((x,i)=>a(11,'Schritte',x,'alltag-schritte_stein',.12+.045*i,{von:1.15,dauer:.42,raus:.15})),a(12,'Hausmeister',.70,'alltag-schloss_klick',.28),bett('mensch-herzrasen',[12,'Hausmeister',-.05],.10,1.5),
  a(13,null,-2.02,'effekt-swish',.18),a(13,null,-1.76,'neu-papierkugel',.24),a(13,null,-1.50,'effekt-swish',.18),a(13,null,-1.24,'neu-papierkugel',.24),hemd(13,null,-1.0,.18),a(13,null,-.68,'alltag-klick_trocken',.36),a(13,null,-.55,'effekt-squeak',.20),stoff(13,null,-.48,.14),a(13,null,-.95,'alltag-tuer_auf',.20),a(13,null,-.28,'neu-mann_pfeift_unschuldig',.20,{dauer:.9,raus:.2}),
  // 15 er lacht
  hemd(13,'Ding',-.25,.12),klopf(13,'Ding',-.02,.14),klick(13,'Ding',.12,.08),a(14,'lacht',.25,'neu-mann_lacht_tief',.30),a(15,null,.02,'effekt-wisch_schnell',.07),a(15,null,.45,'neu-frau_hm',.12),
  // 16
  hemd(16,null,.05,.12),stoff(16,'selbst',-.35,.10),a(16,'angestellt',.15,'effekt-plopp',.10),
  // 17–18 Werkstatt
  a(17,null,.85,'alltag-papier_leicht',.12),a(18,'Habt',.12,'alltag-papier_schwer',.26,{von:.4}),a(18,'Habt',.36,'effekt-plopp_2',.14),a(18,'auch',.12,'effekt-thud',.18),a(18,'auch',.55,'neu-platte_schieben',.26,{raus:.5}),
  a(19,null,.05,'neu-mann_pfeift_unschuldig',.12,{dauer:.8,raus:.2}),hemd(20,'Die',.45,.12),hemd(20,'Ja',-.15,.12),a(20,'Ja',.02,'effekt-plopp',.18),a(20,'Ja',.50,'mensch-brueder_lachen',.10),
  // 19–22
  a(21,'denn',.05,'neu-frau_hm',.10),a(21,null,.80,'effekt-plopp_2',.10),a(21,'denn',.75,'mensch-zaehneklappern',.12,{dauer:1.3}),a(22,null,.35,'mensch-zaehneklappern',.14,{dauer:1.5}),...[0,.13,.26,.39,.52].map(x=>klick(23,'dreht',x,.16)),a(24,null,.0,'mensch-seufzer_frau',.10),
  ...[.10,.24,.38,.52,.66].map(x=>klick(25,'Murat',x,.16)),hemd(26,null,.10,.12),a(26,null,.35,'effekt-wind',.05,{von:15.5,dauer:1.6,rein:.3,raus:.3}),
  bett('alltag-uhr_tickt',[27,'Moment',.05],.10,[28,'ab']),a(27,'Moment',.02,'effekt-boing',.10),stoff(28,'Regler',.05,.10),a(28,'ab',.04,'effekt-gasp',.24),a(28,'ab',.75,'neu-frau_hm',.08),
  // 23 umdrehen: Trommelwirbel hört am Schnitt auf; 24 stolz; Anstieg, dann Einschlag genau auf der Rückseite
  a(30,null,-.10,'neu-trommelwirbel_stopp',.17),a(29,'dreht',.6,'neu-platte_schieben',.12,{dauer:1.4,raus:.3}),hemd(29,null,.2,.10),...[0,.24,.48].map(x=>a(30,'ich',.12+x,'alltag-stoff_jacke_2',.16,{von:.55,dauer:.22,raus:.08})),
  a(31,'ganz',-.05,'effekt-aufladen',.13,{von:.7,raus:.02,dauer:1.28}),a(31,'ganz',-.02,'effekt-einschlag',.50),a(31,'leer',.02,'neu-vogel_piep',.12),a(31,'leer',.28,'effekt-squeak',.06),
  // 26 Wand
  a(32,'steuert',.0,'effekt-whoosh_sanft',.12),a(32,'gar',.35,'effekt-gasp',.18),
  // 27–28 Keller
  a(32,'Im',.55,'mensch-zaehneklappern',.18),...[.15,.60,1.05].map(x=>a(32,'Im',x,'alltag-schritte_stein',.12,{von:1.15,dauer:.42,raus:.15})),a(32,'Im',1.7,'neu-heizung_knackt',.10),
  ...[.05,.20,.35,.50].map(x=>klick(33,null,x,.18)),a(33,'wärmer',.15,'mensch-aufatmen_mann',.16),a(33,'wärmer',.57,'effekt-crack',.24,{von:.5,dauer:.5,raus:.2}),klopf(33,'wärmer',.79,.26),a(33,'wärmer',1.05,'neu-vogel_piep',.09),a(33,'wärmer',1.05,'mensch-erschrecken_mann_3',.18),a(33,'wärmer',1.28,'effekt-swish',.14)];
