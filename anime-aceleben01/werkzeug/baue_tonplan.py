#!/usr/bin/env python3
"""Baut aus tonliste.md den Mischplan fuer den Film aceleben01.

Liest:    anime-aceleben01/tonliste.md (Abschnitt b: Toene je Szene, Abschnitt c: Musik je Akt)
          anime-aceleben01/BAUPLAN.md (Liste der Szenen A01 bis I07)
          anime_tusche_plus/code/film/aceleben01/daten/zeiten.json (Saetze und Woerter)
Schreibt: anime-aceleben01/ton/tonplan.json      (jede Tabellenzeile = ein Eintrag)
          anime-aceleben01/ton/sfx/bedarf.json   (jeder sound_id genau einmal)
          anime-aceleben01/ton/musikplan.json    (Musik je Akt, Stille, Loop, Pegel)
Prueft:   jedes Wort steht im Satz (Logik wie wortInfo in motor/zeit.js), Zahl der Eintraege je Szene,
          jede Szene hat einen Raumton, Raumtoene ohne Luecke, Namen und Beschreibungen vollstaendig.

Aufruf:   python3 anime-aceleben01/werkzeug/baue_tonplan.py            (pruefen und schreiben)
          python3 anime-aceleben01/werkzeug/baue_tonplan.py --pruefen  (nur pruefen, nichts schreiben)
Ende mit Code 1, wenn es Fehler gibt. Hinweise sind keine Fehler.

Die Tabellen der Tonliste geben Satz, Wort, Ton, Art, Dauer, Pegel und Bemerkung vor.
Von Hand stehen hier nur: der Name je Zeile (NAMEN), die Beschreibung je Name (TOENE) und die
Zusaetze zur Musik (MUSIK_ZUSATZ). Aendert sich die Tonliste, meldet das Werkzeug jede Zeile ohne Namen.
"""
import json, math, pathlib, re, sys

BASIS = pathlib.Path(__file__).resolve().parents[1]
TONLISTE = BASIS / 'tonliste.md'
BAUPLAN = BASIS / 'BAUPLAN.md'
ZEITEN = BASIS.parent / 'anime_tusche_plus/code/film/aceleben01/daten/zeiten.json'
ZIEL_PLAN = BASIS / 'ton/tonplan.json'
ZIEL_BEDARF = BASIS / 'ton/sfx/bedarf.json'
ZIEL_MUSIK = BASIS / 'ton/musikplan.json'

# ---------------------------------------------------------------------------------------------
# 1. NAMEN: je Szene eine Zeile je Tabellenzeile, in der Reihenfolge der Tonliste.
#    Form: "Satz Wort sound_id [variante]". Satz und Wort muessen zur Tabelle passen (wird geprueft).
#    variante = derselbe Ton, beim Mischen veraendert (Tonhoehe, Richtung, Groesse, zweimal).
# ---------------------------------------------------------------------------------------------
NAMEN = {
'A01': """1 Du gasse_abend
1 Du laterne_quietscht
1 Fremden stoff_rohr_verrutscht
2 Piratenkönig stiefel_scharren_leder
3 lachen maenner_lachen_rau
3 lachen krug_schwappt
4 leben leder_stoff_knarren
5 zu rohr_schwung
5 zu treffer_dumpf_staub
5 zu poltern_kisten_katze""",
'A02': """6 Denn wirbel_staub
6 Denn klippe_abend
6 Sohn faust_ballen
7 Roger roger_ton
8 stirbt roger_ton_verweht
9 Marine schiffshorn_fern
9 Marine suchlicht_surren""",
'A03': """10 Deine wisch_welle
10 Deine zimmer_am_meer
10 zwanzig strich_kratzen
10 findet welle_strand_vorhang
11 Namen stoff_rascheln
11 Namen baby_gluckst
11 Namen stoff_tupfer
11 Namen blueten_ton
12 Ace tuch_baby_laut""",
'B01': """13 Ein wisch_schub hoch
13 Ein huette_berg
13 versteckt schritte_schwer_erde
13 versteckt raeuber_schrecken
14 wild wald_berg
14 wild kinderschritte_laub
14 wild kraehen_auffliegen""",
'B02': """15 Eines wisch_iris
15 Eines klippe_abend
15 geboren stoff_rascheln
16 Das kopf_taetscheln
17 nicht windboe_brandung
17 Merk moewe_fern""",
'B03': """18 Dein wisch_reissschwenk
18 Dein wald_baumhaus
18 Sabo ast_knarrt_blaetter
19 Geld kinderschritte_muenzen
19 Baum muenzen_holz
19 Baum kiste_deckel_zu""",
'B04': """20 Dann wisch_bambus
20 Dann huette_berg
20 Strohhut fuesse_aufsetzen_erde
21 Ruffy kinderschritte_erde_weg
21 hinterher wald_berg
21 hinterher kinderschritte_laub zwei_paar
22 spuckst stoff_wischt
22 Wald schlucht_wasserfall
22 Wald seilbruecke_schritte
23 Monate wald_berg
23 Monate blaetterwirbel
23 Monate kinderschritte_laub""",
'B05': """24 Dann wisch_sog
24 Dann schuppen_innen
24 Piraten maenner_murmeln_drohend
25 Wort laterne_quietscht
26 raus holzwand_bricht
26 raus rohr_trifft_holz
26 fragst muellberg_abend
27 Allein schniefen_kind
28 Bruder stroh_knistert""",
'C01': """29 Du wisch_schub links
29 Du lichtung
29 Sake flasche_abstellen
29 Sake schalen_drei_aufstellen
30 Wer sake_eingiessen
31 stoßt schalen_anstossen
31 stoßt schale_abstellen""",
'C02': """32 Doch wisch_klinge
32 Doch muellberg_abend
32 Adligen kraehen_auffliegen
32 Vater schritte_lederschuhe_schutt
32 zurück stoff_packen
32 zurück ruf_junge_kurz""",
'C03': """33 Kurz wisch_flamme
33 Kurz grosses_feuer
33 brennt flammen_auflodern
33 und fuss_fest_schutt
34 schreist schrei_wut_junge
34 schreist druckwelle
34 fallen koerper_sacken_saebel
35 Du druckwelle_nachklang
35 war schritte_schwer_griff""",
'C04': """36 Sabo segel_schlag
36 Sabo meer_tag
36 Sabo boot_klein_knarrt
36 Piratenflagge flagge_flattert
37 schießt kanonenschuss_fern
37 schießt schiff_gross_knarren
37 Stücke wasserfontaene
38 tot klippe_wind_duenn
38 tot papier_knistert""",
'C05': """39 Ruffy wisch_blinzeln
39 Ruffy klippe_abend
39 weint weinen_kind_gedaempft
40 vor schritte_gras
41 Ich faust_ballen
41 schwachen stroh_knistert
42 das windboe_brandung""",
'C06': """43 Mit wisch_schub rechts
43 Mit meer_tag
43 See boot_klein_faehrt
44 Du rufe_ufer_fern
44 Namen roger_ton
44 Vaters wind_welle_bug""",
'D01': """45 Du wisch_welle
45 Du meer_tag_deck_spade
45 Bande bugwelle_planke
45 Spade-Piraten flagge_flattert
45 Spade-Piraten crew_jubel_klein
46 Frucht frucht_biss
46 Feuer feuer_zuendet
47 Klingen saebel_durch_flamme
47 Faust feuerstoss
47 Faust explosion_fern_holz
47 nieder feuer_prasselt_nah
48 Feuerfaust zeitung_aufschlagen""",
'D02': """49 Die wisch_zeitung
49 Die meer_tag_deck_spade
49 Platz papier_knistert
50 ab papier_verbrennt
51 eines fuss_fest_planke
51 besiegen stoff_schwingt
52 Whitebeard whitebeard_ton""",
'D03': """53 Auf wirbel_wasser
53 Auf brandung_fels
53 Jinbe schritt_schwer_fels
54 fünf feuer_trifft_wasser
54 fünf feuer_trifft_wasser zweimal
54 keiner knie_fels_keuchen""",
'D04': """55 Dann wisch_schub runter
55 Dann brandung_fels
55 selbst schritt_riese_beben
56 Schlag druckwelle_gross
56 liegst koerper_fels_geroell
57 Wand feuerwand_hoch
57 fliehen crew_flieht_rufe
58 Hand whitebeard_lachen
58 Hand mantel_schwingt""",
'E01': """60 Du wisch_blinzeln
60 Du deck_tag
60 auf hand_planke_knarrt
61 fesselt stoff_rascheln
62 Schlaf schnarcher_abwehr
62 Essen geschirr_blink_abwehr
62 Feuer feuerstoss_abwehr
63 hundert strich_kratzen
64 Bord luft_wusch_flug
64 Bord platsch_gross
64 Bord crew_lacht
64 fischen netz_nass_hoch""",
'E02': """65 Du segel_schlag
65 Du deck_nacht
65 Marco holzschale_loeffel
65 Marco crew_stimmen_fern
66 Welt stoff_rascheln
66 Wort crew_lacht fern""",
'E03': """67 Du wisch_iris
67 Du deck_tag
67 kniest knie_planke
68 Zeichen segel_schlag gross
68 Rücken segel_blaeht_taue
69 Du stiefel_viele_planken
69 Kommandant crew_jubel_kruege
69 Kommandant schulter_klopfen""",
'E04': """70 Aber wisch_wolke
70 Aber deck_nacht
70 Geheimnis reling_knarrt
71 Nachts schritte_planken_stopp
71 Roger wind_legt_sich
72 lacht whitebeard_lachen
74 ersten atem_einziehen
74 egal atem_zitternd_aus
75 Familie crew_am_feuer
75 Familie lagerfeuer_nah""",
'F01': """76 In wisch_reissschwenk
76 In deck_tag
76 In faesser_rollen
76 Teach kauen_schmatzen
77 lacht teach_lachen
77 oben stoff_schwingt""",
'F02': """78 Eines wisch_sog
78 Eines deck_tag
78 Teufelsfrucht dunkel_ton
79 Teach tuer_knarrt_leise
79 gewartet dunkel_ton leise
80 Nacht deck_nacht_nebel
80 Nacht schlag_dumpf_fern
80 Thatch frucht_rollt
80 flieht ruderschlaege
80 Nacht dunkles_grollen""",
'F03': """81 Er wisch_klinge
81 Er deck_morgen_still
81 Er rucksack_packen
81 dich riemen_schnalle
82 Whitebeard schritt_schwer_mantel
82 fest hand_auf_schulter
83 schlechtes windboe_tau
84 nicht stoffruck_schritte_planken""",
'F04': """86 Du wisch_schub links
86 Du meer_abend_wind
86 Boot landung_boot
86 Boot feuer_antrieb
87 allein wind_mantel_flattert
88 zerstört donner_fern""",
'G01': """89 Du wisch_welle tiefer_rauer
89 Du sturm_see
89 jagst feuer_antrieb
89 jagst hut_flattert
89 jagst donner_fern naeher""",
'G02': """90 In wirbel_sand
90 In wueste
90 triffst schritte_sand_stopp
90 Bruder faust_an_faust
91 Crew crew_froehlich_kurz
92 verbeugst stoff_perlenkette
92 bittest fuesse_scharren_sand
93 gibst zettel_papier
93 Zettel zettel_papier
95 Merk zettel_ton""",
'G03': """96 Auf wisch_rauch
96 Auf ruinen_glut
96 Auf schritte_geroell_langsam
96 Teach truemmer_knirschen
97 Finsternis dunkel_ton gross
97 beherrscht dunkles_grollen
98 anschließt mantel_schwingt
99 Nein feuer_zuendet zweimal
100 Sonne feuerkugel_brausen
100 Finsternis sog_gross_verschluckt
100 alles wind_nur_leise
101 Du hut_faellt_flattern
101 verlierst hut_boden_tupfer""",
'H01': """102 Blackbeard wisch_mantel
102 Blackbeard kerker
102 Marine ketten_einrasten
102 Marine dunkles_grollen
103 angekettet ketten_spannen
104 Neben ketten_schwer_rasseln
104 Jinbe atem_tief_aus
105 Garp schritte_stein_hall
106 Mein ketten_klirren_leise""",
'H02': """107 Die wisch_schub hoch
107 Die marineford_platz
107 Gerüst ketten_geruest_knarrt
108 verrät lautsprecher_knacken
108 Welt menge_raunt
108 bist ketten_klirren_leise
108 verrät dunkles_grollen
109 Mutter blueten_ton""",
'H03': """110 Dann wisch_wolke kalt
110 Dann marineford_platz_eis
110 taucht wasserfontaene gross
110 ganzen piraten_jubel_marine_raunt
111 Himmel pfeifen_fall
111 Ruffy aufschlag_schiff_eis
112 Du ketten_spannen
112 verschwinden schrei_verzweifelt_ketten""",
'H04': """114 Tausende wisch_reissschwenk
114 Tausende schlacht_fern
114 kämpfen klingen_rufe_nah
114 kämpfen koerper_ruestung_fallen
115 weinst ketten_atem_stockend
115 weinst mann_schluchzer
116 leben ketten_spannen""",
'I01': """117 Ruffy wisch_klinge
117 Ruffy schlacht_fern
117 Ketten schluessel_schloss
117 Ketten ketten_fallen
117 Ketten brueder_lachen
118 Seite schritte_stein_schnell zwei_paar
118 Seite feuerstoss
118 Seite gummi_schnalzt
119 Schiffe piraten_rufe_schiffe""",
'I02': """120 Da wisch_flamme
120 Da ruinen_glut_schlacht
120 Akainu magma_blubbert
120 ruft dunkles_grollen
121 Versager schritte_stein_schnell
122 stehen schritt_rutscht_kies
122 stehen ruinen_glut""",
'I03': """123 Ruffy wisch_sog weich_kurz
123 Ruffy ruinen_glut
123 Knie knie_schutt
123 Zettel zettel_ton bruechig
124 Akainu herzrasen
124 aus glut_schwillt_an
125 dazwischen schlag_dumpf_wasser
125 dazwischen wind_asche_still
127 fällst fuss_gibt_nach_schutt
127 Arme stoff_an_stoff
127 Zettel zettel_brennt
127 Asche zettel_zerfaellt""",
'I04': """128 Und wisch_blinzeln
128 Und wind_asche_still
128 Antwort atemzuege_ruhig
128 deine ruffy_schluchzt
130 Lächeln stoff_sinkt_weich
130 Lächeln glocke_fern""",
'I05': """131 Zwei wirbel_feuer
131 Zwei arena_publikum
131 Feuerfrucht frucht_biss
131 lebt feuer_zuendet
131 lebt publikum_braust_auf""",
'I06': """132 Ob wisch_wolke
132 Ob grab_wiese
132 leben windhauch_blaetter
132 liebt schale_abstellen""",
'I07': """133 Und wisch_sog_keramik
133 Und gasse_abend
133 Fremden stiefel_scharren_leder""",
}

