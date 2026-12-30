// Klänge: hängen an den Bildanfängen und an Sätzen/Wörtern, Höhepunkt genau auf dem Bild. Aufruf ton(teile) mit den Bildern aus teile.js
import {ZA,ENDE} from './platz.js';
const SPITZ={'alltag-naht_reissen':.08,'alltag-papier_schwer':1.06,'alltag-papier_leicht':.36,'alltag-papier_schieben':.5,'alltag-klebeband':.12,'alltag-ablegen_leicht':0,'alltag-ablegen_weich':0,'alltag-stoff_jacke':.68,'alltag-stoff_jacke_2':.70,'alltag-stuhl_rollt':.06,'alltag-stuhl_knarrt':.54,'alltag-schublade_auf':.6,'alltag-schublade_zu':.7,'alltag-knopf_gross':.5,'alltag-taste_klick':.02,'alltag-schritte_teppich':.02,'alltag-kamera_klick':0,'neu-socken_rutschen':.27,'neu-hebelschalter':.04,'neu-mehlsack_plumps':.34,'neu-frau_hm':.06,'neu-einatmen_schreck_frau':.11,'neu-frau_prustet_los':.83,'neu-mann_pfeift_unschuldig':.44,'neu-mann_mhm':.27,'effekt-whoosh_sanft':.54,'effekt-swish':.38,'effekt-glitzer':.38,'effekt-squeak':0,'effekt-boing':.14,'effekt-plopp':.12,'effekt-ding':0,'effekt-thud':.74,'effekt-shutter':.04,'effekt-hop':.42,'effekt-sturzpfeifen':.22,'effekt-einschlag':.42,'horror-vorhang_1':.9,'horror-vorhang_3':1.66,'horror-spannung_steigt':4.4,'mensch-kuss':.34,'mensch-schnauben_wut':.2,'mensch-schnauben_wut_2':.26,'mensch-lachen_leise_frau':.5,'mensch-lachen_leise_frau_2':.82,'mensch-lachen_leise_frau_3':.72,'mensch-erschrecken_mann':.12,'mensch-erschrecken_mann_2':.08,'mensch-lachen_leise_mann_3':.18};
export default teile=>{
const ix=n=>teile.findIndex(s=>s.name===n),an=n=>{const i=ix(n);return i?teile[i].ab:0},vs=n=>ix(n)?(teile[ix(n)].ab.versatz||0)-.06:0;
const abs=n=>ix(n)?ZA(an(n).satz,an(n).wort,an(n).nr)+vs(n):0,lang=n=>(ix(n)+1<teile.length?abs(teile[ix(n)+1].name):ENDE)-abs(n);
const wo=(o,d)=>typeof o==='string'?{ab:an(o),v:(ix(o)?-.06:0)+d}:{ab:{satz:o[0],...(o[1]?{wort:o[1]}:{})},v:d};
// a: Höhepunkt genau d Sekunden nach dem Anker (Bildname oder [Satz,Wort])
const a=(o,d,klang,vol,x={})=>{if(SPITZ[klang]==null)throw new Error('Höhepunkt fehlt: '+klang);const w=wo(o,d-(SPITZ[klang]-(x.von||0))/(x.tempo||1));return typeof w.ab==='number'?{klang,ab:Math.max(0,+w.v.toFixed(3)),vol,...x}:{klang,ab:w.ab,versatz:+w.v.toFixed(3),vol,...x}};
// fl: Fläche von (o,d) an, dauer Sekunden
const fl=(klang,o,d,dauer,vol,x={})=>{const w=wo(o,d);return{klang,...(typeof w.ab==='number'?{ab:Math.max(0,w.v)}:{ab:w.ab,versatz:+w.v.toFixed(3)}),dauer:+dauer.toFixed(3),schleife:true,vol,rein:.12,raus:.25,...x}};
const bis=(o,d,o2,d2=0)=>{const T=(q,e)=>typeof q==='string'?abs(q)+e:ZA(...q)+e;return Math.max(.1,T(o2,d2)-T(o,d))};
const F=(klang,o,d,o2,d2,vol,x)=>fl(klang,o,d,bis(o,d,o2,d2),vol,x);
// innere Zeiten wie in den Bildern
const e2=lang('kleben'),k1=1.37,k2=Math.min(e2-.3,2.37),e4=lang('spiegel'),e7=lang('versuch'),c7=Math.min(e7*.5,.95),e10=lang('idee'),e13=lang('lausch'),v13=e13*.52,h14=ZA(11)-abs('endlich')+.95,z6=ZA(5,'zu')+.18-abs('uhr');
return [{ende:.015,ab:0},
// ---- Raum: Studio, darunter leises Lampenbrummen, die Uhr in den stillen Augenblicken
{klang:'alltag-amb_flur',ab:0,dauer:+abs('sturm').toFixed(3),schleife:true,vol:.09,raus:.4},F('alltag-amb_flur','sturm',-.2,'endlich',.1,.07),F('alltag-amb_flur','endlich',-.1,'spiegelbild',.1,.09),fl('alltag-amb_flur','spiegelbild',-.1,ENDE-abs('spiegelbild')+.1,.09,{raus:.02}),
F('alltag-uhr_tickt','spiegel',0,'spiegel',e4*.36,.06),F('alltag-uhr_tickt','uhr',.1,'uhr',z6-.1,.20,{raus:.08}),F('alltag-uhr_tickt','idee',.5,'idee',e10*.70,.16,{raus:.05}),F('alltag-uhr_tickt','lausch',.1,'lausch',v13-.05,.11,{raus:.05}),
// ---- Musik
{klang:'musik-verspielt_1',ab:0,dauer:+(abs('super')-.05).toFixed(3),schleife:true,vol:.09,raus:.15},F('musik-froehlich_ukulele','super',0,'uhr',z6,.10,{rein:.05,raus:.05}),F('musik-verspielt_1','versuch',0,'versuch',c7+.4,.09,{rein:.05,raus:.04}),F('musik-spiel_energie','versuch',c7+.42,'rolle',1.04,.12,{rein:.04,raus:.06}),
F('musik-spannung_1','idee',e10*.72,'lausch',v13,.09,{rein:.1,raus:.05}),F('musik-froehlich_ukulele','endlich',0,'stutzt',.95,.11,{rein:.04,raus:.06}),F('musik-spannung_2','dabei',0,'lampe',0,.09,{raus:.2}),F('musik-spannung_1','lampe',0,'dasselbe',0,.09,{raus:.03}),
F('musik-warm_1','dasselbe',1.0,'blitz',.0,.11,{rein:.5,raus:.2}),fl('musik-verspielt_1','blitz',.3,ENDE-abs('blitz')-.3,.10,{rein:.1,raus:.02}),
// ---- 0 Riss
{klang:'alltag-naht_reissen',ab:0,von:.04,vol:.50,tempo:.55},a('riss',.62,'alltag-naht_reissen',.34,{tempo:.7}),a([1],.02,'alltag-naht_reissen',.60),a([1],.05,'alltag-papier_schwer',.45,{von:.7}),a([1],.55,'mensch-schnauben_wut',.30),
// ---- 1 Wurf
a('wurf',.60,'effekt-swish',.40,{tempo:.8}),a('wurf',.74,'alltag-stoff_jacke',.20),a('wurf',1.48,'alltag-ablegen_leicht',.26),a('wurf',1.60,'alltag-papier_leicht',.30),
// ---- 2 Fangen und kleben
a('kleben',.30,'neu-socken_rutschen',.42,{tempo:.8}),a('kleben',.72,'alltag-papier_leicht',.38),a('kleben',k1+.1,'alltag-klebeband',.36,{tempo:.7}),a('kleben',(k1+k2)/2+.1,'alltag-klebeband',.34,{tempo:.75}),a('kleben',k2,'alltag-papier_schieben',.20),
// ---- 3 Doch
a('doch',.12,'effekt-swish',.30),a([4],1.62,'neu-frau_hm',.20,{tempo:.9}),
// ---- 4 Spiegel: glitzert im Spiegel, sackt beim Foto ab
a('spiegel',.12,'effekt-glitzer',.18),a('spiegel',e4*.36+.04,'neu-einatmen_schreck_frau',.30),a('spiegel',e4*.60+.04,'effekt-glitzer',.18),a('spiegel',e4*.80+.05,'neu-frau_hm',.32,{tempo:.85}),
// ---- 5 Posen
a([5,"aus"],1.36,"alltag-stuhl_rollt",.26,{tempo:1.1}),a('super',.05,'alltag-stuhl_rollt',.34),a('super',.90,'effekt-squeak',.12,{tempo:.8}),a([5,'Fotos'],0,'alltag-stoff_jacke',.18),a([5,'super'],.28,'alltag-stoff_jacke_2',.20),a([5,'aus'],.48,'effekt-ding',.20,{tempo:1.3}),
// ---- 6 Uhr, Hebel
...[0,1,2].map(i=>a([5,'fünf'],-.12+.30*i,'alltag-taste_klick',.22,{tempo:.8})),a('uhr',z6,'neu-hebelschalter',.50),a('uhr',z6+.75,'mensch-schnauben_wut_2',.34),
// ---- 7 Hocker hoch, Knopf ab
a('versuch',.12,'effekt-squeak',.16),a('versuch',.38,'effekt-squeak',.16,{tempo:1.15}),a('versuch',.62,'alltag-ablegen_weich',.26),a('versuch',c7+.25,'alltag-taste_klick',.32),a('versuch',c7+.44,'effekt-plopp',.42),a('versuch',c7+.92,'mensch-erschrecken_mann',.34),
F('neu-tischventilator','versuch',c7+.25,'sturm',0,.30,{rein:.5}),
// ---- 8 Sturm
F('effekt-wind','versuch',c7+.5,'idee',.35,.34,{von:8,rein:.7,raus:.5}),F('neu-waesche_flattert','sturm',-.05,'rolle',1.0,.26,{raus:.2}),F('neu-tischventilator','sturm',-.05,'idee',.1,.34,{tempo:1.3}),a('sturm',.5,'neu-einatmen_schreck_frau',.30),a('sturm',1.1,'alltag-papier_leicht',.24),
// ---- 9 Reflektor, Rolle
a('rolle',.44,'effekt-boing',.50),a('rolle',.50,'mensch-erschrecken_mann_2',.36),a('rolle',.47,'alltag-stuhl_rollt',.42,{tempo:1.2}),a('rolle',1.06,'neu-mehlsack_plumps',.40),a('rolle',1.12,'alltag-papier_schwer',.45,{von:.6}),
// ---- 10 Auslauf, Lampe zwei, Idee
F('neu-tischventilator','idee',0,'idee',e10*.22,.24,{tempo:.7,raus:.4}),a('idee',e10*.20,'neu-hebelschalter',.36),a('idee',e10*.72,'effekt-ding',.26,{tempo:1.15}),a('idee',e10*.70+.35,'alltag-papier_leicht',.40),
// ---- 11 Kamera weg
a('weg',.28,'alltag-schublade_auf',.44),a([7,'Kamera'],.07,'alltag-ablegen_leicht',.42),a([7,'weg'],.31,'alltag-schublade_zu',.52),a([7,'weg'],1.05,'alltag-stoff_jacke_2',.16),a([7,'weg'],.95,'neu-einatmen_schreck_frau',.20),
// ---- 12 Vorhang, Taste, Licht
a([8,'zu'],.05,'horror-vorhang_1',.38),a([9,'Taste'],.03,'alltag-knopf_gross',.55),F('neu-trafo_brummen',[9,'Taste'],.62,'lausch',v13-.02,.24,{raus:.06}),F('horror-foto_druck_2',[9,'Taste'],1.0,'lausch',v13,.26,{raus:.08}),
// ---- 13 Lauschen, Vorhang auf
a('lausch',.55,'alltag-stoff_jacke',.18),a('lausch',v13+.12,'horror-vorhang_3',.42,{von:.9}),a('lausch',v13+.16,'neu-einatmen_schreck_frau',.32),a('lausch',v13+.30,'alltag-schritte_teppich',.32,{dauer:.6}),a('lausch',v13+.36,'alltag-papier_leicht',.30),
// ---- 14 Endlich
a('endlich',.10,'effekt-glitzer',.22),a([11],-.12,'mensch-kuss',.42),a('endlich',h14-.40,'effekt-hop',.20),a('endlich',h14+.02,'effekt-hop',.22,{tempo:1.1}),a('endlich',h14+.12,'alltag-papier_leicht',.36),a('endlich',h14+.85,'mensch-lachen_leise_frau',.36),a('endlich',h14+.6,'alltag-stoff_jacke_2',.18),
// ---- 15 Stutzt
a('stutzt',.30,'neu-frau_hm',.26),a([12],-.14,'neu-einatmen_schreck_frau',.30),a([12],.30,'alltag-stoff_jacke',.20),a([13,'denn'],.42,'effekt-swish',.28),a([13,'denn'],.95,'mensch-schnauben_wut_2',.36),
// ---- 16 Schublade auf, die Kamera liegt da
a('dabei',.16,'effekt-swish',.24),a([13,'gar'],.08,'alltag-schublade_auf',.55),a([13,'gar'],.18,'neu-einatmen_schreck_frau',.26),a([13,'fotografiert'],.42,'alltag-stoff_jacke_2',.24),a([13,'fotografiert'],1.0,'neu-mann_pfeift_unschuldig',.34),
// ---- 17 Umdrehen, Spannung bis genau auf das Durchleuchten
a([15],.26,'alltag-papier_leicht',.40),a([14],.05,'effekt-swish',.22),a([16],.10,'horror-spannung_steigt',.15,{von:1.7,rein:.6,dauer:2.72,raus:.05}),
// ---- 18 Dasselbe Bild
a([16],.10,'effekt-ding',.34),a([16],.10,'effekt-thud',.40),a([16],.45,'neu-einatmen_schreck_frau',.38),a([16,'Bild'],.55,'alltag-papier_schieben',.40),a([17],.80,'neu-frau_hm',.24,{tempo:1.1}),
// ---- 19, 20 Spiegel und Freunde
a('spiegelbild',.35,'alltag-papier_leicht',.24),a([19],.35,'mensch-lachen_leise_frau_2',.32),a('freunde',.15,'alltag-stoff_jacke',.20),a([20,'andersrum'],.65,'mensch-lachen_leise_frau',.34),a([20,'andersrum'],.72,'mensch-lachen_leise_frau_3',.28,{tempo:.92}),
// ---- 21 Blitz, das Foto schießt heraus, das Grinsen rutscht
a('blitz',.10,'alltag-stoff_jacke_2',.20),a('blitz',.43,'effekt-shutter',.55),a('blitz',.44,'alltag-kamera_klick',.40),fl('horror-foto_druck_2','blitz',.46,.42,.26,{raus:.06}),a('blitz',.76,'effekt-swish',.40,{tempo:1.2}),a('blitz',1.12,'alltag-papier_leicht',.40),a('blitz',1.45,'effekt-sturzpfeifen',.16,{tempo:.8}),
// ---- 22 Schleife: das Reißen läuft ins erste Bild hinein
a('schleife',.55,'neu-frau_prustet_los',.26),a([21,'nicht'],.04,'alltag-naht_reissen',.50,{tempo:.7}),a([21,'nicht'],.42,'alltag-naht_reissen',.50,{tempo:.55})]};
