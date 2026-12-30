// Klänge: hängen an Bildanfängen und an Sätzen/Wörtern, Höhepunkt genau auf dem Bild
import {ZA,ENDE} from './platz.js';
const SPITZ={'alltag-fahrradklingel':0.22,'alltag-fahrradklingel_2':0.26,'alltag-filzstift':0.46,'alltag-loeffel_ab':0.38,'alltag-papier_leicht':0.36,'alltag-papier_schwer':1.06,'alltag-stift_schreibt':0.6,'alltag-stoff_jacke':0.68,'alltag-uhr_tickt':0.0,'effekt-boing':0.14,'effekt-crack':0.64,'effekt-creak':0.54,'effekt-ding':0.0,'effekt-einschlag':0.42,'effekt-engine':3.88,'effekt-flap':1.12,'effekt-glitzer':0.38,'effekt-hop':0.42,'effekt-landung':0.38,'effekt-metal':0.24,'effekt-munch':0.58,'effekt-plopp':0.12,'effekt-plopp_2':0.22,'effekt-rumble':8.04,'effekt-shutter':0.04,'effekt-skid':0.5,'effekt-sprint_erde':2.56,'effekt-swish':0.38,'effekt-tada':0.02,'effekt-whoosh_sanft':0.54,'effekt-wind':16.58,'effekt-wisch_schnell':0.2,'horror-kuhglocke_einzeln_1':0.02,'horror-lichtschalter_1':0.02,'horror-schreck_schlag_1':0.06,'horror-schritt_holz_1':0.96,'horror-schritt_holz_2':0.0,'horror-schritt_holz_3':0.0,'horror-spannung_steigt':4.4,'horror-wanduhr':14.96,'mensch-aufatmen_mann':0.26,'mensch-aufatmen_mann_2':0.22,'mensch-erschrecken_mann':0.12,'mensch-erschrecken_mann_2':0.08,'mensch-held_atem':2.0,'mensch-klasse_murmelt':3.1,'mensch-kuss':0.34,'mensch-lachen_leise_frau':0.5,'mensch-lachen_leise_mann':0.24,'mensch-lachen_leise_mann_2':0.76,'mensch-zaehneklappern':0.76,'musik-froehlich_ukulele':18.16,'musik-segeln_triumph':13.56,'musik-verspielt_1':28.16,'musik-verspielt_2':7.96,'neu-amb_herbstwald':5.12,'neu-einatmen_schreck_frau':0.11,'neu-frau_hm':0.06,'neu-holz_klopf':0.02,'neu-klaps_stoff':0.05,'neu-kuh_muh_fragend':1.05,'neu-kuh_rupft_gras':0.15,'neu-kuh_schnaubt':0.15,'neu-laub_rascheln':0.34,'neu-mann_lacht_tief':0.76,'neu-mann_mhm':0.27,'neu-mann_pfeift_unschuldig':0.44,'neu-mehlsack_plumps':0.34,'neu-schnur_sirrt':4.82,'neu-seil_ziehen':1.42,'neu-stiefel_fallen':0.34,'neu-waesche_flattert':0.26,'raum-sturm':11.9,'raum-sturmwind':10.76,'raum-voegel_garten':8.52};
export default teile=>{
const ix=n=>{const i=teile.findIndex(s=>s.name===n);if(i<0)throw new Error('Bild fehlt: '+n);return i},an=n=>{const i=ix(n);return i?teile[i].ab:0},vs=n=>ix(n)?(teile[ix(n)].ab.versatz||0)-.06:0;
const abs=n=>ix(n)?ZA(an(n).satz,an(n).wort,an(n).nr)+vs(n):0,lang=n=>(ix(n)+1<teile.length?abs(teile[ix(n)+1].name):ENDE)-abs(n);
const wo=(o,d)=>typeof o==='string'?{ab:an(o),v:(ix(o)?vs(o)-0:0)+d}:{ab:{satz:o[0],...(o[1]?{wort:o[1]}:{})},v:d};
const rein=w=>typeof w.ab==='number'?w.ab:{satz:w.ab.satz,...(w.ab.wort?{wort:w.ab.wort}:{}),...(w.ab.nr?{nr:w.ab.nr}:{})};
const a=(o,d,klang,vol,x={})=>{if(SPITZ[klang]==null)throw new Error('Höhepunkt fehlt: '+klang);const w=wo(o,d-(SPITZ[klang]-(x.von||0))/(x.tempo||1));return typeof w.ab==='number'?{klang,ab:Math.max(0,+w.v.toFixed(3)),vol,...x}:{klang,ab:rein(w),versatz:+w.v.toFixed(3),vol,...x}};
const fl=(klang,o,d,dauer,vol,x={})=>{const w=wo(o,d);return{klang,...(typeof w.ab==='number'?{ab:Math.max(0,w.v)}:{ab:rein(w),versatz:+w.v.toFixed(3)}),dauer:+dauer.toFixed(3),schleife:true,vol,rein:.12,raus:.25,...x}};
const T=(q,e)=>typeof q==='string'?abs(q)+e:ZA(...q)+e,bis=(o,d,o2,d2=0)=>Math.max(.1,T(o2,d2)-T(o,d)),F=(klang,o,d,o2,d2,vol,x)=>fl(klang,o,d,bis(o,d,o2,d2),vol,x),bisE=(klang,o,d,vol,x)=>fl(klang,o,d,ENDE-T(o,d),vol,{raus:.02,...x});
// innere Zeiten wie in den Bildern
const eK=lang('kippt'),eN=lang('nase'),eS=lang('stopfen'),eL=lang('letztes'),eT=lang('traktor'),eE=lang('einsturz'),TL0=eL*.18,TE1=eT*.30,TES=TE1+.62,GT=ZA(13,'galt')-.10-abs('teppich');
return [{ende:.015,ab:0},
// ---- Raum
{klang:'raum-voegel_garten',ab:0,dauer:+abs('flur').toFixed(3),schleife:true,vol:.13,raus:.15},F('horror-wanduhr','flur',0,'sonne',0,.10,{raus:.05}),F('raum-voegel_garten','sonne',0,'schnee',0,.13,{raus:.05}),F('raum-sturmwind','schnee',0,'sturm',0,.07,{raus:.05}),F('raum-sturm','sturm',0,'kita',0,.14,{raus:.05}),F('mensch-klasse_murmelt','kita',0,'sohn',0,.10,{raus:.10}),
F('raum-voegel_garten','traktor',0,'einsturz',.2,.10),F('raum-voegel_garten','schloss',.35,'gericht',0,.13),F('neu-amb_herbstwald','gericht',0,'weg',0,.16,{raus:.08}),bisE('raum-voegel_garten','weg',0,.15),
// ---- Musik: verspielt, Atempause vor der Enthüllung, Fanfare, Stille beim Gericht
{klang:'musik-froehlich_ukulele',ab:0,dauer:+(abs('kippt')+eK*.13).toFixed(3),schleife:true,vol:.11,raus:.05},F('musik-verspielt_1','raucht',0,[4,'Loch'],.10,.10,{raus:.08}),F('musik-verspielt_1','stopfen',.35,'letztes',0,.10),F('musik-verspielt_2','letztes',0,'traktor',TE1,.10,{raus:.05}),F('musik-segeln_triumph',[11,'Schloss'],0,'bauamt',.35,.13,{von:8.4,rein:.02,raus:.10}),F('musik-froehlich_ukulele','zuspaet',.3,'gericht',0,.12,{raus:.06}),bisE('musik-froehlich_ukulele','wackelt',.1,.10),
// ---- 0 Er platzt heraus
{klang:'neu-laub_rascheln',ab:0,vol:.45,von:.28},{klang:'effekt-plopp',ab:0,vol:.40,von:.10},a('platzt',.30,'alltag-loeffel_ab',.16),a([1,'Aus'],.35,'neu-laub_rascheln',.30),a([1,'Bauer'],-.02,'effekt-whoosh_sanft',.26),a([1,'Schlafanzug'],.10,'neu-mehlsack_plumps',.42),a([1,'Schlafanzug'],.72,'alltag-fahrradklingel',.32),
// ---- 1 „Nur Stroh!“
a('nurstroh',.45,'effekt-skid',.12),a([2,'Stroh'],.30,'alltag-stoff_jacke',.18),a([2,'Nachbarin'],.12,'neu-frau_hm',.30),
// ---- 2 Ellbogen bricht ein
a('kippt',eK*.13+.04,'effekt-crack',.38),a('kippt',eK*.29,'neu-mehlsack_plumps',.42),a('kippt',eK*.13+.10,'mensch-erschrecken_mann',.36),a('kippt',eK*.44,'neu-laub_rascheln',.28),a('kippt',eK*.60+.05,'effekt-plopp_2',.40),a('kippt',eK*.70,'effekt-boing',.26),a('kippt',eK*.82,'neu-klaps_stoff',.26),a('kippt',eK*.88,'neu-klaps_stoff',.22),a('kippt',eK*.93,'neu-mann_pfeift_unschuldig',.24,{dauer:.7}),
// ---- 3 Rauch
...[.0,.62,1.24].map((d,i)=>a([3,'warum'],d,'effekt-plopp',.18,{tempo:.8+.1*i})),a([3,'es'],.24,'effekt-wisch_schnell',.24),a([3,'es'],1.02,'neu-kuh_muh_fragend',.38),
// ---- 4 Nase an Nase
a('nase',eN*.42+.05,'neu-kuh_schnaubt',.42),a('nase',eN*.42+.12,'neu-einatmen_schreck_frau',.30),a('nase',eN*.60+.45,'mensch-lachen_leise_frau',.30),
// ---- 5 Loch
F('neu-kuh_rupft_gras','frisst',0,'licht',0,.28),...['frisst','Kuh','Loch','Stroh'].map((w,i)=>a([4,w],i===2?.05:.03,'effekt-munch',.26,{dauer:.7})),
// ---- 6 Licht
a([5,'Licht'],0,'horror-lichtschalter_1',.45),a([5,'Licht'],.05,'effekt-glitzer',.20),a([5,'an'],.25,'neu-einatmen_schreck_frau',.32),...[.75,1.05,1.35].map((d,i)=>a([5,'an'],d,'horror-schritt_holz_'+(i+1),.30)),
// ---- 7 Stopfen
a('stopfen',eS*.13,'effekt-plopp_2',.45,{tempo:.8}),a('stopfen',eS*.24,'horror-lichtschalter_1',.32),a('stopfen',eS*.36+.15,'alltag-fahrradklingel_2',.24),a('stopfen',eS*.72+.30,'mensch-aufatmen_mann',.40),
// ---- 8 Psst, Kreuz
a([6,'keiner'],.62,'alltag-filzstift',.40),a([6,'sehen'],.42,'mensch-lachen_leise_mann',.24),
// ---- 9–11 Daumenkino
a('sonne',.02,'effekt-shutter',.30),a('schnee',.02,'effekt-shutter',.30),a('sturm',.02,'effekt-shutter',.30),a('sonne',.35,'alltag-fahrradklingel',.22),a('schnee',.40,'mensch-zaehneklappern',.24,{von:.55,dauer:.5,raus:.1}),a('sturm',.40,'neu-waesche_flattert',.34),
// ---- 12 Kita
F('alltag-stift_schreibt','kita',0,'sohn',0,.10),a([7,'Zuhause'],.02,'effekt-ding',.18),
// ---- 13 Sohn
a('sohn',.18,'alltag-papier_leicht',.30),a([8,'Sohn'],.18,'mensch-erschrecken_mann_2',.28),a([9,'Bleibt'],.22,'alltag-papier_schwer',.36,{von:.7}),a([9,'daheim'],.45,'effekt-boing',.22),a([9,'daheim'],1.10,'mensch-lachen_leise_mann_2',.34),
// ---- 14 Letztes Kreuz
a('letztes',TL0+.02,'effekt-hop',.26),a('letztes',TL0+.30,'alltag-filzstift',.42),a('letztes',TL0+.62,'effekt-landung',.34),a('letztes',eL-.75,'mensch-held_atem',.18,{von:1.7,dauer:.6}),a('letztes',eL-.30,'horror-schritt_holz_1',.30),a('letztes',eL-.12,'horror-schritt_holz_2',.30),
// ---- 15 Traktor, Seil
F('effekt-engine','traktor',0,'einsturz',.3,.10,{raus:.3}),a('traktor',TES,'neu-seil_ziehen',.36,{von:.5}),a('traktor',TES,'neu-schnur_sirrt',.26,{von:4.5,dauer:.9,rein:.05,raus:.4}),a('traktor',TE1+.05,'effekt-sprint_erde',.20,{von:2.2,dauer:1.2,raus:.4}),a('traktor',eT-.05,'effekt-creak',.34),a('traktor',eT-.6,'neu-laub_rascheln',.28),a('einsturz',.05,'horror-spannung_steigt',.16,{von:2.2,rein:.4,raus:.1}),
// ---- 16 Einsturz
a('einsturz',eE*.40,'effekt-rumble',.40,{von:5.6,dauer:+(eE+.4).toFixed(2),raus:.35}),...[.15,.42,.66,.90,1.12].map((d,i)=>a('einsturz',d,i%2?'effekt-landung':'neu-mehlsack_plumps',.36-.02*i,{tempo:.8+.08*i})),a('einsturz',eE*.46+.28,'neu-mann_lacht_tief',.26,{dauer:.6}),a([11,'Schloss'],0,'effekt-whoosh_sanft',.24),
// ---- 17 Schloss
a([11,'Schloss'],.02,'effekt-einschlag',.42),a([11,'Schloss'],.06,'effekt-tada',.36),F('effekt-flap',[11,'Schloss'],.3,'koenig',0,.10),a([11,'Schloss'],1.40,'neu-einatmen_schreck_frau',.42),a([11,'Schloss'],2.08,'effekt-metal',.20),
// ---- 18 König
a('koenig',.25,'neu-waesche_flattert',.26),a([12,'Erlaubnis'],.22,'neu-mann_mhm',.30),a([12,'Erlaubnis'],.98,'effekt-swish',.16),
// ---- 19 Teppich
a('teppich',GT+.02,'alltag-stoff_jacke',.24),a('teppich',GT+.55,'alltag-papier_schwer',.40),a('teppich',GT+1.10,'effekt-landung',.40),a([14,'darf'],.25,'alltag-stoff_jacke',.14),a([14,'bleiben'],.12,'mensch-kuss',.45),
// ---- 20 Bauamt
a('bauamt',.20,'effekt-creak',.18),a([15,'Nachbarin'],.0,'alltag-stoff_jacke',.22),a([15,'Bauamt'],-.02,'effekt-ding',.34),a([15,'Bauamt'],.50,'neu-frau_hm',.32),a([15,'Bauamt'],.92,'horror-schreck_schlag_1',.18,{dauer:1.1,raus:.5}),a([15,'Bauamt'],1.05,'mensch-erschrecken_mann',.34),
// ---- 21 Zu spät
a([16,'spät'],.05,'neu-holz_klopf',.42),a([16,'spät'],.30,'neu-holz_klopf',.42),...[.38,.77,1.15,1.54].map((d,i)=>a([16,'jubelt'],d,'neu-stiefel_fallen',.18,{dauer:.25,tempo:i%2?1.1:1})),a([16,'er'],.10,'mensch-lachen_leise_mann_2',.36),
// ---- 22 Gericht: es wird still, die Uhr steht
a('gericht',.25,'alltag-papier_leicht',.34),a([18,'zählt'],.10,'effekt-wisch_schnell',.20),a([18,'zählt'],.26,'effekt-ding',.36),a([18,'nicht'],.12,'mensch-aufatmen_mann_2',.30),fl('alltag-uhr_tickt',[18,'nicht'],.76,Math.max(.1,T('weg',0)-ZA(18,'nicht')-.76),.40,{rein:.01,raus:.03}),
// ---- 23 Leeres Feld
a('weg',.10,'effekt-wisch_schnell',.32),fl('effekt-wind','weg',.1,2.2,.12,{von:3}),a([19,'Schloss'],.30,'horror-kuhglocke_einzeln_1',.26,{dauer:2,raus:.6}),a([19,'weg'],.18,'neu-kuh_muh_fragend',.30),
// ---- 24 Der Ballen wackelt
a([20,'Strohballen'],.08,'neu-laub_rascheln',.26),a([20,'wackelt'],.06,'neu-laub_rascheln',.34),a([20,'wackelt'],.10,'effekt-boing',.16),a([20,'noch'],.12,'neu-laub_rascheln',.38),{klang:'effekt-plopp',ab:{satz:20,wort:'noch'},versatz:+(ENDE-ZA(20,'noch')-.22).toFixed(3),vol:.42}
]};
