// Klänge: nur gespeicherte. Alle Zeiten aus timing.json gerechnet (Satz, Wort, Szenenanfang, Filmende), Höhepunkt genau auf dem Bild
import {ZA,SE,lu,DAUER} from './platz.js';
const SP={'effekt-hop':.42,'effekt-swish':.38,'effekt-boing':.14,'effekt-ding':0,'effekt-whoosh_sanft':.54,'effekt-wisch_schnell':.20,'effekt-plopp':.12,'effekt-plopp_2':.22,'effekt-flap':1.12,'effekt-aufladen':1.98,'effekt-tada':.02,'effekt-landung':.38,'effekt-treffer':.20,'effekt-glitzer':.38,'alltag-papier_leicht':.36,'alltag-schein':.10,'alltag-geldstapel':0,'alltag-klick_trocken':.16,'alltag-ladenglocke':.08,'alltag-stoff_jacke':.68,'alltag-handy_vibriert':.66,'alltag-aufgelegt':0,'alltag-tippen_handy':.38,'alltag-klingelton':.14,'alltag-schritte_stein':.08,'alltag-schritte_stein_2':.02,'eigene-gummi-schlag':1.62,'eigene-backpfeife':.06,'neu-flummi_hopp':.02,'neu-klaps_stoff':.05,'neu-kind_schnieft':.60,'neu-laub_rascheln':.34,'neu-seil_ziehen':.19,'neu-socken_rutschen':.27,'neu-mann_mhm':.27,'neu-frau_hm':.06,'neu-frau_prustet_los':.83,'mensch-atem_geruehrt':.14,'horror-spannung_steigt':4.40};
// Klang so, dass sein Höhepunkt bei T (Sekunde im Film) liegt
const a=(T,klang,vol,o={})=>{const s=T-(SP[klang]-(o.von||0))/(o.tempo||1);return s>=0?{klang,ab:+s.toFixed(3),vol,...o}:{klang,ab:0,vol,...o,von:+((o.von||0)-s*(o.tempo||1)).toFixed(3)}};
const fl=(klang,ab,bis,vol,o={})=>({klang,ab:+Math.max(0,ab).toFixed(3),...(bis!=null?{bis:+bis.toFixed(3)}:{}),schleife:true,vol,rein:.15,raus:.25,...o});
const V=.06,X=[0,ZA(1),ZA(2),ZA(3,'Er'),ZA(5)+lu(4,.035),ZA(5)+lu(4,.56),ZA(6),ZA(7)+lu(6,.12),ZA(7)+lu(6,.52),ZA(7),ZA(8),ZA(9),ZA(10),ZA(11),ZA(13)+lu(12,.17),ZA(13)+lu(12,.75),ZA(13),ZA(14)+lu(13,.17),ZA(14),ZA(16),ZA(17),ZA(18)+lu(17,.52),ZA(18),ZA(20),DAUER-1.15].map((x,i)=>i?x-V:0);X.push(DAUER);
X[6]=ZA(5)-V;// Szene 6 beginnt mit „Moment!“
const d=i=>X[i+1]-X[i],p=(i,u)=>X[i]+u*d(i),E=DAUER;
const S6=(()=>{const W=ZA(6),k=x=>x*Math.min(d(6),2.9)/2.9;return{T1:W+k(.18),C1:W+k(1.05),C2:Math.min(X[7]-.25,W+k(1.72))}})();
const geld=ZA(14),ruf=ZA(15),kl=ZA(16,'klingelt'),au=Math.max(X[20]+.02,ZA(17,'Schwester')-.34),la=ZA(17,'lacht'),ub=ZA(18,'über'),ge=ZA(19,'Geschenk'),pl=ZA(20,'pleite'),ha=ZA(13,'Handy')+.04,leg=['Leg','mal','auf'].map(w=>ZA(13,w));
const schritte=(T0,n,per,v)=>Array.from({length:n},(_,i)=>a(T0+i*per,i%2?'alltag-schritte_stein_2':'alltag-schritte_stein',v,{tempo:1+.05*(i%3),dauer:.26,raus:.06}));
export default [{ende:.015,ab:0},
// ---- Raumklang: Sommerpark, Uni, wieder Park
fl('raum-voegel_garten',0,X[10]+.15,.15,{rein:.01}),fl('raum-menge_murmelt',X[10],X[14]+.1,.12,{rein:.2}),fl('raum-voegel_garten',X[14]-.05,E,.15,{raus:.02}),
// ---- Musik: hüpft, stockt bei „Moment!“, Spannung im Busch, stoppt beim Auflegen, warm am Schluss
fl('musik-verspielt_1',0,X[6]-.05,.12,{rein:.01,raus:.08}),fl('musik-spannung_1',X[6]+.1,X[7],.09,{raus:.2}),fl('musik-verspielt_2',X[7],X[10],.10,{raus:.3}),fl('musik-verspielt_1',X[10]+.1,X[14],.07,{raus:.3}),fl('musik-verspielt_2',X[14],leg[0]-.03,.12,{raus:.05}),fl('musik-verspielt_1',geld+.45,kl-.02,.11,{rein:.05,raus:.04}),fl('musik-spannung_1',kl+.5,au,.10,{rein:.3,raus:.05}),fl('musik-verspielt_2',la-.05,X[21]+.52*d(21),.11,{rein:.05,raus:.05}),fl('musik-warm_1',ub+.1,X[24]-.1,.13,{rein:.3,raus:.25}),fl('musik-verspielt_1',X[24],E,.12,{rein:.05,raus:.02}),
// ---- 0, 1 Schritte, Geldscheine, Ducken
...schritte(.12,3,.24,.30),a(.30,'effekt-flap',.30),a(1.20,'alltag-schein',.42),a(1.24,'eigene-backpfeife',.16,{tempo:1.2}),a(X[1]-.25,'effekt-wisch_schnell',.34),a(ZA(1,'drunter')+.05,'effekt-whoosh_sanft',.38),a(ZA(1,'drunter')+.12,'effekt-flap',.24),...schritte(X[1]+.15,4,.36,.24),
// ---- 2 leere Tasche, Knopf
a(pl2()-.05,'alltag-stoff_jacke',.42),a(pl2()+.02,'effekt-boing',.26),a(pl2()+.72,'neu-flummi_hopp',.26,{tempo:1.3}),a(ZA(3)+.05,'neu-klaps_stoff',.20),
// ---- 3 zurück um den Baum, bremst
...schritte(X[3]+.10,5,.22,.32),a(ZA(4)-.08,'neu-socken_rutschen',.32),a(ZA(4)+.1,'effekt-flap',.18),
// ---- 4 Tränen, tupfen
a(p(4,.08),'neu-kind_schnieft',.34,{tempo:.82}),a(p(4,.28),'alltag-papier_leicht',.40),a(p(4,.42),'alltag-schein',.22),a(p(4,.62),'alltag-papier_leicht',.40,{tempo:1.1}),a(p(4,.84),'neu-kind_schnieft',.28,{tempo:.78}),
// ---- 5 Schein klatscht an die Stirn, weg damit
a(p(5,.15),'eigene-backpfeife',.30,{tempo:1.15}),a(p(5,.15),'alltag-schein',.34),a(p(5,.36),'effekt-wisch_schnell',.38),...schritte(p(5,.62),4,.20,.26),a(p(5,.80),'neu-laub_rascheln',.42),
// ---- 6 Handschuh: Blätter, Päckchen weg, zwei Klammern
a(ZA(6)+.05,'neu-laub_rascheln',.42),a(S6.T1+.12,'alltag-papier_leicht',.20,{tempo:.8}),a(S6.C1,'alltag-klick_trocken',.42),a(S6.C2,'alltag-klick_trocken',.42,{tempo:1.12}),a(S6.C2+.12,'neu-laub_rascheln',.26),
// ---- 7 Leine ruckt heraus, Glocke, Daumen
...[.10,.27,.44].flatMap((u,i)=>[a(p(7,u+.06),'neu-seil_ziehen',.38,{tempo:1+.08*i,dauer:.45,raus:.08}),a(p(7,u+.10),'effekt-flap',.18,{von:.6})]),a(p(7,.29),'alltag-ladenglocke',.30,{tempo:1.1}),a(p(7,.46),'alltag-ladenglocke',.36),a(p(7,.66),'effekt-plopp',.30),
// ---- 8 Entengang, Kopf an die Glocke
...Array.from({length:4},(_,i)=>a(X[8]+.10+i*.31,'effekt-boing',.14,{tempo:1.35+.1*(i%2)})),a(p(8,.46),'alltag-ladenglocke',.45),a(p(8,.46)+.02,'eigene-backpfeife',.18,{tempo:.8}),a(p(8,.46)+.62,'alltag-ladenglocke',.20,{tempo:1.05}),...Array.from({length:3},(_,i)=>a(p(8,.62)+i*.30,'effekt-boing',.11,{tempo:1.3+.1*(i%2)})),
// ---- 9 Hand an die Backe
a(ZA(7)+.38,'eigene-backpfeife',.30,{tempo:.95}),a(ZA(7)+.9,'effekt-flap',.18),
// ---- 10, 11 Uni: Schein hängt, alle weichen aus
a(ZA(8,'hängten')+.10,'alltag-klick_trocken',.36),a(ZA(8,'hängten')+.16,'alltag-schein',.42),...schritte(ZA(8,'über')+.1,5,.42,.18),...schritte(X[11]+.12,6,.40,.26),a(p(11,.66),'effekt-swish',.38),a(p(11,.66)+.86,'effekt-swish',.34,{tempo:.9}),
// ---- 12, 13 Zählbild
a(ZA(10,'sechs')+.03,'effekt-plopp',.45),a(ZA(10,'sechs')+.10,'effekt-ding',.26),a(ZA(12)-.12,'effekt-whoosh_sanft',.24),a(ZA(12,'zwanzig')+.03,'effekt-plopp_2',.45),a(ZA(12,'zwanzig')+.10,'effekt-ding',.24,{tempo:1.12}),a(ZA(12,'zwanzig')+.55,'effekt-whoosh_sanft',.24),
// ---- 14 Pfeil, nickt, fächert
a(p(14,.10),'neu-laub_rascheln',.42),a(p(14,.24),'effekt-wisch_schnell',.36),a(p(14,.24)+.05,'neu-klaps_stoff',.24),a(p(14,.40),'neu-mann_mhm',.50),a(p(14,.48),'neu-klaps_stoff',.22),...Array.from({length:Math.floor((X[16]-p(14,.62))/.273)},(_,i)=>a(p(14,.62)+.14+i*.273,'effekt-wisch_schnell',i*.273+p(14,.62)<X[15]?.24:.15,{tempo:1.25+.08*(i%2)})),
// ---- 15 leere Hand sinkt, Klatsch
a(p(15,.74),'eigene-backpfeife',.34,{tempo:.85}),a(p(15,.76),'neu-laub_rascheln',.42),
// ---- 16 Handy bebt, aufgelegt, Pfeil segelt
...leg.map((t,i)=>a(t+.10,'alltag-handy_vibriert',.34,{von:.45,dauer:.30,tempo:1+.05*i})),a(ha,'alltag-klick_trocken',.34),a(ha+.04,'alltag-aufgelegt',.40,{dauer:.9,raus:.1}),a(ha+.42,'effekt-swish',.34),a(ha+1.0,'alltag-papier_leicht',.30,{tempo:.8}),
// ---- 17 Stille: Papier kitzelt, die Augen gehen von Schein zu Schein
a(p(17,.10),'mensch-atem_geruehrt',.22,{tempo:.8}),a(p(17,.30),'alltag-papier_leicht',.42),a(p(17,.44),'alltag-schein',.26),...[.60,.74,.86].map((u,i)=>a(p(17,u)+.05,'effekt-ding',.14+.05*i,{tempo:.9+.12*i})),a(geld-.02,'effekt-aufladen',.34),
// ---- 18 springt, reißt alles ab, landet, tippt
a(geld+.02,'effekt-tada',.42),a(geld+.12,'effekt-hop',.36),a(geld+.16,'neu-seil_ziehen',.38,{tempo:1.3,dauer:.5,raus:.1}),a(geld+.52,'effekt-landung',.42),a(geld+.58,'alltag-geldstapel',.42),a(geld+.58,'alltag-ladenglocke',.24,{tempo:1.2}),a(ruf+.20,'alltag-tippen_handy',.36),
// ---- 19 der Busch klingelt
{klang:'alltag-klingelton',ab:+(kl-.14).toFixed(3),bis:+(au+.05).toFixed(3),vol:.30,rein:.02,raus:.1},a(kl+.06,'neu-laub_rascheln',.24),...schritte(kl+1.35,3,.34,.20),a(au,'horror-spannung_steigt',.26,{von:Math.max(0,+(4.40-(au-kl-.9)).toFixed(3)),rein:.3}),
// ---- 20 Zweige auf, sie platzt los
a(au+.06,'effekt-treffer',.44),a(au+.10,'neu-laub_rascheln',.45),{klang:'alltag-klingelton',ab:+(au+.15).toFixed(3),bis:+(la+.15).toFixed(3),vol:.42,rein:.02,raus:.15},a(la+.06,'neu-frau_prustet_los',.62),a(la+1.45,'neu-frau_prustet_los',.42,{tempo:1.08}),
// ---- 21 Blick nach oben, das Lachen bleibt stecken
a(p(21,.36),'effekt-whoosh_sanft',.26),a(p(21,.36)+.05,'alltag-schein',.28),a(p(21,.70),'neu-frau_hm',.50),
// ---- 22 Päckchen stupst, dann groß
a(ub+.02,'effekt-hop',.36,{tempo:1.1}),a(ub+.03,'neu-klaps_stoff',.24),a(ge,'effekt-aufladen',.18,{von:.9,rein:.2}),a(ge+.04,'effekt-glitzer',.40),a(ge+.35,'mensch-atem_geruehrt',.42),
// ---- 23 wieder pleite
a(pl-.05,'alltag-stoff_jacke',.40),a(pl+.02,'effekt-boing',.20),a(pl+.5,'mensch-atem_geruehrt',.22,{tempo:1.1}),
// ---- 24 schon wieder Anruf, Anlauf auf die Linse
{klang:'alltag-klingelton',ab:+(X[24]-.05).toFixed(3),dauer:.62,vol:.26,raus:.06},...[.95,.71,.47,.23].map((r,i)=>a(E-r,i%2?'alltag-schritte_stein_2':'alltag-schritte_stein',.28,{dauer:.20,raus:.04})),a(E-.12,'effekt-flap',.26,{raus:.02})];
function pl2(){return ZA(2,'pleite')}
