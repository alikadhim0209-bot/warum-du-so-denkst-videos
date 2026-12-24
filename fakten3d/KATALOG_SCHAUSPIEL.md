# Schauspiel: Mimik und Gestik

82 Gesichtsausdrücke, 99 Gesten. `film.html` lädt beide Module, jede Figur (`new Mensch(...)`) hat die Aufrufe sofort. Alles ist eine reine Funktion von `t`: dasselbe `t` ergibt immer dasselbe Bild, egal was vorher gezeigt wurde.

## Kurz

```js
return t => {
  m.gestik('erklaeren', t);                                          // Körper, Arme, Finger, Kopf, passende Mimik
  m.mimikFolge(t, [[0,'neutral'], [.4,'schock',1], [1.4,'lachen',.9]]); // [Zeit, Ausdruck, Stärke, Übergang in s]
  m.reden(t, {worte:b.worte(0)});                                    // Lippen zur Aufnahme von Satz 0
}
```

Reihenfolge je Bild: `gehen/sitzen/pose` → `gestik` → `hand` → `schau` → `mimik` oder `mimikFolge` → `reden`. Was später kommt, überschreibt.

## Mimik

`m.mimik(name, staerke=1, {t, seite:'l'|'r', kopf:false, leben:false, blick:[x,y], offen, lid, regler:{jawOpen:.2}, seit})`

- Stärke 0 bis 1.3. Blinzeln, Blicksprünge und Atmen laufen von allein; `leben:false` friert ein. Tränen, Schweiß und Wangenröte gehören zum Ausdruck.
- `seit`: Zeitpunkt, ab dem bewegte Ausdrücke (gaehnen, niesen, lachen) beginnen.
- Umlaute gehen auch: `'überrascht'`. Unbekannte Namen werfen einen Fehler.
- `m.mimik({laecheln:.2, lid:...})` mit Objekt ist die alte Schnittstelle und bleibt gültig.
- Kleine Figuren im Bild brauchen Stärke 1 bis 1.2, Nahaufnahmen reichen .6 bis .9.

**Freude:** `freude` (auch froh, gluecklich), `schmunzeln` (auch laecheln), `grinsen`, `lachen`, `kaputtlachen` (auch lachen_traenen, totlachen), `kichern`, `stolz`, `selbstsicher` (auch cool), `verliebt`, `erleichtert` (auch aufatmen), `begeistert` (auch jubel), `zufrieden`, `geniessen` (auch lecker, genuss), `geruehrt` (auch dankbar), `hoffnungsvoll`, `schadenfroh` (auch haemisch, fies), `verschmitzt` (auch frech), `zwinkern`, `albern` (auch zunge_raus, grimasse)

**Überraschung und Angst:** `ueberrascht`, `schock` (auch geschockt, entsetzt), `staunen` (auch wow, fasziniert), `sprachlos` (auch baff), `geistesblitz` (auch aha, idee), `angst`, `panik`, `nervoes` (auch aufgeregt), `besorgt`, `misstrauisch`

**Ekel und Wut:** `ekel`, `igitt` (auch baeh), `sauer` (auch zitrone), `verachtung` (auch arrogant), `uebel` (auch schlecht), `wut` (auch wuetend, zornig), `ausrasten` (auch wutausbruch), `boese` (auch finster), `genervt`, `augenrollen` (auch augen_rollen), `schmollen` (auch trotzig, beleidigt), `entschlossen` (auch entschieden)

**Denken:** `neutral`, `skeptisch`, `verwirrt` (auch hae), `nachdenklich` (auch denken), `konzentriert` (auch fokussiert), `ratlos` (auch keine_ahnung), `erinnern`, `neugierig` (auch interessiert), `lauschend` (auch horchen), `gelangweilt` (auch langweilig)

**Trauer und Schmerz:** `traurig` (auch trauer), `weinen` (auch heulen), `enttaeuscht`, `schuldbewusst` (auch schuldig, ups), `flehen` (auch bitten, hundeblick), `verlegen` (auch peinlich, schuechtern), `schmerz` (auch aua), `leidend` (auch krank), `kitzeln`

