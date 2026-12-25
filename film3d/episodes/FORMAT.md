# Drehbuch-Format (episodes/<slug>.json)

Ein Film = 45-60 s, 9:16, Deutsch. Prüfen mit `python3 check_episode.py episodes/<slug>.json` (muss "OK" melden).

```json
{
 "slug": "", "channel": "ali|psyche|goat",
 "title": "YouTube-Titel, höchstens 70 Zeichen, neugierig, wahr, ein Wort in GROSSBUCHSTABEN",
 "question": "Titelfrage für die Beschreibung",
 "description": "1-2 Sätze + (Wahre Geschichte: ...) oder (Erfundene Geschichte, ... ist echt.); goat zusätzlich 'Keine Anlageberatung.'",
 "hashtags": ["#..."], "tags": ["youtube tags"],
 "first_comment": "persönlich, mit einer Frage und kurzer Bitte um Like/Abo",
 "cover_text": "2-4 Wörter", "source_note": "wahrer Kern + Quelle (URL)",
 "music": "spannung|warm|traurig|verspielt|dunkel|entschlossen",
 "lines": [{"id":"l1","who":"erzaehler","text":"[curious] ..."}],
 "shots": [{
   "id":"s1", "lines":["l1"], "type":"actor|totale|insert", "pause":0.0,
   "set":"supermarkt|cafe|buero|wohnung|flur|altstadt", "variant":"", "door":"zu|offen",
   "focus":"ruth", "size":"gross|nah|halbnah|halbtotal", "angle":"front|links|rechts|schulter|ueber (über die Schulter, beide im Bild; braucht zwei Figuren)", "height":"augen|unten|oben",
   "move":"rein|raus|links|rechts|ruhig",
   "actors":[{"key":"ruth","outfit":"strasse","mark":"kunde","pose":"telefon_ohr","emotion":"aengstlich","look":"kamera|<key>|boden|hand|weg","prop":{"kind":"handy","hand":"R","graphic":{"kind":"anruf","data":{}}},
              "beats":[{"line":"l1","word":3,"pose":"","emotion":"","look":""}]}],
   "insert":{"kind":"handy","variant":"tag","surface":"holztisch|schreibtisch|kueche|kassenband|cafetisch|hand|wand","graphic":{"kind":"chat","data":{}},"data":{}},
   "sfx":[{"name":"tuerklingel","line":"l1","word":0,"prompt":"english sound description, short","secs":1.5}],      optional "at": 1.2 = Geräusch genau 1,2 s nach Beginn der Einstellung statt auf dem Wort
   "note":"was der Zuschauer in dieser Einstellung verstehen muss"
 }]
}
```