# ---------------------------------------------------------------------------------------------
# 2. TOENE: je sound_id die Beschreibung (was man hoert, Material, Naehe, Raum) und
#    2 bis 3 englische Suchbegriffe aus je 2 bis 4 Woertern.
# ---------------------------------------------------------------------------------------------
TOENE = {
# --- Raumtoene (Schleifen) ---
'gasse_abend': ('Raumton einer alten Gasse am Abend, draußen. Ferne Stimmen ohne Wörter, Wind zwischen den Häusern, Wäsche flattert, Holz knarrt. Weit und ruhig, kein Verkehr, keine Musik. Schleife ohne hörbare Naht.', ['old town alley ambience', 'village street distant chatter', 'medieval street evening']),
'klippe_abend': ('Raumton an einer Klippe am Abend. Brandung tief unten, gleichmäßiger Wind, einzelne Möwen fern. Offen und weit.', ['ocean cliff waves ambience', 'coastal wind distant seagulls', 'sea shore evening']),
'klippe_wind_duenn': ('Raumton an der Klippe, stark ausgedünnt. Nur Wind, die Brandung tief unten ist kaum hörbar. Keine Möwen, keine Stimmen. Leer und weit.', ['lonely cliff wind', 'soft wind ambience', 'faint distant surf wind']),
'zimmer_am_meer': ('Raumton in einem Zimmer am Meer, das Fenster ist offen. Sanfte Wellen am Strand, leichter Wind, ein Vorhang bewegt sich. Innen, leicht gedämpft.', ['room by the sea', 'gentle waves open window', 'beach house interior ambience']),
'huette_berg': ('Raumton vor einer Hütte am Berg, draußen am Tag. Ein Lagerfeuer knistert, Waldvögel, Wind in den Bäumen, eine Wäscheleine. Mittlere Nähe zum Feuer.', ['campfire forest ambience', 'mountain camp birds fire', 'bonfire outdoor daytime']),
'wald_berg': ('Raumton im Bergwald am Tag. Laub raschelt, Insekten, Vögel, ferne Affen. Dicht und lebendig.', ['jungle ambience birds insects', 'forest daytime ambience', 'distant monkeys jungle']),
'wald_baumhaus': ('Raumton im Wald an einem Baumhaus. Blätter, Krähen fern, eine Strickleiter aus Seil und Holz knarrt. Wie wald_berg, nur ruhiger, dazu das Seil-Knarren.', ['forest ambience distant crows', 'rope creak wood', 'treehouse forest ambience']),
'schlucht_wasserfall': ('Raumton an einer Schlucht. Ein Wasserfall rauscht in mittlerer Entfernung, Wind zieht durch die Schlucht. Offen, mit Hall.', ['waterfall canyon ambience', 'distant waterfall wind', 'gorge river ambience']),
'schuppen_innen': ('Raumton in einem engen Holzschuppen. Wind pfeift durch Ritzen, Holz arbeitet, eine Öllampe quietscht beim Pendeln. Eng und dumpf.', ['old wooden shed interior', 'wind through cracks cabin', 'creaky barn interior wind']),
'muellberg_abend': ('Raumton an einem Müllberg am Abend, draußen, ohne Feuer. Wind, Krähen fern, Blech klappert leise, Papierfetzen wehen.', ['junkyard wind ambience', 'scrap metal rattle wind', 'wasteland distant crows']),
'lichtung': ('Raumton auf einer Waldlichtung am Tag. Vögel, Blätter, eine Libelle surrt, fernes Meer. Hell und ruhig.', ['forest clearing birds calm', 'meadow summer ambience', 'peaceful woodland birds']),
'grosses_feuer': ('Raumton eines großen Brandes im Freien. Prasseln, Rauschen, Funken knacken. Nah und breit, ohne Stimmen.', ['large fire roaring crackling', 'wildfire ambience', 'big bonfire roar']),
'meer_tag': ('Raumton auf dem offenen Meer am Tag, von einem kleinen Boot aus gehört. Wellen am Rumpf, Möwen, eine ferne Hafenglocke.', ['open sea waves ambience', 'water lapping boat hull', 'calm ocean seagulls']),
'meer_tag_deck_spade': ('Raumton auf dem offenen Meer am Tag, an Deck eines kleinen Segelschiffs. Wellen, Möwen, Holz knarrt, Taue. Wie meer_tag, dazu das Deck.', ['small sailing ship deck', 'wooden boat creak waves', 'ship ropes creaking sea']),
'meer_abend_wind': ('Raumton auf dem Meer am Abend. Erst schlagen Wellen an einen großen Holzrumpf, dann offenes Wasser. Mehr Wind, keine Möwen.', ['sea evening wind waves', 'waves against ship hull', 'windy ocean no birds']),
'brandung_fels': ('Raumton an einer Felsküste. Schwere Wellen brechen am Fels, Gischt, Wind. Nah und kräftig.', ['waves crashing on rocks', 'rocky shore heavy surf', 'sea spray rocks wind']),
'deck_tag': ('Raumton auf dem Deck eines großen Segelschiffs am Tag. Holz knarrt, Taue, Segel, Wellen am Rumpf, Möwen, die Crew fern.', ['sailing ship deck ambience', 'wooden ship creaking ropes', 'tall ship at sea']),
'deck_nacht': ('Raumton auf dem Schiffsdeck am Abend und in der Nacht. Ruhige Wellen, Holz, eine Laterne quietscht leise, ein Feuer knistert fern. Keine Möwen.', ['ship deck night ambience', 'calm waves boat creak', 'night sea ambience']),
'deck_nacht_nebel': ('Raumton auf dem Schiffsdeck in einer Nacht mit Nebel. Wellen, dumpfe Luft, eine Laterne quietscht beim Pendeln. Kein Feuer, keine Stimmen.', ['foggy night ship deck', 'lantern squeak swinging', 'quiet harbor night fog']),
'deck_morgen_still': ('Raumton auf dem Schiffsdeck am Morgen. Wind, Wellen, eine Flagge auf halbmast schlägt träge. Keine Stimmen, kein Feuer. Die Crew ist still.', ['ship deck morning wind', 'flag slow flapping', 'quiet sea wind waves']),
'sturm_see': ('Raumton im Sturm auf See. Regen, hohe Wellen, der Wind heult. Laut und breit.', ['storm at sea', 'heavy rain ocean waves', 'howling wind sea storm']),
'wueste': ('Raumton in der Wüste. Trockener Wind, Sand rieselt, ferne Glöckchen einer Karawane, Fahnen im Wind.', ['desert wind ambience', 'sand blowing wind', 'distant caravan bells']),
'ruinen_glut': ('Raumton in Trümmern mit Glut. Glut knackt, Asche und Geröll rieseln, Wind zieht durch Ruinen. Keine Stimmen.', ['embers crackling smoldering', 'burnt ruins wind ambience', 'smoldering debris quiet']),
'ruinen_glut_schlacht': ('Wie ruinen_glut, darunter sehr leise eine ferne Schlacht (Rufe, Klingen, dumpfe Kanonen). Kann aus ruinen_glut und schlacht_fern gemischt werden.', ['smoldering ruins distant battle', 'embers crackle far war', 'burnt battlefield ambience']),
'wind_nur_leise': ('Stille-Stelle: nur leiser Wind in Ruinen bei Nacht. Kein Feuer, kein Dröhnen. Sehr leise, aber nie ganz still.', ['quiet wind ambience', 'soft night wind empty', 'low wind room tone']),
'wind_asche_still': ('Stille-Stelle: fast Stille. Nur leiser Wind und fallende Asche. Keine Schlacht, keine Glut.', ['very quiet wind', 'ash falling quiet', 'soft empty wind ambience']),
'kerker': ('Raumton in einem tiefen Kerker aus Stein. Wassertropfen mit Hall, fernes Rumoren. Kalt und leer.', ['dungeon ambience dripping water', 'prison cell stone reverb', 'cave drips distant rumble']),
'marineford_platz': ('Raumton auf einem riesigen Platz am Meer. Weiter Wind, viele Flaggen flattern, eine große stille Menge, das Meer fern.', ['large crowd quiet murmur', 'many flags flapping wind', 'open plaza wind ambience']),
'marineford_platz_eis': ('Wie marineford_platz, dazu knackt Eis in der Bucht. Kalt und weit.', ['ice cracking frozen lake', 'quiet crowd wind plaza', 'frozen bay ice creaks']),
'schlacht_fern': ('Raumton einer großen Schlacht aus der Ferne. Rufe ohne Wörter, Klingen klirren, dumpfe Kanonen. Keine Schmerzschreie.', ['distant battle ambience', 'battlefield swords shouting far', 'war crowd distant']),
'arena_publikum': ('Raumton in einer großen Arena. Ein großes Publikum jubelt, weit und mit Hall, Wasser plätschert im Ring, Fahnen schlagen.', ['stadium crowd cheering distant', 'arena crowd reverb', 'colosseum crowd ambience']),
'grab_wiese': ('Raumton an einem Grab auf einer Wiese. Wind im Gras und in einer Baumkrone, Blätter fallen, Vögel, das Meer fern. Friedlich.', ['meadow wind birds calm', 'wind in tree leaves', 'peaceful hilltop breeze']),
# --- Uebergaenge ---
'laterne_quietscht': ('Eine Laterne oder Öllampe aus Metall quietscht einmal beim Pendeln. Nah, trocken, kurz.', ['lantern squeak swinging', 'metal hinge creak', 'oil lamp swing squeak']),
'wirbel_staub': ('Wirbel-Ton mit Staub: trockenes, drehendes Rauschen, etwa 0,9 s. Für den Szenenwechsel.', ['dust swirl whoosh', 'dry vortex whoosh', 'sand dust whoosh short']),
'wirbel_wasser': ('Wirbel-Ton mit Wasser: Strudel-Rauschen, etwa 0,9 s. Für den Szenenwechsel.', ['water swirl whoosh', 'whirlpool whoosh short', 'water vortex swoosh']),
'wirbel_sand': ('Wirbel-Ton mit Sand: feines, fegendes Rieseln, etwa 0,9 s. Für den Szenenwechsel.', ['sand swirl whoosh', 'sand sweep swoosh', 'desert sand gust short']),
'wirbel_feuer': ('Wirbel-Ton mit Feuer: warmes, drehendes Auflodern, etwa 0,9 s. Weich einsetzen, er darf nicht erschrecken.', ['fire swirl whoosh', 'flame vortex whoosh', 'warm fire swoosh']),
'wisch_welle': ('Eine Welle rollt vorn durchs Bild, Gischt zischt aus. Nah, etwa 0,9 s.', ['wave wash pass', 'water whoosh transition', 'ocean wave swoosh short']),
'wisch_schub': ('Kurzer Luft-Wisch für einen Bild-Schub. Trocken, ohne langen Ausklang. Je Einsatz in Tonhöhe oder Richtung verändert (hoch, runter, links, rechts).', ['short whoosh swish', 'fast air swoosh', 'swoosh transition short']),
'wisch_iris': ('Weicher Ton, der sich nach innen zusammenzieht. Für die Iris-Blende, etwa 0,9 s.', ['soft closing whoosh', 'swoosh inward short', 'soft reverse swoosh']),
'wisch_reissschwenk': ('Schneller Wisch quer durchs Bild, sehr kurz (0,5 s). Für den Reißschwenk.', ['whip pan whoosh', 'fast swish short', 'quick swoosh pass']),
'wisch_bambus': ('Bambus zieht durchs Bild. Halme rascheln und klacken hohl. Nah, etwa 0,9 s.', ['bamboo rustle clack', 'bamboo stalks knocking', 'bamboo leaves swish']),
'wisch_sog': ('Sog nach innen, dumpf, endet trocken. Für die Fahrt in einen Punkt, etwa 0,9 s.', ['reverse whoosh suck', 'suction whoosh short', 'dark riser short']),
'wisch_sog_keramik': ('Sog nach innen wie wisch_sog, am Ende ein kleiner Keramik-Klang wie von einer Schale.', ['reverse whoosh suck', 'ceramic bowl ting', 'small porcelain clink']),
'wisch_klinge': ('Scharfer, kurzer Zisch wie eine Klinge durch die Luft. 0,4 s, kein Treffer.', ['sword slash swish', 'blade swoosh short', 'sword whoosh air']),
'wisch_flamme': ('Eine Flamme faucht quer durchs Bild. Nah, etwa 0,9 s.', ['flame whoosh pass by', 'fire swish', 'fire whoosh short']),
'segel_schlag': ('Segeltuch schlägt einmal im Wind. Schwerer Stoff, ein Schlag. Als Übergang kurz, in E03 als großes Segel.', ['sail flapping wind', 'canvas sail snap', 'heavy cloth flap']),
'wisch_blinzeln': ('Weicher, dumpfer Tupfer für das Blinzeln des Bildes. Kurz (0,6 s), tief, ohne Schärfe.', ['soft low thump', 'muffled soft whoosh', 'dark soft swoosh short']),
'wisch_zeitung': ('Eine Zeitung fliegt durchs Bild. Papier flattert, nah, etwa 0,9 s.', ['newspaper flutter wind', 'paper flapping whoosh', 'paper pages flutter']),
'wisch_wolke': ('Weiches Luftrauschen, wie eine Wolke oder Nebel, die durchs Bild zieht. Etwa 0,9 s, ohne Schärfe.', ['airy whoosh soft', 'gentle wind swoosh', 'soft air whoosh']),
'wisch_rauch': ('Rauch zieht durchs Bild: dumpfes, weiches Fauchen. Etwa 0,9 s.', ['smoke whoosh soft', 'dull airy whoosh', 'soft dark swoosh']),
'wisch_mantel': ('Ein schwerer Mantel schwingt vorn durchs Bild: dunkles Stoff-Rauschen, endet mit Stein-Hall. Stoff, kein Fauchen.', ['heavy cape swish', 'cloak whoosh', 'heavy cloth whoosh reverb']),
# --- Ereignisse und Laute ---
'stoff_rohr_verrutscht': ('Stoff raschelt kurz, ein Eisenrohr verrutscht auf der Schulter. Nah, leise.', ['cloth rustle short', 'metal pipe handling', 'clothing movement foley']),
'stiefel_scharren_leder': ('Stiefel scharren auf Pflaster, Leder knarrt. Drei Männer drehen sich. Nah, leise.', ['boots scuff on stone', 'leather creak movement', 'footsteps shuffle cobblestone']),
'maenner_lachen_rau': ('Drei Männer lachen rau, ohne Wörter. Draußen, nah, etwa 2 s.', ['men laughing rough', 'group male laugh', 'three men laugh']),
'krug_schwappt': ('Ein Krug wird gehoben, Flüssigkeit schwappt. Nah, kurz.', ['liquid slosh in mug', 'tankard slosh', 'jug liquid slosh']),
'leder_stoff_knarren': ('Leder und Stoff knarren, ein Mann beugt sich herunter. Nah, leise.', ['leather creak', 'leather jacket movement', 'clothing creak foley']),
'rohr_schwung': ('Ein Eisenrohr schwingt durch die Luft. Kurzes, tiefes Sausen, kein Treffer.', ['pipe swing whoosh', 'heavy swing whoosh', 'metal bar swoosh']),
'treffer_dumpf_staub': ('Dumpfer Treffer, dazu ein Staub-Puff. Kein Knochen-Ton, kein Schrei.', ['dull punch impact', 'body hit thud', 'dust puff impact']),
'poltern_kisten_katze': ('Poltern: Körper fallen in Holzkisten, Holz kracht, ein Krug fällt zu Boden, eine Katze faucht kurz. Etwa 1,2 s.', ['wooden crates crash', 'body fall into boxes', 'cat hiss short']),
'faust_ballen': ('Eine Faust ballt sich: Stoff und Haut knirschen kurz. Sehr nah, leise.', ['fist clench', 'leather glove squeeze', 'skin cloth creak']),
'roger_ton': ('Effektton: tiefer, weicher Schwellton, schwillt an und ab (1,5 s). Für einen Schatten in den Wolken.', ['low drone swell soft', 'deep pad rise', 'sub swell mysterious']),
'roger_ton_verweht': ('Der tiefe Schwellton verweht in einem Windstoß. Kein Todes-Geräusch.', ['wind gust fade', 'airy whoosh dissolve', 'drone fade wind']),
'schiffshorn_fern': ('Ein Schiffshorn, fern und tief, über dem Meer.', ['distant ship horn', 'fog horn far', 'ship horn low']),
'suchlicht_surren': ('Effektton für ein schwenkendes Suchlicht: leises, gleitendes Surren. In echt stumm.', ['soft electric hum sweep', 'searchlight hum', 'low whir pan']),
'strich_kratzen': ('Ein Strich wird in Holz oder in eine Wand gekratzt. Kurz, trocken, nah.', ['scratch mark on wood', 'knife carve wood short', 'chalk single stroke']),
'welle_strand_vorhang': ('Eine Welle läuft am Strand aus, ein Vorhang weht auf. Sehr leise, von innen gehört.', ['gentle wave on beach', 'curtain blowing breeze', 'soft wave wash']),
'stoff_rascheln': ('Stoff, Tuch oder Decke raschelt kurz. Nah, leise, etwa 0,5 s.', ['cloth rustle', 'clothing movement foley', 'fabric rustle short']),
'baby_gluckst': ('Ein Baby gluckst leise. Zufrieden, kein Schreien. Nah.', ['baby coo', 'baby cooing soft', 'infant happy sound']),
'stoff_tupfer': ('Eine Hand sinkt auf eine Decke: ein weicher Stoff-Tupfer. Sehr leise.', ['soft cloth pat', 'hand on blanket', 'soft fabric thud']),
'blueten_ton': ('Effektton: ein einzelner heller, weicher Ton, wie Kalimba oder Glockenspiel. Für die fallende rote Blüte.', ['kalimba single note', 'soft chime gentle', 'glockenspiel single note']),
'tuch_baby_laut': ('Tuch raschelt, dazu ein kurzer Baby-Laut. Nah, leise.', ['baby short sound', 'cloth rustle soft', 'baby coo short']),
'schritte_schwer_erde': ('Schwere Schritte eines großen Mannes auf einem Erdpfad, drei Schritte. Draußen.', ['heavy footsteps dirt', 'boots on dirt path', 'slow heavy steps']),
'raeuber_schrecken': ('Mehrere raue Stimmen schrecken durcheinander auf, ohne verständliche Wörter. Draußen, etwa 1 s.', ['crowd startled gasp', 'men surprised shout', 'group gasp short']),
'kinderschritte_laub': ('Schnelle Kinderschritte durch Laub. Leichte Füße, Waldboden. Auch für zwei Kinder.', ['child running leaves', 'small footsteps forest', 'running through leaves']),
'kraehen_auffliegen': ('Krähen fliegen auf: Flügelschlagen und Krächzen. Mittlere Entfernung.', ['crows taking off', 'crow caw wings flapping', 'birds flock fly away']),
'kopf_taetscheln': ('Eine große Hand tätschelt weich einen Kopf mit Haaren. Freundlich, kein Schlag.', ['head pat soft', 'soft pat hair', 'gentle hand pat']),
'windboe_brandung': ('Eine Windbö, die Brandung schlägt einmal lauter an die Klippe. Etwa 1,5 s.', ['wind gust coast', 'single wave crash cliff', 'gust of wind short']),
'moewe_fern': ('Eine einzelne Möwe ruft fern.', ['seagull call distant', 'single seagull cry', 'gull far away']),
'ast_knarrt_blaetter': ('Ein Ast knarrt unter Gewicht, Blätter rascheln. Nah.', ['tree branch creak', 'leaves rustle branch', 'wood creak tree']),
'kinderschritte_muenzen': ('Zwei Paar schnelle Kinderschritte, dazu klimpern Münzen in den Taschen.', ['coins jingle pocket running', 'kids running footsteps', 'coins jingling steps']),
'muenzen_holz': ('Münzen klimpern in den Händen und fallen in hohles Holz.', ['coins drop on wood', 'coins clinking pile', 'coins falling wooden box']),
'kiste_deckel_zu': ('Der Deckel einer Holzkiste klappt zu. Kurz, hölzern.', ['wooden chest close', 'wood box lid shut', 'treasure chest close']),
'fuesse_aufsetzen_erde': ('Kleine Füße setzen sanft auf der Erde auf. Ein Kind wird abgesetzt.', ['small feet land dirt', 'soft landing footsteps', 'child jump land soft']),
'kinderschritte_erde_weg': ('Kinderschritte entfernen sich auf Erde, drei Schritte.', ['child footsteps dirt', 'footsteps walking away', 'small steps ground']),
'stoff_wischt': ('Stoff wischt über eine Wange. Kurz, leise.', ['cloth wipe', 'sleeve wipe face', 'fabric rub short']),
'seilbruecke_schritte': ('Eine Seilbrücke knarrt, Bretter klappern unter schnellen Schritten. Über einer Schlucht.', ['rope bridge creak', 'wooden bridge footsteps', 'planks rattle steps']),
'blaetterwirbel': ('Effektton: ein Windhauch mit wirbelndem Laub. Etwa 1 s.', ['leaves swirl wind', 'autumn leaves gust', 'leaf rustle whoosh']),
'maenner_murmeln_drohend': ('Tiefe Männerstimmen murmeln drohend, ohne Wörter, dazu Stiefel auf Holz. Innen, dumpf. Keine Schläge, kein Laut eines Kindes.', ['men murmur low', 'threatening male mumbling', 'boots on wood floor']),
'holzwand_bricht': ('Holzbretter brechen. Kurz, trocken, Splitter fallen.', ['wood planks break', 'wooden wall smash', 'wood crack splinter']),
'rohr_trifft_holz': ('Ein Eisenrohr trifft Holz, dann rieselt Staub. Rohr auf Holz, nie auf einen Körper.', ['metal pipe hit wood', 'pipe impact wood', 'debris dust fall']),
'schniefen_kind': ('Ein Kind schnieft einmal, leise. Erleichterung, kein Wimmern.', ['child sniffle', 'kid sniff once', 'sniffle short']),
'stroh_knistert': ('Stroh knistert leise: Eine Hand liegt auf einem Strohhut, oder der Hut hebt sich.', ['straw rustle', 'straw hat handling', 'dry straw crackle']),
'flasche_abstellen': ('Eine Tonflasche wird auf einen Holzstumpf gestellt. Kurz, dumpf.', ['bottle set on wood', 'ceramic bottle put down', 'clay jug set down']),
'schalen_drei_aufstellen': ('Drei kleine Schalen aus Keramik klacken nacheinander auf Holz.', ['small bowls on wood', 'ceramic cups put down', 'three cups place table']),
'sake_eingiessen': ('Sake wird in eine kleine Schale eingegossen. Nah, etwa 1,5 s.', ['pouring sake', 'pour liquid small cup', 'pouring drink cup']),
'schalen_anstossen': ('Drei Schalen aus Keramik klacken aneinander. Hell, kurz. Faden „Drei Schalen“.', ['ceramic cups clink', 'sake cup clink', 'cups toast clink']),
'schale_abstellen': ('Eine kleine Schale aus Keramik wird abgestellt: ein leises Klacken auf Holz oder Stein. Faden „Drei Schalen“.', ['small bowl set down', 'ceramic cup put down', 'cup place on stone']),
'schritte_lederschuhe_schutt': ('Feste Schritte in Lederschuhen auf Schutt, zwei Schritte.', ['dress shoes on gravel', 'leather shoes rubble steps', 'two footsteps debris']),
'stoff_packen': ('Stoff wird gepackt, ein Ruck. Eine Hand greift einen Ärmel. Kein Schmerzlaut.', ['fabric grab', 'cloth grab tug', 'clothing grab foley']),
'ruf_junge_kurz': ('Ein Junge ruft kurz, ohne Wort. Erschrocken, kein Schmerz.', ['boy shout short', 'kid yell hey', 'young boy call out']),
'flammen_auflodern': ('Flammen lodern auf. Großes Feuer, mittlere Nähe, etwa 1 s.', ['fire flare up', 'flames burst roar', 'fire whoosh ignite large']),
'fuss_fest_schutt': ('Ein Fuß setzt fest auf Schutt auf. Ein Schritt, kurz.', ['single footstep gravel', 'foot stomp rubble', 'step on debris']),
'schrei_wut_junge': ('Ein Junge schreit vor Wut. Kein Schmerz, etwa 1 s.', ['boy angry scream', 'kid rage yell', 'young male battle cry']),
'druckwelle': ('Effektton einer Druckwelle: tiefer Stoß, die Luft dehnt sich in Ringen aus. Etwa 1 s.', ['shockwave deep whoosh', 'low impact boom', 'energy blast wave']),
'koerper_sacken_saebel': ('Vier Körper sacken dumpf auf Schutt, ein Säbel klirrt zu Boden. Ohne Schreie.', ['bodies collapse ground', 'body fall thud', 'sword drop clang']),
'druckwelle_nachklang': ('Nachklang der Druckwelle: ein leises, hohes Sirren, das verklingt.', ['high ringing fade', 'ear ringing soft', 'tinnitus tone fade']),
'schritte_schwer_griff': ('Schwere Schritte auf Erde, dann ein Griff in Stoff.', ['heavy footsteps dirt', 'fabric grab', 'boots approach grab']),
'boot_klein_knarrt': ('Ein kleines Holzboot liegt im Wasser: Holz knarrt, Wasser plätschert am Rumpf. Nah.', ['small boat creak', 'rowboat water lapping', 'wooden boat rocking']),
'flagge_flattert': ('Eine Flagge flattert im Wind. Nah, etwa 1 s.', ['flag flapping wind', 'cloth flapping', 'flag flutter close']),
'kanonenschuss_fern': ('Ein einzelner Kanonenschuss, dumpf, mit Abstand über dem Wasser.', ['distant cannon shot', 'cannon fire far', 'single cannon boom']),
'schiff_gross_knarren': ('Ein großes Schiff: schweres Knarren, die Bugwelle rauscht.', ['large ship creak', 'ship hull groan', 'bow wave wash']),
'wasserfontaene': ('Wasser bricht hoch und fällt als Regen zurück. Große Fontäne. Kein Schrei, kein Körper im Wasser.', ['water explosion splash', 'geyser burst', 'huge splash water falling']),
'papier_knistert': ('Festes Papier knistert in der Hand: ein Brief. Nah, leise.', ['paper rustle', 'letter paper handling', 'paper crinkle hand']),
'weinen_kind_gedaempft': ('Ein Kind weint, gedämpft durch einen Hut. Trauer, kein Schmerz. Etwa 2 s.', ['child crying muffled', 'kid sobbing soft', 'boy crying quiet']),
'schritte_gras': ('Zwei Schritte im Gras.', ['footsteps grass', 'two steps grass', 'walking on grass short']),
'boot_klein_faehrt': ('Ein kleines Boot fährt hinaus: Holz knarrt, der Bug schneidet durchs Wasser.', ['small boat moving water', 'boat bow cutting water', 'wooden boat sailing']),
'rufe_ufer_fern': ('Rufe vom Ufer, fern, ohne Wörter. Ein Kind und eine Frau.', ['distant shouting shore', 'people calling far', 'far voices beach']),
'wind_welle_bug': ('Der Wind frischt auf, eine Welle schlägt an den Bug eines kleinen Boots.', ['wave hit boat bow', 'wind picks up sea', 'wave slap hull']),
'bugwelle_planke': ('Die Bugwelle rauscht, eine Planke knarrt unter einem Schritt.', ['bow wave wash', 'deck plank creak step', 'ship wood creak footstep']),
'crew_jubel_klein': ('Eine kleine Crew jubelt kurz. Zwei bis drei Männerstimmen, draußen auf See.', ['small group cheer', 'few men cheering', 'pirate crew cheer']),
'frucht_biss': ('Ein knackiger Biss in eine Frucht. Nah.', ['apple bite crunch', 'fruit bite juicy', 'crunchy bite']),
'feuer_zuendet': ('Feuer zündet: ein „Wumpf“, die Flamme springt an. Kurz.', ['fire ignite whoosh', 'flame burst short', 'gas ignite poof']),
'saebel_durch_flamme': ('Ein Säbel zischt durch die Luft und fährt durch Flammen: Fauchen statt Treffer. Kein Schnitt in einen Körper.', ['sword swing whoosh', 'blade through fire', 'sword swish flame']),
'feuerstoss': ('Feuerstoß: großes Fauchen, eine Feuersäule. Etwa 1,5 s.', ['fire whoosh large', 'flamethrower burst', 'fireball whoosh']),
'explosion_fern_holz': ('Ferne Explosion, Holz kracht. Ein Schiff brennt in der Ferne.', ['distant explosion', 'wood crash explosion far', 'ship explosion distant']),
'feuer_prasselt_nah': ('Feuer prasselt nah, Funken knacken. Etwa 1 s.', ['fire crackling close', 'fire sparks crackle', 'burning wood close']),
'zeitung_aufschlagen': ('Eine Zeitung wird aufgeschlagen. Papier, nah.', ['newspaper unfold', 'newspaper open rustle', 'paper unfold']),
'papier_verbrennt': ('Papier fängt Feuer und knistert weg. Ein Brief verbrennt in der Hand.', ['paper burning crackle', 'paper catch fire', 'burning paper short']),
'fuss_fest_planke': ('Ein Fuß setzt fest auf eine Holzplanke. Ein Schritt.', ['single footstep wood', 'foot stomp deck', 'step wooden floor']),
'stoff_schwingt': ('Stoff schwingt kurz durch die Luft: Ein Arm im Ärmel bewegt sich schnell.', ['cloth swish', 'sleeve whoosh', 'fabric movement fast']),
'whitebeard_ton': ('Effektton: sehr tiefer, langer Ton wie ferner Donner unter dem Meer. Tiefer und rauer als roger_ton. Etwa 2 s.', ['deep sub rumble', 'low thunder rumble underwater', 'ominous low drone']),
'schritt_schwer_fels': ('Ein schwerer Schritt auf nassem Fels.', ['heavy step wet rock', 'footstep wet stone', 'heavy boot stone']),
'feuer_trifft_wasser': ('Ein Feuerstoß trifft auf einen Wasserschwall: Fauchen, Klatschen, Zischen, Dampf.', ['fire extinguish steam hiss', 'water splash impact', 'steam hiss burst']),
'knie_fels_keuchen': ('Zwei Knie setzen auf Fels auf, zwei Männer keuchen erschöpft.', ['knee drop stone', 'men panting exhausted', 'heavy breathing tired']),
'schritt_riese_beben': ('Ein sehr schwerer Schritt, der Boden bebt. Tief und dumpf.', ['giant footstep boom', 'heavy stomp rumble', 'ground shake thud']),
'druckwelle_gross': ('Große Druckwelle: tiefer Knall, die Luft reißt wie Glas. Größer als druckwelle. Lautester Ton von Akt 2.', ['massive shockwave boom', 'glass crack impact', 'deep explosion shock']),
'koerper_fels_geroell': ('Ein Körper landet dumpf auf Fels, Geröll rieselt. Kein Knochen-Ton.', ['body fall rock', 'rocks debris fall', 'body thud stone']),
'feuerwand_hoch': ('Eine Feuerwand schießt hoch: großes Fauchen, dann Prasseln.', ['fire wall whoosh', 'large fire burst roar', 'flames erupt crackle']),
'crew_flieht_rufe': ('Viele Schritte auf Fels, dazu Rufe einer fliehenden Crew, ohne Wörter.', ['men running shouting', 'crowd running away', 'group footsteps yelling']),
'whitebeard_lachen': ('Ein großer alter Mann lacht tief und breit. Etwa 1 s.', ['deep male laugh hearty', 'booming laugh', 'old man big laugh']),
'mantel_schwingt': ('Ein großer, schwerer Mantel schwingt. Ein Arm streckt sich aus.', ['cape swish', 'heavy coat movement', 'cloak cloth swoosh']),
'hand_planke_knarrt': ('Eine Hand stützt sich auf eine Planke, das Holz knarrt.', ['wood creak short', 'hand on wood floor', 'deck board creak']),
'schnarcher_abwehr': ('Ein tiefer Schnarcher, dann ein dumpfer Abwehr-Stoß. Komisch, kurz (0,7 s).', ['snore short deep', 'cartoon bonk hit', 'dull punch thud']),
'geschirr_blink_abwehr': ('Geschirr klappert, ein Messer blinkt mit einem hellen Blinkton, dann ein dumpfer Abwehr-Stoß. Kurz (0,7 s).', ['dishes clatter', 'blade shine ting', 'dull punch thud']),
'feuerstoss_abwehr': ('Ein Feuerstoß, dann ein dumpfer Abwehr-Stoß. Etwa 1 s.', ['fire whoosh short', 'fireball whoosh', 'dull punch thud']),
'luft_wusch_flug': ('Luft-Wusch: Ein Körper fliegt durch die Luft über die Reling.', ['body fly whoosh', 'cartoon whoosh throw', 'air swoosh pass']),
'platsch_gross': ('Ein großer Platsch: Ein Mensch fällt ins Meer.', ['big water splash', 'person fall into water', 'large splash sea']),
'crew_lacht': ('Eine Schiffs-Crew lacht. Mehrere Männer, warm, draußen.', ['men laughing group', 'crowd laugh male', 'pirates laughing']),
'netz_nass_hoch': ('Ein nasses Netz wird hochgezogen, Wasser tropft und rinnt.', ['wet net pull water', 'water dripping heavy', 'pull out of water']),
'holzschale_loeffel': ('Eine Holzschale wird gereicht, ein Holzlöffel klackt.', ['wooden bowl spoon', 'wood spoon clack', 'wooden bowl handling']),
'crew_stimmen_fern': ('Stimmen einer Crew an einem Feuer, fern, ohne Wörter. Ruhiger Hintergrund.', ['men talking distant', 'campfire chatter far', 'male walla quiet']),
'knie_planke': ('Ein Knie setzt auf Holzplanken auf.', ['knee drop wood', 'kneel thud wood', 'soft thud wooden floor']),
'segel_blaeht_taue': ('Ein großes Segel bläht sich voll, Taue spannen sich.', ['sail fill wind', 'ropes tighten creak', 'sail billow']),
'stiefel_viele_planken': ('Viele Stiefel treten auf Holzplanken heran.', ['many footsteps wood', 'boots on deck group', 'crowd footsteps wooden floor']),
'crew_jubel_kruege': ('Eine große Crew jubelt, Krüge stoßen an.', ['men cheering crowd', 'mugs clinking cheers', 'tavern cheer']),
'schulter_klopfen': ('Zwei feste Klopfer auf eine Schulter. Freundlich.', ['pat on shoulder', 'shoulder slap friendly', 'back pat twice']),
'reling_knarrt': ('Das Holz einer Reling knarrt unter zwei Fäusten. Nah, leise.', ['wood creak grip', 'wooden rail creak', 'wood stress creak']),
'schritte_planken_stopp': ('Zwei Schritte auf Holzplanken, sie stoppen.', ['footsteps wood stop', 'two steps wooden deck', 'boots on wood short']),
'wind_legt_sich': ('Der Wind legt sich, kurz ist es fast leer. Beschreibt eine Änderung der Atmo: Sie fällt dabei um 3 dB.', ['wind dying down', 'wind fade out', 'wind calm down']),
'atem_einziehen': ('Ein junger Mann zieht kurz die Luft ein. Schreck. Nah.', ['sharp inhale', 'gasp male short', 'quick breath in']),
'atem_zitternd_aus': ('Ein junger Mann atmet zitternd aus. Gerührt, nah.', ['shaky exhale', 'trembling breath out', 'male sigh emotional']),
'crew_am_feuer': ('Eine Crew am Feuer: Stimmen, Lachen, Krüge. Nah, warm.', ['tavern chatter laughter', 'men laughing mugs', 'campfire party voices']),
'lagerfeuer_nah': ('Ein Feuer knistert nah. Ruhig, etwa 2 s.', ['campfire crackle close', 'fire crackling soft', 'fireplace crackle']),
'faesser_rollen': ('Fässer rollen über Holzplanken und werden abgesetzt.', ['barrel rolling wood', 'wooden barrel set down', 'barrels roll deck']),
'kauen_schmatzen': ('Jemand kaut und schmatzt. Kuchen, nah.', ['chewing loud', 'eating smacking', 'mouth chewing food']),
'teach_lachen': ('Ein großer Mann lacht breit und kehlig. Freundlich, noch nicht böse. Etwa 1,2 s.', ['throaty male laugh', 'big man laugh', 'hearty guttural laugh']),
'dunkel_ton': ('Effektton: tiefes Summen oder Dröhnen mit leichtem Sog. Für die dunkle Frucht und die Finsternis.', ['dark drone suction', 'low rumble reverse', 'ominous sub drone']),
'tuer_knarrt_leise': ('Eine Holztür knarrt leise.', ['door creak soft', 'wooden door creak', 'slow door squeak']),
'schlag_dumpf_fern': ('Ein einziger dumpfer Schlag, leise und fern. Keine Klinge, kein Schrei, kein Körper, der fällt.', ['dull thud distant', 'muffled thump far', 'soft low impact']),
'frucht_rollt': ('Eine feste Frucht rollt über Holzplanken.', ['ball rolling wood', 'object roll wooden floor', 'fruit roll floor']),
'ruderschlaege': ('Zwei Ruderschläge im Wasser, sie werden leiser.', ['oars rowing water', 'rowing boat strokes', 'paddle splash']),
'rucksack_packen': ('Ein Rucksack wird gepackt: Stoff und Leder.', ['backpack packing', 'bag rustle leather', 'packing bag foley']),
'riemen_schnalle': ('Ein Riemen wird festgezogen, eine Schnalle klickt.', ['strap tighten', 'buckle click', 'belt buckle fasten']),
'schritt_schwer_mantel': ('Ein schwerer Schritt auf Planken, dazu schwingt ein Mantel.', ['heavy footstep wood', 'cape swish', 'heavy boot deck']),
'hand_auf_schulter': ('Eine große Hand legt sich schwer auf eine Schulter. Stoff, dumpf.', ['hand on shoulder', 'heavy pat cloth', 'hand grab shoulder']),
'windboe_tau': ('Eine Windbö, ein Tau knarrt. Auf dem Schiffsdeck.', ['wind gust short', 'rope creak ship', 'gust wind rigging']),
'stoffruck_schritte_planken': ('Ein Stoff-Ruck, dann zwei Schritte auf Planken. Eine Hand wird weggeschoben.', ['cloth tug', 'two footsteps wood', 'fabric jerk movement']),
'landung_boot': ('Landung in einem kleinen Boot: Holz dumpf, Wasser schwappt.', ['jump into boat', 'boat thud water slosh', 'land on wooden boat']),
'feuer_antrieb': ('Eine Flamme faucht gleichmäßig als Antrieb, dazu Gischt. Als Schleife.', ['gas burner roar loop', 'blowtorch steady flame', 'jet flame loop']),
'wind_mantel_flattert': ('Wind an einer Reling, ein großer Mantel flattert.', ['coat flapping wind', 'cape flutter wind', 'cloth flapping gust']),
'donner_fern': ('Ferner Donner rollt. In G01 derselbe Ton, näher und lauter.', ['distant thunder rumble', 'thunder rolling far', 'thunder rumble']),
'hut_flattert': ('Hut-Stoff flattert im Sturm, eine Hand hält ihn fest.', ['hat flapping wind', 'cloth flutter strong wind', 'fabric flap gust']),
'schritte_sand_stopp': ('Zwei Paar Schritte im Sand, sie stoppen.', ['footsteps sand', 'walking on sand stop', 'sand steps two people']),
'faust_an_faust': ('Faust an Faust: ein kurzes, festes Klatschen. Freundlich.', ['fist bump', 'hand clap single', 'fist hit palm']),
'crew_froehlich_kurz': ('Fröhliche Stimmen einer kleinen Gruppe, kurz, ohne Wörter. Männer und eine Frau.', ['small group happy voices', 'friends cheerful chatter', 'people excited greeting']),
'stoff_perlenkette': ('Stoff raschelt, eine Perlenkette klackt leise. Jemand verbeugt sich.', ['bead necklace rattle', 'cloth rustle bow', 'beads clack soft']),
'fuesse_scharren_sand': ('Füße scharren im Sand, Stoff raschelt.', ['feet shuffle sand', 'sand scuff footsteps', 'cloth rustle']),
'zettel_papier': ('Ein kleines Stück Papier: Es knistert zwischen den Fingern und wird in eine Hand gelegt. Sehr nah, leise.', ['small paper crinkle', 'paper note handling', 'paper soft touch']),
'zettel_ton': ('Effektton: ein einzelner heller, leiser Ton, wie eine kleine Glocke oder eine Spieluhr. Für den Zettel. In I03 brüchig, mit feinem Glimmen.', ['single soft chime', 'glass bell single', 'music box single note']),
'schritte_geroell_langsam': ('Langsame Schritte auf Geröll.', ['slow footsteps gravel', 'walking on rubble', 'footsteps debris slow']),
'truemmer_knirschen': ('Trümmer knirschen unter Gewicht. Ein schwerer Mann sitzt auf Schutt.', ['rubble crunch', 'debris shift weight', 'stones grinding']),
'feuerkugel_brausen': ('Eine große Feuerkugel: tiefes Brausen, das anschwillt. Kein greller Knall.', ['fireball roar rising', 'large fire roar swell', 'fire rumble build']),
'sog_gross_verschluckt': ('Großer Sog: Ein Brausen wird eingesaugt und verschluckt, es endet plötzlich.', ['reverse suction whoosh', 'black hole suck', 'vacuum implosion']),
'hut_faellt_flattern': ('Ein Hut fällt: ein leises Flattern von Filz.', ['hat falling flutter', 'cloth flutter soft', 'light fabric fall']),
'hut_boden_tupfer': ('Ein Hut berührt den Boden: ein leiser Filz-Tupfer. Kein Schlag.', ['hat drop ground', 'soft fabric drop', 'felt soft thud']),
'ketten_einrasten': ('Handschellen rasten ein: Eisen, zweimal Klack.', ['shackles lock clank', 'handcuffs click metal', 'iron cuffs close']),
'ketten_spannen': ('Schwere Ketten spannen sich mit einem Ruck und rasseln kurz.', ['chains pull tight', 'heavy chains rattle', 'chain tension clank']),
'ketten_schwer_rasseln': ('Schwerere Ketten rasseln daneben. Kerker, mit Hall.', ['heavy chains rattle', 'big chain drag', 'metal chain movement']),
'atem_tief_aus': ('Ein großer Mann atmet tief aus. Nah.', ['deep exhale male', 'heavy sigh man', 'long breath out']),
'schritte_stein_hall': ('Drei Schritte auf Stein mit Hall, sie stoppen. Gang im Kerker.', ['footsteps stone reverb', 'steps dungeon echo', 'boots on stone hall']),
'ketten_klirren_leise': ('Eine Kette klirrt einmal leise. Sehr kurz.', ['chain clink soft', 'small chain rattle', 'light chain jingle']),
'ketten_geruest_knarrt': ('Ketten klirren, das Holz eines Gerüsts knarrt.', ['chains rattle wood creak', 'wooden scaffold creak', 'chain clank wood']),
'lautsprecher_knacken': ('Lautsprecher: Knacken, kurzes Pfeifen, dann Hall über einem großen Platz. Ohne Wörter.', ['microphone feedback', 'pa speaker crackle', 'megaphone feedback squeal']),
'menge_raunt': ('Tausende raunen erschrocken. Sehr große Menge, draußen.', ['large crowd gasp', 'crowd shocked murmur', 'stadium crowd gasp']),
'piraten_jubel_marine_raunt': ('Sehr viele Piraten brüllen und jubeln, eine zweite Menge raunt. Draußen, weit.', ['army war cry', 'large crowd roar', 'battle cry crowd']),
'pfeifen_fall': ('Pfeifen im Fall, die Tonhöhe sinkt. Ein großes Schiff fällt vom Himmel.', ['falling whistle', 'bomb drop whistle', 'descending whistle fall']),
'aufschlag_schiff_eis': ('Aufschlag: Holz kracht auf Eis und Wasser, Gischt. Ohne Schreie.', ['ship crash wood', 'ice break splash', 'huge wood impact']),
'schrei_verzweifelt_ketten': ('Ein junger Mann schreit verzweifelt, dazu rasseln Ketten. Kein Schmerz.', ['man desperate scream', 'male yell anguish', 'chains rattle']),
'klingen_rufe_nah': ('Klingen klirren nah, Rufe von Kämpfern, ohne Wörter. Keine Schmerzschreie.', ['sword fight clash', 'swords clanging shouts', 'battle close combat']),
'koerper_ruestung_fallen': ('Rüstungen und Körper fallen dumpf. Ohne Schmerzschreie.', ['armor fall thud', 'bodies collapse dirt', 'body fall armor']),
'ketten_atem_stockend': ('Ketten klirren leise, ein junger Mann atmet stockend. Die Schlacht dahinter klingt dumpf wie durch Watte.', ['shaky breathing male', 'sobbing breath quiet', 'chain clink soft']),
'mann_schluchzer': ('Ein junger Mann schluchzt einmal auf, danach ein Schniefen. Nah, trocken.', ['man sob short', 'choked sob', 'male sniffle']),
'brueder_lachen': ('Zwei junge Männer lachen erleichtert und herzlich auf. Kurz, nah.', ['two men laugh short', 'relieved laughter', 'hearty laugh']),
'ruffy_schluchzt': ('Ein junger Mann schluchzt leise, zitternder Atem, Schniefen. Nah.', ['young man sobbing quiet', 'crying sniffle male', 'shaky breath sob']),
'dunkles_grollen': ('Tiefes, dunkles Grollen, schwillt langsam an, bedrohlich, keine Melodie.', ['low rumble', 'dark drone', 'ominous rumble']),
'herzrasen': ('Lauter, tiefer Herzschlag, wird immer schneller. Nah, trocken.', ['fast heartbeat', 'heart beating fear', 'racing heartbeat']),
'schluessel_schloss': ('Ein Schlüssel dreht im Schloss, ein Klick.', ['key turn lock', 'unlock click metal', 'padlock open']),
'ketten_fallen': ('Ketten fallen schwer auf Holz und rasseln aus. Der hellste Ketten-Ton im Film.', ['chains drop on wood', 'heavy chain fall', 'chains hit floor']),
'schritte_stein_schnell': ('Schnelle Schritte auf Stein, nah. Rennen. Auch für zwei Läufer.', ['running footsteps stone', 'fast footsteps concrete', 'running on pavement']),
'gummi_schnalzt': ('Gummi dehnt sich und schnalzt zurück.', ['rubber stretch snap', 'elastic stretch', 'rubber band snap']),
'piraten_rufe_schiffe': ('Rufe von Piraten von den Schiffen, ohne Wörter, dazu Wellen am Rumpf.', ['men shouting distant', 'sailors calling ship', 'crowd calling far']),
'magma_blubbert': ('Glut zischt, Magma blubbert. Nah, heiß.', ['lava bubbling', 'magma hiss sizzle', 'molten rock']),
'schritt_rutscht_kies': ('Ein letzter Schritt rutscht kurz auf Kies und stoppt.', ['foot skid gravel', 'shoe slide stop', 'gravel scuff short']),
'knie_schutt': ('Zwei Knie setzen leise auf Schutt auf. Erschöpfung, kein Sturz.', ['kneel on gravel', 'knee drop rubble', 'soft impact debris']),
'glut_schwillt_an': ('Glut schwillt an: Zischen und ein tiefes Grollen bauen sich auf. Nur das Ausholen, der Ton bricht ab.', ['lava rumble build', 'magma rising hiss', 'fire rumble riser']),
'schlag_dumpf_wasser': ('Ein einziger dumpfer, tiefer Schlag, leise, wie durch Wasser gehört. Kein Zischen, kein Reißen, kein Schrei.', ['muffled low thud', 'underwater thump', 'deep soft impact']),
'fuss_gibt_nach_schutt': ('Ein Fuß gibt im Schutt leise nach. Kein Aufprall.', ['foot slip gravel soft', 'rubble shift step', 'soft gravel crunch']),
'stoff_an_stoff': ('Stoff an Stoff, weich. Zwei Menschen halten sich. Kein Aufprall.', ['cloth hug rustle', 'soft fabric rub', 'clothing embrace foley']),
'zettel_brennt': ('Ein kleiner Zettel fängt Feuer: feines Knistern.', ['paper burning quiet', 'small paper burn', 'paper crackle soft']),
'zettel_zerfaellt': ('Papier zerfällt zu Asche, dazu verklingt der helle Zettel-Ton.', ['paper crumble ash', 'ash crumble soft', 'chime fade out']),
'atemzuege_ruhig': ('Zwei ruhige Atemzüge eines jungen Mannes. Kein Röcheln, kein Husten.', ['calm breathing male', 'slow breaths quiet', 'two soft breaths']),
'stoff_sinkt_weich': ('Eine Hand rutscht von einer Schulter, Stoff sinkt weich zur Seite. Kein Aufprall.', ['cloth slide soft', 'soft fabric fall', 'hand slip cloth']),
'glocke_fern': ('Eine Glocke schlägt einmal, fern, mit langem Ausklang.', ['distant bell toll', 'church bell single', 'bell ring far']),
'publikum_braust_auf': ('Ein großes Publikum braust kurz auf, ohne verständliche Wörter. Arena, mit Hall.', ['crowd cheer swell', 'stadium roar short', 'audience cheer burst']),
'windhauch_blaetter': ('Ein Windhauch streicht über einen Hut, Blätter rascheln.', ['gentle breeze leaves', 'soft wind rustle', 'light wind tree leaves']),
}

