// Klänge: hängen an Bildanfängen und an Sätzen/Wörtern, Höhepunkt genau auf dem Bild
import {ZA,ENDE} from './platz.js';
const SPITZ={'neu-einatmen_schreck_frau':.11,'effekt-whoosh_sanft':.54,'effekt-swish':.38,'effekt-ding':0,'effekt-boing':.14,'effekt-squeak':0,'effekt-flap':1.12,'effekt-creak':.54,'neu-frau_hm':.06,'alltag-stoff_jacke':.68,'neu-klaps_stoff':.05,'mensch-lachen_leise_mann':.24,'mensch-lachen_leise_mann_2':.76,'neu-mann_pfeift_unschuldig':.44,'alltag-papier_leicht':.36,'alltag-papier_schwer':1.06,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_3':.10,'neu-socken_rutschen':.27,'neu-trommelwirbel_stopp':2.33,'neu-holz_klopf':.02,'alltag-diele_knarrt':.70,'mensch-aufatmen_mann':.26,'horror-spannung_steigt':4.4,'effekt-gasp':1.14,'effekt-holz_treffer':0,'effekt-einschlag':.42,'effekt-applause':.72,'neu-zurueckspulen':.23,'mensch-held_kraft':.66,'horror-riegel_1':.92,'alltag-holzklotz':.58,'neu-frau_prustet_los':.83,'eigene-crew-jubel':.46,'mensch-lachen_leise_frau':.5};
export default teile=>{
const ix=n=>{const i=teile.findIndex(s=>s.name===n);if(i<0)throw new Error('Bild fehlt: '+n);return i},an=n=>{const i=ix(n);return i?teile[i].ab:0},vs=n=>ix(n)?(teile[ix(n)].ab.versatz||0)-.06:0;
const abs=n=>ix(n)?ZA(an(n).satz,an(n).wort,an(n).nr)+vs(n):0,lang=n=>(ix(n)+1<teile.length?abs(teile[ix(n)+1].name):ENDE)-abs(n);
const wo=(o,d)=>typeof o==='string'?{ab:an(o),v:(ix(o)?-.06:0)+d}:{ab:{satz:o[0],...(o[1]?{wort:o[1]}:{})},v:d};
const a=(o,d,klang,vol,x={})=>{if(SPITZ[klang]==null)throw new Error('Höhepunkt fehlt: '+klang);const w=wo(o,d-(SPITZ[klang]-(x.von||0))/(x.tempo||1));return typeof w.ab==='number'?{klang,ab:Math.max(0,+w.v.toFixed(3)),vol,...x}:{klang,ab:w.ab,versatz:+w.v.toFixed(3),vol,...x}};
const fl=(klang,o,d,dauer,vol,x={})=>{const w=wo(o,d);return{klang,...(typeof w.ab==='number'?{ab:Math.max(0,w.v)}:{ab:w.ab,versatz:+w.v.toFixed(3)}),dauer:+dauer.toFixed(3),schleife:true,vol,rein:.12,raus:.25,...x}};
const bis=(o,d,o2,d2=0)=>{const T=(q,e)=>typeof q==='string'?abs(q)+e:ZA(...q)+e;return Math.max(.1,T(o2,d2)-T(o,d))};
const F=(klang,o,d,o2,d2,vol,x)=>fl(klang,o,d,bis(o,d,o2,d2),vol,x);
// innere Zeiten wie in den Bildern
const e4=lang('gebot'),e6=lang('sack'),R6=e6*.36,e8=lang('was'),e13=lang('hoch'),e15=lang('wo'),e16=lang('uhr'),C16=e16*.60,J16=C16*.52,e17=lang('nase'),R17=e17*.48,e19=lang('drehen'),C19=e19*.44,HA=ZA(4,'immer')-abs('teuer')-.05+.95,e11=lang('geld');
return [{ende:.015,ab:0},
// ---- Raum: der Saal murmelt, im Rückblick der Flur
{klang:'raum-menge_murmelt',ab:0,dauer:+abs('kippt').toFixed(3),schleife:true,vol:.09,raus:.4},F('raum-menge_murmelt','kippt',-.3,'leer',.6,.07),F('raum-menge_murmelt','leer',.4,'drehen',C19+.3,.09),F('raum-menge_murmelt','verkauft',.3,'wen',.1,.10),F('raum-menge_murmelt','wen',0,'streich',0,.05,{raus:.1}),
F('alltag-amb_flur','streich',0,'saeule',.05,.10),fl('raum-menge_murmelt','saeule',0,ENDE-abs('saeule'),.08,{raus:.02}),
// ---- Musik
{klang:'musik-verspielt_2',ab:0,dauer:+(abs('sack')+R6).toFixed(3),schleife:true,vol:.10,raus:.10},F('musik-verspielt_2','sack',R6+.7,'geld',.9,.10,{rein:.1,raus:.08}),F('musik-spannung_1','geld',1.0,'haelt',.1,.10,{rein:.1}),F('musik-spiel_energie','haelt',0,[10,'fällt'],.02,.10,{raus:.03}),
F('musik-verspielt_2','wo',.1,'uhr',0,.08),F('musik-spiel_energie','uhr',0,'nase',R17+.2,.12,{rein:.2,raus:.08}),F('musik-verspielt_2','geschafft',0,'drehen',.55,.11,{raus:.06}),F('musik-verspielt_2','verkauft',1.3,'wen',.45,.09,{raus:.05}),F('musik-verspielt_2','streich',.35,'saeule',0,.08),fl('musik-spiel_energie','saeule',.8,ENDE-abs('saeule')-.8,.10,{raus:.02}),
// ---- 0 Der Arm reißt hoch
{klang:'neu-einatmen_schreck_frau',ab:0,vol:.42},a('reisst',.30,'effekt-swish',.34),a('reisst',.62,'alltag-papier_leicht',.26),a([0,'dreihundert'],.40,'effekt-ding',.36),a([0,'Arm'],.45,'effekt-whoosh_sanft',.34),
// ---- 1 Nein
a('nein',.35,'alltag-stoff_jacke',.26),a([1,'gar'],.05,'neu-frau_hm',.36),
// ---- 2 Runter
a([2,'drückt'],-.05,'neu-klaps_stoff',.34),a([2,'runter'],-.10,'alltag-stoff_jacke',.30),a([2,'runter'],.32,'neu-klaps_stoff',.40),a([2,'runter'],.75,'mensch-lachen_leise_frau',.16),
// ---- 3 Steigt wieder
a([3,'steigt'],.12,'effekt-boing',.30,{tempo:.8}),a([3,'wieder'],.30,'neu-einatmen_schreck_frau',.36),a([3,'wieder'],.36,'effekt-squeak',.24),a([3,'wieder'],.62,'effekt-ding',.24),
// ---- 4 Der Herr bietet
a('gebot',.30,'effekt-swish',.32),a('gebot',.46,'effekt-ding',.34),a('gebot',e4*.54+.35,'alltag-diele_knarrt',.40),
// ---- 5 Pingpong, Klappen, Hammer an den Schnabel
...[.18,.48,.78,1.08].map((d,i)=>a('teuer',d,'effekt-ding',.24+.02*i,{tempo:i%2?1.2:1})),F('effekt-flap','teuer',0,'sack',0,.20,{raus:.15}),a('teuer',HA+.02,'neu-holz_klopf',.42),
// ---- 6 Tasche
a('sack',.20,'alltag-stoff_jacke',.38),a('sack',.62,'mensch-lachen_leise_frau',.18),a('sack',R6+.35,'effekt-boing',.38,{tempo:.8}),a('sack',R6+.75,'neu-einatmen_schreck_frau',.28),a('sack',R6+1.05,'effekt-ding',.32),
// ---- 7 Tom lacht
a('lacht',.12,'neu-klaps_stoff',.26),a('lacht',.39,'neu-klaps_stoff',.24),a('lacht',.66,'neu-klaps_stoff',.22),a([5,'lacht'],.05,'mensch-lachen_leise_mann',.42),a([5,'Tränen'],.45,'mensch-lachen_leise_mann_2',.36),
// ---- 8 Pfeifen, losplatzen
a('was',.20,'effekt-swish',.24),a('was',.50,'neu-mann_pfeift_unschuldig',.30,{dauer:Math.max(.6,e8-1.0)}),a('was',e8-.62,'mensch-lachen_leise_mann_2',.44),
// ---- 9 Umschlag fällt: R .30, los .92, unten 1.42
a('kippt',.40,'alltag-stoff_jacke',.30),a('kippt',.98,'effekt-whoosh_sanft',.26),a('kippt',1.10,'alltag-papier_leicht',.36),a('kippt',1.42,'alltag-papier_schwer',.45,{von:.7}),
// ---- 10 Er sieht ihn
a('sieht',.15,'mensch-lachen_leise_mann',.26,{dauer:.7,raus:.3}),a([7,'Umschlag'],.10,'alltag-papier_leicht',.26),
// ---- 11 Urlaubsgeld
a([8,'Urlaubsgeld'],.05,'mensch-erschrecken_mann',.32),a([8,'Urlaubsgeld'],.58,'neu-klaps_stoff',.22),a('geld',e11-.86,'effekt-swish',.26),a('geld',e11-.48,'alltag-diele_knarrt',.40),
// ---- 12 Festhalten
a('haelt',.18,'neu-socken_rutschen',.36),a([9,'hält'],.20,'alltag-papier_leicht',.34),a([9,'Arm'],.02,'neu-klaps_stoff',.36),a([9,'fest'],.14,'neu-socken_rutschen',.40),a([9,'fest'],.36,'neu-holz_klopf',.28),a([9,'fest'],.75,'effekt-squeak',.18),a([9,'fest'],1.24,'effekt-squeak',.18,{tempo:1.15}),
// ---- 13 Höchstgebot
a('hoch',.28,'effekt-swish',.26),a('hoch',.36,'effekt-ding',.36),a('hoch',e13*.44+.3,'alltag-stoff_jacke',.24),
// ---- 14 Trommelwirbel reißt ab, leere Hand
a([10,'fällt'],.0,'neu-trommelwirbel_stopp',.30,{von:.9,rein:.3}),a([10,'fällt'],.10,'effekt-swish',.40),a([10,'fällt'],.62,'neu-frau_hm',.32,{tempo:.9}),
// ---- 15 Suche
...[.1,.37,.64,.9].map(d=>a('wo',d,'neu-klaps_stoff',.28)),a('wo',e15*.44+.2,'effekt-gasp',.14,{von:.6}),a('wo',e15*.70+.42,'effekt-creak',.36),
// ---- 16 Uhr, Tom rutscht
fl('alltag-uhr_tickt','uhr',0,C16,.32,{rein:.02,raus:.05}),a('uhr',J16+.15,'effekt-whoosh_sanft',.24),a('uhr',.45,'effekt-squeak',.18),a('uhr',C16-.25,'effekt-squeak',.20,{tempo:.9}),a('uhr',C16+.25,'mensch-held_kraft',.34),a('uhr',C16+.70,'alltag-diele_knarrt',.34),a('uhr',C16+.35,'alltag-papier_leicht',.24),
// ---- 17 Nase an Schnabel
a('nase',.60,'neu-holz_klopf',.42),a('nase',.66,'neu-einatmen_schreck_frau',.26),a('nase',R17+.30,'eigene-crew-jubel',.14),a('nase',R17+.36,'effekt-ding',.34),a('nase',R17+.62,'alltag-diele_knarrt',.40),
// ---- 18 Geschafft
a('geschafft',.20,'mensch-aufatmen_mann',.44),a([13,'Arm'],.05,'alltag-stoff_jacke',.22),a([13,'unten'],.62,'neu-klaps_stoff',.45),a([13,'unten'],.95,'mensch-lachen_leise_frau',.24),
// ---- 19 Alle drehen sich um: ansteigender Klang bis genau auf „Neunhundert“
a([14,'Neunhundert'],-.06,'horror-spannung_steigt',.18,{von:4.4-e19+.55,rein:.3,dauer:+(e19-.5).toFixed(3),raus:.06}),a('drehen',C19+.45,'effekt-gasp',.30),
// ---- 20 Neunhundert, verkauft
a([14,'Neunhundert'],.12,'effekt-ding',.36),a([15,'Verkauft'],.06,'effekt-holz_treffer',.45),a([15,'Verkauft'],.06,'effekt-einschlag',.32),a([15,'Verkauft'],.9,'effekt-applause',.26),a([15,'Verkauft'],.35,'alltag-papier_leicht',.24),
// ---- 21 An wen
a([15,'wen'],.40,'effekt-whoosh_sanft',.22),a([15,'wen'],.90,'effekt-boing',.40,{tempo:.8}),a([15,'wen'],1.02,'mensch-erschrecken_mann_3',.40),
// ---- 22 Rückblick
a('streich',.05,'neu-zurueckspulen',.36),a([17,'drückte'],.10,'effekt-creak',.30),a([17,'gegen'],.25,'alltag-diele_knarrt',.34),a([17,'Türrahmen'],.45,'effekt-creak',.34,{tempo:.85}),
// ---- 23 Der Arm steigt
a([18,'steigt'],.45,'effekt-whoosh_sanft',.34,{tempo:.8}),a([18,'allein'],-.15,'mensch-lachen_leise_mann',.28),
// ---- 24 Die Säule
a([20,'beim'],.05,'mensch-held_kraft',.34),a([20,'gegen'],.20,'effekt-whoosh_sanft',.22),a([20,'Säule'],.0,'effekt-einschlag',.36),a([20,'Säule'],.45,'alltag-diele_knarrt',.32),
// ---- 25 Zwilling
a([21,'sein'],.06,'horror-riegel_1',.36,{von:.55}),a([21,'Zwilling'],.44,'alltag-holzklotz',.45),a([21,'Zwilling'],.10,'effekt-creak',.24),
// ---- 26 Wieder von vorn
a([22,'Dreihundert'],.22,'effekt-swish',.28),a([22,'Dreihundert'],.38,'effekt-ding',.36),a('nochmal',.62,'neu-frau_prustet_los',.32,{von:.3}),a([22,'Euro'],.30,'effekt-whoosh_sanft',.32)];
};
