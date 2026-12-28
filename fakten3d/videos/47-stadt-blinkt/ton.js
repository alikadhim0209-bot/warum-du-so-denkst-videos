// Ton: Betten je Raum (weich ineinander) und jedes Geräusch auf dem Bild. Zeiten in Filmsekunden.
const SPITZ={'neu-ueberflug':1.5,'horror-turm_schalter':.32,'effekt-donner':.40,'horror-donner':3.82,'eigene-donnerschlag':.32,'mensch-aufatmen_mann':.26,'alltag-seufzer_mann':.28,'mensch-erschrecken_mann':.12,'effekt-gasp':1.14,'horror-stoff':1.98,'eigene-crew-jubel':.46,'effekt-applause':.72,'mensch-brueder_lachen':.46,'mensch-held_kraft':.66,'effekt-splat':.04,'effekt-splash':.86,'effekt-wasser_platsch':.42,'effekt-landung':.38,'horror-koerper_faellt_1':.34,'horror-schaufel_erde_1':.08,'effekt-bark':.10,'horror-mast_aechzt_1':2.58,'alltag-ruetteln':.46,'effekt-funken':.32,'horror-funk_1':.70,'horror-funk_2':1.08,'horror-funk_4':.82,'effekt-honk':.20,'alltag-papier_leicht':.36,'horror-lichtschalter_1':.02,'neu-auto_nass_vorbei':.54,'neu-kraehe':1.15,'effekt-metal':.24,'effekt-whoosh_sanft':.54,'alltag-knopf_gross':.50,'neu-hebelschalter':0.04,'neu-schlamm_loest':0.78,'neu-landung_motoren':0.82};
const bett=(klang,von,bis,vol,o={})=>({klang,ab:von,bis,schleife:true,vol,rein:.35,raus:.35,...o});
const k=(klang,t,vol,o={})=>({klang,ab:Math.max(0,t-(SPITZ[klang]||0)),vol,...(t<(SPITZ[klang]||0)?{von:(SPITZ[klang]||0)-t}:{}),...o});
const MO=[.14,.47,.80,1.80,2.13,2.46,2.79].map(x=>8.46+x);
export const ton=[
 // Schalthaus: Regen am Fenster, Trafo-Brummen (steigt und fällt mit dem Licht), Funkrauschen
 bett('raum-regen_offen',0,3.95,.55,{rein:.02}),bett('neu-trafo_brummen',0,.16,.5,{rein:.01,raus:.05}),bett('neu-trafo_brummen',3.30,3.95,.5,{rein:.05}),bett('horror-turm_rauschen',0,3.95,.10,{rein:.02}),bett('neu-propeller_fern',0,3.95,.42,{rein:.02}),
 {ende:.015,ab:0},{stimme:'radio',ab:{satz:7},bis:{satz:8,versatz:-.03}},k('neu-hebelschalter',.13,.85),k('effekt-funken',.13,.30,{dauer:.6}),k('mensch-erschrecken_mann',.42,.32),k('effekt-donner',2.05,.42),k('horror-stoff',2.95,.22),k('neu-hebelschalter',3.30,.85),k('effekt-funken',3.31,.28,{dauer:.6}),
 // Führerraum: Karte, Finger auf Papier
 bett('neu-propeller_innen',3.88,6.45,.42),bett('raum-regen_draussen',3.88,6.45,.35),k('alltag-papier_leicht',4.05,.42),{klang:'alltag-stift_schreibt',ab:4.0,dauer:1.0,vol:.22},k('alltag-papier_leicht',5.45,.30),k('alltag-ruetteln',5.75,.28),
 // Gewitter außen, dann Funkerplatz
 bett('raum-sturm',6.40,7.32,.45,{rein:.12,raus:.12}),bett('neu-propeller_fern',6.40,7.32,.50,{rein:.12,raus:.12}),k('eigene-donnerschlag',6.88,.55,{dauer:.75,raus:.35}),
 bett('neu-propeller_innen',7.24,8.50,.38,{rein:.1}),bett('horror-turm_rauschen',7.24,8.30,.17,{rein:.05,raus:.10}),k('horror-lichtschalter_1',7.34,.42),k('horror-lichtschalter_1',7.53,.40),k('horror-lichtschalter_1',7.71,.38),k('horror-funk_4',8.30,.22),k('alltag-seufzer_mann',8.25,.25),
 // Morsen: im Schalthaus nah, von der Straße aus nur Summen und dumpfes Klacken
 bett('raum-regen_offen',8.44,9.66,.50,{rein:.1,raus:.1}),...MO.slice(0,3).map((t,i)=>k('neu-hebelschalter',t,.80-.06*i)),...MO.slice(0,3).map(t=>k('effekt-funken',t+.01,.16,{dauer:.4})),
 bett('raum-regen_draussen',9.58,11.55,.50,{rein:.1}),bett('neu-propeller_fern',9.58,11.55,.40,{rein:.1}),bett('neu-trafo_brummen',9.60,10.24,.28,{rein:.05,raus:.06}),bett('neu-trafo_brummen',10.59,10.92,.28,{rein:.04,raus:.05}),bett('neu-trafo_brummen',11.25,11.55,.28,{rein:.04}),...MO.slice(3).map(t=>k('horror-turm_schalter',t,.24)),k('effekt-gasp',10.02,.22),k('effekt-bark',10.44,.34),k('effekt-bark',10.72,.26),
 // Rütteln im Führerraum, Bleistift springt
 bett('neu-propeller_innen',11.48,15.12,.46),bett('raum-regen_draussen',11.48,15.12,.40),k('alltag-ruetteln',11.95,.55),k('alltag-ruetteln',12.60,.50,{tempo:.92}),{klang:'alltag-stift_schreibt',ab:12.80,dauer:1.05,vol:.65,tempo:1.15},k('alltag-ruetteln',13.40,.42,{tempo:1.1}),k('alltag-papier_leicht',14.00,.35),k('alltag-ruetteln',14.55,.40),k('alltag-seufzer_mann',14.72,.35),
 // Er lauscht: Motoren ziehen von links nach rechts über das Dach
 bett('raum-regen_offen',15.08,18.38,.50,{raus:.08}),bett('neu-trafo_brummen',15.08,18.38,.32,{raus:.08}),bett('neu-propeller_fern',15.08,15.96,.45,{rein:.3,raus:.08}),bett('neu-propeller_fern',15.90,17.10,.55,{rein:.08,raus:.6}),k('effekt-donner',16.90,.24),
 // Radio ruft
 bett('horror-turm_rauschen',17.02,18.40,.50,{rein:.08,raus:.06}),k('horror-funk_2',17.16,.36),k('horror-funk_1',17.95,.50),k('mensch-aufatmen_mann',17.75,.25),bett('horror-turm_rauschen',18.36,19.84,.14,{rein:.05,raus:.08}),
 // Straße: Anlasser, Scheinwerfer, Reifen im Nassen, Hupe
 bett('raum-regen_draussen',18.30,22.32,.50,{rein:.08}),{klang:'neu-oldtimer_start',ab:18.32,dauer:1.6,vol:.70,raus:.2},bett('alltag-auto_faehrt',18.65,19.88,.40),k('horror-autotuer_1',18.40,.35),k('effekt-honk',19.28,.26,{dauer:.7,raus:.2}),k('neu-auto_nass_vorbei',19.62,.40),
 // Halbmond: ein Wagen nach dem anderen schaltet ein
 bett('alltag-auto_faehrt',19.80,22.30,.30),bett('neu-propeller_fern',20.6,22.32,.60,{rein:.8}),...[19.86,20.03,20.21,20.38,20.56,20.73,20.91,21.08,21.26,21.43].map((t,i)=>k('horror-lichtschalter_1',t,.34-.012*i,{tempo:.92+.03*(i%4)})),k('effekt-donner',22.66,.16,{dauer:.62,raus:.3}),
 // Landung: Gas weg, Räder im Wasser, Hüte hoch
 bett('raum-regen_draussen',22.26,24.12,.45,{rein:.08}),k('neu-landung_motoren',23.30,.24),k('effekt-wasser_platsch',23.44,.26),k('effekt-splash',23.62,.16),k('effekt-landung',23.42,.20),k('eigene-crew-jubel',24.00,.30,{dauer:1.0,raus:.5}),k('effekt-whoosh_sanft',23.50,.25),
 // Grauer Morgen: Rad schmatzt, Uhr tickt
 bett('neu-amb_herbstwald',24.02,31.78,.55,{rein:.3}),k('effekt-splat',24.20,.55),k('effekt-splat',24.78,.35,{tempo:.8}),k('neu-kraehe',25.25,.25),k('alltag-papier_leicht',25.55,.35),{klang:'alltag-uhr_tickt',ab:25.55,dauer:1.35,vol:.80,rein:.2,raus:.1},k('effekt-gasp',27.0,.17),
 // Tauziehen: Seile knarren, Schmatzen, Rad kommt frei, einer plumpst
 bett('raum-menge_murmelt',27.46,31.7,.35),k('horror-mast_aechzt_1',28.0,.35,{ab:27.55,von:1.6,dauer:1.5,raus:.25}),k('mensch-held_kraft',28.45,.34),k('horror-schaufel_erde_1',27.72,.28,{dauer:.5}),k('horror-schaufel_erde_1',28.14,.26,{dauer:.5}),k('horror-schaufel_erde_1',28.86,.32,{dauer:.4}),k('neu-schlamm_loest',29.24,.70),k('horror-koerper_faellt_1',29.72,.55),k('effekt-splat',29.73,.50),k('mensch-brueder_lachen',30.02,.36),
 // Start über die Köpfe hinweg
 {klang:'neu-ueberflug',ab:29.92,vol:.90,dauer:2.1,raus:.35},k('eigene-crew-jubel',30.75,.45,{dauer:1.2,raus:.5}),k('effekt-applause',30.95,.25,{dauer:.9,raus:.4}),
 // Schluss: Ruhe, Finger klopfen auf den Griff, dann brummt es wieder
 bett('raum-regen_offen',31.68,34.59,.50,{raus:0}),bett('neu-trafo_brummen',31.68,34.59,.45,{raus:0}),k('horror-stoff',31.95,.25),k('mensch-aufatmen_mann',32.35,.45),...[32.45,32.75,33.05].map(t=>k('horror-lichtschalter_1',t,.16,{tempo:.7})),bett('neu-propeller_fern',33.40,34.59,.55,{rein:.5,raus:0}),k('mensch-erschrecken_mann',33.68,.38),k('horror-stoff',34.05,.28),k('effekt-creak',34.40,.30,{dauer:.19,ab:34.40,von:.4})
];
