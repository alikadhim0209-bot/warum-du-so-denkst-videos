# FIGURENLISTE – alle Figuren der sechs Original-Videos und wie sie mit `figur_rc` gebaut werden

Gesehen an den Bögen `productions/<name>/original/bogen_alle.png` und an Einzelbildern (eddie01 genau, die anderen fünf am Bogen).
`✔ Spec` = fertiger Eintrag in `figuren.py` (Name in Klammern, Wörterbuch `figuren.ALLE`, gebaut und gesehen in `_figur_rc_test/bilder/besetzung_*.png`).
`Rezept` = noch kein Spec, aber mit vorhandenen Bausteinen so zu bauen (Spec kopieren: `koerper.bauen({**figuren.X, "id": "neu", ...})`).
Gemeinsam bei allen sechs: großer runder weißer Kopf (Radius 0,25–0,27), Rumpf ein weicher Block (Höhe 0,46–0,52), Beine 0,9–1,05 m,
schwarze Strichärmchen, kleine helle Hände, dicker Umriss, Gesichter mit runden Augen (Ring + Pupille) oder schweren Lidern.

## 1. eddie01 „Why the Second Draw Always Wins“ (Western, 720×1280, genau gesehen)
| Figur | Merkmale im Original | Baukasten |
|---|---|---|
| **Herausforderer** | breitkrempiger schwarzer Hut mit goldenem Band; Stoppeln (goldbraune Punkte), Narbe + Pflaster auf Wange, dünner Schnurrbart + Fliege; rotes Hemd mit senkrechten gelben/cremefarbenen Nieten-Stichen, gelbe Knöpfe, schwarzer Patronengurt mit Messing-Patronen, silberne runde Schnalle, schwarzer Halfter links; schwarze Träger; Mimik wild: Zähne, Schweiß, gelb leuchtende Ringaugen, wirbelnde Augen am Boden, Zunge raus; Handschuh beim Zielen mit riesigem Revolver | ✔ Spec `HERAUSFORDERER`: Hut `breit_flach`, fest `stoppeln narbe pflaster schnurrbart_duenn`, Kleidung `nieten knoepfe patronen gurte schnalle holster`; Mimik `grinsen schock blitz wirbel zunge schweiss_blick`; `requisit.revolver()` + `hand_farbe("L", "#1A1626")` + `halte` |
| **Eddie** | weißer/cremefarbener Cowboyhut (hohe Krone, hochgebogene Seiten, braunes Band), dicker dunkler Schnurrbart, Strohhalm im Mund, immer schwere Lider + grimmige Brauen; braune Wildlederjacke mit orangen Zierstichen und Fransen, türkises Hemd, Gürtel + große runde Silberschnalle, Halfter (Revolver mit weißem Perlmuttgriff) rechts am Bein | ✔ Spec `EDDIE`: Hut `cowboy`, fest `schnurrbart`, `zubehoer=["strohhalm"]`, Kleidung `hemd_streifen jackenkante fransen band schnalle holster`; Mimik `stur stur_blick cool` |
| Gast mit zwei Bierkrügen | blasse Haut, grüne Weste, kurze Haare | Rezept: `EDDIE`-Maße, `rumpf_farbe="#7F8F4A"`, `kleidung=[hemd_streifen farbe "#4E8A3A"]`, `haare typ=schale`, Krüge `requisit.bierkrug` je Hand mit `halte` |
| Saloon-Gäste | lila und gelbe Hemden, Hüte (braun, schwarz mit rotem Band) | Rezept: `rumpf_farbe "#8A5AB0"/"#E8B82A"`, Hut `breit_flach`/`melone` mit eigener Farbe/Band, sitzend: Gang weglassen, `hand_ziel` auf den Tisch |
| Reiter (3) | Pferd + Reiter in Staub, am Ende liegend mit Hut daneben; Hüte rotbraun/ocker/hellblau | Rezept: Reiter = Figur mit `bein` kurz (0,55) im Sattel, Pferd ist NICHT im Baukasten (eigener Baustein nötig, `eddie01/code/tiere_pferd.py` vorhanden); liegend: Rig um 90° drehen (`rig.rotation_euler`) |
| Telegrafist („im Kopf“) | grünes Stirnband/Visier, Schnurrbart, rotes Hemd | Rezept: `HERAUSFORDERER`-Rumpf, fest `("stirnband", dict(farbe="#2E9A4A"))`, `schnurrbart` |
| Fotostudio-Gast, Passanten | Kleinfiguren in der Ferne | Rezept: beliebiger Spec mit `kopf_r` 0,25, vor Tiefenschärfe-Unschärfe |