# ---------------------------------------------------------------------------------------------
# 3. MUSIK_ZUSATZ: je Zeile der Musik-Tabellen (Schluessel = Spalte "Szenen") das, was die Tabelle
#    nicht als eigenes Feld hat. tempo: Wort. bpm: Vorschlag (die Tonliste nennt keine Zahl).
#    quelle: 'tonliste' = das Tempo-Wort steht in der Tabelle, 'abgeleitet' = aus der Stimmung geschlossen.
#    marken: Stellen im Hinweis, die an einem Wort haengen ("Satz Wort|Text", Wort "-" = Satzanfang).
# ---------------------------------------------------------------------------------------------
MUSIK_ZUSATZ = {
'A01–A03': dict(instrumente=['gezupfte Gitarre', 'leise Handtrommel', 'warme Streicher (ab A02)'], tempo='mittel, locker', bpm=[96, 108], quelle='abgeleitet', motive=['frage_motiv'],
    marken=['1 -|Das Frage-Motiv beginnt bei Sekunde 0 mit seinem ersten Ton. Kein Vorspiel.', '6 -|Ab A02 warme Streicher darunter.']),
'B01–B04': dict(instrumente=['Gitarre', 'Flöte', 'Hand-Percussion'], tempo='mittel bis lebhaft', bpm=[104, 116], quelle='abgeleitet', motive=['frage_motiv'],
    marken=['15 -|B02 (Klippe): nur Gitarre mit dem Frage-Motiv.', '18 -|Ab B03 wieder Gitarre, Flöte, Hand-Percussion.']),
'B05': dict(instrumente=['tiefer gehaltener Ton', 'Klavier (ab S27)'], tempo='frei, dann langsam', bpm=[60, 72], quelle='abgeleitet', motive=['bruder_motiv'],
    marken=['24 -|Alles fällt auf den gehaltenen Ton.', '27 -|Ab S27 Klavier.', '28 Bruder|Das Bruder-Motiv setzt ein.']),
'C01–C02': dict(instrumente=['Klavier', 'Gitarre', 'leise Streicher'], tempo='ruhig', bpm=[72, 84], quelle='abgeleitet', motive=['bruder_motiv'],
    marken=['29 -|Bruder-Motiv ausgebreitet.', '32 zurück|Es kippt nach Moll.']),
'C03–C05': dict(instrumente=['tiefe Streicher', 'dunkle Trommel (in C03)', 'Klavier (in C05)'], tempo='langsam', bpm=[60, 72], quelle='abgeleitet', motive=['bruder_motiv'],
    marken=['38 tot|Es bleibt nur ein gehaltener Ton.', '39 -|C05: das Bruder-Motiv langsam am Klavier.']),
'C06': dict(instrumente=['Gitarre', 'Streicher', 'Horn'], tempo='mittel, breit', bpm=[92, 104], quelle='abgeleitet', motive=['frage_motiv'],
    marken=['43 -|Das Frage-Motiv in Dur, breiter.', '44 Namen|Die Musik steigt.', '44 Vaters|Nach „Vaters“ ein offener Akkord, der nicht auflöst. Er steht in der Pause nach S44 und klingt in 0,4 s aus.']),
'D01–D03': dict(instrumente=['Hörner', 'Streicher', 'Trommeln mit treibendem Puls'], tempo='schnell, treibend', bpm=[126, 140], quelle='tonliste', motive=[],
    marken=['45 -|Neues Stück ab D01.', '47 Faust|Stärkster Schlag.']),
'D04': dict(instrumente=['Pauken', 'tiefe Streicher'], tempo='langsam, schwer', bpm=[60, 72], quelle='abgeleitet', motive=['vater_motiv'],
    marken=['56 Schlag|Der Puls bricht ab.', '58 Hand|Das Vater-Motiv setzt ein.']),
'E01': dict(instrumente=['gezupfte Streicher', 'leichte Percussion'], tempo='lebhaft, leicht', bpm=[112, 124], quelle='abgeleitet', motive=[],
    marken=['62 Schlaf|Kleiner Tusch (Angriff 1).', '62 Essen|Kleiner Tusch (Angriff 2).', '62 Feuer|Kleiner Tusch (Angriff 3).']),
'E02': dict(instrumente=['Gitarre', 'leises Akkordeon'], tempo='ruhig', bpm=[66, 78], quelle='tonliste', motive=[], marken=[]),
'E03': dict(instrumente=['Horn', 'Streicher'], tempo='getragen', bpm=[72, 84], quelle='abgeleitet', motive=['vater_motiv'],
    marken=['68 Zeichen|Das Vater-Motiv groß.']),
'E04': dict(instrumente=['Streicher', 'Klavier'], tempo='ruhig', bpm=[66, 78], quelle='abgeleitet', motive=['vater_motiv'],
    marken=['72 lacht|Das Vater-Motiv ruhig ab hier.', '75 Familie|Wärmster Punkt des Films.']),
'F01': dict(instrumente=['gezupfte Streicher', 'leichte Percussion', 'tiefer Liegeton'], tempo='lebhaft, leicht', bpm=[112, 124], quelle='abgeleitet', motive=[],
    marken=['76 -|Wie E01, dazu ein tiefer Liegeton. Er kündigt Teach an.']),
'F02': dict(instrumente=['tiefe Streicher', 'Cello'], tempo='langsam', bpm=[54, 66], quelle='abgeleitet', motive=[],
    marken=['78 -|Dunkel ab Szenenbeginn. Kein Schlagzeug.', '80 tötet|Nur noch ein Liegeton.']),
'F03': dict(instrumente=['tiefe Streicher mit langsamem Puls'], tempo='langsam', bpm=[60, 72], quelle='tonliste', motive=['vater_motiv'],
    marken=['82 fest|Das Vater-Motiv in Moll.']),
'F04': dict(instrumente=['Streicher', 'dunkle Trommel'], tempo='schnell, treibend', bpm=[120, 132], quelle='tonliste', motive=[],
    marken=['86 -|Steigert sich bis S88.', '88 zerstört|Die Musik fällt auf einen einzelnen tiefen Ton. Er steht in der Pause nach S88 und klingt in 0,4 s aus.']),
'G01': dict(instrumente=['Streicher', 'Trommel'], tempo='schnell, treibend', bpm=[126, 138], quelle='tonliste', motive=[],
    marken=['89 -|Neues Stück ab G01.']),
'G02': dict(instrumente=['Klavier', 'Gitarre'], tempo='ruhig', bpm=[76, 88], quelle='abgeleitet', motive=['bruder_motiv'],
    marken=['90 -|Bruder-Motiv.', '95 Zettel|Ein offener Ton.']),
'G03': dict(instrumente=['tiefe Bläser', 'tiefe Streicher'], tempo='langsam, schwer', bpm=[56, 68], quelle='abgeleitet', motive=[],
    marken=['96 -|Steigt bis S100.', '100 alles|Die Musik bricht bis auf einen sehr leisen Liegeton ab.']),
'H01': dict(instrumente=['tiefes Dröhnen', 'einzelne Klaviertöne'], tempo='frei, ohne Puls', bpm=None, quelle='abgeleitet', motive=[], marken=[]),
'H02': dict(instrumente=['tiefe Streicher', 'leise Marschtrommel'], tempo='langsam, Marsch', bpm=[66, 76], quelle='abgeleitet', motive=[],
    marken=['109 Mutter|Kurz warm.']),
'H03': dict(instrumente=['Blech', 'Chor ohne Wörter', 'Pauken'], tempo='mittel, breit', bpm=[84, 96], quelle='abgeleitet', motive=['vater_motiv'],
    marken=['110 taucht|Vater-Motiv. Stärkster Musik-Moment des Films.']),
'H04': dict(instrumente=['Streicher allein', 'eine Geige (bei S115)'], tempo='langsam', bpm=[60, 72], quelle='abgeleitet', motive=[],
    marken=['115 weinst|Fast nur eine Geige.', '116 leben|Sie steigt.']),
'I01': dict(instrumente=['volles Orchester'], tempo='schnell', bpm=[132, 144], quelle='tonliste', motive=['bruder_motiv'],
    marken=['118 Seite|Das Bruder-Motiv groß.']),
'I02': dict(instrumente=['Orchester mit dünner werdendem Puls', 'Liegeton (ab S122)'], tempo='schnell, der Puls wird dünner', bpm=[132, 144], quelle='abgeleitet', motive=[],
    marken=['122 stehen|Das Schlagzeug stoppt. Es bleibt ein Liegeton.']),
'I03': dict(instrumente=['Liegeton', 'ein einzelnes Klavier (ab S125)'], tempo='frei, ohne Puls', bpm=None, quelle='abgeleitet', motive=['bruder_motiv'],
    marken=['123 -|S123 bis S124: nur der Liegeton, er wird leiser.', '125 dazwischen|Der Liegeton endet hart, zusammen mit dem dumpfen Schlag. Danach nur ein einzelnes Klavier: einzelne lange Töne, sehr leise, Bruchstücke des Bruder-Motivs.']),
'I04': dict(instrumente=['dasselbe Klavier allein'], tempo='frei, ohne Puls', bpm=None, quelle='abgeleitet', motive=['bruder_motiv'],
    marken=['128 -|Noch weniger Töne.', '129 -|Unter Aces Zeile kein neuer Einsatz.', '130 Lächeln|Ein letzter Ton, dann nur noch die ferne Glocke.']),
'I05': dict(instrumente=['Klavier allein'], tempo='ruhig', bpm=[66, 76], quelle='abgeleitet', motive=['bruder_motiv'],
    marken=['131 Sabo|Das Klavier spielt das Bruder-Motiv zum ersten Mal wieder ganz, leise.']),
'I06': dict(instrumente=['Klavier', 'leise Streicher'], tempo='ruhig', bpm=[66, 76], quelle='tonliste', motive=['bruder_motiv'],
    marken=['132 -|Bruder-Motiv zur Botschaft.', '132 liebt|Höhepunkt.']),
'I07': dict(instrumente=['gezupfte Gitarre', 'leise Handtrommel'], tempo='wie A01 (gleiches Tempo, gleiche Tonart)', bpm=[96, 108], quelle='tonliste', motive=['frage_motiv'],
    marken=['133 -|Das Frage-Motiv wie in A01. Sein letzter Ton ist der erste Ton von A01.', '133 stellte|Danach Nachlauf: Die Musik hält den Schlusston, kein neuer Ton.']),
}
MOTIV_ID = {'Frage-Motiv': 'frage_motiv', 'Bruder-Motiv': 'bruder_motiv', 'Vater-Motiv': 'vater_motiv'}