## Regeln
- **Zeilen**: `who` = erzaehler oder eine Figur. Kurze Sätze (höchstens 16 Wörter pro Zeile). Eleven-v4-Tags in eckigen Klammern erlaubt ([curious], [serious], [whispers], [surprised], [excited], [sad], [laughs softly]). Zahlen für die Stimme ausschreiben ("siebenundzwanzigtausend Euro"). Alle Wörter zusammen 135-185.
- Jede Zeile gehört zu genau einer Einstellung; die Reihenfolge der Einstellungen ergibt die Reihenfolge der Zeilen. Einstellungen ohne Zeile brauchen `pause` (0.6-1.6 s).
- Eine Einstellung dauert 1,5-5 s. 14-22 Einstellungen pro Film. Mindestens 5 `insert`, 1-2 `totale` (Standbilder mit Kamerafahrt, billig), Rest `actor` (animiert, teuer: zusammen höchstens etwa 32 s). Höchstens 2 Figuren im Bild.
- Spricht eine Figur, ist sie im `focus` der Einstellung und sichtbar (oder ausdrücklich off: `"off": true` an der Zeile, z. B. Stimme im Telefon).
- Sitzmarken: supermarkt kassierer; cafe tisch1_a tisch1_b tisch2; buero chef gast platz2; wohnung sofa_l sofa_r tisch_a tisch_b; altstadt bank. Alle anderen sind Stehmarken. Marken: supermarkt kunde kunde2 kassierer leiter regal | cafe tisch1_a tisch1_b tisch2 steht theke tuer | buero chef gast steht platz2 kollege schlange beamer neben | wohnung sofa_l sofa_r tisch_a tisch_b kueche wand raum | flur davor kind offen nachbar treppe | altstadt mitte links rechts stand bank.
- Varianten: supermarkt tag abend | cafe tag abend | buero buero abend bank | wohnung tag abend nacht | flur tag abend | altstadt tag daemmerung.
- Figuren und Outfits: lena strasse drinnen buero kellnerin | karim strasse drinnen buero | ruth strasse drinnen | jonas drinnen buero strasse | viktor anzug drinnen | emil drinnen strasse strasse_glatt (ohne Kapuze, sauberer Halsausschnitt für nahe Bilder).
- Posen: steht steht_arme_verschraenkt steht_hand_huefte sitzt telefon_ohr handy_schauen papier_lesen reicht zeigt hand_offen haende_tisch tippt trinkt hand_mund achselzucken abwehr klingelt.
- Emotionen: neutral freundlich strahlt lacht besorgt aengstlich geschockt wuetend genervt ueberheblich traurig geruehrt misstrauisch verlegen erleichtert schmunzelt.
- Nicht zeigbar: gehen, rennen, kämpfen, umarmen, essen in Großaufnahme, Menschenmengen, Kinder in Gefahr, echte Marken, Logos, Wappen, echte Personen. Solche Momente über Schnitt, Insert, Geräusch oder Erzähler lösen.
- Requisiten/Inserts (`kind`): handy papier umschlag tasse tablett geld schluessel paket papiertuete laptop monitor ordner stift kalender schild teller_steak teller_salat glas keksdose bilderrahmen mantel uhr kuckucksuhr tassenreihe klingel schulheft preisschild ausweis kasse mikro_garderobe schrank_schublade
- Grafiken (`graphic.kind` mit `data`): anruf(name,zeit,status) chat(name,messages:[{von:'ich|er',text,zeit}]) foto(beschreibung) app_depot(gewinn,datum,zeilen) bon(items:[[name,preis]],summe,notiz) rechnung(items,summe) brief(text,handschrift) kontoauszug(rows:[[datum,text,betrag]]) zettel(text) folie(titel,zeilen,name) kalenderblatt(tag,monat,wochentag) vertrag(titel,zeilen) email(von,betreff,text,zeit) notiz(text) karte(text) preisschild(text) webseite(titel,zeilen) schulheft(text) taschenrechner(zeile,ergebnis)
- Text auf Requisiten: kurz (höchstens 25 Wörter), groß lesbar.
- Geräusche sparsam und passend, je Einstellung 0-2.

## Dramaturgie (was auf diesen Kanälen funktioniert)
Zeile 1 (höchstens 2,5 s) = die Tat oder das absurde Ergebnis, im Präsens, sofort verständlich, mit offener Frage. Dann eine Regel/ein Problem, Steigerung mit "Denn/Deshalb/Aber/Also", alle 5-8 s eine neue Wendung, ein leiser Beweis oder eine kleine Geste kippt alles, Auflösung in immer kürzeren Sätzen, letzter Satz sitzt und führt in den Anfang zurück (Schleife). Figuren sprechen selbst (4-8 Dialogzeilen), der Erzähler verbindet. Keine Moralpredigt, keine Floskeln, kein "Folge für mehr" gesprochen, keine gesprochene Anlageberatung-Formel, keine Kauf- oder Verkaufsempfehlung.
psyche: genau ein echter Effekt, am Ende in höchstens zwei Sätzen benannt und richtig erklärt.
goat: ein echter Finanz-, Rechts- oder Wirtschaftskern, genau und belegt.
ali: reine Geschichte, stärkster Dreh, Herz oder Gerechtigkeit.
Eigene Fassung: Grundidee und Aufbau des viralen Vorbilds nutzen, aber eigene Figuren, Orte, Einzelheiten, Sätze und Bilder. Nichts wörtlich übernehmen.