## 2. zahlen02 „Desert State Bank“ (Zahlen-Zufall, 1080×1920)
| Figur | Merkmale | Baukasten |
|---|---|---|
| **Kassierer/Angestellter (Mann im gelben Sakko)** | Schale dunkelbraun, gelb-orange Jacke, braun gestreifte Krawatte, Stift in der Brusttasche, Ausweis, Lupe/Stift in der Hand; Mimik: Grinsen, Schweiß, Zittermund, Ring-Augen | ✔ Spec `KASSIERER`; Gesichter `ruhe schock zittern stur`; Lupe = eigener Gegenstand mit `griff` (Radius 0,012) |
| **Polizist** | dunkelblaue Uniform, Mütze mit Stern, Knöpfe | ✔ Spec `POLIZIST` (Typ `polizei`; Abzeichen/Stern als Flaeche nachrüstbar) |
| **Prüferin** | rotbrauner Dutt, runde Brille, lila Jacke, helle Bluse/gelbe Krawatte | ✔ Spec `PRUEFERIN` (Dutt, Brille, Krawatte) |
| Gefangener | orange Anzug, hinter Gittern | ✔ Spec `GEFANGENER` |
| Lupe, Schecks, Zahlentafel | Requisiten | Rezept: `requisit`-Muster (Gegenstand + `griff`), Tafeln als Kulisse |

## 3. speer02 „Speer und Schild“ (zwei Königreiche)
| Figur | Merkmale | Baukasten |
|---|---|---|
| **Roter König** | goldene Krone, langes rotes Gewand mit Goldsaum, dünner Schnurrbart + spitzer Kinnbart, Speer | ✔ Spec `KOENIG_ROT` (`rock`, Krone, `spitzbart`); Speer = Gegenstand mit Griff (Rezept) |
| **Türkiser König** | silberne Krone, türkiser Umhang, weißer Vollbart, großes rundes Schild | ✔ Spec `KOENIG_TUERKIS` (`umhang`, `vollbart`); Schild = Scheibe mit Rand als Gegenstand (Rezept) |
| **Schmied** | Schlafmütze (hell, blauer Bommel), ockerfarbene Schürze/Kleidung, Schnurr- + Kinnbart, Amboss/Hammer | ✔ Spec `SCHMIED` (`schlafmuetze`); Hammer/Zange = Gegenstand mit Griff (Rezept) |
| Rotes/blaues Kapuzenpaar (Nacht), Vogel im Kronen-Nest, Armeen (Tausende) | Statisten/Tier | Rezept: kleine Figuren (`kopf_r` 0,2) mit Kapuze = `haare typ=kappe` radius 1.25; Vogel/Armee nicht im Baukasten |

## 4. teleport02 (New York ↔ Tokyo)
| Figur | Merkmale | Baukasten |
|---|---|---|
| **Reisender (Hauptfigur)** | lila Shirt, braune spitze Stachelfrisur, Ausweis am Band, Kaffee/Handy | ✔ Spec `REISENDER` (Haare `igel`) |
| Mann mit blauer Kappe (grünes Shirt) | Basecap blau | ✔ Spec `BLAUE_KAPPE` |
| Mann mit gelber Kappe | gelbe Basecap | ✔ Spec `GELBE_KAPPE` |
| **Oma** | rosa Kleid, grauer Dutt, runde Brille, Falten | ✔ Spec `OMA` (`rock`, `dutt`, `brille falten`) |
| Kollege/Bürokollege | oranges Hemd, dunkle Schale | ✔ Spec `KOLLEGE` |
| Sushi-Koch, Gäste, Warteschlange | wie Kollege/Reisender in anderen Farben | Rezept: Specs kopieren, Farben ändern; Sushi-Koch = weiße Schürze (`hemd_streifen` weiß) + Kopfband |
| Geist/leuchtender Kopf, Grabstein-Gesichter | Effekt/Kulisse | Rezept: `kopf`-Mesh ohne Körper (nur `kopf_r`) + `effekte`-Leuchten |