# Feste Werte aus Heft 03, Abschnitt 10.3, und aus der Tonliste (Abschnitt a).
MISCHUNG = {
    'format': 'Stereo, 48 kHz, 24 bit, genau so lang wie der Film',
    'ziel_lufs': -14, 'spitze_dbfs_max': -1, 'blende_min_ms': 30,
    'lautstaerke_db': 'Abstand zur Stimme, vor der Absenkung beim Sprechen',
    'absenkung_beim_sprechen_db': {'atmo': -5, 'ereignis': -3, 'figur': -3, 'uebergang': -3},
    'absenkung_hinweis': 'Heft 03 nennt nur Raumtöne (−5 dB) und Ereignisse (−3 dB). figur und uebergang zählen hier als Ereignis.',
    'geraeusche_summe_max_db': -6,
    'ausklang_ueber_szenengrenze_s': 0.4,
    'uebergang_vor_grenze_s': 0.45,
    'fluestersaetze': [12, 17, 38, 42, 95],
    'fluestersaetze_regel': 'Dort liegt kein lauter Ton, die Musik bleibt am unteren Rand.',
    'teile': [{'teil': 1, 'von_satz': 1, 'bis_satz': 44}, {'teil': 2, 'von_satz': 45, 'bis_satz': 88}, {'teil': 3, 'von_satz': 89, 'bis_satz': 133}],
}
ART = {'Atmo': 'atmo', 'Effekt': 'ereignis', 'Übergang': 'uebergang', 'Stimme der Menge': 'figur'}
PEGEL_BEREICH = {'Atmo': (-32, -26), 'Effekt': (-28, -10), 'Übergang': (-26, -20), 'Stimme der Menge': (-26, -16)}

