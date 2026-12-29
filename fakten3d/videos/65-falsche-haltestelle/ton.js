// Ton: jedes Geräusch liegt mit seinem Höhepunkt genau auf dem Bild. Zeiten in Filmsekunden, fest an den Satzanfängen. Nur gespeicherte Klänge
const SATZ=[.175,1.847,2.975,4.157,8.322,11.45,11.977,12.687,14.305,14.978,15.942,17.452,18.325,22.744,23.416,24.599,27.309,29.764,30.783,32.746,35.402,39.112,40.766,41.749,42.658,44.986,46.514,47.623,50.715,53.279,55.534,56.971,57.68,58.662,60.19,61.554,62.59,64.082,67.755];
const SPITZ={'alltag-ablegen_leicht':0.0,'alltag-ablegen_weich':0.0,'alltag-auto_faehrt':2.24,'alltag-auto_vorbei':3.36,'alltag-klick_trocken':0.16,'alltag-ruetteln':0.46,'alltag-seufzer_mann':0.28,'alltag-stoff_jacke':0.68,'alltag-stoff_jacke_2':0.7,'alltag-stoff_jacke_3':0.66,'alltag-stoff_wolle':0.76,'alltag-stuhl_knarrt':0.54,'alltag-uhr_tickt':0.0,'effekt-boing':0.14,'effekt-ding':0.0,'effekt-einschlag':0.42,'effekt-glitzer':0.38,'effekt-munch':0.58,'effekt-paper':1.24,'effekt-plopp':0.12,'effekt-swish':0.38,'effekt-whoosh2':0.56,'effekt-whoosh_sanft':0.54,'effekt-wind':16.58,'horror-auto_innen':12.56,'horror-klavier_ton':0.1,'horror-spannung_steigt':4.4,'mensch-atem_geruehrt':0.14,'mensch-erschrecken_mann':0.12,'mensch-lachen_leise_frau':0.5,'mensch-lachen_leise_oma_2':0.34,'mensch-lachen_leise_oma_3':0.3,'mensch-schnauben_wut':0.2,'mensch-schnauben_wut_3':0.16,'musik-spannung_2':26.46,'musik-verspielt_1':28.16,'musik-verspielt_2':7.96,'musik-warm_1':2.16,'musik-warm_2':2.24,'musik-warmer_klang':2.0,'neu-faust_kunststoff':0.02,'neu-frau_hm':0.06,'neu-holz_klopf':0.02,'neu-klaps_stoff':0.05,'neu-laub_rascheln':0.34,'neu-mann_mhm':0.27,'neu-schritt_laub':0.12,'neu-schritt_laub_2':0.12,'neu-vogel_piep':0.11};
const an=T=>{let i=0;while(i+1<SATZ.length&&SATZ[i+1]<=T)i++;return{ab:{satz:i},versatz:+(T-SATZ[i]).toFixed(3)}};
const k=(klang,T,vol,o={})=>{if(SPITZ[klang]==null)throw Error('Ton: Klang ohne Spitze '+klang);return{klang,...an(Math.max(0,T-(SPITZ[klang]-(o.von||0))/(o.tempo||1))),vol,...o}};
const r=(klang,a,z,vol,o={})=>({klang,...an(a),dauer:+(z-a).toFixed(3),schleife:true,vol,rein:.25,raus:.30,...o});
const E=72.297,laub=(T,v,o)=>k('neu-laub_rascheln',T,v,o),schr=(T,i=0,v=.34)=>k(i%2?'neu-schritt_laub_2':'neu-schritt_laub',T,v,{tempo:1+.04*(i%3)});
export default()=>[{ende:.015,ab:0},
  // Räume: Garten mit Vögeln und Laubwind, im Bus Motor, hinter der Hecke lauter
  r('raum-voegel_garten',0,14.4,.40,{rein:.015}),r('effekt-wind',0,14.4,.034,{rein:.015,von:3}),
  r('raum-voegel_garten',14.1,16.05,.24),r('horror-auto_innen',15.80,17.50,.095,{rein:.12,raus:.15}),r('raum-voegel_garten',17.25,34.3,.40),r('effekt-wind',17.25,34.3,.034),
  r('raum-voegel_garten',34.0,46.7,.30),r('effekt-wind',34.0,46.7,.046,{von:5}),r('raum-voegel_garten',46.4,54.3,.50),r('effekt-wind',54.05,55.05,.085),r('raum-voegel_garten',54.75,E,.40,{raus:.01}),r('effekt-wind',55.0,E,.034,{von:2,raus:.01}),
  // Musik: verspielt, beim leisen Mann warm, hinter der Hecke gespannt, Stille nach „nie“, dann warm, am Ende schließt sie an den Anfang an
  r('musik-verspielt_1',0,14.35,.15,{rein:.01,raus:.35}),r('musik-verspielt_2',17.40,34.1,.14,{rein:.2,raus:.7}),r('musik-warm_1',34.0,38.05,.13,{rein:.5,raus:.25}),
  r('musik-spannung_2',38.0,45.56,.15,{rein:.2,raus:.05}),r('musik-warm_2',46.45,57.62,.14,{rein:.3,raus:.10}),r('musik-warm_1',57.70,69.98,.15,{rein:.05,raus:.35}),r('musik-verspielt_1',69.90,E,.15,{von:27.603,rein:.05,raus:.01}),
  // 1 Tritt gegen den Eimer, der wackelt nach, der Fuß setzt auf
  k('neu-faust_kunststoff',.09,.72),k('alltag-ruetteln',.30,.36,{von:.25,rein:.03}),laub(.22,.30),schr(.60,1,.30),k('alltag-stoff_jacke',.42,.20,{von:.45}),k('effekt-swish',2.02,.14),
  // 2 Uhr, Strauß hoch
  ...[2.99,3.17,3.35].map((T,i)=>k('alltag-klick_trocken',T,.22,{tempo:1.1+.05*i})),laub(3.60,.34),k('alltag-stoff_jacke_2',3.55,.18,{von:.3}),laub(4.86,.26,{tempo:.9}),
  // 3 Blatt vom Beutel wischen, sie schmunzelt
  k('effekt-paper',6.95,.16,{von:.95,dauer:.5,raus:.2}),k('mensch-lachen_leise_oma_3',7.55,.24),
  // 4 vorbeugen, der Schlips baumelt, ein bisschen
  k('alltag-stoff_jacke_3',8.52,.26),k('effekt-swish',8.62,.10,{tempo:.8}),k('effekt-plopp',10.18,.20,{tempo:1.15}),
  // 5 der Bus kommt, Krawatte, Schnurrbart, Arm hoch
  r('alltag-auto_faehrt',11.35,14.75,.060,{rein:2.2,raus:.3}),k('effekt-ding',11.47,.12,{dauer:.7,raus:.4}),k('alltag-stoff_jacke',12.86,.22,{von:.3}),k('alltag-stoff_wolle',13.24,.16,{von:.4,dauer:.6,raus:.2}),k('effekt-whoosh_sanft',13.80,.18),laub(13.92,.32),
  // 6 fährt vorbei
  k('alltag-auto_vorbei',15.12,.62,{von:2.3,dauer:2.1,rein:.2,raus:.6}),k('effekt-whoosh2',14.98,.20),laub(15.42,.34),
  // 7 Winken
  k('alltag-stoff_jacke_2',16.22,.20,{von:.35}),k('alltag-stoff_wolle',17.56,.16,{von:.4,dauer:.5,raus:.2}),k('neu-mann_mhm',18.02,.20),
  // 8 zu Fuß, sie klopft auf die Bank
  ...[18.42,18.74,19.06].map((T,i)=>schr(T,i)),k('alltag-stoff_jacke_3',19.34,.16,{von:.4}),...[20.26,20.90].map(T=>k('neu-holz_klopf',T,.30,{tempo:.85})),k('effekt-boing',21.12,.13,{tempo:.85}),k('alltag-stoff_jacke',22.05,.12,{von:.4}),
  // 9 Mist: zurück, plumps, Blatt auf der Nase, wegpusten
  ...[22.74,23.02,23.28].map((T,i)=>schr(T,i,.36)),k('alltag-ablegen_weich',23.64,.46),k('alltag-stuhl_knarrt',23.70,.32),laub(23.70,.28),k('effekt-plopp',24.03,.20),k('mensch-schnauben_wut_3',24.44,.30),
  // 10 Gespräch
  k('alltag-stuhl_knarrt',24.95,.14,{tempo:.9}),laub(26.35,.14),k('neu-vogel_piep',27.95,.16),
  // 11 Zeitraffer: drei Tage
  k('effekt-whoosh2',29.32,.20),...[29.64,30.16,30.62].map((T,i)=>k('effekt-whoosh_sanft',T,.20,{tempo:1.5+.1*i})),r('alltag-uhr_tickt',29.20,30.70,.075,{tempo:2,rein:.08,raus:.12}),laub(29.95,.22,{tempo:1.4}),laub(30.45,.22,{tempo:1.5}),
  // 12 er lehnt sich hinüber, sie hält den Beutel zu
  k('alltag-stuhl_knarrt',31.12,.26),k('neu-klaps_stoff',31.90,.32),k('neu-frau_hm',32.36,.20),
  // 13 leise
  k('alltag-seufzer_mann',34.75,.20),
  // 15 die Hecke raschelt
  laub(38.13,.62),laub(38.36,.42,{tempo:1.2}),laub(39.16,.44,{tempo:.9}),laub(39.62,.38,{tempo:1.1}),k('mensch-erschrecken_mann',38.30,.13),
  // 16 sie kommt näher
  ...[40.80,41.26].map((T,i)=>schr(T,i,.32)),laub(40.92,.26),...[41.86,42.30].map((T,i)=>schr(T,i,.16)),k('mensch-lachen_leise_frau',42.42,.20),
  // 17 Becher in die Hand
  k('alltag-ablegen_leicht',43.22,.30),k('alltag-stoff_jacke_2',43.05,.15,{von:.35}),
  // 18 Anstieg und Einschlag auf „nie“
  k('horror-spannung_steigt',45.56,.24,{von:2.4,dauer:2.02,rein:.3,raus:.03}),k('effekt-einschlag',45.60,.42),
  // 19 über die Hecke
  k('effekt-whoosh_sanft',47.35,.20,{tempo:.6}),laub(47.75,.24,{tempo:.8}),k('neu-vogel_piep',48.35,.18),k('effekt-glitzer',48.05,.10),
  // 21 warten statt verlaufen
  k('alltag-stoff_wolle',53.62,.14,{von:.4,dauer:.6,raus:.2}),k('effekt-whoosh_sanft',54.20,.16),
  // 22 Schuhe: nein – er
  k('effekt-ding',57.02,.10,{dauer:.6,raus:.4}),k('horror-klavier_ton',57.66,.26,{dauer:2.4,raus:1.2}),k('effekt-einschlag',57.67,.20),k('mensch-atem_geruehrt',58.62,.14),
  // 23 Tasche auf, Dose, Apfelkuchen
  k('alltag-stoff_wolle',60.30,.30,{von:.3,dauer:.8,raus:.3}),k('alltag-stoff_jacke',60.95,.26),k('alltag-ablegen_leicht',61.40,.38),k('alltag-klick_trocken',61.52,.42),k('effekt-glitzer',61.72,.18),
  // 24 kauen und stutzen
  k('effekt-munch',62.70,.30,{von:.3,dauer:.75,raus:.12}),k('horror-klavier_ton',63.42,.18,{dauer:1.6,raus:.9,tempo:1.12}),
  // 25 Ist er auch, Hand auf Hand
  laub(66.42,.16,{tempo:.85}),k('mensch-lachen_leise_oma_2',67.30,.16),k('alltag-stoff_wolle',68.72,.18,{von:.4,dauer:.6,raus:.25}),k('musik-warmer_klang',68.98,.20,{von:1.2,dauer:2.2,rein:.3,raus:.9}),
  // 26 morgen: er stapft heran, schnaubt, holt aus
  ...[70.78,71.02,71.24].map((T,i)=>schr(T,i,.36)),laub(71.12,.18),k('mensch-schnauben_wut',71.62,.26),k('alltag-stoff_jacke_3',72.02,.24,{von:.35}),k('effekt-whoosh2',72.27,.26,{von:.16,dauer:.45,raus:.02}),
].sort((a,b)=>a.ende?-1:b.ende?1:0);
