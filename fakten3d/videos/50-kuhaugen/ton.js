// Geräusche zu 50-kuhaugen. Zeiten = Sekunden im Film; h = Höhepunkt des Klangs in der Datei, damit er genau aufs Bild fällt.
const k=(klang,zeit,h,vol,x={})=>{const a=zeit-h;return{klang,ab:Math.max(0,a),...(a<0?{von:-a}:{}),vol,...x}};
const raum=(klang,ab,bis,vol,x={})=>({klang,ab,dauer:bis-ab,schleife:true,vol,rein:.25,raus:.3,...x});
const E=34.75,tA=E-1.02,L=[];
// ---------- Raum: Savanne am Tag, läuft durch (Schluss und Anfang klingen gleich)
L.push({klang:'neu-savanne_tag',ab:0,dauer:E,schleife:true,vol:.15,rein:.05,raus:.12},{klang:'raum-voegel_garten',ab:0,dauer:E,schleife:true,vol:.22,rein:.05,raus:.12});
L.push(raum('effekt-wind',7.7,16.9,.10),raum('effekt-wind',26.5,31.3,.10));
// ---------- 0 Hintern schaut
L.push(k('neu-pinsel_tupft_fell',.05,.05,.55,{dauer:.6}),k('effekt-glitzer',.46,.38,.16),k('alltag-stoff_jacke',.82,.68,.22,{dauer:.9}),k('effekt-swish',1.24,.38,.42),k('alltag-stoff_jacke_2',1.42,.4,.14,{dauer:.8}),
 k('effekt-whoosh_sanft',2.55,.54,.26),k('horror-kuhglocke_einzeln_1',2.45,.02,.16,{dauer:1.3,raus:.4}),k('horror-kuhglocke_einzeln_1',2.92,.02,.10,{dauer:.9,raus:.4,tempo:1.06}),k('neu-kuh_muh_fragend',3.02,.25,.42));
// ---------- 1 Gatter: die Herde trottet durch, der Pinsel zählt mit
L.push(raum('neu-rinderhufe_sand',3.6,6.0,.42),raum('horror-kuhglocken_zug_1',3.6,6.05,.26));
[.12,.64,1.16,1.68].forEach((t,i)=>L.push(k('effekt-plopp',3.72+t+.06,.12,.15,{tempo:1+.07*i})));
L.push(k('neu-kuh_schnaubt',4.72,.2,.26));
// ---------- 2 Glocke im Staub
L.push(k('neu-sand_schieben',6.02,.6,.16,{von:.6,dauer:.8,raus:.3}),k('alltag-stoff_jacke',6.14,.68,.16,{dauer:.8}),k('horror-kuhglocke_einzeln_1',6.40,.02,.34,{dauer:.5,raus:.12}),
 k('horror-kuhglocke_einzeln_1',6.66,.02,.30,{dauer:1.5,raus:.6}),k('horror-kuhglocke_einzeln_1',7.02,.02,.14,{dauer:1.0,raus:.5,tempo:1.05}),k('alltag-seufzer_mann',7.68,.28,.20,{dauer:.9,raus:.3}));