fehler, hinweise = [], []
def F(text): fehler.append(text)
def H(text): hinweise.append(text)

# ---------------------------------------------------------------------------------------------
# Zeiten und Woerter (gleiche Logik wie motor/zeit.js)
# ---------------------------------------------------------------------------------------------
def nur_wort(w):
    return re.sub(r'[^a-z0-9äöüß]', '', str(w).lower())

def lade_zeiten():
    z = json.loads(ZEITEN.read_text(encoding='utf8'))
    nach_nr = {}
    for s in z['saetze']:
        ws = s.get('woerter') or []
        # Wortzeiten relativ zum Satz? Dann in Filmzeit umrechnen (wie setzeZeiten in zeit.js).
        if ws and s['start'] > 0.5 and max(w['e'] for w in ws) <= s['ende'] - s['start'] + 0.05:
            ws = [dict(w, s=w['s'] + s['start'], e=w['e'] + s['start']) for w in ws]
        nach_nr[s['nr']] = dict(s, woerter=ws)
    dauer = z.get('dauer') or (z['saetze'][-1]['ende'] if z['saetze'] else 0)
    return z, nach_nr, dauer

def wort_suche(satz, wort):
    """Wie wortInfo: erstes Wort, das mit dem Ziel beginnt. Gibt (stelle, genau, vorkommen) zurueck.
    stelle = Platz des gemeinten Worts (das erste, das genau passt, sonst das erste mit diesem Anfang).
    vorkommen = die Zahl n, mit der wortInfo(satz, wort, n) genau dieses Wort trifft."""
    ziel, ws = nur_wort(wort), [nur_wort(w['w']) for w in satz['woerter']]
    anfang = [i for i, w in enumerate(ws) if w.startswith(ziel)]
    if not anfang:
        return None, False, 1
    genau = [i for i in anfang if ws[i] == ziel]
    stelle = genau[0] if genau else anfang[0]
    return stelle, bool(genau), anfang.index(stelle) + 1