## Zusatzfelder für die Regie (nur wenn die automatische Einstellung nicht reicht)
- Einstellung: `"kamera": [[x,y,z],[zielx,y,z], Bildhöhe in m am Fokus, Blende]` = Kamera von Hand; `"names": ["Berg","R. Anders"]` = Türschilder im Flur; `"verdeckt": 1` = Kulisse deckt die Figur ab (jemand steht im Türrahmen); `"licht": 1` = Darstellerlicht auch in der Totalen mit einer Person.
- Figur: `"shift": [dx, dy, Drehung]` = auf der Marke verschoben (m, Grad); `"over": {"arm_R": {"base": "papier_lesen", "at": [-.03,-.30,-.09]}}` = einzelne Werte der Pose ändern (lib/_poses.py).
- Requisite: `"rot": [0,0,180]` = Vorderseite von der Figur weg; `"offset"`; Umschlag `"data": {"marke": false}` = ohne Briefmarke, große Schrift.
- Café: `"wandbild": "kreis"` = kurze Wand hinter Tisch 1 mit dem Kreis-Druck, `"nagel"` = dieselbe Wand leer mit Nagel; Marke `bild` als `look`-Ziel. `over` geht auch in `beats`. Requisite geld mit `"data": {"form": "buendel"}`, `"grip": "karte"` = dickes Bündel.
- Einstellung: `"dinge": [{"kind": "paket", "data": {"filzstift": "Küche", "w": .5, "h": .36, "d": .38}, "ort": [x,y,z], "dreh": 12}]` = zusätzliche Dinge in der Kulisse (hier Umzugskarton). `kind` darf auch ein Ding aus lib/props_dinge.py sein (kuchenschachtel, milch, brot …). `"weg": ["tisch_dinge"]` = diese Objekte der Kulisse weglassen. Requisite `"als": "paket"` = mit beiden Händen seitlich halten.
- Schulterblick (`angle: schulter`): `"schulter": [dahinter, daneben, darüber]` = Kamera gegenüber den Augen des Partners in m (sonst .55, .34, .04; `[.75, .31, -.17]` holt seine Schulter ins Bild). `"ware": "schals|schild|wenig|leer"` = Auslage des Schalstands in der Altstadt (nur blaue Schals; schild = mit Pappschild, leer = nur der letzte). `"lichtstaerke": .35` = Stärke des Darstellerlichts (sonst Altstadt 1.2, Büro 1.0; nur diese beiden Kulissen).
- Tischrequisite: `"hand": "tisch"` = steht auf dem Tisch statt in der Hand, `"at": [nach links, nach vorn]` in m von der Marke, `"dreh"` Grad, `"flach": 1` = liegt; weitere Dinge in `"props"`. `"ohne": ["tisch1_tassen"]` an der Einstellung = dieses nahe Objekt weglassen.
- `"staerke": 0.6` neben `emotion` (auch in `beats`) = schwächerer/stärkerer Ausdruck; `"grade": [Kelvin, Blende]` an der Einstellung = eigener Farbton (danach Hintergrund mit `force=1`).
- Insert `data`: `"hoch": .1` = Bild um 10 % der Höhe nach oben (Text über die Untertitel), `"hell"` = Blenden heller, `"zoom"`.
- Figur: `"empty": "R"` (oder "RL") = kein Kaffeebecher, keine Tasche aus dem Straßen-Outfit in dieser Hand.
- Büro, Marke `neben`: Kunde steht neben dem Stuhl `gast` (`steht` ist HINTER dem Bankschalter, also nur für Personal).
- `look` darf eine Figur nennen, die nicht im Bild ist: Blick zu ihrem Platz in der nächstgelegenen Einstellung desselben Ortes.