**Körper:** `muede` (auch schlaefrig), `gaehnen`, `niesen`, `kauen` (auch essen), `schlucken` (auch gulp), `pusten` (auch blasen), `schreien` (auch kreischen), `rufen`, `fluestern`, `psst` (auch leise), `kuss` (auch kuessen), `pfeifen` (auch unschuldig), `riechen` (auch schnuppern), `schwitzen` (auch erschoepft, hecheln), `frieren` (auch zittern), `anstrengung` (auch kraft), `luft_anhalten`, `geblendet`, `schwindlig` (auch benommen), `schlafen` (auch schlaf), `schnarchen`, `betrunken` (auch beschwipst)

Eigener Ausdruck: `registriereAusdruck('hämisch', {r:{mouthSmileLeft:.8, browDown:.5}, kopf:[.05,.1,0]}, 'fies')` aus `mimik`.

## Reden

`m.reden(t, {worte:b.worte(satz)})` folgt den Wortzeiten der Aufnahme (`b.worte()` ohne Satz: alle). `{text:'...', start, tempo}` schätzt die Zeiten, `{staerke:.8, start, dauer}` plappert ohne Text. Nach der Mimik aufrufen; der Ausdruck bleibt erhalten, der Mund wird übernommen.

## Gestik

`m.gestik(name, t, {seite:'r', staerke:1, tempo:1, start:0, dauer, ziel, sitzend, mimik, ding})`

- `t` zählt ab Beginn der Geste: `m.gestik('winken', t - 1.2)`.
- Allein aufgerufen stellt sie die Figur hin. Nach `m.gehen(...)` oder `m.sitzen(...)` im selben Bild legt sie sich nur auf Oberkörper, Arme und Kopf. `sitzend:true` oder `sitzend:.45` (Sitzhöhe in m) setzt die Figur.
- `mimik:'freude'` tauscht den Ausdruck, `mimik:false` lässt das Gesicht in Ruhe.
- `ding:false` ohne Requisite, `ding:meinObjekt` mit eigener. Bei Tasse, Apfel, Messer, Handy, Zahnbürste, Block, Stift, Schlüssel und Buch schließen sich die Finger von selbst, bis sie den Gegenstand berühren, auch bei eigener Form (gerechnet wird mit Quader, Zylinder oder Kugel je Netz). In eigenen Gesten: nach `ding` und `hand` `.greif('h','tasse')` aufrufen.
- `ziel` ist ein Weltpunkt `[x,y,z]` oder Vektor.
- „läuft einmal": mit Rückweg in den Stand. „hält an" und „Schleife": laufen unbegrenzt weiter, mit `dauer:3` geht die Figur bis Sekunde 3 zurück in den Stand. Die Spalte Dauer nennt die sinnvolle Mindestlänge im Bild.
- Fortbewegung läuft auf der Stelle. Mitbewegen, sonst rutschen die Füße:

```js
const [vor, hoch] = m.gestikWeg('rennen', t); m.position.z = vor;      // m.gestikDauer('rennen') gibt die Länge
```