def satz_start(nach_nr, dauer, nr):
    return nach_nr[nr]['start'] if nr in nach_nr else dauer      # nach dem letzten Satz: Filmende

def zeit_von(nach_nr, dauer, satz, wort, vorkommen=1):
    s = nach_nr[satz]
    if wort is None:
        return s['start']
    k = 0
    for w in s['woerter']:
        if nur_wort(w['w']).startswith(nur_wort(wort)):
            k += 1
            if k == vorkommen:
                return w['s']
    return s['start']

# ---------------------------------------------------------------------------------------------
# Tonliste lesen
# ---------------------------------------------------------------------------------------------
def zahl(text):
    return float(text.replace('−', '-').replace('–', '-').replace(',', '.').replace('+', ''))

def zellen(zeile):
    return [c.strip() for c in zeile.strip().strip('|').split('|')]

def lies_abschnitt_b(text):
    """Gibt (szenen, zeilen) zurueck. szenen: Liste von dicts. zeilen: Liste (szene, zellen, zeilennummer)."""
    szenen, zeilen, teil, szene, drin = [], [], None, None, False
    for nr, z in enumerate(text.split('\n'), 1):
        if z.startswith('## '):
            drin = z.startswith('## b)')
            continue
        if not drin:
            continue
        m = re.match(r'^### Teil (\d) ', z)
        if m:
            teil = int(m.group(1)); continue
        m = re.match(r'^#### ([A-I]\d\d) · S(?:ätze|atz) (\d+)(?:–(\d+))? · (.*)$', z)
        if m:
            rest = m.group(4)
            ein = re.search(r'Ein: ([^·]+)', rest)
            szene = {'szene': m.group(1), 'teil': teil, 'von_satz': int(m.group(2)), 'bis_satz': int(m.group(3) or m.group(2)),
                     'ort': rest.split(' · ')[0].strip(), 'ein': ein.group(1).strip() if ein else None,
                     'heikel': 'heikle Stelle' in rest}
            szenen.append(szene); continue
        if z.startswith('####'):
            F(f'Zeile {nr}: Szenen-Überschrift nicht lesbar: {z}')
        if z.startswith('|') and szene and re.match(r'^\|\s*\d+\s*\|', z):
            zeilen.append((szene, zellen(z), nr))
    return szenen, zeilen

def baue_eintraege(szenen, zeilen, nach_nr, dauer):
    namen = {}
    for sz, block in NAMEN.items():
        namen[sz] = []
        for l in block.strip().split('\n'):
            t = l.split()
            if len(t) not in (3, 4):
                F(f'NAMEN {sz}: Zeile nicht lesbar: {l}'); continue
            namen[sz].append((int(t[0]), t[1], t[2], t[3] if len(t) == 4 else None))
    eintraege, platz = [], {}
    for szene, c, znr in zeilen:
        sz = szene['szene']
        i = platz.get(sz, 0); platz[sz] = i + 1
        if len(c) != 7:
            F(f'{sz} Zeile {znr}: {len(c)} Spalten statt 7'); continue
        satz_t, wort_t, ton, art_t, dauer_t, pegel_t, bem = c
        satz = int(satz_t)
        wo = f'{sz} S{satz} „{wort_t}“ (Zeile {znr})'
        # --- Name ---
        sound_id, variante = None, None
        if i < len(namen.get(sz, [])):
            n_satz, n_wort, sound_id, variante = namen[sz][i]
            if n_satz != satz or n_wort != wort_t:
                F(f'{wo}: NAMEN nennt an dieser Stelle S{n_satz} „{n_wort}“. Tonliste und NAMEN passen nicht zusammen.')
        else:
            F(f'{wo}: kein Name in NAMEN')
        # --- Satz und Wort ---
        if not (szene['von_satz'] <= satz <= szene['bis_satz']):
            F(f'{wo}: Satz liegt nicht im Bereich der Szene ({szene["von_satz"]}–{szene["bis_satz"]})')
        wort, vorkommen = wort_t, 1
        s = nach_nr.get(satz)
        if not s:
            F(f'{wo}: Satz {satz} fehlt in zeiten.json')
        else:
            stelle, genau, vorkommen = wort_suche(s, wort_t)
            if stelle is None:
                F(f'{wo}: Wort steht nicht als Wortanfang im Satz „{s["text"]}“')
            else:
                if not genau:
                    H(f'{wo}: nur als Wortanfang gefunden („{s["woerter"][stelle]["w"]}“)')
                if vorkommen != 1:
                    H(f'{wo}: ein früheres Wort beginnt gleich. vorkommen = {vorkommen} gesetzt.')
                if stelle == 0:
                    wort, vorkommen = None, 1                    # erstes Wort des Satzes = Satzanfang
        # --- Art ---
        if art_t not in ART:
            F(f'{wo}: Art „{art_t}“ unbekannt'); continue
        art = 'figur' if 'Laut der Figur' in bem else ART[art_t]
        # --- Pegel ---
        try:
            pegel = zahl(pegel_t)
        except ValueError:
            F(f'{wo}: Pegel „{pegel_t}“ nicht lesbar'); continue
        if pegel > MISCHUNG['geraeusche_summe_max_db']:
            F(f'{wo}: Pegel {pegel} ist lauter als Stimme −6 dB')
        a, b = PEGEL_BEREICH[art_t]
        if not (a <= pegel <= b):
            H(f'{wo}: Pegel {pegel} liegt außerhalb der Stufen für {art_t} ({a} bis {b})')
        # --- Dauer, Schleife ---
        dauer_s, schleife, bis_satz, bis_wort = None, False, None, None
        m = re.match(r'^(\d+(?:,\d+)?) s$', dauer_t)
        if m:
            dauer_s = zahl(m.group(1))
        elif dauer_t.startswith('Schleife bis'):
            schleife = True
            m1 = re.match(r'^Schleife bis Ende S(\d+)$', dauer_t)
            m2 = re.match(r'^Schleife bis S(\d+) „(.+)“$', dauer_t)
            if m1:
                bis_satz = int(m1.group(1))
            elif m2:
                bis_satz, bis_wort = int(m2.group(1)), m2.group(2)
            elif dauer_t.startswith('Schleife bis Ende des Nachlaufs'):
                bis_satz = szene['bis_satz']                     # nach dem letzten Satz: bis zum Filmende
            else:
                F(f'{wo}: Dauer „{dauer_t}“ nicht lesbar')
            if bis_satz is not None:
                if not (satz <= bis_satz <= szene['bis_satz']):
                    F(f'{wo}: Schleife endet in S{bis_satz}, außerhalb der Szene')
                if bis_wort and bis_satz in nach_nr and wort_suche(nach_nr[bis_satz], bis_wort)[0] is None:
                    F(f'{wo}: End-Wort „{bis_wort}“ steht nicht in S{bis_satz}')
        else:
            F(f'{wo}: Dauer „{dauer_t}“ nicht lesbar')
        if art_t == 'Atmo' and not schleife:
            F(f'{wo}: Atmo ohne Schleife')
        # --- Versatz ---
        vs = re.findall(r'Versatz ([+−–-])\s?(\d+(?:,\d+)?) s', bem)
        versatz = 0.0
        if vs:
            versatz = zahl(vs[0][1]) * (1 if vs[0][0] == '+' else -1)
            if len({v for v in vs}) > 1:
                H(f'{wo}: mehrere Versatz-Werte in der Bemerkung, der erste gilt')
        if art_t == 'Übergang' and versatz != -MISCHUNG['uebergang_vor_grenze_s'] and 'Bei Sekunde 0' not in bem:
            H(f'{wo}: Übergang ohne Versatz −0,45 s')
        eintraege.append({
            'nr': len(eintraege) + 1, 'teil': szene['teil'], 'szene': sz, 'satz': satz, 'wort': wort, 'vorkommen': vorkommen,
            'versatz_s': versatz, 'sound_id': sound_id, 'art': art, 'lautstaerke_db': pegel, 'dauer_s': dauer_s,
            'schleife': schleife, 'bis_satz': bis_satz, 'was': ton, 'bemerkung': bem,
            # Zusatzfelder (stehen nicht im Format aus Heft 03):
            'art_tabelle': art_t, 'bis_wort': bis_wort, 'variante': variante,
            'atmo_wechsel': art_t == 'Effekt' and pegel == -28,
            'nur_langfilm': 'Nur im langen Film' in bem,
        })
    for sz, liste in namen.items():
        if platz.get(sz, 0) != len(liste):
            F(f'{sz}: NAMEN hat {len(liste)} Zeilen, die Tabelle hat {platz.get(sz, 0)}')
    return eintraege