## 5. rubbel02 „Vault Buster“ (Rubbellose, Lotterie)
| Figur | Merkmale | Baukasten |
|---|---|---|
| **Angestellter / Hauptfigur** | rotbraune Seitenscheitel-Frisur, gelb-orange Jacke mit rot-blau Ausweisband, blau-gelbe Krawatte, grau-grüner Schweiß-Look wenn „Garbage“ (Mimik) | ✔ Spec `ANGESTELLTER` (Haare `tolle`, `krawatte`, Träger rot); Mimik `ruhe schock cool kreis frech`; grüne Fassung: `rumpf_farbe` + `haut` grünlich |
| **Hotline-Mann** | dunkelblaue Uniform, Kopfhörer mit Mikrofon, dicker schwarzer Schnurrbart, gelbe Krawatte | ✔ Spec `HOTLINE` (`kopfhoerer`; Mikrofon-Arm fehlt: Röhre per `requisit`-Muster anhängen) |
| **Kassiererin** | orangenes Oberteil, brauner Dutt | ✔ Spec `KASSIERERIN` |
| Wachmann/Kunden/Mann im Kapuzenpulli | grüne, gelbe, blaue Oberteile, Kappe | Rezept: Specs kopieren (`BLAUE_KAPPE` etc.) |
| Maschinen, Lose, Zahlenwände | Kulisse | nicht im Baukasten |

## 6. zeitlupe02 „Chrono-2“ (Zeit-Wahrnehmung beim freien Fall)
| Figur | Merkmale | Baukasten |
|---|---|---|
| **Wissenschaftler** | weißer Kittel mit blauen Stiften in der Tasche, dunkle Schale, runde Brille, Schnurrbart (Variante) | ✔ Spec `WISSENSCHAFTLER` (Kittel = `rumpf_farbe` weiß + `taschen`) |
| **Testperson** | rote Basecap, orange Jumpsuit/Weste mit blauen Gurten, Brille | ✔ Spec `TESTER`; fallend: Figur drehen, Arme per `hand_ziel` nach oben, Mimik `entsetzt schock zittern` |
| Gruppe „Crash Survivors“ | lila/blaue/rosa Oberteile, Frisuren, Brillen | ✔ Spec `SELBSTHILFE` + Rezept-Varianten (Farbe, `haare`) |
| Gehirn (rosa) | Kulisse-Figur mit Gesicht | nicht im Baukasten (Kugelmesh + `Flaeche`-Gesicht möglich) |
| Taube | Tier | nicht im Baukasten |
| Passanten/Autos | Kulisse | nicht im Baukasten |

## Kurzrezept für eine neue Figur im Look
1. Spec kopieren (nächstähnliche aus `figuren.ALLE`), `id` ändern, `rumpf_farbe`, `haut`, `haare`/`hut`, `fest`, `kleidung` setzen.
2. `fig = koerper.bauen(spec)`; `fig.setze(...)`; Gesicht `fig.mimik("ruhe")`.
3. Gegenstand? `g = requisit.<x>(fig, ...)` → `fig.hand_ziel(...)` → `fig.halte("R", g)`; Wert prüfen (< 0,01 m).
4. Laufen: `gang.gehen(...)` + `gang.pruefe_rutschen(...)`.
5. Licht: `licht.anwenden(scene, preset)` **vor** dem Bauen; Umrissfarbe/Haut passen sich an.
