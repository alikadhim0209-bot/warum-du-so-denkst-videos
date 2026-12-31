"""Schreibt buecher/dolmetscherin.md und buecher/dolmetscherin-einstellungen.md aus daten.py. Aufruf: python3 schreib.py"""
import os, re
import rechne as RE
from rechne import *
LR={68,73,80}
ZIEL=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../buecher/')
b=[s[1] for s in S if s[0]=='B']
k1=lambda x:f"{x:.1f}"
zt=lambda nr:mz(b[nr-1]['t'])
te=[x[1] for x in RE.teile]+[ges]; tl=[te[i+1]-te[i] for i in range(3)]
sch=[x for x in b if 'SCHRECK' in x['was']]
nz=0;body=[];einst=[]
for i,s in enumerate(S):
    if s[0]=='T':
        body.append(f"\n# TEIL {s[1]}, {mz(te[s[1]-1])} bis {mz(te[s[1]])} ({mz(tl[s[1]-1])})"); einst.append(f"\n## Teil {s[1]} ({mz(te[s[1]-1])} bis {mz(te[s[1]])})")
    elif s[0]=='Z':
        nz+=1; body.append(f"\n### {nz}. {s[1]}, {mz(S[i+1][1]['t'])}")
        einst.append(f"\n### {nz}. {s[1]}\n\n| Bild | Zeit | s | Größe | Was | Kamera | Griff und Anschluss | Technik | Fehlerliste |\n|---|---|---|---|---|---|---|---|---|")
    else:
        x=s[1]; w=re.sub(r'^(SCHRECK \d(?:, der stärkste)?:)',r'**\1**',x['was'])
        w=f"***{w[2:]}*" if w.startswith('**') else f"*{w}*"
        l=[f"- **{x['n']}** · {mz(x['t'])} · {x['g']} · {k1(x['d'])} s · {w}"]
        if x['lip']: l.append(f"  - *Martins Lippen (nicht aufnehmen):* „{x['lip']}“" if x['n'] not in LR else f"  - *Reuters Lippen (nicht aufnehmen):* „{x['lip']}“")
        for a,r,q in x['zeilen']: l.append(f"  - **{a}:** "+(f"[{r}] " if r else '')+q)
        if x['zeilen'] and x['still']: l.append(f"  - *(danach stumm {k1(x['still'])} s)*")
        if x['ut']: l.append(f"  - **Untertitel:** {x['ut']}")
        l.append(f"  - Ton: {x['ton']}"); body.append('\n'.join(l))
        kam=f"**{x['view']}:** {x['kam']}"+(f" **Danach neu:** {x['neu']}." if x['neu'] else '')+(f" **Untertitel:** {x['ut']}." if x['ut'] else '')
        einst.append(f"| {x['n']} | {mz(x['t'])} | {k1(x['d'])} | {x['g']} | {x['was']} | {kam} | {x['griff']} | {x['tech']} | {x['fl']} |")
rollen='\n'.join(f"| {r} | {q[0]} | {q[1]} | {q[2]} |" for r,q in z.items())
sg=[sum(q[i] for q in z.values()) for i in range(3)]
SCH=["Der Mann wirft sich vom leeren Stuhl weg","Der leere Stuhl kracht gegen ihn","Licht aus, Licht an: Der Stuhl steht vor Samira","Reuter dreht den Kopf, und da sitzt er, ganz","Reuter kracht von innen gegen die Scheibe","Er sitzt schon auf dem nächsten Stuhl, und auf dem nächsten","Er sitzt neben Samira, das Gesicht vor ihrem","Er steht auf und setzt sich neben uns"]
assert len(SCH)==len(sch)
schr='\n'.join(f"| {i+1} | {mz(x['t'])} | {x['n']} | {t} |" for i,(x,t) in enumerate(zip(sch,SCH)))
ut='\n'.join(f"| {x['n']} | {mz(x['t'])} | {x['ut']} |" for x in b if x['ut'])

