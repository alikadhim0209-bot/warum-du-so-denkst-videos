# Katalog: Figuren und Orte – Stil 3 „Tusche Plus“

Dieses Heft zeigt alles, was es im Stil schon gibt: jede Figur, jedes Tier, jedes Schiff, jede Menge, jedes Ding und jeden Ort. Zu jedem Eintrag: Bild, Datei, Aufruf im Code, Optionen, Merkmale, Farben und die Szenen, in denen es vorkommt.

So liest du die Angaben:

- Figuren liegen in `flach2d/` (Dateien `*_plus.js`). Im Film werden sie über `/flach2d/…` geladen.
- Orte liegen in `ruffyleben01/orte/`. Jeder Ort hat `export function baue(b, opt)` und wird mit `legeOrt(b, baue, opt)` angelegt.
- Koordinaten: Bühne 1080 × 1920, y zeigt nach oben. `boden` ist die Höhe, auf der die Füße stehen. Ursprung einer Figur = Boden zwischen den Füßen.
- `L` einer Figur ist im Bild rechts (die Figur schaut uns an).
- Farben sind die Hex-Werte aus dem Code. Bei sehr vielen Farben steht nur der Anfang der Liste; alle stehen in der Datei.
- Szenen: Kürzel wie `A01` = Abschnitt A, Szene 1. Die Liste der Szenen mit Satznummern steht am Ende.
- Die Bilder sind die Besetzungsblätter und Ort-Proben vom 24./25.12. Später geänderte Kleinigkeiten zeigt nur der Code. Maßgeblich ist immer der Code.
- „Wörtlich aus dem Kopf der Datei“ ist der Kommentar, den der Zeichner in die Datei geschrieben hat. Dort stehen auch Posen, Zustände und Warnungen.


## Übersicht

| Nr. | Art | Name | Datei | Erzeuger | Szenen |
|---|---|---|---|---|---|
| F1.1 | Figur | Ruffy als Kind (7 Jahre, Dorf) | figur_ruffykind_plus.js | erstelleRuffyKind | 18 |
| F1.2 | Figur | Ruffy als Kind am Berg Corvo (7–10 Jahre) | figur_ruffykindberg_plus.js | erstelleRuffyKindBerg | 6 |
| F1.3 | Figur | Ruffy mit 17 (Grundfigur, Vorbild für alle) | figur_ruffy_plus.js | erstelleRuffy | 22 |
| F1.4 | Figur | Ruffy mit 17 in Zuständen (ohne Hut, verbunden) | figur_ruffy17x_plus.js | erstelleRuffy17x | 33 |
| F1.5 | Figur | Ruffy mit 19 (nach dem Zeitsprung, auch Wano) | figur_ruffy19_plus.js | erstelleRuffy19 | 27 |
| F1.6 | Figur | Ruffy Gear 4 (Boundman) | figur_ruffygear4_plus.js | erstelleRuffyGear4 | 1 |
| F1.7 | Figur | Ruffy Gear 5 (Sonnengott Nika) | figur_ruffygear5_plus.js | erstelleRuffyGear5 | 5 |
| F1.8 | Figur | Zoro (East Blue) | figur_zoro_plus.js | erstelleZoro | 13 |
| F1.9 | Figur | Zoro – weitere Fassungen (Pfahl, Blut, nach 2 Jahren) | figur_zorox_plus.js | erstelleZoroX | 10 |
| F1.10 | Figur | Nami (East Blue) | figur_nami_plus.js | erstelleNami | 12 |
| F1.11 | Figur | Nami – weitere Fassungen (Arlong Park, nach 2 Jahren) | figur_namix_plus.js | erstelleNamiX | 11 |
| F1.12 | Figur | Lysop (East Blue) | figur_lysop_plus.js | erstelleLysop | 8 |
| F1.13 | Figur | Lysop – weitere Fassungen (Sogeking, Heulen, Kampf, nach 2 Jahren) | figur_lysopx_plus.js | erstelleLysopX | 11 |
| F1.14 | Figur | Sanji (East Blue) | figur_sanji_plus.js | erstelleSanji | 11 |
| F1.15 | Figur | Sanji – weitere Fassungen (Hochzeit, Regen, nach 2 Jahren) | figur_sanjix_plus.js | erstelleSanjiX | 9 |
| F1.16 | Figur | Chopper | figur_chopper_plus.js | erstelleChopper | 13 |
| F1.17 | Figur | Nico Robin | figur_robin_plus.js | erstelleRobin | 13 |
| F1.18 | Figur | Franky | figur_franky_plus.js | erstelleFranky | 10 |
| F1.19 | Figur | Brook | figur_brook_plus.js | erstelleBrook | 6 |
| F1.20 | Figur | Jinbe | figur_jinbe_plus.js | erstelleJinbe | 8 |
| F2.1 | Figur | Shanks | figur_shanks_plus.js | erstelleShanks | 13 |
| F2.2 | Figur | Shanks' Crew (6 Leute: Ben Beckman, Lucky Lou, Yasopp + 3) | figur_shankscrew_plus.js | erstelleShanksCrew | 6 |
| F2.3 | Figur | Ace als Kind (10 Jahre) | figur_acekind_plus.js | erstelleAceKind | 6 |
| F2.4 | Figur | Ace (20 Jahre) | figur_ace_plus.js | erstelleAce | 7 |
| F2.5 | Figur | Sabo als Kind | figur_sabokind_plus.js | erstelleSaboKind | 4 |
| F2.6 | Figur | Sabo (erwachsen) | figur_sabo_plus.js | erstelleSabo | 2 |
| F2.7 | Figur | Garp | figur_garp_plus.js | erstelleGarp | 2 |
| F2.8 | Figur | Dadan | figur_dadan_plus.js | erstelleDadan | 1 |
| F2.9 | Figur | Bergräuber (6 Leute, nr 0 = Higuma) | figur_bandit_plus.js | erstelleBandit | 4 |
| F2.10 | Figur | Rayleigh | figur_rayleigh_plus.js | erstelleRayleigh | 2 |
| F3.1 | Figur | Corby | figur_corby_plus.js | erstelleCorby | 2 |
| F3.2 | Figur | Alvida | figur_corby_plus.js | erstelleAlvida | 1 |
| F3.3 | Figur | Buggy der Clown | figur_buggy_plus.js | erstelleBuggy | 3 |
| F3.4 | Figur | Käpt'n Kuro | figur_kuro_plus.js | erstelleKuro | 1 |
| F3.5 | Figur | Kaya | figur_kuro_plus.js | erstelleKaya | 1 |
| F3.6 | Figur | Don Krieg | figur_donkrieg_plus.js | erstelleDonKrieg | 1 |
| F3.7 | Figur | Arlong | figur_arlong_plus.js | erstelleArlong | 1 |
| F3.8 | Figur | Hafenpiraten / Schläger (6 Leute) | figur_hafenpirat_plus.js | erstelleHafenpirat | 6 |
| F4.1 | Figur | Crocodile | figur_crocodile_plus.js | erstelleCrocodile | 3 |
| F4.2 | Figur | Enel | figur_enel_plus.js | erstelleEnel | 2 |
| F4.3 | Figur | Gecko Moria | figur_moria_plus.js | erstelleMoria | 1 |
| F4.4 | Figur | Bartholomäus Kuma | figur_kuma_plus.js | erstelleKuma | 5 |
| F4.5 | Figur | Weltadliger (Himmelsdrache) | figur_weltadliger_plus.js | erstelleWeltadliger | 1 |
| F4.6 | Figur | Okta (Hatchan) | figur_weltadliger_plus.js | erstelleOkta | 1 |
| F4.7 | Figur | Admirale Kizaru und Akainu | figur_admiral_plus.js | erstelleAdmiral | 2 |
| F5.1 | Figur | Trafalgar Law | figur_law_plus.js | erstelleLaw | 1 |
| F5.2 | Figur | Doflamingo | figur_doflamingo_plus.js | erstelleDoflamingo | 3 |
| F5.3 | Figur | Katakuri | figur_katakuri_plus.js | erstelleKatakuri | 2 |
| F5.4 | Figur | Big Mom | figur_bigmom_plus.js | erstelleBigMom | 1 |
| F5.5 | Figur | Kaido (Menschenform) | figur_kaido_plus.js | erstelleKaido | 7 |
| F6.1 | Figur | Marine-Soldaten (6 Varianten) + Menge | figur_marine_plus.js | erstelleMarine, mengeMarine | 7 |
| F6.2 | Figur | Fischmenschen-Piraten (6 Varianten) + Menge | figur_fischpirat_plus.js | erstelleFischpirat, mengeFischpirat | 1 |
| F6.3 | Figur | Amazonen der Fraueninsel (6 Varianten) + Menge | figur_amazone_plus.js | erstelleAmazone, mengeAmazone | 1 |
| F6.4 | Figur | Volk von Wano (6 Varianten) + Menge | figur_wanovolk_plus.js | erstelleWano, mengeWano | 3 |
| W1 | Wesen/Tier | Seekönig | wesen_plus.js | erstelleSeekoenig | 2 |
| W2 | Wesen/Tier | Kaido als Drache | wesen_plus.js | erstelleKaidoDrache | 2 |
| W3 | Wesen/Tier | Krokodil | wesen_plus.js | erstelleKrokodil | 1 |
| W4 | Wesen/Tier | Tiger | wesen_plus.js | erstelleTiger | 1 |
| W5 | Wesen/Tier | Bär | wesen_plus.js | erstelleBaer | 2 |
| W6 | Wesen/Tier | Riesenschlange | wesen_plus.js | erstelleRiesenschlange | 0 |
| S1 | Schiff | Red Force (Shanks) | schiffe_plus.js | erstelleRedForce | 1 |
| S2 | Schiff | Flying Lamb (Going Merry) | schiffe_plus.js | erstelleFlyingLamb | 7 |
| S3 | Schiff | Thousand Sunny | schiffe_plus.js | erstelleSunny | 4 |
| S4 | Schiff | Baratie (Restaurant-Schiff) | schiffe_plus.js | erstelleBaratie | 0 |
| S5 | Schiff | Schiff des Weltadligen | schiffe_plus.js | erstelleAdelsschiff | 1 |
| S6 | Schiff | Alvidas Schiff | schiffe_plus.js | erstelleAlvidaSchiff | 0 |
| S7 | Schiff | Ruderboot | schiffe_plus.js | erstelleRuderboot | 4 |
| S8 | Schiff | Sabos Boot | schiffe_plus.js | erstelleSaboBoot | 1 |
| S9 | Schiff | Fass (Ruffy treibt darin) | schiffe_plus.js | erstelleFass | 2 |
| M1 | Menge | Menge (Baukasten) | hilf_menge_plus.js | erstelleMenge | 1 |
| M2 | Menge | Menge-Probe und Gruppe | menge_plus.js | erstelleMengeProbe, erstelleGruppe | 0 |
| D1 | Ding | Strohhut | dinge_plus.js | erstelleStrohhut | 21 |
| D2 | Ding | Messer | dinge_plus.js | erstelleMesser | 7 |
| D3 | Ding | Teufelsfrucht (Gum-Gum-Frucht) | dinge_plus.js | erstelleTeufelsfrucht | 1 |
| D4 | Ding | Schatzkiste | dinge_plus.js | erstelleSchatzkiste | 0 |
| D5 | Ding | Feuerfrucht | dinge_plus.js | erstelleFeuerfrucht | 2 |
| D6 | Ding | Sake (Stumpf mit Flasche und drei Schalen) | dinge_plus.js | erstelleSake | 0 |
| D7 | Ding | Vivre Card | dinge_plus.js | erstelleVivreCard | 6 |
| D8 | Ding | Flagge der Weltregierung | dinge_plus.js | erstelleWeltflagge | 0 |
| D9 | Ding | Zeitung mit Steckbrief | dinge_plus.js | erstelleZeitung | 3 |
| D10 | Ding | Bierkrug | dinge_plus.js | erstelleBierkrug | 4 |
| D11 | Ding | Handschellen mit Schlüssel | dinge_plus.js | erstelleHandschellen | 0 |
| D12 | Ding | Eisenrohr | dinge_plus.js | erstelleEisenrohr | 0 |
| D13 | Ding | Essenskorb | dinge_plus.js | erstelleEssenskorb | 0 |

| Nr. | Ort | Datei | boden | Ansichten/Optionen | Szenen |
|---|---|---|---|---|---|
| O1 | Alvidas Schiff (Deck) | orte/alvida_schiff.js | 400 | marineX, t0, zeit | 1 |
| O2 | Sabaody-Archipel | orte/archipel.js | siehe Kopf | nr, teil | 6 |
| O3 | Banditen-Wald (alt, Berg Corvo) | orte/banditen_wald.js | 400 | – | 0 |
| O4 | Baratie außen | orte/baratie.js | 400 | fischgesicht, teil | 2 |
| O5 | Baratie innen (Saal, Küche) | orte/baratie_innen.js | 450 | loch, teil | 0 |
| O6 | Baratie Nahansichten (Terrasse, Anleger) | orte/baratie_nah.js | 400 | teil | 0 |
| O7 | Berg Corvo (8 Ansichten) | orte/corvo_berg.js | 400 | teil, zeit | 4 |
| O8 | Dach über den Wolken (Onigashima, alt) | orte/dach_wolken.js | siehe Kopf | – | 0 |
| O9 | Dojo innen | orte/dojo_innen.js | 380 | – | 0 |
| O10 | Dorf Shimotsuki | orte/dorf.js | 400 | zeit | 0 |
| O11 | Dressrosa | orte/dressrosa.js | 420 | ansicht, kaefig, teil | 6 |
| O12 | Dunkle Insel (Kuraigana) | orte/dunkle_insel.js | siehe Kopf | – | 0 |
| O13 | Steinsaal Enies Lobby | orte/enies_raum.js | 420 | wand | 0 |
| O14 | Felsen im Meer | orte/felsen.js | 575 | breit, grat, schiff, zeit | 0 |
| O15 | Fischmenscheninsel | orte/fischmenscheninsel.js | 400 | hody, kippen, menge, tiefe | 2 |
| O16 | Fraueninsel (Amazon Lily) | orte/fraueninsel.js | 400 | teil, zeit | 5 |
| O17 | Dorf Fuschia (alt) | orte/fuschia.js | 400 | zeit | 0 |
| O18 | Hafen von Fuschia | orte/fuschia_hafen.js | 400 | brandung, schiff, zeit | 8 |
| O19 | Impel Down | orte/gefaengnis.js | 400 | stock, teil, torAuf | 1 |
| O20 | Thriller Bark (Geisterschiff) | orte/geisterschiff.js | siehe Kopf | fest, truemmer, zeit | 4 |
| O21 | Germa-Flotte | orte/germa_flotte.js | 420 | – | 0 |
| O22 | Germa-Burghof | orte/germa_hof.js | 430 | – | 0 |
| O23 | Himmel mit Feuer (Onigashima, alt) | orte/himmel_feuer.js | siehe Kopf | – | 0 |
| O24 | Justizinsel Enies Lobby | orte/justizinsel.js | 400 | feuer, flaggeBrand, teil, torAuf | 4 |
| O25 | Kerker | orte/kerker.js | 330 | gitter, offenGrad, ohneGitter | 0 |
| O26 | Partys Bar in Fuschia | orte/kneipe_fuschia.js | 400 | tuer | 2 |
| O27 | Kokos-Dorf und Arlong Park | orte/kokos_arlongpark.js | 400 | einsturz, teil, zeit | 4 |
| O28 | Küche des Kreuzfahrtschiffs | orte/kreuzfahrt_kueche.js | 450 / 440 | teil | 0 |
| O29 | Whole Cake Island | orte/kuchen_insel.js | 420 | kutsche, regen, teil, wachen, wetter, zeit, zyklus | 6 |
| O30 | Deck der Flying Lamb | orte/lamb_deck.js | 400 | teil | 1 |
| O31 | Marineford | orte/marineford.js | 400 | kalt, teil | 8 |
| O32 | Marine-Stützpunkt (Hof mit Pfahl) | orte/marinehof.js | 400 | seile, teil | 2 |
| O33 | Offenes Meer | orte/meer.js | 330 | fontaene_x, sicht, strudel, zeit | 13 |
| O34 | Müllberg und Schuppen (Gray Terminal) | orte/muellberg_schuppen.js | 400 | bruch, teil | 1 |
| O35 | Zimmer der Mutter (Sora) | orte/mutter_zimmer.js | 330 | – | 0 |
| O36 | Onigashima | orte/onigashima.js | 400 | hell, takt, teil | 8 |
| O37 | Orange (Buggys Stadt) | orte/orange_stadt.js | 400 | taubenAuf, teil | 3 |
| O38 | Red Force (Deck, Bug, außen) | orte/redforce_deck.js | teil === 'bug' ? 600 : 400 | schiff, teil, zeit | 7 |
| O39 | Rosa Insel (Momoiro) | orte/rosa_insel.js | 420 | arena | 0 |
| O40 | Rusukaina | orte/rusukaina.js | 400 | jahreszeit, moos, morgen, wechsel | 2 |
| O41 | Samurai-Saal (Onigashima innen) | orte/samurai_dach.js | 420 | feuer, loch | 0 |
| O42 | Wano (alt) mit Schmiede | orte/samurailand.js | siehe Kopf | teil | 0 |
| O43 | Deck der Going Merry (alt) | orte/schiff_deck.js | 400 | – | 0 |
| O44 | Schlachtfeld Marineford (alt) | orte/schlachtfeld.js | 400 | – | 0 |
| O45 | Schloss innen (Falkenauge) | orte/schloss_innen.js | siehe Kopf | – | 0 |
| O46 | Schwertladen | orte/schwertladen.js | siehe Kopf | haendler | 0 |
| O47 | Steinstadt (Dressrosa, alt) | orte/steinstadt.js | siehe Kopf | – | 0 |
| O48 | Strahlen-Hintergrund | orte/strahlen.js | 300 | farbe | 0 |
| O49 | Deck der Thousand Sunny | orte/sunny_deck.js | 400 | ansicht, sonne, zeichen, zeit | 1 |
| O50 | Syrup-Dorf und Küste | orte/syrup_kueste.js | 400 | hennenFliehen, teil | 2 |
| O51 | Impel Down (alt) | orte/t3_gefaengnis.js | 400 | – | 0 |
| O52 | Strand bei Nacht (alt) | orte/t3_insel.js | 400 | aufgang | 0 |
| O53 | Rusukaina (alt) | orte/t3_rusukaina.js | 400 | nacht | 0 |
| O54 | Dressrosa Spielzeug-Platz (alt) | orte/t4_dressrosa.js | 420 | faeden | 0 |
| O55 | Treppe und Grab | orte/treppe_grab.js | 300 / 400 | regen, teil | 0 |
| O56 | Trommel-Insel (Schnee) | orte/trommel_schnee.js | 400 | teil | 1 |
| O57 | Unterwasser mit Wrack | orte/unterwasser.js | siehe Kopf | – | 0 |
| O58 | Wano | orte/wano.js | 420 | teil, zeit | 4 |
| O59 | Water Seven | orte/wasserstadt.js | 400 | teil, torAuf, zeit | 3 |
| O60 | Gerader Feldweg | orte/weg_gerade.js | 400 | – | 0 |
| O61 | Wiese bei Nacht | orte/wiese_nacht.js | 400 | – | 0 |
| O62 | Skypia (Wolkeninsel) | orte/wolkeninsel.js | 400 | baumAsche, blitze, teil, wetter | 2 |
| O63 | Alabasta (Wüste) | orte/wueste.js | siehe Kopf | teil | 4 |

Zusammen: 54 Figuren-Einträge (mit Varianten weit mehr einzelne Leute), 6 Wesen/Tiere, 9 Schiffe, 2 Mengen-Bausteine, 13 Dinge, 63 Orte, dazu 10 Ort-Baukästen und die Helfer-Dateien.


# Teil 1 – Figuren


## Strohhut-Bande und Ruffy in allen Altern


### F1.1 Ruffy als Kind (7 Jahre, Dorf)

![ruffykind](../bilder/figuren/ruffykind.jpg)

- **Datei:** `flach2d/figur_ruffykind_plus.js` (450 Zeilen)
- **Aufruf:** `import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';` → `erstelleRuffyKind(stil, { x = 540, y = 230, massstab = 1, narbe = true, hut = false, verband = false } = {})`
- **Optionen erstelleRuffyKind:** `narbe` (Standard true), `hut` (Standard false), `verband` (Standard false } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleRuffyKind, { x, y: ort.boden, massstab, ebene: 60, name: 'ruffykind', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Kleiner Junge mit großem Kopf, schwarzes Stachelhaar, weißes Shirt mit Anker, blaue kurze Hose, Sandalen. Narbe unter dem linken Auge (abschaltbar), Strohhut erst nach der Übergabe.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 142, unterarm: 132, oberschenkel: 160, unterschenkel: 160, knoechel: 52, scheitel: 980 }`
- **Gesichter (`gefuehl(fig, name)`):** grinsen, lachen, neutral, ernst, wut, schrei, traurig, schreck, weinen, trotzig
- **Verwendet in Szenen:** A01, A02, A03, A04, A04b, A05, B01, B02, B03, B04, B05, B06, B07, B08, C07, J08, P01, P04

- **Farben (Hex aus dem Code):** haut `#f3c69c` · hautS `#cf8e63` · hautL `#8a4a2c` · hautH `#fde2c4` · wange `#f2ac91` · shirt `#f7f5ee` · shirtS `#b4bccf` · shirtL `#77819c` · druck `#2b5fb8` · hose `#3f76c6` · hoseS `#264a8c` · hoseL `#18315f` · hoseH `#79a6e6` · hut `#f2cd5e` · hutS `#c48d2e` · hutU `#8f6220` · hutL `#a8742a` · hutH `#fbe9a6` · band `#c9222b` · bandS `#861420` · haar `#17161d` · haarH `#565b78` · sand `#9a6534` · sandS `#5f3a1c` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#fbdcc4` · pflaster `#f1e3c6` · pflasterL `#b79a6c` · traene `#bfe4fb` · schraffFarbe `#6a4412`

Aus dem Kopf der Datei (wörtlich):

> figur_ruffykind_plus.js – Ruffy als Kind, 7 Jahre (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026).
> Derselbe Mensch wie figur_ruffy_plus.js (Kreis-Augen, schwarze struppige Haare, sehr breites Grinsen), aber als Kind gebaut,
> NICHT geschrumpft: eigenes Skelett, ca. 1,15 m (Ruffy 1,74 m = 1481 px → Kind 980 px bis zum Scheitel), Kopf ca. 1/4 der Höhe,
> kurzer runder Rumpf ohne Muskeln, kurze dickliche Arme und Beine, kleine Hände und Füße, Pausbacken, kleines Kinn, kurzer Hals.
> Merkmale (FIGUREN_REFERENZ.md „Ruffy Kind“, von Ali abgenommen; opwiki): weißes T-Shirt mit blauem Aufdruck „ANCHOR“ und kleinem
> Anker (Motiv aus dem Anime), blaue kurze Hose, Sandalen, Narbe mit zwei Stichen unter dem LINKEN Auge (Bild rechts).
> Schalter: narbe (Standard an), hut (Standard aus; Shanks’ Strohhut, zu groß, sitzt tief und schief), verband (Pflaster statt Narbe).
> FARBEN (siehe F): Haut f3c69c · Haar 17161d · Shirt f7f5ee · Aufdruck 2b5fb8 · Hose 3f76c6 · Sandalen 9a6534 · Hut f2cd5e · Hutband c9222b.
> API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere; dazu zeige('hut'|'narbe'|'verband', an).


### F1.2 Ruffy als Kind am Berg Corvo (7–10 Jahre)

![ruffykindberg](../bilder/figuren/ruffykindberg.jpg)

![ruffykindberg_2](../bilder/figuren/ruffykindberg_2.jpg)

- **Datei:** `flach2d/figur_ruffykindberg_plus.js` (501 Zeilen)
- **Aufruf:** `import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';` → `erstelleRuffyKindBerg(stil, { x = 540, y = 230, massstab = 1, narbe = true, hut = true, gefesselt = false, verband = false } = {})`
- **Optionen erstelleRuffyKindBerg:** `narbe` (Standard true), `hut` (Standard true), `gefesselt` (Standard false), `verband` (Standard false } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleRuffyKindBerg, { x, y: ort.boden, massstab, ebene: 60, name: 'ruffykindberg', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Wie Ruffy-Kind, aber mit Strohhut, Trägerhemd und Schrammen. Kann gefesselt oder verbunden sein.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 142, unterarm: 132, oberschenkel: 160, unterschenkel: 160, knoechel: 52, scheitel: 980 }`
- **Gesichter (`gefuehl(fig, name)`):** grinsen, lachen, neutral, ernst, wut, schrei, traurig, schreck, weinen, trotzig
- **Verwendet in Szenen:** C01, C02, C03, C04, C05, C07

- **Farben (Hex aus dem Code):** haut `#f3c69c` · hautS `#cf8e63` · hautL `#8a4a2c` · hautH `#fde2c4` · wange `#f2ac91` · shirt `#f7f5ee` · shirtS `#b4bccf` · shirtL `#77819c` · druck `#2b5fb8` · hose `#3f76c6` · hoseS `#264a8c` · hoseL `#18315f` · hoseH `#79a6e6` · hut `#f2cd5e` · hutS `#c48d2e` · hutU `#8f6220` · hutL `#a8742a` · hutH `#fbe9a6` · band `#c9222b` · bandS `#861420` · haar `#17161d` · haarH `#565b78` · sand `#9a6534` · sandS `#5f3a1c` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#fbdcc4` · tank `#eeeadc` · tankS `#b2b6c4` · tankL `#7a7f94` · schramme `#b9604a` · dreck `#6a523a` · seil `#b58a4c` · seilS `#7a5a2a` · seilL `#4a3414` · seilH `#e0c284` · pflaster `#f1e3c6` · pflasterL `#b79a6c` · traene `#bfe4fb` · schraffFarbe `#6a4412`

Aus dem Kopf der Datei (wörtlich):

> figur_ruffykindberg_plus.js – Ruffy als Kind am Berg (7–14 Jahre, Dadans Berg, One Piece Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026).
> Grundlage: figur_ruffykind_plus.js (nicht geändert): gleiches Kinder-Skelett (ca. 1,15 m), gleiche Gesichtszüge (Kreis-Augen, Pausbacken, breites Grinsen, Narbe unter dem linken Auge).
> Export: erstelleRuffyKindBerg(stil, { x, y, massstab, narbe = true, hut = true, gefesselt = false }).
> Kleidung (Sätze 32–44): ärmelloses Trägerhemd (hellgrau-weiß, mit Dreckflecken und kleinem Riss), kurze blaue Hose, Sandalen, Strohhut (zu groß). Kein T-Shirt, kein Anker-Aufdruck.
> Blessuren: Pflaster auf der rechten Wange (Bild links) und am linken Knie, Schrammen an Armen und Schienbein, Dreck im Gesicht. KEIN Blut, keine Wunden im Detail.
> gefesselt:true = Handgelenke mit Seil zusammengebunden (Seil dazwischen) und zwei Seilwindungen um Oberkörper und Oberarme (Satz 38: von den Piraten gefesselt).
> Pose gefesselt: Hände vor dem Bauch zusammengebunden, Kopf gesenkt, trotziger Blick (Gesicht trotzig). Pose tapfer: steht gerade, Fäuste, zusammengebissene Zähne (Gesicht wut oder ernst).
> Posen: stehen, tapfer, gefesselt, trotzig, jubeln, huthalten. Gesichter: grinsen (Standard), lachen, neutral, ernst, wut, schrei, traurig, schreck, weinen, trotzig.
> Schalter: fig.zeige('hut'|'narbe'|'gefesselt', an). Farben wie Ruffy Kind: Haut f3c69c · Haar 17161d · Hemd eeeadc · Hose 3f76c6 · Sandalen 9a6534 · Hut f2cd5e · Seil b58a4c.


### F1.3 Ruffy mit 17 (Grundfigur, Vorbild für alle)

![ruffy](../bilder/figuren/ruffy.jpg)

- **Datei:** `flach2d/figur_ruffy_plus.js` (437 Zeilen)
- **Aufruf:** `import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';` → `erstelleRuffy(stil, { x = 540, y = 230, massstab = 1 } = {})`
- **Im Film:** `figur(b, erstelleRuffy, { x, y: ort.boden, massstab, ebene: 60, name: 'ruffy', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Strohhut mit rotem Band, rote offene Weste, blaue kurze Hose mit Umschlag, Sandalen, Narbe unter dem linken Auge, breites Grinsen.
- **Gesichter (`gefuehl(fig, name)`):** grinsen, lachen, neutral, ernst, wut, schrei, traurig, schreck
- **Verwendet in Szenen:** D01, D02, D03, D04, G01, G02, G03, G04, G05, G07, G08, G09, H01, H02, H03, H04, I01, I04, J01, J02, J03, P03

- **Farben (Hex aus dem Code):** haut `#f3c69c` · hautS `#cf8e63` · hautL `#8a4a2c` · hautH `#fde2c4` · weste `#d62b2b` · westeS `#8d1520` · westeI `#6e0f1a` · westeH `#f0645a` · hose `#3f76c6` · hoseS `#264a8c` · hoseL `#18315f` · hoseH `#79a6e6` · um `#e3ecf6` · umS `#a5bad6` · umL `#6d83a8` · hut `#f2cd5e` · hutS `#c48d2e` · hutU `#8f6220` · hutL `#a8742a` · hutH `#fbe9a6` · band `#c9222b` · bandS `#861420` · haar `#17161d` · haarH `#565b78` · knopf `#f3c93c` · knopfS `#a8761c` · sand `#9a6534` · sandS `#5f3a1c` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#fbdcc4` · schraffFarbe `#4a5a80`

Aus dem Kopf der Datei (wörtlich):

> figur_ruffy_plus.js – Ruffy (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Look von figur_ruffy.js (Ali: „das am besten“),
> neu: runde Ellbogen und Knie (rohr), Schatten mit Rücklicht (form), Falten als Keil (falte), Gelenkgrenzen wie beim Menschen.
> Outfit vor dem Zeitsprung. Merkmale (opwiki): Strohhut mit rotem Band, kurze schwarze struppige Haare, Narbe unter dem LINKEN Auge
> (Bild rechts), rote ärmellose Weste offen mit gelben Knöpfen, blaue Shorts mit hellem Umschlag, Sandalen, schlank mit Muskeln.
> Alis Wahl 18.12. bleibt: runde Kreis-Augen, Nasenlinie auf der linken Bildseite, sehr breites Grinsen, rundes Gesicht, schlanke Arme.
> FARBEN: siehe F. API wie Zoro: drehe, greife, lider, mund, aktualisiere, gesicht, pose.
> Dazu fig.zustand (Hände, Wind, Dehnung, Kopfdrehung …): alles stufenlos, für weiche Animation. aktualisiere() zeichnet die Figur neu.


### F1.4 Ruffy mit 17 in Zuständen (ohne Hut, verbunden)

![ruffy17x](../bilder/figuren/ruffy17x.jpg)

![ruffy17x_2](../bilder/figuren/ruffy17x_2.jpg)

- **Datei:** `flach2d/figur_ruffy17x_plus.js` (520 Zeilen)
- **Aufruf:** `import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';` → `erstelleRuffy17x(stil, { x = 540, y = 230, massstab = 1, hut: hutAn = true, verband: verbandAn = false, zustandKoerper = null } = {})`
- **Optionen erstelleRuffy17x:** `hut` (Standard true), `verband` (Standard false), `zustandKoerper` (Standard null } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleRuffy17x, { x, y: ort.boden, massstab, ebene: 60, name: 'ruffy17x', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Gleicher Ruffy. Zusatz: ohne Hut, mit Verbänden und Schrammen, liegend, kniend, schreiend.
- **Gesichter (`gefuehl(fig, name)`):** grinsen, lachen, neutral, ernst, wut, schrei, traurig, schreck
- **Verwendet in Szenen:** E01, E02, E03, E05, E06, E07, E09, E10, E11, F01, F02, F03, F04, F05, F06, F07, F08, G06, H02, H03, I05, J05, J06, J07, J08, J09, J10, J11, J12, K01, K02, K03, P03

- **Farben (Hex aus dem Code):** haut `#f3c69c` · hautS `#cf8e63` · hautL `#8a4a2c` · hautH `#fde2c4` · weste `#d62b2b` · westeS `#8d1520` · westeI `#6e0f1a` · westeH `#f0645a` · hose `#3f76c6` · hoseS `#264a8c` · hoseL `#18315f` · hoseH `#79a6e6` · um `#e3ecf6` · umS `#a5bad6` · umL `#6d83a8` · hut `#f2cd5e` · hutS `#c48d2e` · hutU `#8f6220` · hutL `#a8742a` · hutH `#fbe9a6` · band `#c9222b` · bandS `#861420` · haar `#17161d` · haarH `#565b78` · knopf `#f3c93c` · knopfS `#a8761c` · sand `#9a6534` · sandS `#5f3a1c` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#fbdcc4` · schraffFarbe `#4a5a80`

Aus dem Kopf der Datei (wörtlich):

> figur_ruffy17x_plus.js – Ruffy mit 17 in Zuständen (24.12.2026): Zusatzdatei zu figur_ruffy_plus.js (dort nichts geändert, Gesicht und Kopf-Design gleich).
> Export: erstelleRuffy17x(stil, { x, y, massstab, hut = true, verband = false, zustandKoerper = null }).
> hut:false  = ohne Strohhut (Nami trägt ihn, Sätze 66–68): Haare oben sichtbar, Stachel-Schopf.
> verband:true = zerschunden und verbunden (Gefängnis/Schlacht, Sätze 126–142): Verband um Bauch, linken Unterarm, rechten Oberarm und rechtes Schienbein,
> Pflaster und Schrammen im Gesicht, Dreck auf Weste und Haut, Weste am Saum eingerissen. Weste bleibt ROT (Anime/Wiki: er trägt die Weste auch in Impel Down und Marineford,
> sie ist dort zerrissen und schmutzig). Kein Blut.
> zustandKoerper = { … } wird in fig.zustand übernommen (z. B. { atem: 1, wind: 0.5, regen: 1 }).
> Neue Posen (zusätzlich zu stehen, stolz, lachen, winken): am_boden (erschöpft liegend, auf dem Rücken, Kopf links),
> knien_halten (kniet und hält jemanden in den Armen: Arme als Wiege, Blick nach unten), schrei (Kopf im Nacken, Fäuste an den Seiten),
> sitzen_regen (sitzt am Boden, Knie hoch, Kopf gesenkt; Zustand regen zeichnet Regenstriche), zaehlen (zählt an den Fingern: linke Hand offen, rechter Zeigefinger tippt).
> Zusätze am Zustand: nacken (0..1 Kopf im Nacken), regen (0..1), nass (0..1 hängende Haare).
> Handformen neu: zeig (Zeigefinger gestreckt). Farben wie figur_ruffy_plus.js (Haut f3c69c, Weste d62b2b, Hose 3f76c6, Hut f2cd5e, Band c9222b, Haar 17161d).
> Beim Liegen (am_boden) steht der Fuß nicht auf y = 70: der Körper liegt auf dem Boden (Becken wird gedreht).


### F1.5 Ruffy mit 19 (nach dem Zeitsprung, auch Wano)

![ruffy19](../bilder/figuren/ruffy19.jpg)

![ruffy19_2](../bilder/figuren/ruffy19_2.jpg)

- **Datei:** `flach2d/figur_ruffy19_plus.js` (644 Zeilen)
- **Aufruf:** `import { erstelleRuffy19 } from '/flach2d/figur_ruffy19_plus.js';` → `erstelleRuffy19(stil, { x = 540, y = 230, massstab = 1, outfit = 'jacke', hut: hutAn = true, ketten: kettenAn = false, verband: verbandAn = false, zustandKoerper = null } = {})`
- **Optionen erstelleRuffy19:** `outfit` (Standard 'jacke'), `hut` (Standard true), `ketten` (Standard false), `verband` (Standard false), `zustandKoerper` (Standard null } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleRuffy19, { x, y: ort.boden, massstab, ebene: 60, name: 'ruffy19', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Rote Strickjacke mit langen Ärmeln, gelbe Schärpe, X-Narbe auf der Brust. Outfit 'wano': rotes Kimono-Oberteil, schwarzer Obi. Ketten möglich.
- **Gesichter (`gefuehl(fig, name)`):** grinsen, lachen, neutral, ernst, wut, schrei, traurig, schreck
- **Verwendet in Szenen:** K03, L01, L02, L03, M01, M02, M03, M05, M06, N01, N02, N02b, N03, N04, N05, O01, O02, O03, O04, O05, O06, O07, O11, P01, P02, P03, P04

- **Farben (Hex aus dem Code):** haut `#f3c69c` · hautS `#cf8e63` · hautL `#8a4a2c` · hautH `#fde2c4` · weste `#d62b2b` · westeS `#8d1520` · westeI `#6e0f1a` · westeH `#f0645a` · hose `#3f76c6` · hoseS `#264a8c` · hoseL `#18315f` · hoseH `#79a6e6` · um `#e3ecf6` · umS `#a5bad6` · umL `#6d83a8` · hut `#f2cd5e` · hutS `#c48d2e` · hutU `#8f6220` · hutL `#a8742a` · hutH `#fbe9a6` · band `#c9222b` · bandS `#861420` · schaerpe `#f2c63a` · schaerpeS `#b98a1e` · schaerpeL `#6e4e0c` · schaerpeH `#fff0a0` · narbe `#d98f78` · narbeS `#9a4a3a` · eisen `#7e8492` · haar `#17161d` · haarH `#565b78` · knopf `#f3c93c` · knopfS `#a8761c` · sand `#9a6534` · sandS `#5f3a1c` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#fbdcc4` · westeR `#a82a27` · westeL `#4e0e10` · hoseR `#2f3d63` · umR `#7a84a6` · schraffFarbe `#4a5a80`

Aus dem Kopf der Datei (wörtlich):

> figur_ruffy19_plus.js – Ruffy mit 19, nach den zwei Jahren (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026).
> Grundlage: figur_ruffy_plus.js (17 Jahre, nicht geändert). Gesicht und Kopf-Design gleich (Kreis-Augen, Narbe unter dem linken Auge, breites Grinsen).
> Export: erstelleRuffy19(stil, { x, y, massstab, outfit = 'jacke', hut = true, ketten = false, verband = false }).
> Etwas größer (Faktor 1,04 = 181 cm bei Ruffy 17 = 174 cm im Film-Maßstab), schlank-muskulös, X-Narbe auf der Brust (opwiki: Narbe von Marineford, zwei Linien mit Nähten).
> outfit 'jacke' (Wiki „Erscheinung“, nach dem Zeitsprung): offene rote Strickjacke (Cardigan) mit langen Ärmeln und Rippenbündchen, gelbe Schärpe um die Taille mit Knoten und zwei Enden,
> blaue kurze Hose mit hellem Umschlag, Sandalen, Strohhut mit rotem Band.
> outfit 'wano' (Wano-Arc, Wiki): rotes Kimono-Oberteil, links über rechts gekreuzt, weißer Kragen, weite kurze Ärmel (bis zum Ellbogen), schwarzer Obi mit Knoten,
> weite dunkelblaue Kurzhose (Hakama-Stil, grauer Umschlag), Sandalen; Stoff wie in der Serie „rotes Kimono + dunkler Obi“. (Details nur aus dem Gedächtnis des Wikis: Wiki war beim Bau nicht erreichbar.)
> hut true/false; ketten true = Handschellen mit Kette zwischen den Händen und Fußschellen mit Kette am Boden (Steinbruch, Sätze 177ff.).
> Posen: stehen, stolz, pistole, lachen, schrei, am_boden, knien_halten, sitzen_regen, zaehlen, winken (wie Ruffy 17x) + kniet_ketten (kniet mit gefesselten Händen, Kopf gesenkt) + kampf (Ausfallschritt, Faust vor).
> Gesichter: grinsen (Standard), lachen, neutral, ernst, wut, schrei, traurig, schreck. fig.zeige('hut'|'ketten'|'verband', an).
> FARBEN: Haut f3c69c · Haar 17161d · Jacke d62b2b (Schatten 8d1520) · Schärpe f2c63a · Hose 3f76c6 · Umschlag e3ecf6 · Narbe d98f78 · Hut f2cd5e · Band c9222b · Sandalen 9a6534
> Wano: Kimono c9352c · Obi 2b2d3a · Hose 3b4a73 · Umschlag 8f98b8.


### F1.6 Ruffy Gear 4 (Boundman)

![ruffygear4](../bilder/figuren/ruffygear4.jpg)

![ruffygear4_2](../bilder/figuren/ruffygear4_2.jpg)

- **Datei:** `flach2d/figur_ruffygear4_plus.js` (700 Zeilen)
- **Aufruf:** `import { erstelleRuffyGear4 } from '/flach2d/figur_ruffygear4_plus.js';` → `erstelleRuffyGear4(stil, { x = 540, y = 230, massstab = 1, hut: hutAn = true, dampf: dampfAn = 0.5, zustandKoerper = null } = {})`
- **Optionen erstelleRuffyGear4:** `hut` (Standard true), `dampf` (Standard 0.5), `zustandKoerper` (Standard null } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleRuffyGear4, { x, y: ort.boden, massstab, ebene: 60, name: 'ruffygear4', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Aufgeblähter Oberkörper, schwarz-rote Haki-Arme und Beine mit Flammenmuster, Dampf, federt auf dem Boden.
- **Gesichter (`gefuehl(fig, name)`):** grinsen, lachen, neutral, ernst, wut, schrei, traurig, schreck
- **Verwendet in Szenen:** M06

- **Farben (Hex aus dem Code):** haut `#f3c69c` · hautS `#cf8e63` · hautL `#8a4a2c` · hautH `#fde2c4` · weste `#d62b2b` · westeS `#8d1520` · westeI `#6e0f1a` · westeH `#f0645a` · hose `#3f76c6` · hoseS `#264a8c` · hoseL `#18315f` · hoseH `#79a6e6` · um `#e3ecf6` · umS `#a5bad6` · umL `#6d83a8` · hut `#f2cd5e` · hutS `#c48d2e` · hutU `#8f6220` · hutL `#a8742a` · hutH `#fbe9a6` · band `#c9222b` · bandS `#861420` · schaerpe `#f2c63a` · schaerpeS `#b98a1e` · schaerpeL `#6e4e0c` · schaerpeH `#fff0a0` · narbe `#d98f78` · narbeS `#9a4a3a` · eisen `#7e8492` · haar `#17161d` · haarH `#565b78` · knopf `#f3c93c` · knopfS `#a8761c` · sand `#9a6534` · sandS `#5f3a1c` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#fbdcc4` · westeR `#a82a27` · westeL `#4e0e10` · hoseR `#2f3d63` · umR `#7a84a6` · schraffFarbe `#4a5a80`

Aus dem Kopf der Datei (wörtlich):

> figur_ruffygear4_plus.js – Ruffy Gear 4 „Boundman“ (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Zusatzdatei, Ruffy 17/19 unverändert.
> Export: erstelleRuffyGear4(stil, { x, y, massstab, hut = true, dampf = 0.5, zustandKoerper = null }).
> Aussehen (Wiki „Gear Fourth“, Dressrosa): aufgepumpter, runder Körper (Brust, Arme, Beine ca. 30 % dicker, Schultern und Hüften weiter außen), Arme, Brust, Bauch und Beine mit schwarzer Haki-Schicht
> und Flammenmuster (orangerote geschwungene Linien mit Zungen), Gesicht und Haare normal, Strohhut, gelbe Schärpe, blaue kurze Hose, Sandalen. Keine Jacke, keine X-Narbe sichtbar (unter dem Haki).
> Dampf: fig.zustand.dampf (0..1 Stärke) und fig.zustand.dampfT (Zeit, z. B. Bildnummer / 30) → Dampfwolken steigen von Schultern, Armen und Hüften auf; aktualisiere() zeichnet neu.
> Posen: stehen (federnder Stand, Fäuste an den Seiten), ausholen (rechter Arm weit zurück, linker Arm schützt), schlag (linker Arm gestreckt, Faust vorn, Ausfallschritt), dazu stolz, pistole, lachen, schrei, kampf, winken, am_boden, knien_halten, zaehlen.
> Gesichter: grinsen (Standard), lachen, neutral, ernst, wut, schrei, traurig, schreck. Optionen aus Ruffy 19 (Ketten usw.) entfallen.
> FARBEN: Haki-Haut 26242e (Schatten 121118, Licht 6a6a86) · Flammen e65a36 (Licht ffb08a) · Haut Gesicht f3c69c · Schärpe f2c63a · Hose 3f76c6 · Hut f2cd5e.


### F1.7 Ruffy Gear 5 (Sonnengott Nika)

![ruffygear5](../bilder/figuren/ruffygear5.jpg)

![ruffygear5_2](../bilder/figuren/ruffygear5_2.jpg)

- **Datei:** `flach2d/figur_ruffygear5_plus.js` (704 Zeilen)
- **Aufruf:** `import { erstelleRuffyGear5 } from '/flach2d/figur_ruffygear5_plus.js';` → `erstelleRuffyGear5(stil, { x = 540, y = 230, massstab = 1, hut: hutAn = false, dampf: dampfAn = 1, zustandKoerper = null } = {})`
- **Optionen erstelleRuffyGear5:** `hut` (Standard false), `dampf` (Standard 1), `zustandKoerper` (Standard null } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleRuffyGear5, { x, y: ort.boden, massstab, ebene: 60, name: 'ruffygear5', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Alles weiß: Haare als Flammen, weiße Kleidung, Dampfwolke um die Schultern, Spiralaugen, riesiges Lachen.
- **Gesichter (`gefuehl(fig, name)`):** grinsen, lachen, lachen_zu, neutral, ernst, wut, schrei, traurig, schreck
- **Verwendet in Szenen:** O07, O08, O09, O10, O11

- **Farben (Hex aus dem Code):** haut `#f3c69c` · hautS `#cf8e63` · hautL `#8a4a2c` · hautH `#fde2c4` · weste `#d62b2b` · westeS `#8d1520` · westeI `#6e0f1a` · westeH `#f0645a` · hose `#3f76c6` · hoseS `#264a8c` · hoseL `#18315f` · hoseH `#79a6e6` · um `#e3ecf6` · umS `#a5bad6` · umL `#6d83a8` · hut `#f2cd5e` · hutS `#c48d2e` · hutU `#8f6220` · hutL `#a8742a` · hutH `#fbe9a6` · band `#c9222b` · bandS `#861420` · schaerpe `#f2c63a` · schaerpeS `#b98a1e` · schaerpeL `#6e4e0c` · schaerpeH `#fff0a0` · narbe `#d98f78` · narbeS `#9a4a3a` · eisen `#7e8492` · haar `#17161d` · haarH `#565b78` · knopf `#f3c93c` · knopfS `#a8761c` · sand `#9a6534` · sandS `#5f3a1c` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#fbdcc4` · westeR `#dcdfea` · westeL `#7e849c` · hoseR `#d8dbe8` · umR `#cdd1e2` · schraffFarbe `#4a5a80`

Aus dem Kopf der Datei (wörtlich):

> figur_ruffygear5_plus.js – Ruffy Gear 5 (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Zusatzdatei, Ruffy 17/19 unverändert.
> Export: erstelleRuffyGear5(stil, { x, y, massstab, hut = false, dampf = 1, zustandKoerper = null }).
> Aussehen (Wiki „Gear Fifth“, Wano): weißes, nach oben wehendes Haar, weiße Kleidung (Kimono-Look aus Wano, Obi, Hose, Kragen alles weiß mit blaugrauen Schatten),
> Dampfwolke wie ein Schal um Hals und Schultern, riesiges lachendes Gesicht mit Kringel-Augen (Spiralen), Gummi-Körper. X-Narbe bleibt (Brustausschnitt). hut false: Hut hängt im Nacken / ist abgelegt.
> Dampf: fig.zustand.dampf (0..1 Stärke der Wolke) und fig.zustand.dampfT (Zeit; die Wolke wabert und zieht in Wind-Richtung) → aktualisiere() zeichnet neu.
> fig.zustand.faust (Standard 1) = Größe der „vorn“-Faust: riesenfaust-Pose setzt 3; bis ca. 6 nutzbar (Faust wird stufenlos größer, Arm bleibt am Körper).
> Posen: stehen (locker, Kopf leicht im Nacken), lachen (steht, Kopf zurück, Hände am Bauch), lachen_liegt (liegt auf dem Rücken und lacht), springen (Sprung, Arme hoch),
> riesenfaust (Ausfallschritt, linker Arm streckt die riesige Faust zur Kamera), dazu kampf, pistole, schrei, winken, am_boden, knien_halten, zaehlen.
> Gesichter: lachen (Kringel-Augen + großes Lachen, Standard), grinsen (Kringel + Grinsen), lachen_zu (Bogen-Augen), neutral, ernst, wut, schrei, traurig, schreck.
> FARBEN: Haar f5f5fb (Schatten bcc4de) · Kleidung f6f6f8 (Schatten bcc2d4, Linie 7e849c) · Haut f3c69c · Dampf ffffff (Schatten c9d0e6).


### F1.8 Zoro (East Blue)

![zoro](../bilder/figuren/zoro.jpg)

- **Datei:** `flach2d/figur_zoro_plus.js` (436 Zeilen)
- **Aufruf:** `import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';` → `erstelleZoro(stil, { x = 540, y = 230, massstab = 1 } = {})`
- **Im Film:** `figur(b, erstelleZoro, { x, y: ort.boden, massstab, ebene: 60, name: 'zoro', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Grünes kurzes Haar, drei Ohrringe links, weißes Hemd, grüner Bauchgurt (Haramaki), schwarze Hose, drei Schwerter, schwarzes Tuch am Arm.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 228, unterarm: 212, oberschenkel: 372, unterschenkel: 356 }`
- **Gesichter (`gefuehl(fig, name)`):** grinsen, neutral, ernst, wut, schrei, traurig, schreck, lachen
- **Verwendet in Szenen:** D04, E07, E10, F06, G03, G04, G06, G07, G08, H01, H02, H03, J12

- **Farben (Hex aus dem Code):** haut `#f0c29a` · hautS `#c98a60` · hautL `#8a4a2c` · hautH `#fde0c2` · hemd `#f4f1ea` · hemdS `#b7b4c6` · hemdL `#8f8ca2` · hara `#3d8a46` · haraS `#245c30` · haraL `#1a4524` · haraH `#74bd7c` · hose `#26272f` · hoseS `#101016` · hoseL `#6b6e84` · hoseH `#8185a0` · stiefel `#1d1d22` · haar `#5fbf72` · haarS `#2f8a48` · haarL `#236b38` · haarH `#a9e8b4` · tuch `#1b1b1f` · tuchL `#6b6e84` · gold `#e3b23c` · goldS `#a87a1c` · scheideW `#f2f2f0` · scheideS `#24242b` · itoW `#f8f6ef` · itoS `#1a1a20` · dmetall `#4a4038` · klinge `#e4eaf2` · klingeL `#7b8798` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#fbdcc4` · knopf `#e6e2d8`

Aus dem Kopf der Datei (wörtlich):

> figur_zoro_plus.js – Zoro (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gebaut nach figur_ruffy_plus.js (Alis Vorbild).
> Fassung East Blue, vor dem Zeitsprung: 1,78 m (Ruffy 1,74 m, gleicher Pixel-Maßstab), muskulös mit V-Form, kurze grüne Stachelhaare,
> beide Augen offen (keine Augennarbe), drei goldene Tropfen-Ohrringe am LINKEN Ohr (Bild rechts) mit Ring durchs Ohrläppchen,
> weißes kurzärmliges Hemd mit drei Knöpfen am Kragen, grüner Haramaki, schwarze Hose in schwarzen Stiefeln, schwarzes Kopftuch am
> LINKEN Oberarm (Bild rechts), drei Schwerter an der RECHTEN Hüfte (Bild links): Wado Ichimonji (weißer Griff, weiße Scheide) + zwei schwarze.
> Gesicht nach Alis Zoro final_v1 (nur Merkmale): kantiger V-Kiefer, schmale Augen mit kräftigem Lidstrich, dünne schwarze Brauen, schiefes Grinsen.
> FARBEN: Haut f0c29a · Haar 5fbf72 (Schatten 2f8a48, Glanz a9e8b4) · Hemd f4f1ea · Haramaki 3d8a46 · Hose 26272f · Stiefel 1d1d22 ·
> Tuch 1b1b1f · Gold e3b23c · Scheide weiß f2f2f0 / schwarz 24242b · Griffband weiß f8f6ef / schwarz 1a1a20 · Klinge e4eaf2. Siehe F.
> API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere. Dazu zustand.halten (Schwert in der Hand),
> zustand.gezogen (Wado-Scheide leer), zustand.armReihe (Zeichenfolge der vorderen Arme), fig.griff(i, d) = Punkt auf dem Griff von Schwert i.


### F1.9 Zoro – weitere Fassungen (Pfahl, Blut, nach 2 Jahren)

![zorox](../bilder/figuren/zorox.jpg)

- **Datei:** `flach2d/figur_zorox_plus.js` (609 Zeilen)
- **Aufruf:** `import { erstelleZoroX } from '/flach2d/figur_zorox_plus.js';` → `erstelleZoroX(stil, { x = 540, y = 230, massstab = 1, fassung = 'nach2' } = {})`
- **Optionen erstelleZoroX:** `fassung` (Standard 'nach2' } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleZoroX, { x, y: ort.boden, massstab, ebene: 60, name: 'zorox', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** fassung 'pfahl': gefesselt am Kreuzpfahl. 'blut': zerrissen. 'nach2': grüner Mantel, Narbe über dem linken Auge, rote Schärpe.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 228, unterarm: 212, oberschenkel: 372, unterschenkel: 356 }`
- **Gesichter (`gefuehl(fig, name)`):** grinsen, neutral, ernst, wut, schrei, traurig, schreck, lachen, trotzig, erschoepft
- **Verwendet in Szenen:** D03, D04, K01, L01, N05, O11, P01, P02, P03, P04

- **Farben (Hex aus dem Code):** haut `#f0c29a` · hautS `#c98a60` · hautL `#8a4a2c` · hautH `#fde0c2` · hemd `#f4f1ea` · hemdS `#b7b4c6` · hemdL `#8f8ca2` · hara `#3d8a46` · haraS `#245c30` · haraL `#1a4524` · haraH `#74bd7c` · hose `#26272f` · hoseS `#101016` · hoseL `#6b6e84` · hoseH `#8185a0` · stiefel `#1d1d22` · haar `#5fbf72` · haarS `#2f8a48` · haarL `#236b38` · haarH `#a9e8b4` · tuch `#1b1b1f` · tuchL `#6b6e84` · gold `#e3b23c` · goldS `#a87a1c` · scheideW `#f2f2f0` · scheideS `#24242b` · itoW `#f8f6ef` · itoS `#1a1a20` · dmetall `#4a4038` · klinge `#e4eaf2` · klingeL `#7b8798` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#fbdcc4` · knopf `#e6e2d8` · blut `#9b1c1c` · blutD `#6a0e10` · staub `#9a8566` · rot `#c0282c` · rotS `#7a1418` · rotL `#4d0c10` · rotH `#e8625c` · mantel `#2f5d3a`

Aus dem Kopf der Datei (wörtlich):

> figur_zorox_plus.js – Zoro, weitere Fassungen (Kopie von figur_zoro_plus.js, dort nichts geändert; Gesicht und Kopf-Design bleiben gleich). Stil „Tusche Plus“ (24.12.2026).
> erstelleZoroX(stil, { x, y, massstab, fassung }) – fassung:
> 'pfahl' – an den Pfahl gebunden (Shells Town): ohne Schwerter, schwarzes Kopftuch um den Kopf (Stirnband mit Knoten), Arme seitlich am Querholz festgebunden,
> Seile um Brust, Bauch, Oberschenkel, Handgelenke und Knöchel, staubig; Pose „pfahl“ (erschöpft, Kopf gesenkt), Gesicht „trotzig“ (halb offene Augen, schiefes Grinsen).
> 'blut'  – wie East Blue, aber zerrissen (Risse im Hemd, ausgefranste Ärmel, Riss am Knie) und dezent blutverschmiert (dunkelrote Streifen/Flecken, kein Detail); Pose „verschraenkt“.
> 'nach2' – nach zwei Jahren: langer dunkelgrüner Mantel offen über nacktem Oberkörper mit langer Brustnarbe, rote Schärpe mit hängenden Enden, Narbe über dem LINKEN Auge
> (Bild rechts) bei geschlossenem Auge, drei Schwerter an der RECHTEN Hüfte (Bild links), schwarzes Tuch am linken Oberarm über dem Ärmel.
> Posen: stehen, griff, gezogen, verschraenkt, pfahl, schwur (Wado Ichimonji aufrecht vor sich in der Hand, andere Faust auf dem Herz), weg (wird weggeschleudert, fliegt: POSEN_LUFT).
> Gesichter wie Zoro plus „trotzig“ und „erschoepft“. Maße, Skelett und Schnittstelle (drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere) wie figur_zoro_plus.js.
> FARBEN zusätzlich: Blut 9b1c1c · Staub 9a8566 · Schärpe c0282c (S 7a1418) · Mantel 2f5d3a (S 1b3a24, Glanz 5f9a6c) · Seil b89a62 · Holz 9a6a3a · Narbe 8f2f34.
> figur_zoro_plus.js – Zoro (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gebaut nach figur_ruffy_plus.js (Alis Vorbild).
> Fassung East Blue, vor dem Zeitsprung: 1,78 m (Ruffy 1,74 m, gleicher Pixel-Maßstab), muskulös mit V-Form, kurze grüne Stachelhaare,
> beide Augen offen (keine Augennarbe), drei goldene Tropfen-Ohrringe am LINKEN Ohr (Bild rechts) mit Ring durchs Ohrläppchen,
> weißes kurzärmliges Hemd mit drei Knöpfen am Kragen, grüner Haramaki, schwarze Hose in schwarzen Stiefeln, schwarzes Kopftuch am
> LINKEN Oberarm (Bild rechts), drei Schwerter an der RECHTEN Hüfte (Bild links): Wado Ichimonji (weißer Griff, weiße Scheide) + zwei schwarze.
> Gesicht nach Alis Zoro final_v1 (nur Merkmale): kantiger V-Kiefer, schmale Augen mit kräftigem Lidstrich, dünne schwarze Brauen, schiefes Grinsen.
> FARBEN: Haut f0c29a · Haar 5fbf72 (Schatten 2f8a48, Glanz a9e8b4) · Hemd f4f1ea · Haramaki 3d8a46 · Hose 26272f · Stiefel 1d1d22 ·
> Tuch 1b1b1f · Gold e3b23c · Scheide weiß f2f2f0 / schwarz 24242b · Griffband weiß f8f6ef / schwarz 1a1a20 · Klinge e4eaf2. Siehe F.
> API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere. Dazu zustand.halten (Schwert in der Hand),
> zustand.gezogen (Wado-Scheide leer), zustand.armReihe (Zeichenfolge der vorderen Arme), fig.griff(i, d) = Punkt auf dem Griff von Schwert i.


### F1.10 Nami (East Blue)

![nami](../bilder/figuren/nami.jpg)

- **Datei:** `flach2d/figur_nami_plus.js` (403 Zeilen)
- **Aufruf:** `import { erstelleNami } from '/flach2d/figur_nami_plus.js';` → `erstelleNami(stil, { x = 540, y = 230, massstab = 1, tattoo = false } = {})`
- **Optionen erstelleNami:** `tattoo` (Standard false } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleNami, { x, y: ort.boden, massstab, ebene: 60, name: 'nami', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Kurzes oranges Haar, blau-weiß gestreiftes Shirt, oranger Minirock, Sandalen. Tattoo über Option.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 205, unterarm: 192, oberschenkel: 360, unterschenkel: 350 }`
- **Gesichter (`gefuehl(fig, name)`):** frech, lachen, neutral, ernst, wut, traurig, schreck, genervt
- **Verwendet in Szenen:** E01, E02, E03, E07, F02, G03, G04, G06, G07, G08, H02, J12

- **Farben (Hex aus dem Code):** haut `#f7d0ac` · hautS `#d69a72` · hautL `#9a5636` · hautH `#ffe8d0` · nagel `#fde0d0` · wange `#e8907a` · haar `#ee7a22` · haarS `#b5501a` · haarL `#7a300c` · haarH `#ffb760` · braue `#9c4514` · shirt `#fbfbf6` · shirtS `#b9c3d6` · shirtL `#6c7a96` · streif `#2f6fc4` · streifS `#1e4788` · rock `#f39a1f` · rockS `#b86414` · rockL `#7a3c0a` · rockH `#ffc35e` · ring `#fdfdf8` · ringS `#b9c0cc` · sand `#8a5230` · sandS `#55301a` · gold `#f3c93c` · goldS `#a8761c` · tattoo `#2b5fae` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · traene `#bfe4fb`

Aus dem Kopf der Datei (wörtlich):

> figur_nami_plus.js – Nami (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gebaut nach figur_ruffy_plus.js (gleicher Zeichner,
> gleicher Pixel-Maßstab: Ruffy 1,74 m = 1479 → Nami 1,70 m = 1445 bis zum Scheitel). Eigenes Skelett: schmale Schultern, Taille, Hüfte, schlanke Glieder.
> Fassung East Blue, vor dem Zeitsprung (opwiki „Erscheinung“ + FIGUREN_REFERENZ.md): oranges kurzes Haar (kinnlang), längere Strähne vor dem
> LINKEN Ohr (Bild rechts), große braune Augen mit Wimpern, weißes kurzärmliges Shirt mit blauen Querstreifen, oranger Minirock mit je einem
> weißen Ring an den Seiten, braune Sandalen mit kleinem Absatz, goldener Armreif am LINKEN Handgelenk (Bild rechts).
> Tattoo am linken Oberarm: Parameter tattoo (Standard aus; an = blaues Windrad + Orange). Standard-Gesicht: freches Lächeln.
> FARBEN: Haut 0xf7d0ac · Haar 0xee7a22 · Auge (Iris) 0x9a5426 · Shirt 0xfbfbf6 · Streifen 0x2f6fc4 · Rock 0xf39a1f · Ringe 0xfdfdf8 ·
> Sandalen 0x8a5230 · Armreif 0xf3c93c · Tattoo 0x2b5fae. Alle Töne mit Schatten/Rücklicht/Linie/Glanz in F und C.
> API wie Ruffy: pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere, drehe; fig.zustand stufenlos.


### F1.11 Nami – weitere Fassungen (Arlong Park, nach 2 Jahren)

![namix](../bilder/figuren/namix.jpg)

- **Datei:** `flach2d/figur_namix_plus.js` (539 Zeilen)
- **Aufruf:** `import { erstelleNamiX } from '/flach2d/figur_namix_plus.js';` → `erstelleNamiX(stil, { x = 540, y = 230, massstab = 1, tattoo = true, fassung = 'arlong' } = {})`
- **Optionen erstelleNamiX:** `tattoo` (Standard true), `fassung` (Standard 'arlong' } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleNamiX, { x, y: ort.boden, massstab, ebene: 60, name: 'namix', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** 'arlong': ärmelloses Streifentop, Tattoo sichtbar, Messer, kniet und weint, trägt den Strohhut. 'nach2': lange Haare, Bikini-Oberteil, Jeans.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 205, unterarm: 192, oberschenkel: 360, unterschenkel: 350 }`
- **Gesichter (`gefuehl(fig, name)`):** frech, lachen, neutral, ernst, wut, traurig, schreck, weinen, genervt
- **Verwendet in Szenen:** E08, E09, E10, K01, L01, N05, O11, P01, P02, P03, P04

- **Farben (Hex aus dem Code):** haut `#f7d0ac` · hautS `#d69a72` · hautL `#9a5636` · hautH `#ffe8d0` · nagel `#fde0d0` · wange `#e8907a` · haar `#ee7a22` · haarS `#b5501a` · haarL `#7a300c` · haarH `#ffb760` · braue `#9c4514` · shirt `#fbfbf6` · shirtS `#b9c3d6` · shirtL `#6c7a96` · streif `#2f6fc4` · streifS `#1e4788` · rock `#f39a1f` · rockS `#b86414` · rockL `#7a3c0a` · rockH `#ffc35e` · ring `#fdfdf8` · ringS `#b9c0cc` · sand `#8a5230` · sandS `#55301a` · gold `#f3c93c` · goldS `#a8761c` · tattoo `#2b5fae` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · traene `#bfe4fb` · jeans `#3d6fb0` · jeansS `#234a86` · jeansL `#14305c` · jeansH `#7aa6e0` · leder `#5a3a22` · lederS `#33200f` · lederH `#9a6a3a` · stahl `#dfe6ee` · stahlL `#7b8798` · hut `#f2cd5e` · hutS `#c48d2e` · hutU `#8f6220` · hutL `#a8742a`

Aus dem Kopf der Datei (wörtlich):

> figur_namix_plus.js – Nami, weitere Fassungen (Kopie von figur_nami_plus.js, dort nichts geändert; Gesicht und Kopf-Design bleiben gleich). Stil „Tusche Plus“ (24.12.2026).
> erstelleNamiX(stil, { x, y, massstab, fassung }) – fassung:
> 'arlong' – Arlong Park: ärmelloses blau gestreiftes Top, oranger Minirock, Tattoo (blaues Windrad + Orange) deutlich sichtbar am LINKEN Oberarm/Schulter (Bild rechts).
> 'nach2'  – nach dem Zeitsprung: lange orange Haare (bis zur Mitte des Rückens, zwei Strähnen vorn über den Schultern), blau-weiß gestreiftes Bikini-Oberteil, Jeans mit Gürtel, Tattoo.
> (Wiki war nicht abrufbar, 402: Outfit nach Wissen – Farben bitte bei Bedarf prüfen.)
> Posen: stehen, huefte, zeigen, jubel, stechen (hält ein Messer an die eigene linke Schulter, zurückhaltend: keine Wunde), knien_weinen (kniet, Hände vor der Brust, weint),
> hut_auf (trägt Ruffys Strohhut, weint, Hand am Hutrand), naehen (kniet, hält den Hut vor sich und näht ihn mit Nadel und Faden).
> Gesichter wie Nami plus „weinen“ (Mund offen, Tränen). Knien: nur die Oberschenkel sind sichtbar (Unterschenkel liegen hinter den Knien).
> FARBEN zusätzlich: Jeans 3d6fb0 (S 234a86) · Gürtel 5a3a22 · Hut f2cd5e (Band c9222b, wie Ruffy) · Messer Klinge dfe6ee, Griff 5a3a22 · Faden e8e8e0.
> figur_nami_plus.js – Nami (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gebaut nach figur_ruffy_plus.js (gleicher Zeichner,
> gleicher Pixel-Maßstab: Ruffy 1,74 m = 1479 → Nami 1,70 m = 1445 bis zum Scheitel). Eigenes Skelett: schmale Schultern, Taille, Hüfte, schlanke Glieder.
> Fassung East Blue, vor dem Zeitsprung (opwiki „Erscheinung“ + FIGUREN_REFERENZ.md): oranges kurzes Haar (kinnlang), längere Strähne vor dem
> LINKEN Ohr (Bild rechts), große braune Augen mit Wimpern, weißes kurzärmliges Shirt mit blauen Querstreifen, oranger Minirock mit je einem
> weißen Ring an den Seiten, braune Sandalen mit kleinem Absatz, goldener Armreif am LINKEN Handgelenk (Bild rechts).
> Tattoo am linken Oberarm: Parameter tattoo (Standard aus; an = blaues Windrad + Orange). Standard-Gesicht: freches Lächeln.
> FARBEN: Haut 0xf7d0ac · Haar 0xee7a22 · Auge (Iris) 0x9a5426 · Shirt 0xfbfbf6 · Streifen 0x2f6fc4 · Rock 0xf39a1f · Ringe 0xfdfdf8 ·
> Sandalen 0x8a5230 · Armreif 0xf3c93c · Tattoo 0x2b5fae. Alle Töne mit Schatten/Rücklicht/Linie/Glanz in F und C.
> API wie Ruffy: pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere, drehe; fig.zustand stufenlos.


### F1.12 Lysop (East Blue)

![lysop](../bilder/figuren/lysop.jpg)

- **Datei:** `flach2d/figur_lysop_plus.js` (512 Zeilen)
- **Aufruf:** `import { erstelleLysop } from '/flach2d/figur_lysop_plus.js';` → `erstelleLysop(stil, { x = 540, y = 230, massstab = 1 } = {})`
- **Im Film:** `figur(b, erstelleLysop, { x, y: ort.boden, massstab, ebene: 60, name: 'lysop', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Lange Nase, schwarze Locken, Kopftuch mit Brille, braune Latzhose, Umhängetasche, Schleuder.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 220, unterarm: 208, oberschenkel: 370, unterschenkel: 350, boden: 70 }`
- **Gesichter (`gefuehl(fig, name)`):** angeber, grinsen, lachen, neutral, ernst, wut, schrei, traurig, schreck
- **Verwendet in Szenen:** E04, E05, E07, E10, F06, G01, H02, J12

- **Farben (Hex aus dem Code):** haut `#d6a274` · hautS `#a86c44` · hautL `#6e3c22` · hautH `#f0c79c` · lippe `#c88e69` · lippeS `#a06846` · hose `#8b5a33` · hoseS `#57331a` · hoseL `#3d220f` · hoseH `#b5804f` · tuch `#82663c` · tuchS `#54401f` · tuchK `#4a3516` · tuchK2 `#b08f58` · schaerpe `#f4f0e6` · schaerpeS `#b9b3a4` · schaerpeL `#7d776a` · stiefel `#c79a64` · stiefelS `#8e6238` · stiefelL `#5e3c1c` · stiefelH `#e8c592` · sohle `#6a4526` · tasche `#d9ad3f` · tascheS `#9b7420` · klappe `#9a6a34` · klappeS `#63401a` · gurt `#74502a` · band `#f2f4f8` · bandB `#2f6fd0` · brille `#4a4850` · glas `#8fd0c4` · glasS `#5aa79c` · haar `#17161d` · haarH `#565b78` · knopf `#e0b848` · holz `#9a6a3a` · gummi `#2a2426` · leder `#5a3a22` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#edc7a4` · schraffFarbe `#6a6658`

Aus dem Kopf der Datei (wörtlich):

> figur_lysop_plus.js – Lysop (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gebaut nach figur_ruffy_plus.js (dort nichts geändert).
> Fassung East Blue, vor dem Zeitsprung. Merkmale (opwiki „Erscheinung“, gelesen 19.12. und 24.12.): 1,76 m, schwarzes lockiges Haar,
> ca. 13 cm lange Nase, ziemlich dicke Lippen, braunes kariertes Kopftuch mit Zielbrille darüber, braune Latzhose (Oberkörper darunter nackt),
> weißes Tuch um die Hüfte, hellbraune Stiefel, Umhängetasche (darin Munition und die Schleuder), blau-weiß gestreiftes Schweißband am LINKEN
> Unterarm (Bild rechts). Nicht im Wiki, nach Wissen: Tasche gelb mit brauner Klappe, Riemen über die rechte Schulter, Brille dunkler Rahmen mit
> grünlichen Gläsern, Schleuder aus Holz mit schwarzem Gummi, drei Wimpern außen am Auge.
> Körperbau: schlank und schlaksig, keine Muskeln, schmale Schultern, lange Arme; Haut dunkler als Ruffy.
> FARBEN: siehe F. Maßstab wie Ruffy (850 Pixel je Meter, Sohle bei y = −2). API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere.
> Dazu fig.zustand: halte.L/R = 'schleuder' (Schleuder fest in der Faust), zug (andere Hand zieht das Gummi), nase (−1 Bild links … +1 Bild rechts), lidX (ein Auge zu).


### F1.13 Lysop – weitere Fassungen (Sogeking, Heulen, Kampf, nach 2 Jahren)

![lysopx](../bilder/figuren/lysopx.jpg)

- **Datei:** `flach2d/figur_lysopx_plus.js` (651 Zeilen)
- **Aufruf:** `import { erstelleLysopX } from '/flach2d/figur_lysopx_plus.js';` → `erstelleLysopX(stil, { x = 540, y = 230, massstab = 1, fassung = 'sogeking' } = {})`
- **Optionen erstelleLysopX:** `fassung` (Standard 'sogeking' } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleLysopX, { x, y: ort.boden, massstab, ebene: 60, name: 'lysopx', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** 'sogeking': Maske mit Strahlenkranz, roter Umhang, große Schleuder. 'heulen', 'kampf' (Verbände, Rucksack), 'nach2' (muskulös, Hut).
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 220, unterarm: 208, oberschenkel: 370, unterschenkel: 350, boden: 70 }`
- **Gesichter (`gefuehl(fig, name)`):** angeber, grinsen, lachen, neutral, ernst, wut, schrei, traurig, schreck, heulen, erschoepft
- **Verwendet in Szenen:** G01, G03, G04, G06, G07, G08, G09, L01, O11, P03, P04

- **Farben (Hex aus dem Code):** haut `#d6a274` · hautS `#a86c44` · hautL `#6e3c22` · hautH `#f0c79c` · lippe `#c88e69` · lippeS `#a06846` · hose `#8b5a33` · hoseS `#57331a` · hoseL `#3d220f` · hoseH `#b5804f` · tuch `#82663c` · tuchS `#54401f` · tuchK `#4a3516` · tuchK2 `#b08f58` · schaerpe `#f4f0e6` · schaerpeS `#b9b3a4` · schaerpeL `#7d776a` · stiefel `#c79a64` · stiefelS `#8e6238` · stiefelL `#5e3c1c` · stiefelH `#e8c592` · sohle `#6a4526` · tasche `#d9ad3f` · tascheS `#9b7420` · klappe `#9a6a34` · klappeS `#63401a` · gurt `#74502a` · band `#f2f4f8` · bandB `#2f6fd0` · brille `#4a4850` · glas `#8fd0c4` · glasS `#5aa79c` · haar `#17161d` · haarH `#565b78` · knopf `#e0b848` · holz `#9a6a3a` · gummi `#2a2426` · leder `#5a3a22` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#edc7a4` · rot `#c4262e` · rotS `#7a1418`

Aus dem Kopf der Datei (wörtlich):

> figur_lysopx_plus.js – Lysop, weitere Fassungen (Kopie von figur_lysop_plus.js, dort nichts geändert; Gesicht und Kopf-Design bleiben gleich). Stil „Tusche Plus“ (24.12.2026).
> erstelleLysopX(stil, { x, y, massstab, fassung }) – fassung:
> 'sogeking' – Maske (dunkel, lange Nase, runde Augenlöcher, breites Grinsen) vor einem gelben Strahlenkranz, roter Umhang mit Spange, Latzhose; die große Schleuder Kabuto
> (1,7-fache Größe) in der Faust. Pose zielen_hoch: schießt schräg nach oben auf eine Flagge.
> 'heulen'   – normaler Lysop; Gesicht „heulen“: Augen zugekniffen, Mund weit offen, Tränenströme und Rotz an der Nase; Pose heulen: Arme weit ausgestreckt.
> 'kampf'    – verbunden nach dem Kampf: Kopfverband, Pflaster auf der Wange, Brustverband, Schweißband als Verband; Rucksack mit Bettrolle; Posen erschoepft, gehen (geht weg).
> 'nach2'    – nach zwei Jahren: muskulöser (breiterer Rumpf, kräftigere Arme, Brust- und Bauchlinien), Hosenträger über nacktem Oberkörper, brauner Hut mit Schutzbrille.
> (Wiki war nicht abrufbar, 402: Outfit nach Wissen – Farben bitte bei Bedarf prüfen.)
> Gesichter wie Lysop plus „heulen“ und „erschoepft“. Maße, Skelett und Schnittstelle wie figur_lysop_plus.js.
> FARBEN zusätzlich: Umhang c4262e (S 7a1418) · Strahlen f5c518 · Maske 2c3340 · Verband f4f0e6 · Rucksack 8a6a3c · Hut 6b4a2a.
> figur_lysop_plus.js – Lysop (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gebaut nach figur_ruffy_plus.js (dort nichts geändert).
> Fassung East Blue, vor dem Zeitsprung. Merkmale (opwiki „Erscheinung“, gelesen 19.12. und 24.12.): 1,76 m, schwarzes lockiges Haar,
> ca. 13 cm lange Nase, ziemlich dicke Lippen, braunes kariertes Kopftuch mit Zielbrille darüber, braune Latzhose (Oberkörper darunter nackt),
> weißes Tuch um die Hüfte, hellbraune Stiefel, Umhängetasche (darin Munition und die Schleuder), blau-weiß gestreiftes Schweißband am LINKEN
> Unterarm (Bild rechts). Nicht im Wiki, nach Wissen: Tasche gelb mit brauner Klappe, Riemen über die rechte Schulter, Brille dunkler Rahmen mit
> grünlichen Gläsern, Schleuder aus Holz mit schwarzem Gummi, drei Wimpern außen am Auge.
> Körperbau: schlank und schlaksig, keine Muskeln, schmale Schultern, lange Arme; Haut dunkler als Ruffy.
> FARBEN: siehe F. Maßstab wie Ruffy (850 Pixel je Meter, Sohle bei y = −2). API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere.
> Dazu fig.zustand: halte.L/R = 'schleuder' (Schleuder fest in der Faust), zug (andere Hand zieht das Gummi), nase (−1 Bild links … +1 Bild rechts), lidX (ein Auge zu).


### F1.14 Sanji (East Blue)

![sanji](../bilder/figuren/sanji.jpg)

- **Datei:** `flach2d/figur_sanji_plus.js` (446 Zeilen)
- **Aufruf:** `import { erstelleSanji } from '/flach2d/figur_sanji_plus.js';` → `erstelleSanji(stil, { x = 540, y = 230, massstab = 1, rauch = true, zigarette = true } = {})`
- **Optionen erstelleSanji:** `rauch` (Standard true), `zigarette` (Standard true } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleSanji, { x, y: ort.boden, massstab, ebene: 60, name: 'sanji', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Blondes Haar über dem linken Auge, Kringel-Braue, schwarzer Anzug, blaues Hemd, Zigarette mit Rauch.
- **Gesichter (`gefuehl(fig, name)`):** laessig, neutral, ernst, wut, traurig, schreck, lachen, verliebt
- **Verwendet in Szenen:** E06, E07, E10, G03, G04, G06, G07, G08, H02, H03, J12

- **Farben (Hex aus dem Code):** haut `#f3c9a4` · hautS `#cf9068` · hautL `#8a4a2c` · hautH `#fde4c8` · nagel `#fbdcc4` · haar `#f2d25c` · haarS `#c79a30` · haarL `#8f6a1c` · haarH `#fff0a8` · braue `#1e1812` · anzug `#24252f` · anzugS `#121218` · anzugL `#6a7290` · anzugH `#4c5270` · anzugD `#08080c` · hemd `#4f86d0` · hemdS `#2f5a9e` · hemdL `#1f3f78` · hemdH `#8ab6ee` · streifen `#9cc2f2` · krawatte `#1b1b22` · knopf `#e0ab3a` · knopfS `#9a6c1c` · schuh `#1d1c22` · schuhS `#0c0b0e` · schuhH `#8e94aa` · sohle `#3a3038` · zig `#f6f2e8` · zigS `#cfc8b8` · filter `#d9a05a` · glut `#f0642a` · asche `#8f8f92` · rauch `#dfe2e8` · herz `#e8336a` · rot `#e8788a` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e`

Aus dem Kopf der Datei (wörtlich):

> figur_sanji_plus.js – Sanji (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gleiche Machart und Schnittstelle wie figur_ruffy_plus.js.
> Fassung East Blue / Baratie (vor dem Zeitsprung), 1,77 m (Ruffy 1,74 m im selben Pixel-Maßstab: 1 m ≈ 850 Einheiten).
> Merkmale (opwiki „Erscheinung“ + Alis abgenommener Sanji v3): schlank mit langen Beinen, glattes blondes Haar, das das LINKE Auge
> (Bild rechts) verdeckt, sichtbare rechte Braue mit Kringel am äußeren Ende (nach oben gekringelt), Zigarette im Mundwinkel mit Rauchfaden,
> schwarzer Zweireiher mit 2 × 3 Goldknöpfen, blaues Nadelstreifen-Hemd, schwarze Krawatte, schwarze Anzughose, schwarze Lederschuhe, kein Kinnbart.
> Eigene Züge: schmales Gesicht mit V-Kinn, halb geschlossenes schmales Auge, spitze Nase (Linie nach Bild rechts), schiefes Lächeln.
> FARBEN (F): Haut f3c9a4 · Haar f2d25c / Schatten c79a30 / Glanz fff0a8 · Anzug 24252f / Schatten 121218 / Naht 6a7290 · Hemd 4f86d0 / Streifen 9cc2f2
> Krawatte 1b1b22 · Knopf e0ab3a · Schuh 1d1c22 / Sohle 3a3038 · Zigarette f6f2e8 / Filter d9a05a / Glut f0642a · Braue 1e1812 · Herz e8336a
> Schnittstelle: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere. Zusatz: Option rauch / zigarette, fig.zustand.rauch (0..1),
> .rauchZeit (Phase für Animation), .zigarette, Hand 'tasche' (Hand steckt in der Hosentasche, Daumen draußen), Gesicht 'verliebt' (Herz-Auge).


### F1.15 Sanji – weitere Fassungen (Hochzeit, Regen, nach 2 Jahren)

![sanjix](../bilder/figuren/sanjix.jpg)

- **Datei:** `flach2d/figur_sanjix_plus.js` (526 Zeilen)
- **Aufruf:** `import { erstelleSanjiX } from '/flach2d/figur_sanjix_plus.js';` → `erstelleSanjiX(stil, { x = 540, y = 230, massstab = 1, rauch = true, zigarette = true, fassung = 'nach2' } = {})`
- **Optionen erstelleSanjiX:** `rauch` (Standard true), `zigarette` (Standard true), `fassung` (Standard 'nach2' } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleSanjiX, { x, y: ort.boden, massstab, ebene: 60, name: 'sanjix', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** 'hochzeit': weißer Anzug mit Rose. 'regen': nass, Bento-Korb. 'nach2': Haar auf der anderen Seite, Kinnbart.
- **Gesichter (`gefuehl(fig, name)`):** laessig, neutral, ernst, wut, traurig, schreck, lachen, weinen, verliebt
- **Verwendet in Szenen:** K01, L01, N01, N02, N02b, N03, N05, P03, P04

- **Farben (Hex aus dem Code):** haut `#f3c9a4` · hautS `#cf9068` · hautL `#8a4a2c` · hautH `#fde4c8` · nagel `#fbdcc4` · haar `#f2d25c` · haarS `#c79a30` · haarL `#8f6a1c` · haarH `#fff0a8` · braue `#1e1812` · anzug `#24252f` · anzugS `#121218` · anzugL `#6a7290` · anzugH `#4c5270` · anzugD `#08080c` · hemd `#4f86d0` · hemdS `#2f5a9e` · hemdL `#1f3f78` · hemdH `#8ab6ee` · streifen `#9cc2f2` · krawatte `#1b1b22` · knopf `#e0ab3a` · knopfS `#9a6c1c` · schuh `#1d1c22` · schuhS `#0c0b0e` · schuhH `#8e94aa` · sohle `#3a3038` · zig `#f6f2e8` · zigS `#cfc8b8` · filter `#d9a05a` · glut `#f0642a` · asche `#8f8f92` · rauch `#dfe2e8` · herz `#e8336a` · rot `#e8788a` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · korb `#b9873f` · korbS `#7e5522` · korbL `#4a2f10` · korbH `#e0b868` · lack `#c4262e` · lackS `#7a1418`

Aus dem Kopf der Datei (wörtlich):

> figur_sanjix_plus.js – Sanji, weitere Fassungen (Kopie von figur_sanji_plus.js, dort nichts geändert; Gesicht und Kopf-Design bleiben gleich). Stil „Tusche Plus“ (24.12.2026).
> erstelleSanjiX(stil, { x, y, massstab, fassung, rauch, zigarette }) – fassung:
> 'hochzeit' – Whole Cake Island: weißer Anzug (Weiß/Creme, Goldknöpfe), weißes Hemd, weinrote Krawatte, rote Rose am Revers, dunkle Schuhe.
> 'regen'    – klatschnass im Regen: dunklerer Anzug mit blauem Nässe-Glanz, Haare dunkler und als Strähnen im Gesicht klebend, Tropfen an Haar, Kinn und Schultern; hält einen Korb (Bento: rote Box + Reisbällchen).
> 'nach2'    – nach dem Zeitsprung: Haarvorhang auf der ANDEREN Seite (rechtes Auge, Bild links, verdeckt; linkes Auge sichtbar, schmal und kühl, kein rundes Auge), Kinnbart (Ziegenbart), schwarzer Anzug.
> (Wiki war nicht abrufbar, 402: Outfit nach Wissen – Farben bitte bei Bedarf prüfen.)
> Posen: stehen, taschen, tritt (hoher Seitentritt, Arme zum Gleichgewicht; Luftpose), verliebt, abwenden (dreht sich weg, Hand vor dem Gesicht), stehen_korb (Korb in der linken Hand), weinen (Kopf gesenkt, wischt sich die Wange).
> Gesichter wie Sanji plus „weinen“ (Mund offen, dicke Tränen). Zigarette + Rauch bleiben (Option zigarette: false schaltet ab).
> FARBEN zusätzlich: Weißanzug f2f0ea (S cfcbc1) · Hemd weiß fbfbfd · Krawatte 8e1c34 · Rose c4263e / Blatt 3d7a3a · Regen: Anzug 1a1b24, Glanz 6c7ca8, Haar nass caa83c · Korb b9873f (S 7e5522) · Bento-Box c4262e · Reis fbfaf5 · Nori 1f2a22 · Bart d8b445.
> figur_sanji_plus.js – Sanji (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gleiche Machart und Schnittstelle wie figur_ruffy_plus.js.
> Fassung East Blue / Baratie (vor dem Zeitsprung), 1,77 m (Ruffy 1,74 m im selben Pixel-Maßstab: 1 m ≈ 850 Einheiten).
> Merkmale (opwiki „Erscheinung“ + Alis abgenommener Sanji v3): schlank mit langen Beinen, glattes blondes Haar, das das LINKE Auge
> (Bild rechts) verdeckt, sichtbare rechte Braue mit Kringel am äußeren Ende (nach oben gekringelt), Zigarette im Mundwinkel mit Rauchfaden,
> schwarzer Zweireiher mit 2 × 3 Goldknöpfen, blaues Nadelstreifen-Hemd, schwarze Krawatte, schwarze Anzughose, schwarze Lederschuhe, kein Kinnbart.
> Eigene Züge: schmales Gesicht mit V-Kinn, halb geschlossenes schmales Auge, spitze Nase (Linie nach Bild rechts), schiefes Lächeln.
> FARBEN (F): Haut f3c9a4 · Haar f2d25c / Schatten c79a30 / Glanz fff0a8 · Anzug 24252f / Schatten 121218 / Naht 6a7290 · Hemd 4f86d0 / Streifen 9cc2f2
> Krawatte 1b1b22 · Knopf e0ab3a · Schuh 1d1c22 / Sohle 3a3038 · Zigarette f6f2e8 / Filter d9a05a / Glut f0642a · Braue 1e1812 · Herz e8336a
> Schnittstelle: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere. Zusatz: Option rauch / zigarette, fig.zustand.rauch (0..1),
> .rauchZeit (Phase für Animation), .zigarette, Hand 'tasche' (Hand steckt in der Hosentasche, Daumen draußen), Gesicht 'verliebt' (Herz-Auge).


### F1.16 Chopper

![chopper](../bilder/figuren/chopper.jpg)

- **Datei:** `flach2d/figur_chopper_plus.js` (262 Zeilen)
- **Aufruf:** `import { erstelleChopper } from '/flach2d/figur_chopper_plus.js';` → `erstelleChopper(stil, { x = 540, y = 230, massstab = 1, nach2 = false } = {})`
- **Optionen erstelleChopper:** `nach2` (Standard false } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleChopper, { x, y: ort.boden, massstab, ebene: 60, name: 'chopper', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Kleines Rentier, braunes Fell, blaue Nase, rosa Zylinder mit weißem Kreuz, Geweih (eins geflickt), weinrote Hose, Hufe.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 80, unterarm: 75, oberschenkel: 70, unterschenkel: 65 }`
- **Gesichter (`gefuehl(fig, name)`):** normal, neutral, ernst, wut, traurig, schreck, lachen, gluecklich_traenen
- **Verwendet in Szenen:** F02, G03, G04, G06, G07, G08, H02, J12, L01, P01, P02, P03, P04

- **Farben (Hex aus dem Code):** fell `#9a5a2c` · fellS `#6a3a18` · fellL `#4a2810` · fellH `#c88a50` · fellR `#84481f` · creme `#f2dcb4` · cremeS `#c8a878` · cremeL `#8a6a40` · cremeH `#fff4dc` · huf `#6a4a34` · hufS `#3a2418` · hufL `#1e120a` · hufH `#9a7a5a` · nase `#3aa8f4` · naseS `#1c6cb8` · naseL `#0c3a78` · naseH `#c8ecff` · hut `#f26a9c` · hutS `#b83a6c` · hutL `#701a3a` · hutH `#ffa8c8` · kreuz `#fdfdfb` · kreuzS `#b9bccd` · hose `#7a2040` · hoseS `#4a1226` · hoseL `#2a0814` · hoseH `#b4507a` · gelb `#f2c93c` · geweih `#e8d4a8` · geweihS `#b09870` · geweihL `#6a5030` · geweihH `#fff2d0` · metall `#9aa4b4` · metallS `#5c6678` · rinde `#7a5232` · rindeS `#4a2e18` · rindeH `#a87a4a` · blatt `#4f9a3c` · blattS `#2c6a22` · auge `#120c10` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · traene `#bfe4fb`

Aus dem Kopf der Datei (wörtlich):

> figur_chopper_plus.js – Tony Tony Chopper (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), „Brain Point“ (kleine Menschenform) vor dem Zeitsprung.
> Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter): Chopper rund 0,9 m mit Hut = ca. 765 px bis zur Hutspitze (Ruffy 1,74 m = 1479).
> EIGENES Skelett (kurze Beine 70/65 px, kurze Arme 80/75 px, riesiger runder Kopf, Hufe statt Finger), kein Menschen-Skelett überstülpt. Export: erstelleChopper(stil, { x, y, massstab, nach2 }).
> nach2: Aussehen nach den zwei Jahren (nur Gruppenbild-Moment): etwas größer (×1,12), längeres Geweih, dunklere Hose mit gelbem Saum, blaue Rucksack-Gurte.
> Merkmale (FIGUREN_REFERENZ.md): braunes Fell, cremefarbener Schnauzenbereich und Brustfell, große BLAUE Nase, rosa Zylinder mit weißem Kreuz, Geweih (das LINKE Horn, Bild rechts,
> ist gebrochen und mit Metallplatte fixiert), kurze dunkel-weinrote Hose, Hufe, Oberkörper nur Fell. Eigene Gesichtszüge: riesige runde Backen mit Fellzacken, kleine glänzende Knopfaugen,
> Brauenfell, Fellzacken an der Stirn, Schnauze mit „w“-Mund.
> FARBEN: Fell 0x9a5a2c · Creme 0xf2dcb4 · Huf 0x6a4a34 · Nase 0x3aa8f4 · Hut 0xf26a9c · Kreuz 0xfdfdfb · Hose 0x7a2040 · Geweih 0xe8d4a8 · Metall 0x9aa4b4.
> Posen: stehen, verstecken (halb hinter einem zu dünnen Baumstamm, Hut und Geweih ragen falsch heraus), jubeln, weinen. Gesichter: normal (Standard), neutral, ernst, wut, traurig, schreck, lachen, gluecklich_traenen.
> Maße für den Film: fig.fussY = 30 (Fußhöhe), fig.hoehePx = 765.


### F1.17 Nico Robin

![robin](../bilder/figuren/robin.jpg)

- **Datei:** `flach2d/figur_robin_plus.js` (373 Zeilen)
- **Aufruf:** `import { erstelleRobin } from '/flach2d/figur_robin_plus.js';` → `erstelleRobin(stil, { x = 540, y = 230, massstab = 1, outfit = 'cowgirl', handschellen = false } = {})`
- **Optionen erstelleRobin:** `outfit` (Standard 'cowgirl'), `handschellen` (Standard false } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleRobin, { x, y: ort.boden, massstab, ebene: 60, name: 'robin', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Lange schwarze Haare mit Pony, blaue Augen. Outfit 'cowgirl' (weißer Hut, lila Top und Rock) oder 'enies' (dunkles Kleid). Handschellen möglich.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 205, unterarm: 192, oberschenkel: 360, unterschenkel: 350 }`
- **Gesichter (`gefuehl(fig, name)`):** kuehl_laecheln, neutral, ernst, wut, traurig, schreck, lachen, weinen_schrei
- **Verwendet in Szenen:** F06, G02, G03, G04, G05, G06, G07, H02, J12, K01, L01, P03, P04

- **Farben (Hex aus dem Code):** haut `#f2cba6` · hautS `#d3996e` · hautL `#96543a` · hautH `#ffe6cc` · nagel `#fde0d0` · wange `#e3877a` · lippe `#c4586a` · lippeS `#8a3042` · haar `#1c1a24` · haarS `#0a0a10` · haarL `#4a5a8c` · haarH `#6475b4` · braue `#15131a` · lila `#7b3fa8` · lilaS `#4c2272` · lilaL `#2e1248` · lilaH `#b98ce0` · weiss `#f8f6ee` · weissS `#b9bccd` · weissL `#7a8098` · gold `#e8b73a` · goldS `#a8761c` · kleid `#2a1f1c` · kleidS `#120c0a` · kleidL `#6e5a52` · kleidH `#8a7468` · spitze `#7a6258` · metall `#8e99b0` · metallS `#4a5266` · tuch `#a8795a` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · traene `#bfe4fb`

Aus dem Kopf der Datei (wörtlich):

> figur_robin_plus.js – Nico Robin (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gebaut nach figur_nami_plus.js (gleicher Zeichner,
> gleicher Pixel-Maßstab ca. 850 px je Meter: Ruffy 1,74 m = 1479 → Robin 1,88 m = rund 1598 bis zum Scheitel). Eigenes Skelett auf Basis der
> schlanken Frauen-Maße (lange Beine, schmale Schultern), über `skala` (1,106) auf 1,88 m gebracht. Export: erstelleRobin(stil, { x, y, massstab, outfit, handschellen }).
> Optionen: outfit 'cowgirl' (Standard; Alabasta/Schiff: weißer Cowboyhut, lila Schnür-Top, lila Weste mit Goldrand, lila Minirock mit weißen Fransen, weiße Stiefel)
> outfit 'enies' (Enies Lobby: dunkles, sehr kurzes Kleid mit Spitze, dunkle Stiefel über dem Knie, kein Hut), handschellen (an/aus; Seestein-Fesseln mit Kette).
> Auch je Bild über fig.zustand.handschellen = true/false.
> Merkmale (FIGUREN_REFERENZ.md + opwiki „Erscheinung“): lange schwarze Haare mit Pony und kleinem Spalt, im Anime BLAUE Augen, helle Haut, schlank, lange Beine;
> eigene Gesichtszüge (nicht Nami): längeres schmales Gesicht, hohe Wangenknochen, ruhige halbgeschlossene Mandelaugen mit schwerem Lid und langen Wimpern,
> dünne hohe Brauen, gerade Nase, volle dunkelrosa Lippen, Schönheitspunkt links unter dem Mund (Bild links), feine Lachfältchen.
> FARBEN: Haut 0xf2cba6 · Haar 0x1c1a24 (Glanz blauviolett) · Iris blau 0x3a78c8 · Lila 0x7b3fa8 · Weiß 0xf8f6ee · Gold 0xe8b73a ·
> Kleid Enies 0x2a1f1c · Spitze 0x6e5a52 · Seestein-Metall 0x7f8aa0 (Wiki: Kleid braun, hier sehr dunkel gehalten).
> Posen: stehen, sitzen (lässig auf Stuhl/Reling, Z.sitz), arme_kreuzen (Kräfte-Geste), rufen_weinen. Gesichter: kuehl_laecheln, neutral, ernst, wut, traurig,
> schreck, lachen, weinen_schrei. API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere.


### F1.18 Franky

![franky](../bilder/figuren/franky.jpg)

- **Datei:** `flach2d/figur_franky_plus.js` (292 Zeilen)
- **Aufruf:** `import { erstelleFranky } from '/flach2d/figur_franky_plus.js';` → `erstelleFranky(stil, { x = 540, y = 230, massstab = 1, nach2 = false } = {})`
- **Optionen erstelleFranky:** `nach2` (Standard false } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleFranky, { x, y: ort.boden, massstab, ebene: 60, name: 'franky', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Hellblaue Haartolle, Sonnenbrille, Metallnase, lila Hawaiihemd offen, Badehose, riesige Unterarme mit Stern.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 220, unterarm: 206, oberschenkel: 364, unterschenkel: 348 }`
- **Gesichter (`gefuehl(fig, name)`):** grinsen, lachen, neutral, ernst, wut, traurig, schreck, weinen
- **Verwendet in Szenen:** G03, G04, G06, G07, G08, G09, J12, L01, P03, P04

- **Farben (Hex aus dem Code):** haut `#f0c49c` · hautS `#c88a60` · hautL `#8a4a2c` · hautH `#fde0c0` · nagel `#fbdcc4` · tolle `#3fb8f0` · tolleS `#1b86c4` · tolleL `#0f5a8c` · tolleH `#b4ecff` · hemd `#7a45c8` · hemdS `#4a2490` · hemdL `#2c1060` · hemdH `#b490f0` · palme `#f2d33c` · palmeS `#b08a14` · blute `#f06aa0` · hose `#24337a` · hoseS `#141e50` · hoseL `#0a1030` · hoseH `#5a74c8` · gold `#e8b73a` · goldS `#a8761c` · nase `#8c98aa` · naseS `#56627a` · naseH `#e8f0ff` · glas `#14161f` · glasH `#6fb6ff` · rahmen `#0c0c12` · stern `#1f5fc0` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · traene `#bfe4fb` · holz `#b07a40` · stahl `#9aa4b4`

Aus dem Kopf der Datei (wörtlich):

> figur_franky_plus.js – Franky (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung vor dem Zeitsprung (Water 7 / Enies Lobby bis Thriller Bark).
> Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter): Franky 2,40 m = rund 2040 px bis zum Scheitel der Tolle (Skelett = Ruffy-Skelett × 1,379,
> Schultern breiter, Rumpf/Arme/Beine in eigenen, deutlich massigeren Maßen). Export: erstelleFranky(stil, { x, y, massstab, nach2 }). nach2 (Aussehen nach den zwei Jahren,
> nur für Gruppenbild-Momente): kurze Hose und Hemd weg → Weste/Mantel-Look entfällt, hier vereinfacht: dunkles Hemd statt Hawaii, grüne Hose wird nicht gebaut – nur Outfit-/Frisurwechsel
> (Tolle kürzer, Hemd dunkelblau mit hellen Streifen, Badehose gelb-schwarz). Empfohlener Film-Maßstab neben Ruffy im Hochformat: 0,85 (sonst ragt der Scheitel aus 1920 px).
> Merkmale (FIGUREN_REFERENZ.md/opwiki): hellblaue hochstehende Tolle nach vorn mit Koteletten, dunkle Sonnenbrille, große Metallnase, Kinn mit DREI Zacken, Hawaiihemd offen
> (violett mit gelben Palmen und rosa Blüten), dunkelblaue „Battle Pants“, sehr dicke hautfarbene Unterarme mit je einem blauen Stern, sehr große goldene Kette, barfuß.
> Eigene Gesichtszüge: eckiges breites Gesicht, schwere Brauenwülste, Lachfalten, Nieten an der Metallnase, breites Grinsen.
> FARBEN: Haut 0xf0c49c · Tolle 0x3fb8f0 · Hemd 0x7a45c8 · Palmen 0xf2d33c · Blüten 0xf06aa0 · Hose 0x24337a · Gold 0xe8b73a · Nase 0x8c98aa · Stern 0x1f5fc0.
> Posen: stehen, super (Arme über dem Kopf zusammen), hammer (baut), weinen. Gesichter: grinsen (Standard), neutral, ernst, wut, traurig, schreck, lachen, weinen.


### F1.19 Brook

![brook](../bilder/figuren/brook.jpg)

- **Datei:** `flach2d/figur_brook_plus.js` (255 Zeilen)
- **Aufruf:** `import { erstelleBrook } from '/flach2d/figur_brook_plus.js';` → `erstelleBrook(stil, { x = 540, y = 230, massstab = 1, stock = false, nach2 = false } = {})`
- **Optionen erstelleBrook:** `stock` (Standard false), `nach2` (Standard false } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleBrook, { x, y: ort.boden, massstab, ebene: 60, name: 'brook', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Sehr langes Skelett, schwarzer Afro, Zylinder, schwarzer Frack, oranges Hemd, blaues Halstuch, Stock, Geige.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 330, unterarm: 320, oberschenkel: 500, unterschenkel: 460 }`
- **Gesichter (`gefuehl(fig, name)`):** grinsen, neutral, ernst, wut, traurig, schreck, lachen
- **Verwendet in Szenen:** H01, H03, J12, L01, P03, P04

- **Farben (Hex aus dem Code):** bein `#eee8d2` · beinS `#b8ae92` · beinL `#6a6048` · beinH `#fffdf2` · zahn `#fffbec` · hoehle `#0c0a12` · afro `#16121c` · afroS `#08060c` · afroL `#4a4a78` · afroH `#5a5a9a` · anzug `#1c1a24` · anzugS `#0a0910` · anzugL `#5a5878` · anzugH `#6a6a96` · hemd `#f08a2a` · hemdS `#b4561a` · hemdL `#70300c` · hemdH `#ffc070` · tuch `#2a6ad0` · tuchS `#1a3e90` · tuchL `#0c1e58` · tuchH `#7aa8f0` · kristall `#a05ae0` · kristallH `#e0b8ff` · band `#7a3ab8` · bandS `#4a1a80` · stock `#7a3ab8` · stockS `#4a1a80` · gold `#e8b73a` · goldS `#a8761c` · holz `#a85a2a` · holzS `#6a3414` · holzH `#e0904a` · bogen `#5a3418` · haar `#f4f0e0` · weiss `#f6f4ec` · weissS `#b9bccd` · schuh `#14121a` · traene `#bfe4fb` · hell `#e8e0d0` · hellS `#a89c88`

Aus dem Kopf der Datei (wörtlich):

> figur_brook_plus.js – Brook (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung vor dem Zeitsprung.
> Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter): Brook 2,66 m = rund 2260 px bis zur Hutspitze (Ruffy 1,74 m = 1479).
> EIGENES Skelett: sehr lange dünne Glieder (Oberarm 330, Unterarm 320, Oberschenkel 500, Unterschenkel 460 px), schmale Schultern; Hände aus Fingerknochen.
> Export: erstelleBrook(stil, { x, y, massstab, stock, nach2 }). stock = Gehstock (violett mit goldenem Knauf) in der rechten Hand (Bild links), Z.stock; die Geige gehört zur Pose „geige“ (Z.geige).
> nach2 (nach den zwei Jahren, nur Gruppenbild-Moment): Afro kürzer und glatter, heller Anzug mit Weste statt Frack, Hut ohne Band. Empfohlener Film-Maßstab neben Ruffy im Hochformat: 0,8.
> Merkmale (FIGUREN_REFERENZ.md/opwiki): Skelett mit Elfenbein-Schädel, Riss an der RECHTEN Stirnseite (Bild links), großer schwarzer Afro, schwarzer Zylinder mit violettem Band,
> schwarzer Anzug mit Frackschößen, ORANGES Hemd, BLAUES Halstuch mit violetten Kristallen, schwarze spitze Schuhe, VIOLETTER Spazierstock, Geige mit Bogen.
> Eigenes Gesicht: Schädel mit großen schwarzen Augenhöhlen, umgekehrt herzförmige Nasenöffnung, Zahnreihen (oben/unten, Unterkiefer klappt), Wangenknochen, Riss.
> FARBEN: Knochen 0xeee8d2 · Afro 0x16121c · Anzug 0x1c1a24 · Hemd 0xf08a2a · Halstuch 0x2a6ad0 · Kristalle 0xa05ae0 · Stock 0x7a3ab8 · Geige 0xa85a2a.
> Posen: stehen, geige (spielt), verbeugen, lachen. Gesichter: grinsen (Standard), neutral, ernst, wut, traurig, schreck, lachen. Mund: fig.mund(0..1) klappt den Unterkiefer, fig.lider() wirkt auf die Höhlen.


### F1.20 Jinbe

![jinbe](../bilder/figuren/jinbe.jpg)

- **Datei:** `flach2d/figur_jinbe_plus.js` (280 Zeilen)
- **Aufruf:** `import { erstelleJinbe } from '/flach2d/figur_jinbe_plus.js';` → `erstelleJinbe(stil, o = {})`
- **Im Film:** `figur(b, erstelleJinbe, { x, y: ort.boden, massstab, ebene: 60, name: 'jinbe', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Großer blauer Fischmensch (Walhai), Haarknoten, Hauer, gelbe Brauen, orange-rot karierter Mantel, Steuerrad-Pose.
- **Gesichter (`gefuehl(fig, name)`):** standard, neutral, ernst, wut, traurig, schreck, lachen
- **Verwendet in Szenen:** J03, J10, J11, J12, L03, O03, P03, P04

- **Farben (Hex aus dem Code):** haut `#4f86c9` · hautS `#2d5a9c` · hautL `#1b3a72` · hautH `#a6cbf0` · hautR `#3c6fb4` · nagel `#cfe0f4` · haar `#17141c` · haarS `#08070c` · haarH `#5a5470` · brauen `#e8c04a` · brauenS `#a8842a` · zahn `#fbfaf0` · mund `#4a1020` · zunge `#d9605e` · kimono `#f08a22` · kimonoS `#b25a12` · kimonoL `#6e360a` · kimonoH `#ffc06a` · karo `#1c1a20` · karoW `#f6f0e0` · obi `#7a3f9c` · obiS `#4a2266` · obiL `#2b1240` · obiH `#b58ad0` · umhang `#c9262c` · umhangS `#7e1219` · umhangL `#4a0a10` · umhangH `#f27368` · holz `#b07a40` · holzS `#754a22` · holzL `#3c2410` · holzH `#d9a868` · schnur `#2a2630` · metall `#b7bcc8` · sonne `#1d3a72`

Aus dem Kopf der Datei (wörtlich):

> figur_jinbe_plus.js – Jinbe (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe neuewelt. Unterbau: hilf_neuewelt_plus.js.
> Walhai-Fischmensch, 3,01 m (opwiki „Jinbei“/Fandom: „ziemlich großer Fischmensch“). Merkmale (opwiki, Erscheinung): BLAUE Haut, schwarzes lockiges Haar zu einem Zopf/Knoten
> gebunden, blonde gelockte Brauen und Koteletten, blitzförmige Narbe über dem LINKEN Auge (Bild rechts), große Nase, große Zähne (Hauer) ragen aus dem Maul,
> kleiner schwarzer Bart, Kiemen daneben, Sonnen-Piratenbande-Zeichen auf der Brust tätowiert; Kleidung: Kimono-Oberteil kurzärmelig ORANGE mit schwarz-weißen Karos,
> lila Stoffgürtel (Obi), roter Umhang über dem Oberteil, Holzsandalen (Geta); Schwimmhäute an Händen und Füßen (Auftrag).
> FARBEN: siehe F. Größe: Entwurf 1700 Einheiten hoch, groesse 1,5 → echte Höhe 2559 px (3,01 m bei 850 px/m). Empfohlener Film-Maßstab: massstab 0.8 (≈ 2050 px).
> Posen: stehen, tragen (trägt jemanden in den Armen), packen (am Kragen packen, eindringlich), steuern (am Steuerrad; Rad = zustand.rad).
> Gesichter: standard, neutral, ernst, wut, traurig, schreck, lachen. API wie Ruffy/Shanks: pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere.


## Brüder, Shanks und das Dorf


### F2.1 Shanks

![shanks](../bilder/figuren/shanks.jpg)

- **Datei:** `flach2d/figur_shanks_plus.js` (496 Zeilen)
- **Aufruf:** `import { erstelleShanks } from '/flach2d/figur_shanks_plus.js';` → `erstelleShanks(stil, { x = 540, y = 230, massstab = 1, hut = true, einarm = false } = {})`
- **Optionen erstelleShanks:** `hut` (Standard true), `einarm` (Standard false } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleShanks, { x, y: ort.boden, massstab, ebene: 60, name: 'shanks', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Rotes Haar, drei Narben über dem linken Auge, schwarzer Umhang, weißes Hemd offen, rote Schärpe, Säbel. Mit Hut, ohne Hut oder einarmig.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 }`
- **Gesichter (`gefuehl(fig, name)`):** laecheln, lachen, neutral, ernst, wut, traurig, schreck
- **Verwendet in Szenen:** A01, A02, A03, A04, A04b, A05, B01, B02, B03, B05, B06, B07, P01

- **Farben (Hex aus dem Code):** haut `#f0c296` · hautS `#c88a60` · hautL `#8a4a2c` · hautH `#fde0c0` · nagel `#fbdcc4` · hemd `#f5f2ea` · hemdS `#b6b9c9` · hemdL `#7c8198` · umhang `#25242d` · umhangS `#111016` · umhangL `#6a7090` · rot `#c9242a` · rotS `#84141e` · rotH `#ee6a60` · hose `#9a6a3c` · hoseS `#6b4424` · hoseL `#452a14` · hoseH `#c4935e` · gruen `#4c8a3c` · gelbgruen `#b9d24e` · haar `#a8141c` · haarS `#680a13` · haarL `#47060d` · haarG `#e45a52` · braue `#74101a` · narbe `#7c2a22` · stoppel `#8a4a3a` · sand `#8a5a30` · sandS `#553418` · hut `#f2cd5e` · hutS `#c48d2e` · hutU `#8f6220` · hutL `#a8742a` · hutH `#fbe9a6` · band `#c9222b` · bandS `#861420` · scheide `#2c2a34` · gold `#e2b23c` · griff `#3d2c26` · holz `#b07a40` · metall `#aab0bc` · schaum `#fffaf0` · zahn `#fbfaf5` · mund `#5c1018`

Aus dem Kopf der Datei (wörtlich):

> figur_shanks_plus.js – Shanks (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung „vor 12 Jahren im Windmühlendorf“.
> Gleicher Zeichner und gleicher Pixel-Maßstab wie figur_ruffy_plus.js (Ruffy 1,74 m = 1479 px → Shanks 1,99 m = rund 1690 px bis zum Scheitel).
> Merkmale (FIGUREN_REFERENZ.md „Shanks“ + „ABGENOMMEN von Ali“, opwiki „Erscheinung“): zerzaustes tiefrotes Haar bis zum Kiefer mit Stirnsträhnen,
> Stoppelbart, drei fast senkrechte Narben über dem LINKEN Auge (Bild rechts), weißes Hemd mit offenen oberen Knöpfen, schwarzer Umhang lose über den
> Schultern (fällt hinter dem Körper bis zu den Waden), rote Schärpe, braune knielange Hose mit grün/gelbgrünem Muster am Saum, braune Sandalen,
> Säbel an der RECHTEN Hüfte (Bild links), kräftiger Körperbau. Säbelfarben (dunkle Scheide, Goldbeschläge) sind NICHT im Wiki belegt.
> Schalter: hut (Standard an: Strohhut wie bei Ruffy, gelb mit rotem Band), einarm (Standard aus; an = linker Arm fehlt, Umhang verdeckt die Schulter).
> Auch je Bild: fig.zustand.hut = 0/1, fig.zustand.einarm = 0/1. FARBEN: siehe F.


### F2.2 Shanks' Crew (6 Leute: Ben Beckman, Lucky Lou, Yasopp + 3)

![shankscrew](../bilder/figuren/shankscrew.jpg)

- **Datei:** `flach2d/figur_shankscrew_plus.js` (178 Zeilen)
- **Aufruf:** `import { erstelleShanksCrew } from '/flach2d/figur_shankscrew_plus.js';` → `erstelleShanksCrew(stil, { nr = 0, ...o } = {})`
- **Optionen erstelleShanksCrew:** `nr` (Standard 0), `… weitere` (Standard x, y, massstab); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleShanksCrew, { x, y: ort.boden, massstab, ebene: 60, name: 'shankscrew', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** nr 0 Ben (schwarzer Zopf, Gewehr), 1 Lou (rund, grün gestreift, Fleischkeule), 2 Yasopp (blonde Dreadlocks), 3 Matrose, 4 Dürrer mit Dreispitz, 5 Koch.
- **Verwendet in Szenen:** A01, A02, A04, A04b, A05, B01

- **Farben (Hex aus dem Code):** hautL `#7e4428` · nagel `#f6d2b8` · mund `#5c1018` · zunge `#d9605e` · zahn `#fbfaf5` · gold `#e2b23c` · schuhH `#8a6a48` · haut `#e8bc94` · hautS `#c0845c` · haar `#14121a` · haarS `#06050a` · haarG `#585c82` · braue `#0e0c12` · hemd `#1f1e26` · hose `#a8c47a` · hoseL `#4a6a32` · schuh `#6a4428` · tuch `#e8c830` · streifen `#f4f4ec` · bauchtuch `#2f64c8` · band `#e8e4dc` · tuch2 `#2c5ab0` · weste `#b4262e` · hautH `#ffffff` · stoffFarbe `#e8c830`

Aus dem Kopf der Datei (wörtlich):

> figur_shankscrew_plus.js – Shanks’ Piraten-Crew (One Piece, Fan-Figuren) im „Stil 3 Tusche Plus“ (24.12.2026), Rückblende „vor 12 Jahren“. Baut auf hilf_dorf_plus.js auf.
> erstelleShanksCrew(stil, { x, y, massstab, nr }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
> 0 BEN BECKMAN (2,06 m = rund 1750 px): tiefschwarzes Haar zurückgekämmt mit einer Strähne im Gesicht, langer schwarzer ZOPF über der Schulter, schmale Augen, Zigarillo,
> schwarzes langärmliges Hemd mit V-Ausschnitt, hellgrüne Hose, gelbes Tuch um die Hüfte, braune Stiefel, GEWEHR am Rücken (Lauf über der Schulter, Gurt quer über die Brust) (FIGUREN_REFERENZ).
> 1 LUCKY LOU (2,41 m = rund 2050 px, sehr rund, kurze Beine): grün-weiß gestreiftes Kopftuch und Hemd im selben Muster, runde Brille auf dem Kopftuch, hellbraune knielange Hose,
> BLAUES Tuch um den Bauch, ROTE Schuhe, FLEISCHKEULE in der rechten Hand (in jeder Haltung). Film-Maßstab 0.8 empfohlen (Kopf und Ruffy zusammen im Hochformat).
> 2 YASOPP (1,83 m = rund 1555 px, schlank): blonde DREADLOCKS, Kopfbinde mit Schriftzeichen-Streifen, blaues T-Shirt, Jeans, dicke Lippen, normale Nase.
> 3–5 weitere Piraten: 3 kleiner breiter Matrose (dunkle Haut, lockiges Haar, blaues Kopftuch, goldener Zahn, ärmelloses Hemd, barfuß, Tattoo)  4 langer Dürrer mit Dreispitz und Feder, Schnurrbart,
> roter Weste, weißem Rüschenhemd  5 kugeliger Smutje (Koch) mit weißer Kochmütze, Schürze, rotem Gesicht und Schnurrbart.
> Posen: stehen, aufschreien (erschrocken, Hände hoch), lachen_krug (Bierkrug hoch), zeigen. Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.


### F2.3 Ace als Kind (10 Jahre)

![acekind](../bilder/figuren/acekind.jpg)

- **Datei:** `flach2d/figur_acekind_plus.js` (414 Zeilen)
- **Aufruf:** `import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';` → `erstelleAceKind(stil, { x = 540, y = 230, massstab = 1, rohr: rohrOpt = false } = {})`
- **Optionen erstelleAceKind:** `rohr` (Standard false } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleAceKind, { x, y: ort.boden, massstab, ebene: 60, name: 'acekind', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Schwarzes welliges Haar, Sommersprossen, böser Blick, sandfarbenes Trägerhemd mit Flicken, Eisenrohr.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 142, unterarm: 132, oberschenkel: 160, unterschenkel: 160, knoechel: 52, scheitel: 980 }`, Vergrößerung SK = 1.15
- **Gesichter (`gefuehl(fig, name)`):** standard, neutral, ernst, wut, traurig, schreck, lachen, finster, grinsen
- **Verwendet in Szenen:** C02, C03, C04, C05, C07, J08

- **Farben (Hex aus dem Code):** haut `#f0c090` · hautS `#c98a5e` · hautL `#8a4a2c` · hautH `#fde0c0` · wange `#e8a488` · sommer `#b06a44` · shirt `#e5d6ae` · shirtS `#a9996c` · shirtL `#6e6040` · flick `#7a8a6a` · hose `#45405a` · hoseS `#2a2640` · hoseL `#15122a` · hoseH `#7a7494` · haar `#17161d` · haarH `#565b78` · sand `#5a3a24` · sandS `#36200f` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#fbdcc4` · traene `#bfe4fb` · braue `#17161d`

Aus dem Kopf der Datei (wörtlich):

> figur_acekind_plus.js – Ace als Kind, 10 Jahre (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Für den Film „Ruffys Leben der Reihe nach“.
> Gleicher Zeichner und Maßstab wie figur_ruffykind_plus.js (Kind-Skelett: Kopf ca. 1/4 der Höhe, kurzer Rumpf, kleine Hände), aber ein eigener Junge:
> 1,15 m × SK 1,15 = rund 1,32 m (Scheitel ≈ 1127 px; Ruffy 1,74 m = 1481 px), schmaleres kantiges Gesicht, kein Pausbacken-Kind.
> Merkmale (FIGUREN_REFERENZ.md, opwiki „Erscheinung“; Kinderkleidung ist im Wiki NICHT belegt → Wissen/Anime): schwarzes welliges Haar mit geteiltem Pony,
> Sommersprossen, böser Blick (schmale Augen, tiefe dicke Brauen), kleine Narbe in der Braue, sandfarbenes Trägerhemd (ausgefranster Saum, Flicken),
> dunkle kurze Hose, einfache Sandalen, Eisenrohr (Option rohr).
> FARBEN (siehe F): Haut f0c090 · Haar 17161d · Hemd e5d6ae · Hose 45405a · Sandalen 5a3a24 · Rohr 727985 · Schale c9222b.
> API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere, ort. Extra: Z.halt {L,R} = 'rohr'|'flasche'|'schale' (in der Hand),
> Z.haltW = Achsenwinkel des Gegenstands, Z.stumpf = Baumstumpf mit drei Schalen rechts daneben, Z.fuell = Sake in der Schale.


### F2.4 Ace (20 Jahre)

![ace](../bilder/figuren/ace.jpg)

- **Datei:** `flach2d/figur_ace_plus.js` (517 Zeilen)
- **Aufruf:** `import { erstelleAce } from '/flach2d/figur_ace_plus.js';` → `erstelleAce(stil, { x = 540, y = 230, massstab = 1, ketten = false, hut: hutOpt = true } = {})`
- **Optionen erstelleAce:** `ketten` (Standard false), `hut` (Standard true } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleAce, { x, y: ort.boden, massstab, ebene: 60, name: 'ace', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Oranger Cowboyhut mit zwei Smileys, rote Perlenkette, nackter Oberkörper, schwarze Shorts, Sommersprossen, Feuer an den Fäusten. Auch kniend in Ketten.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 220, unterarm: 206, oberschenkel: 364, unterschenkel: 348, knoechel: 70, scheitel: 1480 }`, Vergrößerung SK = 1.063
- **Gesichter (`gefuehl(fig, name)`):** standard, neutral, ernst, wut, traurig, schreck, lachen, hohn, laecheln_traenen
- **Verwendet in Szenen:** F05, J01, J02, J04, J06, J07, J08

- **Farben (Hex aus dem Code):** haut `#e8b787` · hautS `#c08052` · hautL `#7a3f24` · hautH `#f7d9b8` · hose `#2c2b33` · hoseS `#17161c` · hoseL `#08080b` · hoseH `#5d5d6c` · blau `#3a6fcf` · blauS `#234a96` · blauL `#142a5c` · blauH `#7ba6ea` · hut `#f0892b` · hutS `#b85f14` · hutU `#7a410d` · hutL `#a85a14` · hutH `#fcc47a` · band `#7a1a16` · bandS `#4a0e0c` · haar `#15141b` · haarH `#4e5272` · knopf `#e3b23a` · knopfS `#a8761c` · gurt `#e8721c` · gurtS `#a84a0c` · gurtL `#5e2606` · gurtH `#ffb070` · stiefel `#2a2321` · stiefelS `#120e0d` · stiefelH `#6a5a54` · perle `#c9222b` · perleS `#7a1018` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#fbdcc4`

Aus dem Kopf der Datei (wörtlich):

> figur_ace_plus.js – Ace als Erwachsener, ca. 20 Jahre (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Für den Film „Ruffys Leben der Reihe nach“.
> Skelett und Maße wie Ruffy-Plus (gleiche Pixelskala; durch SK auf 1,85 m vergrößert: Scheitel ≈ 1570 px, Hut bis ≈ 1900 px).
> Merkmale (opwiki): orangefarbener Cowboyhut mit einem grinsenden und einem traurigen Smiley und roter Perlenkette, Kinnriemen mit Rinderschädel,
> rote Perlenkette um den Hals, kein Oberteil, schwarze knielange Shorts mit blauem Band am linken Bein, oranger Gürtel mit „A“-Schnalle und Dolch,
> Log Port am linken Handgelenk, Tattoo „ASCE“ (S durchgestrichen) am linken Oberarm, Sommersprossen. Stiefel schwarz (im Wiki nicht beschrieben, angenommen).
> Das Rückentattoo (Whitebeard-Zeichen) ist von vorn nicht zu sehen und fehlt. Eigenes Gesicht: schmal, gerade Nase, schwere Lider, Sommersprossen, Kinngrübchen.
> FARBEN: siehe F. API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere.
> Optionen: ketten (kniet in Seestein-Schellen, ohne Hut), hut:false. Zustand: Z.flammen (0..1, Feuer an Schultern und Fäusten), Z.flammenT (Zeit), Z.halt.L/R = 'zettel'.


### F2.5 Sabo als Kind

![sabokind](../bilder/figuren/sabokind.jpg)

- **Datei:** `flach2d/figur_sabokind_plus.js` (445 Zeilen)
- **Aufruf:** `import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';` → `erstelleSaboKind(stil, { x = 540, y = 230, massstab = 1, rohr: rohrOpt = false, hut = true } = {})`
- **Optionen erstelleSaboKind:** `rohr` (Standard false), `hut` (Standard true } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleSaboKind, { x, y: ort.boden, massstab, ebene: 60, name: 'sabokind', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Blonde Locken, blauer Zylinder mit Brille, blaue Jacke, Halstuch, Zahnlücke, Eisenrohr.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 142, unterarm: 132, oberschenkel: 160, unterschenkel: 160, knoechel: 52, scheitel: 980 }`, Vergrößerung SK = 1.15
- **Gesichter (`gefuehl(fig, name)`):** standard, neutral, ernst, wut, traurig, schreck, lachen
- **Verwendet in Szenen:** C03, C04, C05, C06

- **Farben (Hex aus dem Code):** haut `#f4cfa8` · hautS `#d09a70` · hautL `#8a4a2c` · hautH `#feeacf` · wange `#f2b09a` · sommer `#c08a60` · jacke `#3b6cc0` · jackeS `#24468a` · jackeL `#12285a` · jackeH `#7aa4e6` · hemd `#f7f5ee` · hemdS `#b4bccf` · hemdL `#77819c` · tuch `#f0e7d0` · tuchS `#b7a98a` · tuchL `#7a6c4e` · hose `#d9d2bc` · hoseS `#a39b82` · hoseL `#5f5842` · hoseH `#f7f2e2` · schuh `#1b1a20` · hut `#2f5aa8` · hutS `#1c3a78` · hutL `#0e1f4a` · hutH `#6f98dc` · band `#14224a` · glas `#e8c458` · glasS `#a8842a` · brille `#4a4038` · haar `#f0c648` · haarS `#c79a2a` · haarL `#8a6414` · haarH `#fff0a0` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · nagel `#fbdcc4` · traene `#bfe4fb` · braue `#b08a2a`

Aus dem Kopf der Datei (wörtlich):

> figur_sabokind_plus.js – Sabo als Kind, ca. 10 Jahre (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Für den Film „Ruffys Leben der Reihe nach“.
> Kind-Skelett wie Ruffy Kind (Kopf ca. 1/4 der Höhe, kurzer Rumpf, kleine Hände), durch SK auf 10 Jahre vergrößert: Scheitel ≈ 1127 px (ohne Hut).
> Ein eigener Junge, nicht Ruffy: rundes freundliches Gesicht, große Augen, Zahnlücke im Oberkiefer (opwiki: „im Oberkiefer fehlte ihm ein Zahn“), blonde
> zerzauste Strähnen mit Seitenscheitel, Sommersprossen nur auf der Nase.
> Kleidung (Auftrag Ali: blauer Zylinder + blaue Jacke; opwiki: übergroßer Zylinder mit Brille, Tuch um den Hals, helle Hose, schwarze Schuhe, Rohr):
> blauer Zylinder zu groß, sitzt schief, davor die Brille (gelbe Gläser) auf dem Hutband; blaue Jacke mit langen Ärmeln über weißem Hemd; helles Halstuch;
> helle knielange Hose mit Umschlag; schwarze Schuhe; Eisenrohr (Option rohr). Hutfarbe laut Wiki „schwarz“ – hier laut Auftrag blau (Anime).
> FARBEN (siehe F): Haut f4cfa8 · Haar f0c648 · Hut 2f5aa8 · Jacke 3b6cc0 · Hemd f7f5ee · Tuch f0e7d0 · Hose d9d2bc · Schuhe 1b1a20 · Brille Glas e8c458 · Rohr 727985.
> API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere, ort. Optionen: rohr (Standard aus), hut (Standard an).
> Zustand: Z.halt {L,R} = 'rohr', Z.haltW = Achsenwinkel, Z.boot = 1 (kleines Boot mit Mast und schwarzer Flagge um die Füße, Z.bootY = Standhöhe im Boot).


### F2.6 Sabo (erwachsen)

![sabo](../bilder/figuren/sabo.jpg)

- **Datei:** `flach2d/figur_sabo_plus.js` (490 Zeilen)
- **Aufruf:** `import { erstelleSabo } from '/flach2d/figur_sabo_plus.js';` → `erstelleSabo(stil, { x = 540, y = 230, massstab = 1, ketten = false, hut: hutOpt = true } = {})`
- **Optionen erstelleSabo:** `ketten` (Standard false), `hut` (Standard true } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleSabo, { x, y: ort.boden, massstab, ebene: 60, name: 'sabo', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Schwarzer Zylinder mit Brille, blonde Haare, Brandnarbe am linken Auge, langer schwarzer Mantel, blaue Weste, Halstuch, Feuer in der Hand.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 220, unterarm: 206, oberschenkel: 364, unterschenkel: 348, knoechel: 70, scheitel: 1480 }`, Vergrößerung SK = 1.075
- **Gesichter (`gefuehl(fig, name)`):** standard, neutral, ernst, wut, traurig, schreck, lachen, hohn, laecheln_traenen
- **Verwendet in Szenen:** M03, M04

- **Farben (Hex aus dem Code):** haut `#f0c8a0` · hautS `#c98f68` · hautL `#8a4a2c` · hautH `#fde2c4` · nagel `#f3d2b4` · hose `#a9b6c6` · hoseS `#7686a0` · hoseL `#3e4a62` · hoseH `#dbe4f0` · mantel `#1f1e27` · mantelS `#0b0a10` · mantelL `#6a6f92` · mantelH `#5c6188` · blau `#2f5fb8` · blauS `#1e3f86` · blauL `#112656` · blauH `#6b96e0` · hemd `#f7f5ee` · hemdS `#b4bccf` · hemdL `#77819c` · glove `#7a4a26` · gloveS `#4f2e14` · gloveL `#2a160a` · gloveH `#b07a48` · hut `#1c1c24` · hutS `#0b0b10` · hutU `#08080c` · hutL `#050508` · hutH `#5a5e78` · band `#2c2c40` · bandS `#12121c` · glas `#e8c458` · glasS `#a8842a` · brille `#4a4038` · haar `#f1c84c` · haarH `#fff0a0` · haarS `#c79a2a` · narbe `#c9665a` · narbeL `#8a3a30` · gurt `#6a4224` · gurtS `#3e2410` · gurtL `#1c0e04` · gurtH `#a8703a` · knopf `#e3b23a`

Aus dem Kopf der Datei (wörtlich):

> figur_sabo_plus.js – Sabo als Erwachsener (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Für den Film „Ruffys Leben der Reihe nach“.
> Skelett und Zeichner wie Ace-Plus/Ruffy-Plus (gleiche Pixelskala; SK = 1,075 → 1,87 m ≈ 1590 px bis zum Scheitel, Hut bis ≈ 2020 px).
> Merkmale (FIGUREN_REFERENZ.md, opwiki): blonde Locken bis zu den Schultern, große Brandnarbe über dem LINKEN Auge (Bild rechts), schwarzer hoher Zylinder
> mit Schutzbrille, langer dunkler offener Mantel mit breitem Kragen und Aufschlägen, blaue Weste mit zwei Knopfreihen, weißes Rüschenjabot, helle blaugraue Hose in
> schwarzen kniehohen Stiefeln, brauner Gürtel, braune Lederhandschuhe, Rohr (Option rohr: nicht eingebaut, siehe sabokind).
> Eigenes Gesicht: schmal und weich, rundere Augen, feine Brauen, kurze gerade Nase, ruhiger Mund. Schalter: hut:false.
> Zustand: Z.feuer (0..1) + Z.feuerHand ('R'|'L'): Feuer an der Faust; Z.fremd ('L'|'R'|null): hält einen fremden Arm (Haltung arm_festhalten).
> FARBEN: siehe F. API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere.


### F2.7 Garp

![garp](../bilder/figuren/garp.jpg)

- **Datei:** `flach2d/figur_garp_plus.js` (124 Zeilen)
- **Aufruf:** `import { erstelleGarp } from '/flach2d/figur_garp_plus.js';` → `erstelleGarp(stil, o = {})`
- **Im Film:** `figur(b, erstelleGarp, { x, y: ort.boden, massstab, ebene: 60, name: 'garp', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Sehr kräftig, graues Haar, grauer Bart, Narbe am linken Auge, weißer Marine-Anzug mit Mantel über den Schultern.
- **Verwendet in Szenen:** C01, J04

- **Farben (Hex aus dem Code):** haut `#eab68c` · hautS `#c08058` · hautL `#7e4428` · hautH `#fad8b8` · nagel `#f6d2b8` · narbe `#9a3a30` · anzug `#f6f5f0` · hemd `#233a72` · kravatte `#78b4e4` · mantel `#fafafa` · hose `#f0efe8` · hoseL `#8d8c98` · schuh `#1f1d26` · gold `#e2b23c` · rot `#c2242c` · schwarz `#1c1b22` · haar `#a8a9b4` · haarS `#6e6f80` · haarL `#42434f` · haarG `#e6e7ee` · schwarzHaar `#24242c` · braue `#8c8d9a` · bart `#b4b5c0` · mund `#5c1018` · zunge `#d9605e` · zahn `#fbfaf5` · stoffFarbe `#d62b2b`

Aus dem Kopf der Datei (wörtlich):

> figur_garp_plus.js – Monkey D. Garp (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Marine-Held, Ruffys Opa.
> Baut auf hilf_dorf_plus.js auf (Zeichner, Skelett, Hände, Kopf, Gesichter wie Shanks/Ruffy plus). Schnittstelle wie Ruffy:
> erstelleGarp(stil, {x, y, massstab}) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
> GRÖSSE: echt 2,87 m (= rund 2440 px, Ruffy 1,74 m = 1479 px). EMPFOHLENER FILM-MASSSTAB 0.62 (dann steht Garp rund 1510 px hoch, Kopf und Ruffy passen zusammen ins Hochformat).
> Merkmale (FIGUREN_REFERENZ.md „Garp“, Wiki „Erscheinung“ nicht abrufbar → Referenzdatei gilt): sehr kräftiger Oberkörper, schmale Hüfte, graues Haar mit schwarzen Strähnen,
> sehr buschige Brauen, grauer Henriquatre-Bart (Schnurr- und Kinnbart verbunden), hakenförmige Narbe um das LINKE Auge (Bild rechts), breite kantige Kiefer, große Nase, Falten;
> weißer Doppelreiher mit goldenen Knöpfen, dunkelblaues Hemd, hellblaue Krawatte, weißer Marine-Mantel lose über den Schultern, rot-schwarz gestreifte Epauletten, weiße Hose, schwarze Schuhe.
> Posen: stehen, packen (rechte Faust hoch am Kragen eines Kindes), werfen, lachen. Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.


### F2.8 Dadan

![dadan](../bilder/figuren/dadan.jpg)

- **Datei:** `flach2d/figur_dadan_plus.js` (99 Zeilen)
- **Aufruf:** `import { erstelleDadan } from '/flach2d/figur_dadan_plus.js';` → `erstelleDadan(stil, o = {})`
- **Im Film:** `figur(b, erstelleDadan, { x, y: ort.boden, massstab, ebene: 60, name: 'dadan', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Massige Frau, lange orange Locken, weiße Bluse, karierte Hose, Zigarette.
- **Verwendet in Szenen:** C01

- **Farben (Hex aus dem Code):** haut `#f7d3b4` · hautS `#d49c78` · hautL `#8a4a34` · hautH `#fff0dc` · nagel `#fbdcc8` · bluse `#f6f4ee` · hose `#6b5a3e` · hoseL `#2e2216` · karo `#2f3b2a` · karo2 `#b08a4a` · gurt `#1c1a20` · gold `#e2b23c` · perle `#f5f0e6` · schuh `#1d1b22` · schuhH `#5a5060` · haar `#e9772a` · haarS `#a84a14` · haarL `#7a3010` · haarG `#ffb878` · braue `#7a3010` · mund `#7a1c24` · zunge `#d9605e` · zahn `#fbfaf5`

Aus dem Kopf der Datei (wörtlich):

> figur_dadan_plus.js – Curly Dadan (One Piece, Fan-Figur), Chefin der Bergräuber, im „Stil 3 Tusche Plus“ (24.12.2026). Baut auf hilf_dorf_plus.js auf.
> erstelleDadan(stil, {x, y, massstab}) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
> GRÖSSE: 2,21 m (Wiki laut FIGUREN_REFERENZ.md) = rund 1880 px bis zum Scheitel (Ruffy 1,74 m = 1479 px). Film-Maßstab 1 passt ins Hochformat.
> Merkmale (FIGUREN_REFERENZ „Nachtrag 1“): massig, lockiges langes ORANGES Haar, helle Haut, grimmiger Blick, raucht immer (Zigarette im Mundwinkel), WEISSE Bluse,
> KARIERTE Hose (kein Rock), dicker schwarzer Gürtel mit Schnalle, Perlenkette, zwei Ohrringe, schwarze Stiefel. Dazu eigene Gesichtszüge: breite Kiefer, kräftige Nase,
> dicke Lippen, Tränensäcke, Nasolabialfalten, Stirnfalte.
> Posen: stehen, arme_verschraenkt, schimpfen (rechte Faust hoch, linke Hand in der Hüfte, Mund auf). Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.


### F2.9 Bergräuber (6 Leute, nr 0 = Higuma)

![bandit](../bilder/figuren/bandit.jpg)

![bandit_2](../bilder/figuren/bandit_2.jpg)

- **Datei:** `flach2d/figur_bandit_plus.js` (167 Zeilen)
- **Aufruf:** `import { erstelleBandit } from '/flach2d/figur_bandit_plus.js';` → `erstelleBandit(stil, { nr = 0, ...o } = {})`
- **Optionen erstelleBandit:** `nr` (Standard 0), `… weitere` (Standard x, y, massstab); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleBandit, { x, y: ort.boden, massstab, ebene: 60, name: 'bandit', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** nr 0 Higuma (langer brauner Mantel, X-Narbe, Säbel), nr 1–5 fünf verschiedene Räuber.
- **Verwendet in Szenen:** B01, B04, B05, C01

- **Farben (Hex aus dem Code):** hautL `#7e4428` · nagel `#f6d2b8` · mund `#5c1018` · zunge `#d9605e` · zahn `#fbfaf5` · gold `#e2b23c` · schuhH `#6a5040` · haut `#e2b088` · hautS `#b87a56` · haar `#1e1c24` · haarS `#0c0b10` · haarG `#6a6e90` · braue `#15141a` · hemd `#c9a070` · mantel `#6b4426` · hose `#25232c` · schuh `#1c1a22` · weste `#6a4a2a` · streifen `#c43a3a` · tuch `#c43a3a` · stirnband `#2c4a8a` · kappe `#7a4e2a` · fell `#f2efe6` · bartFarbe `#c8481c` · hautH `#ffffff` · hoseL `#1a1a22` · stoffFarbe `#c24a2a`

Aus dem Kopf der Datei (wörtlich):

> figur_bandit_plus.js – Bergräuber und Banditen (One Piece, Fan-Figuren) im „Stil 3 Tusche Plus“ (24.12.2026). Baut auf hilf_dorf_plus.js auf.
> erstelleBandit(stil, { x, y, massstab, nr }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
> nr 0 = Anführer HIGUMA (1,90 m = rund 1615 px): langes schwarzes Haar, hinten teils zusammengebunden, Kinnbart, Narbe als X über dem RECHTEN Auge (Bild links), langer BRAUNER Mantel
> (Rücken schwarz mit gelbem senkrechtem Muster), hellbraunes Hemd, ORANGE Halskette mit runden Anhängern, schwarze Hose, schwarze Schuhe, Säbel an der rechten Hüfte (FIGUREN_REFERENZ Nachtrag 1).
> nr 1–5 = fünf deutlich verschiedene Räuber (Statur, Kopfform, Haut, Haar, Bart, Kleidung, Zubehör):
> 1 breiter Glatzkopf mit rotem Vollbart, Lederweste über grünem Hemd, Ohrring   2 hagerer Langer mit fettigem langem Haar, Schnurrbart, rotem Kopftuch, rot-weiß gestreiftem Hemd, Wangennarbe
> 3 kleiner breiter Kerl, Stirnband, grauer Vollbart, nackte Arme mit Tattoo, Lederweste   4 mittelgroß, struppiges braunes Haar mit Lederkappe, Dreitagebart, blaues Hemd, Zahnlücke
> 5 Riese mit blondem Zopf, Augenklappe, rotem Ziegenbart, weißer Fellweste über schwarzem Hemd, Fellkragen.
> Posen: stehen, bier_schuetten (R Hand kippt eine Flasche, Bier läuft heraus), drohen (Säbel hoch), rudern (beide Fäuste am Ruder), kind_halten (R Faust hoch am Kragen), stossen.
> Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn. Größe: siehe LEUTE.hoehe. Film-Maßstab 1.


### F2.10 Rayleigh

![rayleigh](../bilder/figuren/rayleigh.jpg)

- **Datei:** `flach2d/figur_rayleigh_plus.js` (97 Zeilen)
- **Aufruf:** `import { erstelleRayleigh } from '/flach2d/figur_rayleigh_plus.js';` → `erstelleRayleigh(stil, o = {})`
- **Im Film:** `figur(b, erstelleRayleigh, { x, y: ort.boden, massstab, ebene: 60, name: 'rayleigh', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Alter Mann, weißes langes Haar, Bart, runde Brille, Narbe am rechten Auge, weißer Umhang mit orangem Futter.
- **Verwendet in Szenen:** K01, K03

- **Farben (Hex aus dem Code):** haut `#e9bc94` · hautS `#c08660` · hautL `#7e4a2e` · hautH `#fad8b8` · nagel `#f4d0b8` · narbe `#a04a3c` · hemd `#f08a22` · knopf `#1c1a20` · hose `#7a8a3e` · hoseL `#3a4418` · punkt `#1c1a20` · mantel `#fafaf6` · schuh `#9a6534` · schuhH `#c08a55` · haar `#e8e8ee` · haarS `#a4a6b8` · haarL `#707490` · haarG `#ffffff` · braue `#c8c8d4` · bart `#f0f0f4` · rahmen `#2a2630` · glas `#d8ecf8` · mund `#6a1c24` · zunge `#d9605e` · zahn `#fbfaf5`

Aus dem Kopf der Datei (wörtlich):

> figur_rayleigh_plus.js – Silvers Rayleigh (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Baut auf hilf_dorf_plus.js auf.
> erstelleRayleigh(stil, { x, y, massstab, nass }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
> nass:true = alle Stoffe und Haare dunkler und schwer, Tropfen laufen herunter (für „schwimmt zur Insel“). Z.wasser = Wasserstand in Figur-Pixeln (0 = aus), z. B. 330 = Knie,
> dann zeichnet die Figur eine durchscheinende Wasserfläche vor die Beine (Pose schwimmen_ankommen setzt 330).
> GRÖSSE: 1,88 m (FIGUREN_REFERENZ „Rayleigh“) = rund 1600 px bis zum Scheitel (Ruffy 1,74 m = 1479 px). Film-Maßstab 1.
> Merkmale: alter Mann, runde dünne Brille, lange weiße (gealterte graue) Haare, weißer Kinnbart als Büschel, NARBE auf der RECHTEN Gesichtshälfte (Bild links) von der Stirn
> über das Auge bis zur Wange, ORANGES langärmliges Hemd mit schwarzen Knöpfen, kurze OLIVGRÜNE Hose mit schwarzen Punkten, langer WEISSER offener Mantel (bis zum Hosenende), Sandalen.
> Posen: stehen, schwimmen_ankommen (watet aus dem Wasser, stützt sich nach vorn), lehren (Zeigefinger hoch, Mantel offen). Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.


## East Blue


### F3.1 Corby

![corby](../bilder/figuren/corby.jpg)

- **Datei:** `flach2d/figur_corby_plus.js` (148 Zeilen)
- **Aufruf:** `import { erstelleCorby } from '/flach2d/figur_corby_plus.js';` → `erstelleCorby(stil, o = {})`
- **Im Film:** `figur(b, erstelleCorby, { x, y: ort.boden, massstab, ebene: 60, name: 'corby', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Kleiner Junge, rosa Topfschnitt, runde Brille, blau-weiß gestreiftes Hemd, zittert oder salutiert.
- **Verwendet in Szenen:** D02, D03

- **Farben (Hex aus dem Code):** haut `#f6d2b4` · hautS `#d6a080` · hautL `#8a4a34` · hautH `#fff0dc` · nagel `#fbdcc8` · hemd `#6a9ad4` · streifen `#f6f4ee` · hose `#4a3c34` · hoseL `#1e1814` · seil `#c8a468` · haar `#f08cae` · haarS `#c4547a` · haarL `#8a2a50` · haarG `#ffc8dc` · braue `#b4547a` · rahmen `#3a2c28` · glas `#e4f4fc` · mund `#6a1c24` · zunge `#d9605e` · zahn `#fbfaf5` · kleid `#7a3aa8` · borte `#e2b23c` · rot `#c4262c` · hut `#2a2f78` · feder `#d62b2b` · gold `#e2b23c` · schuh `#2a1c18` · schuhH `#6a5040` · lid `#4a6ad0` · lippe `#c4262c` · sommer `#b86a48`

Aus dem Kopf der Datei (wörtlich):

> figur_corby_plus.js – Corby (Koby) und Alvida (One Piece, Fan-Figuren) im „Stil 3 Tusche Plus“ (24.12.2026). Baut auf hilf_dorf_plus.js auf.
> erstelleCorby(stil, {x, y, massstab}) und erstelleAlvida(stil, {x, y, massstab}) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
> CORBY: Kind, 1,28 m = rund 1090 px (Ruffy 1,74 m = 1479 px): ROSA Haare (Topfschnitt mit Pony), große runde Brille, kleiner schmaler Körper, großer Kopf, ängstliche Augen, weites gestreiftes
> Hemd (blau-weiß), Strickgürtel, dunkle kurze Hose, barfuß. Posen: stehen, zittern (Knie zusammen, Hände vor der Brust, Zitterstriche, Z.zittern = 1), salutieren (rechte Hand an die Stirn).
> ALVIDA: sehr dicke große Piratin, 2,70 m = rund 2300 px, EMPFOHLENER FILM-MASSSTAB 0.65: schwarze lange Locken, Sommersprossen, kräftiges Kinn, dicke rote Lippen, blauer Lidschatten,
> großer Hut mit langer roter Feder, goldene Ohrringe und Kette, weites violettes Kleid mit Goldborte bis zu den Waden, Stiefel, EISENKEULE (Keule mit Nieten).
> Posen: stehen (Keule locker in der rechten Hand, Kopf des Eisens auf dem Boden-Abstand), keule_schwingen (Keule hoch über dem Kopf). Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.
> Hinweis: Wiki-Seiten waren beim Bauen nicht abrufbar (HTTP 402); Kleidung von Corby und Alvida ist nach Erinnerung/Anime-Eindruck gewählt, Maße nur grob (siehe Bericht).


### F3.2 Alvida

![alvida](../bilder/figuren/alvida.jpg)

- **Datei:** `flach2d/figur_corby_plus.js` (148 Zeilen)
- **Aufruf:** `import { erstelleAlvida } from '/flach2d/figur_corby_plus.js';` → `erstelleAlvida(stil, o = {})`
- **Im Film:** `figur(b, erstelleAlvida, { x, y: ort.boden, massstab, ebene: 60, name: 'alvida', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Sehr dicke große Piratin, schwarze Locken, Hut mit roter Feder, violettes Kleid, Eisenkeule.
- **Verwendet in Szenen:** D02

- **Farben (Hex aus dem Code):** haut `#f6d2b4` · hautS `#d6a080` · hautL `#8a4a34` · hautH `#fff0dc` · nagel `#fbdcc8` · hemd `#6a9ad4` · streifen `#f6f4ee` · hose `#4a3c34` · hoseL `#1e1814` · seil `#c8a468` · haar `#f08cae` · haarS `#c4547a` · haarL `#8a2a50` · haarG `#ffc8dc` · braue `#b4547a` · rahmen `#3a2c28` · glas `#e4f4fc` · mund `#6a1c24` · zunge `#d9605e` · zahn `#fbfaf5` · kleid `#7a3aa8` · borte `#e2b23c` · rot `#c4262c` · hut `#2a2f78` · feder `#d62b2b` · gold `#e2b23c` · schuh `#2a1c18` · schuhH `#6a5040` · lid `#4a6ad0` · lippe `#c4262c` · sommer `#b86a48`

Aus dem Kopf der Datei (wörtlich):

> figur_corby_plus.js – Corby (Koby) und Alvida (One Piece, Fan-Figuren) im „Stil 3 Tusche Plus“ (24.12.2026). Baut auf hilf_dorf_plus.js auf.
> erstelleCorby(stil, {x, y, massstab}) und erstelleAlvida(stil, {x, y, massstab}) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
> CORBY: Kind, 1,28 m = rund 1090 px (Ruffy 1,74 m = 1479 px): ROSA Haare (Topfschnitt mit Pony), große runde Brille, kleiner schmaler Körper, großer Kopf, ängstliche Augen, weites gestreiftes
> Hemd (blau-weiß), Strickgürtel, dunkle kurze Hose, barfuß. Posen: stehen, zittern (Knie zusammen, Hände vor der Brust, Zitterstriche, Z.zittern = 1), salutieren (rechte Hand an die Stirn).
> ALVIDA: sehr dicke große Piratin, 2,70 m = rund 2300 px, EMPFOHLENER FILM-MASSSTAB 0.65: schwarze lange Locken, Sommersprossen, kräftiges Kinn, dicke rote Lippen, blauer Lidschatten,
> großer Hut mit langer roter Feder, goldene Ohrringe und Kette, weites violettes Kleid mit Goldborte bis zu den Waden, Stiefel, EISENKEULE (Keule mit Nieten).
> Posen: stehen (Keule locker in der rechten Hand, Kopf des Eisens auf dem Boden-Abstand), keule_schwingen (Keule hoch über dem Kopf). Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.
> Hinweis: Wiki-Seiten waren beim Bauen nicht abrufbar (HTTP 402); Kleidung von Corby und Alvida ist nach Erinnerung/Anime-Eindruck gewählt, Maße nur grob (siehe Bericht).


### F3.3 Buggy der Clown

![buggy](../bilder/figuren/buggy.jpg)

- **Datei:** `flach2d/figur_buggy_plus.js` (160 Zeilen)
- **Aufruf:** `import { erstelleBuggy } from '/flach2d/figur_buggy_plus.js';` → `erstelleBuggy(stil, o = {})`
- **Im Film:** `figur(b, erstelleBuggy, { x, y: ort.boden, massstab, ebene: 60, name: 'buggy', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Weißes Clownsgesicht, rote Kugelnase, blaue Zöpfe, roter Piratenhut, rot-weiß gestreiftes Hemd. Körper kann sich teilen.
- **Verwendet in Szenen:** E01, E02, E03

- **Farben (Hex aus dem Code):** haut `#f6e9de` · hautS `#d2b2a6` · hautL `#8a5a58` · hautH `#ffffff` · nagel `#f2d4cc` · nase `#e3262e` · nasenS `#9a1420` · lippe `#d2162c` · lid `#5a2a7a` · haar `#2f78e0` · haarS `#1a4aa0` · haarL `#12307a` · haarG `#9cd0ff` · braue `#1b2a6a` · band `#f2c230` · hutR `#c4202a` · hutS `#7e1019` · gold `#e2b23c` · schaedel `#f7f4ea` · umhang `#2d4399` · umhangS `#141d52` · umhangL `#8aa0e0` · hemdW `#f7f4ec` · hemdR `#d2232d` · hose `#3d3a66` · stiefel `#17151b` · mund `#5c1018` · zunge `#d9605e` · zahn `#fbfaf5`

Aus dem Kopf der Datei (wörtlich):

> figur_buggy_plus.js – Buggy der Clown (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Gruppe East Blue. Gebaut mit hilf_eastblue_plus.js.
> erstelleBuggy(stil,{x,y,massstab})   1,92 m ≈ 1630 px (Ruffy 1,74 m = 1479 px).
> Merkmale (Alis Auftrag, Wiki per Abruf gesperrt – Farben vorläufig): weiß geschminktes Gesicht, GROSSE rote runde Nase, dicke rote Lippen, dunkle Augenschminke,
> gekreuzte Knochen als Schminke auf der Stirn, blaue Haare in zwei Zöpfen (mit Bändern), roter Piratenhut mit weißem Totenkopf und Goldrand,
> rot-weiß gestreiftes Hemd, kurzer blauer Mantel (Umhang) mit Goldsaum, dunkle Hose, schwarze Stiefel mit Goldschnalle, Gürtel mit Goldschnalle.
> Zustand: fig.zustand.teilen 0..1 = Oberkörper löst sich am Gürtel und schwebt nach oben (Hose/Beine bleiben stehen);
> fig.zustand.handAb.L / .R = Pixel (≈0..160): die Hand löst sich vom Unterarm und schwebt;
> fig.zustand.messerHut = 1: Strohhut in der linken Hand, Messer in der rechten Hand (Pose messer_hut).
> Posen: stehen, messer_hut, lachen, wegfliegen. Gesichter: laecheln (Standard), neutral, ernst, wut, traurig, schreck, lachen, hohn. FARBEN: siehe FB.


### F3.4 Käpt'n Kuro

![kuro](../bilder/figuren/kuro.jpg)

- **Datei:** `flach2d/figur_kuro_plus.js` (206 Zeilen)
- **Aufruf:** `import { erstelleKuro } from '/flach2d/figur_kuro_plus.js';` → `erstelleKuro(stil, o = {})`
- **Im Film:** `figur(b, erstelleKuro, { x, y: ort.boden, massstab, ebene: 60, name: 'kuro', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Schlank, schwarzer Anzug, Brille (schiebt sie mit dem Handballen hoch), Katzenkrallen-Handschuhe.
- **Gesichter (`gefuehl(fig, name)`):** laecheln
- **Verwendet in Szenen:** E05

- **Farben (Hex aus dem Code):** haut `#ecc9aa` · hautS `#c08c68` · hautL `#7e4a30` · hautH `#fce6d0` · nagel `#f3d3c0` · anzug `#20202a` · hemd `#f4f2ec` · krawatte `#17161c` · haar `#15141b` · haarG `#5a5f80` · brille `#c9a14a` · stahl `#c3cad6` · braue `#1a1820` · mund `#5a1c24` · zunge `#d9605e` · zahn `#f6f4ee` · haarS `#c59a38` · haarL `#8a6420` · kleid `#eef0fa` · spitze `#ffffff` · schleife `#d8a2c8` · band `#b4c4e8` · papier `#f3e6c0`

Aus dem Kopf der Datei (wörtlich):

> figur_kuro_plus.js – Kuro (Butler Klahadore, One Piece, Fan-Figur) UND Kaya im „Stil 3 Tusche Plus“ (24.12.2026). Gruppe East Blue.
> Gleicher Zeichner/Maßstab wie Ruffy (849 px je Meter), gebaut mit hilf_eastblue_plus.js (eigenes Skelett je Figur).
> erstelleKuro(stil,{x,y,massstab,krallen})  1,88 m ≈ 1600 px  · Posen: stehen, brille_schieben, krallen_bereit, am_boden
> Merkmale (aus Alis Auftrag + Wissen; Wiki war per Abruf gesperrt): schlank-hager, blasse Haut, schmales langes Gesicht, hohe Wangenknochen, tiefe Augenringe,
> dünne Brauen, schmale Lippen, lange gerade Nase, schwarzes zurückgekämmtes Haar mit Seitensträhne, kleine runde Brille mit dünnem Goldrand (schiebt sie mit dem Handballen hoch),
> schwarzer Anzug, weißes Hemd, schwarze Krawatte, schwarze Schuhe. Schalter krallen:true = schwarze Handschuhe mit langen Klingen an den Fingern (Katzenkrallen).
> Zustand: fig.zustand.krallen = 0/1, fig.zustand.brilleY (Brille hochgeschoben, 0..14).
> FARBEN: siehe FK.
> erstelleKaya(stil,{x,y,massstab})  ≈1,62 m · Posen: stehen, uebergeben (reicht ein gerolltes Papier nach vorn)
> Merkmale: sehr blasse Haut, lange hellblonde Wellen bis zur Taille, große sanfte blaue Augen mit langen Wimpern, Augenringe (krank), kleine Nase, Muttermal, zartes Nachthemd mit Spitze und Schleife. FARBEN: FKaya.


### F3.5 Kaya

![kaya](../bilder/figuren/kaya.jpg)

- **Datei:** `flach2d/figur_kuro_plus.js` (206 Zeilen)
- **Aufruf:** `import { erstelleKaya } from '/flach2d/figur_kuro_plus.js';` → `erstelleKaya(stil, o = {})`
- **Im Film:** `figur(b, erstelleKaya, { x, y: ort.boden, massstab, ebene: 60, name: 'kaya', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Zartes blondes Mädchen, langes weißes Kleid, blass.
- **Gesichter (`gefuehl(fig, name)`):** laecheln
- **Verwendet in Szenen:** E05

- **Farben (Hex aus dem Code):** haut `#ecc9aa` · hautS `#c08c68` · hautL `#7e4a30` · hautH `#fce6d0` · nagel `#f3d3c0` · anzug `#20202a` · hemd `#f4f2ec` · krawatte `#17161c` · haar `#15141b` · haarG `#5a5f80` · brille `#c9a14a` · stahl `#c3cad6` · braue `#1a1820` · mund `#5a1c24` · zunge `#d9605e` · zahn `#f6f4ee` · haarS `#c59a38` · haarL `#8a6420` · kleid `#eef0fa` · spitze `#ffffff` · schleife `#d8a2c8` · band `#b4c4e8` · papier `#f3e6c0`

Aus dem Kopf der Datei (wörtlich):

> figur_kuro_plus.js – Kuro (Butler Klahadore, One Piece, Fan-Figur) UND Kaya im „Stil 3 Tusche Plus“ (24.12.2026). Gruppe East Blue.
> Gleicher Zeichner/Maßstab wie Ruffy (849 px je Meter), gebaut mit hilf_eastblue_plus.js (eigenes Skelett je Figur).
> erstelleKuro(stil,{x,y,massstab,krallen})  1,88 m ≈ 1600 px  · Posen: stehen, brille_schieben, krallen_bereit, am_boden
> Merkmale (aus Alis Auftrag + Wissen; Wiki war per Abruf gesperrt): schlank-hager, blasse Haut, schmales langes Gesicht, hohe Wangenknochen, tiefe Augenringe,
> dünne Brauen, schmale Lippen, lange gerade Nase, schwarzes zurückgekämmtes Haar mit Seitensträhne, kleine runde Brille mit dünnem Goldrand (schiebt sie mit dem Handballen hoch),
> schwarzer Anzug, weißes Hemd, schwarze Krawatte, schwarze Schuhe. Schalter krallen:true = schwarze Handschuhe mit langen Klingen an den Fingern (Katzenkrallen).
> Zustand: fig.zustand.krallen = 0/1, fig.zustand.brilleY (Brille hochgeschoben, 0..14).
> FARBEN: siehe FK.
> erstelleKaya(stil,{x,y,massstab})  ≈1,62 m · Posen: stehen, uebergeben (reicht ein gerolltes Papier nach vorn)
> Merkmale: sehr blasse Haut, lange hellblonde Wellen bis zur Taille, große sanfte blaue Augen mit langen Wimpern, Augenringe (krank), kleine Nase, Muttermal, zartes Nachthemd mit Spitze und Schleife. FARBEN: FKaya.


### F3.6 Don Krieg

![donkrieg](../bilder/figuren/donkrieg.jpg)

- **Datei:** `flach2d/figur_donkrieg_plus.js` (136 Zeilen)
- **Aufruf:** `import { erstelleDonKrieg } from '/flach2d/figur_donkrieg_plus.js';` → `erstelleDonKrieg(stil, o = {})`
- **Im Film:** `figur(b, erstelleDonKrieg, { x, y: ort.boden, massstab, ebene: 60, name: 'donkrieg', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Riese in goldener Rüstung, Schulterplatten mit Diamanten, lila Stirnband, Koteletten.
- **Verwendet in Szenen:** E06

- **Farben (Hex aus dem Code):** haut `#e3b48c` · hautS `#b77c58` · hautL `#6e3a24` · hautH `#f8d8b8` · nagel `#e8c0a0` · haar `#1a1618` · haarG `#6a6070` · stoppel `#4a3030` · braue `#120e10` · gold `#e6b32e` · goldS `#9a6a12` · goldL `#5a3a08` · goldG `#fff2a8` · lila `#6a2f9a` · lilaS `#3c1660` · dia `#f4fbff` · diaS `#8cc4e8` · unter `#2c2430` · hose `#3a3040` · stiefel `#18151a` · mund `#5c1018` · zunge `#d9605e` · zahn `#f6f3ea` · lippeF `#3a1a18`

Aus dem Kopf der Datei (wörtlich):

> figur_donkrieg_plus.js – Don Krieg (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Gruppe East Blue. Gebaut mit hilf_eastblue_plus.js.
> erstelleDonKrieg(stil,{x,y,massstab})   ECHTE Größe 3,20 m ≈ 2717 px (Ruffy 1,74 m = 1479 px).  >>> EMPFOHLENER FILM-MASSSTAB: 0.5 (dann ≈ 1360 px, neben Ruffy in Originalgröße passt beides ins Hochformat) <<<
> Merkmale (Alis Auftrag; Wiki per Abruf gesperrt – Farben vorläufig): riesig und massig, goldene Rüstung (Brustpanzer mit Nieten und Edelstein, Bauchplatten, Hüftplatten, Armschienen,
> Knie- und Beinschienen), große goldene Schulterplatten mit weißen Diamanten und Stacheln, lila Stirnband, schwarzes zurückgekämmtes Haar, dicke schwarze Koteletten bis zum Kinn,
> Stoppelbart, schwere Brauen, breiter eckiger Kiefer, dunkle Unterkleidung, schwarze Stiefel.
> Posen: stehen, drohen (Faust erhoben, Kopf vor), getroffen (zurückgeschleudert, Mund offen). Gesichter: laecheln (Standard, grimmig-grinsend), neutral, ernst, wut, traurig, schreck, lachen, hohn. FARBEN: FD.


### F3.7 Arlong

![arlong](../bilder/figuren/arlong.jpg)

- **Datei:** `flach2d/figur_arlong_plus.js` (126 Zeilen)
- **Aufruf:** `import { erstelleArlong } from '/flach2d/figur_arlong_plus.js';` → `erstelleArlong(stil, o = {})`
- **Im Film:** `figur(b, erstelleArlong, { x, y: ort.boden, massstab, ebene: 60, name: 'arlong', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Hellblauer Sägehai-Fischmensch, lange Zackennase, gelbes Hemd, Steinthron-Pose.
- **Gesichter (`gefuehl(fig, name)`):** laecheln
- **Verwendet in Szenen:** E08

- **Farben (Hex aus dem Code):** haut `#70bde8` · hautS `#3d86bb` · hautL `#1d4a78` · hautH `#c6efff` · bauch `#dcf2fb` · nagel `#d8ecf6` · haar `#15141c` · haarG `#5a6486` · braue `#15141c` · saege `#d9e0e8` · saegeS `#8a98ac` · saegeL `#4a566a` · hemd `#f2cc2e` · hemdS `#b08a14` · hemdMuster `#2a58b8` · muetze `#2b2f58` · hose `#2a2c4a` · thron `#8a8a96` · tat `#1a2f6a` · mund `#4a0c18` · zunge `#d9605e` · zahn `#f7f9fb`

Aus dem Kopf der Datei (wörtlich):

> figur_arlong_plus.js – Arlong, der Sägehai-Fischmensch (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Gruppe East Blue. Gebaut mit hilf_eastblue_plus.js.
> erstelleArlong(stil,{x,y,massstab})   ECHTE Größe 2,63 m ≈ 2233 px (Ruffy 1,74 m = 1479 px).  >>> EMPFOHLENER FILM-MASSSTAB: 0.6 (≈ 1340 px) <<<
> Merkmale (Alis Auftrag; Wiki per Abruf gesperrt – Farben vorläufig): hellblaue Haut mit hellem Bauch/Brust, lange gezackte Sägenase (hängt von der Stirn über Mund und Kinn),
> breiter Kopf, kleine harte Augen, riesiges Haifischgebiss, schwarzes langes Haar unter einer Mütze, offenes gelbes Hemd mit blauem Wellenmuster (kurze Ärmel),
> Kiemenschlitze an Hals und Wangen, Schwimmhäute zwischen Fingern und Zehen, Sonnen-Tattoo (Arlong-Piraten) am linken Oberarm (Bild rechts), dunkle Hose, barfuß. Sehr groß und breit.
> Posen: stehen, sitzen_thron (Steinthron hinten, Beine breit), lachen (Kopf zurück, Arme weit), getroffen. Gesichter inkl. hohn (Standard: hohn-grinsend). FARBEN: FA.


### F3.8 Hafenpiraten / Schläger (6 Leute)

![hafenpirat](../bilder/figuren/hafenpirat.jpg)

![hafenpirat_2](../bilder/figuren/hafenpirat_2.jpg)

- **Datei:** `flach2d/figur_hafenpirat_plus.js` (169 Zeilen)
- **Aufruf:** `import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';` → `erstelleHafenpirat(stil, { nr = 0, ...o } = {})`
- **Optionen erstelleHafenpirat:** `nr` (Standard 0), `… weitere` (Standard x, y, massstab); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleHafenpirat, { x, y: ort.boden, massstab, ebene: 60, name: 'hafenpirat', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** nr 0 Anführer (Dreispitz, roter Mantel), nr 1–5 verschiedene Schläger.
- **Verwendet in Szenen:** C04, D01, D02, E04, E06, G01

- **Farben (Hex aus dem Code):** haut `#d9a070` · haar `#2a1a14` · hemd `#e8e0cc` · weste `#7a1a22` · mantel `#5a1620` · hose `#2a2630` · tuch `#2a6a9a` · hemdStreifen `#2a4a8a` · schaerpe `#2a6a4a` · muetzeF `#b8402a` · stirnband `#2a2a6a` · hautL `#5a2e1c` · hautH `#fde0c0` · nagel `#f0d0bc` · mund `#5c1018` · zunge `#d9605e` · zahn `#f2eee0` · lippeF `#3a1a18`

Aus dem Kopf der Datei (wörtlich):

> figur_hafenpirat_plus.js – grobe Hafenpiraten / Schläger (Bluejam-Piraten, One Piece, Fan-Figuren) im „Stil 3 Tusche Plus“ (24.12.2026). Gruppe East Blue. Gebaut mit hilf_eastblue_plus.js.
> erstelleHafenpirat(stil,{x,y,massstab,nr})   nr 0 = ANFÜHRER, nr 1…5 = Schläger (6 deutlich verschiedene Aussehen: AUSSEHEN.length = 6; nr wird modulo genommen).
> 0 Anführer: sehr kräftig, Dreispitz mit Feder, langer dunkelroter Mantel offen, Schnurrbart mit Spitzen, Narbe über dem rechten Auge, Goldzahn, Ohrring
> 1 Glatzkopf: massig, nackter Oberkörper mit Weste, Vollbart, Tattoo am Arm, Halstuch
> 2 Dünner mit Kopftuch: hager, Zahnlücke, gestreiftes Hemd, Augenklappe
> 3 Zotteliger: lange wilde Haare, Stoppelbart, offenes Hemd, Schärpe, schwere Brauen
> 4 Rundlicher mit Mütze: dick, rotes Gesicht, Zipfelmütze, Schnurrbart, Kittel
> 5 Junger Schläger: schlank, Pferdeschwanz, Narbe an der Wange, ärmelloses Hemd, Stirnband
> Höhe 1,72–1,95 m (Anführer 1,95 m ≈ 1655 px). Pixel-Maßstab wie Ruffy (849 px/m).
> Posen: stehen, drohen (Faust geballt, Knüppel in der anderen Hand locker), ausholen (Knüppel hoch hinter dem Kopf – der Schlag selbst wird nie gezeigt; nie gegen ein Kind richten).
> Zustand: fig.zustand.knueppel = 0/1 (Knüppel in der rechten Hand; in drohen/ausholen an). Gesichter: laecheln (Standard, grob grinsend), neutral, ernst, wut, traurig, schreck, lachen, hohn.


## Grandline


### F4.1 Crocodile

![crocodile](../bilder/figuren/crocodile.jpg)

![crocodile_2](../bilder/figuren/crocodile_2.jpg)

- **Datei:** `flach2d/figur_crocodile_plus.js` (474 Zeilen)
- **Aufruf:** `import { erstelleCrocodile } from '/flach2d/figur_crocodile_plus.js';` → `erstelleCrocodile(stil, { x = 540, y = 230, massstab = 1, zigarre = true } = {})`
- **Optionen erstelleCrocodile:** `zigarre` (Standard true } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleCrocodile, { x, y: ort.boden, massstab, ebene: 60, name: 'crocodile', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Zurückgekämmtes schwarzes Haar, Narbe quer über die Nase, goldener Haken, Zigarre, schwarzer Mantel mit Pelzkragen. Zerfällt zu Sand.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 }`
- **Gesichter (`gefuehl(fig, name)`):** standard, neutral, ernst, wut, traurig, schreck, lachen, hohn
- **Verwendet in Szenen:** F03, F04, P03

- **Farben (Hex aus dem Code):** haut `#eec6a2` · hautS `#c08a64` · hautL `#84503a` · hautH `#fde4cc` · nagel `#f6d8c4` · mantel `#201e27` · mantelS `#0d0c12` · mantelL `#6b6a88` · mantelR `#34344a` · pelz `#dacdb1` · pelzS `#a8987a` · pelzL `#6e6048` · pelzH `#f6eed8` · anzug `#35343f` · anzugS `#1b1b23` · anzugL `#5c5c76` · hemd `#f3f0e7` · hemdS `#b9bccb` · hemdL `#7c8198` · weste `#5c2a3a` · westeS `#34141f` · westeL `#2a0e18` · westeH `#9a5068` · tuch `#d2a640` · tuchS `#8f6c1e` · tuchH `#f2d27c` · gold `#e2b23c` · goldS `#a8761c` · goldH `#fff0a0` · schuh `#1d1d25` · schuhS `#0a0a0e` · schuhH `#8890a8` · haar `#1c1a22` · haarS `#0b0a10` · haarL `#080710` · haarG `#6a6c88` · braue `#0e0c12` · narbe `#9a4a42` · narbeD `#5a1e1c` · zig `#7a4a24` · zigS `#4a2a12` · zigBand `#b2282e` · glut `#ff8a30` · asche `#b4b0a8`

Aus dem Kopf der Datei (wörtlich):

> figur_crocodile_plus.js – Crocodile (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung Alabasta/Marineford (Wüstenkönig, Shichibukai).
> Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter, Ruffy 1,74 m = 1479 px). Wiki-Größe 253 cm → HOEHE_PX = 2150 px bis zum Scheitel.
> Bauweise: Skelett wie Shanks-Datei (eigene schlanke Breiten: Schultern ±150, Hüften ±56), das ganze Bild wird mit KS = 1,27 vergrößert (wurzel.scale), damit er 2,53 m groß ist.
> Merkmale (Wiki „Erscheinung“, soweit belegt): zurückgekämmtes schwarzes Haar, hohe Stirn, scharfe Wangenknochen, Narbe quer über die Nase (genäht), goldener Haken statt LINKER Hand
> (Bild rechts), Zigarre im Mund, langer schwarzer Mantel mit hellem Pelzkragen lose über den Schultern, dunkler Anzug mit Weste, Halstuch. Nicht im Wiki belegt (frei gewählt): genaue Farbe von Weste und Halstuch, Schuhform.
> Optionen: erstelleCrocodile(stil, { x, y, massstab, zigarre: true }); Zustand: fig.zustand.sand 0..1 (Körperteile zerfallen zu Sand: rechter Unterarm, Brustloch, Körner), .zigarre 0/1.
> Posen: stehen, haken_heben, getroffen, lachen. Gesichter: standard, neutral, ernst, wut, traurig, schreck, lachen, hohn.
> FARBEN: siehe F.


### F4.2 Enel

![enel](../bilder/figuren/enel.jpg)

- **Datei:** `flach2d/figur_enel_plus.js` (458 Zeilen)
- **Aufruf:** `import { erstelleEnel } from '/flach2d/figur_enel_plus.js';` → `erstelleEnel(stil, { x = 540, y = 230, massstab = 1, stab = true, ring = true } = {})`
- **Optionen erstelleEnel:** `stab` (Standard true), `ring` (Standard true } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleEnel, { x, y: ort.boden, massstab, ebene: 60, name: 'enel', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Weiße Kappe, lange Ohrläppchen, nackter Oberkörper, orange Hose, Trommelring auf dem Rücken, goldener Stab.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 }`
- **Gesichter (`gefuehl(fig, name)`):** standard, lachen, neutral, ernst, wut, traurig, schreck, schock
- **Verwendet in Szenen:** F07, F08

- **Farben (Hex aus dem Code):** haut `#f6d8bc` · hautS `#cf9a74` · hautL `#8e5a3c` · hautH `#fff0dc` · nagel `#fbe4d2` · kappe `#f6f4ee` · kappeS `#b8bccd` · kappeL `#7c8198` · haar `#eac84c` · haarS `#b48e22` · haarL `#8a6a12` · haarG `#fff0a0` · braue `#6a5420` · hose `#e8872a` · hoseS `#a85218` · hoseL `#6a3210` · hoseH `#ffb866` · lila `#5e3d8c` · lilaS `#3a2358` · lilaH `#8f6cc0` · gold `#e2b23c` · goldS `#a8761c` · goldH `#fff0a0` · ring `#d8c9a8` · ringS `#9a8a68` · trommel `#b4562a` · trommelS `#7a3418` · trommelK `#e9dcc0` · tomoe `#f6efe0` · sand `#4a3426` · sandS `#2a1c12` · blitz `#fff6a0` · iris `#1a1218` · schaum `#fffaf0` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e`

Aus dem Kopf der Datei (wörtlich):

> figur_enel_plus.js – Enel (Eneru, One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung Skypia (Gott von Skypia).
> Gleicher Zeichner wie figur_ruffy_plus.js / figur_shanks_plus.js. Maßstab: 850 px je Meter (Ruffy 1,74 m = 1479 px). Enel ist 2,66 m groß (Wiki-Größe) → 2260 px bis zum Scheitel.
> Die Figur ist intern im Maß einer schlanken 1,99-m-Figur gezeichnet und mit ES = 1,337 hochskaliert (Linien wirken dadurch bei Maßstab 1 etwas kräftiger).
> EMPFOHLENER FILM-MASSSTAB (Riese): FILM_MASSSTAB = 0.62 → Enel ca. 1400 px, Ruffy bleibt 1479 px; beide zusammen passen so ins Hochformat.
> Aussehen (Wiki-Seite war per Abruf nicht erreichbar → aus Alis Vorgaben + bekanntem Design, ohne Wiki-Gegenprüfung): blondes kurzes Haar unter weißer Kappe mit Band,
> sehr lange Ohrläppchen mit goldenen Ringen, schmales langes Gesicht mit dünnen dunklen Brauen, Augenringen und Wangenfalten, freier Oberkörper (hell, schlank),
> orange Pluderhose mit weiten Beinen und violetten Bündchen an den Knöcheln, breite violette Schärpe, goldene Armreifen, Ring mit vier Trommeln (Tomoe) hinter dem Rücken, goldener Stab.
> Schalter: stab (Standard an), blitz 0..1 (Blitze aus der linken Hand, Bild rechts), kinnlade 0..1 (Schockgesicht: Kiefer klappt bis zum Bauch), ring (Trommelring an/aus, Standard 1).
> Auch je Bild: fig.zustand.stab / .blitz / .kinnlade / .ring.
> Gesichter: standard (selbstgefälliges Lächeln), neutral, ernst, wut, traurig, schreck, lachen, schock. Posen: stehen, blitz_werfen, liegen_laessig, staunen.
> FARBEN: siehe F.


### F4.3 Gecko Moria

![moria](../bilder/figuren/moria.jpg)

- **Datei:** `flach2d/figur_moria_plus.js` (387 Zeilen)
- **Aufruf:** `import { erstelleMoria } from '/flach2d/figur_moria_plus.js';` → `erstelleMoria(stil, { x = 540, y = 230, massstab = 1 } = {})`
- **Im Film:** `figur(b, erstelleMoria, { x, y: ort.boden, massstab, ebene: 60, name: 'moria', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Riesig und rund, bleiche Haut, Hörner, Nahtlinie im Gesicht, große Schere.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 240, unterarm: 220, oberschenkel: 370, unterschenkel: 346, knoechel: 84 }`
- **Gesichter (`gefuehl(fig, name)`):** standard, neutral, ernst, wut, traurig, schreck, lachen, hohn
- **Verwendet in Szenen:** H01

- **Farben (Hex aus dem Code):** haut `#d8cdd9` · hautS `#a392ad` · hautL `#5c4870` · hautH `#f5eef5` · nagel `#8a6a98` · ring `#6a4a82` · mantel `#4e2a62` · mantelS `#2e1440` · mantelL `#8a5ea0` · futter `#b02a3a` · futterS `#6e1422` · kragen `#f1e6c6` · kragenS `#b9a77c` · kragenL `#7a6a44` · hemd `#eee6d4` · hemdS `#b0a690` · hemdL `#1e1a26` · streifen `#2a2434` · hose `#b08c2e` · hoseS `#76591a` · hoseL `#453208` · hoseH `#e0c262` · stiefel `#3a2822` · stiefelS `#1c120f` · stiefelH `#7a5a4c` · horn `#e8dcc0` · hornS `#a89874` · hornL `#6a5a3c` · hornH `#fffaea` · haar `#1c1a2c` · haarS `#0e0c18` · haarL `#06040a` · haarG `#5a5c8e` · klinge `#aab0bc` · klingeS `#6c7488` · klingeL `#3c4254` · klingeH `#f4f8ff` · griff `#d9902c` · griffS `#94601a` · griffL `#553408` · griffH `#ffd98a` · naht `#2a1530` · zahn `#fbfaf5` · mund `#4a0c1a`

Aus dem Kopf der Datei (wörtlich):

> figur_moria_plus.js – Gecko Moria (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung Thriller Bark („Schattendieb“, Film Abschnitt 102).
> Gleicher Zeichner wie figur_ruffy_plus.js. Moria ist 6,92 m (Wiki) = rund 5880 px bei 850 px/m. Gebaut wird in einem 1760-Einheiten-Raum (Scheitel samt Hörnern),
> die Wurzel wird intern mit SK = 3,34 vergrößert; dadurch ist bei FILM_MASSSTAB (0,30) die Strichstärke genau wie bei Ruffy.
> EMPFOHLENER FILM-MASSSTAB: 0.30 (Figur dann rund 1764 px hoch, Kopf und Ruffy passen zusammen ins Hochformat). Aufruf: erstelleMoria(stil, { x, y, massstab: FILM_MASSSTAB }).
> Merkmale (opwiki „Erscheinung“, aus dem Gedächtnis – Wiki-Seite war per Abruf gesperrt, Farben NICHT belegt!): riesig, birnenförmig (schmale Schultern, gewaltiger Bauch/Hüfte),
> lange Kopfform mit breitem Kiefer, riesiges Grinsen mit spitzen Zähnen, kleine Augen mit dunklen Ringen, zwei gebogene Hörner oben am Kopf, große spitze Ohren, wirres schwarzes Haar,
> dick GENÄHTER Hals (Quernaht mit Stichen), langer dunkler Mantel mit hohem cremefarbenem Rüschenkragen und rotem Futter, gestreiftes Hemd, Hose, Stiefel, Riesenschere.
> FARBEN: siehe F (alle geschätzt). Zustand: fig.zustand.schere (0/1 Schere sichtbar), .schereAuf (0..1 Klingen offen), .sw (Neigung der Schere, rad).


### F4.4 Bartholomäus Kuma

![kuma](../bilder/figuren/kuma.jpg)

- **Datei:** `flach2d/figur_kuma_plus.js` (455 Zeilen)
- **Aufruf:** `import { erstelleKuma } from '/flach2d/figur_kuma_plus.js';` → `erstelleKuma(stil, { x = 540, y = 230, massstab = 1 } = {})`
- **Im Film:** `figur(b, erstelleKuma, { x, y: ort.boden, massstab, ebene: 60, name: 'kuma', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Riese, Bärenohren-Mütze, Brille, dunkler Mantel, Bibel, Tatzen-Handflächen.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 }`
- **Gesichter (`gefuehl(fig, name)`):** standard, neutral, ernst, wut, traurig, schreck, lachen
- **Verwendet in Szenen:** H02, I02, I03, I04, P03

- **Farben (Hex aus dem Code):** haut `#e6b88c` · hautS `#bc8058` · hautL `#7e4a30` · hautH `#f7d9b6` · nagel `#f3d2b8` · mantel `#3a2f2e` · mantelS `#1c1514` · mantelL `#6a5a58` · ring `#5c4a46` · hemd `#4a5560` · hemdS `#2a323a` · hemdL `#8a98a4` · hose `#6a6c74` · hoseS `#40424a` · hoseL `#24262c` · hoseH `#9a9ca6` · stiefel `#2e2420` · stiefelS `#14100e` · stiefelH `#6a5a52` · haar `#1b1a20` · haarS `#0a090e` · haarL `#050407` · haarG `#56566e` · braue `#15131a` · bart `#2a2024` · muetze `#b48e62` · muetzeS `#80603a` · muetzeL `#5a3e20` · muetzeH `#e0c796` · ohrInnen `#7a5636` · manschette `#c2b08e` · pelz `#8c7a62` · handschuh `#2c2420` · handschuhS `#14100e` · handschuhH `#6a5a52` · ballen `#c4727c` · ballenS `#8a4452` · ballenH `#e7a6ae` · leder `#4a3226` · gold `#e2b23c` · buch `#6a3a22` · buchS `#3e2012` · seiten `#f1e8d0` · glas `#dff2f4`

Aus dem Kopf der Datei (wörtlich):

> figur_kuma_plus.js – Bartholomäus Kuma (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung „Tyrann/Shichibukai vor dem Zeitsprung“.
> Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter). Kuma ist laut Wiki 6,89 m groß = 5860 px bis zur Mützenspitze (HOEHE_PX).
> RIESE: Die Figur ist in lokalen Koordinaten wie ein kräftiger Mann (Skelett wie Shanks) gebaut und mit RIESE = 3,37 hochskaliert (wurzel.scale = massstab × RIESE).
> Empfohlener FILM-MASSSTAB: 0,28 (→ Kuma ca. 1640 px hoch, Ruffy 1479 px: Kopf und Ruffy passen zusammen ins Hochformat; Konturen werden dabei so dick wie bei Ruffy).
> Aussehen (Wiki „Erscheinung“ aus dem Gedächtnis, Wiki-Seiten waren nicht abrufbar; Ali-Vorgabe): Bärenohren-Mütze (hellbraun, runde Ohren), runde Brille, kräftiger Kiefer mit
> dunklem Bartschatten, volle Lippen, große Nase, schwarzes Haar seitlich unter der Mütze, langer dunkler Mantel mit Zielkreis-Muster (Ringe), Pelz-/Wulstkragen, helle Manschetten,
> dunkle Weste/Hemd, Gürtel mit Schnalle, graue weite Hose, schwere Stiefel, Bibel (braun, goldenes Kreuz), Pfotenballen an den Handflächen (rosa-braun), Handschuhe (dunkles Leder).
> Schalter (fig.zustand): baer = Mütze (1), bibel = Bibel in der Hand L (0/1), handschuh.{L,R} = 1 Handschuh an / 0 nackte Hand, pfoten.{L,R} = Pfotenballen auf der Handfläche (nur bei hand 'offen' ohne Handschuh).
> FARBEN: siehe F.


### F4.5 Weltadliger (Himmelsdrache)

![weltadliger](../bilder/figuren/weltadliger.jpg)

- **Datei:** `flach2d/figur_weltadliger_plus.js` (534 Zeilen)
- **Aufruf:** `import { erstelleWeltadliger } from '/flach2d/figur_weltadliger_plus.js';` → `erstelleWeltadliger(stil, { x = 540, y = 230, massstab = 1 } = {})`
- **Im Film:** `figur(b, erstelleWeltadliger, { x, y: ort.boden, massstab, ebene: 60, name: 'weltadliger', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Weißer Raumanzug, Glashelm mit Blase, hochgetürmtes Haar, Pistole.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 }`
- **Gesichter (`gefuehl(fig, name)`):** standard, neutral, ernst, wut, traurig, schreck, lachen
- **Verwendet in Szenen:** I01

- **Farben (Hex aus dem Code):** haut `#f3cdaa` · hautS `#cf9470` · hautL `#8e5a3c` · hautH `#fde4cc` · nagel `#fbdcc4` · anzug `#f6f6f8` · anzugS `#aab2c8` · anzugL `#727a94` · anzugR `#d4d8e6` · gold `#e2b23c` · goldS `#a8761c` · gurt `#d8b04a` · stiefel `#e6e0cf` · stiefelS `#a29c88` · stiefelL `#5e5a48` · sohle `#6a5a40` · ring `#c4cad8` · ringS `#7c8498` · ringL `#464d62` · glas `#bfe8f6` · glasR `#eafaff` · haar `#c8a050` · haarS `#8c6a2c` · haarL `#5a4016` · haarG `#f4dc90` · braue `#8a6428` · nase `#e8957e` · naseS `#b6604e` · rotz `#d4e8a4` · rotzS `#9cb468` · wange `#e87a72` · metall `#8d94a4` · metallS `#4c5262` · holz `#8a5a30` · holzS `#56361a` · mund `#5c1018` · zunge `#d9605e` · zahn `#fbfaf5` · okHaut `#f08aa6` · okHautS `#c24e74` · okHautL `#8a2a4e` · okHautH `#ffc4d4` · okLippe `#e0527c` · okTattoo `#2c3c82`

Aus dem Kopf der Datei (wörtlich):

> figur_weltadliger_plus.js – Weltadliger (Himmelsdrache, One Piece, Fan-Figur) und Okta (Hatchan, Krakenmensch) im „Stil 3 Tusche Plus“ (24.12.2026).
> Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter). Weltadliger ≈ 1,90 m (HOEHE_PX), Okta 2,20 m (HOEHE_PX_OKTA).
> ACHTUNG: Das Wiki war beim Bau nicht erreichbar (HTTP 402). Aussehen und Farben stammen aus dem Gedächtnis und sind NICHT belegt (Alis Auftragstext + bekanntes Design):
> Weltadliger: weißer dicker Schutzanzug mit Goldknöpfen und Goldgürtel, große Glaskugel (Helm) mit Metallring am Hals, hochgegelte blonde Tolle, runde Rotznase mit Rotz, Pistole.
> Okta (Hatchan): rosa Krakenmensch, sechs Arme, Sonnen-Tattoo auf der Stirn, Saugnapf-Flecken, dicke Lippen; Weste/Gürtel/Hose-Farben sind frei gewählt.
> Weltadliger: fig.zustand.kugel 0..1 (0 heil, ~0.3 Risse, 1 geplatzt, Splitter fliegen), .pistole 0/1, .muendung 0/1, .faust 0/1 (fremde Faust im Gesicht).
> Okta: Ganzkörper mit Zustand (augen, mundAuf, wunde); Posen POSEN_OKTA: stehen, am_boden. Schnittstelle: { wurzel, zustand, aktualisiere(), punkte(), pose(), gesicht(), gesichter }.


### F4.6 Okta (Hatchan)

![okta](../bilder/figuren/okta.jpg)

- **Datei:** `flach2d/figur_weltadliger_plus.js` (534 Zeilen)
- **Aufruf:** `import { erstelleOkta } from '/flach2d/figur_weltadliger_plus.js';` → `erstelleOkta(stil, { x = 540, y = 230, massstab = 1 } = {})`
- **Im Film:** `figur(b, erstelleOkta, { x, y: ort.boden, massstab, ebene: 60, name: 'okta', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Rosa Oktopus-Fischmensch, sechs Arme, Sonnen-Zeichen auf der Stirn.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 }`
- **Gesichter (`gefuehl(fig, name)`):** standard, neutral, ernst, wut, traurig, schreck, lachen
- **Verwendet in Szenen:** I01

- **Farben (Hex aus dem Code):** haut `#f3cdaa` · hautS `#cf9470` · hautL `#8e5a3c` · hautH `#fde4cc` · nagel `#fbdcc4` · anzug `#f6f6f8` · anzugS `#aab2c8` · anzugL `#727a94` · anzugR `#d4d8e6` · gold `#e2b23c` · goldS `#a8761c` · gurt `#d8b04a` · stiefel `#e6e0cf` · stiefelS `#a29c88` · stiefelL `#5e5a48` · sohle `#6a5a40` · ring `#c4cad8` · ringS `#7c8498` · ringL `#464d62` · glas `#bfe8f6` · glasR `#eafaff` · haar `#c8a050` · haarS `#8c6a2c` · haarL `#5a4016` · haarG `#f4dc90` · braue `#8a6428` · nase `#e8957e` · naseS `#b6604e` · rotz `#d4e8a4` · rotzS `#9cb468` · wange `#e87a72` · metall `#8d94a4` · metallS `#4c5262` · holz `#8a5a30` · holzS `#56361a` · mund `#5c1018` · zunge `#d9605e` · zahn `#fbfaf5` · okHaut `#f08aa6` · okHautS `#c24e74` · okHautL `#8a2a4e` · okHautH `#ffc4d4` · okLippe `#e0527c` · okTattoo `#2c3c82`

Aus dem Kopf der Datei (wörtlich):

> figur_weltadliger_plus.js – Weltadliger (Himmelsdrache, One Piece, Fan-Figur) und Okta (Hatchan, Krakenmensch) im „Stil 3 Tusche Plus“ (24.12.2026).
> Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter). Weltadliger ≈ 1,90 m (HOEHE_PX), Okta 2,20 m (HOEHE_PX_OKTA).
> ACHTUNG: Das Wiki war beim Bau nicht erreichbar (HTTP 402). Aussehen und Farben stammen aus dem Gedächtnis und sind NICHT belegt (Alis Auftragstext + bekanntes Design):
> Weltadliger: weißer dicker Schutzanzug mit Goldknöpfen und Goldgürtel, große Glaskugel (Helm) mit Metallring am Hals, hochgegelte blonde Tolle, runde Rotznase mit Rotz, Pistole.
> Okta (Hatchan): rosa Krakenmensch, sechs Arme, Sonnen-Tattoo auf der Stirn, Saugnapf-Flecken, dicke Lippen; Weste/Gürtel/Hose-Farben sind frei gewählt.
> Weltadliger: fig.zustand.kugel 0..1 (0 heil, ~0.3 Risse, 1 geplatzt, Splitter fliegen), .pistole 0/1, .muendung 0/1, .faust 0/1 (fremde Faust im Gesicht).
> Okta: Ganzkörper mit Zustand (augen, mundAuf, wunde); Posen POSEN_OKTA: stehen, am_boden. Schnittstelle: { wurzel, zustand, aktualisiere(), punkte(), pose(), gesicht(), gesichter }.


### F4.7 Admirale Kizaru und Akainu

![admiral](../bilder/figuren/admiral.jpg)

![admiral_2](../bilder/figuren/admiral_2.jpg)

- **Datei:** `flach2d/figur_admiral_plus.js` (503 Zeilen)
- **Aufruf:** `import { erstelleAdmiral } from '/flach2d/figur_admiral_plus.js';` → `erstelleAdmiral(stil, { x = 540, y = 230, massstab = 1, wer = 'kizaru' } = {})`
- **Optionen erstelleAdmiral:** `wer` (Standard 'kizaru' } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `figur(b, erstelleAdmiral, { x, y: ort.boden, massstab, ebene: 60, name: 'admiral', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** wer: 'kizaru' (gelb gestreifter Anzug, Sonnenbrille, Lichtfinger) oder 'akainu' (roter Anzug, Marine-Kappe, Magma-Faust). Beide mit Marine-Mantel.
- **Skelett-Maße (px bei Maßstab 1):** `{ oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 }`
- **Gesichter (`gefuehl(fig, name)`):** lachen, neutral, ernst, wut, traurig, schreck, hohn
- **Verwendet in Szenen:** I02, J07

- **Farben (Hex aus dem Code):** haut `#f0c8a0` · hautS `#c88a60` · hautL `#8a4a2c` · hautH `#fde0c0` · nagel `#fbdcc4` · mantel `#f4f4f1` · mantelS `#b4bccd` · mantelL `#7d86a0` · mantelR `#d7dbe6` · navy `#1c2a5a` · navyS `#0e1634` · gold `#e2b23c` · goldS `#a8761c` · schuh `#2a2228` · schuhS `#0f0b10` · schuhG `#6a5a66` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · lava `#f0561a` · lavaS `#b02a0c` · lavaR `#8a1c08` · lavaK `#35140e` · lavaG `#ffd060` · licht `#fff1a0` · lichtK `#ffffff` · anzug `#f3dc6a` · anzugS `#c2a43a` · anzugL `#8a7020` · anzugH `#fff0a0` · streifen `#b99a2a` · hemd `#7a4a30` · hemdS `#4c2c1c` · hemdL `#2a160c` · krawatte `#d8561e` · haar `#2a2220` · haarS `#15100f` · haarL `#0a0707` · haarG `#74645e` · brille `#e8903a` · braue `#2a2220` · tattoo `#1d2740` · blume `#f6e86a` · blumeK `#e8e0d0`

Aus dem Kopf der Datei (wörtlich):

> figur_admiral_plus.js – die Marine-Admirale Kizaru (Borsalino) und Akainu (Sakazuki) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe grandline.
> Aufruf: erstelleAdmiral(stil, { x, y, massstab, wer: 'kizaru' | 'akainu' }). Gleiche Schnittstelle wie Ruffy/Shanks (POSEN, GRENZEN, pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere).
> MASSSTAB: Die Figur wird INTERN in „Shanks-Einheiten“ gebaut (Skelett MASSE wie Shanks) und das Wurzel-Objekt um SK vergrößert:
> Kizaru 3,02 m = HOEHE_PX 2570 px (SK 1,52), Akainu 3,06 m = HOEHE_PX_AKAINU 2600 px (SK 1,54), Ruffy 1,74 m = 1479 px (850 px je Meter).
> `massstab` = 1 ist der echte Maßstab. EMPFOHLENER FILM-MASSSTAB für Hochformat 1080×1920 mit Ruffy daneben: FILM_MASSSTAB = 0.6 (Kizaru ≈ 1540 px, Ruffy bleibt 1479 px bei massstab 1).
> Liniendicken wachsen mit SK mit (der Riese wirkt gleich „tuschig“ wie die anderen, nicht dünner).
> Körperbau: beide haben DASSELBE Skelett (Gliedlängen MASSE), aber eigene Breite bw: Kizaru schlaksig-schmal (bw 0,80), Akainu massig-breit (bw 1,22). Schulter-, Hüft- und Fußabstand folgen bw.
> FARBEN (Wiki opwiki/fandom war beim Bau nicht erreichbar: HTTP 402 / SSL-Fehler; Farben und Merkmale nach Gedächtnis des Manga/Anime – bitte abnehmen lassen):
> Kizaru: helles Gelb gestreifter Anzug (Grund F.kizaru.anzug, dunklere Nadelstreifen), braunes Hemd, orange Krawatte, runde Sonnenbrille mit bernsteinfarbenen Gläsern, schmales langes Gesicht,
> wellig zurückgekämmtes dunkles Haar mit Koteletten, schmaler Oberlippenbart, schlaksig, Marine-Mantel (weiß, Gerechtigkeit-Schriftzeichen als abstrakte Striche auf dem Rücken) lose über den Schultern mit goldenen Schulterstücken.
> Akainu: dunkelroter Anzug, schwarzes Hemd mit offenem Kragen, Tattoo auf der Brust (dunkelblau), Blume am Revers (links = Bild rechts), weiße Marine-Mütze mit dunkelblauem Band, Schirm und goldenem Möwen-Abzeichen,
> kurzes schwarzes Haar mit Koteletten, kantiges Gesicht mit schweren Brauen, Stirnfalten und Augenringen, Marine-Mantel wie Kizaru.
> ZUSTAND (stufenlos 0..1, auch je Bild setzbar): fig.zustand.licht (Kizaru: Finger-Laser aus der Zeig-Hand + Lichtfunken), fig.zustand.lava (Akainu: rechter Arm/Faust aus Lava; ≥0,75 ganzer Arm, sonst ab dem Ellbogen).
> Hände: 'locker', 'offen', 'faust', 'zeig' (Zeigefinger ausgestreckt, Laserquelle).


## Neue Welt


### F5.1 Trafalgar Law

![law](../bilder/figuren/law.jpg)

- **Datei:** `flach2d/figur_law_plus.js` (250 Zeilen)
- **Aufruf:** `import { erstelleLaw } from '/flach2d/figur_law_plus.js';` → `erstelleLaw(stil, o = {})`
- **Im Film:** `figur(b, erstelleLaw, { x, y: ort.boden, massstab, ebene: 60, name: 'law', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Weiße gefleckte Fellmütze, Kinnbart, schwarzer Mantel, Tattoos, langes Schwert, blaue Raum-Kugel.
- **Gesichter (`gefuehl(fig, name)`):** standard, neutral, ernst, wut, traurig, schreck, lachen
- **Verwendet in Szenen:** M05

- **Farben (Hex aus dem Code):** haut `#e9bf98` · hautS `#bd8460` · hautL `#7e4630` · hautH `#f9dcc0` · nagel `#f4d4bc` · tattoo `#1d1d28` · haar `#1a1a24` · haarS `#0a0a10` · haarH `#4a4e70` · bart `#22222c` · muetze `#f6f2e8` · muetzeS `#bdb7ac` · muetzeL `#7c766c` · fleck `#7a4a2a` · mantel `#24222c` · mantelS `#0e0d12` · mantelL `#55536c` · mantelH `#75738e` · gelb `#f2c93c` · gelbS `#b08a14` · hose `#3a66bc` · hoseS `#253f80` · hoseL `#15264e` · hoseH `#7ba2e6` · schuh `#1b1922` · ring `#e2b23c` · scheide `#2a2832` · scheideS `#131219` · scheideH `#6a7090` · gold `#e2b23c` · griff `#20202a` · wickel `#8a8aa4` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · room `#4fb8e8`

Aus dem Kopf der Datei (wörtlich):

> figur_law_plus.js – Trafalgar D. Water Law (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe neuewelt. Unterbau: hilf_neuewelt_plus.js.
> 1,91 m, schlank-sehnig. Merkmale (opwiki „Trafalgar D. Water Law“, Erscheinung): kurzes schwarzes Haar, Koteletten bis Mundhöhe, kleiner Kinnbart, zwei Ohrringe je Ohr,
> WEISSE Fellmütze mit braunen Flecken (am Rand dicker), tiefe Augenringe, langer SCHWARZER Mantel mit gelbem Muster (nach dem Zeitsprung), BLAUE Hose mit den Flecken
> der Mütze im oberen Bereich, schwarze Schuhe, Tattoos: Herz aus Tribal-Linien mit Jolly Roger auf der Brust, Herzen auf den Schultern, auf der linken Hand D-E-A-T-H,
> langes verziertes Nodachi (so groß wie er) – Kikoku: dunkle Scheide, goldene Beschläge (Farben der Scheide im Wiki nicht belegt, daher dunkel + Gold).
> FARBEN: siehe F. Entwurf 1700 Einheiten, groesse 0,955 → echte Höhe 1623 px (1,91 m). Film-Maßstab: 1.0 (normal).
> Posen: stehen (Schwert locker in der Linken, Spitze am Boden), schwert_schulter (Nodachi auf der Schulter), room (rechte Hand nach vorn, offene Handfläche; zustand.room = 1 zeichnet den Ring).
> Gesichter: standard, neutral, ernst, wut, traurig, schreck, lachen (Law-Grinsen). Zustand: schwert 0/1, sHand 'L'|'R', sWinkel, sVorn.


### F5.2 Doflamingo

![doflamingo](../bilder/figuren/doflamingo.jpg)

- **Datei:** `flach2d/figur_doflamingo_plus.js` (245 Zeilen)
- **Aufruf:** `import { erstelleDoflamingo } from '/flach2d/figur_doflamingo_plus.js';` → `erstelleDoflamingo(stil, o = {})`
- **Im Film:** `figur(b, erstelleDoflamingo, { x, y: ort.boden, massstab, ebene: 60, name: 'doflamingo', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Sehr groß, blond, spitze lila Sonnenbrille, rosa Federmantel, orange Hose, Fäden an den Fingern, Thron.
- **Gesichter (`gefuehl(fig, name)`):** standard, neutral, ernst, wut, traurig, schreck, lachen, hohn
- **Verwendet in Szenen:** M01, M05, M06

- **Farben (Hex aus dem Code):** haut `#f2c79e` · hautS `#c98e62` · hautL `#8a4a2c` · hautH `#fde2c4` · nagel `#fbdcc4` · haar `#f2d466` · haarS `#b8942c` · haarL `#8a6a14` · haarH `#fff3b0` · brauen `#d9b84e` · feder `#f48cb6` · federS `#c2568a` · federL `#86305a` · federH `#ffc8de` · federR `#e276a2` · hemd `#f7f3ec` · hemdS `#b6b9c9` · hemdL `#7c8198` · streifen `#d23a3a` · hose `#f28c1c` · hoseS `#b25a10` · hoseL `#6e360a` · hoseH `#ffc368` · weiss `#fdfaf2` · schuh `#1d1b22` · schuhS `#0b0a0e` · schuhL `#55536a` · schuhH `#8886a0` · glas `#6a36b8` · glasS `#3c1a78` · glasH `#d8b8ff` · rahmen `#16131c` · zahn `#fbfaf5` · mund `#5c1018` · zunge `#d9605e` · thron `#8e1c38` · thronS `#560e22` · thronL `#2e0610` · gold `#e2b23c` · faden `#fff4f8`

Aus dem Kopf der Datei (wörtlich):

> figur_doflamingo_plus.js – Don Quichotte de Flamingo / Doflamingo (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe neuewelt. Unterbau: hilf_neuewelt_plus.js.
> 3,05 m, sehr groß und schlaksig (lange Beine, schmale Schultern, langer Hals). Merkmale (opwiki „Don Quichotte de Flamingo“ + FIGUREN_REFERENZ Dressrosa):
> blondes kurzes Haar, spitze Sonnenbrille mit LILA Gläsern, sehr breiter Mund (Grinsen), kleine Ohren, rosa Federmantel (dicke flauschige Federmasse, über den Schultern,
> bis zu den Waden), weißes Hemd mit dünnen roten Streifen, oben weit offen, orange Caprihose (3/4) mit weißen Streifen, schwarze spitze Schuhe.
> FARBEN: siehe F. Entwurf 1870 Einheiten hoch, groesse 1,386 → echte Höhe 2592 px (3,05 m). Empfohlener Film-Maßstab: massstab 0.8 (≈ 2070 px).
> Posen: stehen, sitzen_thron (breitbeinig auf dem Thron, zustand.thron = 1 zeichnet den Thron), faeden (Finger gekrümmt, zustand.faeden 0..1 = Fäden von den Fingerspitzen),
> getroffen (Rückstoß, Brille schief). Gesichter: standard, neutral, ernst, wut, traurig, schreck, lachen, hohn (breites Grinsen).


### F5.3 Katakuri

![katakuri](../bilder/figuren/katakuri.jpg)

- **Datei:** `flach2d/figur_katakuri_plus.js` (103 Zeilen)
- **Aufruf:** `import { erstelleKatakuri } from '/flach2d/figur_katakuri_plus.js';` → `erstelleKatakuri(stil, o = {})`
- **Im Film:** `figur(b, erstelleKatakuri, { x, y: ort.boden, massstab, ebene: 60, name: 'katakuri', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Sehr groß, weinrotes Stachelhaar, weißer Fellschal vor dem Mund, schwarze Lederkleidung, Dreizack.
- **Verwendet in Szenen:** N04, N05

- **Farben (Hex aus dem Code):** haut `#e6b894` · hautS `#b98462` · hautL `#6e3c2a` · hautH `#f8d6b8` · nagel `#f0cdb6` · narbe `#9a3a34` · jacke `#1d1c24` · jackeL `#08080c` · hose `#23222c` · hoseL `#0c0c10` · schuh `#18161c` · schuhH `#55505c` · schal `#f7f4ee` · schalS `#b9b6c6` · schalL `#7e7c92` · niete `#c8ccd8` · gold `#e2b23c` · haar `#8a1f4a` · haarS `#5e1232` · haarL `#3a0a20` · haarG `#d0568a` · braue `#4a1030` · mund `#5c1018` · zunge `#d9605e` · zahn `#fbfaf5`

Aus dem Kopf der Datei (wörtlich):

> figur_katakuri_plus.js – Charlotte Katakuri (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe neuewelt. Baut auf hilf_dorf_plus.js auf.
> erstelleKatakuri(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
> GRÖSSE: echt 5,09 m = rund 4330 px (Ruffy 1,74 m = 1479 px). EMPFOHLENER FILM-MASSSTAB 0.5 (dann rund 2165 px).
> Merkmale (FIGUREN_REFERENZ.md [W] Wiki): sehr groß, robust, kurzes stacheliges weinrotes Haar (0x8a1f4a), Narben auf beiden Wangen, großer WEISSER zotteliger Schal, der Mund, Kinn und Hals verdeckt
> (der Mund ist darunter; mund() bewegt ihn nur unsichtbar, die Stimmung zeigen Augen und Brauen), kurzärmlige SCHWARZE Lederjacke offen, schwarze Hose mit Nietenbändern, schwarze Stiefel mit Sporen,
> Totenkopf auf der Gürtelschnalle, Dreizack „Mogura“. NICHT enthalten: Stachelbänder, Handschuhe, Knieschoner, rosa Tattoos (nur Wissen, nicht belegt).
> Posen: stehen, dreizack (Dreizack in der Rechten schräg nach vorn), ausweichen (weit zurückgelehnt, Arme hoch), liegen_ruecken (liegt am Boden; frei = Füße nicht am Boden-Test).
> Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.


### F5.4 Big Mom

![bigmom](../bilder/figuren/bigmom.jpg)

- **Datei:** `flach2d/figur_bigmom_plus.js` (116 Zeilen)
- **Aufruf:** `import { erstelleBigMom } from '/flach2d/figur_bigmom_plus.js';` → `erstelleBigMom(stil, o = {})`
- **Im Film:** `figur(b, erstelleBigMom, { x, y: ort.boden, massstab, ebene: 60, name: 'bigmom', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Riesige Frau, rosa Locken, Piratenhut mit Totenkopf, rosa Kleid mit Punkten, breites Grinsen.
- **Verwendet in Szenen:** N05

- **Farben (Hex aus dem Code):** haut `#f2c4a8` · hautS `#c48a6c` · hautL `#7e4630` · hautH `#fce0cc` · nagel `#f8d0c0` · kleid `#f48fb8` · kleidS `#c4608c` · punkt `#fff6fa` · umhang `#f6f4f8` · hut `#3a2a4e` · hutH `#8a7aa8` · schaedel `#f4f0e8` · haar `#f6a0c6` · haarS `#c86a96` · haarL `#8a3a64` · haarG `#ffd8ea` · braue `#8a3a64` · lid `#5a7ad8` · lippe `#d22a44` · gold `#e2b23c` · schuh `#3a1c2c` · mund `#5c1018` · zunge `#d9605e` · zahn `#fbfaf5`

Aus dem Kopf der Datei (wörtlich):

> figur_bigmom_plus.js – Charlotte Linlin / Big Mom (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe neuewelt. Baut auf hilf_dorf_plus.js auf.
> erstelleBigMom(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
> GRÖSSE: echt 8,80 m = rund 7480 px (Ruffy 1,74 m = 1479 px). EMPFOHLENER FILM-MASSSTAB 0.27 (dann rund 2020 px).
> Merkmale (FIGUREN_REFERENZ: „Wiki nicht gelesen“ → nach bestem Wissen, UNGEPRÜFT): riesige, schwere Frau, lange rosa Locken (bis zu den Hüften, stark gelockt), breiter Piratenhut (dunkel) mit
> weißem Totenkopf, sehr dicke rote Lippen, blauer Lidschatten, breites Grinsen, rosa Kleid mit weißen Punkten, weißer Umhang um die Schultern, goldene Ohrringe, Stiefel.
> Posen: stehen (Fäuste in den Hüften), rennen_wuetend (stürmt vorwärts, Fäuste vor, frei = Füße nicht am Boden), lachen („Mama Mama Mama“, Kopf in den Nacken). Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.


### F5.5 Kaido (Menschenform)

![kaido](../bilder/figuren/kaido.jpg)

- **Datei:** `flach2d/figur_kaido_plus.js` (147 Zeilen)
- **Aufruf:** `import { erstelleKaido } from '/flach2d/figur_kaido_plus.js';` → `erstelleKaido(stil, o = {})`
- **Im Film:** `figur(b, erstelleKaido, { x, y: ort.boden, massstab, ebene: 60, name: 'kaido', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Riese mit Hörnern, langer schwarzer Bart, lila Mantel, Keule.
- **Verwendet in Szenen:** O02, O04, O06, O07, O08, O10, P03

- **Farben (Hex aus dem Code):** haut `#dcae88` · hautS `#a87a58` · hautL `#5e3624` · hautH `#f2cfae` · nagel `#e8c6aa` · narbe `#8a3a34` · tattoo `#24303c` · mantel `#6a3a98` · mantelS `#42226a` · mantelL `#22103a` · mantelH `#b890e0` · hose `#2c2c38` · hoseL `#101018` · gurt `#5a3a24` · kette `#b4b8c4` · gold `#e2b23c` · schuh `#1e1a1c` · stachel `#9a9eaa` · haar `#15131a` · haarS `#08070b` · haarL `#050407` · haarG `#55546a` · horn `#eae2d0` · hornS `#a89c84` · braue `#08070b` · mund `#5c1018` · zunge `#d9605e` · zahn `#fbfaf5`

Aus dem Kopf der Datei (wörtlich):

> figur_kaido_plus.js – Kaido (Mensch-Form, One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe neuewelt. Baut auf hilf_dorf_plus.js auf.
> erstelleKaido(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
> GRÖSSE: echt 7,10 m = rund 6035 px (Ruffy 1,74 m = 1479 px). EMPFOHLENER FILM-MASSSTAB 0.36 (dann rund 2170 px).
> Merkmale (FIGUREN_REFERENZ [W]): riesig, extrem muskulös, zwei lange Hörner, sehr langes schwarzes Haar, sehr langer schwarzer Schnurrbart, gezackter Kinnbart, viele Narben (große Narbe an der linken
> Körperseite), Schuppen-Tattoo am linken Arm mit Totenkopf, Stachelarmbänder an beiden Armen, Hose mit breitem Gürtel und Ketten, dunkelblaue Haut-Töne nicht belegt; dazu laut Auftrag ein lila Mantel
> über den Schultern (offen, Brust frei). Keule „Hassaikai“ (Stachelkeule). Posen: stehen, keule_ausholen (Keule hoch hinter den Kopf), keule_schlag (Keule schlägt nach unten-links), getroffen (Rückstoß),
> stuerzen (kippt nach hinten; getroffen und stuerzen: frei = Füße nicht am Boden-Test). Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.


## Gruppen-Figuren (mit Mengen)


### F6.1 Marine-Soldaten (6 Varianten) + Menge

![marine](../bilder/figuren/marine.jpg)

![marine_2](../bilder/figuren/marine_2.jpg)

- **Datei:** `flach2d/figur_marine_plus.js` (139 Zeilen)
- **Aufruf:** `import { erstelleMarine } from '/flach2d/figur_marine_plus.js';` → `erstelleMarine(stil, { x = 540, y = 230, massstab = 1, nr = 0 } = {})`
- **Optionen erstelleMarine:** `nr` (Standard 0 } = {); dazu immer `x`, `y`, `massstab`
- **Aufruf:** `import { mengeMarine } from '/flach2d/figur_marine_plus.js';` → `mengeMarine(stil, o = {})`
- **Im Film:** `figur(b, erstelleMarine, { x, y: ort.boden, massstab, ebene: 60, name: 'marine', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Weiße Uniform, blaues Halstuch, Kappe mit Schriftzug, Gewehr oder Säbel.
- **Verwendet in Szenen:** D04, G03, G06, J01, J02, J04, J05

- **Farben (Hex aus dem Code):** weiss `#f3f1ea` · marineBlau `#1d3d78` · kragenBlau `#23488c` · tuchBlau `#3d7ad0` · schwarz `#1b1a20` · gold `#e2b23c` · holz `#8a5a30` · lauf `#34343e` · stahl `#c4cad6` · nagel `#fbdcc4` · narbe `#9c3a30` · mund `#5c1018` · zunge `#d9605e` · zahn `#fbfaf5` · top `#f3f1ea` · hose `#e9e7df` · schuh `#1b1a20` · kopfFarbe `#f6f4ee` · band `#1d3d78` · guertel `#1b1a20` · schnalle `#e2b23c` · top2 `#3d7ad0` · kragen `#23488c` · ermel `#f3f1ea`

Aus dem Kopf der Datei (wörtlich):

> figur_marine_plus.js – Marine-Soldat (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe „wesen“. Film ruffyleben01: Marine-Soldaten 126–127 (Hauptquartier, „hunderttausend“).
> Baukasten: hilf_mensch_plus.js (Skelett wie Shanks, hier 1,80 m = sk 0,905 → rund 1530 px; Ruffy 1,74 m = 1479 px).
> Merkmale (opwiki „Marine“, Erscheinung des einfachen Soldaten): weiße Uniform (Jacke mit langem Arm, weiße Hose), dunkelblauer Matrosenkragen mit zwei weißen Streifen,
> blaues Halstuch, weiße Kappe mit dunkelblauem Band und Schriftzug MARINE (Strichschrift, Möwen-Zeichen darüber), schwarzer Gürtel mit goldener Schnalle,
> schwarze Schuhe, Gewehr mit Bajonett (Holzschaft, dunkler Lauf) und Säbel an der linken Hüfte (Bild rechts). Farben: siehe F.
> nr 0–5: sechs deutlich verschiedene Soldaten (Hautton, Haar, Gesicht, Statur, 3+ Merkmale). Posen: stehen, zielen, rennen, umfallen, salut. Gesichter: standard, neutral, ernst, wut, traurig, schreck, lachen.
> Schnittstelle wie Ruffy: erstelleMarine(stil, { x, y, massstab, nr }) → { wurzel, zustand, pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere }.
> Menge: mengeMarine(stil, { anzahl, breite, tiefe, massstab, x, y }) – viele kleine Marines (Reihen, marschierend/zielend/umfallend), siehe hilf_menge_plus.js.


### F6.2 Fischmenschen-Piraten (6 Varianten) + Menge

![fischpirat](../bilder/figuren/fischpirat.jpg)

- **Datei:** `flach2d/figur_fischpirat_plus.js` (107 Zeilen)
- **Aufruf:** `import { erstelleFischpirat } from '/flach2d/figur_fischpirat_plus.js';` → `erstelleFischpirat(stil, { x = 540, y = 230, massstab = 1, nr = 0 } = {})`
- **Optionen erstelleFischpirat:** `nr` (Standard 0 } = {); dazu immer `x`, `y`, `massstab`
- **Aufruf:** `import { mengeFischpirat } from '/flach2d/figur_fischpirat_plus.js';` → `mengeFischpirat(stil, o = {})`
- **Im Film:** `figur(b, erstelleFischpirat, { x, y: ort.boden, massstab, ebene: 60, name: 'fischpirat', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Blaue, grüne, rote Fischmenschen mit Flossen, Säbeln und Schärpen.
- **Verwendet in Szenen:** E08

- **Farben (Hex aus dem Code):** haut `#6f8fb0` · bauch `#d9e4ee` · flosse `#4c6a8c` · top `#20242e` · tuch `#c9242a` · hose `#3b4a5c` · narbe `#c86a5a` · mund `#6a1020` · zunge `#d9605e` · zahn `#fbfaf5`

Aus dem Kopf der Datei (wörtlich):

> figur_fischpirat_plus.js – Fischmenschen-Pirat (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe „wesen“.
> Film ruffyleben01: Feinde auf dem Platz, „hunderttausend Fischmenschen-Piraten“ (Satz 152). Baukasten: hilf_mensch_plus.js (Skelett wie Shanks, Maßstab 850 px je Meter).
> nr = Fischart, deutlich verschieden in Haut, Kopfform, Flossen, Gebiss, Körperbau und Höhe (Fischmenschen sind größer und breiter als Menschen):
> 0 Hai (blaugrau, 2,2 m, Dreieckflosse auf dem Kopf, Spitzzähne), 1 Rochen (blauschwarz, 1,95 m, breite Seitenflügel am Kopf, helle Flecken),
> 2 Kugelfisch (gelbgrün, 1,7 m, rund und breit, Stacheln), 3 Piranha (rotorange, 1,8 m, Unterbiss mit Zähnen), 4 Zackenbarsch (grün gestreift, 2,0 m, Stachelkamm),
> 5 Wels (gelbbraun, 2,1 m, lange Barteln am Maul). Alle: keine Nase (Nasenschlitze), Kiemen am Hals, Schuppen auf Schultern und Brust, Flossenohren, weit stehende Augen, große Hände mit Schwimmhaut-Andeutung.
> Kleidung: zerrissene Westen/Hemden, Kopftuch oder Schärpe, kurze Hosen, barfuß, krumme Säbel. FARBEN: siehe ART.
> Posen: stehen, jubeln, rennen, umfallen, kippen (umkippen mit Schaum vor dem Mund: Z.schaum 0..1), droehnen (Säbel hoch). Gesichter: standard, neutral, ernst, wut, hohn, traurig, schreck, lachen.
> Schnittstelle wie Ruffy: erstelleFischpirat(stil, { x, y, massstab, nr }). Menge: mengeFischpirat(stil, {anzahl, breite, tiefe, massstab, x, y}).


### F6.3 Amazonen der Fraueninsel (6 Varianten) + Menge

![amazone](../bilder/figuren/amazone.jpg)

- **Datei:** `flach2d/figur_amazone_plus.js` (115 Zeilen)
- **Aufruf:** `import { erstelleAmazone } from '/flach2d/figur_amazone_plus.js';` → `erstelleAmazone(stil, { x = 540, y = 230, massstab = 1, nr = 0 } = {})`
- **Optionen erstelleAmazone:** `nr` (Standard 0 } = {); dazu immer `x`, `y`, `massstab`
- **Aufruf:** `import { mengeAmazone } from '/flach2d/figur_amazone_plus.js';` → `mengeAmazone(stil, o = {})`
- **Im Film:** `figur(b, erstelleAmazone, { x, y: ort.boden, massstab, ebene: 60, name: 'amazone', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Kriegerinnen mit langen Haaren, rotem Oberteil, Lederrock, Stiefeln, Schlangenbogen.
- **Verwendet in Szenen:** I05

- **Farben (Hex aus dem Code):** hautL `#8a4a2c` · nagel `#f6d6c8` · narbe `#a8483c` · mund `#a8202e` · zunge `#d9605e` · zahn `#fbfaf5` · schuh `#5a3a22` · guertel `#e2b23c`

Aus dem Kopf der Datei (wörtlich):

> figur_amazone_plus.js – Kriegerin der Fraueninsel (Amazon Lily, One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe „wesen“.
> Film ruffyleben01: Frauen der Insel, Kriegerinnen mit Schlangen (Satz 118; Hintergrund). Baukasten: hilf_mensch_plus.js (Maßstab 850 px je Meter, Höhe 1,82 m = sk 0,915).
> Merkmale: hochgewachsen und kräftig-schlank, schmale Schultern/Taille (RB 0,8, taille 0,14), sehr lange offene Haare (bis Rücken/Hüfte, Länge je nr), Haut gebräunt,
> kurzes Oberteil (bauchfrei, kriegerisches Rot mit Goldkante), kurzer Lederrock mit Zackensaum, hohe braune Stiefel, Goldschmuck an Oberarm und Handgelenk,
> Kriegsbemalung auf Wange und Stirn (je nr anders). SCHLANGENBOGEN: ein grüner Schlangenkörper mit Kopf (Zunge) oben und Schwanzspitze unten bildet den Bogen (Z.waffe = 'bogen'),
> Sehne gespannt zwischen den Enden, Pfeil mit Federn. nr 0–5: sechs verschiedene Frauen (Haarfarbe/-länge, Hautton, Gesicht, Bemalung, 3+ Merkmale). FARBEN: siehe C.
> Posen: stehen, bogen (Pfeil angelegt, gespannt), wache (Bogen gesenkt, Hand an der Hüfte), jubeln. Gesichter: standard, neutral, ernst, wut, hohn, traurig, schreck, lachen.
> Schnittstelle wie Ruffy: erstelleAmazone(stil, { x, y, massstab, nr }). Menge: mengeAmazone(stil, { anzahl, breite, tiefe, massstab, x, y }).


### F6.4 Volk von Wano (6 Varianten) + Menge

![wano](../bilder/figuren/wano.jpg)

- **Datei:** `flach2d/figur_wanovolk_plus.js` (87 Zeilen)
- **Aufruf:** `import { erstelleWano } from '/flach2d/figur_wanovolk_plus.js';` → `erstelleWano(stil, { x = 540, y = 230, massstab = 1, nr = 0 } = {})`
- **Optionen erstelleWano:** `nr` (Standard 0 } = {); dazu immer `x`, `y`, `massstab`
- **Aufruf:** `import { mengeWano } from '/flach2d/figur_wanovolk_plus.js';` → `mengeWano(stil, o = {})`
- **Im Film:** `figur(b, erstelleWano, { x, y: ort.boden, massstab, ebene: 60, name: 'wano', …Optionen })`, je Bild Grundhaltung → Zusätze → `fertig(fig)`
- **Erkennungsmerkmale:** Bauern, Alte, Frauen im Kimono, Samurai mit Haarknoten und Schwert.
- **Verwendet in Szenen:** O01, O02, O10

- **Farben (Hex aus dem Code):** haar `#15141a` · kimono `#23386a` · hose `#3a3a46` · obi `#b8322e` · hautL `#8a4a2c` · nagel `#f6d6c8` · narbe `#a8483c` · zunge `#d9605e` · zahn `#fbfaf5` · schuh `#b89a58` · kopfFarbe `#d8b868`

Aus dem Kopf der Datei (wörtlich):

> figur_wanovolk_plus.js – Volk von Wano (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe „wesen“.
> Film ruffyleben01: Satz 194 „Das ganze Land der Samurai jubelt“: Samurai und Dorfleute. Baukasten: hilf_mensch_plus.js (Maßstab 850 px je Meter).
> nr 0–2 Samurai (1,76–1,82 m): Kimono mit weiten Ärmeln (indigo/waldgrün/dunkelrot), weiße Innenkragen, Hakama (weite plissierte Hose), Obi, Haarknoten (Chonmage), Katana + Kurzschwert links an der Hüfte, Strohsandalen.
> nr 3 Dorfbauer (1,66 m): kurzer Kimono mit hochgeschlagenem Saum, Stirnband (Hachimaki), Strohsandalen, Sichel im Obi. nr 4 Dorffrau (1,60 m): langer geblümter Kimono, breiter Obi mit Schleife, lange offene Haare mit Haarnadel.
> nr 5 Dorfältester (1,56 m): grauer Haarknoten, weißer Bart, Kimono mit Gehstock. Je nr eigene Gesichtszüge mit mind. 3 Merkmalen. Posen: stehen, jubeln, (nur Samurai) zielen = Katana ziehen (Hand am Griff).
> Schnittstelle wie Ruffy: erstelleWano(stil, { x, y, massstab, nr }). Menge: mengeWano(stil, { anzahl, breite, tiefe, massstab, x, y }) (Samurai und Dorfleute gemischt, jubeln mit zustand.jubel = 1).


# Teil 2 – Wesen und Tiere

Alle in `flach2d/wesen_plus.js`. Jedes Wesen hat ein eigenes Skelett (vier Beine, Schlangenkörper, Drachenleib) und wird wie eine Figur gebaut. Zustand über `fig.zustand`.

Aus dem Kopf der Datei (wörtlich):

> wesen_plus.js – Tiere und Monster im „Stil 3 Tusche Plus“ (24.12.2026, Gruppe wesen). Film ruffyleben01.
> Eigene Bauweise (kein Menschen-Skelett): Rumpf und Hals als Kette runder Kapseln entlang einer Mittellinie (rohr), Köpfe, Beine, Flossen als Formen mit Kontur,
> Schatten mit hellem Rand (form), Falten/Schuppen als Tuschestriche, Glanz. Alles in Figur-Koordinaten (Pixel, y nach oben, Boden y = 0; Ruffy 1,74 m = 1479 px).
> Bedienung für alle: erstelle…(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte() }. Bewegliches NUR über fig.zustand, danach aktualisiere().
> erstelleSeekoenig  Aal-Drache, „Herr der Küste“. Gebaut: Kopf ca. 2,2 m lang, Hals 3400 px hoch (echte Seekönige sind viel größer) → EMPFOHLENER FILM-MASSSTAB 0,34 neben Ruffy
> (Kopf + Hals passen dann ins Hochformat). zustand: maul 0..1, auftauchen 0..1 (0 = nur Gischt, 1 = ganz oben), welle (Phase, rad), blick (−1..1), gischt.
> Farben: Rücken tiefblau 0x2e5a78, Bauch cremegrün 0xcfdcb4, Flossen/Kamm rot 0xb83a3a, Augen glühend rot 0xe02a2a, Zähne weiß.
> erstelleKaidoDrache  langer blauer östlicher Drache (Kaido). Gebaut: Länge 5200 px (≈ 6 m; echt über 100 m) → EMPFOHLENER FILM-MASSSTAB 0,25. Hörner, Bart, Mähne, Schuppen,
> vier Beine, Wolken an den Klauen. zustand: maul 0..1, kurve = null | [[x,y],…] (Kopf zuerst; Figur-Koordinaten) – der Körper folgt der Kurve,
> sonst Sinuswelle (amp, wellen, phase, laenge, hoehe); fig.seil(a, b, { durchhang, phase, schwung }) setzt die Kurve wie ein Springseil zwischen zwei Händen.
> punkte(): kopf, schwanz, mitte (jeweils {p, a}) – dort kann eine Hand greifen. Farben: Schuppen blau 0x2f6ab0, Bauch hell 0xbcd8e8, Mähne/Bart weiß 0xe8eef4, Hörner Elfenbein.
> erstelleKrokodil / erstelleTiger / erstelleBaer  Vierbeiner (Seitenansicht nach rechts, Hauptstand = Standbild, gehen = Phase), bedrohlich.
> zustand: gehen (Phase, rad; mit zustand.schritt 0..1 = Schrittweite), maul 0..1, schwanz (rad), kopf (rad), brüllen = maul. Längen: Krokodil 5 m (4250 px), Tiger 2,8 m, Bär 2,4 m stehend 3 m aufgerichtet (zustand.aufrichten 0..1 beim Bären).
> Tiger und Bär (Fassung 2, 24.12.): eigener Körperbau über raubtier() (Rumpf-Silhouette, Keule/Schulter, 3-gliedrige Beine, Pranken); Krokodil weiter über vierbeiner().
> Kaido-Drache Fassung 2: Körper 1,7× dicker, Linien 2,6× (für Film-Maßstab 0,25); bei zustand.kurve folgt der Kopf der Kurvenrichtung (wird gespiegelt, wenn er nach links zeigt).
> erstelleRiesenschlange  Anakonda/Python, 9 m, S-förmig aufgerichtet: zustand: welle (Phase), maul 0..1, hoehe 0..1 (Kopf hoch), zunge 0..1.

Farben dieser Datei (gelten für alle Einträge in diesem Teil):

- **Farben (Hex aus dem Code):** maul `#6a1420` · auge `#e02a2a` · schatten `#b4d4e2` · bauch `#c8c48a` · weiss `#f6efe0` · schwarz `#1a1018` · schnauze `#b08a64` · fleck `#3a2a14`


### W1 Seekönig

![seekoenig](../bilder/figuren/seekoenig.jpg)

- **Datei:** `flach2d/wesen_plus.js` (442 Zeilen)
- **Aufruf:** `import { erstelleSeekoenig } from '/flach2d/wesen_plus.js';` → `erstelleSeekoenig(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleSeekoenig, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Riesige Seeschlange mit rotem Rückenkamm, taucht aus dem Meer.
- **Verwendet in Szenen:** B05, K01


### W2 Kaido als Drache

![kaidodrache](../bilder/figuren/kaidodrache.jpg)

- **Datei:** `flach2d/wesen_plus.js` (442 Zeilen)
- **Aufruf:** `import { erstelleKaidoDrache } from '/flach2d/wesen_plus.js';` → `erstelleKaidoDrache(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleKaidoDrache, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Langer blauer Drache am Himmel, Hörner, Mähne, Klauen. Körper folgt einem Seil-Verlauf.
- **Verwendet in Szenen:** O01, O09


### W3 Krokodil

![krokodil](../bilder/figuren/krokodil.jpg)

- **Datei:** `flach2d/wesen_plus.js` (442 Zeilen)
- **Aufruf:** `import { erstelleKrokodil } from '/flach2d/wesen_plus.js';` → `erstelleKrokodil(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleKrokodil, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Langes grünes Krokodil, flach am Boden.
- **Verwendet in Szenen:** C02


### W4 Tiger

![tiger](../bilder/figuren/tiger.jpg)

![tiger_2](../bilder/figuren/tiger_2.jpg)

- **Datei:** `flach2d/wesen_plus.js` (442 Zeilen)
- **Aufruf:** `import { erstelleTiger } from '/flach2d/wesen_plus.js';` → `erstelleTiger(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleTiger, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Oranger Tiger mit Streifen, geht auf vier Beinen (Gangzyklus).
- **Verwendet in Szenen:** K03


### W5 Bär

![baer](../bilder/figuren/baer.jpg)

![baer_2](../bilder/figuren/baer_2.jpg)

- **Datei:** `flach2d/wesen_plus.js` (442 Zeilen)
- **Aufruf:** `import { erstelleBaer } from '/flach2d/wesen_plus.js';` → `erstelleBaer(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleBaer, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Brauner Bär, auf vier Beinen oder aufgerichtet.
- **Verwendet in Szenen:** K02, K03


### W6 Riesenschlange

![riesenschlange](../bilder/figuren/riesenschlange.jpg)

- **Datei:** `flach2d/wesen_plus.js` (442 Zeilen)
- **Aufruf:** `import { erstelleRiesenschlange } from '/flach2d/wesen_plus.js';` → `erstelleRiesenschlange(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleRiesenschlange, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Grüne Schlange mit Flecken, richtet sich auf. (Bild aus einer früheren Probe; die neueste Zeichnung hat Schuppen und einen hellen Bauch.)
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet


# Teil 3 – Schiffe

Alle in `flach2d/schiffe_plus.js`. Jedes Schiff gibt es von der Seite und (bei den großen) von vorn. Optionen und Zustände stehen im Kopf der Datei.

Aus dem Kopf der Datei (wörtlich):

> schiffe_plus.js – Schiffe und Boote im „Stil 3 Tusche Plus“ (24.12.2026, Gruppe wesen; Fassung 2: neu gezeichnet). Film ruffyleben01.
> Alle: erstelle…(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte() }. Fahrtrichtung nach RECHTS. Ursprung (0,0): die Wasserlinie liegt bei y = −H
> (punkte().wasser), wie in Fassung 1.
> zustand (alle Schiffe): ansicht 'seite' | 'bug' (Blick von vorn, leicht von oben: Bug, Galionsfigur groß, Deck, Masten dahinter), wiegen (Phase, rad; Rumpf schaukelt),
> wind (Phase; Segel, Flammen, Rauch), segel 0..1 (eingerollt → gesetzt), flagge (Phase), wasser 1 | 0 (Wasserband mit Gischt VOR dem Rumpf; 0, wenn die Szene eigenes Wasser
> davor zeichnet), wasserFarbe (Farbe dieses Bands, Standard 0x5f95b4).
> Flying Lamb zusätzlich: heil 1, geflickt 0|1 (Blechplatten mit Nieten an Rumpf, Mast, Hals), bruch 0..1 (Kiel bricht: Bug und Heck kippen hoch, Planken splittern),
> feuer 0..1 (Flammen auf dem Deck, Rauch, verkohlte Planken).
> punkte(): stand (Vordeck am Bug; in Bugansicht links neben der Galionsfigur), deck (Deckmitte), heck (Dach des Heckaufbaus), mast (Mastspitze Hauptmast), nest (Krähennest),
> kopf (Sitzplatz OBEN auf der Galionsfigur), flagge, wasser — jeweils {p, a}.
> MASSSTAB: Gebaut mit Rumpflänge 2600–3400 px; EMPFOHLENER FILM-MASSSTAB 0,30 (Red Force, Sunny, Lamb, Baratie, Adel, Alvida). Die Strichstärken sind dafür ausgelegt
> (Kontur 20 px gebaut = 6 px im Film). Ruderboot (Rumpf 2200 px) und Sabo-Boot (1700 px) bei Massstab 0,5; Fass in echter Größe bei 1,0.
> Farben: Red Force Rumpf dunkelrot 0x8a2a24, Zier Gold, Drachenkopf rot 0xc43a30; Flying Lamb Rumpf Holz 0xb98850 mit weiß-cremem Band 0xf0e6cc, Schafskopf creme, Hörner Gold;
> Sunny Rumpf Holz 0xb88040 mit cremem Band und roter Zier, Löwenkopf gelb 0xf0c030 mit oranger Mähne, Rasen grün; Baratie Fisch rot 0xd8402e, Haus creme, Dächer grün;
> Adelsschiff weiß-gold; Alvida-Schiff rosa 0xd870a8 mit Herzen, Entenkopf; Sabo-Boot Holz, schwarze Flagge mit Totenkopf.

Farben dieser Datei (gelten für alle Einträge in diesem Teil):

- **Farben (Hex aus dem Code):** konturFarbe `#5a1206` · schatten `#38343e` · wasserFarbe `#5f95b4`


### S1 Red Force (Shanks)

![redforce](../bilder/figuren/redforce.jpg)

![redforce_2](../bilder/figuren/redforce_2.jpg)

- **Datei:** `flach2d/schiffe_plus.js` (651 Zeilen)
- **Aufruf:** `import { erstelleRedForce } from '/flach2d/schiffe_plus.js';` → `erstelleRedForce(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleRedForce, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Dunkelrotes Schiff, roter Drachenkopf am Bug, drei Masten.
- **Verwendet in Szenen:** E04


### S2 Flying Lamb (Going Merry)

![lamb](../bilder/figuren/lamb.jpg)

![lamb_2](../bilder/figuren/lamb_2.jpg)

- **Datei:** `flach2d/schiffe_plus.js` (651 Zeilen)
- **Aufruf:** `import { erstelleFlyingLamb } from '/flach2d/schiffe_plus.js';` → `erstelleFlyingLamb(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleFlyingLamb, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Kleine Karavelle mit Schafskopf. Zustände: heil, beschädigt, geflickt, brennend.
- **Verwendet in Szenen:** E05, E07, F01, F07, G06, G07, G08


### S3 Thousand Sunny

![sunny](../bilder/figuren/sunny.jpg)

![sunny_2](../bilder/figuren/sunny_2.jpg)

- **Datei:** `flach2d/schiffe_plus.js` (651 Zeilen)
- **Aufruf:** `import { erstelleSunny } from '/flach2d/schiffe_plus.js';` → `erstelleSunny(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleSunny, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Größeres Schiff mit Löwenkopf (Sonne), Rasen an Deck.
- **Verwendet in Szenen:** G09, L01, L02, N05


### S4 Baratie (Restaurant-Schiff)

![baratieschiff](../bilder/figuren/baratieschiff.jpg)

- **Datei:** `flach2d/schiffe_plus.js` (651 Zeilen)
- **Aufruf:** `import { erstelleBaratie } from '/flach2d/schiffe_plus.js';` → `erstelleBaratie(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleBaratie, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Rotes Fischschiff mit grünem Dach und Fenstern.
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet


### S5 Schiff des Weltadligen

![adelsschiff](../bilder/figuren/adelsschiff.jpg)

- **Datei:** `flach2d/schiffe_plus.js` (651 Zeilen)
- **Aufruf:** `import { erstelleAdelsschiff } from '/flach2d/schiffe_plus.js';` → `erstelleAdelsschiff(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleAdelsschiff, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Gelb-weißes Prunkschiff mit Weltregierungs-Segel.
- **Verwendet in Szenen:** C06


### S6 Alvidas Schiff

![alvidaschiff](../bilder/figuren/alvidaschiff.jpg)

- **Datei:** `flach2d/schiffe_plus.js` (651 Zeilen)
- **Aufruf:** `import { erstelleAlvidaSchiff } from '/flach2d/schiffe_plus.js';` → `erstelleAlvidaSchiff(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleAlvidaSchiff, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Rosa Schiff mit Herz-Segel und Entenkopf.
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet


### S7 Ruderboot

![ruderboot](../bilder/figuren/ruderboot.jpg)

- **Datei:** `flach2d/schiffe_plus.js` (651 Zeilen)
- **Aufruf:** `import { erstelleRuderboot } from '/flach2d/schiffe_plus.js';` → `erstelleRuderboot(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleRuderboot, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Kleines Holzboot mit zwei Rudern.
- **Verwendet in Szenen:** B04, B05, D01, D03


### S8 Sabos Boot

![saboboot](../bilder/figuren/saboboot.jpg)

- **Datei:** `flach2d/schiffe_plus.js` (651 Zeilen)
- **Aufruf:** `import { erstelleSaboBoot } from '/flach2d/schiffe_plus.js';` → `erstelleSaboBoot(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleSaboBoot, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Kleines Boot mit Mast und schwarzer Flagge.
- **Verwendet in Szenen:** C06


### S9 Fass (Ruffy treibt darin)

![fass](../bilder/figuren/fass.jpg)

- **Datei:** `flach2d/schiffe_plus.js` (651 Zeilen)
- **Aufruf:** `import { erstelleFass } from '/flach2d/schiffe_plus.js';` → `erstelleFass(stil, o = {})`
- **Im Film:** `const w = stelle(b, erstelleFass, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Holzfass mit Eisenringen, schwimmt im Wasser.
- **Verwendet in Szenen:** D01, D02


# Teil 4 – Mengen

Mengen sind viele kleine Figuren auf einmal (Heer, Fest, Zuschauer). Baukasten: `flach2d/hilf_menge_plus.js`. Fertige Mengen je Volk: `mengeMarine`, `mengeFischpirat`, `mengeAmazone`, `mengeWano` (siehe Teil 1, Gruppen-Figuren).


### M1 Menge (Baukasten)

![menge](../bilder/figuren/menge.jpg)

- **Datei:** `flach2d/hilf_menge_plus.js` (200 Zeilen)
- **Aufruf:** `import { erstelleMenge } from '/flach2d/hilf_menge_plus.js';` → `erstelleMenge(stil, { x = 540, y = 400, massstab = 0.3, anzahl = 30, breite = 1800, tiefe = null, seed = 7, reihenHoehe = 300, staffel = 0.06, dunst = 0xdfe8ee, kontur = null } = {}, A)`
- **Optionen erstelleMenge:** `anzahl` (Standard 30), `breite` (Standard 1800), `tiefe` (Standard null), `seed` (Standard 7), `reihenHoehe` (Standard 300), `staffel` (Standard 0.06), `dunst` (Standard 0xdfe8ee), `kontur` (Standard null } = {); dazu immer `x`, `y`, `massstab`
- **Im Film:** `const w = stelle(b, erstelleMenge, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Viele kleine Figuren in Reihen, nach hinten kleiner und im Dunst.
- **Verwendet in Szenen:** F03

Aus dem Kopf der Datei (wörtlich):

> hilf_menge_plus.js – Massenfiguren („Menge“) im Stil Tusche Plus (24.12.2026, Gruppe wesen; am 24.12. abends neu gezeichnet: keine Gliederpuppen mehr).
> Viele kleine, unterscheidbare Leute: zusammenhängende Silhouette (Beine + Rumpf mit EINER Außenkontur), Schattenstufe auf Rumpf, Bein, Kopf und Mütze,
> Kopf mit Gesicht (Augen, Brauen, Mund je nach Zustand), Haare/Kappe/Hut/Flosse, Kleidungsdetails (Halstuch, Kragen, Gürtel, Obi, Kimono-Kragen, Rock), Waffe.
> In Reihen nach Tiefe gestaffelt: hintere Reihen stehen höher im Bild, sind kleiner und etwas blasser (Dunst); vorn überdeckt hinten.
> Schnell: ALLE Figuren liegen in EINEM Netz mit Farben je Eckpunkt (kein Zeichner je Figur) → 300 Figuren je Bild sind kein Problem.
> Bedienung: menge…(stil, { x, y, massstab, anzahl, breite, tiefe, seed, reihenHoehe, staffel, dunst, kontur }) → { wurzel, zustand, aktualisiere(), punkte(), figuren }.
> massstab 0.3 ≈ 500 px hohe Figuren vorn; breite in Pixeln der Szene (die Wurzel ist NICHT skaliert, der Maßstab steckt in den Punkten).
> tiefe = Zahl der Reihen (Standard: aus der Anzahl, 3–10); reihenHoehe = Höhenversatz je Reihe in Figur-Einheiten (300); staffel = Verkleinerung je Reihe (0.06).
> zustand: t (Sekunden), marsch (0 stehen … 1 gehen/rennen), tempo (Schrittfrequenz; ab ca. 7 wird gerannt) oder rennen (0..1 ausdrücklich), richtung (1 = nach rechts, −1 = links),
> jubel (0..1: Arme hoch, hüpfen, Mund auf, versetzt), zeigen (0..1: Gewehr im Anschlag), umfall (0..1: Welle läuft durch die Menge, jede Figur kippt, wenn die Front sie erreicht),
> umfallAnteil (0..1, Standard 0.5: nur dieser vordere Teil kippt, der Rest erschrickt), umfallRichtung ('tiefe' = von vorn nach hinten | 'x' = von links nach rechts | '-x').
> Maße: Figur-Koordinaten wie bei den großen Figuren (Boden 0, Scheitel ≈ 1650).


### M2 Menge-Probe und Gruppe

![mengeprobe](../bilder/figuren/mengeprobe.jpg)

![mengeprobe_2](../bilder/figuren/mengeprobe_2.jpg)

- **Datei:** `flach2d/menge_plus.js` (55 Zeilen)
- **Aufruf:** `import { erstelleMengeProbe } from '/flach2d/menge_plus.js';` → `erstelleMengeProbe(stil, { x = 540, y = 400, massstab = 0.3, art = 'marine', anzahl = 24, breite = 2400, ...r } = {})`
- **Optionen erstelleMengeProbe:** `art` (Standard 'marine'), `anzahl` (Standard 24), `breite` (Standard 2400), `… weitere` (Standard x, y, massstab); dazu immer `x`, `y`, `massstab`
- **Aufruf:** `import { erstelleGruppe } from '/flach2d/menge_plus.js';` → `erstelleGruppe(stil, { x = 540, y = 300, massstab = 0.26 } = {})`
- **Im Film:** `const w = stelle(b, erstelleMengeProbe, { x, y, massstab, ebene, zustand: { … } });` Danach je Bild `w.zustand.… = …` setzen und `w.aktualisiere()`
- **Erkennungsmerkmale:** Fertige Proben: Marine-Heer vor Festung, gemischte Menge, Gruppenbild.
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> menge_plus.js – Hilfsmodul der Gruppe wesen: Probe-Menge (erstelleMengeProbe) und Gruppenbild (erstelleGruppe). 24.12.2026.
> erstelleMengeProbe(stil, {x,y,massstab,art:'marine'|'fischpirat'|'amazone'|'wano', anzahl, breite}) → Menge vieler ferner, animierter Figuren (zustand: t, marsch, tempo, jubel, umfall, zeigen).
> erstelleGruppe(stil, {x,y,massstab}) → Gruppenbild: Seekönig-Kopf, Marine nr 0–2, Fischpirat, Amazone, Samurai, kleines Flying Lamb dahinter, Ruffy; alle im selben Maßstab (Figur 1,0 = echte Größe).


# Teil 5 – Dinge

Alle in `flach2d/dinge_plus.js`. Jedes Ding hat den Griff im Ursprung, damit es fest in der Faust sitzt (`halten`).

Aus dem Kopf der Datei (wörtlich):

> dinge_plus.js – wichtige Gegenstände im „Stil 3 Tusche Plus“ (24.12.2026, Gruppe wesen). Film ruffyleben01.
> Alle: erstelle…(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte() }. Ursprung (0,0) = Mitte des Gegenstands, y nach oben, Pixel (850 px = 1 m).
> punkte(): { griff: {p, a} } = Stelle, an der eine Hand (Handfläche) zupackt, in Figur-Koordinaten des Gegenstands (a = Drehung); mit wurzel.position + massstab umrechnen,
> oder Gegenstand an die Hand hängen: wurzel.position = Handposition − griff.p·massstab. Weitere Punkte je Ding (spitze, ende …).
> Farben: Strohhut Stroh 0xe2bc5a, Band rot 0xc4262e; Messer Stahl 0xc4ccd4, Griff Holz 0x6a4326; Gum-Gum-Frucht lila 0x8a4ab0 mit Spiralen; Feuerfrucht orange 0xe8742a mit Flammen 0xffc040;
> Sake-Schalen rot 0xb4262a; Vivre Card Papier 0xf4f0e0 (zustand.brand 0..1 glimmt am Rand → verbrennt zu Asche); Weltregierung-Flagge weiß mit blauer Kreisschrift (zustand.brand); Zeitung grau-beige mit WANTED.

Farben dieser Datei (gelten für alle Einträge in diesem Teil):


### D1 Strohhut

![strohhut](../bilder/figuren/strohhut.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleStrohhut } from '/flach2d/dinge_plus.js';` → `erstelleStrohhut(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleStrohhut, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleStrohhut, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Gelber Strohhut mit rotem Band. Varianten: normal, mit Messerschnitt, genäht.
- **Verwendet in Szenen:** B07, E02, E03, E10, F03, G06, H02, H03, J08, J09, J10, J11, J12, K02, K03, O06, O07, O11, P01, P02, P03


### D2 Messer

![messer](../bilder/figuren/messer.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleMesser } from '/flach2d/dinge_plus.js';` → `erstelleMesser(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleMesser, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleMesser, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Kleines Messer mit Holzgriff (Ruffy-Kind sticht sich unter das Auge).
- **Verwendet in Szenen:** A01, A02, A03, A05, E01, E09, P04


### D3 Teufelsfrucht (Gum-Gum-Frucht)

![teufelsfrucht](../bilder/figuren/teufelsfrucht.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleTeufelsfrucht } from '/flach2d/dinge_plus.js';` → `erstelleTeufelsfrucht(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleTeufelsfrucht, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleTeufelsfrucht, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Lila Frucht mit Spiralmuster und grünem Stiel.
- **Verwendet in Szenen:** B02


### D4 Schatzkiste

![schatzkiste](../bilder/figuren/schatzkiste.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleSchatzkiste } from '/flach2d/dinge_plus.js';` → `erstelleSchatzkiste(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleSchatzkiste, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleSchatzkiste, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Holzkiste mit Goldbeschlag. Zu, halb offen oder offen mit Gold.
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet


### D5 Feuerfrucht

![feuerfrucht](../bilder/figuren/feuerfrucht.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleFeuerfrucht } from '/flach2d/dinge_plus.js';` → `erstelleFeuerfrucht(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleFeuerfrucht, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleFeuerfrucht, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Orange Frucht mit Flammenmuster.
- **Verwendet in Szenen:** M02, M04


### D6 Sake (Stumpf mit Flasche und drei Schalen)

![sake](../bilder/figuren/sake.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleSake } from '/flach2d/dinge_plus.js';` → `erstelleSake(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleSake, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleSake, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Baumstumpf, Flasche, drei rote Schalen: der Brüder-Schwur.
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet


### D7 Vivre Card

![vivrecard](../bilder/figuren/vivrecard.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleVivreCard } from '/flach2d/dinge_plus.js';` → `erstelleVivreCard(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleVivreCard, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleVivreCard, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Weißer Zettel, der am Rand glimmt.
- **Verwendet in Szenen:** F05, F05b, H04, H04b, J07, J09


### D8 Flagge der Weltregierung

![weltflagge](../bilder/figuren/weltflagge.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleWeltflagge } from '/flach2d/dinge_plus.js';` → `erstelleWeltflagge(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleWeltflagge, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleWeltflagge, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Weiße Flagge mit blauem Kreis-Zeichen am Mast.
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet


### D9 Zeitung mit Steckbrief

![zeitung](../bilder/figuren/zeitung.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleZeitung } from '/flach2d/dinge_plus.js';` → `erstelleZeitung(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleZeitung, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleZeitung, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Zeitung „NEWS“ mit Steckbrief „WANTED“.
- **Verwendet in Szenen:** K01, O11, P01


### D10 Bierkrug

![bierkrug](../bilder/figuren/bierkrug.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleBierkrug } from '/flach2d/dinge_plus.js';` → `erstelleBierkrug(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleBierkrug, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleBierkrug, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Glaskrug mit Bier und Schaum.
- **Verwendet in Szenen:** A04b, B01, B06, H03


### D11 Handschellen mit Schlüssel

![handschellen](../bilder/figuren/handschellen.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleHandschellen } from '/flach2d/dinge_plus.js';` → `erstelleHandschellen(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleHandschellen, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleHandschellen, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Graue Seestein-Schellen mit Kette und goldenem Schlüssel.
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet


### D12 Eisenrohr

![eisenrohr](../bilder/figuren/eisenrohr.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleEisenrohr } from '/flach2d/dinge_plus.js';` → `erstelleEisenrohr(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleEisenrohr, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleEisenrohr, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Graues Rohr (Waffe der Kinder).
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet


### D13 Essenskorb

![essenskorb](../bilder/figuren/essenskorb.jpg)

- **Datei:** `flach2d/dinge_plus.js` (226 Zeilen)
- **Aufruf:** `import { erstelleEssenskorb } from '/flach2d/dinge_plus.js';` → `erstelleEssenskorb(stil, o = {})`
- **Im Film:** frei im Bild: `stelle(b, erstelleEssenskorb, { x, y, massstab, ebene })`. In der Hand oder am Kopf: `const d = ding(b, erstelleEssenskorb, { massstab, ebene, punkt: 'kopf', variante })`, dann je Bild `halten(fig, 'R', d)`
- **Erkennungsmerkmale:** Geflochtener Korb mit Essen.
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet


## Kleine Zeichen-Helfer für Dinge (ohne eigenes Bild)

| Funktion | Datei | Was |
|---|---|---|
| `rohrEisen(T, a, b, r = 15)` | hilf_brueder_plus.js | Eisenrohr zwischen zwei Punkten |
| `schale(T, p, r = 52, fuell = 0, w = 0)` | hilf_brueder_plus.js | rote Sake-Schale, mit Füllung |
| `flasche(T, p, w = 0)` | hilf_brueder_plus.js | Sake-Flasche |
| `strahl(T, a, b, w = 8)` | hilf_brueder_plus.js | Strahl beim Eingießen |
| `stumpf(T, p, rb = 150, h = 300)` | hilf_brueder_plus.js | Baumstumpf |
| `zettel(T, p, w = 90, rot = 0)` | hilf_brueder_plus.js | Zettel / Vivre Card in der Hand |
| `schelle(T, p, ang = 0, r = 25)` | hilf_brueder_plus.js | Seestein-Schelle |
| `kette(T, a, b, durchhang = 60)` | hilf_brueder_plus.js | Kette mit Durchhang |
| `flamme(T, p, gr = 1, t = 0, lehn = 0)` | hilf_brueder_plus.js | Flamme (Ace, Sabo) |
| `boot(T, p, schicht = 'vorn', L = 560)` | hilf_brueder_plus.js | kleines Boot in zwei Schichten |
| `flagge(T, m, gr = 1, wind = 0)` | hilf_brueder_plus.js | Piratenflagge |


## Baukästen und Helfer in flach2d (kein Bild nötig)

| Datei | Zweck (erste Zeile im Kopf) | Exporte |
|---|---|---|
| `hilf_brueder_plus.js` | hilf_brueder_plus.js – gemeinsame Bausteine der Brüder-Gruppe (Ace, Sabo; Kind und erwachsen) im „Stil 3 Tusche Plus“ (24.12.2026). | rohrEisen, schale, flasche, strahl, stumpf, zettel, schelle, kette, flamme, boot, flagge |
| `hilf_crew2_plus.js` | hilf_crew2_plus.js – gemeinsame Teile der Gruppe crew2 (Chopper, Robin, Franky, Brook) im Stil „Tusche Plus“ (24.12.2026). | geruest, machFig, handZeichnen |
| `hilf_dorf_plus.js` | hilf_dorf_plus.js – gemeinsamer Menschen-Baukasten der Gruppe „dorf“ (Garp, Dadan, Banditen, Shanks’ Crew, Rayleigh, Corby, Alvida), 24.12.2026. | kopfUm, baueMensch, haarHintenZeichnen, haarVornZeichnen, grund |
| `hilf_eastblue_plus.js` | hilf_eastblue_plus.js – gemeinsamer Menschen-Baukasten der Gruppe „East Blue“ (24.12.2026) im Stil „Tusche Plus“. | skelettMasse, baueMensch, hose, schuh, huefteFuellen, strohhut |
| `hilf_menge_plus.js` | hilf_menge_plus.js – Massenfiguren („Menge“) im Stil Tusche Plus (24.12.2026, Gruppe wesen; am 24.12. abends neu gezeichnet: keine Gliederpuppen mehr). | erstelleMenge |
| `hilf_mensch_plus.js` | hilf_mensch_plus.js – gemeinsamer Menschen-Baukasten für Gruppen-/Massenfiguren im „Stil 3 Tusche Plus“ (24.12.2026, Gruppe „wesen“). | schrift, baueMensch |
| `hilf_neuewelt_plus.js` | hilf_neuewelt_plus.js – gemeinsamer Unterbau für die Figuren der Gruppe „neuewelt“ (Jinbe, Doflamingo, Law, Katakuri, Big Mom, Kaido), 24.12.2026. | baueFigur, federn |
| `tusche_plus.js` | tusche_plus.js – „Stil 3 Tusche Plus“ (24.12.2026): Weiterentwicklung von tusche2d.js (dort nichts geändert). | rohr |


# Teil 6 – Orte

Jeder Ort: `import { baue } from '../orte/<name>.js';` dann in `baue(b)` der Szene `const ort = legeOrt(b, baue, { …Optionen });` und je Bild `ort.zeichne(t);`. Figuren stehen auf `ort.boden` (± 60 für Tiefe). Feste Punkte: `ort.anker.<name>`. Jeder Ort ist größer als das Bild (meist 2400–3600 breit) und hat mehrere Ebenen mit Parallaxe: kleine Zahl = weit hinten und bewegt sich wenig mit der Kamera, 1 = Spielebene, über 1 = Vordergrund.


### O1 Alvidas Schiff (Deck)

![alvida_schiff](../bilder/orte/alvida_schiff.jpg)

![alvida_schiff_2](../bilder/orte/alvida_schiff_2.jpg)

![alvida_schiff_3](../bilder/orte/alvida_schiff_3.jpg)

- **Datei:** `orte/alvida_schiff.js` (145 Zeilen)
- **Aufruf:** `import { baue } from '../orte/alvida_schiff.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `marineX`, `t0`, `zeit` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3600, hoehe: 3000, boden: 400, y0: -400`
- **Ebenen (Nr. → Parallaxe):** 0→0,12 · 4→0,3 · 10→0,97 · 12→1,0 · 14→1,0 · 22→1,0 · 84→1,1
- **Baut auf:** `bau_ort.js`, `o1_teile.js`
- **Verwendet in Szenen:** D02

Aus dem Kopf der Datei (wörtlich):

> alvida_schiff.js – Das Piratenschiff der Alvida (East Blue, Szene D02) für ruffyleben01: Deck von der Seite/innen, plump und rosa (gedämpft), helle Planken, schwarze Flagge mit Totenkopf+Schleife.
> Mittag, strahlend, Meerblau. Dahinter: offenes Meer bis zum Horizont, ein Marineschiff fährt fern vorbei, Möwen, Wolken.
> Bühne (boden 400): Figuren stehen auf dem Deck (y 330–470). Hinten: rosa Reling (Oberkante 690) mit Kanonen; links Großmast mit Segel + Wanten, rechts kleiner Fockmast, rechts hinten Steuerrad.
> opt.marineX (x des Marineschiffs bei t = opt.t0, Standard 850 / 0; Szenenstart in Filmzeit als t0 angeben, das Schiff gleitet danach 8 px/s nach rechts). opt.zeit: 'mittag' (Standard). Anker: mitte [540,400], mast [700,400], reling [540,690], fass [330,430] (Start des Fasses), steuer [1650,400], horizont [540,960], marineschiff [850,964], flagge [700,2330], kanone [1220,560], kiste, luke [1120,380]
> Bewegung: Segel blähen sich, Flagge/Wimpel flattern, Wellen wogen (3 Bänder), Horizont/Meer schaukeln leicht (Deck-Neigung), Marineschiff gleitet, Möwen kreisen, Wolken ziehen,
> Seile schwingen, Piraten im Hintergrund (Schrubber, Hammer, Späher, Fass tragen), Fahnen-Wimpel an Wanten, Gischt-Spritzer an der Bordwand.


### O2 Sabaody-Archipel

![archipel](../bilder/orte/archipel.jpg)

![archipel_2](../bilder/orte/archipel_2.jpg)

![archipel_3](../bilder/orte/archipel_3.jpg)

- **Datei:** `orte/archipel.js` (134 Zeilen)
- **Aufruf:** `import { baue } from '../orte/archipel.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `nr`, `teil` (auktion / ufer) – Bedeutung siehe Kopf der Datei
- **Bodenhöhe:** 400
- **Baut auf:** `bau_ort2.js`, `o3_archipel_teile.js`
- **Verwendet in Szenen:** I01, I02, I03, I04, L01, P03

Aus dem Kopf der Datei (wörtlich):

> archipel.js – Sabaody: riesige Mangroven-Stämme mit Nummern, Wurzelbögen, Gras, überall aufsteigende Seifenblasen; heller Tag.
> opt.teil: hain (Standard, dieser Code) | auktion (Saal) | ufer (Strand mit Schiff in Blase) – die zwei letzten in o3_archipel_teile.js.
> opt.nr: Nummer des mittleren Stamms im Hain (Standard 24; z. B. 12 oder 42).  Anker: ... stamm_nr
> Bewegt: Seifenblasen in 3 Tiefen (wachsen am Boden, steigen, schaukeln), Wolken, Riesenrad dreht sich, Spaziergänger,
> fallende Blätter, Grasbüschel wiegen sich, Schmetterlinge.


### O3 Banditen-Wald (alt, Berg Corvo)

![banditen_wald](../bilder/orte/banditen_wald.jpg)

- **Datei:** `orte/banditen_wald.js` (44 Zeilen)
- **Aufruf:** `import { baue } from '../orte/banditen_wald.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Maße / Bodenhöhe:** `breite: 2400, hoehe: 2600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,08 · 3→0,14 · 6→0,2 · 10→0,3 · 14→0,5 · 30→1,0 · 84→1,15 · 86→1,1
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> banditen_wald.js – Wald am Berg Corvo mit Banditen-Hütte (Dadan-Hütte): dichte Bäume in 3 Tiefen, Hütte mit Tür, Lagerfeuer, Stroh, Nebel. (ruffygeboren01, T1)
> boden = 400. Anker: huette_tuer [1250,400], feuer [600,400], mitte [540,400], hang [-200,400]. Bewegung: Laub wiegt, Feuer flackert, Funken, Nebel treibt, Vögel, Blätter.


### O4 Baratie außen

![baratie](../bilder/orte/baratie.jpg)

![baratie_2](../bilder/orte/baratie_2.jpg)

![baratie_3](../bilder/orte/baratie_3.jpg)

- **Datei:** `orte/baratie.js` (154 Zeilen)
- **Aufruf:** `import { baue } from '../orte/baratie.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `fischgesicht`, `teil` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2000, hoehe: 2600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,06 · 3→0,12 · 6→0,2 · 10→0,25 · 16→0,6 · 22→0,78 · 26→0,85 · 30→1,0 · 82→1,1
- **Baut auf:** `bau_ort.js`, `baratie_nah.js`
- **Verwendet in Szenen:** E06, E07

Aus dem Kopf der Datei (wörtlich):

> baratie.js – schwimmendes Restaurant-Schiff in Fischform (Fischkopf am Bug, Schwanzflosse, Kajüte mit zwei Stockwerken,
> Fahne), daneben eine in zwei Hälften geschnittene Galeone (schräg, sinkend), vorn eine Holzplattform zum Kämpfen.
> Anker: plattform (Mitte der Kampffläche), boot (Platz für ein kleines Boot vorn im Wasser), baratie_tuer, galeone, fischkopf
> Bewegung: alle Wellenbänder wogen, Baratie schaukelt, beide Galeonen-Hälften kippen und sinken langsam auf und ab,
> Gischt spritzt an der Schnittstelle, Trümmer treiben, Fahne und zerrissene Segel flattern, Rauch steigt aus dem Schornstein,
> Wolken ziehen, Möwen fliegen, Laternen an der Plattform pendeln, Fensterlicht flackert.


### O5 Baratie innen (Saal, Küche)

![baratie_innen](../bilder/orte/baratie_innen.jpg)

![baratie_innen_2](../bilder/orte/baratie_innen_2.jpg)

![baratie_innen_3](../bilder/orte/baratie_innen_3.jpg)

- **Datei:** `orte/baratie_innen.js` (421 Zeilen)
- **Aufruf:** `import { baue } from '../orte/baratie_innen.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `loch`, `teil` (kueche) – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2600, hoehe: 3000, y0: -450, boden: 450`
- **Ebenen (Nr. → Parallaxe):** 1→0,9 · 1→0,92 · 2→0,9 · 2→0,92 · 3→0,92 · 4→0,95 · 4→0,96 · 12→1,0 · 13→1,0 · 30→1,0 · 32→1,0 · 38→1,0 · 40→1,0 · 41→1,0 · 42→1,0 · 44→1,0 · 46→1,0 · 47→1,0 · 72→1,0 · 74→1,0 · 84→1,12
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> baratie_innen.js – das schwimmende Restaurant Baratie von innen (passt zu baratie.js: warmes Holz, Creme, Rot/Gold, Fisch-Motive).
> Optionen: teil: 'saal' (Standard) | 'kueche';  loch: 1 (nur Saal) = Kanonenkugel-Loch oben in Wand/Decke.
> Empfohlener Figuren-Maßstab 0,6 (boden 450).
> teil 'saal': Speisesaal. Rote Wand mit Goldmuster und Holzsockel, zwei große Bogenfenster zum Meer (Wellen, Wolken, Möwen),
> gerahmtes Markenzeichen zwischen den Fenstern, Wandlaterne, Bar mit Flaschenregal, Fisch-Wappen und Hockern (links), Schwingtür
> zur Küche, Treppe zur Galerie (rechts) mit Fässern darunter, Galerie mit Geländer oben, Kronleuchter, hintere Tische mit Gästen,
> runder Teppich als freie Standfläche in der Mitte.
> Ebene 46: Stühle hinter den vorderen Tischen. Ebene 72: zwei runde gedeckte Tische vorn (Figuren auf Ebene 50–69 sitzen dahinter).
> Ebene 84: Stuhllehne unten rechts.
> Anker: mitte (freie Standfläche), tisch_links, tisch_rechts (Sitzplatz hinter dem vorderen Tisch), bar, tuer (Küchentür),
> treppe (Fuß der Treppe), galerie, fenster_links, fenster_rechts, rahmen, leuchter, loch, einschlag (wo die Trümmer liegen)
> Bewegt: Wellen, Wolken, Möwen vor den Fenstern, Kronleuchter pendelt, alle Kerzen flackern (Lichthof), Wandlaterne flackert,
> Gäste (Rückenansicht) bewegen sich, Vorhänge wehen leicht; mit loch: Staub im Lichtstrahl, Splitter rieseln.
> teil 'kueche': große helle Restaurantküche (blau-weiße Fliesen, Stahl, Fisch-Motive, Schachbrettboden): lange Herdzeile mit 6 Flammen,
> Töpfen und Dampf, lange Abzugshaube mit Fisch-Zeichen, Stange mit hängenden Töpfen/Pfannen, Oberlichter mit Himmel, Durchreiche zum
> Saal (Kellner läuft, Bestellzettel flattern, Glocke, fertige Teller), Regal und Tür links, Spüle und Schrank rechts, zwei Lampen.
> Ebene 72: Arbeitstisch vorn rechts (Fisch auf dem Brett, Beil, Gemüse, Teller).
> Anker: frei (freie Standfläche), herd, hinter_tisch, vor_tisch (Figur auf Ebene ≥ 73), durchreiche, tuer, spuele
> Bewegt: Flammen, Dampf, hängende Töpfe pendeln leicht, Lampen pendeln, Kellner im Saal, Zettel flattern, Wolken in den Oberlichtern.


### O6 Baratie Nahansichten (Terrasse, Anleger)

![baratie_nah](../bilder/orte/baratie_nah.jpg)

![baratie_nah_2](../bilder/orte/baratie_nah_2.jpg)

- **Datei:** `orte/baratie_nah.js` (101 Zeilen)
- **Aufruf:** `import { baue } from '../orte/baratie_nah.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `teil` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3300, hoehe: 2600, boden: 400, ton: [0xf8e6c0, 0.03]`
- **Ebenen (Nr. → Parallaxe):** 0→0,06 · 3→0,12 · 6→0,2 · 10→0,25 · 14→0,4 · 20→0,55 · 21→0,55 · 24→0,75 · 26→0,8 · 30→1,0 · 31→0,97 · 32→1,0 · 82→1,1 · 84→1,12
- **Baut auf:** `bau_ort.js`, `o2_hilf.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> baratie_nah.js – Nahansichten des Baratie (von baratie.js über opt.teil eingebunden):
> 'terrasse' = Tür und Terrasse mit Tischen, Sonnenschirmen, Gästen und Köchen (Boden 400, Figur steht auf den Planken)
> 'anleger'  = Steg von hinten: Planken laufen auf das Baratie zu, Pfähle, Taue, Laternen, Fischkopf (ohne Gesicht) am Ende
> Anker terrasse: mitte, tuer, tisch, schirm, kueche, rand, horizont · anleger: mitte, steg_ende, baratie, poller, horizont
> Bewegung: Wellen, Wolken, Möwen, Fahne, Rauch, Köche/Gäste/Kellner, Laternen pendeln, Fensterlicht flackert.


### O7 Berg Corvo (8 Ansichten)

![corvo_berg](../bilder/orte/corvo_berg.jpg)

![corvo_berg_2](../bilder/orte/corvo_berg_2.jpg)

![corvo_berg_3](../bilder/orte/corvo_berg_3.jpg)

![corvo_berg_4](../bilder/orte/corvo_berg_4.jpg)

![corvo_berg_5](../bilder/orte/corvo_berg_5.jpg)

![corvo_berg_6](../bilder/orte/corvo_berg_6.jpg)

- **Datei:** `orte/corvo_berg.js` (270 Zeilen)
- **Aufruf:** `import { baue } from '../orte/corvo_berg.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `leute`, `teil`, `zeit` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite, hoehe: 2800, boden: 400, ton: Z.ton`
- **Ebenen (Nr. → Parallaxe):** 0→0,08 · 3→0,14 · 6→0,2 · 10→0,25 · 11→0,3 · 14→0,4 · 14→0,5 · 18→0,6 · 20→0,7 · 22→0,9 · 24→0,6 · 24→0,8 · 26→0,9 · 26→1,0 · 28→0,95 · 30→1,0 · 32→1,0 · 35→0,7 · 36→1,0 · 38→1,0 · 40→1,0 · 84→1,12 · 86→1,1
- **Baut auf:** `bau_ort.js`, `o1_teile.js`
- **Verwendet in Szenen:** C01, C02, C03, C05

Aus dem Kopf der Datei (wörtlich):

> corvo_berg.js – Berg Corvo hinter Fuschia (ruffyleben01, Agent o1b), abgeleitet von banditen_wald.js. Ein Ort, sechs Ansichten über opt.teil:
> 'huette'   Dadans Hütte (große Tür mit Klinke, Fenster, Dachziegel), Lagerfeuer, Wäscheleine, Holzstapel, Fässer, Räuber bei der Arbeit, Pfad bergauf (Garp!).
> 'wald'     Waldlauf: 6400 px breit, dichter Wald in 3 Tiefen, Weg mit Wurzeln, Lichtstrahlen, Affen in den Ästen, Nebel, Laub, Vögel (lang, für Mitfahrt-Kamera).
> 'schlucht' Schlucht mit Seilbrücke (Planken y = 500, Handseile, Brücke schwankt), Felswände, Wasserfall, Fluss unten, Nebel.
> 'fluss'    Ufer mit Fluss davor (Strömung), Trittsteine, Schilf, Libellen.     'dornen'  Dornengestrüpp am Weg (spitze Ranken).
> 'baumhaus' Schatzbaum mit Baumhaus, Strickleiter, Ast, Baumloch mit funkelnden Münzen; Müllberg-Rauch hinten, Krähen.
> 'lichtung' Lichtung mit Baumstumpf (Fläche oben y = 560), Lichtflecken, Libelle, Meer zwischen den Stämmen.
> 'klippe'   Klippenrand von hinten (Abendhimmel, Sonne, Brandung unten, Möwen, Rauch am Horizont), Rand bei y = 400.
> opt.zeit: 'tag' (Standard) | 'nachmittag' | 'abend' (klippe: abend).  opt.leute: false = ohne Hintergrund-Leute.
> boden = 400 (huette: Pfad steigt nach rechts, mehr.bodenY(x) liefert die Höhe; schlucht: Brücke 500).
> Anker je Teil: huette: huette_tuer, feuer, mitte, hang, pfad_unten [-200,400], pfad_oben, wasche; wald: mitte, weg_anfang, weg_ende; schlucht: bruecke_links/mitte/rechts, fluss, wasserfall;
> fluss: ufer, wasser; baumhaus: ast, baumloch, plattform, leiter, stamm; lichtung: stumpf (Fuß), stumpf_oben [540,560], mitte; klippe: rand [540,400], sonne, horizont.


### O8 Dach über den Wolken (Onigashima, alt)

![dach_wolken](../bilder/orte/dach_wolken.jpg)

- **Datei:** `orte/dach_wolken.js` (111 Zeilen)
- **Aufruf:** `import { baue } from '../orte/dach_wolken.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Bodenhöhe:** 380
- **Baut auf:** `bau_ort2.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> dach_wolken.js – Onigashima: riesiges Schädel-Dach mit zwei Hörnern, darüber Nachthimmel mit Gewitterwolken und Blitzen,
> Vollmond, Wolkenmeer darunter. Viel freier Himmel für den Drachen (anker `drache`), Kampfplatz = anker `dach_mitte`.
> Bewegt: Gewitterwolken ziehen, Blitze zucken (mit Wolkenleuchten), Wolkenmeer in 3 Tiefen, Mondhof, Wolkenfetzen jagen
> über das Dach, zerrissene Banner flattern, Staub/Splitter wehen, Fackeln flackern.


### O9 Dojo innen

![dojo_innen](../bilder/orte/dojo_innen.jpg)

- **Datei:** `orte/dojo_innen.js` (165 Zeilen)
- **Aufruf:** `import { baue } from '../orte/dojo_innen.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Maße / Bodenhöhe:** `breite: 2000, hoehe: 2600, boden: 380`
- **Ebenen (Nr. → Parallaxe):** 4→0,6 · 20→1,0
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> dojo_innen.js – Trainingshalle von innen: Holzdielen, Matten, offene Schiebetür mit Blick in den Garten, Shoji-Wände,
> Schriftrolle, Schwertständer mit Holzschwertern über einer Truhe, Bilderrahmen (Markenzeichen) an der Wand.
> Anker: mitte, tuer, rahmen (+ rahmenGroesse), staender, rolle, matte_links, matte_rechts
> Bewegung: Wolken ziehen und Vögel fliegen im Garten, Bambus und Baum wiegen, zwei Schüler üben draußen Schwerthiebe,
> Türvorhang (Noren) und Schriftrolle wehen, Windspiel pendelt, Räucherrauch steigt, Staub tanzt im Lichtstrahl, Blätter treiben herein.


### O10 Dorf Shimotsuki

![dorf](../bilder/orte/dorf.jpg)

![dorf_2](../bilder/orte/dorf_2.jpg)

- **Datei:** `orte/dorf.js` (138 Zeilen)
- **Aufruf:** `import { baue } from '../orte/dorf.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `zeit` (abend) – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2000, hoehe: 2600, boden: 400, ton: abend ? [0xe87a4c, 0.2] : null`
- **Ebenen (Nr. → Parallaxe):** 0→0,08 · 3→0,14 · 6→0,22 · 10→0,3 · 14→0,5 · 20→0,72 · 30→1,0 · 84→1,12
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> dorf.js – Dorf Shimotsuki (East Blue): Reisterrassen, Bambushain, Häuser, Weg zum Dojo auf dem Hügel, Berge, Meer.
> opt.zeit: tag | abend.  Anker: weg_start, weg_mitte, dojo_tor, dojo_tuer, haus_links, haus_rechts, feld
> Bewegung: Wolken ziehen, Vögel fliegen, Segelboot fährt, Bambus/Bäume/Gras/Reis wiegen, Wasser glitzert, Fahne am Dojo
> flattert, Rauch steigt aus zwei Häusern, Bauer hackt im Reisfeld, zweiter Bauer geht den Feldrand entlang, Blätter treiben.


### O11 Dressrosa

![dressrosa](../bilder/orte/dressrosa.jpg)

![dressrosa_2](../bilder/orte/dressrosa_2.jpg)

![dressrosa_3](../bilder/orte/dressrosa_3.jpg)

![dressrosa_4](../bilder/orte/dressrosa_4.jpg)

- **Datei:** `orte/dressrosa.js` (292 Zeilen)
- **Aufruf:** `import { baue } from '../orte/dressrosa.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `ansicht` (oben), `kaefig`, `teil` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3400, hoehe: 3800, boden: 420`
- **Ebenen (Nr. → Parallaxe):** 0→0,03 · 0→0,04 · 0→0,05 · 2→0,1 · 3→0,14 · 6→0,18 · 9→1,0 · 10→0,3 · 10→1,0 · 11→1,0 · 12→0,3 · 12→0,35 · 16→0,5 · 20→0,5 · 20→1,0 · 22→0,65 · 24→0,8 · 26→0,75 · 30→0,9 · 30→1,0 · 32→0,9 · 32→0,95 · 32→1,0 · 33→0,95 · 33→0,97 · 34→1,0 …
- **Baut auf:** `bau_ort.js`, `o4_bau.js`
- **Verwendet in Szenen:** M01, M02, M03, M04, M05, M06

Aus dem Kopf der Datei (wörtlich):

> dressrosa.js – Dressrosa (M01–M06): helle Steinhäuser, Blumenrot, Himmelblau; Rosa nur an Doflamingo (hier nie im Ort). Neu gebaut, boden = 420, 3400 breit.
> Teile (opt.teil): 'stadt' (Standard) | 'arena' | 'gang' | 'dach'
> stadt : Straße zwischen Steinhäusern, Brunnen, Marktstände, Fahnen, Wäsche; weit hinten Kolosseum auf Hügel, rote Blumenfelder; links Palast (Fenster oben, anker palastfenster).
> opt.ansicht 'weit' ist nur Kamerasache (Anker kolosseum / palast). Spielzeug-Passanten (Blechsoldat, Stoffbär), Tauben, Blütenblätter.
> arena : Kolosseum-Kampfplatz von innen: Sandboden, Wasserring (Graben) rund um den Platz, Podest mit Truhe, Publikumsränge hoch an drei Seiten. opt.ansicht 'oben' = Blick von oben
> (Ort wird dann 2200 hoch; Boden = Sandkreis als Ellipse, Anker bei Höhe 'oben'). Publikum jubelt und wippt.
> gang  : Steingang unter der Arena, Gitter oben mit Lichtstreifen, Schatten des Publikums wandern oben im Licht, Fackeln. opt.ansicht egal.
> dach  : Dachfirst über der Stadt, Himmelsblau, ein riesiger Vogelkäfig aus Fäden spannt sich am Himmel (opt.kaefig: 0…1 Zerreißen-Fortschritt, [t0,t1] Filmzeit).
> Anker (alle Teile): mitte [540,420], links [200,420], rechts [900,420]. stadt: brunnen [1260,420], palastfenster [-460, 1480] (Blick von unten), kolosseum [2000,680],
> stand [-80,420]. arena: podest [540,560] (Oberseite des Podests, Truhe daneben auf [610,560]), ring [540,420], publikum [540,1500], oben [540, 700] (nur ansicht:oben),
> gang: gitter [540,1050], lichtfleck [540,420]. dach: first [540,420], kaefig [540,1500], kante [140,420].
> Bewegung je Ansicht ≥ 4: Fahnen/Wäsche wehen, Tauben fliegen, Blütenblätter treiben, Brunnen sprudelt, Wolken ziehen, Passanten gehen, Publikum jubelt, Wasserring wellt, Fäden schwingen, Staub im Licht.


### O12 Dunkle Insel (Kuraigana)

![dunkle_insel](../bilder/orte/dunkle_insel.jpg)

- **Datei:** `orte/dunkle_insel.js` (102 Zeilen)
- **Aufruf:** `import { baue } from '../orte/dunkle_insel.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Bodenhöhe:** 400
- **Baut auf:** `bau_ort2.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> dunkle_insel.js – Kuraigana: zerstörtes Königreich, Ruinen, kahle Bäume, Kreuze, Schwert-Gräber, düsteres Schloss auf dem Hügel,
> Nebel, roter Abendhimmel.
> Bewegt: Wolkenbänder, Nebel in 3 Tiefen, Krähen (Schwarm + Kreisen ums Schloss), Schlossfenster gehen an/aus, Fahne,
> Ascheflocken treiben, Sonnenglut pulsiert, Stofffetzen an Schwertern flattern.


### O13 Steinsaal Enies Lobby

![enies_raum](../bilder/orte/enies_raum.jpg)

![enies_raum_2](../bilder/orte/enies_raum_2.jpg)

- **Datei:** `orte/enies_raum.js` (153 Zeilen)
- **Aufruf:** `import { baue } from '../orte/enies_raum.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `wand` (kaputt) – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2200, hoehe: 3000, boden: 420`
- **Ebenen (Nr. → Parallaxe):** 0→0,1 · 3→0,2 · 6→0,45 · 7→0,5 · 12→1,0 · 40→1,0 · 46→1,0 · 47→1,0 · 84→1,12
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> enies_raum.js – Steinsaal im Turm der Regierungsinsel (Enies Lobby): helle blaugraue Quaderwand, zwei Säulen mit Feuerschalen,
> Bogenfenster mit Blick auf Himmel und das ferne riesige Tor, rote Banner mit Gold, Flügeltür links, Gewehrständer und Kisten rechts,
> Schachbrett-Steinboden mit rotem Läufer. Palette: kühles Steinblau + Karminrot + Gold. Immer Tag (dort wird es nie Nacht).
> Optionen: wand: 'ganz' (Standard) | 'kaputt' = statt des rechten Fensters ein großes gezacktes Loch (der Wolf fliegt hindurch),
> Risse, Trümmer am Wandfuß, Staub weht, Brocken rieseln.
> Anker: mitte, links, rechts (Standplätze, y = boden), wolf (Gegner rechts), loch (Mitte des Lochs/rechten Fensters), fenster (linkes),
> tuer (Flügeltür links, Schwenk nach links), banner (großes Banner Mitte).
> Bewegt: Wolken, Möwen, Banner wehen, 2 Feuerschalen (Flamme + Lichthof), Staub im Fensterlicht; bei 'kaputt' Staubwolken + fallende Brocken.
> Vor Figuren: nur Ebene 84 (Steinbrüstung unten in den Ecken, y < 250). Exportiert `flamme` (auch für samurai_dach.js).


### O14 Felsen im Meer

![felsen](../bilder/orte/felsen.jpg)

![felsen_2](../bilder/orte/felsen_2.jpg)

![felsen_3](../bilder/orte/felsen_3.jpg)

- **Datei:** `orte/felsen.js` (182 Zeilen)
- **Aufruf:** `import { baue } from '../orte/felsen.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `breit`, `grat`, `schiff`, `zeit` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3800, hoehe: 6600, y0: -3800, boden: 575`
- **Ebenen (Nr. → Parallaxe):** 0→1,0 · 3→1,0 · 6→1,0 · 7→1,0 · 10→1,0 · 12→1,0 · 30→1,0 · 34→1,0 · 55→1,0 · 82→1,0
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> felsen.js – nackter, hoher, steiler Felsen mitten im Meer (kein Baum, kein Wasser, kein Weg nach unten). Oben eine kleine
> flache Platte für zwei Figuren (Kind links, Mann rechts). Rundum nur Horizont, Meer und Himmel (Einsamkeit).
> Der Ort ist sehr groß (3800 × 6600, y von −3800 bis 2800), alle Schichten haben Parallaxe 1, damit er in zwei Größen passt:
> nah:  Kamera kx 540, ky 960, zoom 1    (Platte füllt das Bild, Figuren Maßstab 0,5–0,6)
> weit: Kamera kx 540, ky −700, zoom 0,34 (ganzer Felsen klein im riesigen Meer, Horizont oben)
> Optionen: zeit: 'tag' (Standard, grelles Blau) | 'abend' (Sonnenuntergang, Sonne am Horizont, Lichtbahn) | 'nacht' (Sterne,
> Mond, Mondbahn);  schiff: 1 = fernes Segelschiff am Horizont (fährt langsam nach links).
> grat: 1 = hoher Felsgrat mitten auf der Platte (x 440–650, bis y ≈ 1005, Ebene 55: Figuren davor), trennt Kind- und Jeff-Seite.
> breit: 1 = Felsen und Platte um den Faktor 1,26 breiter (Platte x ≈ −77 … 1162). Beide Standard AUS (dann Bild für Bild wie bisher).
> Anker: kind, jeff (Standpunkte auf der Platte), platte_mitte, kante (rechte Kante der Platte), kante_links, fuss (Felsfuß
> an der Wasserlinie), horizont, gestirn (Sonne/Mond), schiff.
> Bewegung: alle Wellenbänder wogen, Lichtbahn glitzert, Gischt spritzt am Felsfuß, Schaum wogt, Wolken ziehen, Möwen fliegen
> (nicht nachts), Sterne funkeln (nachts), Schiff fährt und schaukelt.


### O15 Fischmenscheninsel

![fischmenscheninsel](../bilder/orte/fischmenscheninsel.jpg)

![fischmenscheninsel_2](../bilder/orte/fischmenscheninsel_2.jpg)

![fischmenscheninsel_3](../bilder/orte/fischmenscheninsel_3.jpg)

- **Datei:** `orte/fischmenscheninsel.js` (224 Zeilen)
- **Aufruf:** `import { baue } from '../orte/fischmenscheninsel.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `hody`, `kippen`, `menge`, `tiefe` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3400, hoehe: 5400, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,04 · 1→0,06 · 2→0,07 · 3→0,12 · 4→0,16 · 4→0,17 · 5→0,2 · 6→0,15 · 7→0,2 · 14→0,35 · 16→0,5 · 17→0,5 · 24→0,8 · 28→0,65 · 29→0,7 · 30→1,0 · 31→0,8 · 32→1,0 · 33→1,0 · 34→1,0 · 35→1,0 · 36→1,0 · 37→0,9 · 38→1,0 · 40→1,0 · 45→1,0 …
- **Baut auf:** `bau_ort.js`, `o4_bau.js`
- **Verwendet in Szenen:** L02, L03

Aus dem Kopf der Datei (wörtlich):

> fischmenscheninsel.js – Fischmenscheninsel (L02/L03): Unterwasser, Tiefblau, Korallenrosa, gedämpftes Regenbogenlicht. Grundlage unterwasser.js, neu gemalt.
> Eine Welt, 3400 breit (x −1160 … 2240) und 5400 hoch: oben die Wasseroberfläche (y 4500), unten der Meeresboden (boden = 400).
> Abstieg (MF senkrecht): Riesen-Wurzelstamm bei x ≈ 1300 (anker abstieg0 [850, 4300] → abstieg1 [850, 700], Sunny sinkt links neben dem Stamm).
> Stadt weit: Korallenstadt mit Kuppelhäusern und Türmen (Schicht hinter dem Platz).   Platz: Pflasterplatz in der großen Luftblase (Kuppelrand über dem Platz), Podest links.
> Wald: Waldrand mit Wurzeln, Seetang, Riesenkorallen rechts (x 1000 … 2240), Wurzelsitz für Jinbe.
> Optionen: menge: true = Fischpiraten-Masse auf dem Platz (3 Reihen + fernes Heer, Waffen hoch, sie johlen und wippen)
> kippen: t0 (Filmzeit) = die vordere Masse kippt ab t0 als Welle um (nur mit menge), die hintere weicht einen Schritt zurück
> hody: true (mit menge, Standard) = dunkle Hody-Silhouette auf dem Podest · tiefe: 0…1 (nur Farbton: 0 hell = Oberfläche … 1 dunkel; Standard 1)
> Anker: mitte [540,400], platz [540,400], platzVorn [540,330], links [160,400], rechts [930,400], podest [−330,540] (Oberseite), wurzelsitz [1760,490], wurzel [1760,400],
> wald [1900,400], stamm [1300,400], abstieg0 [850,4300], abstieg1 [850,700], oberflaeche [850,4500], stadt [540,800], tor [540,1100]
> Bewegung: Lichtstrahlen schwenken, 4 Fischschwärme in 3 Tiefen, Wal und Rochen ziehen fern, Quallen pulsieren, Blasen steigen, Seetang und Korallen wiegen,
> Schwebeteilchen treiben, Wasseroberfläche wogt, Stadtlichter glimmen, Kuppelrand schimmert, Masse wippt/schwenkt Waffen, Wurzelstamm trägt Muscheln und Fische.


### O16 Fraueninsel (Amazon Lily)

![fraueninsel](../bilder/orte/fraueninsel.jpg)

![fraueninsel_2](../bilder/orte/fraueninsel_2.jpg)

![fraueninsel_3](../bilder/orte/fraueninsel_3.jpg)

![fraueninsel_4](../bilder/orte/fraueninsel_4.jpg)

- **Datei:** `orte/fraueninsel.js` (166 Zeilen)
- **Aufruf:** `import { baue } from '../orte/fraueninsel.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `teil`, `zeit` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3400, hoehe: 2700, boden: 400, ton: abend ? [0xff9a50, 0.16] : null`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 3→0,12 · 12→0,25 · 16→0,4 · 24→0,9 · 26→1,0 · 28→1,0 · 30→1,0 · 32→1,0 · 36→1,0 · 42→0,8 · 60→1,0 · 86→1,1
- **Baut auf:** `bau_ort.js`, `o3_helfer.js`
- **Verwendet in Szenen:** I05, J01, J11, J12, K01

Aus dem Kopf der Datei (wörtlich):

> fraueninsel.js – Amazon Lily (ruffyleben01, o3): tropische Insel der Kriegerinnen, rotes Schloss mit Schlangen, Palmen, Papageien. boden = 400.
> opt.zeit: tag | abend      opt.teil: strand | krater | terrasse | lichtung
> strand   – Strand mit Palmen, Treibholz, Krabben, Wellen, Papageien; Schloss fern am Hang. Anker: strand, mitte, wasserkante, palme
> krater   – Blick von unten in den Krater: Felswände ringsum, Kreis aus Himmel oben, Wasserfall, Lianen. Anker: krater_boden, mitte, rand, teich
> terrasse – Terrasse vorm roten Schloss mit Schlangenstatuen, Fackeln, Kriegerinnen-Wache. Anker: terrasse, tor, thron, mitte
> lichtung – Dschungellichtung unter freiem Himmel (Wiese, Blüten, Schmetterlinge, Lichtstrahlen). Anker: mitte, lichtung, baum
> Bewegt: Palmwedel, Wellen, Papageien, Krabben, Schmetterlinge, Fackelflackern, Schlangen (Kopf pendelt), Wasserfall, Lichtstrahlen, Wolken.


### O17 Dorf Fuschia (alt)

![fuschia](../bilder/orte/fuschia.jpg)

- **Datei:** `orte/fuschia.js` (68 Zeilen)
- **Aufruf:** `import { baue } from '../orte/fuschia.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `zeit` (abend) – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2400, hoehe: 2600, boden: 400, ton: abend ? [0xe87a4c, 0.2] : null`
- **Ebenen (Nr. → Parallaxe):** 0→0,08 · 3→0,14 · 6→0,22 · 10→0,3 · 14→0,55 · 30→1,0 · 84→1,12 · 86→1,1
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> fuschia.js – Dorf Fuschia (East Blue): kleines Dorf am Meer, Sandstrand mit Brandung, Hügel mit Häusern, Steg, fernes Schiff. (ruffygeboren01, T1)
> opt.zeit: tag | abend.   boden = 400 (Sand).   Anker: strand [540,400], steg [900,400], steg_ende [1370,430], haus [1480,400], hafen [1250,420], horizont [540,1050], moewen
> Bewegung: Wolken, Möwen, Wellen wogen und laufen auf den Strand, Segelboot fährt, Bäume wiegen, Rauch, Gras, Fahne am Steg, Kinder-Ball-lose Bewohner gehen am Wasser.


### O18 Hafen von Fuschia

![fuschia_hafen](../bilder/orte/fuschia_hafen.jpg)

![fuschia_hafen_2](../bilder/orte/fuschia_hafen_2.jpg)

![fuschia_hafen_3](../bilder/orte/fuschia_hafen_3.jpg)

![fuschia_hafen_4](../bilder/orte/fuschia_hafen_4.jpg)

- **Datei:** `orte/fuschia_hafen.js` (231 Zeilen)
- **Aufruf:** `import { baue } from '../orte/fuschia_hafen.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `brandung`, `leute`, `schiff`, `zeit` (abend / morgen) – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3500, hoehe: 2700, boden: 400, ton: Z.ton`
- **Ebenen (Nr. → Parallaxe):** 0→0,08 · 3→0,14 · 6→0,22 · 10→0,3 · 14→0,55 · 22→0,7 · 28→1,0 · 29→1,0 · 30→1,0 · 31→1,0 · 32→1,0 · 34→1,0 · 36→1,0 · 40→1,0 · 45→1,0 · 84→1,12 · 85→1,05 · 86→1,1
- **Baut auf:** `bau_ort.js`, `o1_teile.js`, `o1_schiff.js`
- **Verwendet in Szenen:** B03, B04, B07, B08, C01, D01, P01, P04

Aus dem Kopf der Datei (wörtlich):

> fuschia_hafen.js – Hafen und Dorf Fuschia (East Blue) für ruffyleben01: weite Bucht, Strand mit Brandung (links), Holzsteg mit Pfählen und Wasser davor
> (Mitte), Dorfplatz mit Kneipe „Partys Bar“, Giebelhäusern, Brunnen, Fässern (rechts), dahinter der Hügel mit drei Windmühlen und Dorf.
> boden = 400 (Sand, Steg, Platz). Gleicher Ort in A/B/C/D/P: immer dieselbe Datei; nur Tageszeit ändert sich.
> opt.zeit: 'tag' (Mittag, Standard) | 'morgen' | 'abend' (Laternen an).   opt.schiff: true = Red Force liegt am Steg (Außenansicht, siehe o1_schiff.js)
> opt.brandung: false = keine laufende Brandungswelle am Strand.   opt.leute: false = ohne Hintergrund-Leute.
> Anker: strand [-200,400], steg [1100,400], steg_ende [1440,400], stegkante [1100,335] (Vorderkante, dahinter Wasser), poller [1380,400], platz [1850,400],
> kneipe_tuer [2010,400], kneipe [1990,400], brunnen [1620,400], pfad [1500,400], hafen [1250,420], brandung [-200,360], horizont [540,1050], hut_stelle [1210,400] (Hut-Übergabe B07, immer dieselbe Stelle am Steg),
> schiff_bug / schiff_deck (nur mit opt.schiff), wasser_vorn [1100, 200] (Wasserfläche vor der Stegkante für Platsch/Unterwasser).
> Bewegung: drei Windmühlen drehen, Wellen wogen/wandern, Brandung läuft auf den Strand, Segelboot fährt, Ruderboot und Fischerboot schaukeln an den Pollern,
> Rauch aus Kaminen, Wäsche weht, Wolken, Möwen, Laternen pendeln, Fischer tragen Netz über den Steg, Fischer angelt, Wirtin hängt Wäsche auf, Kinder rennen, Männer trinken, Hund wedelt.


### O19 Impel Down

![gefaengnis](../bilder/orte/gefaengnis.jpg)

![gefaengnis_2](../bilder/orte/gefaengnis_2.jpg)

![gefaengnis_3](../bilder/orte/gefaengnis_3.jpg)

![gefaengnis_4](../bilder/orte/gefaengnis_4.jpg)

- **Datei:** `orte/gefaengnis.js` (129 Zeilen)
- **Aufruf:** `import { baue } from '../orte/gefaengnis.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `stock`, `teil`, `torAuf` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3400, hoehe: 2600, boden: 400, ton: [PAL.d, 0.28]`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 0→0,1 · 6→0,15 · 14→0,4 · 14→0,5 · 14→0,7 · 14→0,8 · 22→0,9 · 22→1,0 · 26→1,0 · 28→1,0 · 30→1,0 · 32→1,0 · 33→1,0 · 34→1,0 · 36→1,0 · 38→1,0 · 40→0,9 · 40→1,0 · 86→1,1 · 88→1,05
- **Baut auf:** `bau_ort.js`, `o3_helfer.js`
- **Verwendet in Szenen:** J02

Aus dem Kopf der Datei (wörtlich):

> gefaengnis.js – Impel Down (ruffyleben01, o3): Unterwasser-Gefängnis, Stockwerke rot/grün/blau, Nacht/Dunkelheit. boden = 400.
> opt.teil: tor | gang | zelle | schacht | tor_gerechtigkeit      opt.stock: rot | gruen | blau (Farbstimmung, Standard je teil)
> tor              – Außentor auf der Insel: schwarzer Fels, Suchlichter, Nebel, Gittertor mit Wachtürmen, Fackeln. opt.torAuf=[t0,t1]. Anker: tor, tor_mitte, mitte, wache
> gang             – langer Gefängnisgang: Zellengitter beidseitig, Fackeln, Ketten, Wasser tropft, Gefangene hinter Gittern, Wache. Anker: gang_mitte, gang_ende, zelle_tuer, mitte
> zelle            – einzelne Zelle (Pritsche, Eimer, Ketten, Fenstergitter mit Lichtstrahl). Anker: zelle_mitte, pritsche, gitter, mitte
> schacht          – Schacht / Fahrstuhlschacht ins Meer: runder Schacht mit Rohren, Seilen, Wasser unten, Fledermäuse. Anker: plattform, schacht_mitte, mitte
> tor_gerechtigkeit– Tor der Gerechtigkeit (Riesentor mit Brücke), Meer, Nebel. opt.torAuf. Anker: tor, bruecke, mitte
> Bewegt: Suchlichter, Fackeln, Nebel, Wassertropfen, Wellen, Ketten schwingen, Gefangene, Wache, Fledermäuse, Dampf.


### O20 Thriller Bark (Geisterschiff)

![geisterschiff](../bilder/orte/geisterschiff.jpg)

![geisterschiff_2](../bilder/orte/geisterschiff_2.jpg)

![geisterschiff_3](../bilder/orte/geisterschiff_3.jpg)

- **Datei:** `orte/geisterschiff.js` (148 Zeilen)
- **Aufruf:** `import { baue } from '../orte/geisterschiff.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `fest`, `truemmer`, `zeit` – Bedeutung siehe Kopf der Datei
- **Bodenhöhe:** 380
- **Baut auf:** `bau_ort2.js`
- **Verwendet in Szenen:** H01, H02, H03, H04

Aus dem Kopf der Datei (wörtlich):

> geisterschiff.js – Thriller Bark: Geisterschiff-Insel im Nebel, schiefe Türme, kaputter Mast mit zerfetztem Segel,
> Friedhofskreuze, Trümmer, grün-lila Nacht, Fledermäuse.  opt.truemmer: Schlachtfeld nach dem Kampf (Krater, Trümmer, Rauch, Morgendämmerung).
> opt.zeit: nacht (Standard) | morgengrauen | morgen (warmer Himmel, helle Nebel, Sonnenstrahlen, kein Mond, weniger Fledermäuse).
> opt.fest: Festtisch (Türblatt auf Fässern, Laternen, Krüge, Teller) auf dem Deck/Boden; Anker fest, tisch.
> Bewegt: Nebel in 3 Tiefen, Segelfetzen + Wimpel flattern, Fledermäuse, Fensterlichter gehen an/aus, Geister schweben,
> Grablaternen flackern, Mondhof pulsiert; bei truemmer zusätzlich Rauchsäulen und Glutfunken.


### O21 Germa-Flotte

![germa_flotte](../bilder/orte/germa_flotte.jpg)

- **Datei:** `orte/germa_flotte.js` (226 Zeilen)
- **Aufruf:** `import { baue } from '../orte/germa_flotte.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Maße / Bodenhöhe:** `breite: 2200, hoehe: 2900, boden: 420`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 3→0,1 · 6→0,2 · 10→0,25 · 16→0,5 · 18→0,55 · 24→0,75 · 26→0,82 · 34→1,0 · 82→1,1
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> germa_flotte.js – Königreich Germa im North Blue: Flotte aus riesigen Schneckenschiffen (Schnecke mit Schneckenhaus schwimmt im
> Meer, auf dem Rücken eine Burg mit Türmen, Mauern, Zinnen, Kanonen, Tor) in drei Tiefen: 3 ferne, 2 mittlere, vorn die große
> mit der Hauptburg. Ganz vorn die eigene Mauer (Wehrgang mit Brüstung, Kanone, Kugeln, Laterne) als Standfläche.
> Palette: Stahlblau/Grau + Gold, Fahnen und Banner dunkelblau mit goldener „66“.
> Optionen: keine.   Empfohlener Figuren-Maßstab: 0.3 (Figur klein auf der Mauer), boden = 420.
> Anker: mauer / mauer_links / mauer_rechts (Stehplätze auf dem Wehrgang), hauptburg_tor, hauptburg_turm (Spitze),
> schnecke_kopf (Kopf der großen Schnecke), flotte_links, flotte_rechts (mittlere Schiffe), kanone
> Bewegt: alle Wellenbänder, jedes Schneckenschiff schaukelt für sich, Fühler/Augen wiegen, alle Fahnen mit „66“ flattern,
> Rauch aus den Schornsteinen, Wolken ziehen, Möwen fliegen, Laterne pendelt, Lichtpunkte auf dem fernen Meer.
> Export für andere Orte: schneckenschiff(ort, schicht, cx, wy, k, o), z66(m, cx, y, h, hex, w), turm(…), zinnen(…).


### O22 Germa-Burghof

![germa_hof](../bilder/orte/germa_hof.jpg)

- **Datei:** `orte/germa_hof.js` (171 Zeilen)
- **Aufruf:** `import { baue } from '../orte/germa_hof.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Maße / Bodenhöhe:** `breite: 2200, hoehe: 2900, boden: 430`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 3→0,1 · 6→0,2 · 10→0,3 · 20→0,92 · 30→1,0 · 40→1,0 · 84→1,15
- **Baut auf:** `bau_ort.js`, `germa_flotte.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> germa_hof.js – Trainingshof auf dem Schneckenschiff direkt vor der Germa-Burg: Steinpflaster (mit Gold-Ring im Boden),
> hohe Burgmauer mit großem Tor (zwei Flügel, Eisenbänder, Ringgriffe), „66“-Wappen über dem Tor, Türme dahinter,
> Fackeln links und rechts vom Tor, Bannerständer mit „66“, Trainingspuppen, Waffenständer, Feuerschale,
> rechts Zinnenbrüstung mit Blick aufs Meer und auf zwei ferne Schneckenschiffe. Kühl und etwas bedrohlich, Fackel-Orange als Gegenfarbe.
> Optionen: keine.   Empfohlener Figuren-Maßstab: 0.5 (Erwachsener 800 px; Tor ≈ 1,2 × Figur), boden = 430.
> Anker: p1 … p5 (fünf Stehplätze nebeneinander, links → rechts), mitte, tor (Schwelle), tor_mitte, bruestung (Platz an der Brüstung),
> puppe (Fuß der Trainingspuppe), feuerschale, banner
> Vor Figuren liegt nur Ebene 84 (dunkle Zinnen ganz unten in den Ecken, y < 250). Alles andere Ebene ≤ 40.
> Bewegt: Fackel- und Feuerschalen-Flammen flackern, Lichthöfe pulsieren, Rauch steigt, Banner und Turmfahnen wehen,
> Wolken ziehen, Möwen fliegen, Wellen wogen, ferne Schneckenschiffe schaukeln (Fühler, Fahnen, Rauch).


### O23 Himmel mit Feuer (Onigashima, alt)

![himmel_feuer](../bilder/orte/himmel_feuer.jpg)

- **Datei:** `orte/himmel_feuer.js` (81 Zeilen)
- **Aufruf:** `import { baue } from '../orte/himmel_feuer.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Bodenhöhe:** 380
- **Baut auf:** `bau_ort2.js`, `dach_wolken.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> himmel_feuer.js – Nachthimmel über den Wolken für den Luftkampf mit King: brennende Trümmer, Flammen, Rauchschwaden,
> Wolkenschichten mit starker Parallaxe (0,15 … 1,3), fern die Schädelinsel mit Hörnern.
> Bewegt: 5 Wolkenschichten ziehen verschieden schnell, brennende Trümmer taumeln und fallen (Flammen + Rauchfahne),
> Flammenzungen lodern aus der Wolkendecke, Rauchsäulen steigen, Glutfunken wirbeln, Feuerschein pulsiert, Sterne funkeln.


### O24 Justizinsel Enies Lobby

![justizinsel](../bilder/orte/justizinsel.jpg)

![justizinsel_2](../bilder/orte/justizinsel_2.jpg)

![justizinsel_3](../bilder/orte/justizinsel_3.jpg)

![justizinsel_4](../bilder/orte/justizinsel_4.jpg)

- **Datei:** `orte/justizinsel.js` (142 Zeilen)
- **Aufruf:** `import { baue } from '../orte/justizinsel.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `feuer`, `flaggeBrand`, `teil`, `torAuf` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3400, hoehe: 2800, boden: 400, ton: null`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 3→0,12 · 8→0,2 · 9→0,22 · 14→0,45 · 18→0,6 · 20→0,7 · 24→0,9 · 26→1,0 · 28→1,0 · 30→1,0 · 36→1,0 · 60→1,0 · 86→1,1
- **Baut auf:** `bau_ort.js`, `o3_helfer.js`
- **Verwendet in Szenen:** G03, G04, G05, G06

Aus dem Kopf der Datei (wörtlich):

> justizinsel.js – Enies Lobby (ruffyleben01, o3): weiße Justizinsel auf Felssockel, Wasserfälle in den Abgrund, immer Tag. boden = 400.
> opt.teil: weit | tor | dach | bruecke
> weit    – Gesamtansicht: Felsinsel, Justizturm mit Uhr, Wasserfälle, Wolken, Möwen. Anker: mitte, turm, tor_ferne
> tor     – Riesentor der Justizinsel (zweiflügelig, ~3× Figurenhöhe) auf Plattform. opt.torAuf = [t0,t1] (Zahlen oder "t0,t1"). Anker: tor, tor_mitte, plattform
> dach    – Dachplattform links (y 400), Abgrund, rechts Turm mit Balkon (y≈640), Weltregierungs-Flagge (opt.flaggeBrand=[t0,t1] brennt ein Loch). Anker: plattform, balkon, dach_rand, flagge, mitte
> bruecke – Steinbrücke über den Abgrund, Kriegsschiffe mit Mündungsfeuer/Rauch/Fontänen (opt.feuer=0 schaltet aus). Anker: bruecke_mitte, bruecke_links, bruecke_rechts, schiff
> Bewegt: Wasserfälle, Wolken, Möwen, Wind in Flaggen, Wasser/Gischt, Schiffe schaukeln, Mündungsfeuer, Rauch, Blätter, Torflügel.


### O25 Kerker

![kerker](../bilder/orte/kerker.jpg)

![kerker_2](../bilder/orte/kerker_2.jpg)

- **Datei:** `orte/kerker.js` (188 Zeilen)
- **Aufruf:** `import { baue } from '../orte/kerker.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `gitter` (offen), `offenGrad`, `ohneGitter` – Bedeutung siehe Kopf der Datei
- **Bodenhöhe:** 330
- **Baut auf:** `bau_ort2.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> kerker.js – Kellerzelle in der Germa-Burg: grobe Steinwand mit Fugen, Moos und Rissen, kleines vergittertes Fensterloch oben
> links mit kaltem Lichtstrahl (Staub darin), Fackel an der Wand (rechts, zweite weiter rechts außen), Holzpritsche an Ketten mit
> Decke und Strohsack, Stroh am Boden, Ketten mit Schellen an der Wand, Strichliste, Kiste als Ablage (Anker buch), Blechnapf,
> Eimer unter einem Wassertropfen, Mauseloch mit Maus hinter dem Strohhaufen. Vorn die Gitterstäbe mit Tür (eigene Schicht).
> Farbidee: warmes Fackel-Orange gegen kaltes Blau-Violett; dunkel, aber alles erkennbar.
> Optionen: gitter: 'zu' (Standard) | 'offen' (Tür aufgeschwenkt, Durchgang frei) · offenGrad: 0…1 (eigener Öffnungsgrad, 1 = ganz offen)
> · ohneGitter: 1 (keine Gitter-Schicht, Blick von innen)
> Empfohlener Figuren-Maßstab: 0.6 (Erwachsener 960 px, Kind kleiner), boden = 330.
> Ebenen: 12 Zelle (alles hinter den Figuren) · 84 Gitter (VOR den Figuren).
> Anker: mitte, buch (auf der Kiste: Platz für Kochbuch und Topf), buch_boden (am Boden links neben der Kiste), kiste (Fuß der Kiste),
> pritsche_sitz (Sitzfläche), tuer (Mitte der Gittertür am Boden), tuer_schloss, fackel (Flamme), fenster, eimer, maus (Mauseloch), napf
> Bewegt: Fackelflammen flackern, Lichthöfe pulsieren, Funken steigen, Staub schwebt im Lichtstrahl, Lichtstrahl atmet leicht,
> Wassertropfen fällt in den Eimer (Spritzer), Ketten pendeln sacht, Maus läuft zum Krümel, schnuppert und läuft zurück.


### O26 Partys Bar in Fuschia

![kneipe_fuschia](../bilder/orte/kneipe_fuschia.jpg)

![kneipe_fuschia_2](../bilder/orte/kneipe_fuschia_2.jpg)

![kneipe_fuschia_3](../bilder/orte/kneipe_fuschia_3.jpg)

- **Datei:** `orte/kneipe_fuschia.js` (175 Zeilen)
- **Aufruf:** `import { baue } from '../orte/kneipe_fuschia.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `leute`, `tuer` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3600, hoehe: 2600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 8→0,85 · 12→0,85 · 20→1,0 · 21→1,0 · 28→1,0 · 30→1,0 · 40→1,0 · 42→1,0 · 84→1,08
- **Baut auf:** `bau_ort.js`, `o1_teile.js`
- **Verwendet in Szenen:** B01, B02

Aus dem Kopf der Datei (wörtlich):

> kneipe_fuschia.js – Partys Bar in Fuschia (ruffyleben01, Agent o1b): Holzwände mit Balken, Eingangstür mit Hafenblick, vier Bullaugen zum Meer (Wellen, Segel), Vorhänge,
> Theke mit Flaschenregal + geschnitztem Markenschild, Wirtin, Gäste an Tischen, Kellner mit Fass, Hocker, Schatzkiste mit Teufelsfrucht (Ecke), Fässer, Kerzen, Laternen.
> boden = 400, Breite 3600 (x −1260 … 2340). Figuren (Ebene 60+) stehen bei y ≈ 350. Vordergrund Ebene 84 (Fässer/Kiste unten, nur y < 230).
> opt.tuer: 'offen' (Standard) | 'zu' | Zahl t0 = Tür kracht bei Filmzeit t0 auf (davor zu).   opt.leute: false = ohne Hintergrund-Leute.
> Anker: mitte [540,400], tisch [380,400], tisch2 [-800,400], theke [1500,400], tuer [-340,400] (Mitte der Türöffnung), tuer_innen [-200,380], fass [800,400],
> hocker1 [1180,350] / hocker2 [1360,350] (Sitzfläche y = hocker_y 470), kiste [2050,365] (Schatzkiste), frucht [2060,615], fenster [300,1150], schild [1510,1655] (Markenschild),
> fenster_tuer [-340,1150], ecke [2050,400].
> Bewegung: Laternen pendeln + flackern, Kerzenflammen, Meer + Segel im Bullauge, Vorhänge wehen, Windmühle vor der Tür dreht, Staub im Lichtstrahl, Wirtin trinkt,
> Gäste zechen, Kellner trägt Fass, Kistendeckel wippt, Funkeln auf dem Gold, Tür schwingt auf.


### O27 Kokos-Dorf und Arlong Park

![kokos_arlongpark](../bilder/orte/kokos_arlongpark.jpg)

![kokos_arlongpark_2](../bilder/orte/kokos_arlongpark_2.jpg)

![kokos_arlongpark_3](../bilder/orte/kokos_arlongpark_3.jpg)

![kokos_arlongpark_4](../bilder/orte/kokos_arlongpark_4.jpg)

- **Datei:** `orte/kokos_arlongpark.js` (241 Zeilen)
- **Aufruf:** `import { baue } from '../orte/kokos_arlongpark.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `einsturz`, `teil`, `zeit` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3300, hoehe: 2800, boden: 400, ton: abend ? [0xe8603c, 0.2] : kerze ? [0xffa040, 0.18] : [0xf6e0a8, 0.04]`
- **Ebenen (Nr. → Parallaxe):** 0→0,06 · 0→0,1 · 3→0,12 · 6→0,2 · 6→0,3 · 8→0,18 · 12→0,32 · 12→0,6 · 14→0,4 · 18→0,5 · 20→0,55 · 20→1,0 · 22→0,75 · 24→0,75 · 26→0,8 · 30→1,0 · 32→1,0 · 34→1,0 · 35→1,0 · 36→1,0 · 38→1,0 · 40→1,0 · 84→1,12 · 84→1,15
- **Baut auf:** `bau_ort.js`, `o2_hilf.js`
- **Verwendet in Szenen:** E08, E09, E10, E11

Aus dem Kopf der Datei (wörtlich):

> kokos_arlongpark.js – Kokos-Dorf und Arlong Park (East Blue). Mandarinen-Orange, Blattgrün, Staubgelb; Arlong Park rot/Stein, Becken türkis.
> opt.zeit: 'tag' (Standard, Mittag) | 'abend' (Rückblende: rotes Abendlicht, Silhouetten) | 'kerze' (nur Kartenzimmer: Kerzenlicht)
> opt.teil: 'dorf'    Dorf weit: Mandarinenhaine, Windräder, Häuser, Staub, Arlong Park fern auf dem Hügel
> 'park'    Parktor mit Becken (Wasser bewegt sich), Arlongs Steinstuhl, Mauer mit Zackenkrone
> 'karten'  Kartenzimmer: Regalgang bis zur Decke voller Karten-Rollen, Kerzen, Tisch, Fenster; Karten flattern
> 'strasse' Dorfstraße tief gesehen (Kamera niedrig): Zaun, Häuser, Mandarinenbäume, Geldkiste unter dem Mandarinenbaum
> 'turm'    Arlong-Park-Turm von unten, 3 Stockwerke; opt.einsturz = [t1, t2, t3] (Filmzeit, in der Stockwerk 3, 2, 1 einstürzen; Trümmer bleiben liegen,
> danach flattern Karten aus den Fenstern)
> Anker: mitte, tor, becken, stuhl, mandarinenbaum, geldkiste, turm, regal, tisch, fenster, strasse, horizont
> Bewegung: Windräder, Mandarinenblätter, Staub, Beckenwasser, Dorfbewohner/Fischmenschen (mit Rolle), Fahnen, Kerzenflammen, flatternde Karten, Staub bei Einsturz.


### O28 Küche des Kreuzfahrtschiffs

![kreuzfahrt_kueche](../bilder/orte/kreuzfahrt_kueche.jpg)

![kreuzfahrt_kueche_2](../bilder/orte/kreuzfahrt_kueche_2.jpg)

- **Datei:** `orte/kreuzfahrt_kueche.js` (363 Zeilen)
- **Aufruf:** `import { baue } from '../orte/kreuzfahrt_kueche.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `teil` (sturm) – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2400, hoehe: 2900, y0: -450, boden: 450`
- **Ebenen (Nr. → Parallaxe):** 0→0,1 · 3→0,16 · 4→1,0 · 5→0,22 · 6→0,24 · 12→1,0 · 24→1,0 · 26→1,0 · 30→1,0 · 32→1,0 · 34→1,0 · 36→1,0 · 46→1,0 · 72→1,0 · 84→1,1 · 84→1,12 · 86→1,15 · 87→1,2 · 88→0,0
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> kreuzfahrt_kueche.js – Kreuzfahrtschiff „Orbit“: Schiffsküche (innen) und Deck im Sturm (außen, Nacht).
> Optionen: teil: 'kueche' (Standard) | 'sturm'.   Empfohlener Figuren-Maßstab: Küche 0,6 (Kind ca. 0,33), Sturm 0,55.
> teil 'kueche' (boden 450): warme Schiffsküche (Kupfer, Holz, Creme): großer Herd mit Flammen, dampfenden Töpfen und Kupferhaube,
> Bullauge mit türkisem Meer, Kistenstapel (obere Kiste trägt das Markenzeichen) und Fass, Wandschrank mit Spüle und Hahn,
> Stange mit hängenden Pfannen/Kellen, zwei Regale mit Geschirr und Gewürzen, Schiffstür links, Deckenlampe, Holzboden.
> Ebene 72: freistehender Arbeitstresen (Messerblock, Schneidbrett, Gemüse) – ein Kind (Ebene 50–69) steht dahinter. Ebene 84: Fass/Sack vorn.
> Anker: frei (freie Standfläche), herd (vor dem Herd), hinter_tresen, vor_tresen (Figur auf Ebene ≥ 73), tuer, bullauge, kiste, spuele, lampe
> Bewegt: Horizont im Bullauge schaukelt, Wellen wogen, Pfannen/Kellen und Zwiebelzopf pendeln mit dem Seegang, Lampe pendelt mit
> Lichtkegel, Flammen und Ofenglut flackern, Dampf steigt aus Topf und Kessel, Wasserhahn tropft, Geschirrtuch schwingt.
> teil 'sturm' (boden 440): nasses, leicht schräges Holzdeck bei Nacht (Tiefblau/Petrol + warmes Laternenlicht): Reling, Mast mit
> gerefftem Segel, Wanten und Tauen, Kajütenwand mit erleuchtetem Fenster und Tür links, Fass, Tau, Kiste, Rettungsring.
> Anker: deck (Figur an Deck), deck_links, reling (Standpunkt direkt an der Reling), ueber_bord (Oberkante der Reling, dort schlägt die
> große Welle über), mast, laterne, kajuete_tuer, blitz.   blitzZeit(t) im Ergebnis: 0…1 (Stärke des Blitzes zur Zeit t).
> Bewegt: Meer und Horizont kippen und heben sich (Seegang), vier Wellenebenen wogen stark, große Welle schlägt alle 7 s bei
> „ueber_bord“ über die Reling, Gischt fliegt, schwere Wolken ziehen, Regen vorn und hinten, Regenspritzer auf dem Deck, Blitz
> zuckt etwa alle 6,5 s (Bild wird nie weiß), Laterne schwingt mit Lichthof, Segelzipfel und Taue flattern, Block schwingt vorn.


### O29 Whole Cake Island

![kuchen_insel](../bilder/orte/kuchen_insel.jpg)

![kuchen_insel_2](../bilder/orte/kuchen_insel_2.jpg)

![kuchen_insel_3](../bilder/orte/kuchen_insel_3.jpg)

![kuchen_insel_4](../bilder/orte/kuchen_insel_4.jpg)

- **Datei:** `orte/kuchen_insel.js` (663 Zeilen)
- **Aufruf:** `import { baue } from '../orte/kuchen_insel.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `kutsche`, `regen`, `teil` (feld / hochzeit / spiegelwelt), `wachen`, `wetter` (regen), `zeit` (nacht), `zyklus` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2800, hoehe: 2900, boden: 420, ton: nass ? [0x4c5484, 0.36] : null`
- **Ebenen (Nr. → Parallaxe):** 0→0,04 · 0→0,05 · 2→0,08 · 3→0,1 · 3→0,12 · 4→0,12 · 4→0,16 · 6→0,2 · 10→0,25 · 10→0,3 · 12→0,4 · 14→0,4 · 16→0,6 · 18→0,7 · 20→0,55 · 26→0,8 · 26→1,0 · 27→1,0 · 28→0,8 · 30→0,8 · 30→1,0 · 32→1,0 · 34→1,0 · 36→0,9 · 36→1,0 · 40→1,0 …
- **Baut auf:** `bau_ort.js`, `o4_bau.js`
- **Verwendet in Szenen:** N01, N02, N02b, N03, N04, N05

Aus dem Kopf der Datei (wörtlich):

> kuchen_insel.js – Whole Cake Island (Süßigkeiten-Insel), zwei Teile:
> teil: 'insel' (Standard): Landschaft aus Biskuit und Sahne: Keks-Weg vorn (breite Standfläche), Zuckerstangen-Zaun, große Lutscher-,
> Zuckerwatte- und Zuckerstangen-Bäume, Gummidrops und Bonbons, Schokoladenfluss mit treibenden Marshmallows, Biskuit-Hügel mit
> Sahnerand, in der Ferne das Kuchenschloss (dreistöckige Torte mit Kerzen-Türmen, Sahnehäubchen, Erdbeere), Eisberge, Meer.
> wetter: 'sonne' (Standard, bunt und heiter) | 'regen' (dieselbe Landschaft unter schweren grauvioletten Wolken, kühler, starker
> Regen in drei Tiefen, Pfützen mit Ringen, Spritzer, nasser Glanz, Schloss im Dunst).
> teil: 'hochzeit': Dachterrasse des Kuchenschlosses: riesige sechsstöckige Hochzeitstorte hinten in der Mitte (höher als das Bild,
> oben Brautpaar-Podest mit Herzbogen), davor Stufenpodest (Altar) mit Blumenbogen, Fliesenboden mit Teppich, Zuckerstangen-Geländer,
> Luftballons, Wimpelketten an Zuckerstangen-Masten, gedeckte runde Tische mit Stühlen (hinten Ebene 36, vorn eigene Schicht Ebene 72),
> Konfetti, Blick über die Süßigkeiten-Insel mit rosa Wolken.
> teil: 'feld' (N02/N03, Regen-Grau): weite graue Wiese mit Kuchenkrümeln, ein knorriger Apfelbaum, Pfütze mit Spiegelung (anker pfuetze), Apfel am Boden (anker apfel), Zaun, ferne Kuchen-Hügel.
> Regen fällt (opt.regen:0 = trocken). Tag/Nacht: opt.zeit 'tag' | 'nacht' fest, oder opt.zyklus=[t0, dauer]: ab t0 wechseln Tag→Nacht→Tag→Nacht je „dauer“ s (weich, 2× Wechsel), Mond/Sterne bei Nacht.
> Anker feld: mitte [540,420], links, rechts, pfuetze [900,330] (Standpunkt davor [900,420]), apfel [260,420], baum [-60,420].
> teil: 'spiegelwelt' (N04, Grau-Violett): grauer Raum ohne Decke-Ende, Schachbrettboden in Perspektive, schwebende Spiegel in 3 Tiefen, die sich drehen (Scheinen), Dunstlicht von oben.
> Anker: mitte [540,420], links, rechts, spiegel1 [260,900], spiegel2 [820,1050], spiegel3 [540,1500].
> insel mit opt.kutsche = [t0, t1] (Filmzeit, Standard fehlend = nicht da): Kuchen-Kutsche rollt von links ein und hält bei t1 an Anker kutscheHalt; Fensterrahmen vorn
> (Ebene 66), Sanji steht im Fenster bei Anker kutscheFenster (Figurenfüße hinter der Wand), Armreife-Detail am Fensterbrett; opt.wachen = 1: Schachfiguren-Soldaten marschieren
> in zwei Reihen neben der Kutsche (Anker wache). Kutsche läuft nur mit Zeit (Räder drehen, Wagen federt).
> Figuren-Maßstab: 0,5 (Figur 800 px). Insel: Zaun 300 px, große Bäume 620–900 px. Hochzeit: Tische vorn 430 px (näher an der Kamera),
> Tische hinten 290 px, Geländer 215 px (weit hinten), Bogen 1500 px.
> Anker insel: mitte, links, rechts, sanji, ruffy (Standplätze auf dem Keks-Weg), schloss (ferne Schicht), fluss, zaun.
> Anker hochzeit: altar (oberste Stufe des Podests vor der Torte), torte (Fuß der Torte), tisch_links, tisch_rechts (Standplatz hinter


### O30 Deck der Flying Lamb

![lamb_deck](../bilder/orte/lamb_deck.jpg)

![lamb_deck_2](../bilder/orte/lamb_deck_2.jpg)

- **Datei:** `orte/lamb_deck.js` (216 Zeilen)
- **Aufruf:** `import { baue } from '../orte/lamb_deck.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `teil` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2000, hoehe: 2600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,1 · 8→0,25 · 30→1,0 · 70→1,1
- **Baut auf:** `bau_ort.js`, `o2_hilf.js`
- **Verwendet in Szenen:** F06

Aus dem Kopf der Datei (wörtlich):

> lamb_deck.js – Deck der Flying Lamb (abgeleitet von schiff_deck.js: eigene Form, helleres Holz, weißes Segel, Mandarinenkübel, Liegestuhl).
> opt.teil: 'seite' (Standard) Deck von der Seite, Reling, Mast mit Segel, Schafskopf am Bug (Hörner, Wolle, Schnauze – ohne Augen/Zähne),
> Kajüte, Mandarinenbäume in Kübeln, Robins Liegestuhl, Mandarinenkiste mit Markenzeichen (gemalt/abgeschabt)
> 'hinten' Blick von achtern über das Deck nach vorn (Planken laufen zusammen, Reling links/rechts, Mast, Bug, Horizont)
> Außenansicht des Schiffes (für Bucht/Meer-Szenen anderer Orte): export lammAussen(ort, s, x, y, scale, o) → { kn, bug, mast }
> Anker: mitte, kiste (+ kisteGroesse), liegestuhl, mast, tuer, bug, reling, mandarinen, segel
> Bewegung: Schiff schaukelt (Meer/Himmel heben und neigen sich), Wellen, Wolken, Möwen, Segel bläht sich, Flagge flattert, Mandarinenbäume wiegen,
> Laterne pendelt, Taue schwingen, Gischt am Bug, Bug nickt.


### O31 Marineford

![marineford](../bilder/orte/marineford.jpg)

![marineford_2](../bilder/orte/marineford_2.jpg)

![marineford_3](../bilder/orte/marineford_3.jpg)

![marineford_4](../bilder/orte/marineford_4.jpg)

- **Datei:** `orte/marineford.js` (131 Zeilen)
- **Aufruf:** `import { baue } from '../orte/marineford.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `kalt`, `teil` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3400, hoehe: 2700, boden: 400, ton: [0x8a7a90, 0.12]`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 3→0,12 · 10→0,25 · 18→0,6 · 24→0,9 · 26→1,0 · 30→1,0 · 31→1,0 · 32→1,0 · 33→1,0 · 34→1,0 · 36→1,0 · 37→1,0 · 38→1,0 · 48→1,0 · 49→1,02 · 60→1,0 · 70→1,05 · 71→1,05 · 87→1,1
- **Baut auf:** `bau_ort.js`, `o3_helfer.js`
- **Verwendet in Szenen:** J04, J05, J06, J07, J08, J09, J10, K01

Aus dem Kopf der Datei (wörtlich):

> marineford.js – Marineford (ruffyleben01, o3): Marine-Hauptquartier, Schlachtfeld auf Eis, Hinrichtungsgerüst. boden = 400.
> opt.teil: platz | geruest | bucht | ruinen      opt.kalt = [t0,t1]: graublauer Frostschleier zieht über die Welt (Ebene ~48), Eisschollen/Rauch
> platz   – Hauptplatz: Marinegebäude, Flaggen, Soldatenreihen mit Bajonett-Blinken, Rauch, Asche. Anker: platz, mitte, front, flagge
> geruest – Hinrichtungsgerüst (hohe Holz/Steinplattform, Treppe, Pfahl, Henker-Podest). Anker: geruest_boden, geruest_oben (y≈780), pfahl, treppe, mitte
> bucht   – Bucht mit Kriegsschiffen, Eisschollen, Wasser. Anker: kai, bucht, schiff, mitte
> ruinen  – zerstörter Platz: Krater, Glut-Risse, Trümmer, Glocke im Turm, Rauch, Asche. Anker: ruinen_mitte, glocke, krater, mitte
> Bewegt: Flaggen, Wolken, Rauch, Asche, Bajonett-Blinken, Eisschollen schaukeln, Wellen, Soldaten (marschieren/stehen), Glut flackert, Glocke pendelt, Frost.


### O32 Marine-Stützpunkt (Hof mit Pfahl)

![marinehof](../bilder/orte/marinehof.jpg)

![marinehof_2](../bilder/orte/marinehof_2.jpg)

![marinehof_3](../bilder/orte/marinehof_3.jpg)

- **Datei:** `orte/marinehof.js` (163 Zeilen)
- **Aufruf:** `import { baue } from '../orte/marinehof.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `seile`, `teil` (aussen) – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2000, hoehe: 2600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,06 · 3→0,12 · 6→0,2 · 10→0,55 · 15→1,0 · 20→1,0 · 30→1,0 · 32→1,0 · 33→1,0 · 34→1,02 · 84→1,05 · 84→1,12
- **Baut auf:** `bau_ort.js`, `o1_teile.js`
- **Verwendet in Szenen:** D03, D04

Aus dem Kopf der Datei (wörtlich):

> marinehof.js – Innenhof eines Marinestützpunkts: hohe Mauer mit Zinnen, Tor, Turm mit Marine-Flagge, rundes
> Hauptgebäude mit Schriftzug „MARINE“, staubiger Boden, brennende Sonne. Den Pfahl baut ein anderer Agent (Anker `pfahl`).
> o1c-Ausbau (ruffyleben01 D03/D04): Pfahl mit Querbalken + Fesselseilen (opt.seile:false = Seile weg, nach D04), Marine-Drill im Hof (kleine Soldaten), Hitzeflimmern,
> opt.teil: 'hof' (Standard: Blick vom Hof auf Mauer, Tor, Turm) | 'aussen' (Blick von draußen ÜBER die Mauerkrone: vorn die Außenmauer mit Zinnen und Moos, dahinter der Hof; Kamera weit, z. B. zoom 0.55, y 900).
> Anker: pfahl, tor, turm, flagge, mauer_oben, links, rechts, fessel [540,1180] (Seile am Querbalken), hand_L [470,1060], hand_R [610,1060] (Fessel-Punkte), krone [540,380] (Oberkante der Außenmauer bei teil:aussen)
> Bewegung: Flagge und Wimpel flattern, Sonnenstrahlen drehen, Wolken ziehen, Möwen fliegen, Palmen wiegen,
> Wachsoldat läuft auf der Mauer hin und her, Staub weht über den Hof, trockenes Gras zittert, Steppenläufer rollt.


### O33 Offenes Meer

![meer](../bilder/orte/meer.jpg)

![meer_2](../bilder/orte/meer_2.jpg)

![meer_3](../bilder/orte/meer_3.jpg)

![meer_4](../bilder/orte/meer_4.jpg)

![meer_5](../bilder/orte/meer_5.jpg)

![meer_6](../bilder/orte/meer_6.jpg)

- **Datei:** `orte/meer.js` (76 Zeilen)
- **Aufruf:** `import { baue } from '../orte/meer.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `fontaene_x`, `sicht` (oben), `strudel`, `zeit` (unter) – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2000, hoehe: 2600, boden: 330`
- **Ebenen (Nr. → Parallaxe):** 0→0,06 · 3→0,12 · 6→0,2 · 10→0,25 · 20→0,5 · 40→0,8 · 82→1,1 · 83→1,1 · 88→1,0
- **Baut auf:** `bau_ort.js`, `o1_teile.js`, `o1b_meer_teile.js`
- **Verwendet in Szenen:** B04, B05, B06, C06, D01, D03, E03, F01, G07, G08, J03, N05, O05

Aus dem Kopf der Datei (wörtlich):

> o1b-Optionen: zeit tag|abend|sturm|nacht|strudel|rauch|unter; stadt:true (Hafenstadt Goa); saeule:true (Wassersäule); strudel:true; fontaene:t0 (Aufschlag-Fontäne); boot:true (Ruderboot mit Rudern, mehr.bootY/bootRot);
> unter: teil 'steg'|'schiff', uboot [t0,t1], nacht; sicht:'oben' (Aufsicht auf Wasser). Teile in o1b_meer_teile.js.
> meer.js – offenes Meer mit Wellen in 3 Schichten, Wolken, Horizont. opt.zeit: tag | abend | nacht | sturm
> Anker: boot (Platz für ein Boot zwischen 2. und 3. Welle), horizont, moewen (freier Himmel), gestirn (Sonne/Mond)
> Bewegung: alle Wellenbänder wogen und wandern gegeneinander, Glitzern/Spiegelung flimmert, Wolken ziehen,
> Möwen fliegen und schlagen mit den Flügeln, fernes Segelschiff fährt und schaukelt, Sterne funkeln (nacht),
> Regen fällt und Gischt fliegt (sturm), Fisch springt (tag/abend).


### O34 Müllberg und Schuppen (Gray Terminal)

![muellberg_schuppen](../bilder/orte/muellberg_schuppen.jpg)

![muellberg_schuppen_2](../bilder/orte/muellberg_schuppen_2.jpg)

![muellberg_schuppen_3](../bilder/orte/muellberg_schuppen_3.jpg)

- **Datei:** `orte/muellberg_schuppen.js` (263 Zeilen)
- **Aufruf:** `import { baue } from '../orte/muellberg_schuppen.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `bruch`, `teil` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3000, hoehe: 2800, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,35 · 9→1,0 · 10→0,9 · 11→0,92 · 12→0,88 · 21→1,0 · 22→1,0 · 25→0,95 · 26→0,95 · 32→1,0 · 84→1,12
- **Baut auf:** `bau_ort.js`, `o1_teile.js`
- **Verwendet in Szenen:** C04

Aus dem Kopf der Datei (wörtlich):

> muellberg_schuppen.js – Der Schuppen am Müllberg (Gray Terminal) für ruffyleben01, Szene C04 (Ruffy hängt am Seil, Ace + Sabo brechen die Wand).
> Innenansicht von vorn: Rückwand aus schiefen Brettern mit Ritzen (Abendlicht fällt in Strahlen auf den Boden), Giebeldach, Querbalken mit Seil, pendelnde Öllampe,
> links/rechts Müllhaufen (Reifen, Fässer, Fernseher, Stuhl, Fahrradrad, Flaschen), Lehmboden mit Müll, Pfütze. Palette: Rostbraun, Graugrün, schmutziges Gelb, Lichtgold.
> opt.teil: 'innen' (Standard) | 'schatten' (Nahe Schattenwand: helle Bretterwand mit Lampenlicht, Schatten einer ausholenden Faust + des hängenden Jungen)
> opt.bruch: Sekunde (Szenenzeit), in der die drei mittleren Bretter nach vorn auf den Boden kippen und Staub aufstiebt (ohne opt.bruch bleibt die Wand heil).
> Anker: seil_ende [560,1130] (Hand-/Fesselpunkt am Seil), balken [560,1400], wand [640,900] (Mitte der Bruchstelle), lampe, boden, tuer, schattenwand [540,980], ratte, haufen_l, haufen_r
> Bewegung: Staub im Licht schwebt, Ratte huscht von Haufen zu Haufen, Lampe pendelt und flackert, Seil schwingt, Bretter knarren (wackeln), Müllrauch + Krähen draußen durch die Ritzen,
> Lichtstrahlen wandern, Papierfetzen wehen über den Boden, Fliegen kreisen um den Müll.


### O35 Zimmer der Mutter (Sora)

![mutter_zimmer](../bilder/orte/mutter_zimmer.jpg)

- **Datei:** `orte/mutter_zimmer.js` (225 Zeilen)
- **Aufruf:** `import { baue } from '../orte/mutter_zimmer.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Bodenhöhe:** 330
- **Baut auf:** `bau_ort2.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> mutter_zimmer.js – Krankenzimmer der Mutter in der Germa-Burg: großes Bett von vorn (Kopfteil und Kissen hinter der Figur,
> Bettdecke und Fußteil davor), Betthimmel, hohes Bogenfenster mit Regen und Gewitterhimmel, Vorhänge, Nachttisch mit
> brennender Öllampe, Blumenvase, Arznei, Hocker, ovaler Teppich, Bilder an der Wand (eins davon das Markenzeichen
> „ani.verse / 22“), rechts außen Tür und Kommode. Farbidee: warmes Lampenlicht (Gold/Rosé) gegen kaltes blaues Regenfenster.
> Optionen: keine.   Empfohlener Figuren-Maßstab: 0.6 (Erwachsener 960 px), boden = 330.
> Ebenen: 8 Blick aus dem Fenster · 12 Wand/Boden · 13 Markenzeichen · 44 Kopfteil, Kissen, Nachttisch, Hocker (HINTER Figuren)
> · 72 Bettdecke + Fußteil (VOR der Figur im Bett; Figur im Bett also Ebene 50–71, Besucher vor dem Bett ab 73) · 84 Vordergrund.
> Anker: bett_sitz (Hüfte der sitzenden Figur an der Deckenkante), bett_fuss (Fußpunkt einer Figur im Maßstab 0.6, damit die Hüfte
> an der Deckenkante liegt – Beine verdeckt die Decke), bett_kopf (Kopf auf dem Kissen beim Liegen), steh (Stehplatz links
> neben dem Bett vor dem Fenster), steh_rechts (rechts vor dem Nachttisch), vor_bett (vor dem Fußteil, Ebene ≥ 73),
> hocker (Sitzfläche), lampe, vase, fenster, rahmen (Markenzeichen), tuer
> Bewegt: Regen fällt, Wolken ziehen, Tropfen laufen an der Scheibe, Vorhänge wehen sacht, Lampenflamme flackert,
> Lichthof pulsiert, Blumen nicken, Staub schwebt im Lampenlicht.


### O36 Onigashima

![onigashima](../bilder/orte/onigashima.jpg)

![onigashima_2](../bilder/orte/onigashima_2.jpg)

![onigashima_3](../bilder/orte/onigashima_3.jpg)

- **Datei:** `orte/onigashima.js` (170 Zeilen)
- **Aufruf:** `import { baue } from '../orte/onigashima.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `hell`, `takt`, `teil` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3400, hoehe: 3600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,04 · 1→0,04 · 2→0,05 · 3→0,1 · 4→0,1 · 5→0,12 · 6→0,14 · 14→0,25 · 18→0,5 · 20→0,6 · 22→0,65 · 23→0,65 · 26→0,8 · 28→0,9 · 29→0,9 · 30→1,0 · 31→1,0 · 32→1,0 · 34→1,0 · 40→1,0 · 60→1,0 · 61→0,65 · 61→0,9 · 61→1,0 · 62→1,0
- **Baut auf:** `bau_ort.js`, `o4_bau.js`
- **Verwendet in Szenen:** O04, O05, O06, O07, O08, O09, O10, P03

Aus dem Kopf der Datei (wörtlich):

> onigashima.js – Onigashima (N-Szenen): Nachtblau, Mondweiß, Schädel-Grau, Blitz-Violett. Neu gebaut, boden = 400, 3400 breit.
> opt.teil: 'dach' (Standard: Schädel-Dach von hinten, Hörner, Loch zum Aufsteigen, Dachkante für den Sturz)
> 'himmel' (Wolkenmeer in 3 Tiefen, Gewitter, Wolken zum Draufspringen/Seilspringen, Insel unten klein)
> 'weit'   (Onigashima von weitem als Schädel-Insel auf dem Wolkenmeer, Krater seitlich, Banner, Blitze)
> opt.hell: 0..1 oder [t0,t1] – Gear 5: Himmel wird heller und wärmer (Weiß-Gold), Blitze weich, Wolken weiß (Standard 0)
> opt.takt: Trommel-Takt in Hz (Standard 1.2): Staub und Splitter springen im Takt
> Anker: mitte [540,400]; dach: loch [1500,480], dachkante [-500,400], krater [2300,400], horn1 [200,1500], horn2 [1100,1500], schaedel [900,1100];
> himmel: wolke [540,400] (Ruffy steht auf Wolke), insel [1500,300], tief [540,-400];  weit: schaedel [1500,900], krater [2200,700].
> Bewegung je Ansicht ≥ 4: Gewitterwolken ziehen, Blitze zucken (Bildschleier), Wolkenmeer in 3 Tiefen fährt, Banner flattern, Splitter und Staub im Takt, Rauch/Glut aus Kratern.


### O37 Orange (Buggys Stadt)

![orange_stadt](../bilder/orte/orange_stadt.jpg)

![orange_stadt_2](../bilder/orte/orange_stadt_2.jpg)

![orange_stadt_3](../bilder/orte/orange_stadt_3.jpg)

- **Datei:** `orte/orange_stadt.js` (225 Zeilen)
- **Aufruf:** `import { baue } from '../orte/orange_stadt.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `taubenAuf`, `teil` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3300, hoehe: 2800, boden: 400, ton: [0xf0a860, 0.07]`
- **Ebenen (Nr. → Parallaxe):** 0→0,06 · 3→0,12 · 6→0,2 · 8→0,18 · 22→0,58 · 24→0,7 · 26→0,78 · 26→0,8 · 28→0,9 · 30→1,0 · 32→1,0 · 33→1,0 · 34→1,0 · 35→1,0 · 36→1,0 · 38→1,0 · 40→1,0 · 80→1,05 · 84→1,15 · 86→1,1 · 86→1,12
- **Baut auf:** `bau_ort.js`, `o2_hilf.js`
- **Verwendet in Szenen:** E01, E02, E03

Aus dem Kopf der Datei (wörtlich):

> orange_stadt.js – Orange-Stadt (East Blue), Buggys Zirkus-Piratenstadt. Terrakotta-Dächer, Cremewände, gedecktes Zirkusrot/-gelb, Staub, Nachmittag.
> opt.teil: 'dach'  (Standard) Dachterrasse der Kneipe: Zirkuszelt, Buggys Thron auf dem Podest, Kanone, Löwenkäfig, Stadt dahinter
> 'platz' staubiger Marktplatz, Häuser ringsum, großes Zelt, Kistenstapel (Nami-Versteck), Hut-Stelle am Boden
> 'weit'  Blick über die Dächer bis zum Meer (für den Flug in E03; vorn eine Dachkante)
> opt.taubenAuf: Filmzeit, ab der die Tauben auf dem Platz auffliegen (E02).   boden = 400.
> Anker: mitte, thron [Standplatz auf dem Podest], thronSitz [Sitzhöhe], vorThron, zelt, kanone, loewe, pirat_a, hut, kiste, buggy, horizont
> Bewegung: Wolken, Tauben, Rauch aus Schornsteinen, Zeltbahnen/Fahnen/Wimpel, Jongleure (Messer fliegen), Wachen/Fegende/Läufer, gähnender Löwe, Kanonenrauch, Staub, Zeltfetzen.


### O38 Red Force (Deck, Bug, außen)

![redforce_deck](../bilder/orte/redforce_deck.jpg)

![redforce_deck_2](../bilder/orte/redforce_deck_2.jpg)

![redforce_deck_3](../bilder/orte/redforce_deck_3.jpg)

![redforce_deck_4](../bilder/orte/redforce_deck_4.jpg)

![redforce_deck_5](../bilder/orte/redforce_deck_5.jpg)

- **Datei:** `orte/redforce_deck.js` (242 Zeilen)
- **Aufruf:** `import { baue } from '../orte/redforce_deck.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `schiff`, `teil`, `zeit` (abend) – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3500, hoehe: 2800, boden: teil === 'bug' ? 600 : 400, ton: Z.ton`
- **Ebenen (Nr. → Parallaxe):** 0→0,1 · 8→0,25 · 22→1,0 · 26→1,0 · 30→1,0 · 32→1,0 · 84→1,08 · 84→1,1 · 85→1,05
- **Baut auf:** `bau_ort.js`, `o1_teile.js`, `o1_schiff.js`, `fuschia_hafen.js`
- **Verwendet in Szenen:** A01, A02, A03, A04, A04b, A05, P04

Aus dem Kopf der Datei (wörtlich):

> redforce_deck.js – Die Red Force (Shanks' Schiff) für ruffyleben01. Drei Ansichten über opt.teil:
> 'deck'   (Standard) Deck von der Seite: dunkle Planken, Reling mit Ausblick auf den Hafen von Fuschia, Hauptmast mit Segel und Flagge, Achterdeck mit Tür,
> Fässer (eines mit eingebranntem „ani.verse 22“), Kisten, Ankerwinde, Ankertau am Kranbalken, Laufplanke, Drachenkopf am Bug, Laternen.
> 'bug'    Bug von schräg unten (Startbild A01/P04): Bugplanke auf der der Junge steht, riesiger Drachenkopf, Segel und Flagge über ihm, Hafen ganz klein.
> 'aussen' Schiff ganz von der Seite im Hafen von Fuschia (fuschia_hafen.js mit opt.schiff = true): Rumpf, Algen/Muscheln, Segel, Steg davor.
> opt.zeit: 'tag' (später Vormittag, Standard) | 'morgen' | 'abend' (Laternen an).   boden = 400 (deck) / 600 (bug).
> Anker deck: mitte [540,400], mast [540,470], kiste, fass [300,400] (mit Markenzeichen), faesser, ankertau [1430,430], anker [1500,440], planke [880,400], reling [600,634], bug [1500,400], tuer [-640,400] (Achterdeck), winde [1180,400].
> Anker bug: bugplanke [540,600], drache [1150,860], segel, flagge.
> Bewegung: das Schiff schaukelt (Meer/Horizont/Himmel dahinter heben und neigen sich), Segel bläht sich, Flagge/Wimpel flattern, Taue schwingen, Wellen wogen und klatschen an den Rumpf,
> Möwen, Wolken, Windmühlen drehen, Laternen pendeln, Crew im Hintergrund (Schrubber, Fass tragen, Hammer), Ausguck späht, Dorf winkt.


### O39 Rosa Insel (Momoiro)

![rosa_insel](../bilder/orte/rosa_insel.jpg)

![rosa_insel_2](../bilder/orte/rosa_insel_2.jpg)

- **Datei:** `orte/rosa_insel.js` (258 Zeilen)
- **Aufruf:** `import { baue } from '../orte/rosa_insel.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `arena` (0) – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3000, hoehe: 2900, boden: 420`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 3→0,12 · 6→0,2 · 10→0,25 · 11→0,3 · 14→0,4 · 20→0,55 · 22→0,55 · 36→0,85 · 38→0,85 · 46→1,0 · 47→1,0 · 48→1,0 · 49→1,0 · 84→1,12 · 86→1,15
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> rosa_insel.js – Kamabakka, die rosa Insel: türkiser Himmel mit Herz-Wolken, Meer am Rand (links in der Bucht und am Horizont),
> in der Ferne das rosa Schloss mit Herz-Türmchen und Fahnen, rosa Hügel und Wiesen mit herzförmigen Bäumen, grüne Büsche als
> Kontrast, vorn ein breiter heller Weg (Standfläche, 3000 px breit für Lauf-Schwenks), dahinter ein zweiter Weg, auf dem
> kräftige Gestalten in Rüschenkleidern quer durchs Bild rennen (als würden sie jemanden jagen); weitere tanzen und winken.
> Optionen: arena: 1 → runde Steinplatte mit Herz-Mosaik vorn (Kampfplatz für die Duelle), mit Herz-Pfosten und Seil dahinter.
> Figuren-Maßstab: 0,5 (Figur 800 px; große Herzbäume ca. 1000–1150 px, Jäger im Hintergrund 330–350 px).
> Anker: mitte, links, rechts (Standplätze auf dem Weg), lauf_start, lauf_ende (Enden des Wegs für Lauf-Schwenk), arena (Mitte der
> Platte), gegner (rechter Platz auf der Platte), hinterweg (Weg der Jäger), schloss (Tor, ferne Schicht), baum_links, baum_rechts.
> Bewegung: Herz-Wolken und Wolken ziehen, Möwen fliegen, Meer wogt, Fahnen am Schloss flattern, Herzkronen/Gras/Blumen wiegen im
> Wind, Jägerinnen rennen (zwei Bahnen, beide Richtungen), Tänzerinnen hüpfen und winken, Blütenblätter treiben, Schlossfenster flackern.


### O40 Rusukaina

![rusukaina](../bilder/orte/rusukaina.jpg)

![rusukaina_2](../bilder/orte/rusukaina_2.jpg)

![rusukaina_3](../bilder/orte/rusukaina_3.jpg)

![rusukaina_4](../bilder/orte/rusukaina_4.jpg)

- **Datei:** `orte/rusukaina.js` (196 Zeilen)
- **Aufruf:** `import { baue } from '../orte/rusukaina.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `jahreszeit`, `moos`, `morgen`, `wechsel` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3400, hoehe: 3000, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 3→0,1 · 4→0,08 · 5→0,15 · 6→0,2 · 10→0,28 · 11→0,34 · 12→0,34 · 13→0,4 · 14→0,45 · 20→0,5 · 26→0,7 · 27→0,75 · 28→0,8 · 29→0,8 · 30→1,0 · 31→1,0 · 32→1,0 · 33→1,0 · 34→1,0 · 35→1,0 · 36→1,0 · 37→1,0 · 40→1,0 · 49→1,0 · 50→1,0 …
- **Baut auf:** `bau_ort.js`, `o4_bau.js`
- **Verwendet in Szenen:** K02, K03

Aus dem Kopf der Datei (wörtlich):

> rusukaina.js – Trainingsinsel Rusukaina (K02/K03): rauchender Vulkan, Dschungel, Felsplatte, Riesentiere. Jahreszeiten wechseln, Moos wächst, Hut liegt auf dem Felsen.
> Grundlage t3_rusukaina.js, neu gemalt und ausgebaut. boden = 400, Ort 3400 breit (x −1160 … 2240), Standplätze Maßstab 0,4–0,5.
> Optionen:  jahreszeit: 'klar' (Standard, Morgen/roter Himmel) | 'regen' | 'hitze' | 'schnee'  (fester Zustand)
> wechsel: [t0, dauerJe]  Zeitraffer ab t0 (Filmzeit): Regen → Hitze → Schnee → klar, je dauerJe Sekunden (überschreibt jahreszeit)
> moos: 0…1 (fest) oder [t0, t1] (wächst im Zeitraffer)   ·   morgen: true = kühler, klarer Morgenhimmel (K03)
> Anker (Weltpunkte, y = Standhöhe): mitte [540,400], links [200,400], rechts [900,400], lichtung [620,400], fels (Oberseite des Hut-Felsens, flach, Hut liegt dort),
> hut = fels, felsLinks/felsRechts (Standplatz links/rechts vom Felsen), baum [x, 400] (Baum mit Größenstrich), kerbe1, kerbe2 (Höhen der zwei Kerben),
> elefant [1500,400] (Standplatz des Riesen-Elefanten, Kopfhöhe ≈ 900), vulkan [1130, 1330], monsterWeit (fernes Riesentier, weit im Hintergrund)
> Bewegung: Vulkanrauch, Glutfunken steigen, Lava pulsiert, Riesen-Elefant stapft weit hinten, Riesenvögel kreuzen, Dschungel und Farne wiegen, Wolken ziehen,
> Wetter (Regen, Hitzeflimmern, Schnee) blendet weich um, Moos wächst, Lichtflecken/Nebel treiben, Äffchen schaukeln in den Ästen.


### O41 Samurai-Saal (Onigashima innen)

![samurai_dach](../bilder/orte/samurai_dach.jpg)

![samurai_dach_2](../bilder/orte/samurai_dach_2.jpg)

- **Datei:** `orte/samurai_dach.js` (117 Zeilen)
- **Aufruf:** `import { baue } from '../orte/samurai_dach.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `feuer` (0), `loch` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2200, hoehe: 3000, boden: 420`
- **Ebenen (Nr. → Parallaxe):** 0→0,1 · 3→0,2 · 6→0,45 · 12→1,0 · 30→1,0 · 40→1,0 · 44→1,0 · 45→1,0 · 46→1,0 · 47→1,0 · 84→1,12 · 86→1,1
- **Baut auf:** `bau_ort.js`, `enies_raum.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> samurai_dach.js – brennender Festsaal (Bühne im Vergnügungsviertel) im Schloss auf Onigashima, Land der Samurai:
> rot lackierte Holzwand, goldene Stellschirme mit Wellen-/Kiefernmalerei, kleine Bühne mit violettem Vorhang (Hörner-Schädel in Gold),
> Lampionkette, rote Säulen mit Goldringen, Galerie mit Geländer, Trommel, Sake-Fässer, umgekippte Tischchen, Dielenboden.
> Palette: Lackrot + Gold + Violett, dazu Feuer-Orange gegen kaltes Nachtblau (Loch).
> Optionen: feuer: 1 (Standard) | 0 = Saal vor dem Brand (keine Flammen, kein Rauch, keine Funken)
> loch: 1 = großes gezacktes Loch rechts in der Wand (x 670–1080, y 720–1610): Nachthimmel, Mond, Hörner-Felsen (der Dinosaurier-Mann fliegt hinaus)
> Anker: mitte, links, rechts (y = boden), gegner (rechts, großer Gegner Maßstab bis 0.8), buehne (auf der Bühne, y 640), loch, vorhang, trommel
> Bewegt: Flammen + Lichthöfe, Rauch, Funken steigen, Lampions pendeln, Vorhang weht, Sterne funkeln, Wolken ziehen (Loch).
> Vor Figuren: Ebene 84 (Flammen + verkohlte Balken unten in den Ecken, y < 330), Ebene 86 (einzelne Funken).


### O42 Wano (alt) mit Schmiede

![samurailand](../bilder/orte/samurailand.jpg)

![samurailand_2](../bilder/orte/samurailand_2.jpg)

- **Datei:** `orte/samurailand.js` (221 Zeilen)
- **Aufruf:** `import { baue } from '../orte/samurailand.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `teil` (schmiede) – Bedeutung siehe Kopf der Datei
- **Bodenhöhe:** 330
- **Baut auf:** `bau_ort2.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> samurailand.js – Wano: Pagode, Kirschbäume mit fallenden Blüten, rote Bogenbrücke, Fluss, spitzer Berg, Laternen.
> opt.teil = 'schmiede': alte Schmiede (Amboss, Esse mit glühendem Feuer, Blasebalg, Werkzeug, Wasserbottich) für den alten Schmied.
> Bewegt (außen): Blüten fallen, Nebelbänder ziehen, Flusswellen wandern, Samurai gehen über die Brücke, Papierlaternen pendeln
> und flackern, Kraniche fliegen, Baumkronen und Blütenzweig wiegen sich, Fahnen an der Pagode.
> Bewegt (Schmiede): Flammen + Funken + Glutschein, Blasebalg pumpt, Dampf über dem Bottich, Laterne pendelt, Papierstreifen
> am Seil wehen, draußen fallen Blüten.


### O43 Deck der Going Merry (alt)

![schiff_deck](../bilder/orte/schiff_deck.jpg)

- **Datei:** `orte/schiff_deck.js` (142 Zeilen)
- **Aufruf:** `import { baue } from '../orte/schiff_deck.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Maße / Bodenhöhe:** `breite: 2000, hoehe: 2600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,1 · 8→0,25 · 30→1,0
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> schiff_deck.js – Deck der Going Merry von der Seite: Reling, Mast mit Segel (Totenkopf mit Strohhut, frei nachgebaut),
> Bug mit Schafskopf, Kajüte mit Tür und Mandarinenbäumen auf dem Dach, Fässer, Kiste (Markenzeichen), Meer und Himmel.
> Anker: mitte, kiste (+ kisteGroesse), mast, tuer, bug, reling, faesser
> Bewegung: Das Schiff schaukelt – Meer, Horizont und Himmel heben, senken und neigen sich hinter der Reling; Wellen wogen,
> Wolken ziehen, Möwen fliegen, Segel bläht sich, Flagge flattert, Mandarinenbäume wiegen, Laterne pendelt, Taue schwingen, Gischt spritzt am Bug.


### O44 Schlachtfeld Marineford (alt)

![schlachtfeld](../bilder/orte/schlachtfeld.jpg)

- **Datei:** `orte/schlachtfeld.js` (38 Zeilen)
- **Aufruf:** `import { baue } from '../orte/schlachtfeld.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Maße / Bodenhöhe:** `breite: 2400, hoehe: 2600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,08 · 3→0,14 · 10→0,3 · 20→0,6 · 22→0,6 · 30→1,0 · 40→1,0 · 88→1,1
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> schlachtfeld.js – Marineford-Hügel: zerborstenes Schlachtfeld, rotgrauer Himmel, Rauchsäulen, Glut, Ruinen, zerbrochene Marineflaggen und Schiffe am Horizont. (ruffygeboren01, T1)
> boden = 400. Anker: mitte [540,400], hang [300,430], kuppe [820,430], flagge [1100,700]. Bewegung: Rauch steigt, Funken/Asche fallen, Flaggenreste flattern, Wolken ziehen.


### O45 Schloss innen (Falkenauge)

![schloss_innen](../bilder/orte/schloss_innen.jpg)

- **Datei:** `orte/schloss_innen.js` (141 Zeilen)
- **Aufruf:** `import { baue } from '../orte/schloss_innen.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Bodenhöhe:** 330
- **Baut auf:** `bau_ort2.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> schloss_innen.js – hoher Saal im Schloss: langer Tisch, Kerzenleuchter, hohes Fenster mit Nebelblick, Kamin, Bilderrahmen
> (Markenzeichen), Steinboden mit Läufer.
> Ebenen: Stühle 46 (hinter Figuren), Tisch 70 (vor sitzenden Figuren, Ebene 50–69), kniende Figur davor ab Ebene 71.
> Bewegt: Nebel + Krähen vor dem Fenster, Kaminfeuer + Funken + Glutschein, alle Kerzen flackern mit Lichthof,
> Wandbehänge wehen, Kronleuchter pendelt, Staub im Fensterlicht.


### O46 Schwertladen

![schwertladen](../bilder/orte/schwertladen.jpg)

- **Datei:** `orte/schwertladen.js` (168 Zeilen)
- **Aufruf:** `import { baue } from '../orte/schwertladen.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `haendler` – Bedeutung siehe Kopf der Datei
- **Bodenhöhe:** 330
- **Baut auf:** `bau_ort2.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> schwertladen.js – Loguetown: Holzregale voller Schwerter, Tresen mit Händler, Fass mit billigen Schwertern, Fenster, Preisschilder.
> Bewegt: Wolken + Möwe + Passant vor dem Fenster, Staub im Lichtstrahl, Händler poliert eine Klinge, Winkekatze, Öllampe,
> Türvorhang (Noren), Papierlaterne, Preisschild am Fass pendelt.
> Ebenen: Tresen = 36 (hinter den Figuren). opt.haendler === false lässt den Händler weg.


### O47 Steinstadt (Dressrosa, alt)

![steinstadt](../bilder/orte/steinstadt.jpg)

- **Datei:** `orte/steinstadt.js` (127 Zeilen)
- **Aufruf:** `import { baue } from '../orte/steinstadt.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Bodenhöhe:** 380
- **Baut auf:** `bau_ort2.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> steinstadt.js – Dressrosa: mediterrane Stadt mit hellen Häusern, Kolosseum fern, Hochplateau, blauer Himmel.
> In der Bildmitte/oben bleibt Platz für den berggroßen Steinriesen (anker `riese` = Fußpunkt; Riese zwischen Ebene 12 und 24 einhängen).
> Bewegt: Wolken, Fahnen am Kolosseum und an Türmen, Wäscheleinen, Schornsteinrauch, Tauben, Leute auf dem Platz,
> Markisen, Brunnenwasser, treibende Blütenblätter, Windmühle.


### O48 Strahlen-Hintergrund

![strahlen](../bilder/orte/strahlen.jpg)

![strahlen_2](../bilder/orte/strahlen_2.jpg)

- **Datei:** `orte/strahlen.js` (56 Zeilen)
- **Aufruf:** `import { baue } from '../orte/strahlen.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `farbe` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2000, hoehe: 2600, boden: 300`
- **Ebenen (Nr. → Parallaxe):** 1→0,15 · 30→1,0
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> strahlen.js – Strahlen-Hintergrund (Sunburst) für Einstieg/Pause/Schluss. opt.farbe: gruen | rot | blau | gelb
> Bewegung: zwei Strahlenkränze drehen gegenläufig, Mittelglanz pulsiert, Sterne funkeln, helle Punkte steigen.


### O49 Deck der Thousand Sunny

![sunny_deck](../bilder/orte/sunny_deck.jpg)

![sunny_deck_2](../bilder/orte/sunny_deck_2.jpg)

![sunny_deck_3](../bilder/orte/sunny_deck_3.jpg)

- **Datei:** `orte/sunny_deck.js` (214 Zeilen)
- **Aufruf:** `import { baue } from '../orte/sunny_deck.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `ansicht`, `sonne`, `zeichen` (gross), `zeit` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3200, hoehe: 3000, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,1 · 8→0,25 · 30→1,0 · 34→1,0 · 36→1,0 · 40→1,0 · 60→1,0
- **Baut auf:** `bau_ort.js`, `o4_bau.js`
- **Verwendet in Szenen:** O03

Aus dem Kopf der Datei (wörtlich):

> sunny_deck.js – Thousand Sunny (G09 außen, L01, N05, O03, P01–P04): Rasen-Grün, helles Holz, Löwen-Gelb, Segel-Weiß, Abend-Orange. Neu nach schiff_deck.js. boden = 400.
> opt.ansicht: 'deck' (Standard: Seitenansicht Deck, Rasen, Mast mit Sockel, Segel mit Strohhut-Totenkopf, Crew, Reling, Meer dahinter)
> 'loewe' (von hinten über den Löwenkopf: Mähne, Ohren, Bug, Wasser, Horizont; Deckkante unten im Bild; „Hut nah“ = Kamera nah auf sitz)
> 'steuer' (Steuerrad groß mit Speichen, die sich langsam drehen, Deck, Reling, Meer)
> opt.zeit: 'tag' (Standard) | 'nacht' (Mond, Sterne, Laternen) | 'abend' (früher Abend, Orange)       opt.sonne = [t0, t1]: Sonnenuntergang läuft von t0 bis t1 (Sonne sinkt, Himmel wird tiefer orange)
> opt.zeichen: 'klein' (Standard, P01/P02: klein im Sockel des Masts) | 'gross' (P03: gut lesbar, größer)
> Anker (Weltpunkte): mitte [540,400], deck [540,400], mast [MX,400], sockel [MX,470] (Zeichen im Mast-Sockel), steuer [1250,400], rad [1250,780], reling [200,420],
> rasen [760,400], loewe/sitz [540,980] (Ansicht loewe: oben auf dem Löwenkopf), kopf [540,860], deckkante [540,300], hutAblage [540,1010] (Ort für den Strohhut nah), bug [540,560].
> Bewegung je Ansicht ≥ 4: das ganze Schiff schaukelt (Himmel, Meer, Horizont neigen und heben sich), Wellen wogen, Bugwelle/Gischt, Möwen, Wolken, Segel bläht sich, Flagge flattert,
> Crew gehen/winken (deck), Mähne zuckt im Wind (loewe), Rad dreht (steuer), Laternen pendeln, Sonne sinkt (opt.sonne).


### O50 Syrup-Dorf und Küste

![syrup_kueste](../bilder/orte/syrup_kueste.jpg)

![syrup_kueste_2](../bilder/orte/syrup_kueste_2.jpg)

![syrup_kueste_3](../bilder/orte/syrup_kueste_3.jpg)

- **Datei:** `orte/syrup_kueste.js` (176 Zeilen)
- **Aufruf:** `import { baue } from '../orte/syrup_kueste.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `hennenFliehen`, `teil` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3300, hoehe: 2800, boden: 400, ton: [0xf8e6c0, 0.04]`
- **Ebenen (Nr. → Parallaxe):** 0→0,06 · 3→0,12 · 6→0,2 · 8→0,18 · 10→0,3 · 12→0,35 · 14→0,4 · 15→0,45 · 16→0,5 · 18→0,55 · 22→0,7 · 26→0,8 · 30→0,9 · 30→1,0 · 34→1,0 · 36→0,6 · 40→1,0 · 84→1,12 · 86→1,1
- **Baut auf:** `bau_ort.js`, `o2_hilf.js`, `lamb_deck.js`
- **Verwendet in Szenen:** E04, E05

Aus dem Kopf der Datei (wörtlich):

> syrup_kueste.js – Syrup-Dorf an der Küste (East Blue). Wiesengrün, weiße Häuser, graue Klippen, Meerblau, Vormittag.
> opt.teil: 'strasse' (Standard) Dorfstraße, die nach links bergab führt; Wäscheleinen, Hühner, Schafe, Dorfbewohner, Kayas Villa oben auf dem Hügel
> 'oben'    Dorf von oben gesehen (Dächer im Gefälle bis zur Bucht)
> 'strand'  Strandhang von unten: Sand, Felsen, kleine Bucht mit der Flying Lamb (lamb_deck.lammAussen) und Piratenschiff mit Klauen-Zeichen
> opt.hennenFliehen: Filmzeit, ab der die Hühner flattern (E04)
> Anker: mitte, strasse_oben, strasse_unten, villa, huehner, strand, bucht, lamb, kaya, hang, horizont
> Bewegung: Wäsche und Segel im Wind, Hühner picken/laufen, Schafe grasen, Brandung, Möwen, Wolken, Rauch, Dorfbewohner (tragen/fegen/gehen), Mühle.


### O51 Impel Down (alt)

![t3_gefaengnis](../bilder/orte/t3_gefaengnis.jpg)

- **Datei:** `orte/t3_gefaengnis.js` (66 Zeilen)
- **Aufruf:** `import { baue } from '../orte/t3_gefaengnis.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Maße / Bodenhöhe:** `breite: 3600, hoehe: 2600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 3→0,12 · 10→0,35 · 20→1,0 · 22→1,0 · 23→1,0 · 25→1,0 · 30→1,0 · 58→1,0
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> t3_gefaengnis.js – Impel Down (T3): dunkler Himmel, Meer, Wachtürme mit Suchlicht, Festungswand mit Eisentor (außen, x −1200…800),
> dahinter ein Gang mit Gittern, Fackeln, Ketten und grünem Giftnebel (innen, x 900…2300). boden = 400, Breite 3600.
> Anker: tor [540,400] (Mitte Tor), davor [100,400], gang_a [1100,400], gang_b [1700,400], zelle [2150,400]. mehr: torL/torR (Schicht-Gruppen, x verschieben = Tor öffnet).


### O52 Strand bei Nacht (alt)

![t3_insel](../bilder/orte/t3_insel.jpg)

- **Datei:** `orte/t3_insel.js` (38 Zeilen)
- **Aufruf:** `import { baue } from '../orte/t3_insel.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `aufgang` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2000, hoehe: 2600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 1→0,05 · 2→0,06 · 3→0,1 · 10→0,3 · 20→1,0 · 84→1,1
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> t3_insel.js – einsamer Strand (Amazon Lily, T3): Nachtmeer, Mond, Sterne, Palmen, Lagerfeuer-Glut; opt.aufgang = [t0, t1]: ein
> Morgenhimmel (orange Bänder) schiebt sich vom Horizont nach oben, die Sonne steigt. boden = 400. Anker: mitte, feuer [330,400], steh [760,400].


### O53 Rusukaina (alt)

![t3_rusukaina](../bilder/orte/t3_rusukaina.jpg)

- **Datei:** `orte/t3_rusukaina.js` (36 Zeilen)
- **Aufruf:** `import { baue } from '../orte/t3_rusukaina.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `nacht` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2400, hoehe: 2600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 3→0,1 · 10→0,3 · 11→0,3 · 20→0,6 · 30→1,0 · 31→1,0 · 84→1,1
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> t3_rusukaina.js – Insel Rusukaina (T3): roter Himmel, rauchender Vulkan mit Lava-Glut, Dschungel, Felsboden, Glutfunken. boden = 400.
> opt.nacht (0..1) dunkelt nicht ab; Anker: mitte, links [200,400], rechts [1500,400]. ort.zeichne(t) pro Bild.


### O54 Dressrosa Spielzeug-Platz (alt)

![t4_dressrosa](../bilder/orte/t4_dressrosa.jpg)

- **Datei:** `orte/t4_dressrosa.js` (104 Zeilen)
- **Aufruf:** `import { baue } from '../orte/t4_dressrosa.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `faeden` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2400, hoehe: 2800, boden: 420, y0: -300`
- **Ebenen (Nr. → Parallaxe):** 0→0,08 · 3→0,14 · 6→0,22 · 10→0,3 · 14→0,55 · 24→0,8 · 30→1,0 · 36→0,85 · 38→0,9 · 84→1,12 · 86→1,1
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> t4_dressrosa.js – Dressrosa (Spielzeug-Insel): bunte Häuser mit Rundfenstern, riesige Bauklötze mit Buchstaben, Spielzeugsoldat,
> Aufziehschlüssel auf dem Dach, Kolosseum in der Ferne, Ballons, rosa Marionettenfäden von oben, Pflasterplatz. (ruffygeboren01, T4)
> boden = 420.  Anker: mitte [540,420], links [220,420], rechts [860,420], kolosseum [1500,760], faeden [540,2300]
> Optionen: faeden: 1 (Standard) = Fäden von oben zu den Marionetten-Passanten im Hintergrund; zeit: 'tag' (Standard)
> Bewegt: Wolken, Vögel, Fäden schwingen, Marionetten-Passanten gehen ruckelig an Fäden, Ballons schweben, Fahnen wehen, Konfetti fällt, Schlüssel dreht sich.


### O55 Treppe und Grab

![treppe_grab](../bilder/orte/treppe_grab.jpg)

![treppe_grab_2](../bilder/orte/treppe_grab_2.jpg)

![treppe_grab_3](../bilder/orte/treppe_grab_3.jpg)

- **Datei:** `orte/treppe_grab.js` (166 Zeilen)
- **Aufruf:** `import { baue } from '../orte/treppe_grab.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `regen`, `teil` (grab) – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 2000, hoehe: 2600, boden: 300`
- **Ebenen (Nr. → Parallaxe):** 0→0,08 · 3→0,14 · 6→0,22 · 10→0,3 · 20→1,0 · 26→1,0 · 84→1,12 · 88→1,0
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> treppe_grab.js – zwei Orte: opt.teil = 'treppe' (steile Holztreppe im Dojo von unten, leer, Licht von oben)
> opt.teil = 'grab'   (Grabstein unter einem großen Baum auf dem Hügel; opt.regen = 1 für Regen)
> Anker treppe: treppe_unten, treppe_oben, mitte.   Anker grab: grab, vor_grab, baum, mitte
> Bewegung treppe: Staub tanzt im Lichtkegel, Lichtkegel atmet, Hängelampe pendelt, Tuch am Durchgang weht, Motte kreist am Licht.
> Bewegung grab: Wolken ziehen, Baumkrone und Gras wiegen, Blätter fallen, Blumen nicken, Räucherrauch steigt,
> Vögel fliegen (ohne Regen), Segelboot fährt fern; mit Regen: Regen fällt, Tropfen-Ringe auf dem Stein.


### O56 Trommel-Insel (Schnee)

![trommel_schnee](../bilder/orte/trommel_schnee.jpg)

![trommel_schnee_2](../bilder/orte/trommel_schnee_2.jpg)

![trommel_schnee_3](../bilder/orte/trommel_schnee_3.jpg)

- **Datei:** `orte/trommel_schnee.js` (155 Zeilen)
- **Aufruf:** `import { baue } from '../orte/trommel_schnee.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `teil` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3300, hoehe: 2800, boden: 400, ton: [0xc8d8f0, 0.08]`
- **Ebenen (Nr. → Parallaxe):** 0→0,06 · 3→0,12 · 4→0,15 · 6→0,2 · 8→0,18 · 10→0,25 · 12→0,32 · 16→0,5 · 18→0,6 · 20→0,6 · 22→0,7 · 24→0,75 · 26→0,8 · 30→1,0 · 34→1,0 · 35→1,0 · 36→1,0 · 37→1,0 · 88→1,2
- **Baut auf:** `bau_ort.js`, `o2_hilf.js`
- **Verwendet in Szenen:** F02

Aus dem Kopf der Datei (wörtlich):

> trommel_schnee.js – Drum-Königreich (Trommel-Berge). Weiß, Eisblau, dunkle Tannen, Schlossgrau, Fackel-Orange; Schneefall, bedeckt.
> opt.teil: 'berge' (Standard) Trommel-Berge weit: Gipfel in drei Tiefen, Tannenwald, kleines Dorf mit Fackelträgern fern, Schlossberg mit Burg ganz hinten
> 'tuer'   Tür von der Seite: Holzhaus im Schnee, Tür mit Klinke, Fenster mit Licht, Vordach mit Schneelast, Fackel, Holzstapel
> 'hof'    Schlosshof mit Mauer: Schlossmauer mit Zinnen, Tor, Fahne mit Kirschblüten-Totenkopf, Fackeln, Zinnen-Wachen
> Anker: mitte, tuer, mauer, tor, fackel, dorf, schloss, horizont, huegel
> Bewegung: Schneeflocken in 3 Tiefen, Fackelflammen flackern, Fahne weht, Atemwolken der Leute, Schnee rutscht periodisch vom Dach, Rauch, Wolken ziehen, Krähen,
> Fackelträger ziehen fern über den Hang, Tannen wiegen.


### O57 Unterwasser mit Wrack

![unterwasser](../bilder/orte/unterwasser.jpg)

![unterwasser_2](../bilder/orte/unterwasser_2.jpg)

- **Datei:** `orte/unterwasser.js` (130 Zeilen)
- **Aufruf:** `import { baue } from '../orte/unterwasser.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Bodenhöhe:** 300
- **Baut auf:** `bau_ort2.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> unterwasser.js – tiefblaues Meer, Lichtstrahlen von oben, Luftblasen, Fischschwärme, große Piraten-Galeone schräg im Bild.
> ort.schnitt(k) 0…1 teilt die Galeone sauber in zwei Hälften, die auseinander sinken (Schnittflächen + Blasen entlang des Schnitts).
> Bewegt: Lichtstrahlen schwenken, Wasseroberfläche glitzert, 3 Fischschwärme, Wal in der Ferne, Blasen (klein + groß),
> Seegras und Tang wiegen sich, Schwebeteilchen treiben, Galeone schaukelt leicht, Flagge und Wimpel wehen in der Strömung.


### O58 Wano

![wano](../bilder/orte/wano.jpg)

![wano_2](../bilder/orte/wano_2.jpg)

![wano_3](../bilder/orte/wano_3.jpg)

![wano_4](../bilder/orte/wano_4.jpg)

- **Datei:** `orte/wano.js` (276 Zeilen)
- **Aufruf:** `import { baue } from '../orte/wano.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `teil`, `zeit` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3400, hoehe: 3000, boden: 420`
- **Ebenen (Nr. → Parallaxe):** 0→0,04 · 1→0,05 · 3→0,1 · 4→0,12 · 10→0,25 · 10→0,3 · 11→0,32 · 14→0,4 · 16→0,5 · 16→0,55 · 18→0,5 · 20→0,6 · 24→0,8 · 26→0,8 · 30→1,0 · 32→1,0 · 33→0,97 · 34→1,0 · 36→0,95 · 36→1,0 · 37→1,0 · 38→1,0 · 40→0,85 · 40→0,9 · 42→1,0 · 44→1,0 …
- **Baut auf:** `bau_ort.js`, `o4_bau.js`
- **Verwendet in Szenen:** O01, O02, O10, O11

Aus dem Kopf der Datei (wörtlich):

> wano.js – Wano (O01, O02, O10, O11): Kirschrosa, Lackrot, Holz, Tuschegrau. Neu gebaut, boden = 420, 3400 breit, Ruffy-Maßstab 0,45 (≈ 720 px).
> opt.teil: 'dorf' (Standard) | 'steinbruch' | 'hauptstadt' | 'dach'      opt.zeit: 'tag' (Standard) | 'abend' | 'nacht' (Fest-Nacht, Laternen glühen) | 'morgen'
> dorf       : weit die rote Bogenbrücke über den Fluss, Reisfelder, Kirschbäume, Berg mit Dunst, Holzhäuser mit Noren (Stoffvorhang mit gesticktem Markenzeichen, weht), Händler, Samurai.
> Anker: mitte, links, rechts, noren [-260,420] (Laden mit Noren), bruecke [1500,420] (Fuß der Brücke) / brueckeOben [1500,830] (Scheitel), fluss [1500,300], markt [900,420]
> steinbruch : graue Felsterrassen (mehrere Ebenen), Gefangene schleppen Steine, Loren auf Gleisen, Wachturm mit schwenkendem Lichtkegel, Zaun, Staub.
> Anker: mitte, turm [1900,420], grube [400,420], rand [-300,1100] (obere Terrasse).
> hauptstadt : Fest-Straße mit Menge (3 Tiefen), Laternenschnüre, Fackeln, steigende Laternen, Bühne (anker buehne [540,560] oben), Burg (Orochi) auf dem Hügel (anker burg).
> dach       : Dachfläche eines Holzhauses am Morgen, Ziegelreihen, Giebel, Schornstein mit Rauch, Nachbardächer, Katze, Vögel, Morgensonne. Anker: dachmitte [540,420], first [540,460], rand [1300,420].
> Bewegung je Ansicht ≥ 4: Kirschblüten fallen, Wasser wellt, Noren/Fahnen wehen, Laternen schwingen und steigen, Leute gehen, Rauch steigt, Vögel, Wolken, Lichtkegel schwenkt, Loren rollen, Fackeln flackern.


### O59 Water Seven

![wasserstadt](../bilder/orte/wasserstadt.jpg)

![wasserstadt_2](../bilder/orte/wasserstadt_2.jpg)

![wasserstadt_3](../bilder/orte/wasserstadt_3.jpg)

![wasserstadt_4](../bilder/orte/wasserstadt_4.jpg)

- **Datei:** `orte/wasserstadt.js` (234 Zeilen)
- **Aufruf:** `import { baue } from '../orte/wasserstadt.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `teil`, `torAuf` (string), `zeit` – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3400, hoehe: 2600, boden: 400, ton: nacht ? [0x1c2a5c, 0.4] : morgen ? [0xffe0a8, 0.09] : null`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 3→0,12 · 10→0,25 · 14→0,4 · 18→0,9 · 20→0,7 · 22→1,0 · 24→1,0 · 25→0,9 · 26→1,0 · 27→1,0 · 28→1,0 · 30→1,0 · 32→1,0 · 34→1,0 · 36→1,0 · 40→0,8 · 86→1,1 · 88→1,05
- **Baut auf:** `bau_ort.js`, `o3_helfer.js`
- **Verwendet in Szenen:** G01, G02, G09

Aus dem Kopf der Datei (wörtlich):

> wasserstadt.js – Water Seven (ruffyleben01, o3): Stadt auf Kanälen, Sandsteinhäuser, rote Kräne, Werft. boden = 400.
> opt.zeit: tag | nacht | morgen (Standard je teil).   opt.teil: dock | kap | gasse | halle
> dock  – Trockendock tagsüber: Schiffsrumpf auf Stützen mit Riss im Kiel und geflickten Blechen, Gerüst, Kran, Werftarbeiter. Anker: kiel, riss, huelle_bug, hammer, kai
> kap   – Kap bei Nacht (Wind): Straße am Klippenrand, Laternen, Mond, Schiff vor dem Kap. Anker: kante, laterne, schiff, mitte
> gasse – Gasse am Kanal, Nacht, Wind, steigende Wellen: Steinbrücke (Deck y 640), ferne Brücke, beleuchtete Fenster, Wäsche, Zug-Lichter. Anker: bruecke_mitte, bruecke_fern, fenster, bruecke_links/rechts
> halle – Werft-Halle am Kap, sonniger Morgen: Hallentor frontal (Doppeltor, Markenzeichen „ani.verse · Dock 22“ aufgemalt, teilt sich mit dem Tor),
> Kai, Slip ins Wasser. opt.torAuf = [t0, t1]: Tor fährt auf. Anker: tor, tor_mitte, kai, slip_oben, wasser
> Bewegt (je Ansicht ≥ 4): Kanalwasser, Wolken, Möwen, Kräne schwenken, Werftarbeiter, Laternen/Flackern, Wäsche, Rauch, Wind-Laub, Boote, Zug.


### O60 Gerader Feldweg

![weg_gerade](../bilder/orte/weg_gerade.jpg)

- **Datei:** `orte/weg_gerade.js` (99 Zeilen)
- **Aufruf:** `import { baue } from '../orte/weg_gerade.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Maße / Bodenhöhe:** `breite: 2000, hoehe: 2600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,08 · 3→0,14 · 6→0,22 · 10→0,3 · 30→1,0 · 84→1,12
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> weg_gerade.js – schnurgerader Feldweg bis zum Horizont (Fluchtpunkt), Wegweiser mit Pfeil, Zäune, Felder.
> Anker: weg_start, weg_mitte, weg_ende (Fluchtpunkt), wegweiser, links, rechts
> Bewegung: Wolken ziehen, Vögel fliegen, Windmühle dreht, Getreide und Gras wiegen, Staub weht über den Weg,
> Bauer geht fern am Feldrand, Vogel wippt auf dem Wegweiser, Blütenblätter treiben, Fähnchen am Wegweiser flattert.


### O61 Wiese bei Nacht

![wiese_nacht](../bilder/orte/wiese_nacht.jpg)

- **Datei:** `orte/wiese_nacht.js` (61 Zeilen)
- **Aufruf:** `import { baue } from '../orte/wiese_nacht.js';` → `legeOrt(b, baue, opt)`
- **Optionen:** keine
- **Maße / Bodenhöhe:** `breite: 2000, hoehe: 2600, boden: 400`
- **Ebenen (Nr. → Parallaxe):** 0→0,05 · 3→0,1 · 5→0,2 · 10→0,3 · 20→0,6 · 30→1,0 · 45→1,0 · 84→1,12
- **Baut auf:** `bau_ort.js`
- **Verwendet in Szenen:** im Film ruffyleben01 nicht verwendet

Aus dem Kopf der Datei (wörtlich):

> wiese_nacht.js – Hügelwiese bei Nacht: großer Mond, Sterne, hohes Gras, Glühwürmchen, fernes Dojo mit einem Licht.
> Anker: mitte, links, rechts, mond, dojo
> Bewegung: Wolkenschleier ziehen am Mond vorbei, Sterne funkeln, Glühwürmchen schweben und pulsieren, hohes Gras und
> Büschel wiegen deutlich, Baum wiegt, Dojo-Licht flackert, Rauch steigt vom Dojo, Pusteblumen-Samen treiben, Nachtvogel fliegt.


### O62 Skypia (Wolkeninsel)

![wolkeninsel](../bilder/orte/wolkeninsel.jpg)

![wolkeninsel_2](../bilder/orte/wolkeninsel_2.jpg)

![wolkeninsel_3](../bilder/orte/wolkeninsel_3.jpg)

- **Datei:** `orte/wolkeninsel.js` (162 Zeilen)
- **Aufruf:** `import { baue } from '../orte/wolkeninsel.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `baumAsche`, `blitze`, `teil`, `wetter` (gewitter) – Bedeutung siehe Kopf der Datei
- **Maße / Bodenhöhe:** `breite: 3300, hoehe: 2800, boden: 400, ton: gew ? [0x4a5a80, 0.1] : [0xd8ecff, 0.05]`
- **Ebenen (Nr. → Parallaxe):** 0→0,06 · 2→0,1 · 3→0,1 · 6→0,2 · 8→0,25 · 12→0,4 · 14→0,4 · 16→0,55 · 18→0,6 · 24→0,8 · 26→0,82 · 26→0,85 · 28→0,9 · 30→1,0 · 32→1,0 · 34→1,0 · 36→1,0 · 40→0,9
- **Baut auf:** `bau_ort.js`, `o2_hilf.js`
- **Verwendet in Szenen:** F07, F08

Aus dem Kopf der Datei (wörtlich):

> wolkeninsel.js – Skypiea: weißes Wolkenmeer, Himmelblau, Gold (Arche, Glocke), Rankengrün.
> opt.teil: 'meer'  (Standard) Wolkenmeer weit: Wolkenstrände in 3 Tiefen, Insel mit Ranke, goldene Glocke fern, Himmelsvögel
> 'enel'  Enels Wolke von unten gesehen (Untersicht): dicke Wolkenbank mit Trommelring-Halterung, darunter blauer Himmel, Ranke hängt herab
> 'arche' Deck der goldenen Arche von der Seite: Planken, Reling, Mast, Propeller, Wolken ziehen, Funken
> opt.wetter 'hell' (Standard) | 'gewitter' (dunkle Wolken, Wetterleuchten); opt.blitze = Filmzeiten [t1, t2, …] als Zahl-Kette "3;5;7" oder eine Zahl:
> Blitz = dünner Strich (heller Kern, schwacher Schein, nie Vollbild-Blitz) von oben links nach unten, Dauer 0,35 s.
> opt.baumAsche = Zeit, ab der der Baum (Teil 'meer') zu Asche zerfällt (Standard 1e9 = nie).
> Anker: mitte, wolke_enel, ast, baum, glocke, arche_deck, ranke, horizont
> Bewegung: Wolken wogen in 3 Tiefen (links/rechts + auf/ab), Himmelsvögel kreisen, Ranke wiegt, Bewohner (kleine Engel) fliehen, Wetterleuchten,
> Propeller der Arche drehen, Arche schaukelt, Funken steigen, Flaggen wehen, Glocke pendelt.


### O63 Alabasta (Wüste)

![wueste](../bilder/orte/wueste.jpg)

![wueste_2](../bilder/orte/wueste_2.jpg)

![wueste_3](../bilder/orte/wueste_3.jpg)

![wueste_4](../bilder/orte/wueste_4.jpg)

- **Datei:** `orte/wueste.js` (137 Zeilen)
- **Aufruf:** `import { baue } from '../orte/wueste.js';` → `legeOrt(b, baue, opt)`
- **Optionen (`opt.…`):** `teil` – Bedeutung siehe Kopf der Datei
- **Bodenhöhe:** 380
- **Baut auf:** `bau_ort2.js`, `wueste_teile.js`
- **Verwendet in Szenen:** F03, F04, F05, P03

Aus dem Kopf der Datei (wörtlich):

> wueste.js – Alabasta: Dünen in Schichten, ferner Palast mit Kuppeln, Sonne, Hitzeflimmern, Sandverwehungen, Ruinen-Säulen.
> Bewegt: Sonnenkranz, Flimmer-Bänder, wehender Sand (Schleier + Streifen), Karawane auf dem Dünenkamm, Fahnen am Palast,
> Palmwedel, kreisende Vögel.


## Ort-Baukästen (Hilfsdateien, kein eigener Ort)

| Datei | Zweck (Kopf) | Exporte |
|---|---|---|
| `orte/bau_ort.js` | bau_ort.js – gemeinsame Helfer für flache 2D-Orte (Comic-Stil 3, passend zu den Figuren aus flach2d). Grundidee: Ein Ort besteht aus wenigen Schichten (THREE.Group, renderOrder = Ebene). In jeder Schicht malt ein | mische, zufall, himmel, wolke, klumpen, berge, huegel, grasKante, bueschel, blattForm, bambus, baum, ziegeldach, hausJP, wellen, fass, kiste, stein, blume, schattenEllipse, fahne, schrift, wolkenZug, voegel, rauch, treiben, staub, gluehwuermchen, regen, sterne |
| `orte/bau_ort2.js` | bau_ort2.js – Helfer für flache 2D-Orte (Agent Orte 2), Stil 3 Comic passend zu den Figuren. Idee: Eine "Zeichnung" sammelt beliebig viele farbige Vielecke in Malreihenfolge und wird EIN Mesh | ortMaterial, halb, schicht, himmel, gelaende, wolke, nebelBand, kahlerBaum, kreuz, fels, grasKante, flammenForm, ziffern, sterne, fugen, statist, LICHT, TAU, zuf, wuerfel, mische, klemme, weich, bruch, mixHex, dunkel, hell, rechteck, dreh, XA, flacker |
| `orte/o1_schiff.js` | o1_schiff.js – die Red Force (Shanks' Schiff) als Zeichenbausteine für ruffyleben01: Drachenkopf am Bug, Rumpf von der Seite (Außenansicht im Hafen), Flagge. Dunkles Holzbraun, Segel-Creme, Rot (Drachenkopf, Flagge), Meer-Türkis. Wird von redforce_deck.js und fuschia_hafen.js (opt.schiff) benutzt. | drachenKopf, flagge, redForceRumpf, FARBE |
| `orte/o1_teile.js` | o1_teile.js – gemeinsame Bauteile der Orte von Agent o1 (ruffyleben01): Hintergrund-Leute mit Rolle und Ziel, Giebelhaus, Windmühle (Flügel drehen), Segelboot, Planken, Steg-Pfähle. Alles im Maler-Muster von bau_ort.js (Kontur, Comic-Schatten). | mann, giebelhaus, muehle, segelboot, planken, seil, poller, lichtkegel |
| `orte/o1b_meer_teile.js` | o1b_meer_teile.js – Zusätze zu meer.js (ruffyleben01, Agent o1b): Hafenstadt am Horizont (Goa), Strudel, Wassersäule, Rauch-Insel (vor der Justizinsel), Fontäne, Ruderboot, Glitzern; dazu die zwei eigenen Ansichten Unterwasser (zeit 'unter') und von oben (sicht 'oben'). Alles nur aus t gerechnet. | meerExtras, baueUnter, baueOben |
| `orte/o2_hilf.js` | o2_hilf.js – gemeinsame Bausteine für die Orte von Agent o2 (orange_stadt, syrup_kueste, baratie, kokos_arlongpark, trommel_schnee, wueste (neue Teile), lamb_deck, wolkeninsel). Alles malt über bau_ort.js (Maler) und bewegt sich nur aus t. | uneben, giebelHaus, zelt, wimpelKette, windrad, fackel, laterne, flocken, tanne, schaf, huhn, leute, wehen, pflaster, kontakt, mod, TAUBE |
| `orte/o3_archipel_teile.js` | o3_archipel_teile.js – Teile "auktion" und "ufer" des Orts archipel.js (Sabaody). Gleiche Rückgabe wie die anderen Orte (bau_ort.js-System). auktion – Auktionssaal (innen): Empore, Bühne mit Vorhang, Treppe, Sitzreihen mit Publikum, Kronleuchter, hohe Fenster mit Seifenblasen davor. Anker: bruehne, buehne_mitte, treppe, sitz, fe | baueTeil |
| `orte/o3_helfer.js` | o3_helfer.js – gemeinsame Bausteine für die Orte von Agent o3 (wasserstadt, justizinsel, fraueninsel, gefaengnis, marineford, Ergänzungen in geisterschiff/archipel). Alles im Muster von bau_ort.js (Ort → Schicht → Maler), alles nur aus t. | laufband, nebel, laterne, fackel, suchlicht, wasserfall, blasen, fledermaeuse, glanzpunkte, asche, stadthaus, kran, waescheleine, boot, schiffSilhouette, leute |
| `orte/o4_bau.js` | o4_bau.js – gemeinsame Helfer für die Orte von Agent o4 (rusukaina, fischmenscheninsel, dressrosa, kuchen_insel, wano, onigashima, sunny_deck). Baut auf bau_ort.js (Ort/Maler) auf. Neu: weiches Ein-/Ausblenden einzelner Schichten (nur aus t), Schneeflocken, Fische, Blasen, | blendMat, schleier, bildSchleier, flocken, fische, blasen, lichtStrahlen, leute, mod, k01, sm |
| `orte/wueste_teile.js` | wueste_teile.js – neue Teile des Ortes wueste.js (Alabasta): 'sturm', 'stadt', 'gruft', 'oase'. (Teil 'duene' = alter Code in wueste.js.) Aufruf über wueste.js: baue(b, { teil: 'stadt' }) → hier baueTeil(b, opt). Alles mit bau_ort.js (gleiche Zeichenweise wie die anderen Orte). | baueTeil |


# Anhang A – Szenen-Schlüssel (Film ruffyleben01)

Abschnitte A–P, 204 Sätze. Jede Szene mit ihren Sätzen:

| Abschnitt | Datei | Szenen (Sätze) |
|---|---|---|
| A | szenen/abschnitt_A.js | A01 (1–2) · A02 (3–4) · A03 (5–6) · A04 (7) · A04b (8) · A05 (9–11) |
| B | szenen/abschnitt_B.js | B01 (12–14) · B02 (15–17) · B03 (18–20) · B04 (21–22) · B05 (23–25) · B06 (26–27) · B07 (28–30) · B08 (31) |
| C | szenen/abschnitt_C.js | C01 (32–34) · C02 (35–36) · C03 (37) · C04 (38–40) · C05 (41–42) · C06 (43) · C07 (44) |
| D | szenen/abschnitt_D.js | D01 (45–46) · D02 (47) · D03 (48–50) · D04 (51) |
| E | szenen/abschnitt_E.js | E01 (52) · E02 (53) · E03 (54–55) · E04 (56–57) · E05 (58) · E06 (59–60) · E07 (61) · E08 (62–63) · E09 (64–65) · E10 (66–67) · E11 (68) |
| F | szenen/abschnitt_F.js | F01 (69) · F02 (70–72) · F03 (73–74) · F04 (75–77) · F05 (78–79) · F05b (80) · F06 (81) · F07 (82–83) · F08 (84–85) |
| G | szenen/abschnitt_G.js | G01 (86–87) · G02 (88) · G03 (89–90) · G04 (91–93) · G05 (94–95) · G06 (96–97) · G07 (98–99) · G08 (100) · G09 (101) |
| H | szenen/abschnitt_H.js | H01 (102–103) · H02 (104–105) · H03 (106–109) · H04 (110) · H04b (111) |
| I | szenen/abschnitt_I.js | I01 (112–113) · I02 (114) · I03 (115–116) · I04 (117) · I05 (118–119) |
| J | szenen/abschnitt_J.js | J01 (120–121) · J02 (122–123) · J03 (124–125) · J04 (126) · J05 (127) · J06 (128) · J07 (129–131) · J08 (132–134) · J09 (135–136) · J10 (137) · J11 (138–139) · J12 (140–142) |
| K | szenen/abschnitt_K.js | K01 (143–145) · K02 (146–147) · K03 (148–149) |
| L | szenen/abschnitt_L.js | L01 (150) · L02 (151–152) · L03 (153) |
| M | szenen/abschnitt_M.js | M01 (154–156) · M02 (157) · M03 (158–160) · M04 (161) · M05 (162–163) · M06 (164–165) |
| N | szenen/abschnitt_N.js | N01 (166–167) · N02 (168) · N02b (169–170) · N03 (171) · N04 (172–173) · N05 (174) |
| O1 | szenen/abschnitt_O1.js | O01 (175–176) · O02 (177) · O03 (178) · O04 (179–180) · O05 (181–182) |
| O2 | szenen/abschnitt_O2.js | O06 (183–185) · O07 (186–188) · O08 (189–190) · O09 (191–192) · O10 (193–194) · O11 (195–196) |
| P | szenen/abschnitt_P.js | P01 (197–199) · P02 (200–202) · P03 (203) · P04 (204) |


# Anhang B – Stimmen je Figur

Aus `ton/stimmen.md` (Stand 24.12.2026). Dienst: ElevenLabs, Modell überall `eleven_v4` (mit Gefühls-Tags wie `[excited]`). Zugangsdaten stehen nicht in diesem Paket.

| Figur | Sätze im Skript | Stimme (Name) | voice_id | Modell | Status |
|---|---|---|---|---|---|
| Erzähler | 186 Sätze | KonradKlar – Deep, Warm and Storytelling | `NlRO8ABjJNJNYaRaLiPJ` | eleven_v4 | vorhanden (Pflicht) |
| Ruffy (Kind 7, 17 und 19) | 3, 30, 40 (Kind); 67, 72, 94, 117, 141, 170 | Andy | `hiRIE2rUsBxDiYaYgOk2` | eleven_v4 | vorhanden; Kind mit Tag `[shouting, cheerful]` |
| Zoro | 108 | Marek | `VatflTWtrbEh3nBzvwpy` | eleven_v4 | vorhanden |
| Robin | 95 | Platzhalter „Skittle Bee“ (ist schon Kuina) | `xLCJR8xcZX2YjImGFyGw` | eleven_v4 | eigene Stimme fehlt |
| Shanks | 29 | – | fehlt | eleven_v4 | fehlt |
| Ace (Kind und 20) | 42, 44 (Kind); 133 | – | fehlt | eleven_v4 | fehlt (eine oder zwei Stimmen, offen; nicht Marek) |
| Nami | 65 | – | fehlt | eleven_v4 | fehlt |
| Jinbe | 139 | – | fehlt | eleven_v4 | fehlt |
| Sabo | 160 | – | fehlt | eleven_v4 | fehlt |
| Sanji (spricht im Skript nicht) | – | Mackel | `VJ6RlQD1le620taxztQk` | eleven_v4 | vorhanden, falls nötig |

Vorschläge für die fehlenden Stimmen (bei Ali schon in anderen Videos im Einsatz, noch nicht angehört – Auswahl nur durch Anhören):

| Figur | Vorschlag | voice_id |
|---|---|---|
| Shanks (ruhig, warm) | Patrick – Calm | `DXnPgGs5huxMEWkm71e9` |
| Shanks (Alternative) | Florian – Direct and Assured | `9v1srkyhLnnvaPTvSZ4z` |
| Ace (rau) | Torsten – Emotional | `iCEMyUhOwgAy0egMANye` |
| Ace oder Sabo | Maxim | `izKWYwiRyBX2nsywCqjy` |
| Sabo (hell) | Erik Johannsen | `Fftx7E5hQ0N8c7dfdNpd` |
| Jinbe (tief) | Willy Lübke – Rough & Bold | `U2swAVvmpE98PJAkPUMP` |
| Nami | Agent Irene | `nGISSznGHAgSTKaMXEPO` |
| Nami (Alternative) | Lucy Fennek | `egBwWoDtXGCSMgwiS3vn` |
| Robin | Clara West – Documentary & Journalism | `p3PXBllUMbQE3CpehWbA` |
| Robin (Alternative) | Laura Mondschein | `yL6cMfg79EwETG98xIR2` |

Regel: Erst mit der kostenlosen lokalen Stimme testen, dann je Zeile genau eine ElevenLabs-Aufnahme. Jede Probeaufnahme kostet Credits.


# Anhang C – Was ohne Bild blieb

- 11 kleine Zeichen-Helfer aus hilf_brueder_plus.js (rohrEisen, schale, flasche, strahl, stumpf, zettel, schelle, kette, flamme, boot, flagge)
- 10 Ort-Baukästen und die Helfer-Dateien (reiner Code)


# Anhang D – Dateien ohne eigenen Eintrag

Diese Dateien liegen im Paket, haben aber oben keinen eigenen Eintrag. Für neue Figuren gilt der Stand „Tusche Plus“ (`*_plus.js`).

| Datei | Inhalt | Wofür |
|---|---|---|
| `flach2d/figur_muster.js` | `erstelleMuster` – Musterfigur (Junge im grünen Pulli) | Lehrbeispiel für neue Figuren, erklärt in Heft 01. Probe: `muster/` |
| `flach2d/welt_hafen.js` | Klasse `Hafenstadt` – kleine Hafen-Welt | Lehrbeispiel für eine Welt, läuft im Muster-Film `muster/film.js` |
| `flach2d/tusche_plus.js`, `tusche2d.js`, `form2d.js`, `stile.js` | die Zeichner | erklärt in Heft 01 |
| `flach2d/bau2d.js`, `probebild.js` | alter Zeichner (Stil 3 Comic) und alte Probe-Bühne | nur für die alten Figuren unten |
| `flach2d/figur_ruffy.js` | `erstelleRuffy` – Ruffy im Stil 3 Tusche (23.12.) | alter Stand, Vorlage für `figur_ruffy_plus.js`. Nicht für neue Filme |
| `flach2d/figur_schwertkaempfer.js` | `erstelleSchwertkaempfer` – Zoro im Stil 3 Comic (final_v1) | alter Stand. Nicht für neue Filme |
| `flach2d/figur_koch.js` | `erstelleSanji` – Sanji im Stil 3 Comic | alter Stand. Nicht für neue Filme |
| `flach2d/figur_piraten.js` | `erstelleFlammen` (Feuer-Pirat), `erstelleKoloss` (riesiger Kapitän) im Stil 3 Comic | alter Stand. Nicht für neue Filme |
| `ruffyleben01/figuren/besetzung.js`, `person.js`, `zusatz.js`, `schwerter.js`, `sonder_hilfe.js`, `t2_werk.js` | alte Besetzung: 38 einfache Nebenfiguren (z. B. `dorf_a`, `dorf_b`, `marine_a`, `marine_b`, `koch_a`, `koch_b`, `schueler_a`–`c`, `rika`) | nur als kleine Leute im Hintergrund: `hintergrundLeute(b, [{ name: 'dorf_a', … }])` aus `szenen/hilf_plus.js`, `statist()` aus `orte/bau_ort2.js`. Nie als Hauptfigur |
