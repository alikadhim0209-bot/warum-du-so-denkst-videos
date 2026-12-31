import rechne as R, re
from rechne import *
import os; ZIEL=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../buecher/')
b=[s[1] for s in S if s[0]=='B']
def f(k,nr=0):
    c=[x for x in b if k in x['was'] or any(k in q[2] for q in x['zeilen'])]
    assert c,k; return c[nr]
def n(k,nr=0): return str(f(k,nr)['n'])
def zt(k,nr=0): return mz(f(k,nr)['t'])
def k1(x): return f"{x:.1f}"
te=[x[1] for x in R.teile]+[ges]; tl=[te[i+1]-te[i] for i in range(3)]
sch=[x for x in b if 'SCHRECK' in x['was']]
out=[]
# ---------- Drehbuch
nrT=0;nz=0;body=[];einst=[]
for i,s in enumerate(S):
    if s[0]=='T':
        body.append(f"\n# TEIL {s[1]}, {mz(te[s[1]-1])} bis {mz(te[s[1]])} ({mz(tl[s[1]-1])})"); einst.append(f"\n## Teil {s[1]} ({mz(te[s[1]-1])} bis {mz(te[s[1]])})")
    elif s[0]=='Z':
        nz+=1; t0=S[i+1][1]['t']; body.append(f"\n### {nz}. {s[1]}, {mz(t0)}")
        einst.append(f"\n### {nz}. {s[1]}\n\n| Bild | Zeit | s | Größe | Was | Kamera | Griff und Anschluss | Technik | Fehlerliste |\n|---|---|---|---|---|---|---|---|---|")
    else:
        x=s[1]; w=x['was']; w=re.sub(r'^(SCHRECK \d(?:, der stärkste)?:)',r'**\1**',w)
        w=f"***{w[2:]}*" if w.startswith('**') else f"*{w}*"
        l=[f"- **{x['n']}** · {mz(x['t'])} · {x['g']} · {k1(x['d'])} s · {w}"]
        for a,r,q in x['zeilen']: l.append(f"  - **{a}:** "+(f"[{r}] " if r else '')+q)
        if x['zeilen'] and x['still']: l.append(f"  - *(danach stumm {k1(x['still'])} s)*")
        l.append(f"  - Ton: {x['ton']}"); body.append('\n'.join(l))
        kam=f"**{x['view']}:** {x['kam']}"+(f" **Danach neu:** {x['neu']}." if x['neu'] else '')
        einst.append(f"| {x['n']} | {mz(x['t'])} | {k1(x['d'])} | {x['g']} | {x['was']} | {kam} | {x['griff']} | {x['tech']} | {x['fl']} |")
