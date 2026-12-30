// Klänge: jeder hängt am Ankerwort seiner Szene, der Versatz kommt aus denselben Formeln wie das Bild (Szenenlänge und Wörter aus timing.json).
// Höhepunkt genau auf dem Bild. Wird die Stimme neu aufgenommen, wandert alles mit.
import {teile} from './teile.js';
const Z=await (await fetch(new URL('./timing.json',import.meta.url))).json();
const SPITZ={'alltag-partytroete':.44,'eigene-crew-jubel':.46,'neu-klaps_stoff':.05,'effekt-flap':1.12,'neu-huhn':.58,'effekt-skid':.5,'effekt-tada':.02,'alltag-loeffel_ab':.38,'alltag-klick_trocken':.16,'alltag-papier_leicht':.36,'neu-mann_pfeift_unschuldig':.44,'alltag-stoff_jacke':.68,'neu-schneebesen_klirrt':.09,'horror-klassentreffen_stahltuer_oeffnet':2.86,'effekt-glitzer':.38,'horror-klassentreffen_fluegeltuer_knallt':.46,'horror-riegel_1':.92,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'horror-geschirr_tablett_1':12.78,'effekt-creak':.54,'effekt-wisch_schnell':.2,'horror-tuer_zu':.4,'alltag-tasse_laut':.04,'effekt-hop':.42,'effekt-boing':.14,'effekt-ding':0,'effekt-muenze_hell':.02,'effekt-whoosh2':.56,'neu-klettverschluss':.4,'horror-stuhl_1':.68,'horror-schritt_absatz_3':.02,'horror-klinke_2':.3,'horror-tuer_knallt':.54,'horror-lichtschalter_1':.02,'neu-trommelwirbel_stopp':2.33,'mensch-herzrasen':2.88,'horror-spannung_steigt':4.4,'horror-vorhang_1':.9,'effekt-einschlag':.42,'mensch-klasse_erschrickt':.96,'effekt-plopp':.12,'horror-stoff':1.98,'alltag-kamera_klick':0,'horror-klavier_ton':.1,'alltag-naht_reissen':.08,'alltag-muenzen_rasseln':.28};
const rein=w=>w.toLowerCase().replace(/^[^a-zäöüß]+/,''),W=(s,w,nr=0)=>(w?Z.saetze[s].woerter.filter(q=>rein(q.w).startsWith(w.toLowerCase()))[nr]:Z.saetze[s].woerter[0]).start;
const anf=a=>typeof a==='number'?a:(a.wort?W(a.satz,a.wort,a.nr||0):Z.saetze[a.satz].start)+(a.versatz||0)-.06;
const SZ=teile.map((s,i)=>{const von=Math.max(0,anf(s.ab)),bis=i+1<teile.length?anf(teile[i+1].ab):Z.dauer;return{name:s.name,ab:s.ab,von,e:bis-von,z:(q,w,n)=>W(q,w,n)-von}}),N=Object.fromEntries(SZ.map(s=>[s.name,s]));
const min=Math.min,max=Math.max,T=[];
// Anker einer Szene plus t Sekunden in der Szene
const ank=(s,t)=>typeof s.ab==='number'?{ab:max(0,+t.toFixed(3))}:{ab:{satz:s.ab.satz,...(s.ab.wort?{wort:s.ab.wort}:{}),...(s.ab.nr?{nr:s.ab.nr}:{})},versatz:+((s.ab.versatz||0)-.06+t).toFixed(3)};
const zu=(s,t)=>{const q=ank(s,t);return typeof q.ab==='number'?q.ab:{...q.ab,versatz:q.versatz}};
// k: Klang mit Höhepunkt bei t; f: Fläche in Schleife von (s,t) bis (s2,t2)
const k=(n,t,klang,vol,o={})=>{const s=N[n],v=t-(SPITZ[klang]-(o.von||0))/(o.tempo||1),q={klang,vol,...o};if(s.von+v<0){q.von=+((o.von||0)-(s.von+v)*(o.tempo||1)).toFixed(3);T.push({...q,...ank(s,-s.von)})}else T.push({...q,...ank(s,v)})};
const f=(klang,n,t,n2,t2,vol,o={})=>T.push({klang,...ank(N[n],t),...(n2?{bis:zu(N[n2],t2)}:{}),schleife:true,vol,rein:.12,raus:.25,...o});
const E=n=>N[n].e,z=(n,...a)=>N[n].z(...a);
// ---- Raum
f('raum-party','sprung',0,'gewinner',2.33,.11,{rein:.02,raus:.05});f('raum-party','gewinner',2.33,'tausch',0,.045);f('raum-party','tausch',0,'stuhl',E('stuhl')-.62,.10,{raus:.05});f('raum-menge_murmelt','stille',0,'dunkel',.02,.035);f('raum-menge_murmelt','polizei',.1,'nurloeffel',0,.055,{raus:.3});f('raum-party','nurloeffel',0,null,0,.10,{raus:.02});
// ---- Musik: Ukulele, dünner beim Zettel, hört am Türknall auf; verspielt ab dem Kran; lauter beim Tanz; bricht mitten im Takt ab; Ukulele führt ohne Loch in Bild 0
f('musik-froehlich_ukulele','sprung',0,'schild',0,.085,{rein:.02,raus:.2});f('musik-froehlich_ukulele','schild',-.1,'loeffel',0,.045,{raus:.2});f('musik-froehlich_ukulele','loeffel',-.1,'gewinner',2.33,.08,{raus:.03});f('musik-verspielt_1','kran',0,'tausch',0,.07,{rein:.3,raus:.1});f('musik-verspielt_1','tausch',-.05,'stuhl',E('stuhl')-.60,.10,{rein:.05,raus:.01});f('musik-verspielt_1','huhnkopf',.2,'nurloeffel',0,.05,{rein:.6,raus:.15});f('musik-froehlich_ukulele','nurloeffel',-.05,null,0,.08,{rein:.15,raus:.01});
// 0 Sprung, Tröte auf dem ersten Bild, zweite Landung
k('sprung',.02,'alltag-partytroete',.24);k('sprung',.12,'eigene-crew-jubel',.18);k('sprung',.41,'neu-klaps_stoff',.16);k('sprung',1.12,'neu-huhn',.14);k('sprung',1.32,'neu-klaps_stoff',.14);k('sprung',2.25,'neu-klaps_stoff',.12);
// 1 landet, klatscht ab, dreht sich
k('ich',.14,'neu-klaps_stoff',.18);k('ich',.40,'neu-klaps_stoff',.36);k('ich',.55,'effekt-flap',.14,{von:.7,dauer:1.0});k('ich',.62,'neu-huhn',.20);k('ich',1.02,'effekt-skid',.12,{dauer:.9});
// 2 Bremsen, Haube, Löffel
{const m=z('torte',2);k('torte',.36,'effekt-skid',.20,{dauer:.8});k('torte',.42,'neu-klaps_stoff',.22);k('torte',m+.16,'effekt-tada',.26);k('torte',m+1.12,'alltag-loeffel_ab',.22)}
// 3 Schild, Brief umdrehen, Achselzucken
{const n=z('schild',4,'nirgends'),m=z('schild',4,'mitgespielt');k('schild',.42,'alltag-klick_trocken',.34);k('schild',n-.42,'alltag-papier_leicht',.28);k('schild',m+.16,'alltag-stoff_jacke',.16)}
// 4 Brief fliegt, drei Griffe, Pfeifen
{const e=E('loeffel'),A=.42,w=e-.62,d=(w-A)/3;k('loeffel',.22,'effekt-whoosh2',.12);k('loeffel',.82,'neu-klaps_stoff',.14);[0,1,2].forEach(i=>{k('loeffel',A+d*i+d*.36,'alltag-loeffel_ab',.22+.05*i);k('loeffel',A+d*i+d*.86,'neu-klaps_stoff',.10)});k('loeffel',w+.18,'neu-mann_pfeift_unschuldig',.24)}
// 5 Umarmung, Klopfen im Takt, Klirren
{const e=E('umarmung'),q=e*.56;k('umarmung',.26,'alltag-stoff_jacke',.24);[0,1,2,3].forEach(i=>k('umarmung',.48+(q-.48)*i/4,'neu-klaps_stoff',.22));k('umarmung',q,'neu-klaps_stoff',.24);k('umarmung',q+.02,'neu-schneebesen_klirrt',.42);k('umarmung',q+.72,'alltag-stoff_jacke',.12)}
// 6 Tür
k('tuer',.70,'horror-klassentreffen_stahltuer_oeffnet',.14,{von:2.2,dauer:1.6,rein:.15,raus:.3});k('tuer',.75,'effekt-glitzer',.18);
// 7 Jubel, Türknall schneidet ab, Hut
k('gewinner',.50,'eigene-crew-jubel',.24,{dauer:2.2,raus:.02});k('gewinner',1.15,'effekt-whoosh2',.10);k('gewinner',2.33,'horror-klassentreffen_fluegeltuer_knallt',.42,{dauer:1.6,raus:.6});k('gewinner',2.45,'neu-klaps_stoff',.16);[2.62,2.78,2.92].forEach((x,i)=>k('gewinner',x,'neu-klaps_stoff',.08-.02*i));
// 8 Riegel, Schreck, Huhn
{const r=min(E('riegel')-1.35,z('riegel',6,'zurück')+.95);k('riegel',r,'horror-riegel_1',.46);k('riegel',r+.10,'mensch-erschrecken_mann',.26);k('riegel',r+.42,'neu-klaps_stoff',.18);k('riegel',r+.70,'neu-huhn',.24)}
// 9 Geschirr
k('kran',1.05,'horror-geschirr_tablett_1',.12,{von:12.0,dauer:2.2,raus:.4});
// 10 Spalt, Wischer, Tür zu
{const w=max(z('spalt',9,'Tür')+.42,2);k('spalt',.12,'effekt-creak',.22);k('spalt',w-.60,'effekt-wisch_schnell',.10);k('spalt',w-.22,'horror-tuer_zu',.34);k('spalt',w+.12,'effekt-wisch_schnell',.26);k('spalt',w+.75,'effekt-muenze_hell',.10)}
// 11 Teller hüpfen der Reihe nach, Lauf, Bauch, Po
{const e=E('tisch'),a=e*.27,c=e*.58;k('tisch',a*.55,'alltag-stoff_jacke',.14);k('tisch',a+.05,'effekt-hop',.14);[.22,.48,.70,.88].forEach((u,i)=>k('tisch',a+(c-a)*u,'horror-schritt_absatz_3',.16+.03*i));k('tisch',c+.03,'effekt-boing',.36);k('tisch',c+.60,'neu-klaps_stoff',.36);k('tisch',c+.80,'neu-huhn',.14)}
// 12 Goldschild blitzt
{const d=z('zuerst',11,'Doppel');k('zuerst',.12,'neu-huhn',.20);k('zuerst',d+.30,'effekt-ding',.24);k('zuerst',d-.02,'effekt-flap',.10,{von:.8,dauer:.6})}
// 13 Goldglanz
k('doppelt',.62,'effekt-muenze_hell',.14);k('doppelt',z('doppelt',12)-.02,'effekt-muenze_hell',.24);
// 14 Tanz, zwei Klett, Klaps auf die Brust
{const q=E('tausch')/4.5;k('tausch',.35,'effekt-whoosh2',.16);k('tausch',.95*q+.08,'neu-klettverschluss',.36);k('tausch',1.42*q+.08,'neu-klettverschluss',.28);k('tausch',1.86*q+.1,'neu-klaps_stoff',.14);k('tausch',3.34*q,'neu-klaps_stoff',.34);k('tausch',3.34*q+.12,'effekt-ding',.12)}
// 15 Stuhl, Tröte, dann bricht die Musik ab
k('stuhl',.38,'horror-stuhl_1',.26,{dauer:1.1});k('stuhl',.40,'neu-klaps_stoff',.24);k('stuhl',E('stuhl')-1.12,'alltag-partytroete',.22,{dauer:.95,raus:.02});
// 16 Schritte im Gleichschritt, Herz, Klinke
{const e=E('stille'),c=e*.5;[.70,.92,1.12].forEach(r=>k('stille',c*.62+.45*(r-.62)*2,'horror-schritt_absatz_3',.22));k('stille',c+.12,'horror-klinke_2',.28);k('stille',c+.45,'effekt-creak',.14);f('mensch-herzschlag_laut','stille',c-.2,'dunkel',.02,.10,{rein:.4,raus:.05});k('stille',c+1.15,'neu-klaps_stoff',.14)}
// 17 Tür knallt, Lichtschalter, Trommelwirbel endet auf dem Lichtkegel
{const e=E('dunkel'),q=e-.62;k('dunkel',.10,'horror-tuer_knallt',.34);k('dunkel',.32,'horror-lichtschalter_1',.26);k('dunkel',q+.02,'neu-trommelwirbel_stopp',.22,{von:max(0,2.33-q+.30),rein:.1});k('dunkel',q+.04,'horror-lichtschalter_1',.24);k('dunkel',q+.08,'mensch-herzrasen',.10,{von:2.2})}
// 18 Spannung steigt bis zum Zug an der Schnur (Szenenende)
{const e=E('ansage');k('ansage',.42,'alltag-stoff_jacke',.12);k('ansage',e-.02,'horror-spannung_steigt',.26,{von:max(0,4.4-e+.10),rein:.3,raus:.03,dauer:min(4.4,e-.10)+.02})}
// 19 Vorhang, Einschlag auf dem ersten Blick
k('polizei',.10,'horror-vorhang_1',.30,{von:.3});k('polizei',.30,'effekt-einschlag',.36);k('polizei',E('polizei')*.46+.10,'mensch-klasse_erschrickt',.24);
// 20 Kopf ab, Mütze
{const u=E('huhnkopf')/2.4;k('huhnkopf',.34*u,'neu-klaps_stoff',.24);k('huhnkopf',.62*u+.05,'effekt-plopp',.40);k('huhnkopf',1.10*u,'horror-stoff',.16,{von:1.5,dauer:1.0,raus:.3});k('huhnkopf',1.48*u,'neu-klaps_stoff',.14);k('huhnkopf',1.66*u,'mensch-erschrecken_mann_2',.24)}
// 21 je Mütze ein Klick
[.62,1.12,1.62].forEach(x=>k('tafel',x*E('tafel')/3.42,'alltag-kamera_klick',.30));k('tafel',E('tafel')-.6,'neu-huhn',.05);
// 22 zurückweichen, zerren, Zwinkern
{const a=z('codewort',18,'Doppel'),b=z('codewort',19),c=z('codewort',20,'gefährlich');k('codewort',a+.40,'neu-klaps_stoff',.14);k('codewort',b+.98,'neu-klettverschluss',.20);k('codewort',b+1.42,'neu-klettverschluss',.16);k('codewort',c+.75,'horror-klavier_ton',.30,{raus:.4,dauer:max(.8,E('codewort')-c-.65)})}
// 23 Schild ab, Löffel hängt, Kopf und Mütze auf
{const e=E('nurloeffel'),l=z('nurloeffel',21,'Löffel'),q=1.02*e/2.6;k('nurloeffel',.14,'alltag-naht_reissen',.36);k('nurloeffel',q+.18,'effekt-plopp',.22);k('nurloeffel',q+.68,'neu-klaps_stoff',.14);[.02,.26,.50].forEach((x,i)=>k('nurloeffel',l+x,'neu-schneebesen_klirrt',.34-.07*i))}
// 24 Löffelregen bis in Bild 0
{const e=E('haendehoch'),g=(e-.30)/5;k('haendehoch',.12,'neu-huhn',.26);k('haendehoch',.24,'neu-schneebesen_klirrt',.32);for(let i=0;i<5;i++)k('haendehoch',.28+g*i,'alltag-loeffel_ab',.20+.02*(i%2));k('haendehoch',.62,'alltag-muenzen_rasseln',.22);k('haendehoch',e-.30,'neu-schneebesen_klirrt',.18)}
export default [{ende:.015,ab:0},...T];
