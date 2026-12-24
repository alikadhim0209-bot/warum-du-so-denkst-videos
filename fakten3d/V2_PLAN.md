# Engine v2: Bauplan

Auftrag des Nutzers: Figuren viel besser, professioneller, hochwertiger; Welt hochwertiger und krasser; Figuren mit Skelett, Gestik, Mimik; 50–60 verschiedene Gesichter, Mimiken und Gesten.
Zielbild: moderner, stilisiert-realistischer 3D-Kurzfilm-Look (Blender-/Cinematic-Niveau, eigenständig): echte Anatomie, kleine, natürliche, lebendige Augen, weiche Haut, richtiger Stoff mit Falten, filmisches Licht. KEINE Wachsfigur, kein 2010er-Spielelook, kein Uncanny Valley. Leichte Stilisierung erlaubt und erwünscht (klare Formen, saubere Farben, natürliche Proportionen; Nutzerentscheidung: realistischer Stil B, keine vergrößerten Augen).

Arbeitskopie: /home/user/wt-v2/fakten3d  (NICHT /home/user/warum-du-so-denkst-videos anfassen, dort arbeiten andere)
Rohdaten (nur lesen): S=/tmp/claude-0/s/456509403387/scratchpad
- CC0-Körper: $S/anny/anny/data/mpfb2/ → 3dobjs/base.obj (19158 Punkte, Gruppen body, helper-tights, helper-skirt, helper-hair, helper-*-eye, -eyelashes, -teeth, -tongue, joint-*), targets/ (Form, Alter, Geschlecht, Gesicht: hunderte), rigs/standard/rig.default.json + weights.default.json (volles Skelett mit Fingern/Gesicht) und rig.game_engine/mixamo (einfacher), poses/, textures/ (Masken für Lippen, Gesicht, Ohren, Nägel, sss), walkcycles/
- CC0-Mimik: $S/anny/anny/data/faceunits01/targets/faceunits/*.target (52 ARKit-Regler)
- MakeHuman-Beiwerk: $S/mhd/package/public/data/proxies/** (JSON: ref_vIdxs, weights, offsets = Anpassung an die Körperpunkte; faces im alten three-JSON-Format; textures/) und skins/ (512 px).
  Lizenz: NUR die offiziellen MakeHuman-Systemteile benutzen: hair afro01 bob01 bob02 Braid01 long01 ponytail01 short01–04; clothes fedora female_casualsuit01/02 female_elegantsuit01 female_sportsuit01 male_casualsuit01–06 male_elegantsuit01 male_worksuit01 shoes01–04; eyebrows eyebrow001–012; eyelashes; eyes; teeth Teeth_Base; tongue01; skins. Community-Teile (alles andere, z. B. Full_beard, Moustache, Harvey_*, F_Dress_*) NICHT verwenden. Logos auf T-Shirts entfernen/übermalen, shoes05/06 wegen Markenähnlichkeit nicht verwenden.
- CC0-HDRIs: $S/pmn/package/hdri/*.exr.js (base64), normals/, textures/ aus @pmndrs/assets.
Alles, was benutzt wird, kompakt in fakten3d/engine/daten/ ablegen (Ziel zusammen < 60 MB) und in engine/LIZENZEN.md mit Herkunft und Lizenz eintragen. Umwandlungsskripte in engine/werkzeug/.

Technik: three.js 0.180 in headless Chromium mit SwiftShader (Software-Rendering, 4 Kerne, WebGL2). Leistungsziel: 1080×1920 höchstens ca. 1,5 s pro Bild und Seite für eine normale Szene mit 2 Figuren; Figurenaufbau ≤ 3 s.
Bilder werden parallel und in beliebiger Reihenfolge gerendert: alles eine reine Funktion von t. Kein temporales Accumulieren, kein Math.random.

Kompatibel bleiben (andere Chats haben schon Szenen dafür geschrieben): alle Exporte und Signaturen aus buehne.js, mensch.js, sdf.js und der Vertrag in ANLEITUNG.md. Maßstab Meter, Figur schaut nach +z, links der Figur = +x, Standardgröße 1,80/1,68. Zielpunkt von hand() bleibt das Handgelenk, fuss() die Sohle. `m.kopf` bleibt Gruppe mit Ursprung Kopfmitte (Schädelradius ≈ .1). `m.k`, `m.fak`, `griff`, `handpunkt`, `_p` bleiben nutzbar.

Prüfpflicht: Jede Behauptung über Aussehen durch gerenderte und mit Read angesehene Bilder belegen. Nahaufnahmen (Gesicht formatfüllend, Hände, Schultern bei gehobenem Arm, Ellenbogen/Knie gebeugt) gehören immer dazu. Testseiten in engine/test_*.html, Aufnahme mit engine/schau.mjs (NODE_PATH=$(npm root -g)).
Kein git commit/push, das macht die Leitung. Maschine wird geteilt: höchstens 2 Browser gleichzeitig pro Agent, Befehle < 10 min.

## Befunde aus v1-Szenen (gemeldet vom Technik-Chat, in v2 vermeiden bzw. nachprüfen)
- Ärmel lang: Haut stößt am gebeugten Ellbogen, an Achsel und Schulter durch; Arm quer vor dem Körper läuft durch die Brust.
- Schuhe haben immer weiße Sohlen (falsch bei historischen Figuren); barfuß und Sandalen fehlen.
- finger(): positive dau-Werte strecken den Daumen ab, für eine Faust war dau:-.8 nötig. Faust muss mit einem Wert gelingen, alte Aufrufe sollen trotzdem brauchbar aussehen.
- stoff('holz') ist zu dunkelorange mit zu großen Wellen.
- render.mjs: Syntaxfehler in szene.js ergibt nur "FEHLER" ohne Text und 45 s Wartezeit; Fehlertext sofort ausgeben und abbrechen.
- Videos 10, 12, 14 greifen direkt in Netze/Materialien der Figuren ein; solche Eingriffe durch Optionen ersetzbar machen und in der Umstellungsanleitung nennen.

## Befunde vom Körper-Chat (06–09 liegen fertig auf dem Hauptzweig, nutzen folgende Dinge direkt)
Beibehalten bzw. Ersatz bereitstellen: Exporte hautMat und stoffMat; m.teile.*, m.gesicht (Netz, wird per Raycast benutzt), m.kopf, m.augen, m.k mit den alten Knochennamen, handpunkt, _p.
Beheben/nachprüfen:
- film.html: Wortsuche nimmt Treffer mitten im Wort ("und" findet "Fünftelsekunde"); laut Anleitung gilt Wortanfang. Erst Wortanfang suchen, nur sonst auf Teiltreffer zurückfallen (alte Szenen!).
- Frauenhaar "lang": hohe Tolle und feine helle Linien vermeiden.
- Barfuß braucht echte Zehen.
- Durchsichtiger Kopf mit geteilter, zwischengespeicherter Geometrie verschwand nach Szenenwechsel (09, 8,7–12,5 s). Verdacht: film.html gibt beim Szenenwechsel geteilte Geometrie frei. Prüfen.
- Brauchbar als Makro-Hand: videos/07-knacken/hand.js auf dem Hauptzweig.

## Befunde vom Tier-Chat (01–04 fertig auf dem Hauptzweig)
- Bestätigt den Fehler mit gecachter Geometrie: in einer früheren Szene benutzt, später mit transparentem Material unsichtbar; geometry.clone() half. In film.html beheben (nur Geometrie freigeben, die der Szene allein gehört) und mit Test belegen.
- videos/01-wombat/tier.js: Klasse Tier (SDF-Körper, Skelett, IK), Fell/Federn aus Halmen. fellMat ersetzt Text im Shader-Chunk normal_fragment_begin; three-Version 0.180 beibehalten.
- ton.py "matsch" repariert die Leitung selbst.

## Befunde aus 05, 15, 20 (fertig auf dem Hauptzweig)
- m.scale.multiplyScalar(...) ändert m.fak nicht mit: Gliederlängen in der IK falsch, Füße schweben. Weltmaßstab in der IK berücksichtigen (11-gullydeckel v1 nutzt das).
- hand() kürzt unerreichbare Ziele stillschweigend; Warnung in der Konsole (einmal je Szene) ausgeben und Rumpf/Schulter etwas mitgehen lassen.
- sdf.netz() liefert keine UV, b.stoff-Texturen wirken darauf nicht: triplanare Texturierung oder erzeugte UV.
- mimik offen .3–.95 sah im Halbprofil fehlerhaft aus (Unterlippe steht vor, Zähne scheinen durch): in v2 aus allen Winkeln prüfen.
- film.html: letztes Wort des vorigen Satzes steht nach dem Schnitt noch im ersten Bild der neuen Szene: Untertitel spätestens am Szenenschnitt beenden, wenn der Schnitt an einem Satzanfang liegt.

## Befunde vom Geschichts-Chat (16–19 fertig auf dem Hauptzweig)
- Greifen zu auf: teile.haut, teile.oben (Netz, daraus werden Mäntel/Jacken/Kragen/Knöpfe berechnet), skelett, haar, kopf, k.hals/brust/bauch/huefte. Namen/Aufbau beibehalten oder in "Von v1 auf v2 umstellen" exakt nennen.
- rock:true: Bein sticht beim Laufen durch. studio() ist hinten nur etwa 6 m tief.
- Wünsche: echte Jacken/Mäntel, richtige Kinderproportionen, weniger massige Kinne.