# ---------------------------------------------------------------------------------------------
# Pruefungen ueber den ganzen Plan
# ---------------------------------------------------------------------------------------------
def pruefe_plan(text, szenen, zeilen, eintraege, nach_nr, dauer):
    # Szenen gegen den Bauplan
    bau = {}
    for z in BAUPLAN.read_text(encoding='utf8').split('\n'):
        m = re.match(r'^\| ([A-I]\d\d) \| (\d+)(?:–(\d+))? ·', z)
        if m:
            bau[m.group(1)] = (int(m.group(2)), int(m.group(3) or m.group(2)))
    ton = {s['szene']: (s['von_satz'], s['bis_satz']) for s in szenen}
    for sz in bau:
        if sz not in ton:
            F(f'{sz}: steht im Bauplan, fehlt in der Tonliste')
        elif bau[sz] != ton[sz]:
            F(f'{sz}: Sätze im Bauplan {bau[sz]}, in der Tonliste {ton[sz]}')
    for sz in ton:
        if sz not in bau:
            F(f'{sz}: steht in der Tonliste, fehlt im Bauplan')
    # Saetze lueckenlos, Teile passen
    erwartet = 1
    for s in szenen:
        if s['von_satz'] != erwartet:
            F(f'{s["szene"]}: beginnt bei S{s["von_satz"]}, erwartet S{erwartet}')
        erwartet = s['bis_satz'] + 1
        t = next(x['teil'] for x in MISCHUNG['teile'] if x['von_satz'] <= s['von_satz'] <= x['bis_satz'])
        if t != s['teil']:
            F(f'{s["szene"]}: steht unter Teil {s["teil"]}, die Sätze gehören zu Teil {t}')
    if erwartet - 1 != len(nach_nr):
        F(f'Die Szenen enden bei S{erwartet - 1}, zeiten.json hat {len(nach_nr)} Sätze')
    # Zahl je Szene: Tabellenzeilen (roh gezaehlt) gegen Eintraege
    roh, sz = {}, None
    for z in text.split('\n'):
        m = re.match(r'^#### ([A-I]\d\d) ', z)
        if m:
            sz = m.group(1)
        elif z.startswith('## c)'):
            sz = None
        elif sz and re.match(r'^\| *\d+ *\|', z):
            roh[sz] = roh.get(sz, 0) + 1
    je = {}
    for e in eintraege:
        je[e['szene']] = je.get(e['szene'], 0) + 1
    for s in szenen:
        k = s['szene']
        if roh.get(k, 0) != je.get(k, 0):
            F(f'{k}: {roh.get(k, 0)} Tabellenzeilen, aber {je.get(k, 0)} Einträge')
        if not any(e['szene'] == k and e['art'] == 'atmo' for e in eintraege):
            F(f'{k}: kein Raumton')
    m = re.search(r'(\d+) Töne, jede Satznummer', text)
    if m and int(m.group(1)) != len(eintraege):
        F(f'Die Tonliste nennt {m.group(1)} Töne, gelesen wurden {len(eintraege)}')
    # Reihenfolge der Saetze in der Szene
    for a, b in zip(eintraege, eintraege[1:]):
        if a['szene'] == b['szene'] and b['satz'] < a['satz']:
            H(f'{b["szene"]} Eintrag {b["nr"]}: Satz {b["satz"]} steht nach Satz {a["satz"]}')
    # Raumtoene ohne Luecke: je Szene vom Szenenbeginn bis zum Szenenende
    for s in szenen:
        k = s['szene']
        t = satz_start(nach_nr, dauer, s['von_satz'])
        ende_szene = satz_start(nach_nr, dauer, s['bis_satz'] + 1)
        for e in [e for e in eintraege if e['szene'] == k and e['art'] == 'atmo']:
            if e['satz'] not in nach_nr or e['bis_satz'] is None:
                continue
            von = zeit_von(nach_nr, dauer, e['satz'], e['wort'], e['vorkommen']) + e['versatz_s']
            bis = zeit_von(nach_nr, dauer, e['bis_satz'], e['bis_wort']) if e['bis_wort'] else satz_start(nach_nr, dauer, e['bis_satz'] + 1)
            if abs(von - t) > 0.011:
                F(f'{k} Eintrag {e["nr"]}: Raumton beginnt bei {von:.2f} s, der vorige endet bei {t:.2f} s (Lücke oder Überlappung)')
            if bis <= von:
                F(f'{k} Eintrag {e["nr"]}: Raumton endet vor seinem Beginn')
            t = bis
        if abs(t - ende_szene) > 0.011:
            F(f'{k}: Raumton endet bei {t:.2f} s, die Szene bei {ende_szene:.2f} s')
    # Namen und Beschreibungen
    benutzt = {e['sound_id'] for e in eintraege if e['sound_id']}
    for sid in sorted(benutzt):
        if not re.match(r'^[a-z0-9]+(_[a-z0-9]+)*$', sid):
            F(f'sound_id „{sid}“: nur Kleinbuchstaben, Ziffern und Unterstrich erlaubt')
        if sid not in TOENE:
            F(f'sound_id „{sid}“: keine Beschreibung in TOENE')
    for sid in TOENE:
        if sid not in benutzt:
            F(f'TOENE „{sid}“: wird in keinem Eintrag benutzt')
    for sid, (besch, suche) in TOENE.items():
        if not (2 <= len(suche) <= 3) or any(not (2 <= len(x.split()) <= 4) for x in suche):
            F(f'TOENE „{sid}“: 2 bis 3 Suchbegriffe aus je 2 bis 4 Wörtern nötig: {suche}')
        if len(besch) < 20:
            F(f'TOENE „{sid}“: Beschreibung zu kurz')

# ---------------------------------------------------------------------------------------------
# Bedarf: jeder sound_id genau einmal
# ---------------------------------------------------------------------------------------------
def baue_bedarf(eintraege, nach_nr, dauer):
    toene, reihenfolge = {}, []
    for e in eintraege:
        sid = e['sound_id']
        if sid not in toene:
            toene[sid] = []; reihenfolge.append(sid)
        toene[sid].append(e)
    aus = []
    for sid in reihenfolge:
        es = toene[sid]
        arten = [e['art'] for e in es]
        art = max(dict.fromkeys(arten), key=arten.count)         # haeufigste Art, bei Gleichstand die erste
        schleife = any(e['schleife'] for e in es)
        laengster = 0.0
        if schleife:
            for e in es:
                if not e['schleife'] or e['satz'] not in nach_nr:
                    continue
                von = zeit_von(nach_nr, dauer, e['satz'], e['wort'], e['vorkommen']) + e['versatz_s']
                bis = zeit_von(nach_nr, dauer, e['bis_satz'], e['bis_wort']) if e['bis_wort'] else satz_start(nach_nr, dauer, e['bis_satz'] + 1)
                laengster = max(laengster, bis - von)
            dauer_s = float(max(8, 2 * math.ceil(laengster / 2)))    # ein Durchgang: mindestens 8 s, sonst der laengste Einsatz
        else:
            dauer_s = max(e['dauer_s'] or 0 for e in es)
        besch, suche = TOENE.get(sid, ('', []))
        szenen = list(dict.fromkeys(e['szene'] for e in es))
        kennung = sorted({k for e in es for k in re.findall(r'W\d\d', e['bemerkung'])})
        eintrag = {'sound_id': sid, 'art': art, 'beschreibung_de': besch, 'suche_en': suche, 'dauer_s': dauer_s,
                   'schleife': schleife, 'anzahl_einsaetze': len(es), 'szenen': szenen,
                   # Zusatzfelder:
                   'kennung': kennung, 'varianten': sorted({e['variante'] for e in es if e['variante']}),
                   'weitere_arten': [a for a in dict.fromkeys(arten) if a != art],
                   'lautstaerke_db_von_bis': [min(e['lautstaerke_db'] for e in es), max(e['lautstaerke_db'] for e in es)]}
        if schleife:
            eintrag['laengster_einsatz_s'] = round(laengster, 2)
        aus.append(eintrag)
    return aus