| Name | auch | Dauer | Ablauf | Besonderes |
|---|---|---|---|---|
| `winken` | hallo, tschuess | 2.2 s | läuft einmal |  |
| `zeigen` |  | 2.2 s | hält an | `ziel` |
| `zeigen_hoch` | schau_da_oben | 2.4 s | hält an | `ziel` |
| `zeigefinger` | achtung, merke | 2.4 s | hält an |  |
| `zeigen_runter` | hier_unten | 2.2 s | hält an |  |
| `achselzucken` | schulterzucken, keine_ahnung | 1.9 s | läuft einmal |  |
| `daumen_hoch` | super, gut | 2.2 s | hält an |  |
| `daumen_runter` | schlecht | 2.2 s | hält an |  |
| `ok_zeichen` | ok | 2.2 s | hält an |  |
| `herbeiwinken` | komm_her | 2.4 s | läuft einmal |  |
| `wegscheuchen` | husch | 2.0 s | läuft einmal |  |
| `stopp` | halt | 2.2 s | hält an |  |
| `salutieren` | gruss | 2.2 s | läuft einmal |  |
| `facepalm` | an_die_stirn | 2.6 s | hält an |  |
| `jubeln` | hurra, sieg | 2.6 s | hält an |  |
| `klatschen` | applaus | 2.4 s | hält an |  |
| `arme_verschraenkt` | verschraenkte_arme | 2.6 s | hält an |  |
| `haende_hoch` | ergeben | 2.4 s | hält an |  |
| `abwehren` | nein_danke | 2.4 s | hält an |  |
| `erschrecken` | zusammenzucken | 2.6 s | läuft einmal |  |
| `mund_zuhalten` | oh_nein | 2.4 s | hält an |  |
| `psst` | leise | 2.4 s | hält an |  |
| `hand_aufs_herz` | danke | 2.4 s | hält an |  |
| `haende_in_hueften` | superheld | 2.4 s | hält an |  |
| `kopf_schuetteln` | nein | 1.8 s | läuft einmal |  |
| `nicken` | ja | 1.6 s | läuft einmal |  |
| `haende_reiben` | schadenfreude | 2.4 s | hält an |  |
| `betteln` | bitte, beten | 2.4 s | hält an |  |
| `traenen_wischen` | weinen, schluchzen | 2.8 s | hält an |  |
| `bauch_halten_lachen` | totlachen, schlapplachen | 2.8 s | hält an |  |
| `nachdenken` | nachdenken_kinn, hmm | 3 s | hält an |  |
| `kopfkratzen` | haare_kratzen | 2.6 s | hält an |  |
| `lauschen` | horchen, hand_ans_ohr | 2.6 s | hält an |  |
| `ausschau` | umschauen, spaehen | 2.6 s | hält an |  |
| `nase_zuhalten` | stinkt | 2.4 s | hält an |  |
| `ohren_zuhalten` | zu_laut | 2.4 s | hält an |  |
| `schweiss_wischen` | schwitzen, puh | 2.8 s | hält an |  |
| `gaehnen_strecken` | strecken | 3.8 s | läuft einmal |  |
| `niesen` | hatschi | 2.8 s | läuft einmal |  |
| `rufen` | schreien | 2.6 s | hält an |  |
| `fluestern` | geheimnis | 2.6 s | hält an |  |
| `schaemen` | gesicht_verstecken, peinlich | 2.6 s | hält an |  |
| `zaehneputzen` |  | 2.6 s | hält an | Requisite: zahnbuerste |
| `telefonieren` | anrufen | 3 s | hält an | Requisite: handy |
| `handy_tippen` | handy | 3 s | hält an | Requisite: handy |
| `tippen` | tastatur | 3 s | hält an | `hoehe` = Tischhöhe |
| `fotografieren` | foto | 3 s | hält an | Requisite: kamera |
| `trinken` |  | 3.4 s | läuft einmal | Requisite: tasse |
| `essen` | apfel_essen | 3.2 s | hält an | Requisite: apfel |
| `schneiden` | messer | 2.8 s | hält an | `hoehe` = Brett, Messer; Requisite: messer |
| `schreiben` | notieren | 3 s | hält an | Requisite: block, stift |
| `lesen` | buch | 3.4 s | hält an | Requisite: buch |
| `schluessel_drehen` | aufschliessen | 2.8 s | hält an | `ziel` = Schloss; Requisite: schluessel |
| `tuer_oeffnen` |  | 2.6 s | hält an | `ziel` = Klinke |
| `klopfen` | anklopfen | 2.0 s | hält an |  |
| `druecken` | knopf_druecken | 2.0 s | läuft einmal | `ziel` = Knopf |
| `schieben` | anschieben | 3 s | hält an | `gestikWeg` |
| `ziehen` | seil_ziehen | 3 s | hält an | `gestikWeg`; Requisite: seil |
| `heben` | aufheben, kiste_heben | 3.4 s | hält an | Requisite: paket |
| `werfen` | wurf | 1.9 s | läuft einmal | Requisite: ball |
| `zurueckweichen` | angst_rueckwaerts | 2.6 s | hält an | `gestikWeg` |
| `stolpern` |  | 2.4 s | läuft einmal |  |
| `hinfallen` |  | 2.8 s | hält an |  |
| `ausrutschen` |  | 2.8 s | hält an |  |
| `ducken` | deckung | 2.2 s | hält an |  |
| `hocken` | in_die_hocke | 2.6 s | hält an |  |
| `knien` | auf_ein_knie | 2.6 s | hält an |  |
| `springen` | luftsprung, hochspringen | 1.7 s | läuft einmal |  |
| `rennen` | sprinten, weglaufen | 1.5 s | Schleife | `gestikWeg` |
| `joggen` |  | 1.6 s | Schleife | `gestikWeg` |
| `schleichen` | anschleichen | 3.2 s | Schleife | `gestikWeg` |
| `treppe_steigen` | treppe | 2.2 s | Schleife | `stufe:[tiefe,höhe]`; `gestikWeg` |
| `klettern` | leiter | 2.4 s | Schleife | `gestikWeg` |
| `kriechen` | krabbeln | 2.4 s | Schleife | `gestikWeg` |
| `schwimmen` | kraulen | 2.6 s | Schleife | `hoehe` = Wasserlage; `gestikWeg` |
| `sitzen_laessig` | laessig_sitzen | 3 s | hält an | `hoehe` = Sitz |
| `sitzen_angespannt` | nervoes_sitzen | 3 s | hält an | `hoehe` = Sitz |
| `zuruecklehnen` | entspannen | 2.6 s | hält an | `hoehe` = Sitz; braucht Lehne |
| `schlafen` | liegen_schlafen | 3.4 s | Schleife | `hoehe` = Liegefläche; Requisite: kissen |
| `liegen` | ruecken_liegen | 3.4 s | hält an | `hoehe` = Liegefläche |
| `umarmen` | knuddeln | 2.6 s | hält an | `abstand` in m |
| `haendeschuetteln` | hand_geben | 2.4 s | hält an | `ziel` = Hand des anderen |
| `verbeugen` | diener | 2.6 s | läuft einmal |  |
| `kitzeln` | durchkitzeln | 2.4 s | hält an | `ziel` |
| `gekitzelt_werden` | sich_kitzeln | 2.6 s | hält an |  |
| `erklaeren` |  | 7 s | Schleife |  |
| `aufzaehlen` | zaehlen, eins_zwei_drei | 3.4 s | hält an |  |
| `streiten` | schimpfen | 2.8 s | Schleife |  |
| `frieren` | zittern, kalt | 2.6 s | hält an |  |
| `kraftlos` | erschoepft, ausser_atem | 3 s | hält an |  |
| `rueckenschmerzen` | ruecken | 2.8 s | hält an |  |
| `bauchweh` | uebel | 2.8 s | hält an |  |
| `fuss_stossen` | zeh_gestossen, aua | 2.8 s | läuft einmal |  |
| `essen_riechen` | duft_zufaecheln, riechen | 2.6 s | hält an |  |
| `tanzen` | party | 3.2 s | Schleife |  |
| `boxen` | kaempfen | 1.8 s | Schleife |  |
| `uhr_schauen` | keine_zeit, ungeduldig | 2.6 s | hält an |  |
| `taschen` | haende_in_taschen, laessig | 2.6 s | hält an |  |
| `jonglieren_balance` | balancieren, einbeinig | 3 s | Schleife |  |

