// Töne: jeder Klang hängt an einer Filmzeit aus zeit.js, Höhepunkt genau auf dem Bild. Nur gespeicherte Klänge
import {wa,we,DAUER} from './zeit.js';const lerp=(a,b,u)=>a+(b-a)*u;
const SP={'horror-klinke_2':.3,'horror-wasser_schiesst_1':.58,'horror-hahn_zu_1':3.38,'horror-spannung_steigt':4.4,'horror-tuer_knallt':.54,'horror-vorhang_1':.9,'horror-geigen_steigen_1':7.5,'horror-holz_frost_1':4.26,'eigene-eis-stacheln':.84,'effekt-drip':.3,'effekt-ding':0,'effekt-glitzer':.38,'effekt-splash':.86,'effekt-squeak':0,'effekt-tada':.02,'effekt-skid':.5,'effekt-thud':.74,'effekt-einschlag':.42,'effekt-crack':.64,'effekt-plopp':.12,'effekt-whoosh_sanft':.54,'effekt-whoosh2':.56,'effekt-teleport':.38,'effekt-metal':.24,'mensch-erschrecken_mann':.12,'mensch-lachen_leise_frau':.5,'mensch-lachen_leise_frau_2':.82,'mensch-lachen_leise_mann':.24,'mensch-zaehneklappern':.76,'mensch-schluck_tasse':.66,'mensch-schnauben_wut':.2,'mensch-aufatmen_mann':.26,'alltag-tuer_zu':.12,'alltag-wassertropfen':0,'alltag-stoff_jacke':.68,'alltag-naht_reissen':.08,'alltag-stuhl_rollt':.06,'neu-zapfen_helm':.03,'neu-klaps_stoff':.05,'neu-mann_pfeift_unschuldig':.44,'neu-eiswuerfel_krug':1.68,'neu-einatmen_schreck_frau':.11,'neu-mann_mhm':.27,'neu-frau_hm':.06,'neu-glut_wachs':.08,'neu-hauch':.21,'neu-kind_schnieft':.6};
const an=T=>({ab:+Math.max(0,T).toFixed(3)});
const k=(klang,T,vol,o={})=>{if(SP[klang]==null)throw Error('Ton ohne Spitze '+klang);const st=T-(SP[klang]-(o.von||0))/(o.tempo||1);if(st<0)return{klang,ab:0,vol,...o,von:+((o.von||0)-st*(o.tempo||1)).toFixed(3)};return{klang,...an(st),vol,...o}};
const r=(klang,a,z,vol,o={})=>({klang,...an(a),dauer:+(Math.min(z,DAUER)-a).toFixed(3),schleife:true,vol,rein:.25,raus:.30,...o});
export default()=>{const DU=wa(0,'duscht'),e2=lerp(we(2),wa(3),.42),GE=wa(4,'Kaffee')-.10,TU=lerp(we(4),wa(5),.60),K0=wa(5)-.35,TR=lerp(K0+1.62,wa(6)-.30,.60),ZU=wa(7,'zu'),G0=ZU+1.15,G1=wa(8)-.15,gd=G1-G0,HE=wa(9)-.45,RU=G1+.50*(HE-G1),PL=RU+.42;
 const KA=wa(10)-.30,KE=wa(10,'kälter'),PR=lerp(KA,KE,.5),RE=wa(11)-.55,W=wa(12)-.30,rd=W-RE,AB=RE+.24*rd+.20,C2=AB+.70,GW=wa(12,'Griff')-.10,ZA=wa(12,'weg')-.10,AR=ZA+.42,WI=wa(13)-.30,TG=wa(14,'Tage')-.15,HZ=we(14,'geschehen')+.05,OH=lerp(HZ,TG,.40),VC=lerp(HZ,TG,.62),BR=wa(15,'braun'),SI=wa(16)-.45,UN=wa(17,'Und')-.25,EI=wa(18)-.30,TP=wa(19)-.15,E0=lerp(we(19),wa(20),.10),F0=lerp(we(19),wa(20),.56),F1=wa(20)-.10,fd=F1-F0,ME=wa(20,'Meiner'),FA=we(20,'Meiner')+.12,DA=wa(20,'Das')-.22,HM=wa(21,'heimlich')-.10,FR=wa(22)-.10;
 const TL=[EI+.18,wa(18)+.25,lerp(wa(18),wa(18,'Gefrieren'),.85),wa(18,'Gefrieren')+.22,wa(18,'Wärme')-.05,wa(18,'Wärme')+.38],T2=[TP+.12,TP+.38,wa(19,'nur')+.20,lerp(wa(19,'nur'),wa(19,'nachkommt'),.62),wa(19,'nachkommt')+.10];
 return[{ende:.015,ab:0},
  // Räume, weich überblendet
  r('raum-regen_offen',0,wa(2)-.45,.20,{rein:.01}),r('raum-regen_offen',wa(2)-.5,e2,.11),r('raum-regen_offen',e2-.05,GE,.17),r('raum-regen_offen',GE-.05,TU,.08),r('raum-regen_offen',K0-.1,HE,.17),r('alltag-amb_wohnung',HE-.1,RE+.1,.34),r('raum-regen_offen',RE,TG,.16),r('raum-voegel_garten',TG-.15,EI,.34),r('neu-bienen_summen',TG,wa(16)-.3,.09,{raus:.5}),r('effekt-wind',E0-.3,F0+.1,.045),r('raum-voegel_garten',F0-.05,HM,.30),r('raum-regen_offen',HM-.05,FR,.13),r('effekt-wind',FR-.05,DAUER,.03,{raus:.02}),r('raum-regen_offen',DAUER-.55,DAUER,.18,{rein:.1,raus:.01}),
  // Musik
  r('musik-verspielt_1',0,TU+.3,.14,{rein:.01,raus:.5}),r('musik-spannung_1',K0,PL-.02,.14,{rein:.4,raus:.04}),r('musik-warm_1',HE,KE-.35,.13,{rein:.3,raus:.10}),r('musik-kampf_trommeln',RE+.1,AR,.15,{rein:.08,raus:.05}),r('musik-verspielt_1',WI,TG,.11,{von:8,rein:.2,raus:.3}),r('musik-warm_1',TG,UN+.4,.13,{von:6,rein:.3,raus:.3}),r('musik-warm_1',EI,E0,.10,{von:14,rein:.4,raus:.5}),r('musik-traurig_1',F1-.2,ME-.08,.14,{rein:.25,raus:.06}),r('musik-verspielt_1',DA+.4,DAUER,.13,{von:12,rein:.2,raus:.01}),
  // Bild 1–6
  k('horror-klinke_2',.12,.42),k('horror-wasser_schiesst_1',.30,.40,{dauer:1.6,raus:.5}),k('mensch-lachen_leise_frau',1.05,.20),k('effekt-whoosh_sanft',DU+.45,.20),k('mensch-lachen_leise_frau_2',DU+.75,.22),
  k('effekt-drip',wa(1),.42),k('neu-hauch',lerp(wa(1),wa(1,'Absicht'),.95),.36),k('effekt-ding',we(1)-.12,.24),
  k('eigene-eis-stacheln',wa(2)+.45,.24),k('effekt-crack',wa(2)+1.0,.14),k('effekt-glitzer',wa(2,'Eis')+.05,.24),
  k('mensch-erschrecken_mann',wa(3,'entsetzt')-.55,.36),k('neu-klaps_stoff',we(3)-.52,.26),k('neu-zapfen_helm',we(3)+.45,.20),k('effekt-squeak',we(3)-.40,.08),
  {klang:'horror-schritte_schnee_1',...an(wa(4,'Sie')-.2),von:1.24,dauer:1.3,raus:.2,vol:.20},k('mensch-lachen_leise_frau',wa(4,'strahlt')+.1,.14),{klang:'horror-schritte_schnee_1',...an(GE+.6),von:1.24,dauer:.75,raus:.2,vol:.18},k('alltag-tuer_zu',TU-.23,.46),
  // Klettern
  k('alltag-stoff_jacke',K0+.45,.30),k('neu-klaps_stoff',K0+.75,.18),k('alltag-naht_reissen',K0+1.28,.46),k('effekt-thud',K0+1.66,.34),{klang:'horror-schritte_schnee_1',...an(K0+2.0),von:1.24,dauer:Math.max(.4,TR-K0-2.15),raus:.1,vol:.16},k('effekt-splash',TR,.46),k('mensch-erschrecken_mann',TR+.08,.24),k('eigene-eis-stacheln',TR+.38,.24),k('mensch-zaehneklappern',TR+.95,.32),
  // Hahn: Anstieg endet auf „zu“
  k('horror-spannung_steigt',ZU,.15,{von:2.2,raus:.05,dauer:2.25}),k('horror-hahn_zu_1',ZU-.03,.40,{von:2.55,dauer:1.1,raus:.15}),k('effekt-whoosh2',ZU-.02,.16),k('alltag-wassertropfen',ZU+.85,.30,{dauer:.9,raus:.3}),
  k('effekt-squeak',G0+.10*gd,.16),k('effekt-metal',G0+.18*gd,.18),k('alltag-stoff_jacke',G0+.60*gd,.22),k('neu-klaps_stoff',G0+.78*gd,.40),k('neu-klaps_stoff',G0+.90*gd,.40),k('neu-mann_pfeift_unschuldig',G0+.95*gd,.16,{dauer:.9,raus:.2}),
  k('effekt-tada',G1+.32,.18),k('effekt-skid',RU+.12,.30),k('effekt-thud',PL,.60),k('neu-eiswuerfel_krug',PL+.12,.26,{von:.9,dauer:1.0,raus:.3}),
  // Küche
  k('mensch-schluck_tasse',HE+.45,.40),k('effekt-ding',wa(9,'wärmer')+.15,.20),k('neu-frau_hm',we(9)+.15,.26),
  r('alltag-uhr_tickt',KA,RE,.22,{rein:.1}),r('mensch-herzrasen',KE-.5,RE,.16,{rein:.2}),k('effekt-splash',PR+.05,.20,{tempo:1.35}),k('neu-einatmen_schreck_frau',PR+.36,.38),k('effekt-einschlag',KE+.05,.18),
  // Rennen
  k('horror-tuer_knallt',RE+.12,.52),{klang:'horror-rennen_schnee_schwer_1',...an(RE+.15),von:1.22,dauer:Math.max(.3,AB-RE-.15),raus:.05,vol:.34},k('effekt-whoosh2',AB+.30,.26),k('effekt-thud',AB+.62,.34),k('effekt-skid',C2+.35,.40),k('neu-klaps_stoff',W-.18,.40),
  k('effekt-einschlag',GW+.05,.20),k('effekt-metal',ZA+.10,.30),k('effekt-metal',AR,.44,{tempo:1.1}),k('mensch-schnauben_wut',we(12)+.35,.34),
  // Fenster
  k('mensch-lachen_leise_mann',wa(13)+.35,.22),k('effekt-plopp',HZ+.12,.24),k('neu-klaps_stoff',OH+.36,.28),k('horror-vorhang_1',VC+.30,.34),k('mensch-schnauben_wut',VC+.5,.26,{tempo:.94}),
  // Morgen
  k('effekt-whoosh_sanft',lerp(wa(15),BR,.52),.28),k('effekt-crack',BR+.03,.24),k('neu-mann_mhm',SI+.32,.26),k('alltag-stoff_jacke',wa(17)+.15,.20),k('effekt-plopp',we(17,'Duschen')-.10,.40),
  k('alltag-stoff_jacke',UN+.45,.28),k('effekt-whoosh_sanft',wa(17,'blühen')-.05,.24),k('neu-frau_hm',we(17)+.18,.30),k('horror-geigen_steigen_1',wa(17,'alle')+1.0,.08,{von:6.04,dauer:1.6,raus:.2}),
  ...TL.map((T,i)=>k('effekt-drip',T,.22+.02*(i%2),{tempo:1+.05*(i%3)})),k('effekt-teleport',wa(18,'Gefrieren')+.3,.14),k('neu-glut_wachs',wa(18,'Wärme'),.22),k('effekt-glitzer',wa(18,'Wärme')+.35,.22),
  ...T2.map((T,i)=>k('effekt-drip',T,.24+.03*i,{tempo:1-.03*i})),k('neu-hauch',E0+.25,.30),k('horror-holz_frost_1',lerp(E0,F0,.62),.30,{von:3.5,dauer:1.2,raus:.25}),k('eigene-eis-stacheln',lerp(E0,F0,.45),.18),
  // Griff
  k('alltag-stoff_jacke',F0+.10*fd,.26),k('effekt-metal',F0+.20*fd+.42,.42),k('neu-klaps_stoff',F0+.20*fd+.70,.24),k('neu-mann_mhm',F1-.12,.16),
  k('neu-kind_schnieft',we(20,'Baum')+.10,.18),k('neu-klaps_stoff',wa(20)+.32,.24),k('neu-klaps_stoff',wa(20)+.68,.22),
  k('horror-spannung_steigt',lerp(FA,DA,.62),.13,{von:3.34,raus:.05,dauer:1.08}),k('effekt-einschlag',lerp(FA,DA,.66),.30),
  k('mensch-aufatmen_mann',we(20)+.10,.30),k('mensch-lachen_leise_frau',wa(21)+.25,.14),k('effekt-whoosh2',HM,.24),k('horror-wasser_schiesst_1',HM+.42*(FR-HM)+.1,.22,{dauer:.8,raus:.3}),k('mensch-lachen_leise_frau_2',FR-.35,.18),
  // Nächste Frostnacht
  k('effekt-ding',wa(22)+.35,.14),k('neu-klaps_stoff',FR+.42,.14),k('effekt-squeak',lerp(FR,DAUER,.52),.12),k('horror-klinke_2',DAUER-.06,.42),k('horror-wasser_schiesst_1',DAUER-.02,.30)]};