buch=f"""# Übersetz das nicht. Er sitzt neben dir. (`dolmetscherin`), rund {mz(ges)} Minuten

Langer Film, 9:16, 1080 × 1920, 30 echte Bilder je Sekunde, dazu lückenlos drei Teile. Erfundene Geschichte. Stand: Drehbuch, noch nichts gebaut, **keine Stimmen aufgenommen**. *Kursiv* = Bild, [eckig] = Regie (nicht gesprochen). Kamera, Griffe und Techniken stehen in `dolmetscherin-einstellungen.md`, gleiche Bildnummern.

**Geschichte in einem Satz:** Samira soll nachts einen Mann übersetzen, den keiner versteht, lässt aus Angst einen Satz weg und muss ihn am Ende selbst sagen, um einen anderen zu retten.

**Gefahr in einem Satz:** Wer sagt „Er sitzt neben mir“, neben dem sitzt er.

## Was wirklich passiert
Der Mann ohne Papiere heißt Martin Vogt und fährt Bus in Kassel. **Er spricht die ganze Zeit Deutsch.** Aber neben ihm sitzt einer, den nur er sieht, und der redet lauter als er. Die „fremde Sprache“ kommt nie aus Martins Mund. Es ist keine Sprache, es ist nur Gerede, das ihn zudeckt.

**Der Satz ist die Ich-Form.** „Er sitzt neben mir“ stimmt immer für den, der es sagt. Darum trifft es genau die Menschen, die für andere „ich“ sagen: eine Dolmetscherin und einen Polizisten, der eine Aussage vorliest.

**Seine Regel, die den ganzen Film gilt:**
1. **Wer den Satz sagt, neben dem sitzt er.** Einmal reicht. Er ist immer nur bei einem, der Vorige ist sofort frei. Hören ist harmlos. Lesen nicht: Wer liest, sagt es im Kopf.
2. **Er redet über dich drüber.** Kein Mensch versteht dich mehr. Geräte schon: Auf Aufnahmen und über die Sprechanlage ist nur deine eigene Stimme.
3. **Jedes laute Wort holt ihn näher.** Berührt er dein Ohr, redet nur noch er, und du sitzt bloß noch da. Stumme Lippen und Schweigen holen ihn nicht.
4. **Sehen kann ihn nur der, neben dem er sitzt.** Alle anderen sehen einen leeren Stuhl.
5. **Er geht nie, er sitzt.** Wo du stehen bleibst, sitzt er schon.
6. Schreibst du, führt er die Hand. Erst macht er nur Striche. Er übt.

**Samiras Fehler:** Martin warnt sie stumm, nur mit den Lippen: „Löschen Sie die Aufnahme, sonst sitzt er neben jedem, der mir nachspricht.“ Sie hat Angst, dass es ihr zuhört, und sagt nur: „Er ist nur müde.“ Darum hört Reuter die Aufnahme ab und spricht den Satz nach.

**Samiras Lösung:** Sie übersetzt Reuter ein letztes Mal, in der Ich-Form, laut und mit Absicht. Damit ist Reuter frei, und er sitzt neben ihr. Sie kann ihn aushalten wie keine andere: Sie schweigt einfach.

**Der letzte Kniff:** Reuter hat die Aufnahme schon an den Schreibdienst geschickt. Um zu warnen, erzählt Samira alles in eine Kamera und tippt die Untertitel selbst mit, für Gehörlose. Doch wenn sie schreibt, führt er ihr die Hand. Er macht genau das, was sie getan hat: **Er lässt ein Wort weg.** Aus „Lies ihn nicht“ wird „Lies ihn“. Zum Schluss schreibt er den Satz, der den ganzen Film über unten gefehlt hat. Samira schweigt, keiner spricht ihn. Der Zuschauer liest ihn. Dann sieht Samira ihn nicht mehr. Und wir sehen ihn.

**Was der Titel ehrlich bedeutet:** Zuerst ist es Martins Warnung an Samira (Bild 81). Am Ende ist es die Warnung an den Zuschauer. „Dir“ ist von Anfang an er.

**Was er NICHT ist:** kein Mensch am Tisch, kein Geist mit Namen, keine Krankheit, kein Volk, keine Religion. Mehr wird nicht erklärt.

## Wer hat ihn wann? (geprüft)
| Wann | Wer sagt oder liest den Satz | Folge | Zu sehen |
|---|---|---|---|
| Vor drei Nächten, Bahnsteig | Martin liest ihn auf dem Handy einer Frau | Sie ist frei, er hat ihn | erzählt in Bild 74 und 75 |
| {zt(1)}, live | Martin schreit ihn den Stuhl an | Er hat ihn schon, nichts ändert sich. Man hört nur das Gerede. Sein Gesicht ist weggedreht, Samira kann nicht lesen | Bild 1 |
| {zt(25)} | Martin warnt stumm. **Der Satz selbst fällt dabei nicht** | Samira bleibt verschont | Bild 25 |
| {zt(53)}, Aufnahme | Martins Stimme vom Gerät | Reuter hört nur zu, noch passiert nichts | Bild 53 |
| {zt(56)} | Reuter spricht ihn nach | Martin ist frei, der Sitz neben ihm wird glatt. Er sitzt neben Reuter | Bild 56 bis 62 |
| {zt(83)} | Samira sagt ihn mit Absicht | Reuter ist frei. Er sitzt neben ihr | Bild 83 bis 85 |
| {zt(97)} | keiner spricht. **Der Zuschauer liest ihn** | Samira ist frei. Er sitzt neben uns | Bild 97 bis 100 |

Gehört wird der Satz dreimal (Aufnahme, Reuter, Samira). **Geschrieben steht er genau einmal, in Bild 97.** An den drei Stellen davor bleibt der Untertitel leer. Das kündigt Samira in Bild 11 selbst an.

## Untertitel, die mit Absicht anders sind
| Bild | Zeit | Was unten steht |
|---|---|---|
{ut}

Alle anderen Untertitel stimmen Wort für Wort. **Diese Liste bekommt der Prüfer vorher.** Wird der Film hochgeladen, keine automatischen Untertitel der App einschalten und keine Untertiteldatei mitgeben, sonst steht der Satz zu früh da. Er kommt auch in Titel, Beschreibung und Kommentar nie in der Ich-Form vor.

## Es muss sich neu anfühlen: die vier Antworten
1. **Was ist neu?** Ein Mann spricht Deutsch, und alle hören eine fremde Sprache. Und ein Untertitel, der nicht von der Sprecherin kommt.
2. **Was glauben alle falsch?** Dass der Fremde eine unbekannte Sprache spricht, und dass die Schrift unten harmlos ist.
3. **Was läuft ab?** Der Abstand des leeren Stuhls. Dreimal genau dieselbe Sicht auf Samira vor der Kamera: eine Armlänge ({zt(11)}), eine Handbreit ({zt(67)}), Lehne an Lehne ({zt(91)}).
4. **Was ist der Beweis?** Die Aufnahme aus Bild 1. Am Anfang hört man das Gerede, in Bild 53 denselben Moment auf Deutsch. Dazu das Blatt mit den Strichen, das man nur umdrehen muss.

`Vorbild: Vorgarten und elf Nächte (eigener Kanal) | Muster: normales Gespräch, ein Satz stimmt nicht; stille Hinweise zum Selberfinden; Zuschauer wird am Ende gemeint | neu: Thema, Figuren, Ort, Wendung, erster Satz, Titel`

## Die Uhr
Eine Nacht, eine Wache. Wanduhr 3:10 (Bild 3), Bildschirm 3:31 (Bild 42), vor der Kamera 3:52 (Bild 11), 3:55 (Bild 67) und 3:58 (Bild 91). Die drei Kamerabilder sind derselbe spätere Moment: Samira erzählt uns den Film, während wir ihn sehen.

---
"""+'\n'.join(body)+f"""

---

## Faire Hinweise (alle beim zweiten Ansehen zu finden)
| Hinweis | Bild |
|---|---|
| Der Mann schreit einen leeren Stuhl an, nicht die Menschen | 1 |
| Lippen und Stimme passen nicht zusammen | 7 |
| „Fehlt unten ein Satz, ist das Absicht.“ | 11 |
| „Beim Dolmetschen sage ich ‚ich‘ und meine ihn.“ | 12 |
| Das Blatt mit den Strichen, von Samiras Seite aus gesehen verkehrt herum | 14 |
| Er zeigt die ganze Nacht auf das Aufnahmegerät | 15 |
| Seine Schuhe stehen still, der Stuhl rutscht | 16 |
| Unten steht „Such ihn neben mir“, gesagt wird „Such ihn nicht neben mir“ | 67 |
| „Wer liest, sagt es im Kopf.“ | 75 |

**Dinge, die wiederkommen:** der leere Stuhl, die Mulde im Polster, das Blatt, die Spiegelscheibe, die zwei Töchter auf dem Foto, das rote Licht der Aufnahme.

## Logik, einmal kritisch gelesen
- **Warum versteht Martin keiner?** Weil sie zuhören. Samira ist für Gehörlose da und sieht auf den Mund. Lippen kann keiner zudecken.
- **Warum rufen sie eine Dolmetscherin für Gehörlose?** Fünf andere haben nichts erkannt, sie ist die Letzte auf der Liste.
- **Woher weiß Martin von der Regel?** Von der Frau am Bahnsteig. Sie war sofort frei, er sah ihn neben sich, und er hat drei Nächte gemerkt, was jedes laute Wort tut. Vom Handy weiß er auch, dass Geräte ihn richtig hören.
- **Warum sagt er den Satz überhaupt auf die Aufnahme?** Reuter hat gefragt, ob noch jemand da war. Martin hat geantwortet, voller Angst und weil ihn ohnehin keiner versteht. Danach fiel ihm das Gerät auf. Seitdem zeigt er darauf.
- **Warum schreibt er keine Warnung?** Er führt ihm die Hand, es werden nur Striche (Bild 14).
- **Warum formt er für Samira nicht den Satz selbst?** Weil auch Lesen zählt. Er warnt nur davor (Bild 25).
- **Warum lügt Samira?** Sie glaubt, dass es ihr zuhört. Das ist menschlich und reicht. Sie sagt es uns sofort selbst (Bild 29).
- **Warum hört keiner die Aufnahme früher ab?** Alle halten es für eine fremde Sprache. Erst Samiras „Er spricht Deutsch“ bringt Reuter darauf.
- **Warum hört Reuter ihre Warnung nicht?** Kopfhörer, Glas, und solange er die Sprechtaste hält, ist der Rückweg zu.
- **Warum rennt Samira nicht zur Tür des Nebenraums?** Sie begreift es erst in Bild 50, die Scheibe ist zwei Schritte weg, und die Zeit bis zum Satz sind {b[55]['t']-b[50]['t']:.0f} Sekunden.
- **Warum ist Reuter allein?** Kleine Wache, die Streife ist draußen. Vor der Tür steht nur ein Wagen (Bild 5).
- **Warum verstummt Reuter so viel schneller als Martin?** Martin hat drei Nächte fast geschwiegen, Reuter schreit ohne Pause.
- **Warum sagt Samira den Satz, statt zu schweigen?** Reuter kann nicht mehr sprechen. Nur wer ihn übernimmt, macht ihn frei.
- **Warum erzählt sie es, obwohl jedes Wort ihn holt?** Der Schreibdienst tippt die Aufnahme ab, dort nimmt nachts keiner ab (Bild 89). Sie hatte geschwiegen, jetzt will sie reden. Auf einer Aufnahme versteht man sie.
- **Warum hören wir ihn in den Kamerabildern nicht?** Geräte hören ihn nicht. Erst als er neben uns sitzt, hören wir ihn, nur rechts.
- **Warum merkt sie die falschen Untertitel nicht früher?** Sie sieht beim Reden in die Kamera, nicht auf den Bildschirm. In Bild 93 schaut sie zum ersten Mal hin.
- **Wie kann der Stift auf ihm liegen (Bild 38)?** Er ist da und hat Gewicht, man sieht ihn nur nicht. Darum auch die Mulde.
- **Was sieht der Film wann?** Das Wesen ist nur mit den Augen dessen zu sehen, neben dem es sitzt: Bild 62 und 71 Reuter, Bild 85 und 87 Samira, Bild 100 wir. In allen anderen Bildern ist der Platz leer. **Diese Liste gilt streng.**
- **Gestrichen, weil schwach:** eine Zahl oder ein Zählen, ein Funkruf an Kollegen, eine zweite Warnung per Zettel, ein früheres Opfer, eine Schlussszene am Morgen, ein Trick gegen das Wesen.
- **Abstand zu eigenen Filmen, ehrlich:**
  - `zahnarzt`, der nächste Nachbar: Auch dort geht etwas durch Aussprechen über, und am Ende ist der Zuschauer gemeint. Diese Nähe bleibt. Anders sind: keine Zahl, kein Zählen, einmal reicht, der Gegner verspricht sich nicht. Die Heldin nimmt es freiwillig auf sich. Der Zuschauer spricht nicht mit, er kann sich gegen das Lesen gar nicht wehren.
  - `schaffner` (Fahrkarte): Auch dort warnt ein Fremder. Hier ist kein Mensch der Böse, der Platz ist leer.
  - `fundbuero`: keine Stimme am Telefon, keine gestohlene Stimme, keine Höflichkeit. `plakat`: niemand wird jemandem ähnlich. `station4`: kein Regelzettel. `klassentreffen`: Auch dort gibt es einen leeren Stuhl, dort saß ein Vergessener, hier wechselt der Platz.
- **Fremde Sprache:** Es ist ausdrücklich keine. Der Ton entsteht aus den fertigen Aufnahmen von Martin und Reuter, rückwärts, tiefer und gedämpft. **Sie klingt klar erfunden, nie wie eine echte Sprache:** Wer sie hört, darf an kein Land und kein Volk denken. In der Tonprobe eigens darauf hören; klingt eine Stelle nach einer echten Sprache, wird sie anders geschnitten. Kein echtes Wort bleibt verständlich, kein Land genannt, niemand macht sich darüber lustig.
- **Gehörlose** werden sachlich genannt. Lippenlesen klappt im echten Leben nur teilweise, hier ist es Samiras Beruf und Können. Es kommt keine Gebärde vor, damit keine falsch gezeigt wird.
- **Polizei:** erfunden, sachlich, kein Wappen, kein Ortsname. Reuter ist müde und ungeduldig, nie grob. Er fasst Martin nicht an.

## Schreckmomente
| Nr. | Zeit | Bild | Was |
|---|---|---|---|
{schr}

Davor jeweils fast still, nie ganz tot. Ausnahme Nr. 1: Der Film beginnt damit. Nr. 5 kommt am Teilanfang direkt nach dem Riser. Dazwischen kleine Stiche: Die Stimme redet bei geschlossenem Mund weiter (Bild 21), der Stuhl springt zurück (Bild 43). **Nr. 8 ist der stärkste:** Er hat den ganzen Film nur gesessen. Jetzt steht er auf, und er tut es unseretwegen.

## Teile
| Teil | Film | Länge | Erster Schreck | Offene Frage am Ende |
|---|---|---|---|---|
| 1 | {mz(te[0])} bis {mz(te[1])} | {mz(tl[0])} | Mann wirft sich vom leeren Stuhl weg | Welchen Satz hat sie weggelassen? |
| 2 | {mz(te[1])} bis {mz(te[2])} | {mz(tl[1])} | Licht aus, Stuhl vor ihr | Er sitzt jetzt neben Reuter. Kann sie ihn retten? |
| 3 | {mz(te[2])} bis {mz(te[3])} | {mz(tl[2])} | Reuter kracht gegen das Glas | keine, Schluss auf dem Schrei |

Keine Tafel, kein Schwarz, kein Hinweis „Teil 2 folgt“ am Ende. Teil 2 und 3 erklären sich in ihrem ersten Satz selbst (Bild 33 und 67). Zeiten gerechnet mit 13 Zeichen je Sekunde und 0,55 Sekunden je Zeile, nach der Aufnahme neu messen. Erlaubt sind 2:30 bis 2:58. **Reserve, falls schneller gesprochen wird:** Teil 1 Bild 19, 20, 26, 31 je +1,5 s. Teil 2 Bild 38, 41, 52, 61 je +1,5 s.

## Figuren (alle neu)
Drei Stimmen, drei Menschen, ein Wesen. Vor dem Bauen Register in `bau/koepfe.py` und `film/vergleich.py`.

1. **Samira Rahal, 27.** Jung und hübsch: ovales Gesicht mit weichem, klarem Kiefer, große, fast schwarze Augen mit klarem Lichtpunkt, kräftige, schön geschwungene Brauen, schmale gerade Nase, volle Oberlippe, kleine Narbe in der linken Augenbraue. Warme, mittelbraune Haut, überall derselbe Ton. Langes, glattes, schwarzbraunes Haar, tief im Nacken zusammengebunden, eine Strähne frei am rechten Ohr. Mittelgroß, aufrecht. **Weinroter Rollkragenpullover**, dunkelgraublaue Hose, dunkelgrüne Halbschuhe. Kurze Nägel ohne Lack. Keine Augenringe.
   *Stimme:* junge Frau, klar, ruhig, warm. Drei Arten: Gespräch, Mitlesen (etwas gleichmäßiger), vor der Kamera (nah, müde, trocken). Der Erzähler ist dieselbe Aufnahmeart wie vor der Kamera. Kein Akzent.
2. **Martin Vogt, der Fremde, 41.** Anständig, verängstigt, sympathisch. Langes Gesicht, hohe Stirn, weiche graublaue Augen, tiefe Schatten darunter (drei Nächte wach), schmale Nase mit kleinem Höcker, **klare, gut lesbare Lippen**, drei Tage Bart nur am Kinn. Helle, müde Haut. Aschblondes, zerdrücktes Haar. Schlank, eingezogene Schultern. Ockerfarbene Strickjacke mit einem fehlenden Knopf, hellblaues Hemd, braune Hose, schwarze Schnürschuhe.
   *Stimme:* Mann um 40, weich, heiser, erschöpft. **Zum ersten Mal zu hören in Bild 53, live erst in Bild 58.** Das muss nach einem ganz normalen, netten Menschen klingen.
3. **Hauptmeister Reuter, 49.** Müde, trocken, kein Bösewicht. Rundes, kräftiges Gesicht, breite Nase, hellbraune Augen, kurze dunkle Haare mit grauen Schläfen, Schnurrbart, kleine Ohren. Gebräunte Haut. Kräftig, kleiner Bauch. Dunkelblaue Uniform ohne Wappen und ohne Ortsnamen, nur „POLIZEI“ am Rücken, Ärmel hochgekrempelt, Ehering.
   *Stimme:* Mann um 50, tief, knapp, müde, später in echter Panik.

### Der Beisitzer (neue Art `beisitzer`)
**In einer halben Sekunde zu verstehen: ein viel zu langer Mann, der sitzt und dir das Gesicht zudreht. Einer, der seit hundert Jahren in Wartezimmern sitzt.** Kein Anzug, nichts Schwarzes (sonst denkt jeder an eine bekannte Figur). Ausgeleierter brauner Strickpullover, zu kurze Ärmel, Cordhose, an Knien und Gesäß blank gesessen, nackte lange Füße, Rücken krumm gewachsen, lange Hände auf den Knien. Sitzend so groß wie ein stehender Mensch. Er sitzt immer gleich, nur der Kopf bewegt sich.
- **Kopf:** kahl, schmal, blass, heile Haut. **Keine Lippen:** Die Haut um den Mund ist vom ewigen Reden glatt weggewetzt, die Zähne liegen offen und reden ohne Pause. Für eine Frau, die Lippen liest, ist das das Schlimmste: Hier gibt es nichts zu lesen. Keine Augen, nur flache Mulden.
- **Das Geheimnis der Mulden:** Es sind Abdrücke von Ohren, von allen, an die er sich je gelehnt hat. In Bild 62, 71, 85 und 87 sieht man nur unklare Dellen im Halbdunkel. Die Augenhöhlen selbst bleiben leer, dort sitzt nie ein Ohr. Erst in Bild 100 erkennt man die Abdrücke, durch Schatten, nicht durch Farbe: verschieden groß, gedreht, übereinander. Gewählt ist Fassung A: flach, sie zucken leicht.
- **Steigerung:** 62 ganze Gestalt im blauen Halbdunkel. 71 dreimal kurz, immer näher. 85 Zähne nah. 87 er schweigt und lauscht, das ist schlimmer als das Reden. 100 er steht auf.
- **Nicht komisch:** kein Grinsen (Mundwinkel gerade), nichts steht vom Kopf ab, Ohrabdrücke flach wie in Wachs gedrückt, nur 3 bis 4 mm Rand, unregelmäßig, verschieden groß, höchstens 14. Licht nur von der Seite, nie flach von vorn. Kein Blut, keine Wunde, keine Zunge im Vordergrund.
- *Stimme:* nur das Gerede. Er sagt nie ein verständliches Wort.
- **Als Allererstes als Probe bauen:** von weit, halbweit und nah, dazu das Aufstehen und Hinsetzen. Hauptsache am Schluss sind die Ohrabdrücke, nicht der Mund.

## Orte (4 kleine Bauten, ein zusammenhängender Gang)
1. **Verhörraum**, 4,5 × 3,5 m: grauer Tisch, vier gleiche Stühle mit grauem Polster, nackte Neonröhre, Spiegelscheibe an der Südwand, Lautsprecher darüber, Wanduhr, Heizung mit abgeblätterter Farbe, Kabelkanal, Stativ mit Kamera in der Ecke (ab Bild 3 da), Tür zum Flur. Ecken fast schwarz.
2. **Nebenraum**, 2,2 × 4,5 m: Pult mit Bildschirm, Regler, Mikrofon mit Sprechtaste, Foto der Töchter, zwei Drehstühle, Kaffeemaschine, Schlüsselkasten, Regal mit Ordnern, Plakat. Licht nur vom Bildschirm und durch die Scheibe.
3. **Flur**, 14 m: neun Stühle in einer Reihe, Getränkeautomat am Ende, sechs Deckenlampen, die nacheinander ausgehen können, Pinnwand, Wasserspender, nasser Steinboden.
4. **Hof davor:** flacher Bau, ein helles Fenster, ein Wagen, Laterne, Schneeregen, Pfützen.

**Licht:** Teil 1 harte, leicht grünliche Röhre von oben. Teil 2 blaues Bildschirmlicht gegen das harte Weiß hinter dem Glas. Teil 3 Automatenlicht im dunklen Flur, vor der Kamera zuletzt fast nur noch Laptop und kaltes Weiß. Nie gemütlich, Gesichter bleiben am Handy erkennbar.

**Seiten:** Samira sitzt mit dem Rücken zur Spiegelscheibe, Martin schaut zur Scheibe. Seitlich gesehen Samira links, Martin rechts. Der leere Stuhl steht neben Martin, von Samira aus links. **Zum Schluss steht die Kamera auf Martins Platz.** Der leere Stuhl daneben ist genau der, auf dem ER in Teil 1 saß.

## Requisiten und heikle Griffe
| Ding | So wird es einfach und sauber |
|---|---|
| Leerer Stuhl | Bewegt sich nur ruckweise und mit Gewicht, kratzt, kippelt nach. Mulde als Form im Polster, an oder aus |
| Stift auf dem unsichtbaren Schoß | Echter Fall über 15 cm, landet weich, rollt über eine unsichtbare runde Fläche, fällt mit Schwerkraft |
| Aufnahmegerät | Kleines Gehäuse, rotes Licht, Stopptaste. Rechte Hand, Daumen vorn |
| Blatt | Die Striche sind von Anfang an die Wörter LIES, auf dem Kopf und übereinander. In Bild 14 darf man es nicht lesen können, in Bild 95 sofort |
| Kopfhörer, Sprechtaste | Beide Hände an den Muscheln, danach nur eine Kuppe auf der Taste |
| Tippen | Laptop schräg, Handballen liegt auf, Finger treffen die Tasten im Takt der Buchstaben. Früh als Probe |
| Hände auf dem Glas | Flach, Abdruck bleibt, Reuters und Samiras Abdrücke bis zum Schluss an der Scheibe |
| Spiegelscheibe | Nebenraum dunkel: Spiegel, aus der Szene gerechnet. Licht an: Fenster. Nie halb und halb |
| Lippen ohne eigene Stimme | Martins und Reuters stumme Sätze nach dem Text in der Zeile „Lippen“, langsam und deutlich, gleiche Lautformen wie sonst |

## Wasserzeichen „@horror.storys_22“, darunter „22“
Stofftasche: Bild 2 ({zt(2)}, groß und ganz). Plakat im Nebenraum an der Wand über dem Pult: Bild 42 ({zt(42)}), 51 ({zt(51)}), 65 ({zt(65)}). Getränkeautomat: Bild 72 ({zt(72)}), 74 ({zt(74)}), 78 ({zt(78)}), 85 ({zt(85)}); klein und weit hinten auch in 40. So steht es in jedem Teil. Nie auf Polizeischildern, nie gespiegelt (in der Spiegelscheibe ist nie eines zu sehen), nie über Gesicht, Untertitel oder Schreckbild.

## Ton
Fast keine Musik. Es tragen: Neonröhre, Wanduhr, das Kratzen des Stuhls, das Gerede. **Das Gerede ist sein Geräusch:** Der Zuschauer lernt in Bild 21, dass es nicht aus Martins Mund kommt, und hört in Bild 73, dass es den Menschen gewechselt hat. Alles vor der Kamera (Bild 11, 67, 91 bis 99) klingt trocken wie eine Aufnahme, ohne ihn. In Bild 100 ist er zum ersten Mal ganz rechts am Ohr, auf dem Handy in der Mitte mitgemischt. Die Stille nach dem getippten Satz (Bild 97) nie kürzen. Herzrasen nur mit `herzrasen_handy` und `herzschlag_handy`.

**Bewusste Ausnahmen für die Prüfer:** Martins und Reuters Lippen passen nicht zum Ton (Bild 6, 7, 12, 13, 43, 68, 73). In Bild 25, 36, 37, 46, 49, 78 und 80 bewegen sich Lippen ohne Ton. Dazu die Untertitel aus der Tabelle oben. Das alles ist die Geschichte.

## Zeichenzahl
| Rolle | Zeilen | Gesprochen | Mit Regieangaben |
|---|---|---|---|
{rollen}
| **Zusammen** | **{sg[0]}** | **{sg[1]}** | **{sg[2]}** |

Zum Aufnehmen sind es drei Stimmen: Samira mit Erzählung {z[E][2]+z[I][2]}, Reuter {z['Reuter'][2]}, Martin {z[M][2]} Zeichen (mit Regie). Die stummen Lippensätze werden nicht aufgenommen. Das Gerede und die Schreie kosten nichts: vorhandene Aufnahmen, bearbeitet.

## Titel und Bild (Vorschlag)
- **Ganzer Film:** Übersetz das nicht. Er sitzt neben dir. (39 Zeichen, hält, was er verspricht)
- **Andere Möglichkeiten:** „Lies den letzten Untertitel nicht.“ · „Alle hören eine fremde Sprache. Er spricht Deutsch.“
- **Teile:** derselbe Titel mit „(Teil 1)“, „(Teil 2)“, „(Teil 3)“
- **Titelbild:** eigenes Bild, 1280 × 720: Samira von vorn, entsetzt, hart beleuchtet. Neben ihr ein leerer Stuhl mit tiefer Mulde, dicht an ihrer Schulter. Schrift: „NICHT ÜBERSETZEN“. Zeigt weder das Wesen noch den Trick mit der Schrift.
- **Erster Kommentar:** Hand aufs Herz: Hast du den letzten Satz gelesen, oder hast du rechtzeitig weggeschaut?
"""
av='\n'.join(f"| {k} ({len(x)}) | {', '.join(map(str,x))} |" for k,x in sorted(v.items(),key=lambda q:-len(q[1])) if len(x)>1)
ein1=', '.join(str(x[0]) for x in v.values() if len(x)==1)
p={k:round(100*x/ges) for k,x in g.items()}
liste=f"""# Einstellungsliste `dolmetscherin`

Gehört zu `dolmetscherin.md`, gleiche Bildnummern. {len(b)} Einstellungen, rund {mz(ges)}, im Schnitt {ges/len(b):.1f} s.

**Weit {p[W]} % · halbweit ab Knie {p[H]} % · ab Hüfte {p[A]} % · nah {p[N]} % der Laufzeit** ({gn[W]} / {gn[H]} / {gn[A]} / {gn[N]} Einstellungen). Weit und halbweit zusammen **{round(100*(g[W]+g[H])/ges)} %**, nie zwei nahe hintereinander.
- **Halbweit** heißt: Figur ab dem Knie oder ganz, der Ort füllt mehr als die Hälfte des Bildes. In den Proben am Bild nachmessen.
- **Ab Hüfte** heißt: der Raum bleibt zu erkennen, das Gesicht ist nie höher als ein Drittel des Bildes.
- Länger als 2,6 s nah sind nur Bild 7 und 21 (je 3 s, sie tragen „er spricht Deutsch, aber einer redet lauter“) und der letzte Schreck (Bild 100).
- **Keine Kameraansicht öfter als 4-mal.** Der Name der Ansicht steht vorn in der Spalte Kamera, die Zählung unten.
- Jede Einstellung über 6 Sekunden hat unter „Danach neu“ eine Handlung, eine Reaktion oder eine Kamerabewegung.

**Bilder, die die Auflösung tragen** (groß, unverdeckt): 1 und 53 derselbe Moment mit zwei Tönen, 21 Mund zu und es redet, 38 Stift in der Luft, 42 „gesendet“, 57 die Mulde wird glatt, 75 „Wer liest“, 92 bis 97 die Schrift, 98 und 99 Samira sieht ihn nicht mehr.

**Bis zum Schluss geheim:** Den Satz liest man vor Bild 97 nirgends. Das Wort LIES auf dem Blatt ist vor Bild 95 nicht zu erkennen. Die Ohrabdrücke sind vor Bild 100 nur unklare Dellen. Er steht vor Bild 100 nie.

**Wer sieht ihn?** Zu sehen ist er nur in Bild 62, 71, 85, 87 und 100. Überall sonst ist der Platz leer.

**Weltbilder:** die Wache im Schneeregen mit einem hellen Fenster (5), beide Räume wie aufgeschnitten nebeneinander (51, 65), der Flur senkrecht von oben (76).

## Techniken aus `WELT3D.md`
| Ort | Nummern | Wofür |
|---|---|---|
| Überall | 4, 5, 12 | echte Stoffe (Polster, Lack, Glas, Haut), feine Poren und Kratzer, Hände und Füße auf Zielpunkten |
| Verhörraum | 8, 13, 15 | Spiegelscheibe, Neonröhre, Lichtkegel im Dunst |
| Nebenraum | 8, 13, 15 | helle Scheibe, leuchtender Bildschirm, Dampf der Tasse |
| Flur | 7, 8, 13, 15 | neun Stühle, jeder anders abgenutzt, nasser Boden, Automat, Lampen gehen aus |
| Hof | 8, 13, 14, 15, 16 | Schneeregen, Pfützen, Hausfront mit Einzelheiten |
| Haarsträhne | 6 | Bild 27, Bild 91 |

Vor dem Rechnen je Ort ein Testbild, dazu Probebilder: Samiras Gesicht und Hand bei allen vier Lichtern, Martins Lippen nah, der Beisitzer in drei Größen, die Mulde im Polster, die tippende Hand.

## Anschlussliste
| Was | Teil 1 | Teil 2 | Teil 3 |
|---|---|---|---|
| ER | neben Martin | neben Martin, ab Bild 56 neben Reuter | neben Reuter, ab Bild 83 neben Samira, ab Bild 97 neben uns |
| Sein Stuhl im Verhörraum | neben Martin, rückt in Bild 16 näher, ab Bild 23 dicht an ihm | in Bild 32 vor Samira, ab Bild 43 wieder eine Handbreit neben Martin, ab Bild 57 leer, bleibt dort stehen | ab Bild 90 neben dem Stativ |
| Mulde im Polster | da, noch nicht gezeigt | Bild 34 tief, Bild 57 wird glatt | an Samiras Nachbarstuhl in Bild 67 und 91, wird glatt in Bild 98 |
| Stuhl neben Samira (nur Kamerabilder) | Bild 11 eine Armlänge | | Bild 67 eine Handbreit, Bild 91 bis 99 Lehne an Lehne |
| Drehstuhl im Nebenraum | leer, steht an der Wand | rollt in Bild 61 neben Reuter, folgt ihm in Bild 65 | steht in Bild 66 neben ihm |
| Aufnahmegerät | auf dem Tisch, rotes Licht, ab Bild 30 bei Reuter | ab Bild 42 am Pult | bleibt dort |
| Reuters Tasse | nicht da | Bild 40 in der Hand, ab Bild 41 auf dem Pult | steht dort |
| Blatt | auf dem Tisch, in Bild 11 halb unter einer Akte | auf dem Tisch | halb unter der Akte, frei und gedreht in Bild 95 |
| Stift | auf dem Blatt | ab Bild 39 am Boden | liegt am Boden |
| Samiras Tasche | ab Bild 4 an ihrer Lehne | dort | dort, in den Kamerabildern verdeckt |
| Stativ mit Kamera | steht in der Ecke, aus | dort | ab Bild 90 auf Martins Seite, rotes Licht |
| Laptop | zugeklappt am Tischende, in Bild 11 offen | zugeklappt | offen in den Kamerabildern |
| Tür zum Verhörraum | auf bis Bild 3, dann zu, auf in Bild 31 | knallt zu in Bild 32 | auf ab Bild 69, zu ab Bild 90 |
| Licht im Nebenraum | aus | aus, nur Bildschirm und Schreibtischlampe, Lampe aus in Bild 65 | an ab Bild 66, aus in den Kamerabildern |
| Handabdrücke auf der Scheibe | keine, aber in Bild 11 schon da | ab Bild 51 von Samira | ab Bild 66 auch von Reuter, bleiben |
| Reuter | steht, geht um den Tisch | sitzt am Pult, in Bild 65 in der Ecke | am Automaten ab Bild 72, steht ab Bild 86 |

**Achtung bei Bild 11:** Es liegt zeitlich nach Bild 90. Abdrücke auf der Scheibe, Stativ, fehlender Martin: alles wie am Ende. Uhren: 3:52, 3:55, 3:58.
"""+'\n'.join(einst)+f"""

## Kameraansichten, gezählt
| Ansicht | Bilder |
|---|---|
{av}

Nur einmal kommen vor: {ein1}.

## Geräusche
Geprüft gegen beide Listen im privaten Repo (`klaenge/` auf `claude/affectionate-gates-2uiy6z`, `zentrale/sounds` auf `claude/bold-cerf-z1u105`). Nur nach Namen geprüft, noch nicht angehört.

### Vorhanden
| Wofür | Name |
|---|---|
| Das Gerede (fremde Stimme) | fertige Aufnahmen von Martin und Reuter, rückwärts, tiefer, gedämpft, dazu ganz leise `fluestern_1` bis `_4` |
| Neonröhre, Licht aus und an | `neonroehre`, `stromausfall_1`, `lichtschalter_1` bis `_4` |
| Wanduhr | `wanduhr`, `uhr tickt` |
| Stuhl kratzt, schlägt an, rückt | `stuhl_1` bis `_4`, `stuhl_ruecken_1`, `platte schieben` |
| Polster knarrt | `Stuhl knarrt`, `Stuhl knarrt 2`, `Bürostuhl lehnt zurück` |
| Drehstuhl rollt | `stuhl rollt` |
| Tisch kracht | `faust_tuer_1` bis `_3` mit `Wuchtiger Schlag` |
| Türen, Klinken | `stahltuer_1` bis `_4`, `klinke_1` bis `_4`, `tuer_zu` |
| Schritte, Rennen auf Stein | `schritte_flur`, `schritt_stein_1` bis `_4` einzeln, `film/schritte.py` |
| Stift fällt, rollt | `ablegen weich`, `stift kullert` |
| Papier | `papier`, `papier leicht` |
| Gerät, Taste, Stecker, Sprechanlage | `taste_rekorder_1`, `kassettentaste_1` bis `_4`, `sprechanlage_1`, `funk_1` bis `_4` |
| Kaffeemaschine tropft, Tasse | `Wassertropfen`, `tasse ab` |
| Tippen, einzelne Anschläge | `tippen tastatur`, `taste klick` |
| Schläge gegen Glas | `hand nasses blech`, `faust_tuer_4` leise |
| Automat brummt, Dosen klappern | `kuehlschrank brummt`, `geschirr bebt`, `metal` |
| Körper prallt, rutscht | `koerper_faellt_1`, `_2`, `_4` |
| Schneeregen im Hof | `Regen draußen`, `regen_fenster` |
| Nasses Einatmen am Ohr | `einatmen_nass_1` |
| Zähne ticken, schnappen | `zaehneklappern` einzelne Schläge, `zaehne schnappen`, `maul_schnappen_1` |
| Knie krachen beim Aufstehen | `knochen_brechen_1` und `_2`, `kiefer krachen` |
| Atem, Erschrecken, Schluchzen | `atem_frau`, `atem_mann`, `keuchen_mann`, `einatmen schreck frau`, `Mann erschrickt`, `Mann Schluchzer` |
| Herz | `herzrasen_handy`, `herzschlag_handy` |
| Schreck | `schreck_schlag_1` und `_2`, `schrei_verzerrt_1` und `_2`, `geigen_reissen_1` und `_2` |
| Letzter Schrei | `mann_schreit_1` stark tiefer, `viele_muender_schrei_1`, `schrei_verzerrt_2` |
| Spannung | `spannung_teppich_1` und `_2`, `geigen_steigen_1` und `_2`, `drone_dunkel`, `Anstieg vor dem Schlag` |

### Fehlt: 0
Nichts muss neu gemacht werden. **Einziges Risiko:** Klingt das rückwärts gelegte Gerede in der Probe nach Technik statt nach Mensch, wäre ein Geräusch nötig (ein Mann redet schnell und ohne Wörter, 10 s). Erst nach dem Ja. **Nichts ist aufgenommen oder erzeugt.**

## Schwierigste Stellen, zuerst als Probe bauen
1. Bild 62, 85 und 100: der Beisitzer weit, nah, im Aufstehen und Hinsetzen. Entscheidet, ob der Film gruselig oder komisch ist.
2. Bild 92 bis 97: Schrift unten gegen die Stimme. Muss ohne Erklärung beim ersten Mal verstanden werden, auch ohne Ton.
3. Bild 7: Martins Lippen nah, deutlich, dazu der falsche Ton. Darf nicht wie ein Fehler aussehen, darum sagt Samira es sofort danach.
4. Bild 94: die tippende Hand.
5. Bild 38 und 39: der Stift auf dem unsichtbaren Schoß.
6. Bild 66: Spiegel wird zum Fenster.
"""
texte=f'''# „Übersetz das nicht. Er sitzt neben dir.“ (`dolmetscherin.mp4`)

## ACHTUNG: Diese Untertitel sind mit Absicht falsch oder fehlen
**Nicht verbessern. Keine automatischen Untertitel einschalten. Keine Untertiteldatei mitgeben.** Die Fehler sind die Geschichte: Jemand anderes schreibt unten mit.

| Bild | Zeit im ganzen Film | Was unten steht |
|---|---|---|
{ut}

Alle anderen Untertitel stimmen Wort für Wort. Der Satz aus Bild 97 kommt in Titel, Beschreibung, Kommentar und Tags nie in der Ich-Form vor. Die Zeiten sind geplant und werden nach dem Schnitt neu eingetragen.

YouTube schreibt manchmal von selbst Untertitel. Nach dem Hochladen in YouTube Studio nachsehen und die automatische Fassung löschen, in TikTok und Instagram die Untertitel ausschalten.

# Texte zum Veröffentlichen
Langer Film, geschätzt 7:39, noch ohne Ton. **Nichts einplanen ohne Alis Ja.** Ganzer Film auf YouTube und TikTok (unter 10 Minuten), dazu 3 Teile auf TikTok, Instagram und YouTube Shorts. KI-Kennzeichnung an, „nicht für Kinder“, öffentlich.

**Titel:** Übersetz das nicht. Er sitzt neben dir.

**Ersatztitel**
- Der Mann redet. Aber sein Mund sagt etwas anderes.
- Lies diese Untertitel nicht laut

**Beschreibung (YouTube, ganzer Film)**

#Horrorgeschichte #Gruselgeschichte #HorrorStories

Zehn nach drei in der Nacht. Ein Mann redet seit Stunden, und keiner kennt seine Sprache. Fünf Dolmetscher sind schon gegangen.

Samira ist die Letzte auf der Liste. Sie übersetzt für Gehörlose und liest Lippen. Sie sieht sofort: Der Mann spricht Deutsch. Nur die Stimme im Raum gehört nicht zu ihm.

Achte auf die Untertitel. Ab wann hast du gemerkt, dass da jemand anderes mitschreibt?

Abonnier den Kanal, wenn du gerade neben dich geschaut hast.

Erfundene Geschichte, mit KI-Hilfe erstellt.

**Tags (YouTube):** Dolmetscherin Horror, Lippenlesen, falsche Untertitel, Verhör Horror, leerer Stuhl, Polizei Horror, unsichtbares Wesen, Gruselgeschichte, Horrorgeschichte, Horror Animation, Creepypasta deutsch, Horror deutsch, Horror Kurzfilm, Horror Stories

**Erster Kommentar:** Ganz ehrlich: Hast du mitgelesen? Bei welcher Zeile ist es dir aufgefallen?

## Drei Teile (TikTok, Instagram, YouTube Shorts)
„Teil 2 folgt“ und „Teil 3 folgt“ stehen nur im Text, nie im Bild. Zeiten sind geschätzt und werden nach der Aufnahme neu gemessen: 0:00 bis 2:35, 2:35 bis 5:09, 5:09 bis Schluss.

**Teil 1**
- Titel: Übersetz das nicht. Er sitzt neben dir (Teil 1)
- Text: Alle hören eine fremde Sprache. Nur Samira sieht, dass der Mann Deutsch spricht. Teil 2 folgt.

  **▶️ Das ganze Video findest du auf YouTube: @horror.storys_22**

  Erfundene Geschichte, mit KI-Hilfe erstellt.
- Hashtags: #Horrorgeschichte #Gruselgeschichte #Lippenlesen #HorrorStories
- Erster Kommentar: Hättest du Reuter den Satz gesagt?

**Teil 2**
- Titel: Der leere Stuhl ist warm (Teil 2)
- Text: Jedes laute Wort holt ihn näher. Und nebenan hört jemand die Aufnahme ab. Teil 3 folgt.

  **▶️ Das ganze Video findest du auf YouTube: @horror.storys_22**

  Erfundene Geschichte, mit KI-Hilfe erstellt.
- Hashtags: #Horrorgeschichte #Gruselgeschichte #Verhör #HorrorStories
- Erster Kommentar: Steht bei dir gerade ein leerer Stuhl im Zimmer?

**Teil 3**
- Titel: Schau nicht auf die Untertitel (Teil 3)
- Text: Samira hat eine Idee, wie sie ihn loswird. Aber unten schreibt längst jemand anderes mit. Letzter Teil.

  **▶️ Das ganze Video findest du auf YouTube: @horror.storys_22**

  Erfundene Geschichte, mit KI-Hilfe erstellt.
- Hashtags: #Horrorgeschichte #Gruselgeschichte #Untertitel #HorrorStories
- Erster Kommentar: Hast du nach unten geschaut?

## Titelbild (1280 × 720)
1. `titelbilder/dolmetscherin-1.jpg`: „WER SITZT HIER?“ Samira starrt auf den leeren Stuhl neben sich, das Polster ist eingedrückt. Ersatz.
2. `titelbilder/dolmetscherin-2.jpg`: „NICHT ÜBERSETZEN!“ Samira groß, beide Hände auf dem Mund, Blick zum leeren Stuhl. **Mein Vorschlag**, weil man Augen und Hände auch ganz klein sofort sieht.

Beide gibt es auch ohne Text: `dolmetscherin-1-ohne-text.jpg` und `dolmetscherin-2-ohne-text.jpg`. Kein Blut. Keins verrät das Wesen, die Regel oder den Trick mit der Schrift.
'''
open(ZIEL+'../dolmetscherin-texte.md','w').write(texte)
open(ZIEL+'dolmetscherin.md','w').write(buch); open(ZIEL+'dolmetscherin-einstellungen.md','w').write(liste)