Eigene Geste: `registriereGestik('name', {dauer:2, art:'halten'}, (g,t,op) => {...}, 'alias')` aus `gestik`; Vorlage ist jede Zeile `G('...')` in `engine/gestik.js`.

## Prüfen

```bash
NODE_PATH=$(npm root -g) node engine/schau2.mjs test_schauspiel.html 1920x1834 AUSGABE \
  "a=>uebersicht(['winken','trinken'],{fig:0})" "b=>mimikBogen(['schock','ekel'],[0,1],8)" "c=>pruefe(['winken'])"
```

`pruefe` meldet Füße unter dem Boden, Rutschen, Hände im Körper, überdrehte Gelenke und unerreichbare Ziele.

## Grenzen

- Absichtlich rutschend oder ruckartig: ausrutschen, stolpern, hinfallen, niesen, werfen.
- Hände verdecken bei `gaehnen_strecken`, `rufen`, `mund_zuhalten`, `facepalm` das Gesicht: Ausdruck dann über Augen und Körper lesen, Kamera leicht seitlich.
- Zwei Figuren berühren sich nur, wenn `ziel` oder `abstand` stimmen; es gibt keine Kollision zwischen Figuren oder mit Möbeln.
- Ein Vollbart verdeckt kleine Mundausdrücke.