# ---------------------------------------------------------------------------------------------
# Musik: Abschnitt c lesen und mit MUSIK_ZUSATZ verbinden
# ---------------------------------------------------------------------------------------------
def baue_musik(text, szenen, nach_nr, zeiten_stand):
    nach_szene = {s['szene']: s for s in szenen}
    folge = [s['szene'] for s in szenen]
    c = text.split('\n## c) ')[1].split('\n## d) ')[0]
    motive, akte, akt, enden = [], [], None, {}
    for z in c.split('\n'):
        m = re.match(r'^### Akt (\d) \((\w+) bis (\w+)\): (.+)$', z)
        if m:
            akt = {'akt': int(m.group(1)), 'teil': int(m.group(1)), 'von_szene': m.group(2), 'bis_szene': m.group(3),
                   'von_satz': nach_szene[m.group(2)]['von_satz'], 'bis_satz': nach_szene[m.group(3)]['bis_satz'],
                   'stimmung': m.group(4), 'zeilen': []}
            akte.append(akt); continue
        if z.startswith('### '):
            akt = None
        m = re.match(r'^\*\*Ende von Teil (\d) \(nach S(\d+)\):\*\* (.+)$', z)
        if m:
            enden[int(m.group(1))] = {'nach_satz': int(m.group(2)), 'text': m.group(3)}; continue
        if not z.startswith('|') or z.startswith('|---'):
            continue
        t = zellen(z)
        if t[0].startswith('**') and len(t) == 4:               # Tabelle der Motive
            name = re.sub(r'\*\*', '', t[0]).split(' (')[0]
            motive.append({'id': MOTIV_ID.get(name, name), 'name': t[0].replace('**', ''), 'klang': t[1],
                           'zuerst': t[2], 'wieder': [x.strip() for x in t[3].split(',')]})
        elif akt and re.match(r'^[A-I]\d\d', t[0]) and len(t) == 4:
            akt['zeilen'].append(t)
    if len(akte) != 3:
        F(f'Musik: {len(akte)} Akte gelesen, erwartet 3')
    benutzt, stueck_nach_id = set(), {}
    for akt in akte:
        stuecke = []
        for szn, stimmung, instr_text, hinweis in akt.pop('zeilen'):
            benutzt.add(szn)
            von, bis = (szn.split('–') + [szn])[:2]
            if von not in nach_szene or bis not in nach_szene:
                F(f'Musik {szn}: Szene unbekannt'); continue
            zus = MUSIK_ZUSATZ.get(szn)
            if not zus:
                F(f'Musik {szn}: kein Eintrag in MUSIK_ZUSATZ'); continue
            marken = []
            for mk in zus['marken']:
                kopf, was = mk.split('|', 1)
                satz, wort = kopf.split()
                satz, wort = int(satz), (None if wort == '-' else wort)
                if not (nach_szene[von]['von_satz'] <= satz <= nach_szene[bis]['bis_satz']):
                    F(f'Musik {szn}: Marke S{satz} liegt außerhalb der Szenen')
                if wort and wort_suche(nach_nr[satz], wort)[0] is None:
                    F(f'Musik {szn}: Wort „{wort}“ steht nicht in S{satz}')
                marken.append({'satz': satz, 'wort': wort, 'was': was})
            zeile = {'szenen': szn, 'von_szene': von, 'bis_szene': bis,
                     'von_satz': nach_szene[von]['von_satz'], 'bis_satz': nach_szene[bis]['bis_satz'],
                     'stimmung': stimmung, 'instrumente': zus['instrumente'], 'instrumente_text': instr_text,
                     'tempo': zus['tempo'], 'tempo_bpm_vorschlag': zus['bpm'], 'tempo_quelle': zus['quelle'],
                     'motive': zus['motive'], 'hinweis': hinweis, 'marken': marken}
            buchstabe = von[0]
            if szn == 'I07':                                     # I07 nimmt das Stueck von A wieder auf
                stuecke.append({'id': 'musik_a_wieder', 'abschnitt': 'I07', 'nimmt_auf': 'musik_a', 'verlauf': [zeile]})
            elif stuecke and stuecke[-1]['abschnitt'] == buchstabe:
                stuecke[-1]['verlauf'].append(zeile)
            else:
                stuecke.append({'id': 'musik_' + buchstabe.lower(), 'abschnitt': buchstabe, 'verlauf': [zeile]})
        for st in stuecke:
            v = st.pop('verlauf')
            st.update({'von_szene': v[0]['von_szene'], 'bis_szene': v[-1]['bis_szene'],
                       'von_satz': v[0]['von_satz'], 'bis_satz': v[-1]['bis_satz'],
                       'stimmung': ' → '.join(x['stimmung'] for x in v),
                       'instrumente': list(dict.fromkeys(i for x in v for i in x['instrumente'])),
                       'tempo': ' → '.join(dict.fromkeys(x['tempo'] for x in v)),
                       'motive': list(dict.fromkeys(i for x in v for i in x['motive'])),
                       'eigenes_stueck_moeglich_ab': [x['von_szene'] for x in v if x['von_szene'] in ('B05', 'D04', 'I03')],
                       'verlauf': v})
            stueck_nach_id[st['id']] = st
        akt['stuecke'] = stuecke
        if akt['teil'] in enden and akt['teil'] < 3:
            akt['ende'] = dict(enden[akt['teil']], ausklang_s=0.4, pause_nach_satz_s='etwa 1,0', schleife=False,
                               regel='Offen, ohne Auflösung. Die Pause gehört zur letzten Szene und ist der Nachlauf des Teils.')
        elif akt['teil'] == 3:
            akt['ende'] = {'nach_satz': akt['bis_satz'], 'schleife': True, 'text': 'Der Film endet auf dem Startbild. Siehe loop.'}
    for szn in MUSIK_ZUSATZ:
        if szn not in benutzt:
            F(f'MUSIK_ZUSATZ „{szn}“: diese Zeile gibt es in der Tonliste nicht')
    # jede Szene hat Musik, und die Motive passen zur Tabelle der Motive
    gedeckt = set()
    for akt in akte:
        for st in akt['stuecke']:
            for v in st['verlauf']:
                i, j = folge.index(v['von_szene']), folge.index(v['bis_szene'])
                for k in folge[i:j + 1]:
                    if k in gedeckt:
                        F(f'Musik: {k} steht in zwei Zeilen')
                    gedeckt.add(k)
    for k in folge:
        if k not in gedeckt:
            F(f'Musik: {k} hat keine Zeile')
    for mo in motive:
        for k in [mo['zuerst'].split(' ')[0]] + [w.split(' ')[0] for w in mo['wieder']]:
            if k == 'und':
                continue
            treffer = [v for akt in akte for st in akt['stuecke'] for v in st['verlauf']
                       if k in folge and folge.index(v['von_szene']) <= folge.index(k) <= folge.index(v['bis_szene'])]
            if not treffer:
                F(f'Musik: Motiv {mo["id"]} nennt {k}, diese Szene gibt es nicht')
            elif mo['id'] not in treffer[0]['motive']:
                F(f'Musik: Motiv {mo["id"]} soll in {k} klingen, MUSIK_ZUSATZ {treffer[0]["szenen"]} nennt es nicht')
    return {
        'film': 'aceleben01',
        'quelle': 'tonliste.md, Abschnitt c (Musik je Akt). Gebaut mit werkzeug/baue_tonplan.py.',
        'hinweise': [
            'Die Musik ist ein Plan. Es wurde noch kein Stück erzeugt.',
            'Neun Stücke, je Abschnitt des Skripts eines (A bis I), sind ein Vorschlag der Tonliste. I07 nimmt das Stück von A wieder auf.',
            'Die Tonliste nennt kein Tempo in Zahlen. tempo ist ein Wort. tempo_quelle sagt, ob das Wort in der Tonliste steht (tonliste) oder aus der Stimmung geschlossen ist (abgeleitet). tempo_bpm_vorschlag ist nur ein Vorschlag.',
            'marken hängen an einem Wort wie die Töne: satz und wort (null = Satzanfang).',
            'eigenes_stueck_moeglich_ab: Gibt ein Stück den Bruch nicht her (B05, D04, I03), darf an der Grenze zu dieser Szene ein eigenes Stück beginnen.',
        ],
        'zeiten': zeiten_stand,
        'pegelregeln': {
            'durchgehend_musik': True,
            'wechsel_nur_an_szenengrenzen': True,
            'unter_stimme_lu': [21, 25],
            'unter_stimme_regel': 'Solange gesprochen wird, liegt die Musik 21 bis 25 LU unter der Stimme.',
            'sprechpause_anhebung_db': 6,
            'steigerung': 'Die Musik steigert sich zur Wendung.',
            'fluestersaetze': MISCHUNG['fluestersaetze'],
            'fluestersaetze_regel': 'Bei den fünf „Merk dir“-Sätzen bleibt die Musik am unteren Rand (25 LU unter der Stimme). In der Mischung prüfen.',
            'stille_i03_i04': {'unter_stimme_lu': 25, 'sprechpause_anhebung_db': 0, 'hinweis': 'Vorschlag der Tonliste, in der Mischung prüfen.'},
            'ausklang_s': 0.4, 'blende_min_ms': 30,
            'ziel_lufs': -14, 'spitze_dbfs_max': -1,
            'je_teil_einzeln_mischen': True,
            'stimme_immer_vorn': True,
        },
        'motive': motive,
        'akte': akte,
        'stille_stellen': {
            'bedeutung': 'Still heißt: kein Orchester, kein Schlachtlärm, keine Glut. Es bleiben Wind und Asche bei −32 dB und ein einzelnes Klavier. Die Musik reißt nicht ganz ab.',
            'stellen': [
                {'szene': 'G03', 'von_satz': 100, 'von_wort': 'alles', 'bis_satz': 101, 'musik': 'Ein sehr leiser Liegeton.', 'instrument': 'Liegeton',
                 'atmo_sound_id': 'wind_nur_leise', 'atmo_db': -30},
                {'szene': 'I03', 'von_satz': 125, 'von_wort': 'dazwischen', 'bis_satz': 127,
                 'musik': 'Ein einzelnes Klavier: einzelne lange Töne, sehr leise. Bruchstücke des Bruder-Motivs, die nicht zu Ende geführt werden.',
                 'instrument': 'Klavier', 'davor': 'S123 bis S124 nur der Liegeton, er wird leiser. Er endet hart bei „dazwischen“, zusammen mit dem dumpfen Schlag.',
                 'atmo_sound_id': 'wind_asche_still', 'atmo_db': -32},
                {'szene': 'I04', 'von_satz': 128, 'von_wort': None, 'bis_satz': 130,
                 'musik': 'Dasselbe Klavier allein, noch weniger Töne. Unter Aces Zeile in S129 kein neuer Einsatz. Bei S130 „Lächeln“ ein letzter Ton, dann nur noch die ferne Glocke.',
                 'instrument': 'Klavier', 'atmo_sound_id': 'wind_asche_still', 'atmo_db': -32},
            ],
            'regeln': [
                'Das Klavier liegt am unteren Rand: 25 LU unter der Stimme, in den Sprechpausen nicht angehoben (Vorschlag, in der Mischung prüfen).',
                'Die Spur ist nie ganz leer. Nie digitale Null.',
                'Die Stille darf den Film nicht länger machen. Die Stimme wird nie gedehnt.',
                'Nach der Stille ist der Wirbel zu I05 der erste kräftige Ton. Er setzt weich ein, Pegel −20.',
                'In I05 bleibt das Publikum der Arena leise unter dem Klavier.',
            ],
            'offen': 'Ali entscheidet, ob I03 und I04 ganz ohne Musik sein sollen. Das wäre eine Abweichung von „durchgehend Musik“.',
        },
        'loop': {
            'von_szene': 'I07', 'nach_szene': 'A01',
            'startbild': 'Das Bild bei Sekunde 0 von A01. I07 endet ab „Frage“ auf genau diesem Bild. Keine Schritte.',
            'musik': 'I07 spielt das Frage-Motiv so, dass sein letzter Ton der erste Ton von A01 ist. Gleiche Tonart, gleiches Tempo.',
            'nachlauf': 'Nach „stellte“ kommt kein neuer Ton dazu. Die Musik hält den Schlusston, die Atmo läuft.',
            'atmo_sound_id': 'gasse_abend', 'atmo_db': -27,
            'atmo_regel': 'In I07 und A01 dieselbe Datei mit demselben Pegel. Sie endet ohne Ausblenden und beginnt ohne Einblenden. Nur die Pflicht-Blende von 30 ms.',
            'naht_ton_sound_id': 'laterne_quietscht',
            'naht_ton_regel': 'Die Laterne quietscht nur bei Sekunde 0 von A01. So klingt sie im Loop einmal, nicht doppelt.',
            'kein_ausklang_auf_null': True, 'kein_schlussakkord_mit_hall': True, 'kein_schlusseffekt': True,
            'gilt_fuer': ['langer Film', 'Teil 3'],
        },
        'kurzteile': {
            'schnitt_am_beginn_von_satz': [45, 89],
            'pause_davor_s': 'etwa 1,0 (nach S44 und nach S88). Sie ist der Nachlauf der Kurzteile.',
            'langer_film': 'Der Übergang von D01 und G01 bleibt mit seinem Ton. Er beginnt 0,45 s vor der Grenze, also nach dem letzten Wort.',
            'ohne_uebergang': 'Die Kurzteile haben an der Grenze keinen Übergang. Dann entfällt dort auch der Übergangs-Ton von D01 und G01 (im Tonplan: nur_langfilm = true).',
            'notweg': 'Wird nicht neu gerendert: Teil 1 und Teil 2 enden ein Bild, bevor der Übergang beginnt. Für die Anfänge von Teil 2 und Teil 3 gibt es keinen Notweg.',
            'ende_teil_1_und_2': 'Frei von Wisch-Tönen. Musik und Geräusche klingen in 0,4 s aus, das letzte Wort klingt mindestens 0,1 s nach. Offen, ohne Schleife.',
            'neustart': 'Jedes Musikstück beginnt an der Aktgrenze neu. So startet jeder Teil mit Musik ab Sekunde 0.',
            'lautheit': 'Jeder Teil wird für sich auf −14 LUFS gemischt, Spitzen höchstens −1 dBFS.',
            'offen': 'Ali muss zum Neu-Rendern der Grenzen noch Ja sagen.',
        },
    }

# ---------------------------------------------------------------------------------------------
def schreibe(pfad, daten):
    pfad.parent.mkdir(parents=True, exist_ok=True)
    pfad.write_text(json.dumps(daten, ensure_ascii=False, indent=1) + '\n', encoding='utf8')

def main():
    nur_pruefen = '--pruefen' in sys.argv
    text = TONLISTE.read_text(encoding='utf8')
    zeiten, nach_nr, dauer = lade_zeiten()
    szenen, zeilen = lies_abschnitt_b(text)
    eintraege = baue_eintraege(szenen, zeilen, nach_nr, dauer)
    pruefe_plan(text, szenen, zeilen, eintraege, nach_nr, dauer)
    bedarf = baue_bedarf(eintraege, nach_nr, dauer)
    # Stand der Zeiten: geschaetzt = noch nicht alles mit echter Stimme gemessen, echt_bis = bis zu diesem Satz gemessen
    stand = {'geschaetzt': bool(zeiten.get('geschaetzt')), 'echt_bis_satz': zeiten.get('echt_bis'), 'dauer_s': dauer}
    musik = baue_musik(text, szenen, nach_nr, stand)
    je = {}
    for e in eintraege:
        je[e['szene']] = je.get(e['szene'], 0) + 1
    plan = {
        'film': 'aceleben01',
        'quelle': 'tonliste.md, Abschnitt b (Töne je Szene). Gebaut mit werkzeug/baue_tonplan.py.',
        'hinweise': [
            'Jede Tabellenzeile der Tonliste ist ein Eintrag. Nichts ist ausgelassen, nichts erfunden.',
            'wort = null heißt Satzanfang. vorkommen zählt wie wortInfo(satz, wort, n) in motor/zeit.js.',
            'versatz_s: Sekunden nach dem Wortbeginn, mit Minus davor.',
            'lautstaerke_db: Abstand zur Stimme, vor der Absenkung beim Sprechen.',
            'schleife = true: Der Ton läuft bis zum Ende von bis_satz, also bis der nächste Satz beginnt. Nach dem letzten Satz läuft er bis zum Filmende (Nachlauf).',
            'Zusatzfeld bis_wort: Die Schleife endet schon am Beginn dieses Worts in bis_satz (der Ort wechselt mitten im Satz).',
            'Zusatzfeld art_tabelle: die Art, wie sie in der Tonliste steht. art = figur gilt für „Stimme der Menge“ und für Zeilen mit „Laut der Figur“.',
            'Zusatzfeld variante: derselbe Ton, beim Mischen verändert (hoch, runter, links, rechts, gross, zweimal und so weiter).',
            'Zusatzfeld atmo_wechsel = true: Die Zeile beschreibt nur, wie sich die Atmo ändert. Sie trägt den Pegel der Atmo (−28).',
            'Zusatzfeld nur_langfilm = true: Der Ton entfällt in den Kurzteilen (Übergang von D01 und G01).',
            'Die Zeiten in zeiten.json sind zum Teil geschätzt. Der Plan hängt nur an Satz und Wort, nicht an Sekunden.',
            'was und bemerkung sind wörtlich aus der Tonliste. „am PC prüfen“ heißt dort: beim Mischen prüfen. Die Mischung entsteht in der Cloud, ohne PC.',
            'Steht in einer Bemerkung ein weiterer Ton ohne eigene Tabellenzeile (D03: „Wusch“ je Wechsel von Tag und Nacht), gibt es dafür keinen Eintrag.',
        ],
        'zeiten': stand,
        'mischung': MISCHUNG,
        'szenen': [dict(s, anzahl=je.get(s['szene'], 0)) for s in szenen],
        'eintraege': eintraege,
    }
    arten = {}
    for e in eintraege:
        arten[e['art']] = arten.get(e['art'], 0) + 1
    print(f'Szenen: {len(szenen)}   Einträge: {len(eintraege)}   verschiedene Töne: {len(bedarf)}   nach Art: {arten}')
    print('je Szene: ' + ' '.join(f'{s["szene"]}={je.get(s["szene"], 0)}' for s in szenen))
    print(f'zeiten.json: {len(nach_nr)} Sätze, Dauer {dauer} s, geschätzt = {stand["geschaetzt"]}, echt bis Satz {stand["echt_bis_satz"]}')
    for h in hinweise:
        print('HINWEIS', h)
    for f in fehler:
        print('FEHLER ', f)
    print(f'{len(fehler)} Fehler, {len(hinweise)} Hinweise')
    if not nur_pruefen:
        schreibe(ZIEL_PLAN, plan)
        schreibe(ZIEL_BEDARF, {
            'film': 'aceleben01',
            'quelle': 'ton/tonplan.json und tonliste.md (Abschnitte b und d). Gebaut mit werkzeug/baue_tonplan.py.',
            'hinweise': [
                'Jeder sound_id steht genau einmal hier. Die Datei ist die Einkaufsliste für die Geräusche.',
                'dauer_s: so lang muss der Ton mindestens sein. Bei Schleifen ist es die Länge eines Durchgangs (mindestens 8 s, sonst der längste Einsatz laut zeiten.json).',
                'art: die häufigste Art des Tons im Plan. weitere_arten nennt die übrigen.',
                'kennung: die Kennungen W01 bis W53 aus Abschnitt d der Tonliste, die in den Bemerkungen stehen.',
                'Nie etwas nur ungefähr Passendes nehmen (Heft 03, 10.1).',
            ],
            'zeiten': stand,
            'toene': bedarf,
        })
        schreibe(ZIEL_MUSIK, musik)
        print('geschrieben:', ZIEL_PLAN, ZIEL_BEDARF, ZIEL_MUSIK, sep='\n  ')
    return 1 if fehler else 0

if __name__ == '__main__':
    sys.exit(main())