// ---------- 3 Schleicht
L.push(k('neu-laub_rascheln',8.12,.34,.34),k('neu-laub_rascheln',8.52,.34,.38,{tempo:1.08}),k('neu-laub_rascheln',8.90,.34,.36,{tempo:.94}),k('neu-knurren_tief',8.55,.81,.26),k('effekt-swish',8.99,.38,.18),k('neu-laub_rascheln',9.36,.34,.24,{tempo:1.05}),k('neu-kuh_rupft_gras',9.12,.15,.22,{dauer:.8,raus:.2}));
// ---------- 4 Starrt zurück
L.push(k('effekt-whoosh_sanft',10.12,.54,.30),k('neu-rinderhufe_sand',9.95,.1,.30,{dauer:.7,raus:.2}),k('effekt-trommel',10.40,0,.30),k('effekt-swish',10.55,.38,.24),k('neu-laub_rascheln',10.92,.34,.34),k('effekt-boing',11.0,.14,.22),k('alltag-atem',11.12,.18,.30));
// ---------- 5 Frisst nur
L.push(k('effekt-whoosh_sanft',12.42,.54,.22),k('neu-kuh_rupft_gras',12.75,.15,.55,{dauer:.9,raus:.2}),k('effekt-munch',13.18,.58,.18,{von:.45,dauer:.5,raus:.15}),k('neu-kuh_schnaubt',13.46,.2,.22,{dauer:.7,raus:.2}));
// ---------- 6 Von vorn
[14.05,14.42,14.78,15.12].forEach((t,i)=>L.push(k('neu-laub_rascheln',t,.34,.30,{tempo:.94+.05*i})));
L.push(k('neu-kuh_rupft_gras',13.95,.15,.20,{dauer:.9,raus:.2}),k('effekt-swish',15.32,.38,.20),k('horror-kuhglocke_einzeln_1',15.72,.02,.26,{dauer:1.2,raus:.5}),k('neu-kuh_schnaubt',15.80,.2,.36),k('effekt-boing',15.99,.14,.24),k('effekt-plopp_2',16.30,.22,.16),k('effekt-plopp_2',16.54,.22,.16,{tempo:1.12}));
// ---------- 7 Forscher
L.push(raum('neu-rinderhufe_sand',16.8,19.4,.32),raum('horror-kuhglocken_zug_1',16.8,19.45,.16),k('alltag-stift_schreibt',17.3,.3,.34,{dauer:1.7,raus:.3}),k('neu-kuh_schnaubt',18.15,.2,.20));
[.25,.61,.97].forEach((t,i)=>L.push(k('alltag-papier_leicht',19.29+t,.36,.52,{tempo:1+.06*i})));
// ---------- 8 Fünfzehn: je Rind ein Wisch, die Zahl ploppt mit
L.push(k('neu-kuh_muh_mehrere',20.95,.4,.34),raum('horror-kuhglocken_zug_1',20.45,23.0,.12,{raus:.9}),raum('neu-kuh_rupft_gras',20.55,22.2,.16));
for(let i=0;i<15;i++){const z=22.12+(23.36-22.12)*Math.pow(i/14,.92);L.push(k('effekt-plopp',z,.12,i===14?.34:.20,{tempo:.92+.03*i}));if(i%2===0&&i<14)L.push(k('neu-besen_fegt',z+.05,.24,.20,{tempo:1+.02*i}))}
L.push(k('effekt-stempel',23.36,0,.42),k('neu-sand_schieben',23.55,1.24,.12,{von:.6,dauer:1.2,raus:.4}));
// ---------- 9 Kein einziges
L.push(raum('neu-kuh_rupft_gras',23.95,26.6,.16),raum('horror-kuhglocken_zug_1',23.95,26.65,.13),k('effekt-swish',24.95,.38,.22),k('effekt-ding',25.27,0,.40),k('horror-kuhglocke_einzeln_1',25.38,.02,.18,{dauer:1.2,raus:.5}),k('neu-kuh_muh_fragend',26.05,.25,.34,{tempo:1.06}));
// ---------- 10 Überraschung
L.push(k('neu-laub_rascheln',26.98,.34,.46),k('neu-loewe_brummt_verlegen',27.35,.05,.22,{dauer:.8,raus:.25}),k('effekt-whoosh_sanft',28.12,.54,.26),k('neu-rinderhufe_sand',28.0,.1,.28,{dauer:.6,raus:.2}),k('effekt-gasp',28.42,1.14,.20,{von:.7,dauer:1.0,raus:.3}),k('neu-laub_rascheln',28.72,.34,.42,{tempo:.92}));
// ---------- 11 Ertappt
L.push(k('neu-laub_rascheln',29.36,.34,.30),k('neu-loewe_brummt_verlegen',29.92,.05,.36),k('neu-loewe_gaehnt',30.52,.45,.50),k('effekt-swish',29.62,.38,.12));
// ---------- 12 Die Nächste
L.push(k('alltag-stoff_jacke',31.42,.68,.18,{dauer:.9}),k('neu-pinsel_tupft_fell',31.66,.05,.40,{dauer:.5}),k('effekt-plopp_2',31.60,.22,.16,{tempo:.8}),raum('neu-rinderhufe_sand',31.6,33.55,.38),raum('horror-kuhglocken_zug_1',31.6,33.6,.18),k('neu-kuh_muh_mehrere',32.45,.4,.26),k('effekt-swish',32.42,.38,.10),k('alltag-stoff_jacke_2',33.40,.4,.14,{dauer:.7}));
[0,.18,.36,.54,.72,.90].forEach((d,i)=>L.push(k('neu-pinsel_tupft_fell',tA+.03+d,.05,.46,{dauer:.17,raus:.05,tempo:1+.03*(i%3)})));
export const TON=L;
