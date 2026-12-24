# Engine-Meldungen der Chats (nach dem Workflow einarbeiten)
Tiere (18:10):
- welt innen: Decke/Balken bis zv=3.4 vor Ursprung verschatten/schneiden -> Option decke:false
- Anleitung: eigene Flächen vor der Kamera (HUD) brauchen layers.set(1), sonst unscharf
- b.himmel nebel .03–.05 aus v1 in v2 viel zu dicht
- outfit forscher: Kittel nah wie grauer Filz, harte Nahtlinien
- regenwald/wald fest nach -z; Helfer ort() in videos/01-wombat/tier.js übernehmen
Tiere (18:21, 049aff5): 01–04 Feinschliff fertig, wartet auf "Engine final". b.glas überstrahlt bei schrägem Blick mit Sonne von Kameraseite.
Zapfpistole/Spinne (18:24):
- welt/fahrzeuge.js: hintere Dachsäule kompakt/limousine zackig durchlöchert
- haare.js: Scheitel bei "Lukas" harter weißer Strich
- render.mjs: Syntaxfehler in szene.js nur "FEHLER" ohne Text, 45 s Zeitüberlauf
- natur.js gras: "max" wirkt kaum, erst "dichte"
Körper (18:26, 0dca7d6): 06–09 auf v2, wartet auf "Engine final"
1 hautMat ignoriert vertexColors; braucht ruhe/maskeA/maskeB (v2Haut in videos/06-finger/hand.js) -> V2_ANDOCKEN
2 Raycast auf m.gesicht falsch (GPU-Skinning)
3 Haaransatz wellen/lang nah kahl, ausgefranst; flechtzopf/zopf vorn Stachelhaar (Mirela)
4 Hemd/Kittel Kragen/Manschetten zerfetzt, klaffen; Pullover ohne rein im Sitzen wie Body; Gürtel steht ab; Bluse dunkle Punkte
5 mimik weinen: Augen fast zu; Tränen nah weiß flächig
6 welt.kueche: Hängelampe trotz tisch:false auf Kopfhöhe
7 leucht() überstrahlt helle Farben
8 gestik knien ohne Vorbeugen
9 WICHTIG: m.schau(b.cam.position) vor b.kamera() liest Kamera des vorigen Bildes -> reihenfolgeabhängig (mehrere Arbeiter!)
10 render.mjs Syntaxfehler in Hilfsmodul nur Timeout
Rüstung/Säge (18:28): 24, 25 Szenen fertig, wartet auf "Engine final"
1 handwerker T-Shirt-Ärmelsäume ausgefranst; landwirt/holzfaeller Manschetten klappen zackig auf
2 mimik schock/angst/sprachlos: Zunge zu hell/zwischen Lippen, Zahn sticht bei gesenktem Kopf heraus; zufrieden/erleichtert schließen Augen ganz
3 scheitel von oben harter heller Strich (auch Lukas)
4 haut.js uPoren im Makro schuppig
5 mensch.js:303 material.userData.auge ungeprüft -> Absturz bei Materialtausch
6 b.studio() Boden fest y=0
7 Umgebung park/lobby färbt Metall grünlich
8 schlichte historische Hose + Lederstiefel fehlen (Bausteine in videos/24-ruestung/leute.js, pferd.js)
9 ANLEITUNG stoff(): gusseisen/metall/holz groß aufgelegt wirken falsch
QA 25: Blattunterkante im Untertitelband (Hook, geteiltes Bild)
Naht/Splitter (18:30): 21, 22 Szenen fertig, wartet auf "Engine final"
- mensch.js hand(): Ziele 3–10 cm außer Reichweite beim Beugen/Sitzen, Schulter geht zu wenig mit
- haare: wellen/seitlang strähnig, zopf vorn wie Kurzhaar, dunkle Flecken bei blondem Langhaar
- Hemdmanschette schneidet, Schulternaht ausgefranst, shorts stechen am Hemdsaum durch; T-Shirt Frau: Brust anatomisch abgezeichnet -> glätten
- dunkle Querbänder an Fingern
- nachbild.js AO/Kontakt: schwarze Säume um durchsichtige Netze
- film.html: letztes Wort des vorigen Satzes noch im ersten Bild der neuen Szene
Geschichte (18:31, 71413ec): 16–19 auf v2, wartet auf "Engine final" (Commit nennen; prüft dann alle Bögen neu)
1 Kragen/Revers fransen nah: sakko, anzug, gehrock, zweireiher über rolli, parka (19@32.6, 16@17.3, 17@36.7)
2 arbeitsjacke Leder Manschetten reißen auf (17@23.0)
3 sakko: Weste sticht durch Revers (19@28.9), Schultern beulen bei achselzucken (19@33.3)
4 rolli heller Rand am Kragen (17@34.2)
5 schiffchen: Kopfhaut sticht durch (Finn), kurzes blondes Haar unter Mütze, Rosalie wellen
6 dame1919: Rock sticht beim Rennen durch Mantel
7 gummistiefel Option sohle wirkungslos
8 Tomasz Koteletten wie Fleck
9 umarmen abstand .4 Köpfe durchdringen sich
10 klassenzimmer alt: moderne Bilder; handkarren Autoreifen; strasse1900 deutsche Schilder
11 hand() 3–8 cm außer Reichweite
12 stimmung setzt automatisch Look, "dunkel" stumpf
Fehlt: Matrosenkragen, Feuerwehrhelm 1919
Bonbons/Aschenbecher (18:32): 29, 30 Szenen fertig, wartet auf "Engine final"
- requisiten stuhl{art:'buero'} stürzt ohne polster ab
- natur himmelswelt Kugel r=300 schneidet weite Landschaft ab
- effekte spritzer: Fäden/Gischt immer weiß
- outfit kabine: Bluse/Halstuch durch Jacke; Handschuh+Parka: Ärmel durch Handschuh; Hemd rein:true schaut im Sitzen unter Weste vor
- mimikFolge übernimmt lid nicht
- pullover Grobstrick Moiré
- Glanzpunkte Stirn (Mateo), kahle Stelle Noor
- wort-Suche per Enthält statt Wortanfang ("er" trifft "Sommer")
FAKT 30: FAA-Vorschlag 2026-12922 (Aschenbecherpflicht) vor Veröffentlichung prüfen
Rüstung/Säge (18:33): Feinrunde 24, 25 fertig. Engine: b.rauch unter y=0 unsichtbar ohne b.effektBoden(null); hautMat bumpMap/bumpScale wirkungslos; landwirt Hosenträger ausgefranst.
Gefäße/Biene (18:36, dc1177b): 23, 26 Szenen fertig
- Ärmelkanten fransen bei gehobenem Arm (sommer, kleid, tanktop), polo klafft
- laborkittel: weite Ärmel, Kragen ausgefranst, dunkle Linien am gestreckten Arm, helle Fäden am Rücken
- langlocken Zickzack am Ansatz; wellen/seitlang wirken nass; naturlang Lücken oben
- teile.gesicht Halsrand ausgefranst bei durchsichtigem Körper
- planet erde: erfundene Kontinente (23 hat eigene Küstenlinien, übernehmen; auch für 37-nacht)
- Anleitung: b.studio Boden y=0; b.kamera() gibt nichts zurück; b.cam.position vor b.kamera() = voriges Bild
- ton: kein Summen
Zapfpistole (18:37): 27, 28 nachgebessert. 28: letzte 0,4 s absichtlich schwarz (Schleife prüfen!), erstes Bild unten leer
Technik (18:37): 10, 12, 13, 14 auf v2, wartet auf "Engine final"
- effekte teilchen(eltern): Lage des Elternobjekts ignoriert
- buehne quader: lange Quader mit kleiner Rundung blitzen (ab Länge/Rundung > 60 BoxGeometry)
- 10 benutzt b._wisch, b._auf direkt -> nicht umbenennen, sonst Technik-Chat Bescheid geben (auch bei schlafhemd, Knochen brust/bauch/huefte)
- stoffe glasMaterial envMapIntensity wirkungslos, milchig; sichtbeton meter:true wie Dielen; metall .9 schwarze Flecken; altholz nah dunkel; zement = Fliesenmuster
- nachbild: hinter durchsichtigen Flächen bleibt Hintergrund scharf
- schau(): Iris verschwindet im Profil; zufrieden/erleichtert Augen ganz zu
- haare: Scheitel heller Strich (34, Lukas), Flecken/Fransen Ansatz kurz/tolle/scheitel; dreitage harte Kante
- Pulloverkragen gezackt; schlafhemd Achselfleck; Wunsch Tunika
- welt: flugzeugkabine/flugfenster Himmel gemalt; schlossbeschlag Klinke achteckig; auto Kanten flimmern