rollen='\n'.join(f"| {r} | {q[0]} | {q[1]} | {q[2]} |" for r,q in z.items())
sg=[sum(q[i] for q in z.values()) for i in range(3)]
jon=z[E][2]+z[J][2]; arz=z[D][2]+z[X][2]
schr='\n'.join(f"| {i+1} | {mz(x['t'])} | {x['n']} | {t} |" for i,(x,t) in enumerate(zip(sch,["Lampe knallt an, verkehrtes Gesicht mit riesigen Augen","Der Kiefer schlägt zu, etwas Hartes gleitet unter der Haut","Der Stuhl kracht nach hinten","Ein ganzes Gebiss drückt sich von innen gegen die Wange","Hand in der Kapuze, der Mund sagt freundlich „Vier“","Im Schatten kippt der Kopf nach hinten, darunter gehen Zähne auf","Der zweite Mund schreit neben uns und kommt auf uns zu"])))
kopf=f"""# Der Zahnarzt zählt 33 Zähne. Ein Mensch hat 32. (`zahnarzt`), rund {mz(ges)} Minuten

Langer Film, 9:16, 1080 × 1920, 30 echte Bilder je Sekunde, dazu lückenlos drei Teile. Erfundene Geschichte. Stand: Drehbuch, noch nichts gebaut, **keine Stimmen aufgenommen**. *Kursiv* = Bild, [eckig] = Regie (nicht gesprochen). Kamera, Griffe und Techniken stehen in `zahnarzt-einstellungen.md`, gleiche Bildnummern.

**Geschichte in einem Satz:** Jonas will nur aus der Praxis hinaus, aber in seinem Kiefer sitzt ein fremder Zahn, der ihn zwingt, laut zu zählen, und bei einer Zahl darf er nicht ankommen.

**Gefahr in einem Satz:** Wer die Zahl dreimal laut sagt, aus dem wächst ein zweiter Mund.

## Was wirklich passiert
Der dreiunddreißigste Zahn ist der erste Zahn von jemand anderem. Er sitzt immer in einem Menschen und will heraus.

**Seine Regel, die den ganzen Film gilt (Bild {n('Dreimal, und er ist durch')}, vom Mann selbst gesagt):**
1. **Wer neben ihm die Zahl laut sagt, zu dem kommt er.** Denken und Lesen zählt nicht.
2. **Einmal:** Er kommt. **Zweimal:** Er zählt mit, der Mund zählt dann von allein. **Dreimal:** Er bricht durch. Gezählt wird für jeden Menschen einzeln.
3. Wer schon zweimal dran war, zählt auch später immer mit und hört jeden Fehler, selbst wenn der Zahn gerade bei einem anderen sitzt.
4. Bis zweiunddreißig kommt man immer. Vor der letzten Zahl kann man den Mund mit aller Kraft zuhalten.
5. Ist er durch, hat er einen eigenen Mund mit zweiunddreißig eigenen Zähnen. Den nächsten gibt er weiter. Darum zählt er selbst nur bis zweiunddreißig und wartet, dass ein anderer die Zahl sagt.

**Der falsche Zahnarzt** heißt Kolbe und putzt nachts in der Praxis. Er hatte den Zahn neunzehn Jahre lang und hat die Zahl damals zweimal gesagt. Er arbeitet nachts und allein, damit neben ihm keiner zählt. Heute hatte er keine Kraft mehr. Er hat den Zettel „NOTDIENST“ aufgehängt und einen Automaten hingestellt, der nur eine einzige Nummer druckt. Durch die Tür hat er nach Jonas’ Nummer gefragt. Jonas hat sie gesagt, und Kolbe war ihn los.

**Warum er abschließt:** Solange der Zahn nicht durch ist, kann er zu ihm zurück. Jonas soll die Zahl noch zweimal sagen.

**Jonas’ Einfall:** Aufhören kann er nicht, aber er kann sich verzählen. Der Mann verbessert jeden Fehler, sofort und ohne nachzudenken. Jonas lässt genau die eine Zahl aus. Der Mann sagt sie. Es ist sein drittes Mal.

**Der letzte Kniff:** Der Erzähler hat die Zahl den ganzen Film über nie gesagt und uns früh gewarnt: „Falls du mitzählst: bitte leise.“ Am Schluss stehen nicht wir draußen und Jonas drinnen, sondern umgekehrt. Es zählt neben uns bis zweiunddreißig und wartet. Wer jetzt laut weiterzählt, hat ihn. Gemeint ist der Zuschauer.

**Was es NICHT ist:** keine Krankheit, kein Dämon mit Namen, kein echter Zahnarzt. Mehr wird nicht erklärt.

## Wer sagt wann die Zahl? (geprüft)
| Wann | Wer | Sein wievieltes Mal | Folge | Zu sehen |
|---|---|---|---|---|
| Vor neunzehn Jahren | Kolbe | 1 und 2 | Er hat den Zahn und zählt jede Nacht mit | erzählt in Bild {n('Neunzehn Jahre hatte')} |
| Kurz vor dem Film, durch die Tür | Jonas | 1 | Der Zahn kommt zu ihm. Kolbe hat keine Schmerzen mehr | Bild {n('Mir auch nicht')}, erklärt in Bild {n('Ich habe sie laut gesagt')} |
| {zt('sucht mit der Zunge, findet')} | Jonas | 2 | Der Zahn schlägt zu, wandert, zählt ab jetzt mit | Bild {n('sucht mit der Zunge, findet')} und {sch[1]['n']} |
| Bild {n('presst er die Lippen zu.')}: Jonas will den Zettel ablesen | keiner | | Er presst die Lippen zu | Bild {n('presst er die Lippen zu.')} |
| {zt('Es kommt sofort')} | Kolbe | 3 | Der Zahn springt zu ihm zurück und bricht durch | Bild {n('Es kommt sofort')} bis {sch[5]['n']} |
| Schluss | es wartet | | Der Zuschauer soll sie sagen | Bild {n('Wir stehen jetzt drinnen')} |

Gesprochen fällt die Zahl im Film also **genau zweimal**: einmal von Jonas, einmal vom falschen Arzt. Erzähler und Ärztin sagen sie nie. Der Mann weicht dreimal aus: „Da ist einer zu viel“, „Der da nicht“, „Das sage ich nicht gern“.

## Es muss sich neu anfühlen: die vier Antworten
1. **Was ist neu?** Eine Zahl, die man nicht laut sagen darf, und ein Zahn, der zu dem geht, der sie sagt.
2. **Was glauben alle falsch?** Dass der Arzt nach einem Zahn sucht (er hat ihn gerade weitergegeben), und dass der Zuschauer nur zuschaut.
3. **Was läuft ab?** Einmal, zweimal, dreimal. In Teil 3 läuft das Zählen von eins an hörbar auf die Zahl zu.
4. **Was ist der Beweis?** Die Rolle im Automaten, auf jedem Zettel dieselbe Nummer. Und dass der Mann die Zahl nie ausspricht.

`Vorbild: elf Nächte (eigener Kanal), dazu das Muster „Regel mit Takt“ | Muster: normales Gespräch, ein Satz stimmt nicht; Regel, die man mitspielen kann; Zuschauer wird am Ende selbst gemeint | neu: Thema, Figuren, Ort, Wendung, erster Satz, Titel`

## Die Uhr
Der Film läuft in Echtzeit, von 23:52 Uhr bis kurz vor Mitternacht. Zu lesen ist die Wanduhr in Bild {n('Wanduhr: 23:52')} (23:52) und Bild {n('Wanduhr: 23:58')} (23:58).

---
"""
fuss=f"""
---

## Faire Hinweise (alle beim zweiten Ansehen zu finden)
| Hinweis | Bild |
|---|---|
| Nach „Zweiunddreißig“ presst er die Lippen zu | {n('Der ganze Stuhl von der Seite')}, {n('Seine Lippen zählen stumm mit, genau')} |
| „Mir auch nicht.“ Sein Schmerz ist weg, seit Jonas da ist | {n('Mir auch nicht')} |
| Er sagt nie, wie viele es sind | {n('Da ist einer zu viel')}, {n('Der da nicht')}, {n('Das sage ich nicht gern')} |
| Er weicht zurück, bevor Jonas die Zahl sagt | {n('sucht mit der Zunge, findet')} |
| „Falls du mitzählst: bitte leise.“ | {n('Falls du mitzählst')} |
| „Dreißig.“ Er verbessert schneller, als er denken kann | {n('Bei einer Zahl verrutscht')}, {n('verzählt sich vor Schreck')} |
| Kittel mit zu kurzen Ärmeln, Gummischuhe, dicker Schlüsselbund, Putzwagen | {n('Kittel glatt')}, {n('Blick: das Schild')}, {n('steckt den dicken')}, {n('Ein Putzwagen mit Eimern')} |
| Der Erzähler sagt die Zahl nie | jede Erzählzeile |

**Dinge, die wiederkommen:** das Klacken, das Verbessern, der Schlüsselbund, der Blick von oben in den Lichtkreis, die Glastür.

## Logik, einmal kritisch gelesen
- **Warum geht Jonas dort hinein?** Zahnschmerzen, Sonntagnacht, ein Zettel „NOTDIENST“, Licht. Vorher hat er die Praxis angerufen, niemand ging heran, darum kommt der Rückruf.
- **Wer ruft an?** Die echte Ärztin selbst. Die Nummer der Praxis ist auf sie umgeleitet, sie sieht den verpassten Anruf und ruft kurz zurück. Eine Zeile, dann legt sie auf. Der Mann trägt genau ihren Namen am Kittel.
- **Tut sein eigener Zahn nicht mehr weh?** Der fremde Zahn überdeckt alles, „seit ich hier liege“. Für die Geschichte zählt: Bei beiden hört der Schmerz zugleich auf.
- **Warum läuft Jonas nicht weg?** Haustür abgeschlossen, Fenster vergittert, Straße leer. Den Schlüssel trägt der Mann am Gürtel.
- **Warum ruft er nicht früher Hilfe?** Das Handy rutscht in Bild {sch[2]['n']} unter den Schrank. Als er es wieder hat, kommen nur Zahlen aus seinem Mund.
- **Warum schweigt er nicht einfach?** Nach dem zweiten Mal zählt der Mund von allein. Kolbe hat das neunzehn Jahre lang vor der letzten Zahl aufgehalten, indem er sich den Mund zuhielt. Genau das verhindert er bei Jonas („Hände weg vom Mund“).
- **Warum beginnt das Zählen erst am Ende von Teil 2?** Nach dem zweiten Mal wächst der Zahn erst ein paar Minuten. Man hört ihn dabei immer öfter klacken.
- **Warum verrät Kolbe die Regel?** Er war neunzehn Jahre allein damit und glaubt, dass Jonas ihn nicht mehr aufhalten kann.
- **Warum rutscht ihm die Zahl heraus?** Der Fehler kommt auf dem Höhepunkt eines Taktes, den beide zugleich zählen. Dass er immer verbessert, sieht man vorher zweimal. Das erste Mal ist Zufall, beim zweiten versteht Jonas es.
- **Warum kann Jonas „vierunddreißig“ sagen?** Vor der letzten Zahl kann man sich wehren (Regel 4). Er hält den Mund nicht zu, er lenkt ihn um. Man sieht, wie schwer das ist.
- **Warum kommt der Zahn am Ende nicht zu Jonas zurück?** Er zählt nur noch im Kopf und sagt in Bild {n('Schnitt. Wir stehen')} bis {n('Aber du')} nichts.
- **Warum bekommt nicht jeder den Zahn, der irgendwo die Zahl sagt?** Es gilt nur neben ihm (Bild {n('Wer neben ihm')}).
- **Gestrichen, weil schwach:** Geburtstag um Mitternacht, Gipsabdrücke früherer Opfer, ein zweites Röntgenbild, ein Polizist am Schluss, eine Hausnummer.
- **Abstand zu eigenen Filmen:** `fundbuero`: ein einziger kühler Anruf, keine Höflichkeit, keine Abholung, keine fremde Stimme. Eine kleine Berührung bleibt: Auch dort rutscht jemandem ein Wort heraus. Dort ist es die Höflichkeit der Heldin, hier das zwanghafte Verbessern des Gegners, und die Heldenfigur nutzt es. Letztes Bild: dort klappt ein Mund voller Zettel auf, hier sitzt der Mund am Hals unter einem leblosen Kopf. `plakat`: niemand wird jemandem ähnlich, keine verwachsenen Körper. `station4`: kein Zettel mit Regeln. `elfnaechte`, `nachtwache`: Dort zählt man Nächte und Kameras, hier hat das Zählen eine Folge.
- **Keine Vorwürfe gegen Ärzte:** Der Mann ist kein Zahnarzt. Die echte Ärztin sieht man nur auf dem Foto, sie hat nichts damit zu tun. „Dr. Ilmrath“ ist erfunden, eine kurze Suche fand keine Praxis mit diesem Namen.

## Schreckmomente
| Nr. | Zeit | Bild | Was |
|---|---|---|---|
{schr}

Davor jeweils 0,5 bis 2,6 Sekunden fast still, nie ganz tot. Ausnahme Nr. 1: Der Film beginnt damit, davor nur 0,4 Sekunden Lampensummen. Dazwischen kleine Stiche: Handy schrillt (Bild {n('schrillt auf der Metallablage')}), Klacken im Versteck (Bild {n('hält die Luft an')}). **Nr. 7 ist der stärkste:** Zum ersten Mal ist das Ganze zu sehen, und es ist auf unserer Seite der Tür.

## Teile
| Teil | Film | Länge | Erster Schreck | Offene Frage am Ende |
|---|---|---|---|---|
| 1 | {mz(te[0])} bis {mz(te[1])} | {mz(tl[0])} | Lampe an, Gesicht verkehrt herum | Wer ist der Mann, und was passiert beim dritten Mal? |
| 2 | {mz(te[1])} bis {mz(te[2])} | {mz(tl[1])} | Stuhl kracht nach hinten | Jonas’ Mund zählt von allein. Wie hält er ihn auf? |
| 3 | {mz(te[2])} bis {mz(te[3])} | {mz(tl[2])} | Hand in der Kapuze | keine, Schluss auf dem Schrei |

Keine Tafel, kein Schwarz, kein Hinweis „Teil 2 folgt“ am Ende. Teil 2 und 3 erklären sich in ihrem ersten Erzählsatz selbst (Bild {n('Er ist kein Arzt')} und {n('Wer die Zahl dreimal sagt')}). Zeiten gerechnet mit 13 Zeichen je Sekunde, 0,55 Sekunden je Zeile und kleinen Pausen zwischen den Zahlen, nach der Aufnahme neu messen. Erlaubt sind 2:30 bis 2:58. **Reserve:** In Teil 1 und 2 dürfen diese stummen Stellen nach der Aufnahme zusammen um je rund 6 Sekunden wachsen: Teil 1 Bild {n('füllt den Spülbecher')} (+1,5), {n('stolpert zum Spiegel')} (+1,5), {n('Blick: das Schild')} (+1,5), {n('Er hat jedes Wort')} (+1,5). Teil 2 Bild {n('weicht rückwärts hinein')} (+1), {n('kriecht hinter')} (+2), {n('Der Schatten des Mannes')} (+1,5), {n('hält die Luft an')} (+1,5).

## Figuren (alle neu)
Drei Stimmen, zwei handelnde Figuren. Vor dem Bauen Register in `bau/koepfe.py` und `film/vergleich.py`.

1. **Jonas, 26.** Jung und hübsch: ovales Gesicht mit klarem, eher schmalem Kiefer und Grübchen im Kinn, große dunkelbraune Augen mit klarem Lichtpunkt, dichte, leicht geschwungene Brauen, gerade Nase, volle Unterlippe, zwei kleine Leberflecke am rechten Hals. Warme, hellbraune Haut, überall derselbe Ton. Dunkelbraunes, dichtes, welliges Haar, das in die Stirn fällt, an den Seiten kürzer. Mittelgroß, schlank. **Rostoranger Kapuzenpullover**, weißes T-Shirt am Kragen, dunkelblaue Jeans, helle Turnschuhe. Bis Teil 2 ein Papiertuch um den Hals. Keine Augenringe, keine Stoppeln. Glatte Wangen sind wichtig, damit man die Erhebung unter der Haut sieht.
   *Stimme:* junger Mann, warm, wach. Drei Arten: Gespräch, ruhiges Erzählen, und **das Zählen: leer, freundlich, ohne Gefühl**, während die Augen Angst haben.
2. **Der falsche Zahnarzt, R. Kolbe, wirkt wie 48.** Nicht hässlich, aber etwas stimmt nicht: zu ruhig, zu nah, lächelt nur mit dem Mund. Groß und schwer, breite, hängende Schultern, **langer, kräftiger Hals** (wichtig für den Schluss). Breites, flaches Gesicht, runde Stirn, helle Haut mit vielen Sommersprossen, kleine hellgraue Augen mit schweren Lidern und Schatten darunter, helle Wimpern, breite kurze Nase, schmaler Mund, glatt rasiert. Rotblondes, dünnes Haar, sauber gescheitelt. **Lupenbrille mit Lämpchen: Dahinter sind seine Augen riesig, ohne sie klein und müde.** Weißer Arztkittel, zu eng, Ärmel zu kurz, fremdes Schild „DR. ILMRATH“, darunter dunkelgrünes Hemd mit offenem Kragen, graue Hose, blaue Gummischuhe. Hellblaue Handschuhe bis Bild {n('Er zieht die Handschuhe aus')}, darunter rote, rissige Hände vom Putzen.
   *Stimme:* Mann um 50, weich, leise, höflich, erschöpft. Nur beim Verbessern scharf und blitzschnell.
3. **Die echte Dr. Ilmrath, 60.** Nur eine Zeile am Telefon und das Teamfoto, aus echten 3D-Figuren gerechnet: schmales, waches Gesicht, kurzes silbernes Haar, dunkle Brille an einer Kette, weißer Kittel, der ihr passt. Dazu zwei Mitarbeiterinnen.
   *Stimme:* Frau um 60, sachlich, ruhig, Telefonklang.

### Was der Zahn mit einem macht (sichtbare Stufen)
| Stufe | Was man sieht | Bild |
|---|---|---|
| 1 | Ein kleiner grauer Zahn zu viel, er dreht sich, klackt | {n('Im kleinen runden Spiegel')}, {n('Das Röntgenbild: zwei')} |
| 2 | Eine harte Erhebung wandert unter der Haut, dann drückt sich ein ganzes Gebiss von innen ab, der Mund zählt allein | {sch[1]['n']}, {sch[3]['n']}, ab {n('Die Stimme ist ganz ruhig')} |
| 3 | Er wandert in den Hals. Der alte Kopf wird zum leeren Deckel, darunter ein neuer Mund | {n('Er drückt beide Hände')}, {sch[5]['n']} (nur Schatten), {n('Eine Gestalt kommt näher')} (nur Umriss), {sch[6]['n']} |

### Das Wesen am Ende (neue Art `zweitermund`)
Kolbes Körper im Kittel. Im Schatten (Bild 92) kippt der Kopf zuerst nach hinten weg. Danach liegt er schlaff zur Seite auf der Schulter, so erkennt man das alte Gesicht. Der alte Mund ist still. Wo der Hals war, sitzt **waagerecht ein zweiter Mund**: schmale, trockene, blasse Lippen aus heiler Haut, zwei volle Reihen gerader Menschenzähne, dahinter dunkel. Er öffnet sich wie ein Kiefer, der nach unten klappt. Die Zähne sind immer zu sehen, auch geschlossen, damit nie eine glatte Hautspalte entsteht. Keine Zunge, kein Blut, kein Riss, kein breites Grinsen: Die Mundwinkel zeigen gerade oder leicht nach unten. Der Körper geht sicher und langsam, der Kopf pendelt bei jedem Schritt mit. **Früh als Probe bauen, zu und offen, von vorn, schräg und als Umriss, und auf ungewollte oder komische Formen prüfen.**

## Orte (5 kleine Bauten, ein zusammenhängendes Erdgeschoss)
1. **Behandlungsraum**, 4,5 × 4 m: Stuhl in der Mitte mit verstellbarer Lehne und Pedal, Lampe am Gelenkarm, Ablage aus Metall, Hocker auf Rollen, Schrankzeile mit Waschbecken und Spiegel, Bildschirm mit Röntgenbild, vergittertes Fenster mit halb offenen Lamellen, Wanduhr, Plakat. Links die Tür zum Flur, rechts die Schiebetür aus Milchglas. Eine einzige harte Lampe, der Rest dunkel.
2. **Röntgenraum**, 2 × 2 m: nur Durchgang vom Behandlungsraum zum Flur, Gerät an der Wand, Bleischürze am Haken.
3. **Flur**, 9 m: gläserne Haustür an einem Ende, Bogen zum Wartezimmer am anderen, Putzwagen mit zwei Eimern, Arbeitsjacke, Kalender. Fünf Deckenlampen, die nacheinander ausgehen können.
4. **Wartezimmer**, 5 × 4 m: Stuhlreihe, großes Aquarium mit grünem Licht und Fischen, Nummernautomat, Teamfoto, Tisch mit Heften, Garderobe, Fenster zur Straße mit Gitter.
5. **Straße davor:** Hausfront mit einem hellen Fenster, Glastür mit kleinem Vordach, Schild an der Wand (nicht auf dem Glas, sonst wäre es von innen gespiegelt), Laterne, nasser Asphalt, Regen.

**Licht:** Teil 1 gelbweißer harter Kreis im Dunkeln, Teil 2 grünes Aquariumlicht, Teil 3 bläulich und kälter, zum Schluss nur Straßenlicht durch die nasse Scheibe. Nie gemütlich, Gesichter bleiben am Handy erkennbar.

**Seiten:** Im Behandlungsraum Jonas links, der Mann rechts. Im Wartezimmer genauso. Im Flur liegt die Haustür immer vorn, das Wartezimmer hinten.

## Requisiten und heikle Griffe
| Ding | So wird es einfach und sauber |
|---|---|
| Mund und Zähne | Nur ein Bild direkt in den Mund (Bild {n('Im kleinen runden Spiegel')}), im runden Spiegel, Lippen kaum im Bild. Alles andere als Relief unter der Haut |
| Gebiss unter der Haut | Haut wird über eine Zahnform gezogen, weiche Falten dazwischen, bleibt heil |
| Mundspiegel | Stiftgriff, berührt nie Lippe oder Zahn. Kein anderes Werkzeug in der Hand, keine Spritze, kein Bohrer zu sehen |
| Schlüsselbund | Zwei Griffe: Schlüsselkopf zwischen Daumen und Zeigefinger, Ring in der Faust. Hängt am Gürtel, fällt erst in Bild {n('Er sackt hinter dem Stuhl')} |
| Handy | Liegt, wird mit Daumen und Fingern an den Kanten gehoben, immer rechte Hand |
| Nummernstreifen | Ein gleichmäßiger Zug, Papier als Stoffrechnung |
| Schiebetür | Hand in der Griffmulde, bis sie steht |
| Putzwagen | Beide Hände am Rand, kippt mit Gewicht, Wasser läuft und hört auf |
| Handgelenke auf den Lehnen | Ein fester Griff über dem Ärmel, bleibt gleich, bis der Mann loslässt |
| Schatten beim Durchbruch | Nur Schatten auf der Wand und Ton, die Verwandlung selbst nie offen zeigen |
| Spiegel, Aquarium, Glastür | Aus der Szene gerechnet, alles bewegt sich mit |

## Wasserzeichen „@horror.storys_22“, darunter „22“
Plakat im Behandlungsraum: {zt('Der ganze Stuhl von der Seite')} (2 Sekunden frei zu lesen) und Bild {n('Stirn an Stirn')} ({zt('Stirn an Stirn')}). Spülbecher: Bild {n('füllt den Spülbecher')} ({zt('füllt den Spülbecher')}). Kalender im Flur: Bild {n('R. KOLBE')} ({zt('R. KOLBE')}) und Bild {n('Wir stehen jetzt drinnen')} ({zt('Wir stehen jetzt drinnen')}). So steht es in jedem Teil. Nie gespiegelt, nie über Gesicht, Untertitel oder Schreckbild.

## Ton
Fast keine Musik. Es tragen: Lampe, Wanduhr, Regen, Aquarium, Tropfen im Eimer. **Das Klacken ist die Stimme des Zahns:** ein trockener Schlag, Zahn auf Zahn, wie im eigenen Kopf. Der Zuschauer lernt ihn in Bild {n('Im kleinen runden Spiegel')} und hört in Bild {n('Keiner bewegt sich.')}, dass er den Menschen gewechselt hat. Herzrasen nur mit `herzrasen_handy` und `herzschlag_handy`. Vor dem letzten Schreck {k1(f('Wir stehen jetzt drinnen')['still']).replace('.',',')} Sekunden Warten nach „Zweiunddreißig“: Diese Lücke darf nie gekürzt werden, da zählt der Zuschauer weiter.

**Bewusste Ausnahmen:** Der Mann bewegt beim Mitzählen stumm die Lippen, obwohl er nicht spricht (Bild {n('Seine Lippen zählen stumm mit, genau')}, {n('Ihm laufen Tränen')}, {n('Der Takt stimmt genau')}). Das ist die Geschichte und wird dem Lippenprüfer vorher gesagt. Das Ding spricht mit Kolbes Stimme, viel tiefer gelegt (Nr. 44 und 67 der Fehlerliste).

## Zeichenzahl
| Rolle | Zeilen | Gesprochen | Mit Regieangaben |
|---|---|---|---|
{rollen}
| **Zusammen** | **{sg[0]}** | **{sg[1]}** | **{sg[2]}** |

Zum Aufnehmen sind es drei Stimmen: Jonas mit Erzählung {jon}, der falsche Zahnarzt mit dem Ding {arz}, Dr. Ilmrath am Telefon {z[P][2]} Zeichen (mit Regie). Die Schreie am Ende kommen aus der Sammlung.

## Titel und Bild (Vorschlag)
- **Ganzer Film:** Der Zahnarzt zählt 33 Zähne. Ein Mensch hat 32.
- **Teile:** derselbe Titel mit „(Teil 1)“, „(Teil 2)“, „(Teil 3)“
- **Titelbild:** eigenes Bild, 1280 × 720, wie in den ersten zwei Sekunden: der Mann mit den riesigen Augen hinter der Lupenbrille beugt sich über Jonas’ erschrockenes Gesicht, daneben leuchtet das Röntgenbild. Schrift: „EINER ZU VIEL“. Verrät weder die Regel noch den Hals. Kein Blut, keine offene Wunde.
- **Erster Kommentar:** Ganz ehrlich: Hast du laut mitgezählt? Und bis wohin?
"""
open(ZIEL+'zahnarzt.md','w').write(kopf+'\n'.join(body)+'\n'+fuss)
# ---------- Einstellungen
p={k:round(100*x/ges) for k,x in g.items()}
views='\n'.join(f"| {k} ({len(x)}) | {', '.join(map(str,x))} |" for k,x in sorted(v.items(),key=lambda q:(-len(q[1]),q[1][0])) if len(x)>1)
ein=', '.join(str(x[0]) for x in v.values() if len(x)==1)
langnah=', '.join(str(x['n']) for x in b if x['g']==N and x['d']>2.6)
ek=f"""# Einstellungsliste `zahnarzt`

Gehört zu `zahnarzt.md`, gleiche Bildnummern. {len(b)} Einstellungen, rund {mz(ges)}, im Schnitt {ges/len(b):.1f} s.

**Weit {p[W]} % · halbweit ab Knie {p[H]} % · ab Hüfte {p[A]} % · nah {p[N]} % der Laufzeit** ({gn[W]} / {gn[H]} / {gn[A]} / {gn[N]} Einstellungen). Weit und halbweit zusammen **{round(100*(g[W]+g[H])/ges)} %**, nie zwei nahe hintereinander.
- **Halbweit** heißt: Figur ab dem Knie oder ganz, der Ort füllt mehr als die Hälfte des Bildes. In den Proben am Bild nachmessen.
- **Ab Hüfte** heißt: der Raum bleibt zu erkennen, das Gesicht ist nie höher als ein Drittel des Bildes.
- Länger als 2,6 s nah ist nur der letzte Schreck (Bild {langnah}).
- **Keine Kameraansicht öfter als 4-mal.** Der Name der Ansicht steht vorn in der Spalte Kamera, die Zählung unten.
- Jede Einstellung über 6 Sekunden hat unter „Danach neu“ eine Handlung, eine Reaktion oder eine Kamerabewegung.

**Bilder, die die Auflösung tragen** (groß, unverdeckt, Untertitel weg von der Schrift): {n('Der Streifen läuft heraus')} Nummernstreifen, {n('Dreimal, und er ist durch')} drei Finger, {n('verzählt sich vor Schreck')} das zweite Verbessern, {n('Jonas’ Kiefer zittert')} bis {n('Keiner bewegt sich.')} die ausgelassene Zahl, {n('Wir stehen jetzt drinnen')} bis {n('Aber du')} Jonas draußen, wir drinnen.

**Bis zum Schluss geheim:** Der zweite Mund ist vor Bild {sch[6]['n']} nie offen zu sehen, nur als Schatten ({sch[5]['n']}), Umriss ({n('Eine Gestalt kommt näher')}) und Atemfleck ({n('beschlägt das Glas')}).

**Weltbilder:** das dunkle Haus mit dem einen hellen Fenster, zweimal genau dieselbe Sicht von oben in den Lichtkreis, der Blick durch Gitter und Regen auf die beiden.

## Techniken aus `WELT3D.md`
| Ort | Nummern | Wofür |
|---|---|---|
| Überall | 4, 5, 12 | echte Stoffe (Kunstleder, Metall, Glas, Haut), feine Poren und Kratzer, Hände und Füße auf Zielpunkten |
| Behandlungsraum | 8, 13, 15 | Spiegel, leuchtendes Röntgenbild, Lichtkegel der Lampe im Dunst |
| Wartezimmer | 7, 8, 13 | Fische und Pflanzen, jedes anders, Spiegelung im Glas, Licht durch Wasser |
| Flur | 8, 15 | nasser Boden, Lampen gehen der Reihe nach aus |
| Straße | 8, 13, 14, 15, 16 | Regen, Pfützen, Hausfront mit Einzelheiten |
| Papier, Kapuze, Kittel | 6 | Nummernstreifen, Stoff spannt beim Reißen |

Vor dem Rechnen je Ort ein Testbild, dazu Probebilder: Jonas’ Gesicht und Hand bei allen drei Lichtern, Kolbe mit und ohne Lupenbrille, der Mund im Spiegel, das Gebiss unter der Wange, der zweite Mund zu und offen.

## Anschlussliste
| Was | Teil 1 | Teil 2 | Teil 3 |
|---|---|---|---|
| Zahn | bei Jonas, erst hinten, ab Bild {sch[1]['n']} vorn am Kinn | bei Jonas, ab Bild {n('Die Stimme ist ganz ruhig')} zählt der Mund | bis Bild {n('Jonas’ Kiefer zittert')} bei Jonas, ab Bild {n('Es kommt sofort')} bei Kolbe. Danach sind Jonas’ Wangen glatt |
| Papiertuch um Jonas’ Hals | da | reißt in Bild {n('rollt sich vom Stuhl')} ab, liegt am Stuhl | liegt dort |
| Lupenbrille | unten, auf der Stirn ab Bild {n('Da ist einer zu viel')}, unten ab Bild {n('setzt die Lupenbrille wieder auf')}, auf der Stirn ab Bild {n('steht vor dem leuchtenden Bild')}, unten ab Bild {n('Er zieht die Lupenbrille herunter')} | unten, ab Bild {n('Er zieht die Handschuhe aus')} liegt sie auf dem Stuhl im Wartezimmer | liegt dort, Kolbe ohne Brille |
| Handschuhe | an | aus ab Bild {n('Er zieht die Handschuhe aus')} | keine, rissige Hände |
| Handy | auf der Ablage, ab Bild {n('Jonas nimmt ab')} rechte Hand | ab Bild {sch[2]['n']} unter dem Schrank | ab Bild {n('Er kniet sich hin')} rechts, ab Bild {n('Freiwillig')} auf dem Schrank, bleibt dort |
| Schlüsselbund | ab Bild {n('steckt den dicken')} an Kolbes Gürtel | Gürtel | ab Bild {n('Er sackt hinter dem Stuhl')} am Boden, ab Bild {n('Jonas geht in die Knie')} bei Jonas |
| Tür zum Flur | ab Bild {n('steckt den dicken')} zu | zu | auf ab Bild {n('Jonas schließt auf und')} |
| Schiebetür | zu | auf ab Bild {n('Jonas zieht die Schiebetür aus')} | zu ab Bild {n('klemmt den Hocker')}, auf ab Bild {n('Freiwillig')} |
| Beinteil am Stuhl | ausgefahren | ausgefahren | eingeklappt von Bild 80 bis 90, seine Füße stehen am Boden |
| Haustür | zu | zu | auf und wieder zu in Bild {n('springt hinaus')}, von außen abgeschlossen |
| Ablage, Hocker | stehen | Ablage umgekippt ab Bild {n('rollt sich vom Stuhl')} | Ablage liegt, Hocker an der Schiebetür, dann weggerollt |
| Putzwagen | steht im Flur | steht | umgekippt ab Bild {n('Wer die Zahl dreimal sagt')}, Boden bleibt nass, Jonas geht darum herum |
| Nummernstreifen | nicht zu sehen | ab Bild {n('Der Streifen läuft heraus')} am Boden | liegt dort |
| Licht im Flur | an, schwach | an | geht ab Bild {n('Im Schatten') if False else n('Hinter der Scheibe geht im Flur')} der Reihe nach aus |
"""
ton=f"""
## Kameraansichten, gezählt
| Ansicht | Bilder |
|---|---|
{views}

Nur einmal kommen vor: {ein}.

## Geräusche
Geprüft gegen beide Listen im privaten Repo (`klaenge/` auf `claude/affectionate-gates-2uiy6z`, `zentrale/sounds` auf `claude/bold-cerf-z1u105`). Nur nach Namen geprüft, noch nicht angehört.

### Vorhanden
| Wofür | Name |
|---|---|
| Lampe knallt an, summt, schlägt um | `alltag-hebelschalter`, `neonroehre`, `raum-trafo_brummen`, `effekt-metal` |
| Regen draußen, am Fenster | `raum-regen_draussen`, `regen_fenster`, `alltag-regen_fenster` |
| Wanduhr | `wanduhr`, `alltag-uhr_tickt` |
| Hocker rollt, Stühle, Leder | `alltag-stuhl_rollt`, `stuhl_1` bis `_4`, `alltag-stuhl_knarrt` |
| Schlüssel, Bund | `schluessel_dreht`, `schluesselbund_1` bis `_4`, `alltag-schluessel_kratzt` |
| Türen, Klinken, Schiebetür | `klinke_1` bis `_4`, `klinke_ruettelt`, `tuer_zu`, `alltag-tuer_auf`, `alltag-waggontuer_schiebt` leise |
| Schritte Jonas, Gummischuhe Kolbe | `schritte_flur`, `schritt_stein_1` bis `_4`, `schuhe_quietschen_1` |
| Hahn, Becher, Tropfen im Eimer | `alltag-wasserhahn_duenn`, `alltag-ablegen_leicht`, `alltag-tropfen_blecheimer` |
| Handy klingelt, vibriert, Leitung tot, Freizeichen | `alltag-klingelton`, `alltag-handy_vibriert`, `alltag-aufgelegt`, `freiton_1` |
| Handy schlittert, schabt | `alltag-platte_schieben` kurz, `alltag-handy_ablegen` |
| Metall scheppert | `geschirr_tablett_1`, `station4_tablett` |
| Putzwagen kippt, Wasser | `alltag-putzwagen_quietscht`, `alltag-eimer_abstellen`, `effekt-wasser_platsch` |
| Schläge gegen Glas | `alltag-hand_nasses_blech`, `faust_tuer_1` leise |
| Aquarium | `alltag-suppe_blubbert` und `raum-brunnen_plaetschert`, beide sehr leise |
| Nummernstreifen | `foto_druck_1`, `papier`, `alltag-papier_zerreissen` |
| Handschuhe, Papiertuch, Kapuze | `alltag-luftballon_quietscht_1` kurz, `alltag-papier_leicht`, `alltag-naht_reissen`, `stoff` |
| Haut spannt über Zähnen | `gesicht_verformt_1`, `effekt-schlamm_loest` |
| Gebiss schnappt | `monster-zaehne_schnappen`, `maul_schnappen_1`, `effekt-kiefer_krachen` |
| Hals knackt | `knochen_brechen_1`, `knochen_brechen_2` |
| Körper fällt | `koerper_faellt_1`, `koerper_faellt_2` |
| Atem, Erschrecken, Aufatmen | `atem_mann`, `keuchen_mann`, `mensch-erschrecken_mann`, `mensch-aufatmen_mann` |
| Herz | `herzrasen_handy`, `herzschlag_handy` |
| Schreck | `schreck_schlag_1` und `_2`, `schrei_verzerrt_1` und `_2`, `geigen_reissen_1` und `_2` |
| Letzter Schrei | `mann_schreit_1` stark tiefer, `viele_muender_schrei_1`, `schrei_verzerrt_2` |
| Spannung | `spannung_teppich_1` und `_2`, `geigen_steigen_1` und `_2`, `drone_dunkel`, `schlag_tief`, `effekt-anstieg` |

### Fehlt: 2
| Geräusch | Wo | Notlösung aus der Sammlung |
|---|---|---|
| Ein einzelner Zahn klackt auf einen anderen, trocken, wie im eigenen Kopf, auch gereiht und schneller werdend | ganzer Film, das wichtigste Geräusch | `mensch-zaehneklappern`, einzelne Schläge herausgenommen, klingt aber nach Frieren |
| Behandlungsstuhl kracht nach hinten: Motor heult kurz, dann Metallanschlag | Bild {sch[2]['n']} | `effekt-haspel_surrt` mit `effekt-wucht`, geht zur Not |

#### Fertige Texte zum Erzeugen (noch nichts erzeugt, erst nach dem Ja)
1. **Zahn klackt** (3 s, mehrere einzelne Schläge): `Single human tooth clicking once against another tooth, dry hard enamel tap, heard from inside the skull through bone, five separate clicks with long silence between them, extremely close, no music, no voices`
2. **Stuhl kracht nach hinten** (2 s): `Dental chair backrest suddenly dropping flat, short strained electric motor whine, then a heavy metal slam at the end stop, leather creak, small tiled room, very close, no music, no voices`

**Nichts davon ist aufgenommen oder erzeugt.**

## Schwierigste Stellen, zuerst als Probe bauen
1. Bild {sch[6]['n']}: der zweite Mund am Hals, Form und Bewegung, zu und offen. Danach dieselbe Figur als Umriss (Bild {n('Eine Gestalt kommt näher')}) und als Schatten (Bild {sch[5]['n']}).
2. Bild {n('Im kleinen runden Spiegel')}: Zähne im runden Spiegel, sauber, nass, echt.
3. Bild {sch[3]['n']}: das Gebiss von innen gegen die Wange, in der Spiegelung.
4. Bild {n('Er nimmt Jonas') if False else n('nimmt Jonas’ Handgelenke')} bis {n('Keiner bewegt sich.')}: Griff an den Handgelenken, dazu ruhiger Mund und weinende Augen bei Jonas.
5. Bild {n('Wer die Zahl dreimal sagt')}: Putzwagen kippt, Wasser läuft.
"""
open(ZIEL+'zahnarzt-einstellungen.md','w').write(ek+'\n'.join(einst)+'\n'+ton)
print(p,[mz(x) for x in tl],sg)
